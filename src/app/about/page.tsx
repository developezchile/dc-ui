'use client';

import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { PawPrint } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// Palette pulled from globals.css tokens — clay (terracotta) + pine (green) on cream
const CLAY = { 300: '#D68F6C', 400: '#C56A44', 500: '#B54A26', 700: '#7F311A' };
const PINE = { 300: '#7FC2AC', 400: '#55A88D', 500: '#3D8A73', 700: '#235347' };

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='256' height='256' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")";

const MARQUEE_ITEMS = [
  { word: 'pet owners', color: CLAY[400] },
  { word: 'sitters', color: PINE[400] },
  { word: 'happy dogs', color: CLAY[300] },
  { word: 'calm cats', color: PINE[300] },
  { word: 'fair payouts', color: CLAY[500] },
];

const VALUES = [
  {
    title: 'Trust first',
    body: 'Every sitting is tracked from request to completion, so both sides always know where things stand.',
  },
  {
    title: 'Care, not chores',
    body: 'Sitters manage their schedule from one dashboard and focus on the animals, not the admin.',
  },
  {
    title: 'Fair pay, fast',
    body: 'Owners pay once the job is done — by card or bank transfer — and the sitter’s share is settled automatically.',
  },
];

// Clock-distributed gradient shapes (all-shapes mode: no image assets in this
// project). Center ~30% stays clear for the focal text.
const FLOAT_SHAPES: Array<{
  depth: number;
  style: React.CSSProperties;
}> = [
  // 12:00
  { depth: 1.2, style: { width: 150, height: 110, top: '0%', left: '50%', transform: 'translateX(-50%)', background: `linear-gradient(135deg, ${CLAY[400]}, ${CLAY[700]})`, borderRadius: 18 } },
  // 1:30
  { depth: 2.6, style: { width: 130, height: 130, top: '8%', right: '10%', background: `linear-gradient(160deg, ${PINE[300]}, ${PINE[500]})`, borderRadius: '50%' } },
  // 3:00
  { depth: 1.8, style: { width: 120, height: 170, top: '38%', right: '2%', background: `linear-gradient(180deg, ${CLAY[300]}, ${CLAY[500]})`, borderRadius: 16 } },
  // 4:30
  { depth: 3.4, style: { width: 170, height: 120, bottom: '10%', right: '10%', background: `linear-gradient(145deg, ${PINE[400]}, ${PINE[700]})`, borderRadius: '50%' } },
  // 6:00
  { depth: 1.5, style: { width: 140, height: 140, bottom: '0%', left: '50%', transform: 'translateX(-50%)', background: `linear-gradient(150deg, ${CLAY[500]}, ${CLAY[700]})`, borderRadius: 20 } },
  // 7:30
  { depth: 2.2, style: { width: 150, height: 110, bottom: '10%', left: '10%', background: `linear-gradient(135deg, ${PINE[300]}, ${PINE[500]})`, borderRadius: 16 } },
  // 9:00
  { depth: 3.0, style: { width: 120, height: 120, top: '40%', left: '2%', background: `linear-gradient(140deg, ${CLAY[300]}, ${CLAY[400]})`, borderRadius: '50%' } },
  // 10:30
  { depth: 1.0, style: { width: 130, height: 160, top: '8%', left: '10%', background: `linear-gradient(170deg, ${PINE[400]}, ${PINE[700]})`, borderRadius: 18 } },
  // Inner ring (smaller, outside center 30%)
  { depth: 4.0, style: { width: 85, height: 85, top: '22%', left: '28%', background: `linear-gradient(135deg, ${CLAY[400]}, ${CLAY[500]})`, borderRadius: '50%' } },
  { depth: 3.6, style: { width: 90, height: 90, bottom: '22%', right: '26%', background: `linear-gradient(135deg, ${PINE[300]}, ${PINE[400]})`, borderRadius: 14 } },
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
        const keywords = ['trusted', 'paid', 'automatically'];
        philo.words.forEach((w) => {
          if (keywords.includes(w.textContent?.toLowerCase().replace(/[.,]/g, '') ?? '')) {
            ScrollTrigger.create({
              trigger: '.philo-section',
              start: 'bottom 45%',
              once: true,
              onEnter: () => gsap.to(w, { color: CLAY[500], duration: 0.6, ease: 'power2.out' }),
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
    <div ref={root} className="min-h-screen bg-cream dark:bg-stone-950 overflow-x-hidden">
      {/* ───────────────── Nav ───────────────── */}
      <nav className="border-b border-stone-200/60 dark:border-stone-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <PawPrint className="h-6 w-6 text-clay-500" />
            <span className="text-xl font-bold text-stone-900 dark:text-white">Dos Colas</span>
          </Link>
          <Link
            href="/"
            className="px-4 py-2 text-stone-700 dark:text-stone-300 font-medium hover:text-clay-500 transition-colors"
          >
            Home
          </Link>
        </div>
      </nav>

      {/* ───────────────── Hero: split-text + gradient orbs ───────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden>
          <div
            className="about-orb absolute rounded-full will-change-transform"
            style={{ width: 700, height: 700, top: '-30%', left: '-12%', background: 'rgba(197,106,68,0.22)', filter: 'blur(60px)' }}
          />
          <div
            className="about-orb absolute rounded-full will-change-transform"
            style={{ width: 600, height: 600, bottom: '-35%', right: '-8%', background: 'rgba(85,168,141,0.20)', filter: 'blur(60px)' }}
          />
          <div
            className="about-orb absolute rounded-full will-change-transform"
            style={{ width: 450, height: 450, top: '10%', right: '28%', background: 'rgba(214,143,108,0.18)', filter: 'blur(55px)' }}
          />
        </div>
        <div
          className="absolute inset-0 z-[2] pointer-events-none opacity-[0.04]"
          style={{ backgroundImage: GRAIN }}
          aria-hidden
        />

        <div className="relative z-[1] max-w-6xl mx-auto px-4 pt-24 pb-20 text-center">
          <h1 className="about-title text-5xl sm:text-7xl font-bold tracking-tight text-stone-900 dark:text-white">
            Two tails, one promise.
          </h1>
          <p className="about-sub mt-6 text-lg text-stone-600 dark:text-stone-400 max-w-2xl mx-auto">
            Dos Colas is the pet-sitting marketplace where care gets scheduled, completed, and paid — without the
            awkward parts.
          </p>

          {/* Vertical word marquee */}
          <div className="mt-14 flex items-center justify-center gap-3">
            <span className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 dark:text-white whitespace-nowrap leading-none">
              Built for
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
                    className="marquee-item flex items-center text-3xl sm:text-4xl font-bold tracking-tight whitespace-nowrap will-change-transform leading-none"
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
            background: 'radial-gradient(circle, rgba(181,74,38,0.10) 0%, transparent 70%)',
          }}
          aria-hidden
        />
        <div className="relative z-[1] max-w-3xl mx-auto px-4">
          <p className="philo-text text-2xl sm:text-4xl font-semibold leading-snug text-stone-900 dark:text-stone-100 text-center">
            Leaving your pet with someone should never feel like a leap of faith. Every sitting on Dos Colas is
            requested, accepted, and completed by a trusted sitter — and the moment the job is done, they get paid
            automatically.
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
                className="value-card bg-white dark:bg-stone-900 rounded-xl shadow-sm border border-stone-200 dark:border-stone-800 p-6"
              >
                <h3 className="font-semibold text-lg text-stone-900 dark:text-white">{v.title}</h3>
                <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────── Floating gradient playground ───────────────── */}
      <section className="relative overflow-hidden py-24">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold uppercase tracking-wide text-clay-500">Visual playground</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-stone-900 dark:text-white">Move your cursor</h2>
          </div>

          <div className="relative w-full" style={{ height: '72vh', minHeight: 540 }}>
            {FLOAT_SHAPES.map((shape, i) => (
              <div
                key={i}
                className="float-el absolute will-change-transform"
                data-depth={shape.depth}
                style={{ ...shape.style, boxShadow: '0 20px 60px rgba(74,29,15,0.18)' }}
                aria-hidden
              />
            ))}
            <div
              className="float-el absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none select-none font-extrabold uppercase leading-none"
              data-depth="0.5"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)' }}
            >
              <span className="text-stone-900/10 dark:text-white/10">Dos</span>
              <span style={{ color: 'rgba(181,74,38,0.16)' }}>Colas</span>
            </div>
          </div>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-4 py-10 text-center text-sm text-stone-500 dark:text-stone-400">
        © {new Date().getFullYear()} Dos Colas. Pet sitting made simple.
      </footer>
    </div>
  );
}
