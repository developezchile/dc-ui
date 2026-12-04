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
  // Mercado Pago comes back with result=success|failure|pending (our own param on its back_urls).
  const result = params.get('result') ?? params.get('status');

  const [status, setStatus] = useState<Status>(paymentId ? 'checking' : 'failed');

  useEffect(() => {
    if (!paymentId) return;
    paymentApi.sync(Number(paymentId))
      .then((payment) => {
        if (payment.status === 'COMPLETED') setStatus('success');
        else if (payment.status === 'FAILED') setStatus('failed');
        else setStatus(result === 'failure' || result === 'cancelled' ? 'cancelled' : 'processing');
      })
      .catch(() => setStatus('failed'));
  }, [paymentId, result]);

  return (
    <AuthFrame>
      <Card className="w-full rounded-panel text-center shadow-xl shadow-ink/5">
        <CardContent className="space-y-4 py-4">
          {status === 'checking' && (
            <div className="flex flex-col items-center gap-3">
              <Spinner className="size-7 text-primary" />
              <p className="text-muted-foreground">Confirmando tu pago…</p>
            </div>
          )}

          {status === 'success' && (
            <>
              <StatusIcon className="bg-sage-50 text-sage-700">
                <CheckIcon />
              </StatusIcon>
              <p className="font-display text-xl font-semibold text-ink">Pago recibido</p>
              <p className="text-sm text-muted-foreground">
                Tu reserva quedó confirmada. Al cuidador le pagamos cuando termina el cuidado.
              </p>
            </>
          )}

          {status === 'cancelled' && (
            <>
              <StatusIcon className="bg-amber-50 text-amber-800">
                <XIcon />
              </StatusIcon>
              <p className="font-display text-xl font-semibold text-ink">El pago no se completó</p>
              <p className="text-sm text-muted-foreground">
                No se hizo ningún cargo. Puedes volver a intentarlo desde la reserva.
              </p>
            </>
          )}

          {status === 'processing' && (
            <>
              <StatusIcon className="bg-brand-50 text-brand-700">
                <ClockIcon />
              </StatusIcon>
              <p className="font-display text-xl font-semibold text-ink">Pago en proceso</p>
              <p className="text-sm text-muted-foreground">
                Mercado Pago todavía no confirma el pago. Revisa tu reserva en unos minutos: se actualiza
                sola cuando se confirma.
              </p>
            </>
          )}

          {status === 'failed' && (
            <>
              <StatusIcon className="bg-red-50 text-red-600">
                <CircleAlertIcon />
              </StatusIcon>
              <p className="font-medium text-red-600">No pudimos confirmar este pago.</p>
              <p className="text-sm text-muted-foreground">
                Si se te hizo un cargo, escríbenos; si no, puedes intentarlo de nuevo.
              </p>
            </>
          )}

          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/reservas">Mis reservas</ButtonLink>
            <ButtonLink href="/home" variant="outline">
              Ir al inicio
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
