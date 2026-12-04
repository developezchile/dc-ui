'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarSearchIcon } from 'lucide-react';
import AppShell from '@/components/AppShell';
import PageSkeleton from '@/components/PageSkeleton';
import BookingCard from '@/components/booking/BookingCard';
import { Alert, AlertDescription } from '@/components/ui/alert';
import ButtonLink from '@/components/ui/button-link';
import { useAuth } from '@/context/AuthContext';
import { bookingApi, type Booking } from '@/lib/bookings';

const ACTIVE = new Set(['REQUESTED', 'WAITING_PAYMENT', 'ON_SITTER']);

/** Every direct booking of the signed-in user: as owner, as sitter, or both. Pending ones first. */
export default function BookingsPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/login?next=/reservas');
      return;
    }
    const calls: Promise<Booking[]>[] = [];
    if (user.roles.includes('OWNER')) calls.push(bookingApi.mine());
    if (user.roles.includes('SITTER')) calls.push(bookingApi.forSitter());
    let alive = true;
    Promise.all(calls)
      .then((lists) => alive && setBookings(lists.flat()))
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [isLoading, user, router]);

  const [active, past] = useMemo(() => {
    const all = [...(bookings ?? [])];
    const needsMe = (b: Booking) => (b.canAccept || b.canPay ? 0 : 1);
    const open = all.filter((b) => ACTIVE.has(b.status))
      .sort((a, b) => needsMe(a) - needsMe(b) || a.startDate.localeCompare(b.startDate));
    const done = all.filter((b) => !ACTIVE.has(b.status)).sort((a, b) => b.startDate.localeCompare(a.startDate));
    return [open, done];
  }, [bookings]);

  if (isLoading || !user || (!bookings && !error)) return <PageSkeleton />;

  return (
    <AppShell
      title="Reservas"
      subtitle="Tus solicitudes y reservas directas con cuidadores."
      actions={
        user.roles.includes('OWNER') ? (
          <ButtonLink href="/cuidadores" variant="outline">
            <CalendarSearchIcon />
            Buscar cuidadores
          </ButtonLink>
        ) : undefined
      }
    >
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {bookings && bookings.length === 0 && (
        <div className="rounded-panel border border-dashed border-line bg-card p-8 text-center">
          <p className="font-medium text-ink">Todavía no tienes reservas.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {user.roles.includes('OWNER')
              ? 'Busca un cuidador cerca tuyo y pídele una reserva.'
              : 'Cuando un dueño te pida una reserva, aparecerá aquí.'}
          </p>
        </div>
      )}
      {active.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-ink">En curso</h2>
          {active.map((b) => (
            <BookingCard key={`${b.role}-${b.id}`} booking={b} />
          ))}
        </section>
      )}
      {past.length > 0 && (
        <section className="mt-8 space-y-3">
          <h2 className="font-display text-lg font-semibold text-ink">Anteriores</h2>
          {past.map((b) => (
            <BookingCard key={`${b.role}-${b.id}`} booking={b} />
          ))}
        </section>
      )}
    </AppShell>
  );
}
