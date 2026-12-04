'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { ChevronLeftIcon, ChevronRightIcon, ListIcon, MapIcon, SearchXIcon } from 'lucide-react';
import PublicFooter from '@/components/PublicFooter';
import PublicHeader from '@/components/PublicHeader';
import SearchFiltersBar from '@/components/search/SearchFiltersBar';
import SitterResultCard from '@/components/search/SitterResultCard';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import ButtonLink from '@/components/ui/button-link';
import { fieldClass } from '@/components/sitter/fields';
import { useAuth } from '@/context/AuthContext';
import { homeFor } from '@/lib/nav';
import {
  SERVICE_INFO,
  SORT_LABEL,
  filtersFrom,
  queryFrom,
  searchApi,
  type SearchFilters,
  type SearchResult,
  type SearchSort,
} from '@/lib/sitters';
import { SITE_NAME } from '@/lib/site';
import { cn } from '@/lib/utils';

// MapLibre is ~800 KB: only downloaded on the search page, and only in the browser.
const SitterMap = dynamic(() => import('@/components/search/SitterMap'), {
  ssr: false,
  loading: () => <div className="h-full min-h-72 animate-pulse rounded-panel bg-cream" />,
});

function HeaderLinks() {
  const { user } = useAuth();
  if (user) {
    return (
      <ButtonLink size="sm" variant="outline" href={homeFor(user)}>
        Mi cuenta
      </ButtonLink>
    );
  }
  return (
    <>
      <ButtonLink variant="ghost" size="sm" href="/login">
        Iniciar sesión
      </ButtonLink>
      <ButtonLink size="sm" href="/register">
        Crear cuenta
      </ButtonLink>
    </>
  );
}

function title(filters: SearchFilters, result: SearchResult | null): string {
  const what = filters.service ? SERVICE_INFO[filters.service].label : 'Cuidadores';
  const where = result?.center?.commune ?? filters.commune;
  if (where) return `${what} en ${where}`;
  if (filters.lat && filters.lng) return `${what} cerca de ti`;
  return `${what} en todo Chile`;
}

function SearchPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.toString();
  const filters = useMemo(() => filtersFrom(new URLSearchParams(query)), [query]);

  const [state, setState] = useState<{ query: string; result: SearchResult | null; error: string } | null>(null);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    let alive = true;
    searchApi
      .search(filters)
      .then((result) => alive && setState({ query, result, error: '' }))
      .catch((e: Error) => alive && setState({ query, result: null, error: e.message }));
    return () => {
      alive = false;
    };
  }, [filters, query]);

  const loading = state?.query !== query;
  const result = state?.result ?? null;

  const go = useCallback(
    (next: Partial<SearchFilters>) => {
      const q = queryFrom({ ...filters, ...next });
      router.push(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [filters, pathname, router],
  );

  // What a result card carries to the profile: the service and dates being searched.
  const profileQuery = queryFrom({ service: filters.service, from: filters.from, to: filters.to });
  const page = Number(filters.page || 0);
  const lastPage = result ? Math.max(0, Math.ceil(result.total / result.pageSize) - 1) : 0;
  const located = Boolean(result?.center);

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <PublicHeader>
        <HeaderLinks />
      </PublicHeader>
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-6 sm:px-8">
        <SearchFiltersBar filters={filters} onSearch={(next) => go(next)} />

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {title(filters, result)}
            </h1>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {loading
                ? 'Buscando…'
                : result
                  ? result.total === 1
                    ? '1 cuidador'
                    : `${result.total.toLocaleString('es-CL')} cuidadores`
                  : ''}
              {result && !loading && result.total > 0 && ' · precios con la tarifa del servicio incluida'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="sr-only">
              Ordenar
            </label>
            <select
              id="sort"
              className={cn(fieldClass, 'w-auto')}
              value={filters.sort || 'RELEVANCE'}
              onChange={(e) => go({ sort: e.target.value === 'RELEVANCE' ? '' : (e.target.value as SearchSort), page: '' })}
            >
              {(Object.keys(SORT_LABEL) as SearchSort[])
                .filter((s) => s !== 'DISTANCE' || located)
                .map((s) => (
                  <option key={s} value={s}>
                    {SORT_LABEL[s]}
                  </option>
                ))}
            </select>
            <Button
              variant="outline"
              className="lg:hidden"
              onClick={() => setShowMap((m) => !m)}
              aria-pressed={showMap}
            >
              {showMap ? <ListIcon /> : <MapIcon />}
              {showMap ? 'Lista' : 'Mapa'}
            </Button>
          </div>
        </div>

        {state?.error && (
          <Alert variant="destructive">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <section aria-label="Resultados" className={cn('space-y-3', showMap && 'hidden lg:block')}>
            {!result && loading && (
              <div className="grid place-items-center py-16">
                <Spinner />
              </div>
            )}
            {result && result.items.length === 0 && !loading && (
              <div className="rounded-panel border border-dashed border-line bg-card p-8 text-center">
                <SearchXIcon className="mx-auto mb-3 size-8 text-ink-muted" />
                <p className="font-medium text-ink">No encontramos cuidadores con esos filtros.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Prueba con otras fechas, un radio mayor o quitando algún filtro.
                </p>
                {(filters.radiusKm !== '50' && located) && (
                  <Button variant="outline" className="mt-4" onClick={() => go({ radiusKm: '50', page: '' })}>
                    Buscar hasta 50 km
                  </Button>
                )}
              </div>
            )}
            <div className={cn('space-y-3 transition-opacity', loading && result && 'opacity-60')}>
              {result?.items.map((sitter) => (
                <SitterResultCard
                  key={sitter.id}
                  sitter={sitter}
                  active={sitter.id === activeId}
                  onHover={setActiveId}
                  query={profileQuery}
                />
              ))}
            </div>
            {result && lastPage > 0 && (
              <nav className="flex items-center justify-between pt-2" aria-label="Páginas">
                <Button variant="outline" disabled={page <= 0} onClick={() => go({ page: page <= 1 ? '' : String(page - 1) })}>
                  <ChevronLeftIcon />
                  Anterior
                </Button>
                <span className="text-sm text-muted-foreground">
                  Página {page + 1} de {lastPage + 1}
                </span>
                <Button variant="outline" disabled={page >= lastPage} onClick={() => go({ page: String(page + 1) })}>
                  Siguiente
                  <ChevronRightIcon />
                </Button>
              </nav>
            )}
          </section>
          <section
            aria-label="Mapa"
            className={cn('h-[70vh] lg:sticky lg:top-20 lg:block lg:h-[calc(100vh-7rem)]', !showMap && 'hidden')}
          >
            {result && <SitterMap result={result} activeId={activeId} onHover={setActiveId} />}
          </section>
        </div>
      </main>
      <PublicFooter>{SITE_NAME} · cuidadores de mascotas de confianza</PublicFooter>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <SearchPage />
    </Suspense>
  );
}
