import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock, Hourglass, Info, MapPin, Moon, Plus, Sun, Sunrise, Sunset, Waves,
} from 'lucide-react';
import { themes, getTheme, suggestPairings } from '@/data/themes';
import type { Theme, ThemeActivity } from '@/data/themes';
import { experiences } from '@/data/experiences';
import { Link, useRouter } from '@/lib/router';
import { useLocalData } from '@/lib/storage';
import { Reveal } from '@/components/Reveal';
import { EASE, FadeUp, HeroImage, MaskedText, Stagger, StaggerItem } from '@/components/motion';
import QuoteDrawer from '@/components/QuoteDrawer';
import type { QuoteTarget } from '@/components/QuoteDrawer';
import { toggleActivityWithFeedback, toggleNeighbourhoodWithFeedback, toggleThemeWithFeedback } from '@/components/planFeedback';

/* ── Best time: turn the written recommendation into a simple day strip ── */
const DAY_PARTS = [
  { key: 'morning', label: 'Morning', icon: Sunrise, match: /sunrise|early|morning|dawn/i },
  { key: 'afternoon', label: 'Afternoon', icon: Sun, match: /afternoon|midday/i },
  { key: 'evening', label: 'Evening', icon: Sunset, match: /evening|dusk|sunset/i },
  { key: 'night', label: 'Night', icon: Moon, match: /night|9 pm|late/i },
] as const;

function bestParts(bestTime: string) {
  // "Late morning" is still morning, not night.
  const text = bestTime.replace(/late morning/i, 'morning');
  return DAY_PARTS.filter((p) => p.match.test(text)).map((p) => p.key);
}

