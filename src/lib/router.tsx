import { useEffect, useState, createContext, useContext } from 'react';
import type { ReactNode, MouseEvent } from 'react';

export interface RouteState {
  path: string;
  query: URLSearchParams;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouteState | null>(null);

const readPath = () => {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const [path, search] = hash.split('?');
  return { path: path || '/', query: new URLSearchParams(search || '') };
};

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(readPath);

  useEffect(() => {
    const onHashChange = () => {
      setLoc(readPath());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (to: string, opts?: { replace?: boolean }) => {
    const target = `#${to}`;
    if (opts?.replace) {
      // Replacing the URL (e.g. tidying query params or switching a filter) keeps the scroll position.
      window.history.replaceState(null, '', target);
      setLoc(readPath());
    } else if (window.location.hash === target) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = to;
    }
  };

  return (
    <RouterContext.Provider value={{ path: loc.path, query: loc.query, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouteState {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used within RouterProvider');
  return ctx;
}

export function Link({
  to,
  className,
  children,
  onClick,
  ariaLabel,
}: {
  to: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const { navigate } = useRouter();
  const handle = (e: MouseEvent) => {
    e.preventDefault();
    onClick?.();
    navigate(to);
  };
  return (
    <a href={`#${to}`} className={className} onClick={handle} aria-label={ariaLabel}>
      {children}
    </a>
  );
}
