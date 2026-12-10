import { motion } from 'motion/react';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { Link } from '@/lib/router';
import { EASE } from '@/components/motion';
import type { Theme } from '@/data/themes';

/**
 * Photograph-led theme card with two independent actions:
 *  - the card surface toggles selection (for combining themes)
 *  - "Explore" opens the theme's own page
 * They are siblings, not nested, so both are reachable and announced correctly.
 */
export default function ThemeCard({
  theme,
  index,
  selected,
  order,
  onToggle,
  size = 'regular',
}: {
  theme: Theme;
  index: number;
  selected: boolean;
  order: number;
  onToggle: () => void;
  size?: 'regular' | 'tall';
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.8, ease: EASE, delay: (index % 4) * 0.06 }}
      className="group relative"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={selected}
        aria-label={`${selected ? 'Remove' : 'Add'} ${theme.title} ${selected ? 'from' : 'to'} your combination`}
        className={`relative block w-full overflow-hidden rounded-lg bg-ink-900 text-left transition-shadow duration-500 ${
          size === 'tall' ? 'aspect-[3/4]' : 'aspect-[4/5]'
        } ${selected ? 'shadow-lifted' : 'shadow-card hover:shadow-lifted'}`}
      >
        <motion.img
          src={theme.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          animate={{ scale: selected ? 1.04 : 1, opacity: selected ? 0.75 : 1 }}
          transition={{ duration: 0.8, ease: EASE }}
        />
        <span className="absolute inset-0 bg-gradient-to-t from-ink-900/95 via-ink-900/35 to-ink-900/5 transition-opacity duration-500 group-hover:opacity-90" />

        {/* Index number */}
        <span className="absolute left-5 top-5 font-display text-[13px] italic text-white/70">
          {String(index + 1).padStart(2, '0')}
        </span>

        {/* Selection state */}
        <motion.span
          className={`absolute right-4 top-4 flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-semibold backdrop-blur-sm ${
            selected ? 'bg-coral-500 text-white' : 'bg-white/15 text-white ring-1 ring-white/30'
          }`}
          layout
          transition={{ duration: 0.35, ease: EASE }}
        >
          {selected ? (
            <>
              <Check size={14} strokeWidth={3} />
              <span className="tabular-nums">{order}</span>
            </>
          ) : (
            <>
              <Plus size={14} strokeWidth={2.5} />
              <span className="hidden sm:inline">Select</span>
            </>
          )}
        </motion.span>

        {/* Selected frame */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-lg ring-[3px] ring-inset ring-coral-500"
          initial={false}
          animate={{ opacity: selected ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />

        <span className="absolute inset-x-0 bottom-0 block p-5 pb-16 sm:p-6 sm:pb-16">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-mango-300">{theme.kicker}</span>
          <span className="mt-2 block font-display text-[1.6rem] font-semibold leading-[1.05] text-white">{theme.title}</span>
          <span className="mt-2 line-clamp-2 block text-[14px] leading-snug text-white/70">{theme.teaser}</span>
        </span>
      </button>

      <Link
        to={`/discover/${theme.id}`}
        className="absolute bottom-5 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-ink-900 shadow-soft transition-all duration-300 hover:bg-white hover:pr-3 sm:left-6"
        ariaLabel={`Explore ${theme.title} in depth`}
      >
        Explore <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>
    </motion.div>
  );
}
