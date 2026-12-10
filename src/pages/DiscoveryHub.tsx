import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Lightbulb, Mic, Plus } from 'lucide-react';
import { themes, suggestPairings } from '@/data/themes';
import { Link } from '@/lib/router';
import { useLocalData } from '@/lib/storage';
import ThemeCard from '@/components/ThemeCard';
import { toggleThemeWithFeedback } from '@/components/planFeedback';
import { EASE, FadeUp, MaskedText } from '@/components/motion';
import { Reveal } from '@/components/Reveal';

export default function DiscoveryHub() {
  const { activePlan } = useLocalData();
  const planThemes = activePlan?.themes;
  const inPlan = useMemo(() => planThemes ?? [], [planThemes]);
  const suggestions = useMemo(() => suggestPairings(inPlan).slice(0, 3), [inPlan]);

  return (
    <div className="pt-[72px]">
      {/* ── Intro ──────────────────────────────────────────── */}
      <section className="bg-cream-100">
        <div className="container-wide grid gap-10 pb-14 pt-14 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:pb-20 lg:pt-24">
          <div>
            <FadeUp>
              <p className="eyebrow text-coral-600">Discover Mumbai · 16 themes</p>
            </FadeUp>
            <MaskedText
              className="mt-5 font-display text-display-xl font-semibold text-ink-900"
              segments={['Sixteen doors into ', { text: 'one city.', className: 'font-light italic text-coral-500' }]}
              delay={0.1}
            />
          </div>
          <FadeUp delay={0.45}>
            <p className="lede max-w-md">
              Tap a photo to see what’s behind it. Hit <strong className="font-semibold text-ink-900">Add to My Plan</strong> on
              whatever makes you curious — pick one or pick six, we’ll turn it into a single day.
            </p>
          </FadeUp>
        </div>
      </section>

      {/* ── Grid ───────────────────────────────────────────── */}
      <section className="bg-cream-50 pb-24 pt-10 lg:pt-14" aria-label="All 16 themes">
        <div className="container-wide">
          {/* Pairing ideas, based on what's already in the plan */}
          <AnimatePresence initial={false}>
            {suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="overflow-hidden"
              >
                <div className="mb-8 flex flex-wrap items-center gap-2 rounded-lg bg-mango-100/70 p-4" role="region" aria-label="Pairs well with your plan">
                  <span className="mr-1 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink-700">
                    <Lightbulb size={13} className="text-mango-500" /> Pairs well with your picks
                  </span>
                  {suggestions.map((s) => (
                    <button
                      key={s.theme.id}
                      type="button"
                      onClick={() => toggleThemeWithFeedback(s.theme.id, s.theme.title)}
                      title={s.reason}
                      className="chip !py-1.5 !text-[13px]"
                    >
                      <Plus size={12} /> {s.theme.title}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {themes.map((t, i) => (
              <ThemeCard
                key={t.id}
                theme={t}
                index={i}
                inPlan={inPlan.includes(t.id)}
                onToggle={() => toggleThemeWithFeedback(t.id, t.title)}
              />
            ))}
          </div>

          <Reveal className="mt-20 grid gap-8 border-t hairline pt-12 md:grid-cols-[1fr_1.2fr] md:items-center">
            <h2 className="font-display text-display-md font-semibold text-ink-900 text-balance">Can’t decide?</h2>
            <div>
              <p className="lede">Tell us what you’d love in your own words — say it or type it — and we’ll pick the themes for you.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/plan?voice=1" className="btn-dark">
                  <Mic size={16} /> Tell us what you’d love
                </Link>
                <Link to="/plan" className="btn-secondary">
                  Open the planner <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
