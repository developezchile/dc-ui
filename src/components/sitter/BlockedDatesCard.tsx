'use client';

import { useEffect, useId, useState } from 'react';
import { CalendarOffIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/sitter/fields';
import { availabilityApi, shortDate, todayInChile, type BlockedDates } from '@/lib/sitters';

/**
 * The days the sitter isn't taking anything (a trip, a busy week). They stop showing up in date
 * searches and those days appear taken on their calendar; owners never see the reason.
 */
export default function BlockedDatesCard() {
  const ids = useId();
  const today = todayInChile();
  const [blocks, setBlocks] = useState<BlockedDates[] | null>(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    availabilityApi
      .listBlocked()
      .then((list) => alive && setBlocks(list))
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!from) return;
    setBusy(true);
    setError('');
    try {
      const created = await availabilityApi.block(from, to, reason);
      setBlocks((list) => [...(list ?? []), created].sort((a, b) => a.from.localeCompare(b.from)));
      setFrom('');
      setTo('');
      setReason('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    setError('');
    try {
      await availabilityApi.unblock(id);
      setBlocks((list) => (list ?? []).filter((b) => b.id !== id));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Días no disponibles</CardTitle>
        <CardDescription>
          Bloquea los días en que no puedes cuidar. No aparecerás en búsquedas con esas fechas. Los dueños no ven el
          motivo.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {blocks && blocks.length > 0 && (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {blocks.map((b) => (
              <li key={b.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                <CalendarOffIcon className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <span className="font-medium text-ink">
                  {b.from === b.to ? shortDate(b.from) : `${shortDate(b.from)} – ${shortDate(b.to)}`}
                </span>
                {b.reason && <span className="truncate text-muted-foreground">{b.reason}</span>}
                <Button
                  variant="ghost"
                  size="icon"
                  className="ml-auto"
                  onClick={() => remove(b.id)}
                  aria-label={`Quitar bloqueo del ${shortDate(b.from)}`}
                >
                  <Trash2Icon />
                </Button>
              </li>
            ))}
          </ul>
        )}
        {blocks && blocks.length === 0 && (
          <p className="text-sm text-muted-foreground">No tienes días bloqueados.</p>
        )}
        <form onSubmit={add} className="grid gap-3 sm:grid-cols-[1fr_1fr_1.4fr_auto] sm:items-end">
          <Field label="Desde" htmlFor={`${ids}-from`}>
            <Input
              id={`${ids}-from`}
              type="date"
              min={today}
              required
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                if (to && to < e.target.value) setTo('');
              }}
            />
          </Field>
          <Field label="Hasta" htmlFor={`${ids}-to`}>
            <Input id={`${ids}-to`} type="date" min={from || today} value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
          <Field label="Motivo (solo tú lo ves)" htmlFor={`${ids}-reason`}>
            <Input
              id={`${ids}-reason`}
              maxLength={120}
              placeholder="Ej: vacaciones"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </Field>
          <Button type="submit" variant="outline" disabled={busy || !from}>
            <PlusIcon />
            Bloquear
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
