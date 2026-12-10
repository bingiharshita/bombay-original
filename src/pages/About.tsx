import { ArrowRight, MessageCircle } from 'lucide-react';
import { Link } from '@/lib/router';
import { Reveal } from '@/components/Reveal';
import { FadeUp, MaskedText } from '@/components/motion';
import GuidePortrait, { PromiseSeal } from '@/components/GuidePortrait';
import { guide, guideFirstName } from '@/data/guide';
import { IMG } from '@/data/experiences';

/**
 * Short and personal: who Bombay Original is, the guide you'll spend the day with,
 * and the Concierge who keeps things easy behind the scenes. Nothing about the guide is
 * written here that they haven't told us themselves (see src/data/guide.ts).
 */
export default function About() {
  return (
    <div className="pt-[72px]">
      <section className="bg-cream-50 pb-24 pt-12 lg:pb-36 lg:pt-20">
        <div className="container-wide grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
          {/* The guide, front and centre */}
          <FadeUp className="relative mx-auto w-full max-w-[540px] lg:sticky lg:top-24 lg:mx-0 lg:self-start">
            <GuidePortrait className="aspect-[4/5] w-full" tone="light" />
            <PromiseSeal className="absolute -top-5 right-3 h-24 w-24 drop-shadow-xl sm:-right-6 sm:h-28 sm:w-28" />
          </FadeUp>

          <div className="lg:pt-10">
            <FadeUp delay={0.1}>
              <p className="eyebrow text-coral-600">About Bombay Original</p>
            </FadeUp>
            <MaskedText
              className="mt-5 font-display text-display-xl font-semibold text-ink-900"
              segments={['A personal way ', { text: 'to meet Mumbai.', className: 'italic font-light text-coral-500' }]}
              delay={0.15}
            />
            <FadeUp delay={0.45}>
              <p className="lede mt-7 max-w-xl">
                Bombay Original is simple: one local guide, a city they love, and days shaped entirely around the people
                they’re showing around. No tour groups, no hand-offs — just Mumbai, the way a friend would show it to you.
              </p>
            </FadeUp>

            {/* The guide */}
            <Reveal className="mt-16 border-t hairline pt-10">
              <p className="eyebrow text-coral-600">Your guide</p>
              <h2 className="mt-3 font-display text-display-md font-semibold text-ink-900">
                {guide.name ? `Hello, I’m ${guideFirstName()}.` : 'The person beside you, all day.'}
              </h2>
              {guide.story ? (
                <div className="mt-6 max-w-xl space-y-4 text-[17px] leading-[1.75] text-ink-600">
                  <p className="font-display text-[1.35rem] italic leading-snug text-ink-800">{guide.story[0]}</p>
                  {guide.story.slice(1).map((para) => (
                    <p key={para.slice(0, 24)}>{para}</p>
                  ))}
                  {guide.signOff && <p className="pt-2 font-display text-xl font-semibold text-coral-600">{guide.signOff}</p>}
                  {guide.name && <p className="text-[14px] font-semibold uppercase tracking-[0.16em] text-ink-500">— {guide.name}</p>}
                </div>
              ) : (
                <p className="mt-5 max-w-xl text-[17px] leading-[1.75] text-ink-600">
                  From the first chai to the last stop, it’s the same face. Expect stories rather than scripts — why a street is
                  called what it is, which stall the neighbourhood actually queues for, when to look up at a building and when to
                  just keep walking. If you’re new to Mumbai, you’ll have someone to ask about everything.
                </p>
              )}
            </Reveal>

            {/* The Concierge — a supporting role */}
            <Reveal delay={120} className="mt-12">
              <div className="flex items-center gap-5 rounded-xl bg-cream-100 p-5 sm:p-6">
                <img src={IMG.colonialArcades} alt="" loading="lazy" className="hidden h-20 w-20 shrink-0 rounded-full object-cover sm:block" />
                <div>
                  <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink-500">
                    <MessageCircle size={14} className="text-coral-500" /> Behind the scenes
                  </p>
                  <p className="mt-1.5 font-display text-xl font-semibold text-ink-900">The Experience Concierge</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink-600">
                    Reads your enquiry, sorts the timings and logistics, and stays a message away — so your guide can give you
                    their full attention.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={200} className="mt-12 flex flex-col gap-3 sm:flex-row">
              <Link to="/plan" className="btn-primary">
                Plan an experience <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="btn-secondary">Say hello</Link>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
