'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, CalendarClock, CreditCard, Search, Heart, ArrowRight, Star } from 'lucide-react';
import PublicHeader from '@/components/PublicHeader';
import PublicFooter from '@/components/PublicFooter';
import ButtonLink from '@/components/ui/button-link';
import { cn } from '@/lib/utils';

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        'transition-all duration-700 ease-smooth motion-reduce:transition-none',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0',
        className
      )}
    >
      {children}
    </div>
  );
}

function FeatureCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('h-full rounded-panel border border-line bg-card p-6 sm:p-7', className)}>{children}</div>;
}

function IconBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">{children}</span>
  );
}

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="mt-6 space-y-4 text-gray-700">
      {items.map((item, i) => (
        <li key={item} className="flex gap-3">
          <span className="font-display font-bold text-primary">{String(i + 1).padStart(2, '0')}</span>
          {item}
        </li>
      ))}
    </ol>
  );
}

export default function LandingPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      const roles = user?.roles ?? [];
      const sitterOnly = roles.includes('SITTER') && !roles.includes('OWNER');
      router.push(roles.includes('ADMIN') ? '/admin' : sitterOnly ? '/dashboard' : '/home');
    }
  }, [authLoading, isAuthenticated, user, router]);

  if (authLoading || isAuthenticated) {
    return null;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <PublicHeader>
        <ButtonLink variant="ghost" size="sm" href="/cuidadores" className="hidden sm:inline-flex">
          Buscar cuidadores
        </ButtonLink>
        <ButtonLink variant="ghost" size="sm" href="/cuidar" className="hidden sm:inline-flex">
          Sé cuidador
        </ButtonLink>
        <ButtonLink variant="ghost" size="sm" href="/login">
          Iniciar sesión
        </ButtonLink>
        <ButtonLink size="sm" href="/register">
          Comenzar
        </ButtonLink>
      </PublicHeader>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl gap-12 px-4 pt-16 pb-20 sm:px-8 md:grid-cols-[1.2fr_1fr] md:items-center md:pt-24">
          <Reveal>
            <span className="eyebrow">Más contento que perro con dos colas</span>
            <h1 className="mt-4 font-display text-5xl leading-[0.98] font-extrabold tracking-[-0.035em] text-ink sm:text-6xl">
              Cuidadores de mascotas <span className="text-primary">de confianza</span>, cuando los necesites.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-700">
              Dos Colas conecta a dueños de mascotas con cuidadores verificados. Registra tus mascotas,
              solicita cuidado y paga de forma segura, todo en un solo lugar.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink size="lg" href="/cuidadores">
                Buscar cuidadores
                <ArrowRight data-icon="inline-end" />
              </ButtonLink>
              <ButtonLink size="lg" variant="outline" href="/register">
                Crear cuenta gratis
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal delay={150} className="hidden md:block">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 rounded-panel bg-spotlight p-6 text-spotlight-foreground">
                <div className="flex items-center gap-1 text-brand-300">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-4 fill-current" strokeWidth={0} />
                  ))}
                </div>
                <p className="font-display text-xl leading-snug font-bold">
                  &ldquo;Nuestro perro volvió más contento que nunca.&rdquo;
                </p>
                <p className="text-sm opacity-75">— María, dueña</p>
              </div>
              <div className="flex items-center gap-3 self-start rounded-card border border-line bg-card px-5 py-4">
                <span className="flex size-10 items-center justify-center rounded-full bg-sage-50 text-sage-700">
                  <ShieldCheck className="size-5" />
                </span>
                <span className="text-sm font-semibold text-ink">Cuidadores verificados</span>
              </div>
            </div>
          </Reveal>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-8 md:py-20">
          <div className="grid gap-4 md:grid-cols-3 md:grid-rows-2">
            <Reveal className="md:col-span-2 md:row-span-2">
              <FeatureCard className="flex flex-col justify-between bg-brand-50 border-brand-100">
                <IconBadge>
                  <Search className="size-5" />
                </IconBadge>
                <div className="mt-10">
                  <h3 className="font-display text-3xl font-bold tracking-[-0.02em] text-ink">Encuentra un cuidador</h3>
                  <p className="mt-3 max-w-md text-gray-700">
                    Publica una solicitud de cuidado para tu mascota y explora cuidadores listos para atenderla,
                    con la tranquilidad de saber quién los cuidará.
                  </p>
                </div>
              </FeatureCard>
            </Reveal>

            <Reveal delay={100}>
              <FeatureCard>
                <IconBadge>
                  <CalendarClock className="size-5" />
                </IconBadge>
                <h3 className="mt-5 font-display text-lg font-bold text-ink">Gestiona asignaciones</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Los cuidadores llevan el control de cuidados activos, próximos y completados desde un panel.
                </p>
              </FeatureCard>
            </Reveal>

            <Reveal delay={200}>
              <FeatureCard>
                <IconBadge>
                  <CreditCard className="size-5" />
                </IconBadge>
                <h3 className="mt-5 font-display text-lg font-bold text-ink">Paga de forma segura</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Una vez completado el cuidado, paga por transferencia bancaria con un flujo confiable.
                </p>
              </FeatureCard>
            </Reveal>
          </div>
        </section>

        <section className="border-y border-line bg-card">
          <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-16 sm:px-8 md:grid-cols-2 md:py-20">
            <Reveal>
              <FeatureCard className="bg-background">
                <div className="flex items-center gap-2 text-primary">
                  <Heart className="size-4" />
                  <span className="eyebrow">Para dueños de mascotas</span>
                </div>
                <Steps
                  items={[
                    'Registra tus mascotas con sus datos y tarifa diaria.',
                    'Solicita un cuidador cuando lo necesites.',
                    'Paga una vez que el cuidado esté completado.',
                  ]}
                />
              </FeatureCard>
            </Reveal>

            <Reveal delay={100}>
              <FeatureCard className="bg-background">
                <div className="flex items-center gap-2 text-primary">
                  <ShieldCheck className="size-4" />
                  <span className="eyebrow">Para cuidadores</span>
                </div>
                <Steps
                  items={[
                    'Crea tu perfil y cuéntanos tu experiencia: te aprobamos sin certificados.',
                    'Pon tus precios y tus días, y acepta las reservas que te acomoden.',
                    'Te pagamos cuando termina cada cuidado.',
                  ]}
                />
                <ButtonLink href="/cuidar" variant="outline" className="mt-6">
                  Quiero ser cuidador
                </ButtonLink>
              </FeatureCard>
            </Reveal>
          </div>
        </section>
      </main>

      <PublicFooter>© {new Date().getFullYear()} Dos Colas. Cuidado de mascotas simplificado.</PublicFooter>
    </div>
  );
}
