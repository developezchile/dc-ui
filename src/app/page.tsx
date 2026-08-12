'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import { useAuth } from '@/context/AuthContext';
import { PawPrint, ShieldCheck, CalendarClock, CreditCard, Search, Heart, ArrowRight, Star } from 'lucide-react';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
});

const EASE = 'ease-[cubic-bezier(0.32,0.72,0,1)]';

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
      className={`transition-all duration-700 ${EASE} ${
        visible ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-16 blur-md'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function BezelCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-[2rem] bg-black/5 p-2 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10 ${className}`}>
      <div className="h-full rounded-[1.5rem] bg-white p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)] dark:bg-stone-900 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
        {children}
      </div>
    </div>
  );
}

function PillCTA({
  href,
  children,
  variant = 'primary',
}: {
  href: string;
  children: React.ReactNode;
  variant?: 'primary' | 'ghost';
}) {
  if (variant === 'ghost') {
    return (
      <Link
        href={href}
        className={`inline-flex items-center rounded-full bg-white/70 px-6 py-3 font-medium text-stone-900 ring-1 ring-black/10 backdrop-blur transition-all duration-500 ${EASE} hover:bg-white active:scale-[0.98] dark:bg-white/5 dark:text-white dark:ring-white/10 dark:hover:bg-white/10`}
      >
        {children}
      </Link>
    );
  }
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-3 rounded-full bg-clay-500 py-2 pl-6 pr-2 font-medium text-white transition-all duration-500 ${EASE} hover:bg-clay-600 active:scale-[0.98]`}
    >
      {children}
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-full bg-white/20 transition-transform duration-500 ${EASE} group-hover:translate-x-1 group-hover:-translate-y-[1px]`}
      >
        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
      </span>
    </Link>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-clay-100 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-clay-700 ring-1 ring-clay-200 dark:bg-clay-500/10 dark:text-clay-300 dark:ring-clay-500/20">
      {children}
    </span>
  );
}

