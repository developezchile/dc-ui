'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import { CircleCheckIcon } from 'lucide-react';
import { authApi } from '@/lib/api';
import AuthFrame from '@/components/AuthFrame';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import ButtonLink from '@/components/ui/button-link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Status = 'verifying' | 'success' | 'error';

function VerifyEmailContent() {
  const params = useSearchParams();
  const token = params.get('token');
  const [status, setStatus] = useState<Status>(token ? 'verifying' : 'error');
  const [message, setMessage] = useState(token ? '' : 'Falta el token de verificación.');

  useEffect(() => {
    if (!token) return;
    authApi.verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.message);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err instanceof Error ? err.message : 'No pudimos verificar tu correo');
      });
  }, [token]);

  return (
    <AuthFrame>
      <Card className="w-full rounded-panel shadow-xl shadow-ink/5">
        <CardHeader>
          <CardTitle className="text-2xl">Dos Colas</CardTitle>
        </CardHeader>
        <CardContent>
          {status === 'verifying' && (
            <div className="flex flex-col items-center gap-3 py-4">
              <Spinner className="size-7 text-primary" />
              <p className="text-muted-foreground">Verificando tu correo...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-4">
              <Alert variant="success">
                <CircleCheckIcon />
                <AlertDescription className="font-medium">{message}</AlertDescription>
              </Alert>
              <ButtonLink href="/login" className="w-full">
                Ir a iniciar sesión
              </ButtonLink>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-4">
              <Alert variant="destructive">
                <AlertDescription>{message}</AlertDescription>
              </Alert>
              <p className="text-sm text-muted-foreground">
                ¿Necesitas un enlace nuevo?{' '}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  Inicia sesión
                </Link>{' '}
                y te ofreceremos reenviarlo.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </AuthFrame>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="auth-bg min-h-dvh flex-1" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
