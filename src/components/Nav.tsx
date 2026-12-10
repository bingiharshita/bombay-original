import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useRouter } from '@/lib/router';
import { Menu, X, ArrowRight, Bookmark } from 'lucide-react';
import { useLocalData } from '@/lib/storage';
import { planItemCount } from '@/lib/planActions';
import { useFocusTrap } from '@/lib/useFocusTrap';
import { EASE } from '@/components/motion';

const links = [
  { to: '/discover', label: 'Discover' },
  { to: '/experiences', label: 'Experiences' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Nav() {
  const { path } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { activePlan } = useLocalData();
  // Same number the sticky plan bar shows: things added to the current plan.
  const planCount = planItemCount(activePlan);

  // Pages with a full-bleed photographic hero get a transparent bar at the top.
  const darkHero = path === '/' || (path.startsWith('/discover/') && path.length > '/discover/'.length) || path.startsWith('/experiences/');
  const transparent = darkHero && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [path]);

  useEffect(() => setOpen(false), [path]);
  useFocusTrap(menuRef, open, () => setOpen(false));

  const isActive = (to: string) => path === to || path.startsWith(to + '/');

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ease-soft ${
        transparent ? 'bg-transparent' : 'bg-cream-50/90 shadow-[0_1px_0_rgba(22,21,19,0.06)] backdrop-blur-md'
      }`}
    >
      <nav className="container-wide flex h-[72px] items-center justify-between gap-6" aria-label="Main navigation">
        <Link
          to="/"
          className={`font-display text-[1.35rem] font-semibold tracking-tight transition-colors duration-300 ${transparent ? 'text-white' : 'text-ink-900'}`}
          ariaLabel="Bombay Original — home"
        >
          Bombay<span className="italic font-light text-coral-500"> Original</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = isActive(l.to);
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`relative rounded-full px-4 py-2 text-[14px] font-medium transition-colors duration-300 ${
                  transparent ? (active ? 'text-white' : 'text-white/75 hover:text-white') : active ? 'text-ink-900' : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className={`absolute inset-x-4 -bottom-0.5 h-[2px] rounded-full ${transparent ? 'bg-white' : 'bg-coral-500'}`}
                    transition={{ duration: 0.45, ease: EASE }}
                  />
                )}
                {l.label}
              </Link>
            );
          })}
          <Link
            to="/plans"
            className={`relative ml-2 flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-medium transition-colors ${
              transparent ? 'text-white hover:bg-white/10' : isActive('/plans') ? 'bg-ink-900/5 text-ink-900' : 'text-ink-600 hover:bg-ink-900/5 hover:text-ink-900'
            }`}
            ariaLabel={`My Plans${planCount ? ` (${planCount} saved)` : ''}`}
          >
            <Bookmark size={15} />
            My Plans
            <AnimatePresence>
              {planCount > 0 && (
                <motion.span
                  key={planCount}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-coral-500 px-1.5 text-[11px] font-bold tabular-nums text-white"
                >
                  {planCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <Link to="/plan" className="btn-primary ml-2 !px-5 !py-2.5 text-sm">
            Plan an experience
            <ArrowRight size={15} strokeWidth={2.4} />
          </Link>
        </div>

        <button
          className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors md:hidden ${transparent ? 'text-white' : 'text-ink-900'}`}
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
          {!open && planCount > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-coral-500" aria-hidden="true" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            ref={menuRef}
            className="fixed inset-0 top-[72px] z-40 overflow-y-auto bg-cream-50 md:hidden"
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="flex min-h-full flex-col px-6 pb-10 pt-6">
              <ul className="space-y-1">
                {[{ to: '/', label: 'Home' }, ...links, { to: '/plans', label: 'My Plans' }].map((l, i) => (
                  <motion.li
                    key={l.to}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.08 + i * 0.05 }}
                  >
                    <Link
                      to={l.to}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between border-b hairline py-4 font-display text-3xl font-semibold transition-colors ${
                        (l.to === '/' ? path === '/' : isActive(l.to)) ? 'text-coral-500' : 'text-ink-900'
                      }`}
                    >
                      {l.label}
                      {l.to === '/plans' && planCount > 0 && (
                        <span className="rounded-full bg-coral-500 px-2.5 py-0.5 font-sans text-[13px] font-bold text-white">{planCount}</span>
                      )}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                className="mt-auto pt-10"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.4 }}
              >
                <Link to="/plan" onClick={() => setOpen(false)} className="btn-primary w-full">
                  Plan an experience
                  <ArrowRight size={16} strokeWidth={2.4} />
                </Link>
                <p className="mt-4 text-center text-sm text-ink-500">Replies within a working day, wherever you are.</p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
