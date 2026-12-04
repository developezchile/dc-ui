'use client';

import { useEffect, useId, useState } from 'react';
import { ZapIcon, LandmarkIcon } from 'lucide-react';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { payoutMethodApi, type PayoutMethodType, type PayoutMethodView } from '@/lib/payouts';

const OPTIONS: { value: PayoutMethodType; title: string; text: string; icon: typeof ZapIcon }[] = [
  {
    value: 'MERCADOPAGO',
    title: 'Cuenta Mercado Pago (más rápido)',
    text: 'Lo más rápido: te pagamos a tu cuenta Mercado Pago cuando termina el cuidado.',
    icon: ZapIcon,
  },
  {
    value: 'BANK_TRANSFER',
    title: 'Transferencia bancaria',
    text: 'Te pagamos a la cuenta bancaria que registres abajo cuando termina el cuidado; puede tardar un día hábil más.',
    icon: LandmarkIcon,
  },
];

/**
 * Where the sitter wants their share once a care ends (and the pet is back home). Mercado Pago is
 * offered first: MercadoPago to MercadoPago is instant.
 */
export default function PayoutMethodCard({ refreshKey }: { refreshKey?: string }) {
  const ids = useId();
  const [view, setView] = useState<PayoutMethodView | null>(null);
  const [method, setMethod] = useState<PayoutMethodType>('MERCADOPAGO');
  const [mpAccount, setMpAccount] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let alive = true;
    payoutMethodApi
      .get()
      .then((v) => {
        if (!alive) return;
        setView(v);
        setMethod(v.method ?? 'MERCADOPAGO');
        setMpAccount(v.mpAccount ?? '');
      })
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [refreshKey]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      setView(await payoutMethodApi.save(method, method === 'MERCADOPAGO' ? mpAccount.trim() : view?.mpAccount ?? null));
      setSaved(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (!view && !error) {
    return (
      <Card className="mb-6">
        <CardContent className="flex justify-center py-6">
          <Spinner />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6">
      <CardContent>
        <form onSubmit={save} className="space-y-4">
          <div>
            <h3 className="font-semibold text-ink">¿Cómo quieres recibir tus pagos?</h3>
            <p className="text-sm text-muted-foreground">
              Te pagamos tu parte cuando termina el cuidado y la mascota vuelve con su dueño.
            </p>
          </div>
          <div role="radiogroup" aria-label="Método de pago" className="grid gap-2 sm:grid-cols-2">
            {OPTIONS.map((o) => {
              const Icon = o.icon;
              const checked = method === o.value;
              return (
                <label
                  key={o.value}
                  className={cn(
                    'flex cursor-pointer gap-3 rounded-card border p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring',
                    checked ? 'border-primary bg-brand-50' : 'border-line hover:bg-cream'
                  )}
                >
                  <input
                    type="radio"
                    name={`${ids}-method`}
                    value={o.value}
                    checked={checked}
                    onChange={() => setMethod(o.value)}
                    className="sr-only"
                  />
                  <Icon className={cn('mt-0.5 size-5 shrink-0', checked ? 'text-primary' : 'text-ink-soft')} aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold text-ink">{o.title}</span>
                    <span className="block text-xs text-muted-foreground">{o.text}</span>
                  </span>
                </label>
              );
            })}
          </div>

          {method === 'MERCADOPAGO' ? (
            <div className="space-y-1.5">
              <label htmlFor={`${ids}-mp`} className="text-sm font-medium text-ink">
                Correo de tu cuenta Mercado Pago
              </label>
              <Input
                id={`${ids}-mp`}
                type="email"
                autoComplete="email"
                required
                placeholder="tu@correo.cl"
                value={mpAccount}
                onChange={(e) => setMpAccount(e.target.value)}
              />
            </div>
          ) : (
            !view?.hasBankAccount && (
              <p className="text-sm text-amber-800">Primero registra tu cuenta bancaria más abajo.</p>
            )
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {saved && !error && (
            <Alert variant="success">
              <AlertDescription>Listo, guardamos cómo quieres recibir tus pagos.</AlertDescription>
            </Alert>
          )}
          {view && !view.ready && !saved && (
            <p className="text-sm text-amber-800">
              Todavía no tenemos dónde pagarte: si tienes pagos pendientes, quedan retenidos hasta que completes esto.
            </p>
          )}
          <Button type="submit" disabled={saving || (method === 'BANK_TRANSFER' && !view?.hasBankAccount)}>
            {saving && <Spinner />}
            Guardar
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
