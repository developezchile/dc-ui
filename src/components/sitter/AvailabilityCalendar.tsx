'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2Icon, ChevronLeftIcon, ChevronRightIcon, XCircleIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { fieldClass } from '@/components/sitter/fields';
import {
  SERVICE_INFO,
  searchApi,
  shortDate,
  todayInChile,
  type PublicSitterService,
  type ServiceType,
  type SitterCalendar,
} from '@/lib/sitters';
import { cn } from '@/lib/utils';

const MONTH = new Intl.DateTimeFormat('es-CL', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const DAY_NAMES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "Diciembre de 2026": only the month's first letter in capitals. */
function monthLabel(first: string): string {
  const label = MONTH.format(new Date(`${first}T00:00:00Z`));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** The days of the month of {@code first} (YYYY-MM-01), padded so Monday is the first column. */
function monthGrid(first: string): (string | null)[] {
  const start = new Date(`${first}T00:00:00Z`);
  const pad = (start.getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array(pad).fill(null);
  for (let d = new Date(start); d.getUTCMonth() === start.getUTCMonth(); d.setUTCDate(d.getUTCDate() + 1)) {
    cells.push(d.toISOString().slice(0, 10));
  }
  return cells;
}

/**
 * The next 90 days of one of the sitter's services: free days in plain, taken ones struck through.
 * It says nothing about why a day is taken. If the owner came from a search with dates, those are
 * marked and the calendar says whether the sitter can take them.
 */
export default function AvailabilityCalendar({
  sitterId,
  services,
}: {
  sitterId: number;
  services: PublicSitterService[];
}) {
  const params = useSearchParams();
  const wanted = params.get('service') as ServiceType | null;
  const [service, setService] = useState<ServiceType>(
    services.find((s) => s.type === wanted)?.type ?? services[0].type,
  );
  const [calendar, setCalendar] = useState<SitterCalendar | null>(null);
  const [failed, setFailed] = useState(false);
  const today = todayInChile();
  const [month, setMonth] = useState(0);

  const from = params.get('from') || '';
  const to = params.get('to') || '';
  // Nights end the day before checkout, as the API counts them.
  const nightly = services.find((s) => s.type === service)?.priceUnit === 'NIGHT';
  const lastDay = from ? (to && to > from ? (nightly ? addDays(to, -1) : to) : from) : '';

  useEffect(() => {
    let alive = true;
    searchApi
      .calendar(sitterId, service)
      .then((c) => {
        if (!alive) return;
        setCalendar(c);
        setFailed(false);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [sitterId, service]);

  const unavailable = useMemo(() => new Set(calendar?.unavailable ?? []), [calendar]);
  const months = useMemo(() => {
    const first = `${today.slice(0, 7)}-01`;
    return [0, 1, 2, 3].map((i) => {
      const d = new Date(`${first}T00:00:00Z`);
      d.setUTCMonth(d.getUTCMonth() + i);
      return d.toISOString().slice(0, 10);
    });
  }, [today]);

  const fits =
    calendar && from && lastDay && from >= calendar.from && lastDay <= calendar.to
      ? ![...unavailable].some((d) => d >= from && d <= lastDay)
      : null;

  const shown = months[month];
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-xl font-medium text-ink">Disponibilidad</h2>
        {services.length > 1 && (
          <select
            aria-label="Servicio"
            className={cn(fieldClass, 'w-auto py-1.5 text-sm')}
            value={service}
            onChange={(e) => setService(e.target.value as ServiceType)}
          >
            {services.map((s) => (
              <option key={s.type} value={s.type}>
                {SERVICE_INFO[s.type].label}
              </option>
            ))}
          </select>
        )}
      </div>

      {fits !== null && (
        <p
          className={cn(
            'flex items-start gap-2 rounded-xl px-3 py-2 text-sm',
            fits ? 'bg-sage-50 text-sage-800' : 'bg-red-50 text-red-800',
          )}
        >
          {fits ? <CheckCircle2Icon className="mt-0.5 size-4 shrink-0" /> : <XCircleIcon className="mt-0.5 size-4 shrink-0" />}
          {fits
            ? `Disponible del ${shortDate(from)}${to && to !== from ? ` al ${shortDate(to)}` : ''}.`
            : `No está disponible todos los días entre el ${shortDate(from)} y el ${shortDate(to || from)}.`}
        </p>
      )}

      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => setMonth((m) => m - 1)} disabled={month === 0} aria-label="Mes anterior">
          <ChevronLeftIcon />
        </Button>
        <span className="text-sm font-semibold text-ink">{monthLabel(shown)}</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMonth((m) => m + 1)}
          disabled={month === months.length - 1}
          aria-label="Mes siguiente"
        >
          <ChevronRightIcon />
        </Button>
      </div>

      {failed ? (
        <p className="text-sm text-muted-foreground">No pudimos cargar la disponibilidad.</p>
      ) : (
        <div className={cn('grid grid-cols-7 gap-1 text-center text-sm', !calendar && 'animate-pulse opacity-50')}>
          {DAY_NAMES.map((d, i) => (
            <span key={i} className="pb-1 text-xs font-medium text-muted-foreground" aria-hidden="true">
              {d}
            </span>
          ))}
          {monthGrid(shown).map((day, i) => {
            if (!day) return <span key={`pad-${i}`} />;
            const outside = !calendar || day < calendar.from || day > calendar.to;
            const taken = unavailable.has(day);
            const picked = from && day >= from && day <= (lastDay || from);
            return (
              <span
                key={day}
                title={outside ? undefined : taken ? 'No disponible' : 'Disponible'}
                className={cn(
                  'grid aspect-square place-items-center rounded-lg tabular-nums',
                  outside && 'text-ink-muted/40',
                  !outside && taken && 'text-ink-muted line-through decoration-ink-muted/60',
                  !outside && !taken && 'font-medium text-ink',
                  picked && (taken ? 'bg-red-100 text-red-800' : 'bg-primary text-primary-foreground'),
                )}
              >
                <span className="sr-only">
                  {shortDate(day)}: {outside ? 'sin información' : taken ? 'no disponible' : 'disponible'}
                </span>
                <span aria-hidden="true">{Number(day.slice(8))}</span>
              </span>
            );
          })}
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        Los días tachados el cuidador no está disponible. Mostramos los próximos 90 días.
      </p>
    </div>
  );
}