export default function ThemeDetail({ id }: { id: string }) {
  const { navigate, query } = useRouter();
  const theme = getTheme(id);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const { activePlan } = useLocalData();
  const planKeys = activePlan?.activities.map((a) => a.key) ?? [];
  const themeInPlan = activePlan?.themes.includes(id) ?? false;
  const chosenAreas = activePlan?.preferences.neighbourhoods ?? [];

  // Deep link: /discover/<id>?quote=open resumes a saved quote draft.
  useEffect(() => {
    if (query.get('quote') === 'open') {
      setQuoteOpen(true);
      navigate(`/discover/${id}`, { replace: true });
    }
  }, [query, id, navigate]);

  if (!theme) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-6 pt-[72px] text-center">
        <p className="font-display text-display-md font-semibold text-ink-900">That theme has slipped off the map.</p>
        <Link to="/discover" className="btn-primary">
          <ArrowLeft size={16} /> Back to all 16 themes
        </Link>
      </div>
    );
  }

  const index = themes.findIndex((t) => t.id === theme.id);
  const parts = bestParts(theme.bestTime);
  const tidal = /tide/i.test(theme.bestTime);
  const tips = theme.walkNote.split(/(?<=[.;])\s+/).map((t) => t.replace(/;$/, '.').trim()).filter(Boolean);
  const walks = theme.experienceSlugs
    .map((s) => experiences.find((e) => e.slug === s))
    .filter((e): e is NonNullable<typeof e> => !!e);
  const related = suggestPairings([theme.id]).slice(0, 3);

  const quoteTarget: QuoteTarget = {
    title: `${theme.title} — a private day`,
    duration: theme.timeNeeded,
    neighbourhood: theme.neighbourhoods.slice(0, 2).join(' & '),
    image: theme.image,
    path: `/discover/${theme.id}`,
  };

  return (
    <article>
      {/* ── 1. Visual introduction ─────────────────────────── */}
      <section className="relative h-[82svh] min-h-[540px] overflow-hidden bg-ink-900">
        <HeroImage key={theme.id} src={theme.image} alt={`${theme.title}, Mumbai`} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/35 to-ink-900/15" />
        <div className="container-wide relative flex h-full flex-col justify-end pb-12 lg:pb-16">
          <FadeUp>
            <Link to="/discover" className="-ml-3 mb-6 inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 text-sm font-medium text-white/75 transition-colors hover:text-white">
              <ArrowLeft size={16} /> All 16 themes
            </Link>
          </FadeUp>
          <FadeUp delay={0.15}>
            <p className="eyebrow text-mango-300">
              {String(index + 1).padStart(2, '0')} / 16 · {theme.kicker}
            </p>
          </FadeUp>
          <MaskedText
            key={theme.id}
            className="mt-4 max-w-4xl font-display text-display-xl font-semibold text-white"
            segments={[theme.title]}
            delay={0.25}
          />
          <FadeUp delay={0.6}>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">{theme.teaser}</p>
          </FadeUp>
          <FadeUp delay={0.75}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                onClick={() => toggleThemeWithFeedback(theme.id, theme.title)}
                aria-pressed={themeInPlan}
                whileTap={{ scale: 0.96 }}
                className={themeInPlan ? 'btn-ghost-light !border-coral-400 !bg-coral-500 !text-white' : 'btn-primary'}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={String(themeInPlan)} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.2 }} className="flex">
                    {themeInPlan ? <Check size={17} strokeWidth={3} /> : <Plus size={17} strokeWidth={2.5} />}
                  </motion.span>
                </AnimatePresence>
                {themeInPlan ? 'In your plan' : 'Add to My Plan'}
              </motion.button>
              <button type="button" onClick={() => setQuoteOpen(true)} className="btn-ghost-light">
                Ask about a private day
              </button>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── 2. At a glance: best time + time needed ────────── */}
      <section className="border-b hairline bg-cream-50">
        <div className="container-wide grid gap-px bg-ink-900/[0.06] md:grid-cols-[1.4fr_1fr]">
          <div className="bg-cream-50 py-7 md:pr-10">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">
              <Clock size={14} className="text-coral-500" /> Best time
            </p>
            <p className="mt-2 font-display text-2xl font-semibold text-ink-900">{theme.bestTime}</p>
            {tidal ? (
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-peacock-100 px-3 py-1.5 text-[13px] font-medium text-peacock-700">
                <Waves size={14} /> Depends on the tide — the Concierge checks the tables for your date
              </p>
            ) : (
              <ul className="mt-4 grid max-w-md grid-cols-4 gap-1.5" aria-label="Best part of the day">
                {DAY_PARTS.map((p) => {
                  const on = parts.includes(p.key);
                  return (
                    <li
                      key={p.key}
                      className={`flex flex-col items-center gap-1 rounded-md py-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${
                        on ? 'bg-ink-900 text-mango-300' : 'bg-ink-900/[0.04] text-ink-500/60'
                      }`}
                    >
                      <p.icon size={17} aria-hidden="true" />
                      {p.label}
                      <span className="sr-only">{on ? ' — recommended' : ''}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div className="bg-cream-50 py-7 md:pl-10">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">
              <Hourglass size={14} className="text-coral-500" /> Keep aside
            </p>
            <p className="mt-2 font-display text-2xl font-semibold text-ink-900">{theme.timeNeeded}</p>
            <p className="mt-2 text-[13px] text-ink-500">Our suggestion — it stretches or shrinks to suit you.</p>
          </div>
        </div>
      </section>

      {/* ── 3. Neighbourhoods ─────────────────────────────── */}
      <section className="bg-cream-50 pt-14 lg:pt-20">
        <div className="container-wide">
          <Reveal>
            <h2 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">
              <MapPin size={14} className="text-coral-500" /> Neighbourhoods
            </h2>
          </Reveal>
          <Stagger className="mt-4 flex flex-wrap gap-2.5" stagger={0.05}>
            {theme.neighbourhoods.map((n) => {
              const on = chosenAreas.includes(n);
              return (
                <StaggerItem key={n}>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleNeighbourhoodWithFeedback(n)}
                    aria-pressed={on}
                    aria-label={`${n}${on ? ' — in your plan’s preferences' : ' — add to your plan’s preferences'}`}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-[15px] font-medium transition-colors duration-300 ${
                      on ? 'bg-ink-900 text-cream-50' : 'bg-white text-ink-900 ring-1 ring-ink-900/10 hover:ring-ink-900/40'
                    }`}
                  >
                    {on ? <Check size={14} strokeWidth={3} className="text-mango-300" /> : <MapPin size={14} className="text-coral-500" />}
                    {n}
                  </motion.button>
                </StaggerItem>
              );
            })}
          </Stagger>
          <p className="mt-3 text-[13px] text-ink-500">Tap a neighbourhood to note it in your plan.</p>
        </div>
      </section>

      {/* ── 4. Places worth exploring ─────────────────────── */}
      <section className="bg-cream-50 py-16 lg:py-24">
        <div className="container-wide">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-display-md font-semibold text-ink-900">Places worth exploring</h2>
            <p className="max-w-sm text-[13px] text-ink-500">Times are suggestions, not schedules — your guide adjusts on the day.</p>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {theme.activities.map((a, i) => (
              <PlaceCard
                key={a.id}
                theme={theme}
                activity={a}
                index={i}
                inPlan={planKeys.includes(`${theme.id}:${a.id}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. Good to know ───────────────────────────────── */}
      <section className="bg-cream-100 py-14 lg:py-20">
        <div className="container-wide grid gap-8 md:grid-cols-[1fr_2fr] md:gap-16">
          <Reveal>
            <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-ink-900">
              <Info size={20} className="text-coral-500" /> Good to know
            </h2>
          </Reveal>
          <Stagger as="ul" className="space-y-3">
            {tips.map((t) => (
              <StaggerItem as="li" key={t} className="flex gap-3 text-[16px] leading-relaxed text-ink-700">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral-500" /> {t}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
        {walks.length > 0 && (
          <div className="container-wide mt-12 border-t hairline pt-8">
            <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-ink-500">Prefer a ready-made day?</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {walks.map((w) => (
                <Link key={w.slug} to={`/experiences/${w.slug}`} className="group inline-flex items-center gap-3 rounded-full bg-white py-1.5 pl-1.5 pr-5 shadow-soft ring-1 ring-ink-900/[0.06] transition-shadow hover:shadow-card">
                  <img src={w.image} alt="" loading="lazy" className="h-10 w-10 rounded-full object-cover" />
                  <span className="text-[15px] font-semibold text-ink-900 group-hover:text-coral-600">{w.title}</span>
                  <ArrowRight size={14} className="text-coral-500 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ── 6. Explore more ───────────────────────────────── */}
      {related.length > 0 && (
        <section className="bg-cream-50 py-16 lg:py-24" aria-labelledby="more-heading">
          <div className="container-wide">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="more-heading" className="font-display text-display-md font-semibold text-ink-900">Explore more</h2>
              <Link to="/discover" className="btn-text">All 16 themes <ArrowRight size={14} /></Link>
            </Reveal>
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.theme.id} delay={i * 90}>
                  <Link to={`/discover/${p.theme.id}`} className="group block">
                    <div className="relative aspect-[16/11] overflow-hidden rounded-lg bg-ink-800">
                      <img src={p.theme.image} alt="" loading="lazy" className="img-zoom" />
                      <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-900 transition-transform duration-500 group-hover:rotate-45">
                        <ArrowUpRight size={16} />
                      </span>
                    </div>
                    <p className="mt-3 font-display text-xl font-semibold text-ink-900 group-hover:text-coral-600">{p.theme.title}</p>
                    <p className="mt-1 line-clamp-2 text-[14px] leading-relaxed text-ink-600">{p.reason}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <QuoteDrawer open={quoteOpen} target={quoteTarget} onClose={() => setQuoteOpen(false)} />
    </article>
  );
}

function PlaceCard({ theme, activity: a, index, inPlan }: { theme: Theme; activity: ThemeActivity; index: number; inPlan: boolean }) {
  const key = `${theme.id}:${a.id}`;
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.7, ease: EASE, delay: (index % 3) * 0.08 }}
      className={`group flex flex-col overflow-hidden rounded-lg bg-white ring-1 transition-shadow duration-500 hover:shadow-card ${inPlan ? 'ring-2 ring-coral-500' : 'ring-ink-900/[0.06]'}`}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-ink-900">
        {a.image ? (
          <img src={a.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-cinema group-hover:scale-[1.05]" />
        ) : (
          // No photo of this exact place: a softened, tinted version of the theme photo (decorative only).
          <div className="relative h-full w-full">
            <img src={theme.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-[2px] grayscale-[40%]" />
            <span className="absolute inset-0 bg-gradient-to-br from-coral-500/30 via-ink-900/40 to-ink-900/80" />
            <span className="absolute right-5 top-3 font-display text-7xl font-light italic text-white/70">{String(index + 1).padStart(2, '0')}</span>
          </div>
        )}
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-cream-50/95 px-3 py-1 text-[12px] font-semibold text-ink-800">
          <Clock size={12} className="text-coral-500" /> <span className="sr-only">Suggested time:</span> {a.duration}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-semibold leading-snug text-ink-900">{a.title}</h3>
        <p className="mt-1.5 flex-1 text-[15px] leading-relaxed text-ink-600">{a.description}</p>
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => toggleActivityWithFeedback({ key, title: a.title, themeId: theme.id }, inPlan)}
          aria-pressed={inPlan}
          aria-label={inPlan ? `${a.title} is in your plan — remove it` : `Add ${a.title} to my plan`}
          className={`mt-4 inline-flex items-center gap-1.5 self-start rounded-full px-4 py-2 text-[13px] font-semibold transition-colors duration-300 ${
            inPlan ? 'bg-coral-500 text-white' : 'bg-cream-200 text-ink-900 hover:bg-ink-900 hover:text-white'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={String(inPlan)} initial={{ scale: 0.4, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0.4 }} transition={{ duration: 0.2 }} className="flex">
              {inPlan ? <Check size={14} strokeWidth={3} /> : <Plus size={14} />}
            </motion.span>
          </AnimatePresence>
          {inPlan ? 'In your plan' : 'Add to My Plan'}
        </motion.button>
      </div>
    </motion.article>
  );
}
