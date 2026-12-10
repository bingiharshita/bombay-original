import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, Mic, Pause, Play } from 'lucide-react';
import { IMG } from '@/data/experiences';
import { themes } from '@/data/themes';
import { guide } from '@/data/guide';
import { Link } from '@/lib/router';
import { useLocalData } from '@/lib/storage';
import { Reveal } from '@/components/Reveal';
import ThemeCard from '@/components/ThemeCard';
import GuidePortrait, { PromiseSeal } from '@/components/GuidePortrait';
import { toggleThemeWithFeedback } from '@/components/planFeedback';
import { EASE, FadeUp, MaskedText } from '@/components/motion';

/* ── A day in Mumbai, dawn to night ────────────────────────────────────
 * The hero plays the city across one day. It's the promise of the brand in a single
 * image: someone who knows where to be, and when. Every caption describes exactly
 * what's in the photograph.
 */
const hiRes = (url: string) => url.replace(/w=\d+/, 'w=1920');
const DAY = [
  { part: 'Dawn', caption: 'The seafront at first light', src: IMG.marineDriveDawn, alt: 'Mumbai’s seafront and skyline in the soft light of early morning' },
  { part: 'Morning', caption: 'Colour at a market stall', src: IMG.spices, alt: 'Bowls of bright red, orange and yellow powders at a Mumbai market stall' },
  { part: 'Afternoon', caption: 'Chhatrapati Shivaji Terminus', src: IMG.cstTower, alt: 'The carved Gothic clock tower of Chhatrapati Shivaji Terminus' },
  { part: 'Dusk', caption: 'The Sea Link as the sun goes down', src: IMG.seaLinkSunset, alt: 'The Bandra–Worli Sea Link against a pink and orange dusk sky' },
  { part: 'Night', caption: 'The Queen’s Necklace', src: IMG.marineDriveNight, alt: 'The lights of Marine Drive curving around the bay at night' },
].map((f) => ({ ...f, src: hiRes(f.src) }));
const FRAME_MS = 6500;

/* A curated way in: food, stone, faith, everyday life and the sea. All 16 live on /discover. */
const CURATED = ['street-food', 'heritage', 'mosques', 'local-life', 'nature-coastal'];

