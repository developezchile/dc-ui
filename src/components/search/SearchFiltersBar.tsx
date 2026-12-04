'use client';

import { useEffect, useId, useState } from 'react';
import { LocateFixedIcon, SearchIcon, SlidersHorizontalIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, fieldClass } from '@/components/sitter/fields';
import {
  PET_SIZE_LABEL,
  SERVICE_INFO,
  SERVICE_TYPES,
  SPECIES_LABEL,
  queryFrom,
  searchApi,
  todayInChile,
  type PetSize,
  type SearchFilters,
  type ServiceType,
  type Species,
} from '@/lib/sitters';

/** Loaded once per visit: 345 names for the commune autocomplete. */
let communesPromise: Promise<string[]> | null = null;

/**
 * The search form. It edits a draft and hands it over on submit, so typing a commune doesn't fire a
 * search per letter. "Cerca de mí" sends the browser's position rounded to ~1 km.
 */
export default function SearchFiltersBar({
  filters,
  onSearch,
}: {
  filters: SearchFilters;
  onSearch: (next: SearchFilters) => void;
}) {
  const ids = useId();
  const [draft, setDraft] = useState(filters);
  const [communes, setCommunes] = useState<string[]>([]);
  const [moreOpen, setMoreOpen] = useState(Boolean(filters.species || filters.petSize || filters.maxPrice));
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState('');
  const today = todayInChile();

  // When the URL changes (back button, a link), the form follows it.
  const filtersKey = queryFrom(filters);
  const [seen, setSeen] = useState(filtersKey);
  if (seen !== filtersKey) {
    setSeen(filtersKey);
    setDraft(filters);
  }

  useEffect(() => {
    communesPromise ??= searchApi.communes().catch(() => []);
    let alive = true;
    communesPromise.then((names) => alive && setCommunes(names));
    return () => {
      alive = false;
    };
  }, []);

  const set = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const submit = (next: SearchFilters) => onSearch({ ...next, page: '' });

  const nearMe = () => {
    if (!navigator.geolocation) {
      setLocateError('Tu navegador no comparte la ubicación.');
      return;
    }
    setLocating(true);
    setLocateError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const next = {
          ...draft,
          commune: '',
          lat: pos.coords.latitude.toFixed(2),
          lng: pos.coords.longitude.toFixed(2),
          sort: draft.sort || ('DISTANCE' as const),
        };
        setDraft(next);
        submit(next);
      },
      () => {
        setLocating(false);
        setLocateError('No pudimos obtener tu ubicación. Escribe tu comuna.');
      },
      { maximumAge: 600_000, timeout: 10_000 },
    );
  };

  const usingPosition = Boolean(draft.lat && draft.lng && !draft.commune);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(draft.commune ? { ...draft, lat: '', lng: '' } : draft);
      }}
      className="space-y-3 rounded-panel border border-line bg-card p-4 shadow-sm"
      aria-label="Buscar cuidadores"
    >
      <div className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_auto] md:items-end">
        <Field label="Comuna" htmlFor={`${ids}-commune`}>
          <div className="flex gap-2">
            <Input
              id={`${ids}-commune`}
              list={`${ids}-communes`}
              placeholder={usingPosition ? 'Cerca de tu ubicación' : 'Ej: Providencia'}
              value={draft.commune}
              onChange={(e) => set('commune', e.target.value)}
              autoComplete="off"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={nearMe}
              disabled={locating}
              aria-label="Buscar cerca de mí"
              title="Cerca de mí"
            >
              <LocateFixedIcon className={locating ? 'animate-pulse' : undefined} />
            </Button>
          </div>
          <datalist id={`${ids}-communes`}>
            {communes.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </Field>
        <Field label="Servicio" htmlFor={`${ids}-service`}>
          <select
            id={`${ids}-service`}
            className={fieldClass}
            value={draft.service}
            onChange={(e) => set('service', e.target.value as ServiceType | '')}
          >
            <option value="">Todos</option>
            {SERVICE_TYPES.map((type) => (
              <option key={type} value={type}>
                {SERVICE_INFO[type].label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Desde" htmlFor={`${ids}-from`}>
          <Input
            id={`${ids}-from`}
            type="date"
            min={today}
            value={draft.from}
            onChange={(e) => {
              const from = e.target.value;
              setDraft((d) => ({ ...d, from, to: d.to && d.to < from ? '' : d.to }));
            }}
          />
        </Field>
        <Field label="Hasta" htmlFor={`${ids}-to`}>
          <Input
            id={`${ids}-to`}
            type="date"
            min={draft.from || today}
            value={draft.to}
            onChange={(e) => set('to', e.target.value)}
          />
        </Field>
        <Button type="submit" className="md:mb-px">
          <SearchIcon />
          Buscar
        </Button>
      </div>

      {draft.from && !draft.service && (
        <p className="text-xs text-muted-foreground">Elige un servicio para buscar por fechas.</p>
      )}
      {locateError && <p className="text-xs text-red-600">{locateError}</p>}

      <div>
        <button
          type="button"
          onClick={() => setMoreOpen((o) => !o)}
          aria-expanded={moreOpen}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"
        >
          <SlidersHorizontalIcon className="size-4" />
          {moreOpen ? 'Menos filtros' : 'Más filtros'}
        </button>
        {moreOpen && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            <Field label="Mascota" htmlFor={`${ids}-species`}>
              <select
                id={`${ids}-species`}
                className={fieldClass}
                value={draft.species}
                onChange={(e) => set('species', e.target.value as Species | '')}
              >
                <option value="">Cualquiera</option>
                {(Object.keys(SPECIES_LABEL) as Species[]).map((s) => (
                  <option key={s} value={s}>
                    {SPECIES_LABEL[s]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tamaño" htmlFor={`${ids}-size`}>
              <select
                id={`${ids}-size`}
                className={fieldClass}
                value={draft.petSize}
                onChange={(e) => set('petSize', e.target.value as PetSize | '')}
              >
                <option value="">Cualquiera</option>
                {(Object.keys(PET_SIZE_LABEL) as PetSize[]).map((s) => (
                  <option key={s} value={s}>
                    {PET_SIZE_LABEL[s]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Precio máximo" htmlFor={`${ids}-max`} hint="Por noche, día, hora o paseo.">
              <Input
                id={`${ids}-max`}
                inputMode="numeric"
                placeholder="Sin límite"
                value={draft.maxPrice}
                onChange={(e) => set('maxPrice', e.target.value.replace(/\D/g, ''))}
              />
            </Field>
            <Field label="Distancia" htmlFor={`${ids}-radius`}>
              <select
                id={`${ids}-radius`}
                className={fieldClass}
                value={draft.radiusKm}
                onChange={(e) => set('radiusKm', e.target.value)}
              >
                <option value="">Hasta 10 km</option>
                <option value="3">Hasta 3 km</option>
                <option value="5">Hasta 5 km</option>
                <option value="25">Hasta 25 km</option>
                <option value="50">Hasta 50 km</option>
              </select>
            </Field>
          </div>
        )}
      </div>
    </form>
  );
}
