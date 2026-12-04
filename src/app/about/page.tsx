'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import PublicHeader from '@/components/PublicHeader';
import PublicFooter from '@/components/PublicFooter';
import ButtonLink from '@/components/ui/button-link';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// The theme's own scales (globals.css): violet brand + sage, so the shapes follow dark mode too.
const BRAND = {
  300: 'var(--color-brand-300)',
  400: 'var(--color-brand-400)',
  500: 'var(--color-brand-500)',
  700: 'var(--color-brand-700)',
};
const SAGE = {
  300: 'var(--color-sage-600)',
  400: 'var(--color-sage-700)',
  500: 'var(--color-sage-700)',
  700: 'var(--color-sage-800)',
};
const tint = (color: string, percent: number) => `color-mix(in oklab, ${color} ${percent}%, transparent)`;

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='256' height='256' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")";

const MARQUEE_ITEMS = [
  { word: 'dueños de mascota', color: BRAND[400] },
  { word: 'cuidadores', color: SAGE[400] },
  { word: 'perros felices', color: BRAND[300] },
  { word: 'gatos tranquilos', color: SAGE[300] },
  { word: 'pagos justos', color: BRAND[500] },
];

const VALUES = [
  {
    title: 'Confianza ante todo',
    body: 'Cada cuidado se sigue desde la solicitud hasta que termina, así ambas partes siempre saben en qué va.',
  },
  {
    title: 'Cuidar, no hacer trámites',
    body: 'Los cuidadores manejan su agenda desde un solo panel y se enfocan en los animales, no en el papeleo.',
  },
  {
    title: 'Pago justo y rápido',
    body: 'Los dueños pagan al reservar con Mercado Pago, con el precio final a la vista, y el cuidador recibe su pago cuando termina el cuidado.',
  },
];

// Clock-distributed gradient shapes (all-shapes mode: no image assets in this
// project). Center ~30% stays clear for the focal text.
const FLOAT_SHAPES: Array<{
  depth: number;
  style: React.CSSProperties;
}> = [
  // 12:00
  { depth: 1.2, style: { width: 150, height: 110, top: '0%', left: '50%', transform: 'translateX(-50%)', background: `linear-gradient(135deg, ${BRAND[400]}, ${BRAND[700]})`, borderRadius: 18 } },
  // 1:30
  { depth: 2.6, style: { width: 130, height: 130, top: '8%', right: '10%', background: `linear-gradient(160deg, ${SAGE[300]}, ${SAGE[500]})`, borderRadius: '50%' } },
  // 3:00
  { depth: 1.8, style: { width: 120, height: 170, top: '38%', right: '2%', background: `linear-gradient(180deg, ${BRAND[300]}, ${BRAND[500]})`, borderRadius: 16 } },
  // 4:30
  { depth: 3.4, style: { width: 170, height: 120, bottom: '10%', right: '10%', background: `linear-gradient(145deg, ${SAGE[400]}, ${SAGE[700]})`, borderRadius: '50%' } },
  // 6:00
  { depth: 1.5, style: { width: 140, height: 140, bottom: '0%', left: '50%', transform: 'translateX(-50%)', background: `linear-gradient(150deg, ${BRAND[500]}, ${BRAND[700]})`, borderRadius: 20 } },
  // 7:30
  { depth: 2.2, style: { width: 150, height: 110, bottom: '10%', left: '10%', background: `linear-gradient(135deg, ${SAGE[300]}, ${SAGE[500]})`, borderRadius: 16 } },
  // 9:00
  { depth: 3.0, style: { width: 120, height: 120, top: '40%', left: '2%', background: `linear-gradient(140deg, ${BRAND[300]}, ${BRAND[400]})`, borderRadius: '50%' } },
  // 10:30
  { depth: 1.0, style: { width: 130, height: 160, top: '8%', left: '10%', background: `linear-gradient(170deg, ${SAGE[400]}, ${SAGE[700]})`, borderRadius: 18 } },
  // Inner ring (smaller, outside center 30%)
  { depth: 4.0, style: { width: 85, height: 85, top: '22%', left: '28%', background: `linear-gradient(135deg, ${BRAND[400]}, ${BRAND[500]})`, borderRadius: '50%' } },
  { depth: 3.6, style: { width: 90, height: 90, bottom: '22%', right: '26%', background: `linear-gradient(135deg, ${SAGE[300]}, ${SAGE[400]})`, borderRadius: 14 } },
];

