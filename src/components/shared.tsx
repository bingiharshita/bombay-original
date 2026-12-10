import type { ReactNode } from 'react';
import { Link } from '@/lib/router';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import type { Experience } from '@/data/experiences';

export function ExperienceCard({ exp, index = 0 }: { exp: Experience; index?: number }) {
  return (
    <Reveal delay={(index % 3) * 90} className="h-full">
      <Link
        to={`/experiences/${exp.slug}`}
        className="group flex h-full flex-col"
        ariaLabel={`${exp.title} — ${exp.category} experience in ${exp.neighbourhood}, from ₹${exp.price.toLocaleString('en-IN')} per guest`}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-ink-800">
          <img src={exp.image} alt="" loading="lazy" decoding="async" className="img-zoom" />
          <div className="scrim-b opacity-70" />
          <span className="absolute left-4 top-4 rounded-full bg-cream-50/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-800">
            {exp.category}
          </span>
          <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[13px] font-medium text-white/90">
            <span>{exp.duration} · {exp.neighbourhood.split('&')[0].trim()}</span>
            <span className="flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-ink-900 opacity-0 transition-all duration-500 ease-soft group-hover:translate-y-0 group-hover:opacity-100">
              <ArrowRight size={15} />
            </span>
          </span>
        </div>
        <div className="flex flex-1 flex-col pt-5">
          <h3 className="font-display text-2xl font-semibold leading-tight text-ink-900 transition-colors duration-300 group-hover:text-coral-600">
            {exp.title}
          </h3>
          <p className="mt-2 line-clamp-2 flex-1 text-[15px] leading-relaxed text-ink-600">{exp.tagline}</p>
          <p className="mt-4 text-sm font-semibold text-ink-900">
            From ₹{exp.price.toLocaleString('en-IN')}
            <span className="ml-1 font-normal text-ink-500">per guest</span>
          </p>
        </div>
      </Link>
    </Reveal>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'dark',
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: 'left' | 'center';
  tone?: 'dark' | 'light';
}) {
  return (
    <Reveal className={align === 'center' ? 'text-center' : ''}>
      <p className={`eyebrow ${tone === 'dark' ? 'text-coral-600' : 'text-coral-400'}`}>{eyebrow}</p>
      <h2
        className={`mt-3 font-display text-display-md font-semibold text-balance ${
          tone === 'dark' ? 'text-ink-900' : 'text-white'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 max-w-2xl text-[17px] leading-[1.7] ${align === 'center' ? 'mx-auto' : ''} ${
            tone === 'dark' ? 'text-ink-600' : 'text-cream-200/75'
          }`}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}
