'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import { paymentApi } from '@/lib/api';

type Status = 'checking' | 'success' | 'cancelled' | 'processing' | 'failed';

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
    <div className="min-h-screen bg-cream dark:bg-stone-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-xl p-8 border border-stone-200 dark:border-stone-800 text-center">
          <h1 className="text-3xl font-bold text-stone-900 dark:text-white mb-6">Dos Colas</h1>

          {status === 'checking' && (
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 border-4 border-clay-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-stone-600 dark:text-stone-400">Confirming your payment...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-4">
              <div className="mx-auto h-14 w-14 rounded-full bg-pine-100 dark:bg-pine-900/30 flex items-center justify-center">
                <svg className="h-8 w-8 text-pine-600 dark:text-pine-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-lg font-semibold text-stone-900 dark:text-white">Payment successful</p>
              <p className="text-stone-600 dark:text-stone-400 text-sm">
                Your payment was received. The sitter&apos;s share is routed to them automatically.
              </p>
            </div>
          )}

          {status === 'cancelled' && (
            <div className="space-y-4">
              <div className="mx-auto h-14 w-14 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <svg className="h-8 w-8 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <p className="text-lg font-semibold text-stone-900 dark:text-white">Payment cancelled</p>
              <p className="text-stone-600 dark:text-stone-400 text-sm">
                No charge was made. You can try again from the home page whenever you&apos;re ready.
              </p>
            </div>
          )}

          {status === 'processing' && (
            <div className="space-y-4">
              <p className="text-lg font-semibold text-stone-900 dark:text-white">Still processing</p>
              <p className="text-stone-600 dark:text-stone-400 text-sm">
                Fintoc hasn&apos;t confirmed this payment yet. Check back in a minute — it&apos;ll update
                automatically once confirmed.
              </p>
            </div>
          )}

          {status === 'failed' && (
            <div className="space-y-4">
              <p className="text-red-600 dark:text-red-400 font-medium">We couldn&apos;t confirm this payment.</p>
              <p className="text-stone-600 dark:text-stone-400 text-sm">
                If you were charged, contact support — otherwise, feel free to try again.
              </p>
            </div>
          )}

          <Link
            href="/home"
            className="mt-6 inline-block px-6 py-3 bg-clay-500 text-white rounded-lg hover:bg-clay-600 transition-colors font-medium"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense>
      <PaymentResultContent />
    </Suspense>
  );
}
