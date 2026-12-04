'use client';

import { useState } from 'react';
import { Trash2Icon } from 'lucide-react';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { CheckboxGroup, Field } from '@/components/sitter/fields';
import {
  PET_SIZE_LABEL,
  PRICE_UNIT_LABEL,
  SERVICE_INFO,
  WEEKDAYS,
  formatCLP,
  sitterProfileApi,
  type MySitterProfile,
  type MySitterService,
  type PetSize,
  type SaveServiceRequest,
  type ServiceType,
} from '@/lib/sitters';
import { cn } from '@/lib/utils';

const UNIT_FOR: Record<ServiceType, keyof typeof PRICE_UNIT_LABEL> = {
  BOARDING: 'NIGHT',
  HOUSE_SITTING: 'NIGHT',
  DAYCARE: 'DAY',
  VISIT: 'HOUR',
  WALK: 'WALK',
};

function initial(existing: MySitterService | undefined, type: ServiceType): SaveServiceRequest {
  return {
    price: existing?.price ?? 0,
    weekdays: existing?.weekdays ?? 127,
    checkIn: existing?.checkIn?.slice(0, 5) ?? (SERVICE_INFO[type].usesSchedule ? '12:00' : null),
    checkOut: existing?.checkOut?.slice(0, 5) ?? (SERVICE_INFO[type].usesSchedule ? '11:00' : null),
    maxPets: existing?.maxPets ?? 1,
    petSizes: existing?.petSizes ?? [],
    active: existing?.active ?? true,
  };
}

/**
 * One service the sitter may offer: off until they open it, then price (with what the owner will
 * see, fee included), days, check-in/out, how many pets at once and which sizes.
 */
export default function ServiceEditor({
  type,
  existing,
  feePercentage,
  onChange,
}: {
  type: ServiceType;
  existing: MySitterService | undefined;
  feePercentage: number;
  onChange: (profile: MySitterProfile) => void;
}) {
  const info = SERVICE_INFO[type];
  const [open, setOpen] = useState(!!existing);
  const [form, setForm] = useState<SaveServiceRequest>(() => initial(existing, type));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const set = <K extends keyof SaveServiceRequest>(key: K, value: SaveServiceRequest[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
  };

  // Same arithmetic as the API's PricingService (fee rounded half up to whole pesos).
  const fee = Math.round(form.price * feePercentage);
  const ownerPrice = form.price + fee;
  const unit = PRICE_UNIT_LABEL[UNIT_FOR[type]];

  const run = async (action: () => Promise<MySitterProfile>, after?: () => void) => {
    setBusy(true);
    setError(null);
    try {
      onChange(await action());
      setDirty(false);
      after?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={cn('rounded-card border p-4 sm:p-5', open ? 'border-line bg-card' : 'border-dashed border-line')}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-ink">{info.label}</h3>
            {existing && !existing.active && <Badge variant="outline">Pausado</Badge>}
            {existing?.active && (
              <span className="text-sm text-muted-foreground">
                {formatCLP(existing.ownerPrice)} {unit}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{info.description}</p>
        </div>
        {!open && (
          <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
            Ofrecer
          </Button>
        )}
      </div>

      {open && (
        <div className="mt-5 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label={`Tu precio ${unit}`}
              htmlFor={`${type}-price`}
              hint={
                form.price > 0
                  ? `El dueño verá ${formatCLP(ownerPrice)} (incluye ${formatCLP(fee)} de tarifa del servicio). Tú recibes ${formatCLP(form.price)}.`
                  : 'Lo que recibes tú. Al dueño le mostramos este monto más la tarifa del servicio.'
              }
            >
              <Input
                id={`${type}-price`}
                type="number"
                min={1000}
                step={500}
                inputMode="numeric"
                value={form.price || ''}
                onChange={(e) => set('price', Number(e.target.value))}
              />
            </Field>
            <Field label="Mascotas a la vez" htmlFor={`${type}-max`}>
              <Input
                id={`${type}-max`}
                type="number"
                min={1}
                max={10}
                inputMode="numeric"
                value={form.maxPets}
                onChange={(e) => set('maxPets', Number(e.target.value))}
              />
            </Field>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-ink">Días disponibles</legend>
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAYS.map((day, i) => {
                const on = (form.weekdays & (1 << i)) !== 0;
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set('weekdays', form.weekdays ^ (1 << i))}
                    className={cn(
                      'min-h-9 min-w-12 rounded-full border px-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                      on ? 'border-ink bg-ink text-cream' : 'border-line text-gray-600 hover:border-gray-300',
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {info.usesSchedule && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Llegada desde" htmlFor={`${type}-in`}>
                <Input id={`${type}-in`} type="time" value={form.checkIn ?? ''} onChange={(e) => set('checkIn', e.target.value || null)} />
              </Field>
              <Field label="Retiro hasta" htmlFor={`${type}-out`}>
                <Input id={`${type}-out`} type="time" value={form.checkOut ?? ''} onChange={(e) => set('checkOut', e.target.value || null)} />
              </Field>
            </div>
          )}

          <CheckboxGroup<PetSize>
            legend="Tamaños para este servicio (vacío: los de tu perfil)"
            options={(Object.keys(PET_SIZE_LABEL) as PetSize[]).map((v) => ({ value: v, label: PET_SIZE_LABEL[v] }))}
            value={form.petSizes}
            onChange={(v) => set('petSizes', v)}
          />

          <label className="flex items-center gap-3 text-sm text-gray-700">
            <Switch checked={form.active} onCheckedChange={(checked) => set('active', checked)} />
            {form.active ? 'Activo: se muestra en tu perfil' : 'Pausado: no se muestra'}
          </label>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            {existing ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={busy}
                className="text-red-600 hover:bg-red-50 hover:text-red-800"
                onClick={() =>
                  run(() => sitterProfileApi.deleteService(type), () => {
                    setOpen(false);
                    setForm(initial(undefined, type));
                  })
                }
              >
                <Trash2Icon />
                Dejar de ofrecer
              </Button>
            ) : (
              <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
            )}
            <Button
              type="button"
              disabled={busy || form.price < 1000 || form.weekdays === 0 || (!dirty && !!existing)}
              onClick={() => run(() => sitterProfileApi.saveService(type, form))}
            >
              {busy && <Spinner />}
              {existing ? 'Guardar cambios' : 'Agregar servicio'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
