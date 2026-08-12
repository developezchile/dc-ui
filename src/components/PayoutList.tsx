'use client';

import { Payout } from '@/lib/api';

const STATUS_STYLES: Record<Payout['status'], string> = {
  PENDING_BANK_ACCOUNT: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  PENDING: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
  PROCESSING: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  COMPLETED: 'bg-pine-100 text-pine-800 dark:bg-pine-900/30 dark:text-pine-400',
  FAILED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

const STATUS_LABELS: Record<Payout['status'], string> = {
  PENDING_BANK_ACCOUNT: 'Waiting for bank account',
  PENDING: 'Queued',
  PROCESSING: 'Processing',
  COMPLETED: 'Paid out',
  FAILED: 'Failed',
};

interface PayoutListProps {
  payouts: Payout[];
}

export default function PayoutList({ payouts }: PayoutListProps) {
  if (payouts.length === 0) {
    return (
      <div className="bg-white dark:bg-stone-900 rounded-xl p-6 border border-stone-200 dark:border-stone-800 text-center text-stone-500 dark:text-stone-400 text-sm">
        No payouts yet — they show up here once an owner pays for a completed sitting.
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-stone-50 dark:bg-stone-800/50 text-stone-500 dark:text-stone-400">
          <tr>
            <th className="text-left px-4 py-3 font-medium">Pet</th>
            <th className="text-left px-4 py-3 font-medium">Amount</th>
            <th className="text-left px-4 py-3 font-medium">Status</th>
            <th className="text-left px-4 py-3 font-medium">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
          {payouts.map((payout) => (
            <tr key={payout.id}>
              <td className="px-4 py-3 text-stone-900 dark:text-white">{payout.petName ?? '—'}</td>
              <td className="px-4 py-3 text-stone-900 dark:text-white">${payout.amount} {payout.currency}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[payout.status]}`}>
                  {STATUS_LABELS[payout.status]}
                </span>
                {payout.status === 'FAILED' && payout.lastErrorMessage && (
                  <p className="text-xs text-red-500 dark:text-red-400 mt-1">{payout.lastErrorMessage}</p>
                )}
              </td>
              <td className="px-4 py-3 text-stone-500 dark:text-stone-400">
                {new Date(payout.completedAt ?? payout.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
