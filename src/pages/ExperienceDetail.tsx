import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getExperience, experiences } from '@/data/experiences';
import { themes } from '@/data/themes';
import { Link, useRouter } from '@/lib/router';
import { Reveal } from '@/components/Reveal';
import { ExperienceCard } from '@/components/shared';
import { FadeUp, MaskedText } from '@/components/motion';
import QuoteDrawer from '@/components/QuoteDrawer';
import type { QuoteTarget } from '@/components/QuoteDrawer';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Users,
  MapPin,
  Check,
  BadgeCheck,
  FileText,
  Plus,
} from 'lucide-react';
import { useLocalData } from '@/lib/storage';
import { experienceKey } from '@/lib/planActions';
import { toggleExperienceWithFeedback } from '@/components/planFeedback';

export default function ExperienceDetail({ slug }: { slug: string }) {
  const { navigate, query } = useRouter();
  const exp = getExperience(slug);
  const [heroIdx, setHeroIdx] = useState(0);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const { activePlan } = useLocalData();
  const inPlan = activePlan?.activities.some((a) => a.key === experienceKey(slug)) ?? false;

  useEffect(() => {
    setHeroIdx(0);
  }, [slug]);

  // Gentle auto-advance through the gallery (paused for reduced-motion users).
  useEffect(() => {
    if (!exp || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setHeroIdx((i) => (i + 1) % exp.gallery.length), 6500);
    return () => window.clearInterval(t);
  }, [exp]);

  // Deep link: /experiences/<slug>?quote=open resumes a saved quote draft.
  useEffect(() => {
    if (query.get('quote') === 'open') {
      setQuoteOpen(true);
      navigate(`/experiences/${slug}`, { replace: true });
    }
  }, [query, slug, navigate]);

  if (!exp) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-6 pt-[72px] text-center">
        <p className="font-display text-display-md font-semibold text-ink-900">
          That experience seems to have wandered off.
        </p>
        <Link to="/experiences" className="btn-primary">
          <ArrowLeft size={16} /> Back to all experiences
        </Link>
      </div>
    );
  }

  const related = experiences.filter((e) => e.slug !== exp.slug).slice(0, 3);
  const relatedThemes = themes.filter((t) => t.experienceSlugs.includes(exp.slug));
  const quoteTarget: QuoteTarget = {
    title: exp.title,
    duration: exp.duration,
    neighbourhood: exp.neighbourhood,
    image: exp.image,
    path: `/experiences/${exp.slug}`,
  };

  return (
    <div>
      {/* Hero gallery */}
      <section className="relative bg-ink-900">
        <div className="relative h-[72svh] min-h-[460px] overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.img
              key={exp.gallery[heroIdx]}
              src={exp.gallery[heroIdx]}
              alt={`${exp.title} — photo ${heroIdx + 1} of ${exp.gallery.length}`}
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ opacity: { duration: 1.1 }, scale: { duration: 6, ease: 'linear' } }}
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/25 to-ink-900/40" />

          <div className="container-bx absolute inset-x-0 bottom-0 pb-10">
            <Link
              to="/experiences"
              className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
            >
              <ArrowLeft size={16} /> All experiences
            </Link>
            <FadeUp delay={0.1}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-coral-500 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
                  {exp.category}
                </span>
                <span className="rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                  {exp.duration}
                </span>
              </div>
            </FadeUp>
            <MaskedText key={exp.slug} className="mt-4 max-w-3xl font-display text-display-xl font-semibold text-white" segments={[exp.title]} delay={0.2} />
          </div>

          <div className="absolute right-5 top-1/2 flex -translate-y-1/2 flex-col gap-2 lg:right-10">
            {exp.gallery.map((_, i) => (
              <button
                key={i}
                onClick={() => setHeroIdx(i)}
                aria-label={`Show photo ${i + 1} of ${exp.gallery.length}`}
                aria-current={i === heroIdx ? 'true' : undefined}
                className={`w-2 rounded-full transition-all duration-500 ${
                  i === heroIdx ? 'h-7 bg-coral-500' : 'h-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Story + booking panel */}
      <section className="bg-cream-50 py-16 lg:py-24">
        <div className="container-bx grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <div>
            <Reveal>
              <p className="font-display text-display-md font-light italic leading-snug text-ink-800 text-balance">
                {exp.tagline}
              </p>
            </Reveal>
            <Reveal delay={120}>
              <p className="mt-8 text-[17px] leading-[1.8] text-ink-600">{exp.story}</p>
            </Reveal>

            <Reveal delay={100} className="mt-14">
              <h2 className="font-display text-3xl font-semibold text-ink-900">What you will take home</h2>
              <ul className="mt-7 grid gap-4 sm:grid-cols-2">
                {exp.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-soft">
                    <Check size={18} className="mt-0.5 shrink-0 text-peacock-500" strokeWidth={2.6} />
                    <span className="leading-snug text-ink-700">{h}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={100} className="mt-14">
              <h2 className="font-display text-3xl font-semibold text-ink-900">How the day unfolds</h2>
              <ol className="mt-8 space-y-0 border-l-2 border-coral-200">
                {exp.itinerary.map((stop) => (
                  <li key={stop.title} className="group relative pb-10 pl-8 last:pb-0">
                    <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full border-[3px] border-coral-500 bg-cream-50 transition-colors duration-300 group-hover:bg-coral-500" />
                    <p className="font-display text-lg font-bold text-coral-600">{stop.time}</p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-ink-900">{stop.title}</h3>
                    <p className="mt-2 max-w-xl leading-relaxed text-ink-600">{stop.description}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>

          {/* Booking sidebar */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <div className="overflow-hidden rounded-xl bg-white shadow-card">
                <div className="bg-ink-900 p-7 text-white">
                  <p className="eyebrow text-mango-300">Make it yours</p>
                  <p className="mt-2 font-display text-2xl font-semibold leading-snug">Every day is shaped around who’s coming.</p>
                  <p className="mt-2 text-sm text-white/60">Ask for a personalised quote — we’ll come back with dates and details.</p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => toggleExperienceWithFeedback(exp.slug, exp.title)}
                    aria-pressed={inPlan}
                    className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-[15px] font-semibold transition-colors duration-300 ${
                      inPlan ? 'bg-coral-500 text-white' : 'bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20'
                    }`}
                  >
                    {inPlan ? <Check size={16} strokeWidth={3} /> : <Plus size={16} strokeWidth={2.5} />}
                    {inPlan ? 'In your plan' : 'Add to My Plan'}
                  </motion.button>
                </div>
                <div className="space-y-4 p-7">
                  {[
                    { icon: Clock, label: exp.duration },
                    { icon: Users, label: exp.groupSize },
                    { icon: MapPin, label: exp.neighbourhood },
                  ].map(({ icon: Icon, label }) => (
                    <p key={label} className="flex items-center gap-3 text-[15px] text-ink-700">
                      <Icon size={18} className="shrink-0 text-coral-500" />
                      {label}
                    </p>
                  ))}
                  <button
                    onClick={() => setQuoteOpen(true)}
                    className="btn-secondary mt-2 w-full"
                  >
                    <FileText size={16} /> Request a quote
                  </button>
                  <button onClick={() => navigate(`/plan?experience=${exp.slug}`)} className="btn-primary w-full">
                    Plan this day with us
                    <ArrowRight size={16} strokeWidth={2.4} />
                  </button>
                  <p className="flex items-start gap-2 text-[13px] leading-relaxed text-ink-500">
                    <BadgeCheck size={15} className="mt-0.5 shrink-0 text-peacock-500" />
                    Asking commits you to nothing. The Concierge confirms dates and details with you first.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={140}>
              <div className="mt-6 rounded-xl border border-ink-900/10 bg-cream-100 p-7">
                <h3 className="font-display text-xl font-semibold text-ink-900">Good to know</h3>
                <ul className="mt-4 space-y-3">
                  {exp.goodToKnow.map((g) => (
                    <li key={g} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-ink-600">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-coral-500" />
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      {relatedThemes.length > 0 && (
        <section className="border-t hairline bg-cream-50 py-12">
          <div className="container-bx flex flex-wrap items-center gap-3">
            <span className="mr-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink-500">Explore the themes</span>
            {relatedThemes.map((t) => (
              <Link key={t.id} to={`/discover/${t.id}`} className="chip">
                <img src={t.image} alt="" className="-ml-2 h-6 w-6 rounded-full object-cover" /> {t.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Related */}
      <section className="bg-cream-100 py-20 lg:py-28">
        <div className="container-bx">
          <Reveal>
            <h2 className="font-display text-display-md font-semibold text-ink-900">You might also love</h2>
          </Reveal>
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((e, i) => (
              <ExperienceCard key={e.slug} exp={e} index={i} />
            ))}
          </div>
        </div>
      </section>

      <QuoteDrawer
        open={quoteOpen}
        target={quoteTarget}
        onClose={() => setQuoteOpen(false)}
      />
    </div>
  );
}
