import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Lightbulb, Plus, Wand2, X } from 'lucide-react';
import { themes, getTheme, suggestPairings } from '@/data/themes';
import { useRouter } from '@/lib/router';
import { loadSelectedThemes, saveSelectedThemes } from '@/lib/storage';
import ThemeCard from '@/components/ThemeCard';
import { EASE, FadeUp, MaskedText } from '@/components/motion';
import { Reveal } from '@/components/Reveal';

export default function DiscoveryHub() {
  const { navigate } = useRouter();
  const [selected, setSelected] = useState<string[]>(() => loadSelectedThemes());

  // Persist the selection as it changes, so it survives navigation and reloads.
  useEffect(() => {
    saveSelectedThemes(selected);
  }, [selected]);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const add = (id: string) => setSelected((s) => (s.includes(id) ? s : [...s, id]));

  const suggestions = useMemo(() => suggestPairings(selected).slice(0, 3), [selected]);

  const combine = () => {
    if (selected.length < 2) return;
    navigate(`/plan?themes=${selected.join(',')}`);
  };

  return (
    <div className="pt-[72px]">
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-cream-100">
        <div className="container-wide grid gap-12 pb-16 pt-14 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:pb-24 lg:pt-24">
          <div>
            <FadeUp>
              <p className="eyebrow text-coral-600">The discovery hub · 16 themes</p>
            </FadeUp>
            <MaskedText
              className="mt-5 font-display text-display-xl font-semibold text-ink-900"
              segments={['Sixteen doors into one ', { text: 'extraordinary', className: 'font-light italic text-coral-500' }, ' city.']}
              delay={0.1}
            />
          </div>
          <FadeUp delay={0.5}>
            <p className="lede max-w-md">
              Every theme is a photographed gateway into a slice of Mumbai. Take one road deep, or weave several
              into a single day designed only for you.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-6 border-t hairline pt-6">
              <div>
                <dt className="section-index">01</dt>
                <dd className="mt-1 font-display text-lg font-semibold text-ink-900">Explore deeply</dd>
                <dd className="mt-1 text-[14px] leading-snug text-ink-500">Open any theme for its stories, stops and walks.</dd>
              </div>
              <div>
                <dt className="section-index">02</dt>
                <dd className="mt-1 font-display text-lg font-semibold text-ink-900">Combine</dd>
                <dd className="mt-1 text-[14px] leading-snug text-ink-500">Select two or more, and we’ll weave them together.</dd>
              </div>
            </dl>
          </FadeUp>
        </div>
      </section>

      {/* ── Grid ───────────────────────────────────────────── */}
      <section className="bg-cream-50 pb-24 pt-12 lg:pt-16" aria-labelledby="themes-heading">
        <div className="container-wide">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 id="themes-heading" className="font-display text-2xl font-semibold text-ink-900">
              Choose what draws you in
            </h2>
            <p className="text-[14px] text-ink-500" aria-live="polite">
              {selected.length === 0
                ? 'Tap a photograph to select it · “Explore” to go deeper'
                : `${selected.length} selected`}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {themes.map((t, i) => (
              <ThemeCard
                key={t.id}
                theme={t}
                index={i}
                selected={selected.includes(t.id)}
                order={selected.indexOf(t.id) + 1}
                onToggle={() => toggle(t.id)}
              />
            ))}
          </div>

          <Reveal className="mt-20 grid gap-8 border-t hairline pt-12 md:grid-cols-[1fr_1.2fr]">
            <h2 className="font-display text-display-md font-semibold text-ink-900 text-balance">
              Not sure where to start?
            </h2>
            <div>
              <p className="lede">
                Describe your ideal day in your own words — by voice or by typing — and we’ll suggest themes for you.
              </p>
              <button onClick={() => navigate('/plan?voice=1')} className="btn-dark mt-6">
                Tell us what you’d love to experience <ArrowRight size={16} />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Space so the tray never covers content */}
      <AnimatePresence>{selected.length > 0 && <div className="h-44 sm:h-36" aria-hidden="true" />}</AnimatePresence>

      {/* ── Combine tray ───────────────────────────────────── */}
      <AnimatePresence>
        {selected.length > 0 && (
          <motion.div
            className="fixed inset-x-0 bottom-0 z-40 px-3 pb-safe sm:px-6"
            initial={{ y: '120%' }}
            animate={{ y: 0 }}
            exit={{ y: '120%' }}
            transition={{ duration: 0.6, ease: EASE }}
            role="region"
            aria-label="Your theme combination"
          >
            <div className="mx-auto max-w-4xl overflow-hidden rounded-xl bg-ink-900 text-cream-50 shadow-lifted">
              {/* Pairing suggestions */}
              <AnimatePresence initial={false}>
                {suggestions.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="border-b border-white/10"
                  >
                    <div className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
                      <span className="mr-1 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-mango-300">
                        <Lightbulb size={13} /> Pairs well
                      </span>
                      {suggestions.map((s) => (
                        <button
                          key={s.theme.id}
                          onClick={() => add(s.theme.id)}
                          title={s.reason}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-[13px] font-medium text-cream-100 transition-colors hover:border-coral-400 hover:bg-coral-500 hover:text-white"
                        >
                          <Plus size={12} /> {s.theme.title}
                        </button>
                      ))}
                      <p className="hidden w-full text-[12px] italic text-cream-200/55 sm:block">
                        {suggestions[0].reason}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:px-6">
                <ul className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto no-scrollbar" aria-label="Selected themes">
                  <AnimatePresence initial={false}>
                    {selected.map((id) => {
                      const t = getTheme(id);
                      if (!t) return null;
                      return (
                        <motion.li
                          key={id}
                          layout
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                          transition={{ duration: 0.3, ease: EASE }}
                          className="flex shrink-0 items-center gap-2 rounded-full bg-white/10 py-1 pl-1 pr-1.5"
                        >
                          <img src={t.image} alt="" className="h-7 w-7 rounded-full object-cover" />
                          <span className="max-w-[9rem] truncate text-[13px] font-medium">{t.title}</span>
                          <button
                            onClick={() => toggle(id)}
                            className="flex h-6 w-6 items-center justify-center rounded-full text-cream-200/60 hover:bg-white/15 hover:text-white"
                            aria-label={`Remove ${t.title}`}
                          >
                            <X size={12} />
                          </button>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
                <div className="flex shrink-0 items-center gap-3">
                  <button onClick={() => setSelected([])} className="text-[13px] font-semibold text-cream-200/60 hover:text-white">
                    Clear
                  </button>
                  <button
                    onClick={combine}
                    disabled={selected.length < 2}
                    className="btn-primary flex-1 !px-6 !py-3 text-sm sm:flex-none"
                    aria-describedby="combine-hint"
                  >
                    <Wand2 size={15} /> Combine my interests
                  </button>
                </div>
              </div>
              <p id="combine-hint" className="px-4 pb-3 text-[12px] text-cream-200/55 sm:px-6">
                {selected.length < 2
                  ? 'Select at least one more theme to combine them into one experience.'
                  : `${selected.length} themes will be added to your Custom Builder.`}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
