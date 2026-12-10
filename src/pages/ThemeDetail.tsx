import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock, Compass, MapPin, Plus, Quote, Footprints, Layers,
} from 'lucide-react';
import { themes, getTheme, suggestPairings } from '@/data/themes';
import { experiences } from '@/data/experiences';
import { Link, useRouter } from '@/lib/router';
import { Reveal } from '@/components/Reveal';
import { ExperienceCard } from '@/components/shared';
import { EASE, FadeUp, HeroImage, MaskedText, ParallaxImage, Stagger, StaggerItem } from '@/components/motion';
import QuoteDrawer from '@/components/QuoteDrawer';
import type { QuoteTarget } from '@/components/QuoteDrawer';
import { toast } from '@/components/Toaster';
import { loadSelectedThemes, saveSelectedThemes, useLocalData } from '@/lib/storage';
import { activePlanActivityKeys, addActivityToPlan, addThemeToPlan, removeActivityFromPlan } from '@/lib/planActions';

export default function ThemeDetail({ id }: { id: string }) {
  const { navigate, query } = useRouter();
  const theme = getTheme(id);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const local = useLocalData(); // re-render when the plan or selection changes
  const planKeys = activePlanActivityKeys();
  const inCombination = local.selectedThemes.includes(id);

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
  const prev = themes[(index - 1 + themes.length) % themes.length];
  const next = themes[(index + 1) % themes.length];
  const flip = index % 2 === 1; // alternate compositions so pages don't feel templated
  const walks = theme.experienceSlugs
    .map((s) => experiences.find((e) => e.slug === s))
    .filter((e): e is NonNullable<typeof e> => !!e);
  const pairs = suggestPairings([theme.id]).slice(0, 3);

  const quoteTarget: QuoteTarget = {
    title: `${theme.title} — Private Walk`,
    price: 4400,
    duration: '3–4 hours (flexible)',
    neighbourhood: theme.neighbourhoods.slice(0, 2).join(' & '),
    image: theme.image,
    path: `/discover/${theme.id}`,
  };

  const toggleActivity = (activityId: string, title: string) => {
    const key = `${theme.id}:${activityId}`;
    if (planKeys.includes(key)) {
      removeActivityFromPlan(key);
      toast({ title: 'Removed from your plan', body: title, tone: 'info' });
    } else {
      addActivityToPlan({ key, title, themeId: theme.id });
      toast({ title: 'Added to your plan', body: title, action: { label: 'Open the Custom Builder', to: '/plan' } });
    }
  };

  const buildWithTheme = () => {
    addThemeToPlan(theme.id);
    navigate('/plan');
  };

  const toggleCombination = () => {
    const current = loadSelectedThemes();
    if (current.includes(theme.id)) {
      saveSelectedThemes(current.filter((x) => x !== theme.id));
      toast({ title: 'Removed from your combination', tone: 'info' });
    } else {
      saveSelectedThemes([...current, theme.id]);
      toast({
        title: `${theme.title} added to your combination`,
        body: `${current.length + 1} theme${current.length ? 's' : ''} selected`,
        action: { label: 'Back to the discovery hub', to: '/discover' },
      });
    }
  };

  return (
    <article>
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative h-[86svh] min-h-[560px] overflow-hidden bg-ink-900">
        <HeroImage key={theme.id} src={theme.image} alt={`${theme.title}, Mumbai`} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/40 to-ink-900/20" />
        <div className={`container-wide relative flex h-full flex-col justify-end pb-12 lg:pb-16 ${flip ? 'lg:items-end lg:text-right' : ''}`}>
          <FadeUp>
            <Link to="/discover" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-white/75 transition-colors hover:text-white">
              <ArrowLeft size={16} /> All 16 themes
            </Link>
          </FadeUp>
          <FadeUp delay={0.15}>
            <p className="eyebrow text-mango-300">
              Theme {String(index + 1).padStart(2, '0')} / 16 · {theme.kicker}
            </p>
          </FadeUp>
          <MaskedText
            key={theme.id}
            className="mt-4 max-w-4xl font-display text-display-xl font-semibold text-white"
            segments={[theme.title]}
            delay={0.25}
          />
          <FadeUp delay={0.6}>
            <p className={`mt-5 max-w-xl text-lg leading-relaxed text-white/80 ${flip ? 'lg:ml-auto' : ''}`}>{theme.teaser}</p>
          </FadeUp>
        </div>
      </section>

      {/* ── Meta strip ─────────────────────────────────────── */}
      <section className="border-b hairline bg-cream-50">
        <div className="container-wide grid grid-cols-1 divide-y hairline sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <Meta icon={<Clock size={16} />} label="Best time" value={theme.bestTime} />
          <Meta icon={<MapPin size={16} />} label="Neighbourhoods" value={theme.neighbourhoods.join(' · ')} />
          <Meta icon={<Footprints size={16} />} label="Good to know" value={theme.walkNote} />
        </div>
      </section>

      {/* ── Intro + local voice ────────────────────────────── */}
      <section className="bg-cream-50 py-20 lg:py-28">
        <div className="container-bx grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <Reveal>
            <p className="font-display text-[1.6rem] font-light leading-[1.45] text-ink-800 text-pretty sm:text-[1.9rem]">
              <span className="float-left mr-3 mt-1 font-display text-[4.5rem] font-semibold leading-[0.8] text-coral-500">
                {theme.intro.charAt(0)}
              </span>
              {theme.intro.slice(1)}
            </p>
          </Reveal>
          <Reveal delay={150} className="lg:pt-3">
            <figure className="border-l-2 border-coral-500 pl-6">
              <Quote size={22} className="text-coral-400" aria-hidden="true" />
              <blockquote className="mt-3 font-display text-xl italic leading-snug text-ink-800">{theme.localVoice}</blockquote>
              <figcaption className="mt-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink-500">A Bombay Original guide</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ── Gallery ────────────────────────────────────────── */}
      {theme.gallery.length > 0 && (
        <section className="bg-cream-50 pb-20 lg:pb-28" aria-label={`${theme.title} photographs`}>
          <div className={`container-wide grid gap-4 ${theme.gallery.length >= 2 ? 'md:grid-cols-[1.6fr_1fr]' : ''}`}>
            <Reveal className={flip ? 'md:order-2' : ''}>
              <ParallaxImage src={theme.gallery[0]} alt={`${theme.title} in Mumbai`} className="aspect-[4/3] rounded-lg md:aspect-auto md:h-full md:min-h-[440px]" />
            </Reveal>
            {theme.gallery.length >= 2 && (
              <div className="grid gap-4">
                {theme.gallery.slice(1, 3).map((src, i) => (
                  <Reveal key={src} delay={120 * (i + 1)}>
                    <ParallaxImage src={src} alt={`${theme.title} — scene ${i + 2}`} className="aspect-[16/10] rounded-lg" strength={6} />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Stops + activities + aside ─────────────────────── */}
      <section className="bg-cream-100 py-20 lg:py-28">
        <div className="container-bx grid gap-14 lg:grid-cols-[1.45fr_1fr] lg:gap-16">
          <div>
            <Reveal>
              <p className="section-index">I.</p>
              <h2 className="mt-1 font-display text-display-md font-semibold text-ink-900">Three places that define it</h2>
            </Reveal>
            <Stagger as="ol" className="mt-8 border-t hairline">
              {theme.stops.map((stop, i) => (
                <StaggerItem as="li" key={stop} className="group flex items-baseline gap-6 border-b hairline py-5">
                  <span className="font-display text-sm italic text-coral-600">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-display text-xl font-medium text-ink-900 transition-transform duration-500 ease-soft group-hover:translate-x-1.5 sm:text-2xl">
                    {stop}
                  </span>
                </StaggerItem>
              ))}
            </Stagger>

            <Reveal className="mt-20">
              <p className="section-index">II.</p>
              <h2 className="mt-1 font-display text-display-md font-semibold text-ink-900">Things to do</h2>
              <p className="mt-3 max-w-lg text-[15px] text-ink-600">
                Add any of these to your plan — they’ll be waiting in the Custom Builder, saved on this device.
              </p>
            </Reveal>
            <Stagger className="mt-8 grid gap-3 sm:grid-cols-2">
              {theme.activities.map((a) => {
                const added = planKeys.includes(`${theme.id}:${a.id}`);
                return (
                  <StaggerItem key={a.id}>
                    <div className={`flex h-full flex-col rounded-lg p-5 transition-colors duration-300 ${added ? 'bg-ink-900 text-cream-50' : 'bg-white ring-1 ring-ink-900/[0.06]'}`}>
                      <p className={`font-display text-lg font-semibold ${added ? 'text-white' : 'text-ink-900'}`}>{a.title}</p>
                      <p className={`mt-1 flex-1 text-[14px] leading-relaxed ${added ? 'text-cream-200/70' : 'text-ink-600'}`}>{a.description}</p>
                      <button
                        onClick={() => toggleActivity(a.id, a.title)}
                        aria-pressed={added}
                        className={`mt-4 inline-flex items-center gap-1.5 self-start rounded-full px-4 py-2 text-[13px] font-semibold transition-all active:scale-95 ${
                          added ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-cream-200 text-ink-900 hover:bg-coral-500 hover:text-white'
                        }`}
                      >
                        <motion.span key={String(added)} initial={{ scale: 0.5, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 0.3, ease: EASE }}>
                          {added ? <Check size={14} strokeWidth={3} /> : <Plus size={14} />}
                        </motion.span>
                        {added ? 'In your plan' : 'Add to my plan'}
                      </button>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <div className="overflow-hidden rounded-lg bg-ink-900 text-cream-50 shadow-lifted">
                <div className="p-7">
                  <p className="eyebrow text-mango-300">Make it yours</p>
                  <p className="mt-3 font-display text-2xl font-semibold leading-snug">
                    A private {theme.title.split(' & ')[0].toLowerCase()} day, designed around you.
                  </p>
                  <p className="mt-3 text-[14px] leading-relaxed text-cream-200/70">
                    From ₹4,400 per guest. Nothing is charged until you approve the plan.
                  </p>
                </div>
                <div className="space-y-3 border-t border-white/10 p-7">
                  <button onClick={() => setQuoteOpen(true)} className="btn-primary w-full">
                    Request personalised quote <ArrowRight size={16} />
                  </button>
                  <button onClick={buildWithTheme} className="btn-ghost-light w-full">
                    <Compass size={16} /> Build a custom day with it
                  </button>
                  <button
                    onClick={toggleCombination}
                    aria-pressed={inCombination}
                    className="flex w-full items-center justify-center gap-2 py-2 text-[13px] font-semibold text-cream-200/70 transition-colors hover:text-white"
                  >
                    {inCombination ? <Check size={14} /> : <Layers size={14} />}
                    {inCombination ? 'In your theme combination' : 'Add to a theme combination'}
                  </button>
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      {/* ── Walks ──────────────────────────────────────────── */}
      <section className="bg-cream-50 py-20 lg:py-28">
        <div className="container-bx">
          <Reveal>
            <p className="section-index">III.</p>
            <h2 className="mt-1 font-display text-display-md font-semibold text-ink-900">Curated walks in this world</h2>
          </Reveal>
          {walks.length > 0 ? (
            <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {walks.map((e, i) => (
                <ExperienceCard key={e.slug} exp={e} index={i} />
              ))}
            </div>
          ) : (
            <Reveal className="mt-8 max-w-2xl rounded-lg bg-white p-7 ring-1 ring-ink-900/[0.06]">
              <p className="text-[16px] leading-relaxed text-ink-700">
                This theme is designed privately for each guest rather than as a fixed walk. Request a quote and a designer
                will build the route around your dates and interests.
              </p>
              <button onClick={() => setQuoteOpen(true)} className="btn-dark mt-5">
                Request personalised quote <ArrowRight size={16} />
              </button>
            </Reveal>
          )}
        </div>
      </section>

      {/* ── Pairs well with ────────────────────────────────── */}
      {pairs.length > 0 && (
        <section className="bg-cream-100 py-20 lg:py-28">
          <div className="container-bx">
            <Reveal>
              <p className="section-index">IV.</p>
              <h2 className="mt-1 font-display text-display-md font-semibold text-ink-900">Pairs beautifully with</h2>
            </Reveal>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {pairs.map((p, i) => (
                <Reveal key={p.theme.id} delay={i * 100}>
                  <Link to={`/discover/${p.theme.id}`} className="group block">
                    <div className="relative aspect-[16/11] overflow-hidden rounded-lg bg-ink-800">
                      <img src={p.theme.image} alt="" loading="lazy" className="img-zoom" />
                      <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-900 transition-transform duration-500 group-hover:rotate-45">
                        <ArrowUpRight size={16} />
                      </span>
                    </div>
                    <p className="mt-4 font-display text-xl font-semibold text-ink-900 group-hover:text-coral-600">{p.theme.title}</p>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink-600">{p.reason}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Prev / next ────────────────────────────────────── */}
      <nav className="grid border-t hairline bg-cream-50 sm:grid-cols-2" aria-label="More themes">
        {[{ t: prev, dir: 'Previous' }, { t: next, dir: 'Next' }].map(({ t, dir }) => (
          <Link
            key={dir}
            to={`/discover/${t.id}`}
            className={`group flex items-center gap-5 px-6 py-8 transition-colors hover:bg-cream-100 sm:px-12 ${dir === 'Next' ? 'sm:flex-row-reverse sm:border-l sm:text-right hairline' : ''}`}
          >
            <span className="h-16 w-16 shrink-0 overflow-hidden rounded-md">
              <img src={t.image} alt="" loading="lazy" className="img-zoom" />
            </span>
            <span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-500">{dir} theme</span>
              <span className="mt-1 block font-display text-xl font-semibold text-ink-900 group-hover:text-coral-600">{t.title}</span>
            </span>
          </Link>
        ))}
      </nav>

      <QuoteDrawer open={quoteOpen} target={quoteTarget} onClose={() => setQuoteOpen(false)} />
    </article>
  );
}

function Meta({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 py-5 sm:px-6 sm:first:pl-0">
      <span className="mt-0.5 text-coral-500">{icon}</span>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">{label}</p>
        <p className="mt-1 text-[14px] leading-snug text-ink-800">{value}</p>
      </div>
    </div>
  );
}
