import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Compass, Copy, Check, Lightbulb, PencilLine, Plus, Send, ShieldCheck, Trash2, FileText, X } from 'lucide-react';
import { Link } from '@/lib/router';
import { getTheme, suggestPairings } from '@/data/themes';
import { experiences } from '@/data/experiences';
import { occasions, STEPS } from '@/lib/enquiry';
import { clearSubmitted, deletePlan, deleteQuoteDraft, planHasContent, removeSubmitted, useLocalData } from '@/lib/storage';
import { addThemeToPlan, planItemCount, removeActivityFromPlan, removeThemeFromPlan } from '@/lib/planActions';
import type { PlanDraft, QuoteDraft, SubmittedEnquiry } from '@/lib/storage';
import { EASE, FadeUp, MaskedText } from '@/components/motion';
import { formatDate, relativeTime, TIME_WINDOWS } from '@/components/QuoteDrawer';
import { toast } from '@/components/Toaster';

export default function MyPlans() {
  const { activePlan, plans, quoteDrafts, submitted } = useLocalData();
  const [confirmClear, setConfirmClear] = useState(false);
  const current = activePlan && planHasContent(activePlan) ? activePlan : null;
  const otherPlans = plans.filter((p) => p.id !== current?.id);
  const draftCount = otherPlans.length + quoteDrafts.length;

  return (
    <div className="min-h-screen bg-cream-50 pt-[72px]">
      <section className="bg-cream-100">
        <div className="container-bx max-w-5xl pb-12 pt-14 lg:pb-16 lg:pt-20">
          <FadeUp>
            <p className="eyebrow text-coral-600">My Plans</p>
          </FadeUp>
          <MaskedText
            className="mt-4 font-display text-display-lg font-semibold text-ink-900"
            segments={['Your Mumbai, ', { text: 'taking shape.', className: 'italic font-light text-coral-500' }]}
          />
          <FadeUp delay={0.4}>
            <p className="mt-5 flex max-w-xl items-start gap-2 text-[15px] leading-relaxed text-ink-600">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-peacock-500" />
              Everything here is saved in this browser only. Nothing reaches us until you press send.
            </p>
          </FadeUp>
        </div>
      </section>

      <div className="container-bx max-w-5xl space-y-16 py-12 lg:py-16">
        {/* ── The current plan ─────────────────────────────── */}
        <section aria-labelledby="current-heading">
          <SectionHeader id="current-heading" icon={<Compass size={16} />} title="Your current plan" count={planItemCount(current)} note="Everything you’ve added while exploring. Remove anything, add more, or carry on planning." />
          {current ? (
            <CurrentPlan plan={current} />
          ) : (
            <Empty
              title="Nothing added yet"
              body="Tap “Add to My Plan” on any theme, place or experience — it collects here."
              cta={{ to: '/discover', label: 'Start discovering' }}
            />
          )}
        </section>

        {/* ── Other drafts ─────────────────────────────────── */}
        {draftCount > 0 && (
          <section aria-labelledby="drafts-heading">
            <SectionHeader id="drafts-heading" icon={<PencilLine size={16} />} title="Other saved drafts" count={draftCount} note="Unsent — pick up where you left off, or remove them." />
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              <AnimatePresence initial={false}>
                {otherPlans.map((p) => (
                  <PlanCard key={p.id} plan={p} />
                ))}
                {quoteDrafts.map((q) => (
                  <QuoteDraftCard key={q.targetPath} draft={q} />
                ))}
              </AnimatePresence>
            </ul>
          </section>
        )}

        {/* ── Sent ─────────────────────────────────────────── */}
        <section aria-labelledby="sent-heading">
          <SectionHeader id="sent-heading" icon={<Send size={16} />} title="Sent enquiries" count={submitted.length} note="Received by the Concierge. Mention the reference in any message." />
          {submitted.length === 0 ? (
            <Empty title="Nothing sent yet" body="When you send a plan or quote request, its reference is kept here." cta={{ to: '/plan', label: 'Plan an experience' }} />
          ) : (
            <>
              <ul className="mt-6 space-y-3">
                <AnimatePresence initial={false}>
                  {submitted.map((s) => (
                    <SentCard key={s.reference} s={s} />
                  ))}
                </AnimatePresence>
              </ul>
              <div className="mt-6 text-right text-[13px]">
                {confirmClear ? (
                  <span className="inline-flex items-center gap-3 rounded-full bg-white px-4 py-2 shadow-soft">
                    Remove all {submitted.length} references from this device?
                    <button
                      onClick={() => {
                        clearSubmitted();
                        setConfirmClear(false);
                        toast({ title: 'Sent history cleared from this device', tone: 'info' });
                      }}
                      className="btn-text !text-coral-700"
                    >
                      Remove all
                    </button>
                    <button onClick={() => setConfirmClear(false)} className="btn-text">Cancel</button>
                  </span>
                ) : (
                  <button onClick={() => setConfirmClear(true)} className="btn-text">
                    <Trash2 size={13} /> Clear sent history
                  </button>
                )}
              </div>
              <p className="mt-2 text-right text-[12px] text-ink-500">Removing a reference here does not cancel the enquiry.</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

/* ── The editable current plan ─────────────────────────────────────── */

function CurrentPlan({ plan }: { plan: PlanDraft }) {
  const themeObjs = plan.themes.map((t) => getTheme(t)).filter((t): t is NonNullable<typeof t> => !!t);
  const pairs = suggestPairings(plan.themes).slice(0, 3);
  const pr = plan.preferences;
  const prefs = [pr.duration, pr.pace, pr.party, ...pr.neighbourhoods, ...pr.dietary, ...pr.accessibility].filter(Boolean);
  const started = plan.step > 0 || plan.occasion || plan.date || plan.name;
  const [confirming, setConfirming] = useState(false);

  return (
    <motion.div {...cardMotion} className="mt-6 overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-ink-900/[0.05]">
      {themeObjs.length > 0 && (
        <div className="flex h-28 bg-ink-900 sm:h-36" aria-hidden="true">
          {themeObjs.slice(0, 5).map((t) => (
            <img key={t.id} src={t.image} alt="" className="h-full min-w-0 flex-1 object-cover" loading="lazy" />
          ))}
        </div>
      )}
      <div className="space-y-7 p-6 sm:p-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mango-500">Not sent yet · edited {relativeTime(plan.updatedAt)}</p>
        </div>

        <div>
          <h3 className="font-display text-xl font-semibold text-ink-900">Themes</h3>
          {themeObjs.length === 0 ? (
            <p className="mt-2 text-[14px] text-ink-500">No themes yet. <Link to="/discover" className="link-underline text-ink-800">Browse all 16</Link></p>
          ) : (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Themes in your plan">
              <AnimatePresence initial={false}>
                {themeObjs.map((t) => (
                  <motion.li key={t.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }}>
                    <span className="inline-flex items-center gap-2 rounded-full bg-cream-100 py-1 pl-1 pr-1.5 text-[14px] font-medium text-ink-900">
                      <img src={t.image} alt="" className="h-7 w-7 rounded-full object-cover" />
                      <Link to={`/discover/${t.id}`} className="hover:text-coral-600">{t.title}</Link>
                      <button
                        type="button"
                        onClick={() => {
                          removeThemeFromPlan(t.id);
                          toast({ title: 'Removed from your plan', body: t.title, tone: 'info' });
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-ink-500 hover:bg-ink-900 hover:text-white"
                        aria-label={`Remove ${t.title} from your plan`}
                      >
                        <X size={13} />
                      </button>
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
          {pairs.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Pairs well with your plan">
              <span className="mr-1 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                <Lightbulb size={13} className="text-mango-500" /> Pairs well
              </span>
              {pairs.map((p) => (
                <button
                  key={p.theme.id}
                  type="button"
                  title={p.reason}
                  onClick={() => {
                    addThemeToPlan(p.theme.id);
                    toast({ title: 'Added to your plan', body: p.theme.title });
                  }}
                  className="chip !py-1.5 !text-[13px]"
                >
                  <Plus size={12} /> {p.theme.title}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="font-display text-xl font-semibold text-ink-900">Places & experiences</h3>
          {plan.activities.length === 0 ? (
            <p className="mt-2 text-[14px] text-ink-500">Open any theme and add the places you like the sound of.</p>
          ) : (
            <ul className="mt-3 divide-y hairline rounded-lg border hairline" aria-label="Places and experiences in your plan">
              <AnimatePresence initial={false}>
                {plan.activities.map((a) => {
                  const t = getTheme(a.themeId);
                  const isExp = a.key.startsWith('experience:');
                  return (
                    <motion.li key={a.key} layout exit={{ opacity: 0, height: 0 }} className="flex items-center justify-between gap-3 px-4 py-3">
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold text-ink-900">{a.title}</span>
                        <span className="block text-[12px] text-ink-500">{isExp ? 'Ready-made day' : t?.title}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          removeActivityFromPlan(a.key);
                          toast({ title: 'Removed from your plan', body: a.title, tone: 'info' });
                        }}
                        className="btn-text shrink-0"
                        aria-label={`Remove ${a.title} from your plan`}
                      >
                        <X size={13} /> Remove
                      </button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </div>

        {(prefs.length > 0 || plan.ideas.length > 0) && (
          <div>
            <h3 className="font-display text-xl font-semibold text-ink-900">Your preferences</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-600">{[...plan.ideas, ...prefs].join(' · ')}</p>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 border-t hairline pt-6 sm:flex-row sm:items-center sm:justify-between">
          {confirming ? (
            <span className="flex items-center gap-3 text-[13px]">
              Clear this plan?
              <button
                onClick={() => {
                  deletePlan(plan.id);
                  toast({ title: 'Plan cleared', tone: 'info' });
                }}
                className="btn-text !text-coral-700"
              >
                Clear it
              </button>
              <button onClick={() => setConfirming(false)} className="btn-text">Keep</button>
            </span>
          ) : (
            <button onClick={() => setConfirming(true)} className="btn-text self-start">
              <Trash2 size={13} /> Clear plan
            </button>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/discover" className="btn-secondary btn-sm">
              <Plus size={14} /> Add more
            </Link>
            <Link to={`/plan?plan=${plan.id}`} className="btn-primary btn-sm">
              {started ? `Continue planning · step ${plan.step + 1} of ${STEPS.length}` : 'Continue to plan & send'} <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SectionHeader({ id, icon, title, count, note }: { id: string; icon: React.ReactNode; title: string; count: number; note: string }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3 border-b hairline pb-4">
      <div>
        <h2 id={id} className="flex items-center gap-2.5 font-display text-2xl font-semibold text-ink-900">
          <span className="text-coral-500">{icon}</span> {title}
          <span className="font-sans text-[15px] font-medium tabular-nums text-ink-500">({count})</span>
        </h2>
        <p className="mt-1 text-[14px] text-ink-500">{note}</p>
      </div>
    </header>
  );
}

function Empty({ title, body, cta }: { title: string; body: string; cta: { to: string; label: string } }) {
  return (
    <div className="mt-6 flex flex-col items-start gap-4 rounded-lg border border-dashed border-ink-900/20 p-7 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-display text-lg font-semibold text-ink-900">{title}</p>
        <p className="mt-1 max-w-md text-[14px] text-ink-500">{body}</p>
      </div>
      <Link to={cta.to} className="btn-secondary btn-sm shrink-0">
        {cta.label} <ArrowRight size={14} />
      </Link>
    </div>
  );
}

const cardMotion = {
  layout: true,
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.2 } },
  transition: { duration: 0.5, ease: EASE },
} as const;

function RemoveControl({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const [confirming, setConfirming] = useState(false);
  return confirming ? (
    <span className="flex items-center gap-3 text-[13px]">
      <button onClick={onConfirm} className="btn-text !text-coral-700">Remove</button>
      <button onClick={() => setConfirming(false)} className="btn-text">Keep</button>
    </span>
  ) : (
    <button onClick={() => setConfirming(true)} className="btn-text" aria-label={label}>
      <Trash2 size={13} /> Remove
    </button>
  );
}

function PlanCard({ plan }: { plan: PlanDraft }) {
  const exp = experiences.find((e) => e.slug === plan.experienceSlug);
  const themeObjs = plan.themes.map((t) => getTheme(t)).filter((t): t is NonNullable<typeof t> => !!t);
  const title = exp ? exp.title : themeObjs.length ? themeObjs.slice(0, 2).map((t) => t.title.split(' & ')[0]).join(' + ') + (themeObjs.length > 2 ? ` +${themeObjs.length - 2}` : '') : 'Custom Mumbai day';
  const occasion = occasions.find((o) => o.value === plan.occasion)?.label;
  const pct = Math.round(((plan.step + 1) / STEPS.length) * 100);
  return (
    <motion.li {...cardMotion} className="flex flex-col overflow-hidden rounded-lg bg-white ring-1 ring-ink-900/[0.06]">
      <div className="flex h-24 bg-ink-900">
        {(themeObjs.length ? themeObjs.slice(0, 4).map((t) => t.image) : [exp?.image].filter(Boolean)).map((src, i) => (
          <img key={i} src={src as string} alt="" className="h-full min-w-0 flex-1 object-cover" loading="lazy" />
        ))}
        {themeObjs.length === 0 && !exp && (
          <span className="flex flex-1 items-center justify-center text-cream-200/40">
            <Compass size={28} />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mango-500">Saved draft · not sent</p>
        <p className="mt-1.5 font-display text-xl font-semibold text-ink-900">{title}</p>
        <p className="mt-1 text-[13px] text-ink-500">
          {[occasion, plan.date && formatDate(plan.date), plan.activities.length && `${plan.activities.length} planned activit${plan.activities.length === 1 ? 'y' : 'ies'}`]
            .filter(Boolean)
            .join(' · ') || 'Just started'}
        </p>
        <div className="mt-4">
          <div className="flex justify-between text-[12px] text-ink-500">
            <span>Step {plan.step + 1} of {STEPS.length} · {STEPS[plan.step]}</span>
            <span>Edited {relativeTime(plan.updatedAt)}</span>
          </div>
          <div className="mt-1.5 h-[3px] rounded-full bg-ink-900/10">
            <div className="h-full rounded-full bg-coral-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <RemoveControl
            label={`Remove draft ${title}`}
            onConfirm={() => {
              deletePlan(plan.id);
              toast({ title: 'Draft removed', tone: 'info' });
            }}
          />
          <Link to={`/plan?plan=${plan.id}`} className="btn-dark btn-sm">
            Resume & edit <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </motion.li>
  );
}

function QuoteDraftCard({ draft }: { draft: QuoteDraft }) {
  const w = TIME_WINDOWS.find((x) => x.value === draft.timeWindow);
  return (
    <motion.li {...cardMotion} className="flex flex-col rounded-lg bg-white p-5 ring-1 ring-ink-900/[0.06]">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-mango-500">
        <FileText size={12} /> Quote draft · not sent
      </p>
      <p className="mt-1.5 font-display text-xl font-semibold text-ink-900">{draft.walkTitle || 'Quote request'}</p>
      <p className="mt-1 flex-1 text-[13px] text-ink-500">
        {[draft.date && formatDate(draft.date), w?.label, `${draft.adults} adult${draft.adults === 1 ? '' : 's'}${draft.children ? `, ${draft.children} child${draft.children === 1 ? '' : 'ren'}` : ''}`]
          .filter(Boolean)
          .join(' · ')}
      </p>
      <p className="mt-3 text-[12px] text-ink-500">Edited {relativeTime(draft.updatedAt)}</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <RemoveControl
          label={`Remove quote draft for ${draft.walkTitle}`}
          onConfirm={() => {
            deleteQuoteDraft(draft.targetPath);
            toast({ title: 'Draft removed', tone: 'info' });
          }}
        />
        <Link to={`${draft.targetPath}?quote=open`} className="btn-dark btn-sm">
          Resume & edit <ArrowRight size={14} />
        </Link>
      </div>
    </motion.li>
  );
}

function SentCard({ s }: { s: SubmittedEnquiry }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(s.reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };
  return (
    <motion.li {...cardMotion} className="grid gap-4 rounded-lg bg-white p-5 ring-1 ring-ink-900/[0.06] sm:grid-cols-[auto_1fr_auto] sm:items-center">
      <button
        onClick={copy}
        className="group inline-flex items-center gap-2 self-start rounded-full bg-ink-900 px-4 py-2 font-mono text-[14px] font-semibold tracking-wider text-cream-50"
        aria-label={copied ? 'Reference copied' : `Copy reference ${s.reference}`}
      >
        {s.reference}
        {copied ? <Check size={13} /> : <Copy size={13} className="opacity-50 group-hover:opacity-100" />}
      </button>
      <div className="min-w-0">
        <p className="truncate font-display text-lg font-semibold text-ink-900">
          {s.targetPath ? <Link to={s.targetPath} className="hover:text-coral-600">{s.title}</Link> : s.title}
        </p>
        <p className="text-[13px] text-ink-500">
          {s.source === 'quote' ? 'Quote request' : 'Custom Builder'} · sent {new Date(s.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          {s.date && ` · for ${formatDate(s.date)}`} · {s.travellers} traveller{s.travellers === 1 ? '' : 's'}
          {s.legacy && ' · from an earlier version of the site'}
        </p>
      </div>
      <RemoveControl label={`Remove reference ${s.reference} from this device`} onConfirm={() => removeSubmitted(s.reference)} />
    </motion.li>
  );
}
