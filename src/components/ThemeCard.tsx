import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, Clock3, Plus } from 'lucide-react';
import { Link } from '@/lib/router';
import { EASE } from '@/components/motion';
import type { Theme } from '@/data/themes';

/**
 * Photograph-led theme card with two independent actions:
 *  - the photograph opens the theme ("Explore")
 *  - the button adds it to the visitor's plan, right here
 * They are siblings, not nested, so both are reachable and announced correctly.
 */
export default function ThemeCard({
  theme,
  index,
  inPlan,
  onToggle,
  aspect = 'aspect-[4/5]',
  className = '',
  featured = false,
  showBestTime = false,
}: {
  theme: Theme;
  index: number;
  inPlan: boolean;
  onToggle: () => void;
  aspect?: string;
  className?: string;
  /** Larger type for a lead card in an editorial grid. */
  featured?: boolean;
  /** Show the theme's best time of day instead of its number. */
  showBestTime?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.8, ease: EASE, delay: (index % 4) * 0.06 }}
      className={`group relative ${className}`}
    >
      <Link
        to={`/discover/${theme.id}`}
        ariaLabel={`Explore ${theme.title}`}
        className={`relative block h-full w-full overflow-hidden rounded-lg bg-ink-900 ${aspect} shadow-card transition-shadow duration-500 hover:shadow-lifted`}
      >
        <img
          src={theme.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-cinema group-hover:scale-[1.06]"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-ink-900/95 via-ink-900/30 to-transparent" />
        {!showBestTime && (
          <span className="absolute left-5 top-5 font-display text-[13px] italic text-white/70">{String(index + 1).padStart(2, '0')}</span>
        )}

        <span className={`absolute inset-x-0 bottom-0 block ${featured ? 'p-6 sm:p-9' : 'p-5 sm:p-6'}`}>
          {showBestTime && (
            <span className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
              <Clock3 size={12} className="text-mango-300" aria-hidden="true" /> Best: {theme.bestTime}
            </span>
          )}
          <span className={`block font-display font-semibold leading-[1.05] text-white ${featured ? 'text-[2rem] sm:text-[2.75rem]' : 'text-[1.55rem]'}`}>{theme.title}</span>
          <span className={`mt-2 line-clamp-2 block leading-snug text-white/75 ${featured ? 'max-w-md text-[15px] sm:text-[16px]' : 'text-[14px]'}`}>{theme.teaser}</span>
          <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-mango-300">
            Explore
            <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </span>

        {/* Frame when it's in the plan */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-lg ring-[3px] ring-inset ring-coral-500"
          initial={false}
          animate={{ opacity: inPlan ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />
      </Link>

      <motion.button
        type="button"
        onClick={onToggle}
        aria-pressed={inPlan}
        aria-label={inPlan ? `${theme.title} is in your plan — remove it` : `Add ${theme.title} to my plan`}
        whileTap={{ scale: 0.92 }}
        className={`absolute right-3.5 top-3.5 flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold shadow-soft backdrop-blur-md transition-colors duration-300 ${
          inPlan ? 'bg-coral-500 text-white' : 'bg-white/90 text-ink-900 hover:bg-white'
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
            {inPlan ? <Check size={15} strokeWidth={3} /> : <Plus size={15} strokeWidth={2.5} />}
          </motion.span>
        </AnimatePresence>
        {inPlan ? 'In your plan' : 'Add to My Plan'}
      </motion.button>
    </motion.div>
  );
}
