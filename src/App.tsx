import { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { RouterProvider, useRouter } from '@/lib/router';
import { migrateLegacy } from '@/lib/storage';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';
import PlanBar from '@/components/PlanBar';
import { EASE } from '@/components/motion';
import Home from '@/pages/Home';
import Experiences from '@/pages/Experiences';
import ExperienceDetail from '@/pages/ExperienceDetail';
import DiscoveryHub from '@/pages/DiscoveryHub';
import ThemeDetail from '@/pages/ThemeDetail';
import Plan from '@/pages/Plan';
import MyPlans from '@/pages/MyPlans';
import About from '@/pages/About';
import Contact from '@/pages/Contact';

const TITLES: Record<string, string> = {
  '/': 'Bombay Original — Private Mumbai experiences with a local guide',
  '/experiences': 'Ready-made days — Bombay Original',
  '/discover': 'Discover Mumbai: 16 themes — Bombay Original',
  '/plan': 'Plan an experience — Bombay Original',
  '/plans': 'My Plans — Bombay Original',
  '/about': 'About — Bombay Original',
  '/contact': 'Contact — Bombay Original',
};

function Route({ path }: { path: string }) {
  if (path === '/' || path === '') return <Home />;
  if (path === '/experiences') return <Experiences />;
  if (path.startsWith('/experiences/')) return <ExperienceDetail slug={path.replace('/experiences/', '')} />;
  if (path === '/discover') return <DiscoveryHub />;
  if (path.startsWith('/discover/')) return <ThemeDetail id={path.replace('/discover/', '')} />;
  if (path === '/plan') return <Plan />;
  if (path === '/plans') return <MyPlans />;
  if (path === '/about') return <About />;
  if (path === '/contact') return <Contact />;

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-6 pt-[72px] text-center">
      <p className="font-display text-6xl font-bold text-coral-500">404</p>
      <p className="font-display text-2xl font-semibold text-ink-900">This lane does not exist in our city.</p>
      <a href="#/" className="btn-primary">
        Back to the homepage
      </a>
    </div>
  );
}

function Routes() {
  const { path } = useRouter();

  useEffect(() => {
    const base = '/' + (path.split('/')[1] ?? '');
    document.title = TITLES[path] ?? TITLES[base] ?? TITLES['/'];
  }, [path]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={path}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } }}
        exit={{ opacity: 0, transition: { duration: 0.18 } }}
      >
        <Route path={path} />
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  useEffect(() => {
    migrateLegacy();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
          Skip to content
        </a>
        <div className="flex min-h-screen flex-col">
          <Nav />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            <Routes />
          </main>
          <Footer />
          <PlanBar />
        </div>
        <Toaster />
      </RouterProvider>
    </MotionConfig>
  );
}
