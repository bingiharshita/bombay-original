import { useRef } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, Mic } from 'lucide-react';
import { IMG } from '@/data/experiences';
import { guide, guideFirstName } from '@/data/guide';
import { Link } from '@/lib/router';
import { Reveal } from '@/components/Reveal';
import GuidePortrait from '@/components/GuidePortrait';
import DayStory from '@/components/home/DayStory';
import { EASE, FadeUp, MaskedText } from '@/components/motion';

/*
 * The homepage tells one Mumbai day, top to bottom:
 *   dawn (hero) → the city hour by hour (DayStory) → after dark, your guide → say hello.
 * Everything homepage-specific lives in this file and src/components/home/ — no shared
 * styles, tokens or components are changed by it.
 */

export default function Home() {
  return (
    <div>
      <Hero />

      <DayStory />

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

/* ── A. Dawn ───────────────────────────────────────────────────────── */

const DAWN = IMG.marineDriveDawn;
const dawnSrcSet = [800, 1280, 1920, 2400].map((w) => `${DAWN.replace(/w=\d+/, `w=${w}`)} ${w}w`).join(', ');

function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  // The light warms as you start to scroll — the morning arriving.
  const warmth = useTransform(scrollYProgress, [0, 0.8], [0, 0.35]);

  const followTheDay = () =>
    document.getElementById('discover')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  return (
    <section ref={heroRef} className="relative min-h-[100svh] overflow-hidden bg-ink-900" aria-label="Welcome">
      <motion.img
        src={DAWN.replace(/w=\d+/, 'w=1920')}
        srcSet={dawnSrcSet}
        sizes="100vw"
        alt="Mumbai’s seafront and skyline in the soft light of early morning"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        initial={{ opacity: 0, scale: 1.12 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ scale: { duration: 2.6, ease: EASE }, opacity: { duration: 1.2, ease: 'easeOut' } }}
      />
      <motion.div aria-hidden="true" className="absolute inset-0 bg-mango-300 mix-blend-soft-light" style={reduce ? { opacity: 0 } : { opacity: warmth }} />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-900/85 via-ink-900/45 to-ink-900/10" />
      <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-ink-900/90 via-ink-900/40 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink-900/50 to-transparent" />

      <motion.div
        style={reduce ? undefined : { y: textY, opacity: textOpacity }}
        className="container-wide relative flex min-h-[100svh] flex-col justify-end pb-32 pt-28 sm:pb-36 lg:justify-center lg:pb-28"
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
              <button type="button" onClick={followTheDay} className="btn-ghost-light">
                Discover Mumbai <ArrowDown size={16} />
              </button>
            </div>
            <Link to="/plan?voice=1" className="mt-5 inline-flex items-center gap-2 text-[14px] font-medium text-white/70 transition-colors hover:text-white">
              <Mic size={15} className="text-mango-300" /> <span className="link-underline">Or just tell us what you’d love</span>
            </Link>
          </FadeUp>
        </div>
      </motion.div>

      {/* Where the day begins — and a nudge to follow it */}
      <FadeUp delay={1.4} className="absolute inset-x-0 bottom-0">
        <div className="container-wide flex items-end justify-between gap-6 pb-7 sm:pb-9">
          <p className="text-white">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-mango-300">Dawn</span>
            <span className="mt-1 block font-display text-[15px] italic text-white/85">The seafront at first light</span>
          </p>
          <button
            type="button"
            onClick={followTheDay}
            className="group hidden items-center gap-3 text-[13px] font-semibold text-white/80 transition-colors hover:text-white sm:flex"
          >
            Follow the day
            <span className="relative block h-10 w-px overflow-hidden bg-white/20" aria-hidden="true">
              <motion.span
                className="absolute inset-x-0 top-0 h-1/2 bg-mango-300"
                animate={reduce ? undefined : { y: ['-100%', '200%'] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />
            </span>
          </button>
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
          {guide.name && guide.portrait && (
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

          {guide.signOff && (
            <Reveal delay={260}>
              <blockquote className="mt-8 border-l-2 border-coral-500 pl-5 font-display text-xl italic leading-snug text-white/90">
                “{guide.signOff}”
                {guide.name && <footer className="mt-3 font-sans text-[13px] not-italic text-cream-200/60">— {guide.name}, born and raised in Mumbai</footer>}
              </blockquote>
            </Reveal>
          )}

          <Reveal delay={320}>
            <Link to="/about" className="group mt-9 inline-flex items-center gap-3 font-semibold text-white">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-coral-500 transition-transform duration-500 ease-cinema group-hover:scale-110">
                <ArrowRight size={18} />
              </span>
              <span className="link-underline">{guide.name ? `Meet ${guideFirstName()}` : 'Meet your guide'}</span>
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
