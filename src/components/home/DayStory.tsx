import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, Clock3, Plus } from 'lucide-react';
import { themes } from '@/data/themes';
import type { Theme } from '@/data/themes';
import { Link } from '@/lib/router';
import { useLocalData } from '@/lib/storage';
import { toggleThemeWithFeedback } from '@/components/planFeedback';
import { EASE, MaskedText } from '@/components/motion';
import { Reveal } from '@/components/Reveal';

/**
 * Homepage only. "A day in Mumbai, hour by hour": as the visitor scrolls, the day moves from
 * sunrise to night. Each hour shows the theme that is at its best then — the label is the
 * theme's own `bestTime`, so nothing here is invented. A sun travels across an arc as you
 * scroll (it becomes a moon after dark) and the section's light shifts with the hour.
 *
 * Desktop: chapters scroll on the left while a photo stage stays put on the right.
 * Phones: each chapter is a simple photo + text block (no pinning).
 * Reduced motion: no scroll-scrubbed movement; the sun steps between hours.
 */

type Sky = { bg: string; dark: boolean };
/** `focus` = where the interesting part of the photo is (CSS object-position). */
const CHAPTERS: { id: string; sky: Sky; focus?: string }[] = [
  { id: 'nature-coastal', sky: { bg: '#FFF3D6', dark: false }, focus: 'center 80%' }, // sunrise — mango-100
  { id: 'heritage', sky: { bg: '#FAF6EE', dark: false } }, // early morning — cream-100
  { id: 'local-life', sky: { bg: '#FDFBF7', dark: false } }, // late morning — cream-50
  { id: 'mosques', sky: { bg: '#D2F4EE', dark: false } }, // low tide — peacock-100
  { id: 'street-food', sky: { bg: '#FFE1D6', dark: false } }, // dusk — coral-100
  { id: 'nightlife', sky: { bg: '#161513', dark: true } }, // after 9 pm — ink-900
];

/** Pexels serves any width; give the browser a choice instead of one huge file. */
const srcSet = (url: string) => [640, 960, 1280].map((w) => `${url.replace(/w=\d+/, `w=${w}`)} ${w}w`).join(', ');

