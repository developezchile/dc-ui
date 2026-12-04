'use client';

import { useState } from 'react';
import { TakeCare, paymentApi } from '@/lib/api';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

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

  const row = (label: string, value: React.ReactNode) => (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium text-ink">{value}</span>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-card border border-line bg-cream p-4">
        {row('Pet', takeCare.petName)}
        {row('Sitter', takeCare.sitterName)}
        {row('Dates', <>{takeCare.startDate} → {takeCare.endDate}</>)}
        <div className="space-y-2 border-t border-line pt-2">
          {row('Service cost', <>${takeCare.totalAmount}</>)}
          {row('Platform fee (10%)', <>${platformFeeAmount}</>)}
        </div>
        <div className="flex items-baseline justify-between border-t border-line pt-2">
          <span className="font-semibold text-ink">Total to pay</span>
          <span className="font-display text-xl font-bold text-primary">
            ${totalWithFee} CLP
          </span>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        You&apos;ll be redirected to Fintoc to complete this payment via bank transfer.
      </p>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handlePay} disabled={loading}>
          {loading && <Spinner />}
          {loading ? 'Redirecting…' : 'Pay with Fintoc'}
        </Button>
      </div>
    </div>
  );
}
