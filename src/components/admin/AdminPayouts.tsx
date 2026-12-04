'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Spinner from '@/components/Spinner';
import Modal from '@/components/Modal';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PAYOUT_STATUS_LABEL, adminPayoutApi, type AdminPayout } from '@/lib/payouts';
import { formatCLP } from '@/lib/sitters';

const ORDER: Record<AdminPayout['status'], number> = {
  PENDING: 0,
  FAILED: 1,
  PENDING_BANK_ACCOUNT: 2,
  PROCESSING: 3,
  COMPLETED: 4,
};

const VARIANT: Record<AdminPayout['status'], 'warning' | 'destructive' | 'secondary' | 'success'> = {
  PENDING: 'warning',
  FAILED: 'destructive',
  PENDING_BANK_ACCOUNT: 'secondary',
  PROCESSING: 'warning',
  COMPLETED: 'success',
};

/**
 * Sitters to pay: the admin sends the money from doscolas' MercadoPago account (MP to MP is
 * instant) or by bank transfer, then marks it paid with the operation number. The sitter gets an
 * email. Those still to pay come first.
 */
export default function AdminPayouts() {
  const [payouts, setPayouts] = useState<AdminPayout[] | null>(null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState<AdminPayout | null>(null);
  const [reference, setReference] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    adminPayoutApi
      .list()
      .then((list) => setPayouts([...list].sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.id - b.id)))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  const markPaid = async () => {
    if (!paying) return;
    setBusy(true);
    setError('');
    try {
      const updated = await adminPayoutApi.markPaid(paying.id, reference.trim());
      setPayouts((list) => (list ?? []).map((p) => (p.id === updated.id ? updated : p)));
      setPaying(null);
      setReference('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!payouts && !error) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  // Only what can be paid now: a FAILED one from the old Fintoc rail with no payout data can't.
  const toPay = (payouts ?? []).filter((p) => (p.status === 'PENDING' || p.status === 'FAILED') && p.destination);
  const total = toPay.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-3 p-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {toPay.length > 0 && (
        <p className="text-sm text-ink">
          Por pagar: <span className="font-semibold">{toPay.length}</span> · {formatCLP(total)}
        </p>
      )}
      {payouts && payouts.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">No hay pagos a cuidadores.</p>
      )}
      {payouts && payouts.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>#</TableHead>
              <TableHead>Cuidador</TableHead>
              <TableHead>Reserva</TableHead>
              <TableHead>Monto</TableHead>
              <TableHead>Pagar a</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payouts.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="text-muted-foreground tabular-nums">{p.id}</TableCell>
                <TableCell>
                  <span className="block font-medium text-ink">{p.sitterName ?? `#${p.sitterId}`}</span>
                  <span className="block text-xs text-muted-foreground">{p.sitterEmail}</span>
                </TableCell>
                <TableCell>
                  {p.takeCareId ? (
                    <Link className="text-primary hover:underline" href={`/reservas/${p.takeCareId}`}>
                      #{p.takeCareId}
                    </Link>
                  ) : (
                    '—'
                  )}
                  {p.petName && <span className="block text-xs text-muted-foreground">{p.petName}</span>}
                </TableCell>
                <TableCell className="font-medium tabular-nums">{formatCLP(p.amount)}</TableCell>
                <TableCell className="max-w-80 text-sm whitespace-normal">
                  {p.destination ?? <span className="text-muted-foreground">Sin datos de pago</span>}
                  {p.paidReference && (
                    <span className="block text-xs text-muted-foreground">Operación {p.paidReference}</span>
                  )}
                  {p.status === 'FAILED' && p.lastErrorMessage && (
                    <span className="block text-xs text-red-700">{p.lastErrorMessage}</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={VARIANT[p.status]}>{PAYOUT_STATUS_LABEL[p.status]}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  {(p.status === 'PENDING' || p.status === 'FAILED') && p.destination && (
                    <Button size="sm" variant="outline" onClick={() => setPaying(p)}>
                      Marcar pagado
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Modal isOpen={paying !== null} onClose={() => !busy && setPaying(null)} title="Marcar como pagado">
        {paying && (
          <div className="space-y-4">
            <p className="text-sm text-ink">
              {formatCLP(paying.amount)} a {paying.sitterName ?? `#${paying.sitterId}`}
            </p>
            <p className="rounded-card bg-cream px-3 py-2 text-sm text-ink-soft">{paying.destination}</p>
            <div className="space-y-1.5">
              <label htmlFor="payout-reference" className="text-sm font-medium text-ink">
                Número de operación
              </label>
              <Input
                id="payout-reference"
                value={reference}
                maxLength={255}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Del comprobante de Mercado Pago o del banco"
              />
            </div>
            <p className="text-xs text-muted-foreground">Le enviaremos un correo al cuidador con este número.</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPaying(null)} disabled={busy}>
                Volver
              </Button>
              <Button onClick={markPaid} disabled={busy || !reference.trim()}>
                {busy && <Spinner />}
                Marcar pagado
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
