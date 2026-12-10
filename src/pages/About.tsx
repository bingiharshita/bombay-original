import { Link } from '@/lib/router';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/shared';
import { IMG } from '@/data/experiences';
import { ArrowRight, HeartHandshake, Leaf, Award, UsersRound } from 'lucide-react';

const crew = [
  {
    name: 'Meher Kapadia',
    role: 'Founder & experience designer',
    bio: 'Born in Dadar, raised on railway platforms and Irani café chai. Ran the city desk of a travel magazine before turning the job inward.',
    image: IMG.colorfulStreet,
  },
  {
    name: 'Anto Remedios',
    role: 'Head food guide',
    bio: 'Fourth-generation Mazgaon cook who knows every stall owner on Mohammed Ali Road by their first name — and their mother\'s.',
    image: IMG.streetStall,
  },
  {
    name: 'Sana Qureshi',
    role: 'Heritage lead',
    bio: 'Conservation architect who has restored three Fort precints and argues passionately that Bombay Gothic is Indian, not British.',
    image: IMG.cstDetail,
  },
];

const beliefs = [
  {
    icon: HeartHandshake,
    title: 'Fair by design',
    body: 'Guides earn two to three times the city norm, and every vendor on our routes is paid on time, every time.',
  },
  {
    icon: Leaf,
    title: 'Leave it as we found it',
    body: 'Small groups, no single-use plastic, and a route plan that never overwhelms a neighbourhood.',
  },
  {
    icon: Award,
    title: 'Craft over volume',
    body: 'We cap ourselves at a handful of walks a day. If we cannot do it well, we would rather not do it.',
  },
];

export default function About() {
  return (
    <div className="pt-[72px]">
      {/* Hero */}
      <section className="bg-cream-100 pb-20 pt-16 lg:pb-28 lg:pt-24">
        <div className="container-bx grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="eyebrow text-coral-600">Our story</p>
            <h1 className="mt-3 font-display text-display-lg font-semibold text-ink-900 text-balance">
              A travel company that <em className="font-light italic text-coral-500">lives</em> where
              it works.
            </h1>
            <p className="mt-6 text-[17px] leading-[1.8] text-ink-600">
              Bombay Original began in 2016 with a single conviction: Mumbai is the most
              under-toured great city on earth. Not because it lacks things to see — because it
              lacks people to see it <em className="font-display italic">with</em>. So we built the
              company we wished existed: small groups, big storytellers, and days designed like
              films rather than timetables.
            </p>
            <p className="mt-4 text-[17px] leading-[1.8] text-ink-600">
              Eight years on, we are a crew of eleven designers, historians, cooks and
              raconteurs. We still eat lunch together every Friday. You are welcome to join.
            </p>
          </Reveal>
          <Reveal delay={150}>
            <div className="relative">
              <div className="overflow-hidden rounded-xl shadow-lifted">
                <img src={IMG.gatewayBirds} alt="Gateway of India with birds over the harbour" className="aspect-[4/5] w-full object-cover" />
              </div>
              <div className="absolute -bottom-8 -left-8 hidden w-52 overflow-hidden rounded-lg border-8 border-cream-100 shadow-lifted sm:block">
                <img src={IMG.dabbawala} alt="A dabbawala on his bicycle" className="aspect-[3/4] w-full object-cover" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Beliefs */}
      <section className="bg-cream-50 py-24 lg:py-32">
        <div className="container-bx">
          <SectionHeading
            align="center"
            eyebrow="What we believe"
            title="Tourism should leave a place better."
            description="Three principles we would rather lose business than bend."
          />
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {beliefs.map((b, i) => (
              <Reveal key={b.title} delay={i * 120}>
                <article className="h-full rounded-lg bg-white p-8 text-center shadow-soft transition-all duration-400 hover:-translate-y-1 hover:shadow-card">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-peacock-100 text-peacock-600">
                    <b.icon size={24} />
                  </span>
                  <h3 className="mt-6 font-display text-2xl font-semibold text-ink-900">{b.title}</h3>
                  <p className="mt-3 leading-relaxed text-ink-600">{b.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Crew */}
      <section className="bg-ink-900 py-24 lg:py-32">
        <div className="container-bx">
          <SectionHeading
            eyebrow="The crew"
            title={<span className="text-white">Meet your storytellers</span>}
            tone="light"
            description="Historians, chefs and archivists who happen to be brilliant company. Every guide leads fewer than ten walks a month — by design."
          />
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {crew.map((c, i) => (
              <Reveal key={c.name} delay={i * 130}>
                <article className="group">
                  <div className="overflow-hidden rounded-lg">
                    <img
                      src={c.image}
                      alt={c.name}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-soft group-hover:scale-105"
                    />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-white">{c.name}</h3>
                  <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.14em] text-mango-300">{c.role}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/70">{c.bio}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal delay={200}>
            <div className="mt-16 flex flex-col items-center gap-5 rounded-xl border border-white/10 bg-white/5 p-10 text-center">
              <UsersRound size={28} className="text-coral-400" />
              <p className="max-w-xl font-display text-2xl font-medium italic text-white">
                “Every guide answers the same interview question: what do you love about this city?
                We only hire people with an answer.”
              </p>
              <Link to="/plan" className="btn-primary mt-2">
                Spend a day with us <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
