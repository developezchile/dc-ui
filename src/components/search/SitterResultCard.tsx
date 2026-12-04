import Link from 'next/link';
import { AwardIcon, BadgeCheckIcon, MapPinIcon, PawPrintIcon, ShieldCheckIcon, StarIcon } from 'lucide-react';
import { PRICE_UNIT_LABEL, SERVICE_INFO, formatCLP, ratingText, type SearchItem } from '@/lib/sitters';
import { cn } from '@/lib/utils';

/** One sitter in the results. Its price is for the service the search picked (or their cheapest). */
export default function SitterResultCard({
  sitter,
  active,
  onHover,
  query,
}: {
  sitter: SearchItem;
  active: boolean;
  onHover: (id: number | null) => void;
  /** Carried to the profile so it opens on the searched service and dates. */
  query: string;
}) {
  const place = [sitter.commune, sitter.distanceKm != null ? `a ${formatKm(sitter.distanceKm)}` : null]
    .filter(Boolean)
    .join(' · ');
  return (
    <Link
      href={`/cuidadores/${sitter.id}${query ? `?${query}` : ''}`}
      onMouseEnter={() => onHover(sitter.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(sitter.id)}
      onBlur={() => onHover(null)}
      className={cn(
        'group flex gap-4 rounded-card border bg-card p-3 transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        active ? 'border-primary/60' : 'border-line',
      )}
    >
      {sitter.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- served by the API
        <img
          src={sitter.coverUrl}
          alt=""
          loading="lazy"
          className="size-24 shrink-0 rounded-xl object-cover sm:size-28"
        />
      ) : (
        <div className="grid size-24 shrink-0 place-items-center rounded-xl bg-cream text-ink-muted sm:size-28">
          <PawPrintIcon />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="flex min-w-0 items-center gap-1.5 font-display text-lg font-semibold text-ink group-hover:text-primary">
            <span className="truncate">{sitter.displayName}</span>
            {sitter.badges?.includes('VERIFIED') && (
              <BadgeCheckIcon className="size-4 shrink-0 text-sage-700" aria-label="Verificado" />
            )}
          </h3>
          <div className="shrink-0 text-right">
            <p className="font-semibold text-ink">{formatCLP(sitter.ownerPrice)}</p>
            <p className="text-xs text-muted-foreground">{PRICE_UNIT_LABEL[sitter.priceUnit]}</p>
          </div>
        </div>
        {place && (
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPinIcon className="size-3.5 shrink-0" />
            <span className="truncate">{place}</span>
          </p>
        )}
        {sitter.headline && <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{sitter.headline}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-xs text-muted-foreground">
          <span>{SERVICE_INFO[sitter.service].label}</span>
          {sitter.reviewCount > 0 && sitter.ratingAvg != null ? (
            <span className="flex items-center gap-1 text-ink">
              <StarIcon className="size-3.5 fill-amber-400 text-amber-400" />
              {ratingText(sitter.ratingAvg)} ({sitter.reviewCount})
            </span>
          ) : (
            <span>Nuevo</span>
          )}
          {sitter.badges?.includes('TOP_RATED') && (
            <span className="flex items-center gap-1 font-medium text-amber-800">
              <AwardIcon className="size-3.5" />
              Top evaluado
            </span>
          )}
          {sitter.flexibleCancellation && (
            <span className="flex items-center gap-1">
              <ShieldCheckIcon className="size-3.5" />
              Cancelación flexible
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function formatKm(km: number): string {
  return km < 1 ? 'menos de 1 km' : `${Number(km).toLocaleString('es-CL', { maximumFractionDigits: 1 })} km`;
}
