import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Compass, Copy, Check, Layers, PencilLine, Send, ShieldCheck, Trash2, FileText } from 'lucide-react';
import { Link } from '@/lib/router';
import { getTheme } from '@/data/themes';
import { experiences } from '@/data/experiences';
import { occasions, STEPS } from '@/lib/enquiry';
import { clearSubmitted, deletePlan, deleteQuoteDraft, removeSubmitted, saveSelectedThemes, useLocalData } from '@/lib/storage';
import type { PlanDraft, QuoteDraft, SubmittedEnquiry } from '@/lib/storage';
import { EASE, FadeUp, MaskedText } from '@/components/motion';
import { formatDate, relativeTime, TIME_WINDOWS } from '@/components/QuoteDrawer';
import { toast } from '@/components/Toaster';

export default function MyPlans() {
  const { plans, quoteDrafts, submitted, selectedThemes } = useLocalData();
  const [confirmClear, setConfirmClear] = useState(false);
  const draftCount = plans.length + quoteDrafts.length;

  return (
    <div className="min-h-screen bg-cream-50 pt-[72px]">
      <section className="bg-cream-100">
        <div className="container-bx max-w-5xl pb-14 pt-14 lg:pb-20 lg:pt-20">
          <FadeUp>
            <p className="eyebrow text-coral-600">My Plans</p>
          </FadeUp>
          <MaskedText
            className="mt-4 font-display text-display-lg font-semibold text-ink-900"
            segments={['Everything you’re ', { text: 'planning', className: 'italic font-light text-coral-500' }, ', in one place.']}
          />
          <FadeUp delay={0.4}>
            <p className="mt-5 flex max-w-xl items-start gap-2 text-[15px] leading-relaxed text-ink-600">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-peacock-500" />
              Saved only in this browser on this device. Drafts have not been sent to us; sent enquiries show the reference
              we received them under.
            </p>
          </FadeUp>
        </div>
      </section>

      <div className="container-bx max-w-5xl space-y-16 py-14 lg:py-20">
        {/* ── Drafts ───────────────────────────────────────── */}
        <section aria-labelledby="drafts-heading">
          <SectionHeader id="drafts-heading" icon={<PencilLine size={16} />} title="In progress" count={draftCount} note="Unsent drafts — resume, edit or remove them." />
          {draftCount === 0 ? (
            <Empty
              title="No unfinished plans"
              body="Start a Custom Builder plan or a quote request — it saves here automatically as you go."
              cta={{ to: '/plan', label: 'Start a plan' }}
            />
          ) : (
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              <AnimatePresence initial={false}>
                {plans.map((p) => (
                  <PlanCard key={p.id} plan={p} />
                ))}
                {quoteDrafts.map((q) => (
                  <QuoteDraftCard key={q.targetPath} draft={q} />
                ))}
              </AnimatePresence>
            </ul>
          )}
        </section>

        {/* ── Theme combination in progress ───────────────── */}
        {selectedThemes.length > 0 && (
          <section aria-labelledby="combo-heading">
            <SectionHeader id="combo-heading" icon={<Layers size={16} />} title="Theme combination" count={selectedThemes.length} note="Selected in the discovery hub, not yet combined." />
            <div className="mt-6 flex flex-col gap-4 rounded-lg bg-white p-5 ring-1 ring-ink-900/[0.06] sm:flex-row sm:items-center">
              <div className="flex flex-1 flex-wrap gap-2">
                {selectedThemes.map((id) => {
                  const t = getTheme(id);
                  return t ? (
                    <span key={id} className="tag !py-1 !pl-1">
                      <img src={t.image} alt="" className="h-6 w-6 rounded-full object-cover" /> {t.title}
                    </span>
                  ) : null;
                })}
              </div>
              <div className="flex shrink-0 gap-3">
                <button onClick={() => saveSelectedThemes([])} className="btn-text">Clear</button>
                <Link to="/discover" className="btn-dark btn-sm">
                  Continue <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ── Sent ─────────────────────────────────────────── */}
        <section aria-labelledby="sent-heading">
          <SectionHeader id="sent-heading" icon={<Send size={16} />} title="Sent enquiries" count={submitted.length} note="Received by our team. Quote the reference in any message." />
          {submitted.length === 0 ? (
            <Empty title="Nothing sent yet" body="When an enquiry is received, its reference is kept here so you can find it again." cta={{ to: '/discover', label: 'Explore the themes' }} />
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
              <p className="mt-2 text-right text-[12px] text-ink-500">Removing a reference here does not cancel the enquiry with us.</p>
            </>
          )}
        </section>
      </div>
    </div>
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
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mango-500">Builder draft · not sent</p>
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
