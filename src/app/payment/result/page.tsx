'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { CheckIcon, XIcon, ClockIcon, CircleAlertIcon } from 'lucide-react';
import { paymentApi } from '@/lib/api';
import AuthFrame from '@/components/AuthFrame';
import Spinner from '@/components/Spinner';
import ButtonLink from '@/components/ui/button-link';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type Status = 'checking' | 'success' | 'cancelled' | 'processing' | 'failed';

function StatusIcon({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <div className={cn('mx-auto flex size-14 items-center justify-center rounded-full [&_svg]:size-7', className)}>
      {children}
    </div>
  );
}

function PaymentResultContent() {
  const params = useSearchParams();
  const paymentId = params.get('paymentId');
  const redirectStatus = params.get('status'); // 'success' | 'cancelled' — set by PaymentModal's own URLs

  const [status, setStatus] = useState<Status>(paymentId ? 'checking' : 'failed');

  useEffect(() => {
    if (!paymentId) return;
    paymentApi.syncFintoc(Number(paymentId))
      .then((payment) => {
        if (payment.status === 'COMPLETED') setStatus('success');
        else if (payment.status === 'FAILED') setStatus('failed');
        else setStatus(redirectStatus === 'cancelled' ? 'cancelled' : 'processing');
      })
      .catch(() => setStatus('failed'));
  }, [paymentId, redirectStatus]);

  return (
    <AuthFrame>
      <Card className="w-full rounded-panel text-center shadow-xl shadow-ink/5">
        <CardContent className="space-y-4 py-4">
          {status === 'checking' && (
            <div className="flex flex-col items-center gap-3">
              <Spinner className="size-7 text-primary" />
              <p className="text-muted-foreground">Confirming your payment...</p>
            </div>
          )}

          {status === 'success' && (
            <>
              <StatusIcon className="bg-sage-50 text-sage-700">
                <CheckIcon />
              </StatusIcon>
              <p className="font-display text-xl font-semibold text-ink">Payment successful</p>
              <p className="text-sm text-muted-foreground">
                Your payment was received. The sitter&apos;s share is routed to them automatically.
              </p>
            </>
          )}

          {status === 'cancelled' && (
            <>
              <StatusIcon className="bg-amber-50 text-amber-800">
                <XIcon />
              </StatusIcon>
              <p className="font-display text-xl font-semibold text-ink">Payment cancelled</p>
              <p className="text-sm text-muted-foreground">
                No charge was made. You can try again from the home page whenever you&apos;re ready.
              </p>
            </>
          )}

          {status === 'processing' && (
            <>
              <StatusIcon className="bg-brand-50 text-brand-700">
                <ClockIcon />
              </StatusIcon>
              <p className="font-display text-xl font-semibold text-ink">Still processing</p>
              <p className="text-sm text-muted-foreground">
                Fintoc hasn&apos;t confirmed this payment yet. Check back in a minute — it&apos;ll update
                automatically once confirmed.
              </p>
            </>
          )}

          {status === 'failed' && (
            <>
              <StatusIcon className="bg-red-50 text-red-600">
                <CircleAlertIcon />
              </StatusIcon>
              <p className="font-medium text-red-600">We couldn&apos;t confirm this payment.</p>
              <p className="text-sm text-muted-foreground">
                If you were charged, contact support — otherwise, feel free to try again.
              </p>
            </>
          )}

          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/reservas">Mis reservas</ButtonLink>
            <ButtonLink href="/home" variant="outline">
              Back to home
            </ButtonLink>
          </div>
        </CardContent>
      </Card>
    </AuthFrame>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense fallback={<div className="auth-bg min-h-dvh flex-1" />}>
      <PaymentResultContent />
    </Suspense>
  );
}
