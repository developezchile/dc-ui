'use client';

import { useState } from 'react';
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarDaysIcon,
  HandCoinsIcon,
  HeartHandshakeIcon,
  HomeIcon,
  MessageSquareTextIcon,
  PawPrintIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  StarIcon,
  UserPlusIcon,
  WalletIcon,
} from 'lucide-react';
import PublicFooter from '@/components/PublicFooter';
import PublicHeader from '@/components/PublicHeader';
import ButtonLink from '@/components/ui/button-link';
import { useAuth } from '@/context/AuthContext';
import { SERVICE_INFO, SERVICE_TYPES, formatCLP } from '@/lib/sitters';

const STEPS = [
  {
    icon: UserPlusIcon,
    title: 'Crea tu cuenta y tu perfil',
    text: 'Gratis. Fotos, dónde vives, qué mascotas recibes y los servicios que ofreces, cada uno con tu precio.',
  },
  {
    icon: MessageSquareTextIcon,
    title: 'Cuéntanos tu experiencia',
    text: 'No pedimos certificados: nos cuentas cómo has cuidado animales y qué harías ante una emergencia.',
  },
  {
    icon: BadgeCheckIcon,
    title: 'Te aprobamos',
    text: 'Leemos tu solicitud junto con tu perfil, normalmente en menos de 48 horas. Al aprobarte, tu perfil se publica con la medalla Verificado.',
  },
  {
    icon: CalendarDaysIcon,
    title: 'Recibes reservas',
    text: 'Los dueños te encuentran en la búsqueda y te piden fechas. Tú aceptas o rechazas; ellos pagan por adelantado.',
  },
];

const BENEFITS = [
  {
    icon: SlidersHorizontalIcon,
    title: 'Tus precios, tus reglas',
    text: 'Pones el precio de cada servicio, los días que trabajas, cuántas mascotas recibes y de qué tamaño. Bloqueas las fechas en que no puedes.',
  },
  {
    icon: WalletIcon,
    title: 'Cobramos por ti',
    text: 'El dueño paga al reservar, con Mercado Pago. No persigues pagos ni manejas efectivo.',
  },
  {
    icon: HandCoinsIcon,
    title: 'Recibes tu precio completo',
    text: 'La tarifa de Dos Colas se suma a lo que paga el dueño; a ti no te descontamos nada de tu precio.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Tú eliges tu política de cancelación',
    text: 'Flexible, estándar o estricta. Si el dueño cancela tarde, te quedas con la parte que tu política indica.',
  },
];

const FAQ = [
  {
    q: '¿Cuesta algo registrarse?',
    a: 'No. Crear la cuenta y publicar tu perfil es gratis. Dos Colas cobra una tarifa de servicio que se suma al precio que paga el dueño; tu precio no se toca.',
  },
  {
    q: '¿Necesito un certificado o experiencia profesional?',
    a: 'No pedimos certificados. Sí necesitas experiencia real cuidando animales —propios, de tu familia, de vecinos o de un refugio— y contárnosla. La revisamos junto con tu perfil antes de aprobarte.',
  },
  {
    q: '¿Cómo y cuándo me pagan?',
    a: 'Cuando termina el cuidado (la mascota volvió con su dueño) te transferimos a tu cuenta Mercado Pago, que es lo más rápido, o a tu cuenta bancaria. Lo eliges en tu panel.',
  },
  {
    q: '¿Qué pasa si el dueño cancela?',
    a: 'Depende de la política de cancelación que elegiste. Con la flexible el dueño recupera todo si cancela antes del inicio; con la estándar y la estricta, si cancela tarde, tú recibes una parte.',
  },
  {
    q: '¿Puedo elegir qué mascotas cuido?',
    a: 'Sí. Eliges especies (perros, gatos u otras), tamaños, cuántas a la vez y qué días trabajas. Además cada solicitud la aceptas o la rechazas tú.',
  },
  {
    q: '¿Me pueden quitar la aprobación?',
    a: 'Sí, si recibimos reclamos serios o vemos que algo de lo que contaste no es cierto. Siempre te explicamos el motivo.',
  },
];

/** Rough monthly earnings from a price and how many units a month; the sitter keeps their whole price. */
function Estimator() {
  const [price, setPrice] = useState(15000);
  const [units, setUnits] = useState(8);
  return (
    <div className="rounded-panel border border-line bg-card p-6 sm:p-7">
      <p className="eyebrow">Haz la cuenta</p>
      <div className="mt-5 space-y-5">
        <label className="block">
          <span className="flex justify-between text-sm font-medium text-ink">
            Tu precio por noche <span className="tabular-nums">{formatCLP(price)}</span>
          </span>
          <input
            type="range"
            min={5000}
            max={40000}
            step={1000}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="mt-2 w-full accent-primary"
          />
        </label>
        <label className="block">
          <span className="flex justify-between text-sm font-medium text-ink">
            Noches al mes <span className="tabular-nums">{units}</span>
          </span>
          <input
            type="range"
            min={1}
            max={30}
            value={units}
            onChange={(e) => setUnits(Number(e.target.value))}
            className="mt-2 w-full accent-primary"
          />
        </label>
      </div>
      <div className="mt-6 border-t border-line pt-5">
        <p className="text-sm text-muted-foreground">Recibirías al mes</p>
        <p className="font-display text-4xl font-extrabold tracking-[-0.02em] text-primary tabular-nums" aria-live="polite">
          {formatCLP(price * units)}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Es una estimación con un solo servicio. Puedes sumar paseos, visitas y guardería, cada uno con su precio.
        </p>
      </div>
    </div>
  );
}

