"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  CheckIcon,
  CheckCheckIcon,
  ChevronLeftIcon,
  CreditCardIcon,
  XIcon,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import Modal from "@/components/Modal";
import PageSkeleton from "@/components/PageSkeleton";
import Spinner from "@/components/Spinner";
import BookingReview from "@/components/review/BookingReview";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { fieldClass } from "@/components/sitter/fields";
import { useAuth } from "@/context/AuthContext";
import {
  OWNER_REFUND_LABEL,
  STATUS_INFO,
  bookingApi,
  dayLabel,
  unitsText,
  wallClock,
  type Booking,
  type CancellationPreview,
} from "@/lib/bookings";
import { POLICY_INFO, SERVICE_INFO, formatCLP } from "@/lib/sitters";

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium text-ink">{children}</dd>
    </div>
  );
}

/** What's happening with the booking, in a sentence, for whoever is looking. */
function headline(b: Booking): string {
  const owner = b.role !== "SITTER";
  switch (b.status) {
    case "REQUESTED":
      return owner
        ? `Le pediste la reserva a ${b.sitterName}. Tiene hasta el ${wallClock(b.respondBy!)} para responder.`
        : `${b.ownerName} quiere reservar contigo. Responde antes del ${wallClock(b.respondBy!)}.`;
    case "WAITING_PAYMENT":
      return owner
        ? `${b.sitterName} aceptó. Paga antes del ${wallClock(b.payBy!)} para confirmar la reserva.`
        : `Aceptaste. ${b.ownerName} tiene hasta el ${wallClock(b.payBy!)} para pagar.`;
    case "ON_SITTER":
      return "La reserva está pagada y confirmada.";
    case "COMPLETED":
    case "PAID":
      return "El cuidado terminó.";
    case "DECLINED":
      return owner
        ? `${b.sitterName} no puede tomar esta reserva.`
        : "Rechazaste esta solicitud.";
    case "EXPIRED":
      return b.payBy
        ? "La reserva no se pagó a tiempo y venció."
        : "La solicitud no se respondió a tiempo y venció.";
    case "CANCELLED":
      return b.cancelledBy === "OWNER"
        ? owner
          ? "Cancelaste esta reserva."
          : `${b.ownerName} canceló esta reserva.`
        : owner
          ? `${b.sitterName} canceló esta reserva.`
          : "Cancelaste esta reserva.";
  }
}

