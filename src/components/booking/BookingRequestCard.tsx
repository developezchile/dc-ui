'use client';

import { useEffect, useId, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { HouseIcon } from 'lucide-react';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import ButtonLink from '@/components/ui/button-link';
import { Input } from '@/components/ui/input';
import { Field, fieldClass } from '@/components/sitter/fields';
import { useAuth } from '@/context/AuthContext';
import { authApi, petApi, type Pet } from '@/lib/api';
import { bookingApi, unitsText, type Quote } from '@/lib/bookings';
import {
  POLICY_INFO,
  SERVICE_INFO,
  formatCLP,
  todayInChile,
  type PublicSitterService,
  type ServiceType,
} from '@/lib/sitters';

/**
 * Asking a sitter for a stay: service, dates, pet, and the price before sending. The sitter has 48
 * hours to answer; nothing is charged until they accept and the owner pays.
 */
export default function BookingRequestCard({ sitterId, services }: { sitterId: number; services: PublicSitterService[] }) {
  const ids = useId();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { user, isLoading } = useAuth();
  const today = todayInChile();

  const wanted = params.get('service') as ServiceType | null;
  const [service, setService] = useState<ServiceType>(services.find((s) => s.type === wanted)?.type ?? services[0].type);
  const [from, setFrom] = useState(params.get('from') && params.get('from')! >= today ? params.get('from')! : '');
  const [to, setTo] = useState(params.get('to') ?? '');
  const [quantity, setQuantity] = useState(1);
  const [petId, setPetId] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [pets, setPets] = useState<Pet[] | null>(null);
  const [quote, setQuote] = useState<{ key: string; quote: Quote | null; error: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const unit = services.find((s) => s.type === service)?.priceUnit ?? 'NIGHT';
  const perVisit = unit === 'HOUR' || unit === 'WALK';
  const isOwner = Boolean(user?.roles.includes('OWNER'));

  useEffect(() => {
    if (!user || !isOwner) return;
    let alive = true;
    petApi
      .getByOwner(user.id, authApi.getToken() ?? '')
      .then((list) => {
        if (!alive) return;
        setPets(list);
        if (list.length === 1 && list[0].id != null) setPetId(list[0].id);
      })
      .catch(() => alive && setPets([]));
    return () => {
      alive = false;
    };
  }, [user, isOwner]);

  const key = `${service}|${from}|${to}|${perVisit ? quantity : 1}`;
  useEffect(() => {
    if (!from) return;
    let alive = true;
    const timer = setTimeout(() => {
      bookingApi
        .quote(sitterId, service, from, to, perVisit ? quantity : undefined)
        .then((q) => alive && setQuote({ key, quote: q, error: '' }))
        .catch((e: Error) => alive && setQuote({ key, quote: null, error: e.message }));
    }, 250);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [sitterId, service, from, to, quantity, perVisit, key]);

  const current = from && quote?.key === key ? quote : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!petId || !from) return;
    setSending(true);
    setError('');
    try {
      const booking = await bookingApi.request({
        sitterId,
        service,
        petId: Number(petId),
        from,
        to: to || null,
        quantity: perVisit ? quantity : null,
        notes: notes.trim() || null,
      });
      router.push(`/reservas/${booking.id}?nueva=1`);
    } catch (err) {
      setError((err as Error).message);
      setSending(false);
    }
  };

  const next = encodeURIComponent(`${pathname}?${params.toString()}`);

  return (
    <form onSubmit={submit} className="space-y-3 border-t border-line pt-4">
      <h3 className="font-semibold text-ink">Solicitar reserva</h3>
      {services.length > 1 && (
        <Field label="Servicio" htmlFor={`${ids}-service`}>
          <select
            id={`${ids}-service`}
            className={fieldClass}
            value={service}
            onChange={(e) => setService(e.target.value as ServiceType)}
          >
            {services.map((s) => (
              <option key={s.type} value={s.type}>
                {SERVICE_INFO[s.type].label}
              </option>
            ))}
          </select>
        </Field>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Field label={unit === 'NIGHT' ? 'Llegada' : 'Desde'} htmlFor={`${ids}-from`}>
          <Input
            id={`${ids}-from`}
            type="date"
            min={today}
            required
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              if (to && to < e.target.value) setTo('');
            }}
          />
        </Field>
        <Field label={unit === 'NIGHT' ? 'Salida' : 'Hasta'} htmlFor={`${ids}-to`}>
          <Input id={`${ids}-to`} type="date" min={from || today} value={to} onChange={(e) => setTo(e.target.value)} />
        </Field>
      </div>
      {perVisit && (
        <Field label={unit === 'WALK' ? 'Paseos por día' : 'Horas por día'} htmlFor={`${ids}-qty`}>
          <select
            id={`${ids}-qty`}
            className={fieldClass}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </Field>
      )}

      {current?.quote && (
        <div className="space-y-1 rounded-xl bg-cream px-3 py-2.5 text-sm">
          <div className="flex justify-between gap-2 text-ink-soft">
            <span>
              {formatCLP(current.quote.ownerUnitPrice)} × {unitsText(current.quote.units, current.quote.priceUnit)}
            </span>
          </div>
          <div className="flex justify-between gap-2 font-semibold text-ink">
            <span>Total</span>
            <span>{formatCLP(current.quote.ownerTotal)}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Incluye la tarifa del servicio. Cancelación {POLICY_INFO[current.quote.cancellationPolicy].label.toLowerCase()}.
          </p>
          {!current.quote.available && (
            <p className="text-xs font-medium text-red-700">El cuidador no está disponible todos esos días.</p>
          )}
        </div>
      )}
      {current?.error && <p className="text-xs text-red-700">{current.error}</p>}

      {isLoading ? null : !user ? (
        <div className="space-y-2">
          <ButtonLink href={`/login?next=${next}`} className="w-full" size="lg">
            Inicia sesión para reservar
          </ButtonLink>
          <p className="text-center text-xs text-muted-foreground">
            ¿No tienes cuenta?{' '}
            <a href="/register" className="font-medium text-primary hover:underline">
              Créala gratis
            </a>
          </p>
        </div>
      ) : !isOwner ? (
        <p className="text-sm text-muted-foreground">Para reservar necesitas una cuenta de dueño de mascota.</p>
      ) : pets === null ? (
        <div className="flex justify-center py-2">
          <Spinner />
        </div>
      ) : pets.length === 0 ? (
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>Primero agrega a tu mascota.</p>
          <ButtonLink href="/home" variant="outline" className="w-full">
            Agregar mascota
          </ButtonLink>
        </div>
      ) : (
        <>
          <Field label="Mascota" htmlFor={`${ids}-pet`}>
            <select
              id={`${ids}-pet`}
              className={fieldClass}
              required
              value={petId}
              onChange={(e) => setPetId(e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">Elige una</option>
              {pets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Mensaje para el cuidador (opcional)" htmlFor={`${ids}-notes`}>
            <textarea
              id={`${ids}-notes`}
              className={fieldClass}
              rows={3}
              maxLength={1000}
              placeholder="Cuéntale de tu mascota: su rutina, si toma remedios…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={sending || !petId || !from || !current?.quote || !current.quote.available}
          >
            {sending ? <Spinner /> : <HouseIcon />}
            Solicitar reserva
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            El cuidador tiene 48 horas para responder. No se cobra nada hasta que acepte y pagues.
          </p>
        </>
      )}
    </form>
  );
}