export default function DayStory() {
  const { activePlan } = useLocalData();
  const inPlan = activePlan?.themes ?? [];
  const story = CHAPTERS.map((c) => ({ ...c, theme: themes.find((t) => t.id === c.id)! })).filter((c) => c.theme);
  const others = themes.filter((t) => !CHAPTERS.some((c) => c.id === t.id));
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(1); // photos load as the day reaches them (plus one ahead)
  useEffect(() => setSeen((s) => Math.max(s, active + 2)), [active]);
  const reduce = useReducedMotion();
  const chaptersRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: chaptersRef, offset: ['start center', 'end center'] });
  const sky = story[active].sky;

  return (
    <motion.section
      id="discover"
      aria-label="A day in Mumbai, hour by hour"
      className={`relative scroll-mt-16 transition-colors duration-700 ${sky.dark ? 'text-cream-50' : 'text-ink-900'}`}
      animate={{ backgroundColor: sky.bg }}
      initial={false}
      transition={{ duration: reduce ? 0 : 0.9, ease: 'easeInOut' }}
    >
      {/* Intro */}
      <div className="container-wide pb-6 pt-20 lg:pb-10 lg:pt-32">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <Reveal>
              <p className="eyebrow text-coral-600">Discover Mumbai</p>
            </Reveal>
            <MaskedText
              as="h2"
              inView
              className="mt-4 font-display text-display-xl font-semibold"
              segments={['Every part of the city ', { text: 'has its hour.', className: 'italic font-light text-coral-500' }]}
            />
          </div>
          <Reveal delay={150}>
            <p className="lede max-w-md">
              Mumbai keeps its own timetable: the causeway at low tide, the food lanes at dusk, the seafront before the city
              wakes. Scroll through a day and tap <strong className="font-semibold text-ink-900">Add to My Plan</strong> on
              whatever calls to you.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="container-wide lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 xl:gap-24">
        {/* Chapters (scroll) */}
        <div ref={chaptersRef}>
          {story.map((c, i) => (
            <Chapter
              key={c.id}
              index={i}
              total={story.length}
              theme={c.theme}
              dark={c.sky.dark}
              inPlan={inPlan.includes(c.id)}
              focus={c.focus}
              onActive={() => setActive(i)}
            />
          ))}
        </div>

        {/* Stage (sticky, desktop only) */}
        <div className="hidden lg:block">
          <div className="sticky top-[11vh] flex h-[78vh] flex-col">
            <SunArc progress={scrollYProgress} active={active} total={story.length} night={sky.dark} reduce={!!reduce} />
            <div className="relative mt-5 min-h-0 flex-1 overflow-hidden rounded-lg bg-ink-800 shadow-lifted">
              {story.map((c, i) =>
                i < seen ? (
                  <motion.img
                    key={c.id}
                    src={c.theme.image}
                    srcSet={srcSet(c.theme.image)}
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    alt={i === active ? c.theme.title : ''}
                    aria-hidden={i !== active}
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ objectPosition: c.focus }}
                    initial={false}
                    animate={{ opacity: i === active ? 1 : 0, scale: i === active || reduce ? 1 : 1.06 }}
                    transition={{ opacity: { duration: 0.9, ease: 'easeInOut' }, scale: { duration: 1.6, ease: EASE } }}
                  />
                ) : null
              )}
              <span className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-900/70 to-transparent" />
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={active}
                  className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-[13px] font-medium text-white/90"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <span className="font-display text-base italic">{story[active].theme.title}</span>
                  <span className="tabular-nums text-white/60">
                    {active + 1} / {story.length}
                  </span>
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* The rest of the city */}
      <div className="container-wide pb-8 pt-10 lg:pb-10">
        <Link
          to="/discover"
          className={`group flex flex-col gap-6 rounded-lg p-6 transition-colors duration-500 sm:flex-row sm:items-center sm:justify-between sm:p-8 ${
            sky.dark ? 'bg-white/[0.06] ring-1 ring-white/10 hover:bg-white/[0.1]' : 'bg-ink-900 text-cream-50 shadow-card hover:shadow-lifted'
          }`}
        >
          <span>
            <span className="block text-[12px] font-semibold uppercase tracking-[0.18em] text-mango-300">{others.length} more ways in</span>
            <span className="mt-2 block font-display text-2xl font-semibold text-cream-50 sm:text-3xl">Explore all {themes.length} discoveries</span>
            <span className="mt-1 block text-[14px] text-cream-200/65">Temples, Bollywood, markets, music, art and more.</span>
          </span>
          <span className="flex items-center gap-5">
            <span aria-hidden="true" className="flex -space-x-3">
              {others.slice(0, 6).map((t, i) => (
                <img
                  key={t.id}
                  src={t.image.replace(/w=\d+/, 'w=160')}
                  alt=""
                  loading="lazy"
                  className={`h-12 w-12 rounded-full object-cover ring-[3px] ring-ink-900 sm:h-14 sm:w-14 ${i >= 4 ? 'hidden lg:block' : ''}`}
                />
              ))}
            </span>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-coral-500 text-white transition-transform duration-500 ease-cinema group-hover:scale-110">
              <ArrowRight size={20} strokeWidth={2.2} />
            </span>
          </span>
        </Link>
      </div>
    </motion.section>
  );
}

/* ── One hour of the day ───────────────────────────────────────────── */

