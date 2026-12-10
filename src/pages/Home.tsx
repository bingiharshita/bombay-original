import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { IMG, experiences } from '@/data/experiences';
import { themes } from '@/data/themes';
import { Link } from '@/lib/router';
import { Reveal } from '@/components/Reveal';
import { ExperienceCard, SectionHeading } from '@/components/shared';
import { FadeUp, HeroImage, MaskedText, ParallaxImage } from '@/components/motion';
import { ArrowRight, ArrowUpRight, Compass, UtensilsCrossed, Landmark, Mic, MoonStar, Layers, PencilRuler } from 'lucide-react';

const values = [
  {
    icon: Compass,
    title: 'Designed, not scripted',
    body: 'Every route is built around you — your pace, your appetite, your curiosity. We never run the same day twice.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Local to the bone',
    body: 'Your guides were born here, argue about food here, and will still be here long after your flight home.',
  },
  {
    icon: Landmark,
    title: 'Small by principle',
    body: 'No coaches, no flags, no headsets. Just six people, one storyteller, and the whole city to ourselves.',
  },
];

const steps = [
  {
    n: '01',
    title: 'Tell us who you are',
    body: 'A short, friendly builder — who is coming, when, and what you are curious about. Speak it or type it. No payment, no commitment.',
  },
  {
    n: '02',
    title: 'We design the day',
    body: 'Within a working day, a designer sends you a draft itinerary with real times, real stops and one honest price.',
  },
  {
    n: '03',
    title: 'Refine, then confirm',
    body: 'Change anything you like. Once it feels right, we lock it in and introduce you to your guide.',
  },
];

const marquee = ['Private guides only', 'Designed per traveller', 'Born-and-raised locals', 'Sixteen ways into the city', 'No two days alike'];

