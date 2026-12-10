import { motion, useReducedMotion } from 'motion/react';
import { Camera } from 'lucide-react';
import { guide } from '@/data/guide';
import { ParallaxImage } from '@/components/motion';

/**
 * The guide's portrait. Until a real photo is supplied in `src/data/guide.ts`, shows a
 * clearly-labelled placeholder — never a stock photo passed off as the guide.
 */
export default function GuidePortrait({ className = '', tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  if (guide.portrait) {
    return <ParallaxImage src={guide.portrait} alt={guide.portraitAlt} className={`rounded-lg ${className}`} strength={8} />;
  }
  const dark = tone === 'dark';
  return (
    <div
      data-placeholder="guide-portrait"
      role="img"
      aria-label={`Portrait of ${guide.name ?? 'your guide'} — photo coming soon`}
      className={`relative flex flex-col items-center justify-center overflow-hidden rounded-lg ${
        dark ? 'bg-gradient-to-br from-ink-800 via-ink-900 to-ink-800' : 'bg-gradient-to-br from-cream-200 via-cream-100 to-cream-200'
      } ${className}`}
    >
      {/* Soft, warm light — like late sun through a window */}
      <span aria-hidden="true" className="absolute -left-1/4 -top-1/4 h-3/4 w-3/4 rounded-full bg-coral-500/25 blur-[90px]" />
      <span aria-hidden="true" className="absolute -bottom-1/4 -right-1/4 h-2/3 w-2/3 rounded-full bg-mango-300/20 blur-[90px]" />
      <span aria-hidden="true" className={`absolute inset-4 rounded-md border ${dark ? 'border-white/10' : 'border-ink-900/10'}`} />
      <span aria-hidden="true" className={`relative flex h-16 w-16 items-center justify-center rounded-full border ${dark ? 'border-white/20 text-white/60' : 'border-ink-900/15 text-ink-500'}`}>
        <Camera size={22} strokeWidth={1.5} />
      </span>
      <span aria-hidden="true" className={`relative mt-5 font-display text-2xl font-medium ${dark ? 'text-white/80' : 'text-ink-700'}`}>{guide.name ?? 'Your guide'}</span>
      <span aria-hidden="true" className={`relative mt-1 text-[12px] font-semibold uppercase tracking-[0.2em] ${dark ? 'text-white/40' : 'text-ink-500'}`}>
        Portrait coming soon
      </span>
    </div>
  );
}

/** A slowly turning ring of text — the brand promise, set like a wax seal on the portrait. */
export function PromiseSeal({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion();
  const text = 'One city · One local · Your Mumbai story · ';
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className={className}
      animate={reduce ? undefined : { rotate: 360 }}
      transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
    >
      <defs>
        <path id="seal-circle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
      </defs>
      <circle cx="60" cy="60" r="59" className="fill-coral-500" />
      <text className="fill-white font-sans text-[8px] font-semibold uppercase" style={{ letterSpacing: '0.2em' }}>
        <textPath href="#seal-circle">{text}</textPath>
      </text>
      <circle cx="60" cy="60" r="4" className="fill-white" />
    </motion.svg>
  );
}