function Chapter({
  index,
  total,
  theme,
  dark,
  inPlan,
  onActive,
  focus,
}: {
  focus?: string;
  index: number;
  total: number;
  theme: Theme;
  dark: boolean;
  inPlan: boolean;
  onActive: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  // "Active" = this chapter is crossing the middle of the screen.
  const inMiddle = useInView(ref, { margin: '-45% 0px -45% 0px' });
  const onActiveRef = useRef(onActive);
  onActiveRef.current = onActive;
  useEffect(() => {
    if (inMiddle) onActiveRef.current();
  }, [inMiddle]);

  const muted = dark ? 'text-cream-200/70' : 'text-ink-600';
  return (
    <article ref={ref} className="flex flex-col justify-center py-10 lg:min-h-[78vh] lg:py-0" aria-label={`${theme.bestTime}: ${theme.title}`}>
      {/* Phone/tablet photo (the desktop stage handles this on large screens) */}
      <div className="relative mb-7 aspect-[4/3] overflow-hidden rounded-lg bg-ink-800 sm:aspect-[16/10] lg:hidden">
        <img src={theme.image} srcSet={srcSet(theme.image)} sizes="100vw" alt={theme.title} loading="lazy" decoding="async" className="h-full w-full object-cover" style={{ objectPosition: focus }} />
        <span className="absolute left-4 top-4 rounded-full bg-ink-900/55 px-3 py-1 text-[12px] font-medium tabular-nums text-white backdrop-blur-md">
          {index + 1} / {total}
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0.25 }}
        whileInView={{ opacity: 1 }}
        viewport={{ margin: '-30% 0px -30% 0px' }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="max-w-xl"
      >
        <p className={`flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.16em] ${dark ? 'text-mango-300' : 'text-coral-600'}`}>
          <Clock3 size={14} aria-hidden="true" /> Best time
        </p>
        <p className="mt-2 font-display text-display-lg font-light italic leading-none">{theme.bestTime}</p>
        <h3 className="mt-6 font-display text-3xl font-semibold sm:text-[2.1rem]">{theme.title}</h3>
        <p className={`mt-3 text-[17px] leading-[1.7] ${muted}`}>{theme.teaser}</p>
        <p className={`mt-2 text-[14px] ${muted}`}>Keep aside: {theme.timeNeeded.charAt(0).toLowerCase() + theme.timeNeeded.slice(1)}</p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <motion.button
            type="button"
            onClick={() => toggleThemeWithFeedback(theme.id, theme.title)}
            aria-pressed={inPlan}
            aria-label={inPlan ? `${theme.title} is in your plan — remove it` : `Add ${theme.title} to my plan`}
            whileTap={{ scale: 0.95 }}
            className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-colors duration-300 ${
              inPlan
                ? 'bg-coral-500 text-white'
                : dark
                  ? 'bg-cream-50 text-ink-900 hover:bg-white'
                  : 'bg-ink-900 text-cream-50 hover:bg-ink-800'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={String(inPlan)}
                initial={{ scale: 0.4, rotate: -60, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="flex"
              >
                {inPlan ? <Check size={16} strokeWidth={3} /> : <Plus size={16} strokeWidth={2.5} />}
              </motion.span>
            </AnimatePresence>
            {inPlan ? 'In your plan' : 'Add to My Plan'}
          </motion.button>
          <Link
            to={`/discover/${theme.id}`}
            ariaLabel={`Explore ${theme.title}`}
            className={`group inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold transition-colors ${
              dark ? 'text-cream-50 hover:bg-white/10' : 'text-ink-900 hover:bg-ink-900/5'
            }`}
          >
            Explore
            <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </motion.div>
    </article>
  );
}

/* ── The sun's path ────────────────────────────────────────────────── */

const ARC = 'M 10 92 A 90 80 0 0 1 190 92';
function SunArc({ progress, active, total, night, reduce }: { progress: MotionValue<number>; active: number; total: number; night: boolean; reduce: boolean }) {
  // Scroll-scrubbed by default; with reduced motion the sun steps to each hour instead.
  const stepped = useMotionValue(active / (total - 1));
  useEffect(() => stepped.set(active / (total - 1)), [stepped, active, total]);
  const scrubbed = useTransform(progress, (v) => Math.min(1, Math.max(0, v)));
  const p = reduce ? stepped : scrubbed;
  const cx = useTransform(p, (v) => 100 - 90 * Math.cos(Math.PI * v));
  const cy = useTransform(p, (v) => 92 - 80 * Math.sin(Math.PI * v));
  // A second, sky-coloured disc slightly offset turns the sun into a crescent moon after dark.
  const shadowX = useTransform(cx, (v) => v + 2.4);
  const shadowY = useTransform(cy, (v) => v - 1.6);
  const line = night ? 'stroke-white/25' : 'stroke-ink-900/20';
  return (
    <div className="relative" aria-hidden="true">
      <svg viewBox="0 0 200 100" className="h-auto w-full max-h-[15vh]" preserveAspectRatio="xMidYMax meet">
        <path d={ARC} fill="none" strokeWidth="0.6" strokeDasharray="1.5 2.5" className={line} />
        <motion.path d={ARC} fill="none" strokeWidth="0.9" strokeLinecap="round" className={night ? 'stroke-mango-300' : 'stroke-coral-500'} style={{ pathLength: p }} />
        <line x1="0" y1="92" x2="200" y2="92" strokeWidth="0.5" className={line} />
        <motion.circle r="5" cx={cx} cy={cy} className={night ? 'fill-cream-100' : 'fill-coral-500'} />
        {night && <motion.circle r="5" cx={shadowX} cy={shadowY} className="fill-ink-900" />}
      </svg>
      <div className={`mt-1 flex justify-between text-[11px] font-semibold uppercase tracking-[0.16em] ${night ? 'text-cream-200/50' : 'text-ink-500'}`}>
        <span>Sunrise</span>
        <span>After dark</span>
      </div>
    </div>
  );
}