export default function Home() {
  const { activePlan } = useLocalData();
  const inPlan = activePlan?.themes ?? [];
  const curated = CURATED.map((id) => themes.find((t) => t.id === id)!).filter(Boolean);
  const others = themes.filter((t) => !CURATED.includes(t.id));

  return (
    <div>
      <Hero />

      {/* ── B. Where to begin: a curated handful ─────────── */}
      <section id="discover" className="scroll-mt-16 bg-cream-50 py-20 lg:py-32">
        <div className="container-wide">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <div>
              <Reveal>
                <p className="eyebrow text-coral-600">Where to begin</p>
              </Reveal>
              <MaskedText
                as="h2"
                inView
                className="mt-4 font-display text-display-xl font-semibold text-ink-900"
                segments={['Five ways ', { text: 'into the city.', className: 'italic font-light text-coral-500' }]}
              />
            </div>
            <Reveal delay={150}>
              <p className="lede max-w-md">
                Food, stone, faith, everyday life and the sea — a first taste of what Mumbai has to show you. Tap{' '}
                <strong className="font-semibold text-ink-900">Add to My Plan</strong> on anything that makes you curious.
              </p>
            </Reveal>
          </div>

          {/* Editorial grid from tablets up; a swipeable row on phones */}
          <div className="-mx-4 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 no-scrollbar sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 lg:gap-5">
            {curated.map((t, i) => (
              <div
                key={t.id}
                className={`w-[80vw] max-w-[340px] shrink-0 snap-start sm:w-auto sm:max-w-none ${i === 0 ? 'sm:col-span-2 lg:row-span-2' : ''}`}
              >
                <ThemeCard
                  theme={t}
                  index={i}
                  featured={i === 0}
                  showBestTime
                  className="h-full"
                  aspect={i === 0 ? 'aspect-[4/5] sm:aspect-[16/10] lg:aspect-auto' : 'aspect-[4/5]'}
                  inPlan={inPlan.includes(t.id)}
                  onToggle={() => toggleThemeWithFeedback(t.id, t.title)}
                />
              </div>
            ))}
          </div>

          {/* The door to everything else */}
          <Reveal className="mt-5">
            <Link
              to="/discover"
              className="group relative flex flex-col gap-6 overflow-hidden rounded-lg bg-ink-900 p-6 text-cream-50 shadow-card transition-shadow duration-500 hover:shadow-lifted sm:flex-row sm:items-center sm:justify-between sm:p-8"
            >
              <span className="relative z-10">
                <span className="block text-[12px] font-semibold uppercase tracking-[0.18em] text-mango-300">Eleven more doors</span>
                <span className="mt-2 block font-display text-2xl font-semibold sm:text-3xl">
                  Explore all 16 discoveries
                </span>
                <span className="mt-1 block text-[14px] text-cream-200/65">Temples, Bollywood, markets, music, the city after dark…</span>
              </span>
              <span className="relative z-10 flex items-center gap-5">
                <span aria-hidden="true" className="flex -space-x-3">
                  {others.slice(0, 6).map((t, i) => (
                    <motion.img
                      key={t.id}
                      src={t.image}
                      alt=""
                      loading="lazy"
                      className="h-12 w-12 rounded-full object-cover ring-[3px] ring-ink-900 sm:h-14 sm:w-14"
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, ease: EASE, delay: 0.1 + i * 0.06 }}
                    />
                  ))}
                </span>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-coral-500 text-white transition-transform duration-500 ease-cinema group-hover:translate-x-1">
                  <ArrowRight size={20} strokeWidth={2.2} />
                </span>
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      <GuideSection />

      {/* ── D. Closing invitation ────────────────────────── */}
      <section className="bg-cream-100 py-24 lg:py-36">
        <div className="container-bx text-center">
          <Reveal>
            <p className="eyebrow text-coral-600">First time in Mumbai? Back for more?</p>
          </Reveal>
          <MaskedText
            as="h2"
            inView
            className="mx-auto mt-5 max-w-3xl font-display text-display-xl font-semibold text-ink-900"
            segments={['Your Mumbai day ', { text: 'starts with a hello.', className: 'italic font-light text-coral-500' }]}
          />
          <Reveal delay={200}>
            <p className="lede mx-auto mt-6 max-w-lg">
              Tell us a little about you, from wherever you are in the world. We’ll come back with a plan that’s yours — and
              asking commits you to nothing.
            </p>
          </Reveal>
          <Reveal delay={300}>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/plan" className="btn-primary">
                Plan an experience <ArrowRight size={17} strokeWidth={2.4} />
              </Link>
              <Link to="/plan?voice=1" className="btn-secondary">
                <Mic size={16} /> Say it in your own words
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

/* ── A. Hero ───────────────────────────────────────────────────────── */