export default function LandingPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      const sitterOnly = user?.roles?.includes('SITTER') && !user?.roles?.includes('OWNER');
      router.push(sitterOnly ? '/dashboard' : '/home');
    }
  }, [authLoading, isAuthenticated, user, router]);

  if (authLoading || isAuthenticated) {
    return null;
  }

  return (
    <div className={`${fraunces.variable} min-h-[100dvh] bg-cream dark:bg-stone-950`}>
      <nav className="fixed inset-x-0 top-6 z-40 flex justify-center px-4">
        <div className="flex w-full max-w-3xl items-center justify-between gap-4 rounded-full bg-white/70 px-6 py-3 shadow-[0_8px_30px_-10px_rgba(0,0,0,0.15)] ring-1 ring-black/5 backdrop-blur-2xl dark:bg-stone-950/60 dark:ring-white/10">
          <div className="flex items-center gap-2">
            <PawPrint className="h-5 w-5 text-clay-500" strokeWidth={1.5} />
            <span className="text-lg font-semibold text-stone-900 dark:text-white">Dos Colas</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:text-clay-500 dark:text-stone-300"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/register"
              className={`rounded-full bg-clay-500 px-4 py-2 text-sm font-medium text-white transition-all duration-500 ${EASE} hover:bg-clay-600 active:scale-[0.98]`}
            >
              Comenzar
            </Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto grid max-w-6xl gap-16 px-4 pb-24 pt-40 md:grid-cols-2 md:items-center md:pt-48">
        <Reveal>
          <Eyebrow>Más contento que perro con dos colas</Eyebrow>
          <h1
            className="mt-6 text-5xl font-medium leading-[1.05] tracking-tight text-stone-900 sm:text-6xl dark:text-white"
            style={{ fontFamily: 'var(--font-fraunces)' }}
          >
            Cuidadores de mascotas <span className="italic text-clay-500">de confianza</span>, cuando los necesites.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-stone-600 dark:text-stone-400">
            Dos Colas conecta a dueños de mascotas con cuidadores verificados. Registra tus mascotas,
            solicita cuidado y paga de forma segura, todo en un solo lugar.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <PillCTA href="/register">Crear cuenta gratis</PillCTA>
            <PillCTA href="/login" variant="ghost">Iniciar sesión</PillCTA>
          </div>
        </Reveal>

        <Reveal delay={150} className="relative hidden md:block">
          <div className="absolute -top-4 right-8 w-64 -rotate-[3deg]">
            <BezelCard>
              <div className="flex items-center gap-1 text-clay-400">
                <Star className="h-4 w-4 fill-current" strokeWidth={0} />
                <Star className="h-4 w-4 fill-current" strokeWidth={0} />
                <Star className="h-4 w-4 fill-current" strokeWidth={0} />
                <Star className="h-4 w-4 fill-current" strokeWidth={0} />
                <Star className="h-4 w-4 fill-current" strokeWidth={0} />
              </div>
              <p className="mt-3 text-sm text-stone-700 dark:text-stone-300">
                &ldquo;Nuestro perro volvió más contento que nunca.&rdquo;
              </p>
              <p className="mt-2 text-xs text-stone-400">— María, dueña</p>
            </BezelCard>
          </div>
          <div className="ml-16 mt-40 w-64 rotate-[2deg]">
            <BezelCard>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-clay-500/10 text-clay-500">
                  <ShieldCheck className="h-5 w-5" strokeWidth={1.25} />
                </span>
                <span className="text-sm font-medium text-stone-900 dark:text-white">Cuidadores verificados</span>
              </div>
            </BezelCard>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-24 md:py-32">
        <div className="grid gap-6 md:grid-cols-3 md:grid-rows-2">
          <Reveal className="md:col-span-2 md:row-span-2">
            <BezelCard className="h-full">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-clay-500/10 text-clay-500">
                <Search className="h-5 w-5" strokeWidth={1.25} />
              </span>
              <h3
                className="mt-6 text-2xl text-stone-900 dark:text-white"
                style={{ fontFamily: 'var(--font-fraunces)' }}
              >
                Encuentra un cuidador
              </h3>
              <p className="mt-3 max-w-sm text-sm text-stone-600 dark:text-stone-400">
                Publica una solicitud de cuidado para tu mascota y explora cuidadores listos para atenderla,
                con la tranquilidad de saber quién los cuidará.
              </p>
            </BezelCard>
          </Reveal>

          <Reveal delay={100}>
            <BezelCard>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-clay-500/10 text-clay-500">
                <CalendarClock className="h-5 w-5" strokeWidth={1.25} />
              </span>
              <h3 className="mt-6 font-semibold text-stone-900 dark:text-white">Gestiona asignaciones</h3>
              <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
                Los cuidadores llevan el control de cuidados activos, próximos y completados desde un panel.
              </p>
            </BezelCard>
          </Reveal>

          <Reveal delay={200}>
            <BezelCard>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-clay-500/10 text-clay-500">
                <CreditCard className="h-5 w-5" strokeWidth={1.25} />
              </span>
              <h3 className="mt-6 font-semibold text-stone-900 dark:text-white">Paga de forma segura</h3>
              <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
                Una vez completado el cuidado, paga por transferencia bancaria con un flujo confiable.
              </p>
            </BezelCard>
          </Reveal>
        </div>
      </section>

      <section className="bg-white/60 dark:bg-white/[0.02]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-24 md:grid-cols-2 md:py-32">
          <Reveal>
            <BezelCard className="h-full">
              <div className="flex items-center gap-2 text-clay-500">
                <Heart className="h-4 w-4" strokeWidth={1.25} />
                <Eyebrow>Para dueños de mascotas</Eyebrow>
              </div>
              <ol className="mt-6 space-y-4 text-stone-700 dark:text-stone-300">
                <li className="flex gap-3">
                  <span className="font-medium text-clay-500">01</span>
                  Registra tus mascotas con sus datos y tarifa diaria.
                </li>
                <li className="flex gap-3">
                  <span className="font-medium text-clay-500">02</span>
                  Solicita un cuidador cuando lo necesites.
                </li>
                <li className="flex gap-3">
                  <span className="font-medium text-clay-500">03</span>
                  Paga una vez que el cuidado esté completado.
                </li>
              </ol>
            </BezelCard>
          </Reveal>

          <Reveal delay={100}>
            <BezelCard className="h-full">
              <div className="flex items-center gap-2 text-clay-500">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.25} />
                <Eyebrow>Para cuidadores</Eyebrow>
              </div>
              <ol className="mt-6 space-y-4 text-stone-700 dark:text-stone-300">
                <li className="flex gap-3">
                  <span className="font-medium text-clay-500">01</span>
                  Explora mascotas que buscan un cuidador.
                </li>
                <li className="flex gap-3">
                  <span className="font-medium text-clay-500">02</span>
                  Acepta asignaciones y organiza tu agenda.
                </li>
                <li className="flex gap-3">
                  <span className="font-medium text-clay-500">03</span>
                  Marca los cuidados como completados y recibe tu pago.
                </li>
              </ol>
            </BezelCard>
          </Reveal>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-stone-500 dark:text-stone-400">
        © {new Date().getFullYear()} Dos Colas. Cuidado de mascotas simplificado.
      </footer>
    </div>
  );
}
