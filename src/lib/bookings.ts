import { call, type CancellationPolicy, type PriceUnit, type Review, type ServiceType } from '@/lib/sitters';

/** Direct bookings (entrega 3). Amounts are whole CLP; times are Chile's wall-clock time (no zone). */

export type BookingStatus =
  | 'REQUESTED'
  | 'WAITING_PAYMENT'
  | 'ON_SITTER'
  | 'COMPLETED'
  | 'PAID'
  | 'DECLINED'
  | 'EXPIRED'
  | 'CANCELLED';

export interface Refund {
  id: number;
  amount: number;
  reason: string;
  requestedBy: string;
  status: 'PENDING' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'NEEDS_MANUAL';
  lastError: string | null;
  bookingId: number | null;
  paymentId: number;
  providerRefundId: string | null;
  createdAt: string;
  processedAt: string | null;
}

export interface Booking {
  id: number;
  status: BookingStatus;
  role: 'OWNER' | 'SITTER' | 'ADMIN';
  service: ServiceType;
  priceUnit: PriceUnit;
  petId: number;
  petName: string;
  ownerName: string;
  sitterId: number;
  sitterName: string;
  startDate: string;
  endDate: string;
  startsAt: string;
  quantity: number;
  units: number;
  notes: string | null;
  cancellationPolicy: CancellationPolicy;
  ownerUnitPrice?: number;
  ownerTotal?: number;
  platformFee?: number;
  unitPrice?: number;
  sitterAmount?: number;
  respondBy: string | null;
  payBy: string | null;
  declineReason: string | null;
  cancelledBy: 'OWNER' | 'SITTER' | 'SYSTEM' | null;
  cancelReason: string | null;
  createdAt: string;
  canAccept: boolean;
  canDecline: boolean;
  canPay: boolean;
  canCancel: boolean;
  /** The sitter closes the care once it started. */
  canComplete: boolean;
  /** Only finished bookings carry a review; the owner can write one for 30 days. */
  review: Review | null;
  canReview: boolean;
  refunds?: Refund[];
}

export interface Quote {
  service: ServiceType;
  priceUnit: PriceUnit;
  startDate: string;
  endDate: string;
  quantity: number;
  units: number;
  ownerUnitPrice: number;
  ownerTotal: number;
  platformFee: number;
  cancellationPolicy: CancellationPolicy;
  available: boolean;
}

export interface CancellationPreview {
  allowed: boolean;
  refundPercent: number;
  refundAmount: number;
  message: string;
}

export interface BookingRequest {
  sitterId: number;
  service: ServiceType;
  petId: number;
  from: string;
  to: string | null;
  quantity: number | null;
  notes: string | null;
}

/** Label and Badge variant of each status. */
export const STATUS_INFO: Record<
  BookingStatus,
  { label: string; variant: 'warning' | 'success' | 'secondary' | 'destructive' }
> = {
  REQUESTED: { label: 'Esperando respuesta', variant: 'warning' },
  WAITING_PAYMENT: { label: 'Esperando pago', variant: 'warning' },
  ON_SITTER: { label: 'Confirmada', variant: 'success' },
  COMPLETED: { label: 'Terminada', variant: 'secondary' },
  PAID: { label: 'Terminada', variant: 'secondary' },
  DECLINED: { label: 'Rechazada', variant: 'destructive' },
  EXPIRED: { label: 'Vencida', variant: 'secondary' },
  CANCELLED: { label: 'Cancelada', variant: 'destructive' },
};

export const REFUND_STATUS_LABEL: Record<Refund['status'], string> = {
  PENDING: 'Registrado',
  PROCESSING: 'En proceso',
  SUCCEEDED: 'Devuelto',
  FAILED: 'Falló',
  NEEDS_MANUAL: 'Requiere gestión manual',
};

/** What the owner sees: a refund the admin has to take over is still on its way, not "failed". */
export const OWNER_REFUND_LABEL: Record<Refund['status'], string> = {
  ...REFUND_STATUS_LABEL,
  FAILED: 'En revisión',
  NEEDS_MANUAL: 'En revisión',
};

/** "3 noches", "1 día", "10 paseos", "4 horas". */
export function unitsText(units: number, unit: PriceUnit): string {
  const words: Record<PriceUnit, [string, string]> = {
    NIGHT: ['noche', 'noches'],
    DAY: ['día', 'días'],
    HOUR: ['hora', 'horas'],
    WALK: ['paseo', 'paseos'],
  };
  return `${units} ${words[unit][units === 1 ? 0 : 1]}`;
}

const dateTime = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});
const dateOnly = new Intl.DateTimeFormat('es-CL', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

/** A Chile wall-clock time from the API ("2026-12-05T12:00"), shown as is. */
export function wallClock(iso: string): string {
  return dateTime.format(new Date(`${iso.length === 16 ? `${iso}:00` : iso}Z`));
}

export function dayLabel(iso: string): string {
  return dateOnly.format(new Date(`${iso}T00:00:00Z`));
}

export const bookingApi = {
  quote: (sitterId: number, service: ServiceType, from: string, to: string, quantity?: number) => {
    const params = new URLSearchParams({ service, from });
    if (to) params.set('to', to);
    if (quantity) params.set('quantity', String(quantity));
    return call<Quote>(`/public/sitters/${sitterId}/quote?${params}`, {}, false);
  },
  request: (data: BookingRequest) => call<Booking>('/bookings', { method: 'POST', body: JSON.stringify(data) }),
  mine: () => call<Booking[]>('/bookings/mine'),
  forSitter: () => call<Booking[]>('/bookings/sitter'),
  get: (id: number | string) => call<Booking>(`/bookings/${id}`),
  accept: (id: number) => call<Booking>(`/bookings/${id}/accept`, { method: 'POST' }),
  decline: (id: number, reason: string) =>
    call<Booking>(`/bookings/${id}/decline`, { method: 'POST', body: JSON.stringify({ reason }) }),
  pay: (id: number) => call<{ redirectUrl: string | null }>(`/bookings/${id}/pay`, { method: 'POST' }),
  cancellation: (id: number) => call<CancellationPreview>(`/bookings/${id}/cancellation`),
  cancel: (id: number, reason: string) =>
    call<Booking>(`/bookings/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason }) }),
  complete: (id: number) => call<Booking>(`/bookings/${id}/complete`, { method: 'POST' }),
};

export const refundAdminApi = {
  list: () => call<Refund[]>('/admin/refunds'),
  retry: (id: number) => call<Refund>(`/admin/refunds/${id}/retry`, { method: 'POST' }),
  markRefunded: (id: number) => call<Refund>(`/admin/refunds/${id}/mark-refunded`, { method: 'POST' }),
};