export default function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState<"decline" | "cancel" | null>(null);
  const [reason, setReason] = useState("");
  const [preview, setPreview] = useState<CancellationPreview | null>(null);

  const load = useCallback(() => {
    bookingApi
      .get(id)
      .then(setBooking)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace(`/login?next=/reservas/${id}`);
      return;
    }
    load();
  }, [isLoading, user, router, id, load]);

  const act = async (action: () => Promise<Booking>) => {
    setBusy(true);
    setError("");
    try {
      await action();
      // Re-read: the full view also carries the refunds a cancellation just created.
      setBooking(await bookingApi.get(id));
      setDialog(null);
      setReason("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const pay = async () => {
    setBusy(true);
    setError("");
    try {
      const payment = await bookingApi.pay(Number(id));
      if (!payment.redirectUrl)
        throw new Error("No se pudo abrir el pago");
      window.location.href = payment.redirectUrl;
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  const openCancel = async () => {
    setPreview(null);
    setDialog("cancel");
    try {
      setPreview(await bookingApi.cancellation(Number(id)));
    } catch (e) {
      setError((e as Error).message);
      setDialog(null);
    }
  };

  if (isLoading || !user || (!booking && !error)) return <PageSkeleton />;

  const back = (
    <Link
      href="/reservas"
      className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft hover:text-ink"
    >
      <ChevronLeftIcon className="size-4" aria-hidden="true" />
      Reservas
    </Link>
  );

  if (!booking) {
    return (
      <AppShell title="Reserva" above={back}>
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </AppShell>
    );
  }

  const b = booking;
  const owner = b.role !== "SITTER";
  return (
    <AppShell
      title={`${SERVICE_INFO[b.service].label} · ${b.petName}`}
      subtitle={owner ? `Con ${b.sitterName}` : `Para ${b.ownerName}`}
      above={back}
      actions={
        <Badge variant={STATUS_INFO[b.status].variant}>
          {STATUS_INFO[b.status].label}
        </Badge>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          {params.get("nueva") && b.status === "REQUESTED" && (
            <Alert variant="success">
              <AlertDescription>
                Listo: le enviamos tu solicitud a {b.sitterName}.
              </AlertDescription>
            </Alert>
          )}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Card>
            <CardContent className="space-y-4">
              <p className="text-ink">{headline(b)}</p>
              {b.declineReason && (
                <p className="text-sm text-muted-foreground">
                  Motivo: {b.declineReason}
                </p>
              )}
              {b.cancelReason && (
                <p className="text-sm text-muted-foreground">
                  Motivo: {b.cancelReason}
                </p>
              )}
              {(b.canAccept || b.canDecline || b.canPay || b.canCancel || b.canComplete) && (
                <div className="flex flex-wrap gap-2">
                  {b.canAccept && (
                    <Button
                      onClick={() => act(() => bookingApi.accept(b.id))}
                      disabled={busy}
                    >
                      {busy ? <Spinner /> : <CheckIcon />}
                      Aceptar
                    </Button>
                  )}
                  {b.canDecline && (
                    <Button
                      variant="outline"
                      onClick={() => setDialog("decline")}
                      disabled={busy}
                    >
                      <XIcon />
                      Rechazar
                    </Button>
                  )}
                  {b.canPay && (
                    <Button size="lg" onClick={pay} disabled={busy}>
                      {busy ? <Spinner /> : <CreditCardIcon />}
                      Pagar {b.ownerTotal != null && formatCLP(b.ownerTotal)}
                    </Button>
                  )}
                  {b.canComplete && (
                    <Button
                      onClick={() => act(() => bookingApi.complete(b.id))}
                      disabled={busy}
                    >
                      {busy ? <Spinner /> : <CheckCheckIcon />}
                      Marcar como terminado
                    </Button>
                  )}
                  {b.canCancel && !b.canDecline && (
                    <Button
                      variant="ghost"
                      className="text-red-700"
                      onClick={openCancel}
                      disabled={busy}
                    >
                      Cancelar reserva
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <BookingReview
            booking={b}
            onChange={async () => setBooking(await bookingApi.get(id))}
          />

          {b.notes && (
            <Card>
              <CardContent>
                <h2 className="mb-1 font-semibold text-ink">
                  Mensaje del dueño
                </h2>
                <p className="whitespace-pre-line text-sm text-ink-soft">
                  {b.notes}
                </p>
              </CardContent>
            </Card>
          )}

          {b.refunds && b.refunds.length > 0 && (
            <Card>
              <CardContent>
                <h2 className="mb-2 font-semibold text-ink">Devoluciones</h2>
                <ul className="divide-y divide-line text-sm">
                  {b.refunds.map((r) => (
                    <li key={r.id} className="flex justify-between gap-3 py-2">
                      <span className="text-ink">{formatCLP(r.amount)}</span>
                      <span className="text-muted-foreground">
                        {OWNER_REFUND_LABEL[r.status]}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-muted-foreground">
                  Las devoluciones llegan a la cuenta con la que pagaste; pueden
                  tardar algunos días hábiles.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="self-start">
          <CardContent>
            <dl className="divide-y divide-line">
              <Row label={b.priceUnit === "NIGHT" ? "Llegada" : "Desde"}>
                {dayLabel(b.startDate)} · {b.startsAt.slice(11, 16)}
              </Row>
              <Row label={b.priceUnit === "NIGHT" ? "Salida" : "Hasta"}>
                {dayLabel(b.endDate)}
              </Row>
              <Row label="Duración">{unitsText(b.units, b.priceUnit)}</Row>
              {owner && b.ownerUnitPrice != null && (
                <Row label="Precio">{formatCLP(b.ownerUnitPrice)} c/u</Row>
              )}
              {owner && b.ownerTotal != null && (
                <Row label="Total">{formatCLP(b.ownerTotal)}</Row>
              )}
              {!owner && b.unitPrice != null && (
                <Row label="Tu precio">{formatCLP(b.unitPrice)} c/u</Row>
              )}
              {!owner && b.sitterAmount != null && (
                <Row label="Recibes">{formatCLP(b.sitterAmount)}</Row>
              )}
              <Row label="Cancelación">
                {POLICY_INFO[b.cancellationPolicy].label}
              </Row>
            </dl>
            <p className="mt-2 text-xs text-muted-foreground">
              {POLICY_INFO[b.cancellationPolicy].summary}
            </p>
          </CardContent>
        </Card>
      </div>

      <Modal
        isOpen={dialog !== null}
        onClose={() => !busy && setDialog(null)}
        title={
          dialog === "decline" ? "Rechazar la solicitud" : "Cancelar la reserva"
        }
      >
        <div className="space-y-4">
          {dialog === "cancel" && !preview && (
            <div className="flex justify-center py-4">
              <Spinner />
            </div>
          )}
          {dialog === "cancel" && preview && (
            <p className="text-sm text-ink">{preview.message}</p>
          )}
          {(dialog === "decline" || preview?.allowed) && (
            <>
              <label htmlFor="reason" className="text-sm font-medium text-ink">
                Motivo (opcional, lo verá {owner ? b.sitterName : b.ownerName})
              </label>
              <textarea
                id="reason"
                className={fieldClass}
                rows={3}
                maxLength={300}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setDialog(null)}
                  disabled={busy}
                >
                  Volver
                </Button>
                <Button
                  variant="destructive"
                  disabled={busy}
                  onClick={() =>
                    act(() =>
                      dialog === "decline"
                        ? bookingApi.decline(b.id, reason)
                        : bookingApi.cancel(b.id, reason),
                    )
                  }
                >
                  {busy && <Spinner />}
                  {dialog === "decline" ? "Rechazar" : "Cancelar reserva"}
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </AppShell>
  );
}