export default function AboutPage() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // ── Hero title: masked char reveal ──
        const titleSplit = SplitText.create('.about-title', { type: 'chars,words', mask: 'chars' });
        gsap.from(titleSplit.chars, {
          y: '110%',
          duration: 0.7,
          stagger: 0.025,
          ease: 'power3.out',
          delay: 0.1,
        });
        gsap.from('.about-sub', { y: 24, opacity: 0, duration: 0.8, ease: 'power2.out', delay: 0.5 });

        // ── Hero gradient orbs: drift + breathe + rotate ──
        gsap.utils.toArray<HTMLElement>('.about-orb').forEach((orb, i) => {
          gsap.fromTo(
            orb,
            { x: 0, y: 0 },
            {
              x: i % 2 === 0 ? 130 : -110,
              y: i % 2 === 0 ? -100 : 90,
              duration: 6 + i * 2,
              ease: 'sine.inOut',
              repeat: -1,
              yoyo: true,
            }
          );
          gsap.fromTo(
            orb,
            { scale: 1 },
            { scale: 1.25, duration: 4 + i * 1.5, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: i * 1.2 }
          );
          gsap.to(orb, { rotation: 360, duration: 30 + i * 10, ease: 'none', repeat: -1 });
        });

        // ── Vertical word marquee (seamless wrap via modifiers) ──
        const items = gsap.utils.toArray<HTMLElement>('.marquee-item');
        const itemHeight = 56;
        const speed = 1.1;
        const totalDuration = speed * items.length;
        items.forEach((item, index) => {
          const originY = (items.length - index) * itemHeight;
          const destinationY = -(index + 1) * itemHeight;
          const totalTravel = originY - destinationY;
          const delay = (totalDuration / items.length) * index - totalDuration;
          gsap.set(item, { y: originY });
          gsap.to(item, {
            y: destinationY,
            duration: totalDuration,
            delay,
            ease: 'none',
            repeat: -1,
            modifiers: {
              y: gsap.utils.unitize(gsap.utils.wrap(destinationY, destinationY + totalTravel)),
            },
          });
        });

        // ── Philosophy: blur-to-sharp word scrub + glow + keyword accents ──
        const philo = SplitText.create('.philo-text', { type: 'words' });
        gsap.fromTo(
          philo.words,
          { opacity: 0, filter: 'blur(10px)', y: 18 },
          {
            opacity: 1,
            filter: 'blur(0px)',
            y: 0,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: { trigger: '.philo-section', start: 'top 70%', end: 'bottom 35%', scrub: true },
          }
        );
        gsap.fromTo(
          '.philo-glow',
          { scale: 0.6, opacity: 0 },
          {
            scale: 1.2,
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: '.philo-section', start: 'top 70%', end: 'bottom 30%', scrub: true },
          }
        );
        const keywords = ['confianza', 'pago', 'completo'];
        philo.words.forEach((w) => {
          if (keywords.includes(w.textContent?.toLowerCase().replace(/[.,]/g, '') ?? '')) {
            ScrollTrigger.create({
              trigger: '.philo-section',
              start: 'bottom 45%',
              once: true,
              onEnter: () => w.classList.add('text-primary'),
            });
          }
        });

        // ── Value cards: staggered rise ──
        gsap.from('.value-card', {
          y: 48,
          opacity: 0,
          duration: 0.7,
          stagger: 0.15,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.values-grid', start: 'top 78%' },
        });

        // ── Floating section: idle drift ──
        const floatEls = gsap.utils.toArray<HTMLElement>('.float-el');
        floatEls.forEach((el) => {
          const depth = parseFloat(el.dataset.depth || '1');
          const range = 6 + depth * 3;
          const dur = 3 + Math.random() * 2;
          gsap.to(el, { y: `+=${range}`, duration: dur, ease: 'sine.inOut', repeat: -1, yoyo: true });
          gsap.to(el, {
            x: `+=${range * 0.6}`,
            duration: dur * 1.3,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
            delay: dur * 0.3,
          });
        });

        // ── Floating section: mouse-driven parallax (overwrite lerps for us) ──
        const sensitivity = 50;
        const onMove = (e: MouseEvent) => {
          const cx = e.clientX / window.innerWidth - 0.5;
          const cy = e.clientY / window.innerHeight - 0.5;
          floatEls.forEach((el) => {
            const depth = parseFloat(el.dataset.depth || '1');
            gsap.to(el, {
              x: cx * sensitivity * depth,
              y: cy * sensitivity * depth,
              duration: 0.8 + depth * 0.15,
              ease: 'power2.out',
              overwrite: 'auto',
            });
          });
        };
        document.addEventListener('mousemove', onMove);
        return () => document.removeEventListener('mousemove', onMove);
      });

      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div ref={root} className="flex min-h-dvh flex-col overflow-x-hidden bg-background">
      <PublicHeader>
        <ButtonLink variant="ghost" size="sm" href="/">
          Inicio
        </ButtonLink>
      </PublicHeader>

      {/* ───────────────── Hero: split-text + gradient orbs ───────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden>
          <div
            className="about-orb absolute rounded-full will-change-transform"
            style={{ width: 700, height: 700, top: '-30%', left: '-12%', background: tint(BRAND[400], 28), filter: 'blur(60px)' }}
          />
          <div
            className="about-orb absolute rounded-full will-change-transform"
            style={{ width: 600, height: 600, bottom: '-35%', right: '-8%', background: tint(SAGE[300], 22), filter: 'blur(60px)' }}
          />
          <div
            className="about-orb absolute rounded-full will-change-transform"
            style={{ width: 450, height: 450, top: '10%', right: '28%', background: tint(BRAND[300], 24), filter: 'blur(55px)' }}
          />
        </div>
        <div
          className="absolute inset-0 z-[2] pointer-events-none opacity-[0.04]"
          style={{ backgroundImage: GRAIN }}
          aria-hidden
        />

        <div className="relative z-[1] max-w-6xl mx-auto px-4 pt-24 pb-20 text-center">
          <h1 className="about-title font-display text-5xl sm:text-7xl font-extrabold tracking-[-0.035em] text-ink">
            Dos colas, una promesa.
          </h1>
          <p className="about-sub mt-6 text-lg leading-relaxed text-gray-700 max-w-2xl mx-auto">
            Dos Colas es el marketplace de cuidado de mascotas donde el cuidado se agenda, se completa y se paga, sin
            las partes incómodas.
          </p>

          {/* Vertical word marquee */}
          <div className="mt-14 flex items-center justify-center gap-3">
            <span className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-ink whitespace-nowrap leading-none">
              Hecho para
            </span>
            <div
              className="relative overflow-hidden"
              style={{
                height: 168,
                WebkitMaskImage:
                  'linear-gradient(rgba(0,0,0,0) 0%, rgb(0,0,0) 35%, rgb(0,0,0) 65%, rgba(0,0,0,0) 100%)',
                maskImage: 'linear-gradient(rgba(0,0,0,0) 0%, rgb(0,0,0) 35%, rgb(0,0,0) 65%, rgba(0,0,0,0) 100%)',
              }}
            >
              <div className="relative h-full">
                {MARQUEE_ITEMS.map((item) => (
                  <div
                    key={item.word}
                    className="marquee-item flex items-center font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] whitespace-nowrap will-change-transform leading-none"
                    style={{ height: 56, color: item.color }}
                  >
                    {item.word}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── Philosophy: blur-to-sharp scrub ───────────────── */}
      <section className="philo-section relative overflow-hidden py-40 sm:py-48">
        <div
          className="philo-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
          style={{
            width: 420,
            height: 420,
            background: `radial-gradient(circle, ${tint(BRAND[500], 14)} 0%, transparent 70%)`,
          }}
          aria-hidden
        />
        <div className="relative z-[1] max-w-3xl mx-auto px-4">
          <p className="philo-text font-display text-2xl sm:text-4xl font-semibold leading-snug tracking-[-0.01em] text-ink text-center [&_*]:transition-colors [&_*]:duration-500">
            Dejar a tu mascota con alguien nunca debería sentirse como un salto al vacío. Cada cuidado en Dos Colas
            se solicita, se acepta y lo completa un cuidador de confianza, y cuando termina, recibe su pago
            completo.
          </p>
        </div>
      </section>

      {/* ───────────────── Values: staggered cards ───────────────── */}
      <section className="relative py-24">
        <div className="max-w-6xl mx-auto px-4">
          <div className="values-grid grid gap-6 sm:grid-cols-3">
            {VALUES.map((v) => (
              <div
                key={v.title}
                className="value-card rounded-panel border border-line bg-card p-6 sm:p-7"
              >
                <h3 className="font-display text-xl font-bold text-ink">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────── Floating gradient playground ───────────────── */}
      <section className="relative overflow-hidden py-24">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="eyebrow">Zona de juego visual</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-ink">Mueve el cursor</h2>
          </div>

          <div className="relative w-full" style={{ height: '72vh', minHeight: 540 }}>
            {FLOAT_SHAPES.map((shape, i) => (
              <div
                key={i}
                className="float-el absolute will-change-transform"
                data-depth={shape.depth}
                style={{ ...shape.style, boxShadow: `0 20px 60px ${tint('var(--color-ink)', 16)}` }}
                aria-hidden
              />
            ))}
            <div
              className="float-el absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none select-none font-extrabold uppercase leading-none"
              data-depth="0.5"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)' }}
            >
              <span className="font-display text-ink/10">Dos</span>
              <span className="font-display text-primary/20">Colas</span>
            </div>
          </div>
        </div>
      </section>

<PublicFooter>© {new Date().getFullYear()} Dos Colas. Cuidado de mascotas, simple.</PublicFooter>
    </div>
  );
}
