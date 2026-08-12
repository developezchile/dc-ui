'use client';

import { useState } from 'react';
import { TakeCare, paymentApi } from '@/lib/api';

// display only — keep in sync with PLATFORM_FEE_PERCENTAGE in AppConfig (dc-api-v2)
const PLATFORM_FEE_PERCENTAGE = 0.10;

interface PaymentModalProps {
  takeCare: TakeCare;
  userId: number;
  onClose: () => void;
}

/** Creates a Fintoc Checkout Session and sends the browser to Fintoc's hosted payment page —
 *  a full redirect, not an embedded widget (Fintoc's current recommended integration). Fintoc
 *  redirects back to /payment/result once the owner finishes (or cancels). */
export default function PaymentModal({ takeCare, userId, onClose }: PaymentModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const platformFeeAmount = Math.round(takeCare.totalAmount * PLATFORM_FEE_PERCENTAGE);
  const totalWithFee = takeCare.totalAmount + platformFeeAmount;

  const handlePay = async () => {
    setLoading(true);
    setError(null);
    try {
      const payment = await paymentApi.create({
        userId,
        petId: takeCare.petId,
        takeCareId: takeCare.id,
        amount: takeCare.totalAmount,
        currency: 'CLP',
        description: `Pet care for ${takeCare.petName} (${takeCare.startDate} → ${takeCare.endDate})`,
      });
      if (!payment.fintocRedirectUrl) {
        throw new Error('Fintoc did not return a checkout link');
      }
      window.location.href = payment.fintocRedirectUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start payment');
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-clay-50 dark:bg-clay-900/20 rounded-lg p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-stone-600 dark:text-stone-400">Pet</span>
          <span className="font-medium text-stone-900 dark:text-white">{takeCare.petName}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-stone-600 dark:text-stone-400">Sitter</span>
          <span className="font-medium text-stone-900 dark:text-white">{takeCare.sitterName}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-stone-600 dark:text-stone-400">Dates</span>
          <span className="font-medium text-stone-900 dark:text-white">
            {takeCare.startDate} → {takeCare.endDate}
          </span>
        </div>
        <div className="border-t border-clay-200 dark:border-clay-800 pt-2 flex justify-between text-sm">
          <span className="text-stone-600 dark:text-stone-400">Service cost</span>
          <span className="font-medium text-stone-900 dark:text-white">${takeCare.totalAmount}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-stone-600 dark:text-stone-400">Platform fee (10%)</span>
          <span className="font-medium text-stone-900 dark:text-white">${platformFeeAmount}</span>
        </div>
        <div className="border-t border-clay-200 dark:border-clay-800 pt-2 flex justify-between">
          <span className="font-semibold text-stone-900 dark:text-white">Total to pay</span>
          <span className="font-bold text-clay-600 dark:text-clay-400 text-lg">
            ${totalWithFee} CLP
          </span>
        </div>
      </div>

      <p className="text-sm text-stone-500 dark:text-stone-400">
        You&apos;ll be redirected to Fintoc to complete this payment via bank transfer.
      </p>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button
          onClick={onClose}
          disabled={loading}
          className="px-4 py-2 text-stone-700 bg-stone-100 rounded-lg hover:bg-stone-200 transition-colors dark:bg-stone-700 dark:text-stone-300 dark:hover:bg-stone-600 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={handlePay}
          disabled={loading}
          className="px-4 py-2 text-white bg-clay-500 rounded-lg font-medium hover:bg-clay-600 transition-colors disabled:opacity-50"
        >
          {loading ? 'Redirecting…' : 'Pay with Fintoc'}
        </button>
      </div>
    </div>
  );
}
