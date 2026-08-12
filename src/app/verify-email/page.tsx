'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import { authApi } from '@/lib/api';

type Status = 'verifying' | 'success' | 'error';

function VerifyEmailContent() {
  const params = useSearchParams();
  const token = params.get('token');
  const [status, setStatus] = useState<Status>(token ? 'verifying' : 'error');
  const [message, setMessage] = useState(token ? '' : 'Missing verification token.');

  useEffect(() => {
    if (!token) return;
    authApi.verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.message);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err instanceof Error ? err.message : 'Verification failed');
      });
  }, [token]);

  return (
    <div className="min-h-screen bg-cream dark:bg-stone-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-xl p-8 border border-stone-200 dark:border-stone-800 text-center">
          <h1 className="text-3xl font-bold text-stone-900 dark:text-white mb-6">Dos Colas</h1>

          {status === 'verifying' && (
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 border-4 border-clay-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-stone-600 dark:text-stone-400">Verifying your email...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-4">
              <p className="text-pine-600 dark:text-pine-400 font-medium">{message}</p>
              <Link
                href="/login"
                className="inline-block px-6 py-3 bg-clay-500 text-white rounded-lg hover:bg-clay-600 transition-colors font-medium"
              >
                Go to login
              </Link>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-4">
              <p className="text-red-600 dark:text-red-400">{message}</p>
              <p className="text-stone-600 dark:text-stone-400 text-sm">
                Need a new link?{' '}
                <Link href="/login" className="text-clay-500 hover:text-clay-600 font-medium">
                  Sign in
                </Link>{' '}
                and we&apos;ll offer to resend it.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailContent />
    </Suspense>
  );
}
