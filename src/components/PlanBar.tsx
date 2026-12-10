import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { Link, useRouter } from '@/lib/router';
import { useLocalData } from '@/lib/storage';
import { planItemCount } from '@/lib/planActions';
import { getTheme } from '@/data/themes';
import { EASE } from '@/components/motion';

/** Pages where the plan is already the main content, so the bar would only repeat it. */
const HIDDEN_ON = ['/plan', '/plans'];

/**
 * A small sticky reminder of the visitor's plan. Appears once something is added
 * anywhere on the site and links straight to My Plans. Reads the same saved plan
 * every "Add to My Plan" button writes to.
 */
export default function PlanBar() {
  const { path } = useRouter();
  const { activePlan } = useLocalData();
  const count = planItemCount(activePlan);
  const visible = count > 0 && !HIDDEN_ON.includes(path);

  // A brief "added" flourish whenever the count goes up.
  const prev = useRef(count);
  const [bump, setBump] = useState(0);
  useEffect(() => {
    if (count > prev.current) setBump((b) => b + 1);
    prev.current = count;
  }, [count]);
  const [flash, setFlash] = useState(false);
  const controls = useAnimationControls();
  useEffect(() => {
    if (!bump) return;
    void controls.start({ scale: [1, 1.035, 1], transition: { duration: 0.45, ease: EASE } });
    setFlash(true);
    const t = window.setTimeout(() => setFlash(false), 1400);
    return () => window.clearTimeout(t);
  }, [bump, controls]);

  // Let other fixed UI (toasts) and the page end make room for the bar.
  useEffect(() => {
    document.documentElement.style.setProperty('--plan-bar-space', visible ? '84px' : '0px');
    return () => {
      document.documentElement.style.setProperty('--plan-bar-space', '0px');
    };
  }, [visible]);

  const thumbs = (activePlan?.themes ?? []).map((id) => getTheme(id)).filter((t): t is NonNullable<typeof t> => !!t).slice(-3);

  return (
    <>
      {/* Spacer so the bar never covers the end of the page */}
      {visible && <div className="h-[84px]" aria-hidden="true" />}

      <AnimatePresence>
        {visible && (
          <motion.div
            key="plan-bar"
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-[45] flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom)+12px)] sm:px-6"
          >
            <motion.div
              role="region"
              aria-label="Your Mumbai plan"
              animate={controls}
              className="pointer-events-auto flex w-full max-w-xl items-center gap-3 rounded-full bg-ink-900/95 py-2 pl-2 pr-2 text-cream-50 shadow-lifted ring-1 ring-white/10 backdrop-blur-md"
            >
              <span className="flex shrink-0 -space-x-3 pl-1" aria-hidden="true">
                <AnimatePresence initial={false}>
                  {thumbs.map((t) => (
                    <motion.img
                      key={t.id}
                      src={t.image}
                      alt=""
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="h-10 w-10 rounded-full object-cover ring-2 ring-ink-900"
                    />
                  ))}
                </AnimatePresence>
              </span>
              <span className="min-w-0 flex-1 pl-1">
                <span className="block truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-mango-300">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={flash ? 'added' : 'title'}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                      className="inline-flex items-center gap-1"
                    >
                      {flash ? <><Check size={12} strokeWidth={3} /> Added</> : 'Your Mumbai plan'}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="block truncate text-[14px] font-medium" aria-live="polite">
                  <span className="tabular-nums">{count}</span> {count === 1 ? 'thing' : 'things'} added
                </span>
              </span>
              <Link to="/plans" className="btn-primary shrink-0 !px-5 !py-2.5 text-[14px]">
                Review plan <ArrowRight size={15} />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
