import { useState } from 'react';
import { experiences } from '@/data/experiences';
import { ExperienceCard } from '@/components/shared';
import { Reveal } from '@/components/Reveal';
import { MaskedText } from '@/components/motion';
import { useRouter } from '@/lib/router';
import { ArrowRight } from 'lucide-react';

const categories = ['All', 'Food', 'Culture', 'Heritage', 'Neighbourhoods', 'Art'];

export default function Experiences() {
  const { query, navigate } = useRouter();
  const initialCat = query.get('cat');
  const [active, setActive] = useState(
    categories.includes(initialCat || '') ? (initialCat as string) : 'All'
  );

  const filtered = active === 'All' ? experiences : experiences.filter((e) => e.category === active);

  const select = (cat: string) => {
    setActive(cat);
    navigate(cat === 'All' ? '/experiences' : `/experiences?cat=${cat}`, { replace: true });
  };

  return (
    <div className="pt-[72px]">
      {/* Page hero */}
      <section className="bg-cream-100 pb-14 pt-16 lg:pb-20 lg:pt-24">
        <div className="container-bx">
          <Reveal>
            <p className="eyebrow text-coral-600">The collection</p>
            <MaskedText
              className="mt-3 max-w-3xl font-display text-display-xl font-semibold text-ink-900"
              segments={['Eight ways to fall for ', { text: 'Mumbai', className: 'font-light italic text-coral-500' }]}
            />
            <p className="mt-5 max-w-2xl text-[17px] leading-[1.7] text-ink-600">
              Every experience below is private, led by a born-and-raised local, and adjustable to
              your pace. Prices are per guest and include everything we mention — guides, entries,
              tastings and transport between stops.
            </p>
          </Reveal>

          <Reveal delay={150}>
            <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter experiences by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active === cat}
                  onClick={() => select(cat)}
                  className={`chip ${active === cat ? 'chip-active' : ''}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Grid */}
      <section className="bg-cream-50 py-16 lg:py-24">
        <div className="container-bx">
          <p className="mb-8 text-sm font-medium text-ink-500" aria-live="polite">
            Showing {filtered.length} {filtered.length === 1 ? 'experience' : 'experiences'}
            {active !== 'All' && ` in ${active}`}
          </p>
          <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((exp, i) => (
              <ExperienceCard key={exp.slug} exp={exp} index={i} />
            ))}
          </div>

          {/* Custom day band */}
          <Reveal className="mt-20">
            <div className="relative overflow-hidden rounded-xl bg-ink-900 px-8 py-14 text-center shadow-lifted sm:px-14 lg:py-20">
              <div
                className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-coral-500/25 blur-3xl"
                aria-hidden
              />
              <p className="eyebrow justify-center text-mango-300">Nothing quite right?</p>
              <h2 className="mx-auto mt-4 max-w-2xl font-display text-display-md font-semibold text-white text-balance">
                Let us design a day that exists only for you.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-white/70">
                Architecture deep-dives, a morning with a dabbawala, a cricket match with the
                neighbourhood club. Tell us the shape of your curiosity and we will draft it.
              </p>
              <button onClick={() => navigate('/plan')} className="btn-primary mt-9">
                Build a custom experience
                <ArrowRight size={17} strokeWidth={2.4} />
              </button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
