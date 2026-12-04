'use client';

import { useState } from 'react';
import { TakeCare, paymentApi } from '@/lib/api';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { formatCLP } from '@/lib/sitters';

// display only — keep in sync with PLATFORM_FEE_PERCENTAGE in AppConfig (dc-api-v2)
const PLATFORM_FEE_PERCENTAGE = 0.10;

interface PaymentModalProps {
  takeCare: TakeCare;
  userId: number;
  onClose: () => void;
}

/** Creates the payment and sends the browser to Mercado Pago's checkout (Checkout Pro), which
 *  brings the owner back to /payment/result when they finish. */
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
        description: `Cuidado de ${takeCare.petName} (${takeCare.startDate} → ${takeCare.endDate})`,
      });
      if (!payment.redirectUrl) {
        throw new Error('No se pudo abrir el pago');
      }
      window.location.href = payment.redirectUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar el pago');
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
        {row('Mascota', takeCare.petName)}
        {row('Cuidador', takeCare.sitterName)}
        {row('Fechas', <>{takeCare.startDate} → {takeCare.endDate}</>)}
        <div className="space-y-2 border-t border-line pt-2">
          {row('Costo del servicio', formatCLP(takeCare.totalAmount))}
          {row('Comisión de la plataforma (10%)', formatCLP(platformFeeAmount))}
        </div>
        <div className="flex items-baseline justify-between border-t border-line pt-2">
          <span className="font-semibold text-ink">Total a pagar</span>
          <span className="font-display text-xl font-bold text-primary">
            {formatCLP(totalWithFee)}
          </span>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Te llevaremos a Mercado Pago para que pagues con tarjeta o con tu saldo de Mercado Pago.
      </p>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button onClick={handlePay} disabled={loading}>
          {loading && <Spinner />}
          {loading ? 'Redirigiendo…' : 'Pagar con Mercado Pago'}
        </Button>
      </div>
    </div>
  );
}