function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const visible = useInView(heroRef, { amount: 0.3 });
  const [frame, setFrame] = useState(0);
  // Reduced motion: the day doesn't advance on its own; the visitor can still step through it.
  const [playing, setPlaying] = useState(!reduce);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Advance only while playing, on screen, and the tab is visible.
  useEffect(() => {
    if (!playing || !visible) return;
    const t = window.setTimeout(() => {
      if (document.visibilityState === 'visible') setFrame((f) => (f + 1) % DAY.length);
    }, FRAME_MS);
    return () => window.clearTimeout(t);
  }, [frame, playing, visible]);

  const scrollToDiscover = () =>
    document.getElementById('discover')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  const current = DAY[frame];

  return (
    <section ref={heroRef} className="relative min-h-[100svh] overflow-hidden bg-ink-900" aria-label="Welcome">
      {/* Photographs: cross-fade with a slow drift, like a long camera take */}
      <div className="absolute inset-0">
        {DAY.map((f, i) => {
          const on = i === frame;
          return (
            <motion.img
              key={f.src}
              src={f.src}
              alt={on ? f.alt : ''}
              aria-hidden={!on}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
              initial={i === 0 ? { opacity: 0, scale: 1.12 } : false}
              animate={{ opacity: on ? 1 : 0, scale: on && !reduce ? 1 : 1.08 }}
              transition={{
                opacity: { duration: i === 0 && frame === 0 ? 1.2 : 1.6, ease: 'easeInOut' },
                scale: { duration: on ? FRAME_MS / 1000 + 1.6 : 1.6, ease: on ? 'linear' : 'easeInOut' },
              }}
            />
          );
        })}
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-ink-900/85 via-ink-900/45 to-ink-900/10" />
      <div className="absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-ink-900 via-ink-900/60 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink-900/50 to-transparent" />

      <motion.div
        style={reduce ? undefined : { y: textY, opacity: textOpacity }}
        className="container-wide relative flex min-h-[100svh] flex-col justify-end pb-[10.5rem] pt-28 sm:pb-44"
      >
        <div className="max-w-4xl">
          <FadeUp delay={0.2}>
            <p className="eyebrow text-mango-300">Visiting Mumbai? · Your personal guide to the city</p>
          </FadeUp>
          <MaskedText
            as="h1"
            className="mt-5 font-display text-[clamp(3.25rem,7.2vw,7rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-white"
            segments={['Meet Mumbai with someone who ', { text: 'calls it home.', className: 'font-light italic text-mango-300' }]}
            delay={0.35}
            stagger={0.07}
          />
          <FadeUp delay={0.95}>
            <p className="mt-6 max-w-xl text-[17px] leading-[1.7] text-white/85 sm:text-lg">
              Mumbai doesn’t open up to strangers — it opens up to friends. Spend a day beside someone who loves this city:
              the chai worth crossing town for, the lane that smells of cardamom at dawn, the story behind a door you’d have
              walked straight past.
            </p>
          </FadeUp>
          <FadeUp delay={1.1}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link to="/plan" className="btn-primary">
                Plan an experience <ArrowRight size={17} strokeWidth={2.4} />
              </Link>
              <button type="button" onClick={scrollToDiscover} className="btn-ghost-light">
                Discover Mumbai <ArrowDown size={16} />
              </button>
            </div>
            <Link to="/plan?voice=1" className="mt-5 inline-flex items-center gap-2 text-[14px] font-medium text-white/70 transition-colors hover:text-white">
              <Mic size={15} className="text-mango-300" /> <span className="link-underline">Or just tell us what you’d love</span>
            </Link>
          </FadeUp>
        </div>
      </motion.div>

      {/* The day rail: where you are in the day, and a way to step through it */}
      <FadeUp delay={1.35} className="absolute inset-x-0 bottom-0 z-10">
        <div className="container-wide pb-6 sm:pb-8">
          <div className="flex items-center justify-end gap-4">
            <p className="text-right text-white" aria-live="polite">
              <span className="sr-only">A day in Mumbai: </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={current.caption}
                  className="block font-display text-[15px] italic text-white/85 sm:text-base"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  {current.caption}
                </motion.span>
              </AnimatePresence>
            </p>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause the slideshow' : 'Play the slideshow'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 text-white/85 transition-colors hover:border-white/60 hover:text-white"
            >
              {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
            </button>
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2 sm:gap-3" role="group" aria-label="Times of day">
            {DAY.map((f, i) => {
              const on = i === frame;
              return (
                <button
                  key={f.part}
                  type="button"
                  onClick={() => setFrame(i)}
                  aria-label={`${f.part}: ${f.caption}`}
                  aria-current={on ? 'true' : undefined}
                  className="group/rail flex min-h-[44px] flex-col justify-end text-left"
                >
                  <span className={`text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-500 sm:text-[12px] ${on ? 'text-white' : 'text-white/45 group-hover/rail:text-white/80'}`}>
                    {f.part}
                  </span>
                  <span className="relative mt-2 block h-[2px] w-full overflow-hidden rounded-full bg-white/20">
                    {(i < frame || (on && (!playing || reduce))) && <span className="absolute inset-0 bg-white/70" />}
                    {on && playing && !reduce && (
                      <motion.span
                        key={`${frame}-${visible}`}
                        className="absolute inset-0 origin-left bg-mango-300"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: visible ? 1 : 0 }}
                        transition={{ duration: FRAME_MS / 1000, ease: 'linear' }}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </FadeUp>
    </section>
  );
}

/* ── C. Your local guide ───────────────────────────────────────────── */

const NOT_US = ['No call centres.', 'No rotating cast of guides.', 'No strangers handing you from one person to another.'];

function GuideSection() {
  return (
    <section className="relative overflow-hidden bg-ink-900 py-24 text-cream-50 lg:py-36" aria-label="Your local guide">
      <span aria-hidden="true" className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-coral-500/10 blur-[120px]" />
      <div className="container-wide relative grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-24">
        {/* Portrait */}
        <Reveal className="relative mx-auto w-full max-w-[520px] lg:mx-0">
          <GuidePortrait className="aspect-[4/5] w-full" />
          <PromiseSeal className="absolute -right-4 -top-6 h-28 w-28 drop-shadow-xl sm:-right-8 sm:h-32 sm:w-32" />
          {guide.name && (
            <p className="absolute bottom-5 left-5 rounded-full bg-cream-50/95 px-4 py-2 text-[13px] font-semibold text-ink-900 shadow-soft">
              {guide.name} · your guide
            </p>
          )}
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow text-mango-300">Your local guide</p>
          </Reveal>
          <MaskedText
            as="h2"
            inView
            className="mt-4 font-display text-display-lg font-semibold"
            segments={['One city. One local. ', { text: 'Your own Mumbai story.', className: 'italic font-light text-coral-400' }]}
          />

          {/* What you won't get — crossed out as you read */}
          <ul className="mt-9 space-y-2.5" aria-label="What Bombay Original is not">
            {NOT_US.map((line, i) => (
              <li key={line} className="font-display text-xl text-cream-200/80 sm:text-2xl">
                <StruckLine delay={0.25 + i * 0.35}>{line}</StruckLine>
              </li>
            ))}
          </ul>

          <Reveal delay={200}>
            <p className="mt-9 max-w-xl text-[17px] leading-[1.75] text-cream-200/80">
              Your guide is the person who walks alongside you, knows the city well beyond the usual stops, and shapes the day
              around what you love.{' '}
              <strong className="font-semibold text-white">From the first hello to the last stop, you know exactly who’s showing you around.</strong>
            </p>
          </Reveal>

          {guide.story && (
            <Reveal delay={260}>
              <blockquote className="mt-8 border-l-2 border-coral-500 pl-5 font-display text-xl italic leading-snug text-white/90">
                “{guide.story}”
                {guide.name && <footer className="mt-3 font-sans text-[13px] not-italic text-cream-200/60">— {guide.name}</footer>}
              </blockquote>
            </Reveal>
          )}

          <Reveal delay={320}>
            <Link to="/about" className="group mt-9 inline-flex items-center gap-3 font-semibold text-white">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-coral-500 transition-transform duration-500 ease-cinema group-hover:scale-110">
                <ArrowRight size={18} />
              </span>
              <span className="link-underline">{guide.name ? `Meet ${guide.name}` : 'Meet your guide'}</span>
            </Link>
          </Reveal>

          <Reveal delay={400}>
            <p className="mt-12 max-w-xl border-t border-white/10 pt-6 text-[14px] leading-relaxed text-cream-200/55">
              <span className="font-semibold text-cream-200/80">Behind the scenes,</span> our Experience Concierge answers your
              enquiry and takes care of timings and logistics — so your guide can give you their full attention.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/**
 * Text that gets a line drawn through it as it scrolls into view. The line is a background
 * that "clones" onto every wrapped line, so it works when a sentence breaks across lines.
 */
function StruckLine({ children, delay = 0 }: { children: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -80px 0px' });
  return (
    <span
      ref={ref}
      className="bg-no-repeat transition-[background-size,opacity] duration-700 ease-cinema [box-decoration-break:clone] [-webkit-box-decoration-break:clone] motion-reduce:transition-none"
      style={{
        backgroundImage: 'linear-gradient(#FF7A50, #FF7A50)',
        backgroundPosition: '0 58%',
        backgroundSize: seen ? '100% 2px' : '0% 2px',
        opacity: seen ? 0.6 : 1,
        transitionDelay: `${delay}s`,
      }}
    >
      {children}
    </span>
  );
}
