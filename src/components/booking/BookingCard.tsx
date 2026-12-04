import Link from 'next/link';
import { CalendarDaysIcon, PawPrintIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { STATUS_INFO, dayLabel, unitsText, wallClock, type Booking } from '@/lib/bookings';
import { SERVICE_INFO, formatCLP } from '@/lib/sitters';

/** One booking in a list: who, what, when, how much, and what's waiting on whom. */
export default function BookingCard({ booking: b }: { booking: Booking }) {
  const amount = b.role === 'SITTER' ? b.sitterAmount : b.ownerTotal;
  const other = b.role === 'SITTER' ? b.ownerName : b.sitterName;
  const nudge =
    b.canAccept && b.respondBy
      ? `Responde antes del ${wallClock(b.respondBy)}`
      : b.canPay && b.payBy
        ? `Paga antes del ${wallClock(b.payBy)}`
        : b.status === 'REQUESTED'
          ? 'Esperando la respuesta del cuidador'
          : b.status === 'WAITING_PAYMENT'
            ? 'Esperando el pago del dueño'
            : null;
  return (
    <Link
      href={`/reservas/${b.id}`}
      className="block rounded-card border border-line bg-card p-4 transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-display text-lg font-semibold text-ink">
            {SERVICE_INFO[b.service].label} · {b.petName}
          </p>
          <p className="text-sm text-muted-foreground">
            {b.role === 'SITTER' ? 'Dueño' : 'Cuidador'}: {other}
          </p>
        </div>
        <Badge variant={STATUS_INFO[b.status].variant}>{STATUS_INFO[b.status].label}</Badge>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
        <span className="flex items-center gap-1.5">
          <CalendarDaysIcon className="size-4" aria-hidden="true" />
          {dayLabel(b.startDate)}
          {b.endDate !== b.startDate && ` → ${dayLabel(b.endDate)}`}
        </span>
        <span className="flex items-center gap-1.5">
          <PawPrintIcon className="size-4" aria-hidden="true" />
          {unitsText(b.units, b.priceUnit)}
        </span>
        {amount != null && <span className="font-semibold text-ink">{formatCLP(amount)}</span>}
      </div>
      {nudge && (
        <p className={b.canAccept || b.canPay ? 'mt-2 text-sm font-medium text-amber-800' : 'mt-2 text-sm text-muted-foreground'}>
          {nudge}
        </p>
      )}
    </Link>
  );
}
