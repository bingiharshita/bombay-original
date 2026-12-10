import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { EASE } from '@/components/motion';

type Tag = 'div' | 'section' | 'article' | 'li' | 'span' | 'h2' | 'p';

/**
 * Scroll-triggered entrance. Same API as the original component, now powered by Motion.
 * Reduced-motion users get the content immediately (handled by <MotionConfig reducedMotion="user">).
 */
export function Reveal({
  children,
  delay = 0,
  className = '',
  as = 'div',
  y = 28,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: Tag;
  y?: number;
}) {
  const Component = motion[as] as typeof motion.div;
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay: delay / 1000 }}
    >
      {children}
    </Component>
  );
}
