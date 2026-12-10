import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { Link } from '@/lib/router';
import { EASE } from '@/components/motion';

export interface ToastInput {
  title: string;
  body?: string;
  tone?: 'success' | 'info';
  action?: { label: string; to: string };
}

interface ToastItem extends ToastInput {
  id: number;
}

const EVENT = 'bo-toast';
let counter = 0;

/** Show a short, non-blocking confirmation. Safe to call from anywhere. */
export function toast(t: ToastInput) {
  window.dispatchEvent(new CustomEvent<ToastItem>(EVENT, { detail: { ...t, id: ++counter } }));
}

export default function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const item = (e as CustomEvent<ToastItem>).detail;
      setItems((list) => [...list.slice(-2), item]);
      window.setTimeout(() => setItems((list) => list.filter((x) => x.id !== item.id)), 5200);
    };
    window.addEventListener(EVENT, onToast);
    return () => window.removeEventListener(EVENT, onToast);
  }, []);

  const dismiss = (id: number) => setItems((list) => list.filter((x) => x.id !== id));

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] flex flex-col items-center gap-2 px-4 pb-safe transition-[margin] duration-500 sm:items-end sm:px-6"
      style={{ marginBottom: 'var(--plan-bar-space, 0px)' }}
      aria-live="polite"
      role="status"
    >
      <AnimatePresence initial={false}>
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96, transition: { duration: 0.2 } }}
            transition={{ duration: 0.5, ease: EASE }}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg bg-ink-900 p-4 text-cream-50 shadow-lifted"
          >
            {t.tone === 'info' ? (
              <Info size={18} className="mt-0.5 shrink-0 text-mango-300" />
            ) : (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-peacock-300" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold">{t.title}</p>
              {t.body && <p className="mt-0.5 text-[13px] leading-snug text-cream-200/70">{t.body}</p>}
              {t.action && (
                <Link
                  to={t.action.to}
                  onClick={() => dismiss(t.id)}
                  className="mt-2 inline-block text-[13px] font-semibold text-mango-300 underline-offset-4 hover:underline"
                >
                  {t.action.label}
                </Link>
              )}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              className="-m-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-cream-200/60 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
