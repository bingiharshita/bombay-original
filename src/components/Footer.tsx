import { Link } from '@/lib/router';
import { ArrowRight, Mail, MapPin } from 'lucide-react';

const exploreLinks = [
  { to: '/discover', label: 'Discover 16 themes' },
  { to: '/experiences', label: 'All experiences' },
  { to: '/experiences?cat=Food', label: 'Food walks' },
  { to: '/experiences?cat=Heritage', label: 'Heritage trails' },
  { to: '/plan', label: 'Plan an experience' },
  { to: '/plans', label: 'My Plans' },
];

const companyLinks = [
  { to: '/about', label: 'Meet your guide' },
  { to: '/contact', label: 'Contact' },

];

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-ink-900 text-cream-200">
      <div className="container-bx grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:gap-8 lg:py-20">
        <div>
          <Link to="/" className="font-display text-3xl font-semibold text-white">
            Bombay<span className="font-light italic text-coral-400"> Original</span>
          </Link>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-cream-200/70">
            Private Mumbai days with one local guide, for travellers from everywhere. No coaches, no
            megaphones, no tourist menus — just the city as it actually is.
          </p>
          <Link to="/plan" className="btn-primary mt-7 !px-6 !py-3 text-sm">
            Plan an experience <ArrowRight size={15} />
          </Link>
        </div>

        <nav aria-label="Explore">
          <h3 className="eyebrow text-cream-200/50">Explore</h3>
          <ul className="mt-5 space-y-3">
            {exploreLinks.map((l) => (
              <li key={l.label}>
                <Link
                  to={l.to}
                  className="text-[15px] text-cream-200/80 transition-colors duration-200 hover:text-coral-400"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <nav aria-label="Company">
            <h3 className="eyebrow text-cream-200/50">Company</h3>
            <ul className="mt-5 space-y-3">
              {companyLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    className="text-[15px] text-cream-200/80 transition-colors duration-200 hover:text-coral-400"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-8 space-y-2 text-[15px] text-cream-200/70">
            <p className="flex items-center gap-2">
              <MapPin size={15} className="shrink-0 text-coral-400" />
              Kala Ghoda, Fort, Mumbai 400001
            </p>
            <a href="mailto:hello@bombayoriginal.in" className="flex items-center gap-2 transition-colors hover:text-coral-400">
              <Mail size={15} className="shrink-0 text-coral-400" />
              hello@bombayoriginal.in
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-bx flex flex-col items-center justify-between gap-2 py-6 text-[13px] text-cream-200/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Bombay Original Experiences LLP</p>
          <p>Made in Mumbai, with affection.</p>
        </div>
      </div>
    </footer>
  );
}