/** "Sé cuidador": the page that invites people to care for pets on Dos Colas. */
export default function BecomeSitterPage() {
  const { user } = useAuth();
  const isSitter = !!user?.roles?.includes('SITTER');
  const cta = isSitter ? '/cuidador/perfil' : user ? '/cuidador/perfil' : '/register?rol=cuidador';
  const ctaLabel = isSitter ? 'Ir a mi perfil de cuidador' : 'Quiero ser cuidador';

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <PublicHeader>
        <ButtonLink variant="ghost" size="sm" href="/cuidadores" className="hidden sm:inline-flex">
          Buscar cuidadores
        </ButtonLink>
        {!user && (
          <ButtonLink variant="ghost" size="sm" href="/login">
            Iniciar sesión
          </ButtonLink>
        )}
        <ButtonLink size="sm" href={cta}>
          {isSitter ? 'Mi perfil' : 'Empezar'}
        </ButtonLink>
      </PublicHeader>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl gap-12 px-4 pt-14 pb-16 sm:px-8 md:grid-cols-[1.15fr_1fr] md:items-center md:pt-20">
          <div>
            <span className="eyebrow">Sé cuidador en Dos Colas</span>
            <h1 className="mt-4 font-display text-5xl leading-[0.98] font-extrabold tracking-[-0.035em] text-ink sm:text-6xl">
              Cuida mascotas cerca de tu casa y <span className="text-primary">gana con lo que te gusta</span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-700">
              Tú pones los precios, los días y qué mascotas recibes. Nosotros traemos a los dueños, cobramos por
              adelantado y te pagamos cuando termina cada cuidado.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink size="lg" href={cta}>
                {ctaLabel}
                <ArrowRightIcon data-icon="inline-end" />
              </ButtonLink>
              <ButtonLink size="lg" variant="ghost" href="#como-funciona">
                Cómo funciona
              </ButtonLink>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-ink-soft">
              <ShieldCheckIcon className="size-4 text-sage-700" aria-hidden="true" />
              Todos nuestros cuidadores pasan por una revisión antes de aparecer.
            </p>
          </div>
          <Estimator />
        </section>

        <section className="border-y border-line bg-card">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-8 md:py-20">
            <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-ink">Lo que puedes ofrecer</h2>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {SERVICE_TYPES.map((type) => (
                <div key={type} className="rounded-card border border-line bg-background p-4">
                  <p className="flex items-center gap-2 font-semibold text-ink">
                    {type === 'BOARDING' || type === 'DAYCARE' ? (
                      <HomeIcon className="size-4 text-primary" aria-hidden="true" />
                    ) : (
                      <PawPrintIcon className="size-4 text-primary" aria-hidden="true" />
                    )}
                    {SERVICE_INFO[type].label}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{SERVICE_INFO[type].description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="como-funciona" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-16 sm:px-8 md:py-20">
          <span className="eyebrow">Paso a paso</span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-ink">Cómo funciona</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="flex size-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 font-display text-sm font-bold text-primary">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="font-display text-lg font-bold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-700">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-y border-line bg-card">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-8 md:py-20">
            <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-ink">Por qué cuidar con Dos Colas</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {BENEFITS.map((b) => (
                <div key={b.title} className="flex gap-4 rounded-panel border border-line bg-background p-6">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <b.icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink">{b.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-gray-700">{b.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-8 md:grid-cols-[1fr_1.4fr] md:py-20">
          <div>
            <span className="eyebrow">Confianza</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-ink">
              Las reseñas hacen tu reputación
            </h2>
            <p className="mt-4 text-gray-700">
              Solo pueden calificarte los dueños que reservaron contigo, y puedes responder cada reseña. Con buenas
              calificaciones ganas la medalla <strong>Top evaluado</strong> y apareces más arriba en la búsqueda.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-50 px-3 py-1 font-medium text-sage-700">
                <ShieldCheckIcon className="size-4" aria-hidden="true" /> Verificado
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-800">
                <StarIcon className="size-4" aria-hidden="true" /> Top evaluado
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-medium text-brand-700">
                <HeartHandshakeIcon className="size-4" aria-hidden="true" /> Perfil completo
              </span>
            </div>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">Preguntas frecuentes</h2>
            <div className="mt-4 divide-y divide-line rounded-panel border border-line bg-card">
              {FAQ.map((item) => (
                <details key={item.q} className="group px-5 py-4">
                  <summary className="cursor-pointer list-none font-medium text-ink marker:hidden">
                    <span className="flex items-center justify-between gap-4">
                      {item.q}
                      <span className="text-primary transition-transform group-open:rotate-45" aria-hidden="true">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-gray-700">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-8">
          <div className="flex flex-col items-start gap-5 rounded-panel bg-spotlight p-8 text-spotlight-foreground sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-[-0.02em]">¿Listo para empezar?</h2>
              <p className="mt-2 opacity-80">Crear tu perfil toma unos 15 minutos.</p>
            </div>
            <ButtonLink size="lg" href={cta}>
              {ctaLabel}
              <ArrowRightIcon data-icon="inline-end" />
            </ButtonLink>
          </div>
        </section>
      </main>

      <PublicFooter>© {new Date().getFullYear()} Dos Colas. Cuidado de mascotas simplificado.</PublicFooter>
    </div>
  );
}