export default function Home() {
  const featured = experiences.slice(0, 4);
  const showcase = themes.slice(0, 8);
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section ref={heroRef} className="relative min-h-[100svh] overflow-hidden bg-ink-900">
        <HeroImage src={IMG.gatewaySunset} alt="The Gateway of India at sunset, Mumbai" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-900/85 via-ink-900/45 to-ink-900/10" />
        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-ink-900 to-transparent" />

        <motion.div
          style={reduce ? undefined : { y: textY, opacity: textOpacity }}
          className="container-wide relative flex min-h-[100svh] flex-col justify-end pb-36 pt-36 lg:justify-center lg:pb-24"
        >
          <div className="max-w-4xl">
            <FadeUp delay={0.2}>
              <p className="eyebrow text-mango-300">Bespoke Mumbai experiences · since 2016</p>
            </FadeUp>
            <MaskedText
              className="mt-6 font-display text-display-2xl font-semibold text-white"
              segments={['The city, ', { text: 'unabridged.', className: 'font-light italic text-mango-300' }]}
              delay={0.35}
              stagger={0.09}
            />
            <FadeUp delay={0.9}>
              <p className="mt-7 max-w-xl text-lg leading-[1.7] text-white/80">
                Private days through Mumbai — food walks, heritage rambles and nights that end at 3 a.m. — designed by the
                people who live here, for travellers who would rather belong for a day than tick a box.
              </p>
            </FadeUp>
            <FadeUp delay={1.05}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to="/discover" className="btn-primary">
                  Discover 16 themes
                  <ArrowRight size={17} strokeWidth={2.4} />
                </Link>
                <Link to="/plan?voice=1" className="btn-ghost-light">
                  <Mic size={16} /> Tell us what you’d love
                </Link>
              </div>
            </FadeUp>
          </div>
        </motion.div>

        <FadeUp delay={1.4} className="absolute inset-x-0 bottom-0">
          <div className="container-wide grid grid-cols-3 border-t border-white/15 text-white">
            {[
              { k: 'Themes', v: '16' },
              { k: 'Local designers', v: '11' },
              { k: 'Average reply', v: '1 day' },
            ].map((s) => (
              <div key={s.k} className="py-5 pr-4">
                <p className="font-display text-2xl font-semibold sm:text-3xl">{s.v}</p>
                <p className="text-[11px] uppercase tracking-[0.18em] text-white/55">{s.k}</p>
              </div>
            ))}
          </div>
        </FadeUp>
      </section>

      {/* ── Marquee ──────────────────────────────────────── */}
      <div className="overflow-hidden bg-mango-400 py-4" aria-hidden="true">
        <div className="flex w-max animate-marquee items-center motion-reduce:animate-none">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {marquee.map((t) => (
                <span key={t} className="flex items-center gap-10 pr-10 font-display text-lg font-medium italic text-ink-900">
                  {t}
                  <MoonStar size={15} className="shrink-0 text-ink-900/60" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── Who it is for ───────────────────────────────── */}
      <section className="bg-cream-50 py-24 lg:py-32">
        <div className="container-bx grid items-start gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <p className="eyebrow text-coral-600">Who it is for</p>
              <h2 className="mt-3 font-display text-display-lg font-semibold text-ink-900 text-balance">
                For the traveller who wants <em className="font-light italic text-coral-500">in</em>, not a tour.
              </h2>
              <p className="lede mt-5">
                An ordinary sightseeing tour shows you the city through glass. We take the glass away. You will eat where the
                chefs eat, argue where the locals argue, and come home with stories no guidebook owns.
              </p>
              <Link to="/about" className="group mt-8 inline-flex items-center gap-2 font-semibold text-ink-900">
                <span className="link-underline">Read our story</span>
                <ArrowUpRight size={18} className="text-coral-500 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>
          <div className="divide-y hairline border-y hairline">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 110}>
                <article className="group flex gap-6 py-8">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-coral-50 text-coral-500 transition-colors duration-500 group-hover:bg-coral-500 group-hover:text-white">
                    <v.icon size={21} />
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-ink-900">{v.title}</h3>
                    <p className="mt-2 leading-relaxed text-ink-600">{v.body}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Themes showcase ─────────────────────────────── */}
      <section className="overflow-hidden bg-ink-900 py-24 text-cream-50 lg:py-32">
        <div className="container-wide">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <Reveal>
                <p className="eyebrow text-mango-300">The discovery hub</p>
              </Reveal>
              <MaskedText
                as="h2"
                inView
                className="mt-4 font-display text-display-lg font-semibold"
                segments={['Sixteen doors into ', { text: 'one city.', className: 'italic font-light text-coral-400' }]}
              />
              <Reveal delay={200}>
                <p className="mt-5 text-[17px] leading-relaxed text-cream-200/70">
                  Go deep on one theme, or select a few and let us weave them into a single day.
                </p>
              </Reveal>
            </div>
            <Reveal delay={250}>
              <Link to="/discover" className="btn-ghost-light">
                See all 16 themes <ArrowRight size={16} />
              </Link>
            </Reveal>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {showcase.map((t, i) => (
              <Reveal key={t.id} delay={(i % 4) * 80} className={i % 4 === 1 || i % 4 === 3 ? 'lg:mt-10' : ''}>
                <Link to={`/discover/${t.id}`} className="group relative block aspect-[3/4] overflow-hidden rounded-lg bg-ink-800">
                  <img src={t.image} alt="" loading="lazy" className="img-zoom" />
                  <span className="scrim-b" />
                  <span className="absolute left-4 top-4 font-display text-[13px] italic text-white/70">{String(i + 1).padStart(2, '0')}</span>
                  <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-mango-300 sm:text-[11px]">{t.kicker}</span>
                    <span className="mt-1.5 block font-display text-lg font-semibold leading-tight text-white sm:text-2xl">{t.title}</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured experiences ────────────────────────── */}
      <section className="bg-cream-100 py-24 lg:py-36">
        <div className="container-wide">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="The collection"
              title={<>Days we are proud of</>}
              description="Eight experiences, each built from scratch by a local designer. Or mix them into something of your own."
            />
            <Reveal delay={150}>
              <Link to="/experiences" className="btn-secondary">
                View all experiences
                <ArrowRight size={16} />
              </Link>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((exp, i) => (
              <ExperienceCard key={exp.slug} exp={exp} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Full-bleed photography break ───────────────── */}
      <section className="relative overflow-hidden bg-ink-900">
        <ParallaxImage src={IMG.marineDriveDawn} alt="Marine Drive at dawn" className="absolute inset-0" strength={12} />
        <div className="absolute inset-0 bg-ink-900/55" />
        <div className="container-bx relative py-32 text-center lg:py-48">
          <MaskedText
            as="p"
            inView
            className="mx-auto max-w-4xl font-display text-display-lg font-light italic leading-tight text-white"
            segments={['“A city you can only see from a bus is a city you have not met.”']}
            stagger={0.035}
          />
          <Reveal delay={300}>
            <p className="eyebrow mt-8 text-mango-300">Our founding idea — Kala Ghoda, 2016</p>
          </Reveal>
        </div>
      </section>

      {/* ── How it works ────────────────────────────────── */}
      <section className="bg-cream-50 py-24 lg:py-32">
        <div className="container-bx">
          <SectionHeading
            align="center"
            eyebrow="How it works"
            title="Planning takes minutes. Remembering takes years."
            description="No account, no payment gateway maze. Tell us about your trip and a human writes back."
          />
          <div className="mt-16 grid gap-px overflow-hidden rounded-lg bg-ink-900/10 md:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 130} className="bg-cream-50 p-8 lg:p-10">
                <span className="font-display text-5xl font-light italic text-coral-500">{s.n}</span>
                <h3 className="mt-6 font-display text-2xl font-semibold text-ink-900">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-ink-600">{s.body}</p>
              </Reveal>
            ))}
          </div>
          <Reveal delay={200} className="mt-14 text-center">
            <Link to="/plan" className="btn-primary">
              Start planning — it takes 2 minutes
              <ArrowRight size={17} strokeWidth={2.4} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ── Three ways to begin ─────────────────────────── */}
      <section className="relative bg-ink-900">
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="block h-[60px] w-full text-cream-50" aria-hidden>
          <path d="M0,0 C480,90 960,0 1440,90 L1440,0 L0,0 Z" fill="currentColor" />
        </svg>
        <div className="container-wide pb-24 pt-10 lg:pb-32">
          <Reveal>
            <h2 className="max-w-3xl font-display text-display-lg font-semibold text-white text-balance">
              Eight days ready-made. <em className="font-light italic text-mango-300">Infinite days on request.</em>
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {[
              { icon: Layers, title: 'Combine themes', body: 'Pick two or more of the 16 themes and we’ll weave them into one day.', to: '/discover', cta: 'Open the discovery hub' },
              { icon: Mic, title: 'Just describe it', body: 'Say or type what you’d love — we turn it into a plan you can edit.', to: '/plan?voice=1', cta: 'Tell us what you’d love' },
              { icon: PencilRuler, title: 'Build it step by step', body: 'Five short steps, saved on your device as you go.', to: '/plan', cta: 'Open the Custom Builder' },
            ].map((c, i) => (
              <Reveal key={c.title} delay={i * 110}>
                <Link to={c.to} className="group flex h-full flex-col rounded-lg border border-white/10 p-7 transition-colors duration-500 hover:border-white/30 hover:bg-white/[0.04]">
                  <c.icon size={24} className="text-coral-400" />
                  <p className="mt-6 font-display text-2xl font-semibold text-white">{c.title}</p>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-cream-200/70">{c.body}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-[14px] font-semibold text-mango-300">
                    {c.cta} <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
