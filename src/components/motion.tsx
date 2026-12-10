/**
 * Shared motion primitives. Everything animates transform/opacity only, and all of it
 * respects the visitor's reduced-motion setting via <MotionConfig reducedMotion="user">
 * (set in App) plus explicit checks where a value is scroll-linked.
 */
import { useRef } from 'react';
import type { ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import type { Variants } from 'motion/react';

export const EASE = [0.22, 1, 0.36, 1] as const;
export const EASE_CINEMA = [0.76, 0, 0.24, 1] as const;

/* ── Text: line-masked word reveal ─────────────────────────────────── */

export interface Segment {
  text: string;
  className?: string;
}

/**
 * Reveals a heading word by word from behind a mask. Screen readers get the plain
 * sentence once (aria-label); the animated words are hidden from them.
 */
export function MaskedText({
  segments,
  className = '',
  delay = 0,
  stagger = 0.06,
  as = 'h1',
  inView = false,
}: {
  segments: (Segment | string)[];
  className?: string;
  delay?: number;
  stagger?: number;
  as?: 'h1' | 'h2' | 'p';
  inView?: boolean;
}) {
  const reduce = useReducedMotion();
  const segs = segments.map((s) => (typeof s === 'string' ? { text: s } : s));
  const label = segs.map((s) => s.text).join('');
  const Tag = motion[as] as typeof motion.h1;

  let i = 0;
  const words = segs.flatMap((seg, si) =>
    seg.text.split(/(\s+)/).map((w, wi) => {
      if (/^\s+$/.test(w) || w === '') return <span key={`${si}-${wi}`}>{w}</span>;
      const idx = i++;
      return (
        <span key={`${si}-${wi}`} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
          <motion.span
            className={`inline-block will-change-transform ${seg.className ?? ''}`}
            variants={{
              hidden: { y: reduce ? 0 : '105%', opacity: reduce ? 0 : 1 },
              show: { y: '0%', opacity: 1, transition: { duration: 1, ease: EASE, delay: delay + idx * stagger } },
            }}
          >
            {w}
          </motion.span>
        </span>
      );
    })
  );

  const trigger = inView
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '0px 0px -80px 0px' } }
    : { initial: 'hidden', animate: 'show' };

  return (
    <Tag className={className} aria-label={label} {...trigger}>
      <span aria-hidden="true">{words}</span>
    </Tag>
  );
}

/* ── Fade up on mount (for heroes) ─────────────────────────────────── */

export function FadeUp({
  children,
  delay = 0,
  className = '',
  y = 24,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ── Staggered groups ──────────────────────────────────────────────── */

export const staggerParent = (stagger = 0.07, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
});

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

export function Stagger({
  children,
  className = '',
  stagger = 0.07,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  as?: 'div' | 'ul' | 'ol';
}) {
  const Tag = motion[as] as typeof motion.div;
  return (
    <Tag
      className={className}
      variants={staggerParent(stagger)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
    >
      {children}
    </Tag>
  );
}

export function StaggerItem({
  children,
  className = '',
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'li' | 'article';
}) {
  const Tag = motion[as] as typeof motion.div;
  return (
    <Tag className={className} variants={staggerChild}>
      {children}
    </Tag>
  );
}

/* ── Parallax image ────────────────────────────────────────────────── */

/**
 * An image that drifts slightly slower than the page. The image is oversized by the
 * travel distance so edges never show. Static for reduced-motion users.
 */
export function ParallaxImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  strength = 10,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  strength?: number;
  priority?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`]);
  return (
    <div ref={ref} className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        style={reduce ? undefined : { y, scale: 1 + (strength * 2) / 100 }}
        className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}

/* ── Cinematic hero image: slow settle on load ─────────────────────── */

export function HeroImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <motion.img
      src={src}
      alt={alt}
      decoding="async"
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
      initial={{ scale: 1.14, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ scale: { duration: 2.4, ease: EASE }, opacity: { duration: 1.2, ease: 'easeOut' } }}
    />
  );
}
