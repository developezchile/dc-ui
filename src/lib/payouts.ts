import { call } from '@/lib/sitters';

/** How a sitter gets paid once a care is over. Payouts are sent by hand by an admin. */
export type PayoutMethodType = 'MERCADOPAGO' | 'BANK_TRANSFER';

export interface PayoutMethodView {
  method: PayoutMethodType | null;
  mpAccount: string | null;
  hasBankAccount: boolean;
  /** Whether there's somewhere to pay them right now. */
  ready: boolean;
}

export interface AdminPayout {
  id: number;
  paymentId: number;
  takeCareId: number | null;
  petName: string | null;
  sitterId: number;
  sitterName: string | null;
  sitterEmail: string | null;
  amount: number;
  currency: string;
  status: 'PENDING_BANK_ACCOUNT' | 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  method: PayoutMethodType | null;
  destination: string | null;
  paidReference: string | null;
  lastErrorMessage: string | null;
  createdAt: string;
  completedAt: string | null;
  manual: boolean;
}

export const PAYOUT_STATUS_LABEL: Record<AdminPayout['status'], string> = {
  PENDING_BANK_ACCOUNT: 'Sin datos de pago',
  PENDING: 'Por pagar',
  PROCESSING: 'En proceso',
  COMPLETED: 'Pagado',
  FAILED: 'Falló',
};

export const payoutMethodApi = {
  get: () => call<PayoutMethodView>('/sitters/me/payout-method'),
  save: (method: PayoutMethodType, mpAccount: string | null) =>
    call<PayoutMethodView>('/sitters/me/payout-method', { method: 'PUT', body: JSON.stringify({ method, mpAccount }) }),
};

export const adminPayoutApi = {
  list: () => call<AdminPayout[]>('/admin/payouts'),
  markPaid: (id: number, reference: string) =>
    call<AdminPayout>(`/admin/payouts/${id}/mark-paid`, { method: 'POST', body: JSON.stringify({ reference }) }),
};
