'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  BadgeCheckIcon,
  CalendarDaysIcon,
  ChevronLeftIcon,
  ClockIcon,
  MapPinIcon,
  PawPrintIcon,
  ShieldCheckIcon,
  StarIcon,
  UsersIcon,
} from 'lucide-react';
import PageSkeleton from '@/components/PageSkeleton';
import AvailabilityCalendar from '@/components/sitter/AvailabilityCalendar';
import BookingRequestCard from '@/components/booking/BookingRequestCard';
import PublicFooter from '@/components/PublicFooter';
import PublicHeader from '@/components/PublicHeader';
import ReviewItem from '@/components/review/ReviewItem';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import ButtonLink from '@/components/ui/button-link';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import {
  BADGE_LABEL,
  PET_SIZE_LABEL,
  POLICY_INFO,
  PRICE_UNIT_LABEL,
  SERVICE_INFO,
  SPECIES_LABEL,
  formatCLP,
  ratingText,
  reviewApi,
  sitterProfileApi,
  weekdaysText,
  type PublicSitterProfile,
  type Review,
} from '@/lib/sitters';
import { SITE_NAME } from '@/lib/site';
import { cn } from '@/lib/utils';

function Gallery({ profile }: { profile: PublicSitterProfile }) {
  const [current, setCurrent] = useState(0);
  const photos = profile.photos;
  if (photos.length === 0) return null;
  return (
    <div className="space-y-2">
      {/* eslint-disable-next-line @next/next/no-img-element -- served by the API, not by Next's image loader */}
      <img
        src={photos[current].url}
        alt={`Foto ${current + 1} de ${profile.displayName}`}
        className="aspect-[16/10] w-full rounded-panel border border-line object-cover"
      />
      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setCurrent(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-pressed={i === current}
              className={cn(
                'shrink-0 overflow-hidden rounded-xl border-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                i === current ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- served by the API, not by Next's image loader */}
              <img src={photo.url} alt="" className="h-16 w-24 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="font-display text-xl font-medium text-ink">{title}</h2>
      {children}
    </section>
  );
}

function Prose({ text }: { text: string }) {
  return <p className="text-[15px] leading-relaxed whitespace-pre-line text-gray-700">{text}</p>;
}

/** A sitter's public page: anyone can open it, no account needed. Prices already include the platform fee. */
export default function SitterPublicPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [profile, setProfile] = useState<PublicSitterProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    sitterProfileApi
      .getPublic(id)
      .then(setProfile)
      .catch(() => setError('Este cuidador no existe o su perfil no está publicado.'));
    reviewApi
      .forSitter(id)
      .then(setReviews)
      .catch(() => setReviews([]));
  }, [id]);

  const header = (
    <PublicHeader>
      {user ? (
        <ButtonLink href={user.roles.includes('SITTER') && !user.roles.includes('OWNER') ? '/dashboard' : '/home'} size="sm" variant="ghost">
          Mi cuenta
        </ButtonLink>
      ) : (
        <>
          <ButtonLink href="/login" size="sm" variant="ghost">
            Iniciar sesión
          </ButtonLink>
          <ButtonLink href="/register" size="sm">
            Crear cuenta
          </ButtonLink>
        </>
      )}
    </PublicHeader>
  );

  if (!profile && !error) return <PageSkeleton />;

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {header}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8">
        {error || !profile ? (
          <Alert variant="destructive" className="mx-auto max-w-lg">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : (
          <>
          <Link
            href="/cuidadores"
            className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-ink-soft hover:text-ink"
          >
            <ChevronLeftIcon className="size-4" aria-hidden="true" />
            Buscar cuidadores
          </Link>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-8">
              <Gallery profile={profile} />

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-[32px] leading-tight font-medium tracking-[-0.02em] text-ink sm:text-[40px]">
                    {profile.displayName}
                  </h1>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                  {profile.commune && (
                    <span className="flex items-center gap-1.5">
                      <MapPinIcon className="size-4" aria-hidden="true" />
                      {profile.commune}
                      {profile.region ? `, ${profile.region}` : ''}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <StarIcon className="size-4 fill-current text-amber-800" aria-hidden="true" />
                    {profile.reviewCount > 0 && profile.ratingAvg != null
                      ? `${ratingText(profile.ratingAvg)} (${profile.reviewCount} ${profile.reviewCount === 1 ? 'reseña' : 'reseñas'})`
                      : 'Nuevo en ' + SITE_NAME}
                  </span>
                </div>
                {profile.headline && <p className="text-lg text-ink-soft italic">“{profile.headline}”</p>}
                <div className="flex flex-wrap gap-1.5">
                  {profile.badges.map((badge) => (
                    <Badge key={badge} variant={badge === 'VERIFIED' ? 'success' : 'secondary'} className="gap-1">
                      {badge === 'VERIFIED' ? (
                        <ShieldCheckIcon className="size-3.5" aria-hidden="true" />
                      ) : badge === 'TOP_RATED' ? (
                        <StarIcon className="size-3.5" aria-hidden="true" />
                      ) : (
                        <BadgeCheckIcon className="size-3.5" aria-hidden="true" />
                      )}
                      {BADGE_LABEL[badge]}
                    </Badge>
                  ))}
                  {profile.yearsExperience != null && profile.yearsExperience > 0 && (
                    <Badge variant="secondary">
                      {profile.yearsExperience} {profile.yearsExperience === 1 ? 'año' : 'años'} de experiencia
                    </Badge>
                  )}
                  {profile.species.map((s) => (
                    <Badge key={s} variant="outline">
                      {SPECIES_LABEL[s]}
                    </Badge>
                  ))}
                </div>
              </div>

              {profile.bio && (
                <Section title="Sobre mí">
                  <Prose text={profile.bio} />
                </Section>
              )}
              {profile.routine && (
                <Section title="Rutina de cuidado">
                  <Prose text={profile.routine} />
                </Section>
              )}
              {profile.homeDescription && (
                <Section title="El hogar">
                  <Prose text={profile.homeDescription} />
                </Section>
              )}
              {profile.petSizes.length > 0 && (
                <Section title="Tamaños que acepta">
                  <div className="flex flex-wrap gap-1.5">
                    {profile.petSizes.map((size) => (
                      <Badge key={size} variant="outline">
                        {PET_SIZE_LABEL[size]}
                      </Badge>
                    ))}
                  </div>
                </Section>
              )}
              <Section
                title={
                  profile.reviewCount > 0 && profile.ratingAvg != null
                    ? `Reseñas · ${ratingText(profile.ratingAvg)} ★ (${profile.reviewCount})`
                    : 'Reseñas'
                }
              >
                {reviews.length === 0 ? (
                  <p className="text-sm text-gray-600">
                    Aún no tiene reseñas. Solo pueden calificar los dueños que reservaron con {profile.displayName} en{' '}
                    {SITE_NAME}.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <ReviewItem key={review.id} review={review} sitterName={profile.displayName} />
                    ))}
                  </div>
                )}
              </Section>
            </div>

            <aside className="space-y-4">
              <Card>
                <CardContent className="space-y-4">
                  <h2 className="font-display text-xl font-medium text-ink">Servicios</h2>
                  <ul className="divide-y divide-line">
                    {profile.services.map((service) => (
                      <li key={service.type} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="font-semibold text-ink">{SERVICE_INFO[service.type].label}</span>
                          <span className="text-right">
                            <span className="font-display text-lg font-medium text-ink">{formatCLP(service.ownerPrice)}</span>
                            <span className="block text-xs text-muted-foreground">{PRICE_UNIT_LABEL[service.priceUnit]}</span>
                          </span>
                        </div>
                        <div className="space-y-0.5 text-xs text-gray-600">
                          <p className="flex items-center gap-1.5">
                            <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
                            {weekdaysText(service.weekdays)}
                          </p>
                          {service.checkIn && service.checkOut && (
                            <p className="flex items-center gap-1.5">
                              <ClockIcon className="size-3.5" aria-hidden="true" />
                              Llegada desde {service.checkIn.slice(0, 5)} · retiro hasta {service.checkOut.slice(0, 5)}
                            </p>
                          )}
                          <p className="flex items-center gap-1.5">
                            {service.maxPets === 1 ? <PawPrintIcon className="size-3.5" aria-hidden="true" /> : <UsersIcon className="size-3.5" aria-hidden="true" />}
                            {service.maxPets === 1 ? 'Una mascota a la vez' : `Hasta ${service.maxPets} mascotas a la vez`}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-muted-foreground">Los precios incluyen la tarifa del servicio.</p>
                  {profile.services.length > 0 && (
                    <Suspense fallback={null}>
                      <BookingRequestCard sitterId={profile.id} services={profile.services} />
                    </Suspense>
                  )}
                </CardContent>
              </Card>

              {profile.services.length > 0 && (
                <Card>
                  <CardContent>
                    <Suspense fallback={null}>
                      <AvailabilityCalendar sitterId={profile.id} services={profile.services} />
                    </Suspense>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardContent className="space-y-2">
                  <h2 className="flex items-center gap-2 font-semibold text-ink">
                    <ShieldCheckIcon className="size-4 text-primary" aria-hidden="true" />
                    Cancelación {POLICY_INFO[profile.cancellationPolicy].label.toLowerCase()}
                  </h2>
                  <p className="text-sm text-gray-700">{POLICY_INFO[profile.cancellationPolicy].summary}</p>
                  <p className="text-sm text-gray-700">Si cancela el cuidador, siempre recuperas todo.</p>
                </CardContent>
              </Card>
            </aside>
          </div>
          </>
        )}
      </main>
      <PublicFooter>
        {SITE_NAME} · cuidadores de mascotas de confianza
      </PublicFooter>
    </div>
  );
}
