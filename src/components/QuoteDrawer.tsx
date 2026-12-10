import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X, Minus, Plus, Users, CheckCircle2, Trash2, Copy, Check, ArrowRight, PencilLine, Send, Inbox,
  Sunrise, Coffee, Sun, Sunset, Moon,
} from 'lucide-react';
import type { KeyboardEvent } from 'react';
import DatePicker from '@/components/DatePicker';
import { Spinner } from '@/components/shared';
import { EASE } from '@/components/motion';
import { Link } from '@/lib/router';
import { useFocusTrap } from '@/lib/useFocusTrap';
import { submitEnquiry, validateContactFields } from '@/lib/submit';
import {
  addSubmitted, deleteQuoteDraft, getQuoteDraft, lastKnownContact, newId, quoteDraftHasContent, removeSubmitted, saveQuoteDraft, useLocalData,
} from '@/lib/storage';
import type { QuoteDraft, SubmittedEnquiry } from '@/lib/storage';

export interface QuoteTarget {
  title: string;
  duration: string;
  neighbourhood: string;
  image: string;
  /** Route of the walk's page, used to resume drafts, e.g. "/experiences/flight-of-flavours". */
  path: string;
}

/** `value`, `label` and `timeOfDay` are what gets stored and sent — keep them stable. */
export const TIME_WINDOWS = [
  { value: 'early-morning', label: 'Early morning (6–10 am)', timeOfDay: 'morning', name: 'Early morning', hours: '6–10 am', icon: Sunrise },
  { value: 'morning', label: 'Morning (10 am–1 pm)', timeOfDay: 'morning', name: 'Morning', hours: '10 am–1 pm', icon: Coffee },
  { value: 'afternoon', label: 'Afternoon (1–5 pm)', timeOfDay: 'afternoon', name: 'Afternoon', hours: '1–5 pm', icon: Sun },
  { value: 'evening', label: 'Evening (5–9 pm)', timeOfDay: 'evening', name: 'Evening', hours: '5–9 pm', icon: Sunset },
  { value: 'night', label: 'Night (after 9 pm)', timeOfDay: 'night', name: 'Night', hours: 'after 9 pm', icon: Moon },
];

const blankDraft = (t: QuoteTarget): QuoteDraft => ({
  targetPath: t.path,
  walkTitle: t.title,
  date: '',
  timeWindow: '',
  adults: 2,
  children: 0,
  // Details the visitor already gave us elsewhere on this device — no retyping.
  ...lastKnownContact(),
  notes: '',
  updatedAt: new Date().toISOString(),
  pendingId: '',
});

type Errors = Partial<Record<'date' | 'timeWindow' | 'travellers' | 'name' | 'email' | 'phone' | 'form', string>>;

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function QuoteDrawer({
  open,
  target,
  onClose,
  initialTab = 'request',
}: {
  open: boolean;
  target: QuoteTarget | null;
  onClose: () => void;
  initialTab?: 'request' | 'history';
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<'request' | 'history'>(initialTab);
  const [draft, setDraft] = useState<QuoteDraft | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<SubmittedEnquiry | null>(null);
  const inFlight = useRef(false);
  const local = useLocalData();

  useFocusTrap(panelRef, open, onClose);

  // Load (or start) this walk's draft whenever the drawer opens or the walk changes.
  // Keyed on the path (not the object) so parent re-renders never wipe in-progress input.
  const targetRef = useRef(target);
  targetRef.current = target;
  const targetPath = target?.path ?? '';
  useEffect(() => {
    if (!open) return;
    const t = targetRef.current;
    setErrors({});
    setDone(null);
    setTab(t ? initialTab : 'history');
    setDraft(t ? getQuoteDraft(t.path) ?? blankDraft(t) : null);
  }, [open, targetPath, initialTab]);

  // Autosave every change, so nothing is lost if the drawer or tab closes.
  const update = <K extends keyof QuoteDraft>(key: K, value: QuoteDraft[K]) => {
    setDraft((d) => {
      if (!d) return d;
      const next = { ...d, [key]: value };
      if (quoteDraftHasContent(next)) saveQuoteDraft(next);
      return next;
    });
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined, ...(key === 'adults' || key === 'children' ? { travellers: undefined } : {}) }));
  };

  const validate = (d: QuoteDraft): Errors => {
    const e: Errors = { ...validateContactFields(d) };
    if (!d.date) e.date = 'Please choose a date.';
    else if (d.date < todayISO()) e.date = 'That date has passed — please choose a future date.';
    if (!d.timeWindow) e.timeWindow = 'Please choose a time window.';
    if (d.adults + d.children < 1) e.travellers = 'At least one traveller is needed.';
    return e;
  };

  const submit = async () => {
    if (!draft || !target || inFlight.current) return; // duplicate-click guard
    const e = validate(draft);
    setErrors(e);
    if (Object.keys(e).length > 0) {
      const first = Object.keys(e)[0];
      panelRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }

    inFlight.current = true;
    setSending(true);
    // Reuse the same id on retries so the server can never store this request twice.
    const id = draft.pendingId || newId();
    const pending = { ...draft, pendingId: id };
    saveQuoteDraft(pending);
    setDraft(pending);

    const window_ = TIME_WINDOWS.find((w) => w.value === draft.timeWindow);
    const notes = [
      `Quote request for: ${target.title}`,
      `Adults: ${draft.adults} · Children: ${draft.children}`,
      `Time window: ${window_?.label ?? draft.timeWindow}`,
      draft.notes.trim() && `Notes: ${draft.notes.trim()}`,
    ].filter(Boolean).join('\n');

    const result = await submitEnquiry({
      id,
      occasion: 'quote-request',
      interests: [],
      preferredDate: draft.date,
      timeOfDay: window_?.timeOfDay ?? '',
      travellers: draft.adults + draft.children,
      name: draft.name,
      email: draft.email,
      phone: draft.phone,
      notes,
      interestedExperience: target.title,
    });

    inFlight.current = false;
    setSending(false);

    if (!result.ok) {
      setErrors({ form: result.message });
      return;
    }

    const record: SubmittedEnquiry = {
      id: result.id,
      reference: result.reference,
      submittedAt: new Date().toISOString(),
      source: 'quote',
      title: target.title,
      date: draft.date,
      timeOfDay: window_?.label ?? '',
      travellers: draft.adults + draft.children,
      name: draft.name.trim(),
      email: draft.email.trim(),
      themes: [],
      targetPath: target.path,
    };
    addSubmitted(record);
    deleteQuoteDraft(target.path);
    setDraft(blankDraft(target));
    setDone(record);
  };

  const discardDraft = () => {
    if (!target) return;
    deleteQuoteDraft(target.path);
    setDraft(blankDraft(target));
    setErrors({});
  };

  const hasSavedDraft = !!draft && quoteDraftHasContent(draft);
  const historyCount = local.submitted.length + local.quoteDrafts.length;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            className="absolute inset-0 bg-ink-900/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quote-drawer-title"
            className="absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-cream-50 shadow-lifted"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b hairline px-4 py-4 min-[360px]:px-5 sm:px-7">
              <h2 id="quote-drawer-title" className="sr-only">
                {target ? `Request a quote for ${target.title}` : 'Your enquiries'}
              </h2>
              <div className="flex gap-1 rounded-full bg-cream-200 p-1" role="tablist" aria-label="Drawer sections">
                {target && (
                  <TabButton active={tab === 'request'} onClick={() => setTab('request')}>
                    <span className="min-[360px]:hidden">Quote</span>
                    <span className="hidden min-[360px]:inline">Request quote</span>
                  </TabButton>
                )}
                <TabButton active={tab === 'history'} onClick={() => setTab('history')}>
                  Your enquiries{historyCount > 0 && <span className="ml-1.5 tabular-nums opacity-60">{historyCount}</span>}
                </TabButton>
              </div>
              <button
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-ink-900/5"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className={`flex-1 overflow-y-auto overscroll-contain px-5 pt-6 sm:px-7 ${tab === 'request' && !done ? 'pb-0' : 'pb-6'}`}>
              <AnimatePresence mode="wait" initial={false}>
                {tab === 'request' && target && draft && (
                  <motion.div
                    key={done ? 'done' : 'form'}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    {done ? (
                      <SuccessPanel record={done} onClose={onClose} onViewHistory={() => setTab('history')} />
                    ) : (
                      <form
                        noValidate
                        onSubmit={(e) => {
                          e.preventDefault();
                          void submit();
                        }}
                      >
                        <div className="flex gap-4">
                          <div className="h-20 w-24 shrink-0 overflow-hidden rounded-md bg-ink-800">
                            <img src={target.image} alt="" className="h-full w-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="eyebrow text-coral-600">Personalised quote</p>
                            <p className="mt-1 font-display text-xl font-semibold leading-tight text-ink-900">{target.title}</p>
                            <p className="mt-1 text-[13px] text-ink-500">
                              {target.duration} · {target.neighbourhood}
                            </p>
                          </div>
                        </div>

                        {hasSavedDraft && (
                          <div className="mt-5 flex items-center justify-between gap-3 rounded-md bg-mango-100 px-4 py-3 text-[13px] text-ink-800">
                            <span className="flex items-center gap-2">
                              <PencilLine size={14} className="text-mango-500" />
                              Draft saved on this device — not sent yet.
                            </span>
                            <button type="button" onClick={discardDraft} className="btn-text !text-[12px]">
                              Discard
                            </button>
                          </div>
                        )}

                        <fieldset className="mt-8">
                          <legend className="flex items-center gap-3 font-display text-xl font-semibold text-ink-900">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-900 font-sans text-[12px] font-bold text-cream-50">1</span>
                            When & who
                          </legend>
                          <div className="mt-4">
                            <p id="q-date-label" className="field-label">Preferred date</p>
                            <DatePicker
                              id="q-date"
                              dataField="date"
                              value={draft.date}
                              min={todayISO()}
                              onChange={(v) => update('date', v)}
                              invalid={!!errors.date}
                              describedBy={['q-date-label', errors.date ? 'q-date-err' : ''].filter(Boolean).join(' ')}
                            />
                            {errors.date && <p id="q-date-err" className="field-error" role="alert">{errors.date}</p>}
                          </div>

                          <div className="mt-6">
                            <p id="q-window-label" className="field-label">
                              Time of day <span className="font-normal text-ink-500">— roughly when you’d like to start</span>
                            </p>
                            <TimeWindowPicker
                              value={draft.timeWindow}
                              onChange={(v) => update('timeWindow', v)}
                              invalid={!!errors.timeWindow}
                              errorId={errors.timeWindow ? 'q-window-err' : undefined}
                            />
                            {errors.timeWindow && <p id="q-window-err" className="field-error" role="alert">{errors.timeWindow}</p>}
                          </div>

                          <p className="field-label mt-6">Who’s coming?</p>
                          <div className="grid grid-cols-2 gap-3 rounded-xl border border-ink-900/10 bg-white p-4 outline-none" data-field="travellers" tabIndex={-1}>
                            <Stepper label="Adults" hint="12 and over" value={draft.adults} min={1} max={20} onChange={(v) => update('adults', v)} />
                            <Stepper label="Children" hint="Under 12" value={draft.children} min={0} max={12} onChange={(v) => update('children', v)} />
                          </div>
                          {errors.travellers && <p className="field-error" role="alert">{errors.travellers}</p>}

                          <div className="mt-6">
                            <label htmlFor="q-notes" className="field-label">
                              Anything we should know?
                              <span className="ml-1 font-normal text-ink-500">(optional)</span>
                            </label>
                            <textarea
                              id="q-notes"
                              rows={3}
                              maxLength={2000}
                              value={draft.notes}
                              onChange={(e) => update('notes', e.target.value)}
                              placeholder="A birthday, food needs, mobility, the pace you enjoy, first time in India…"
                              className="field-input resize-y"
                            />
                          </div>
                        </fieldset>

                        <fieldset className="mt-10">
                          <legend className="flex items-center gap-3 font-display text-xl font-semibold text-ink-900">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-900 font-sans text-[12px] font-bold text-cream-50">2</span>
                            Where should we reply?
                          </legend>
                          <div className="mt-4 space-y-4">
                            <Field id="q-name" label="Full name" error={errors.name}>
                              <input
                                id="q-name"
                                data-field="name"
                                type="text"
                                autoComplete="name"
                                value={draft.name}
                                onChange={(e) => update('name', e.target.value)}
                                aria-invalid={!!errors.name}
                                aria-describedby={errors.name ? 'q-name-err' : undefined}
                                className={`field-input ${errors.name ? 'field-input-error' : ''}`}
                              />
                            </Field>
                            <Field id="q-email" label="Email" error={errors.email}>
                              <input
                                id="q-email"
                                data-field="email"
                                type="email"
                                inputMode="email"
                                autoComplete="email"
                                value={draft.email}
                                onChange={(e) => update('email', e.target.value)}
                                aria-invalid={!!errors.email}
                                aria-describedby={errors.email ? 'q-email-err' : undefined}
                                className={`field-input ${errors.email ? 'field-input-error' : ''}`}
                              />
                            </Field>
                            <Field id="q-phone" label="Phone / WhatsApp" optional error={errors.phone}>
                              <input
                                id="q-phone"
                                data-field="phone"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                value={draft.phone}
                                onChange={(e) => update('phone', e.target.value)}
                                placeholder="+44 7700 900000"
                                aria-invalid={!!errors.phone}
                                aria-describedby={errors.phone ? 'q-phone-err' : undefined}
                                className={`field-input ${errors.phone ? 'field-input-error' : ''}`}
                              />
                            </Field>
                          </div>
                        </fieldset>

                        {errors.form && (
                          <p className="mt-6 rounded-md bg-coral-50 p-4 text-[14px] leading-relaxed text-coral-800" role="alert">
                            {errors.form}
                          </p>
                        )}

                        <div className="sticky bottom-0 z-10 -mx-5 mt-8 border-t hairline bg-cream-50/95 px-5 pb-5 pt-4 backdrop-blur sm:-mx-7 sm:px-7">
                        <button type="submit" disabled={sending} className="btn-primary w-full" aria-busy={sending}>
                          {sending ? (
                            <>
                              <Spinner /> Sending your request…
                            </>
                          ) : (
                            <>
                              Request personalised quote <Send size={15} />
                            </>
                          )}
                        </button>
                        <p className="mt-2.5 text-center text-[12px] leading-relaxed text-ink-500">
                          Asking commits you to nothing. The Concierge replies within one working day.
                        </p>
                        </div>
                      </form>
                    )}
                  </motion.div>
                )}

                {tab === 'history' && (
                  <motion.div
                    key="history"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <EnquiryHistory onNavigate={onClose} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ── Pieces ────────────────────────────────────────────────────────── */

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`relative whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors min-[360px]:px-4 ${active ? 'text-cream-50' : 'text-ink-600 hover:text-ink-900'}`}
    >
      {active && (
        <motion.span layoutId="drawer-tab" className="absolute inset-0 rounded-full bg-ink-900" transition={{ duration: 0.4, ease: EASE }} />
      )}
      <span className="relative">{children}</span>
    </button>
  );
}

/** Time windows as cards: one tap, clear selected state, arrow keys move between them (radio group). */
function TimeWindowPicker({ value, onChange, invalid, errorId }: { value: string; onChange: (v: string) => void; invalid: boolean; errorId?: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = TIME_WINDOWS.findIndex((w) => w.value === value);
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const n = (i + delta + TIME_WINDOWS.length) % TIME_WINDOWS.length;
    onChange(TIME_WINDOWS[n].value);
    refs.current[n]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-labelledby="q-window-label"
      aria-describedby={errorId}
      aria-invalid={invalid}
      data-field="timeWindow"
      tabIndex={-1}
      className={`grid grid-cols-2 gap-2.5 rounded-xl outline-none ${invalid ? 'ring-2 ring-coral-600/40 ring-offset-4 ring-offset-cream-50' : ''}`}
    >
      {TIME_WINDOWS.map((w, i) => {
        const on = w.value === value;
        const Icon = w.icon;
        return (
          <button
            key={w.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on || (current === -1 && i === 0) ? 0 : -1}
            onClick={() => onChange(w.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={`relative flex min-h-[60px] items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-300 ease-soft active:scale-[0.98] ${
              i === TIME_WINDOWS.length - 1 ? 'col-span-2' : ''
            } ${on ? 'border-ink-900 bg-ink-900 text-cream-50 shadow-card' : 'border-ink-900/12 bg-white text-ink-800 hover:border-ink-900/35'}`}
          >
            <Icon size={18} className={`shrink-0 ${on ? 'text-mango-300' : 'text-coral-500'}`} aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-[14px] font-semibold leading-tight">{w.name}</span>
              <span className={`mt-0.5 block text-[12px] leading-tight ${on ? 'text-cream-200/75' : 'text-ink-500'}`}>{w.hours}</span>
            </span>
            {on && (
              <motion.span
                layoutId="time-window-check"
                className="ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-coral-500"
                transition={{ duration: 0.35, ease: EASE }}
                aria-hidden="true"
              >
                <Check size={12} strokeWidth={3} className="text-white" />
              </motion.span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function Field({ id, label, optional, error, children }: { id: string; label: string; optional?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {optional && <span className="ml-1 font-normal text-ink-500">(optional)</span>}
      </label>
      {children}
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </div>
  );
}

export function Stepper({
  label, hint, value, min, max, onChange,
}: { label: string; hint?: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div>
      <span className="field-label !mb-0 flex items-center gap-1.5">
        <Users size={14} className="text-coral-500" aria-hidden="true" />
        {label}
      </span>
      <span className="mb-2.5 block text-[12px] text-ink-500">{hint ?? '\u00a0'}</span>
      <div className="flex items-center gap-2" role="group" aria-label={hint ? `${label} (${hint})` : label}>
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-900/15 text-ink-800 transition-all hover:border-coral-500 hover:text-coral-600 active:scale-95 disabled:opacity-30"
          aria-label={`Fewer ${label.toLowerCase()}`}
        >
          <Minus size={14} />
        </button>
        <span className="w-8 text-center font-display text-xl font-semibold tabular-nums text-ink-900" aria-live="polite">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-900/15 text-ink-800 transition-all hover:border-coral-500 hover:text-coral-600 active:scale-95 disabled:opacity-30"
          aria-label={`More ${label.toLowerCase()}`}
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}

function SuccessPanel({ record, onClose, onViewHistory }: { record: SubmittedEnquiry; onClose: () => void; onViewHistory: () => void }) {
  return (
    <div className="flex flex-col items-center py-8 text-center">
      <motion.span
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-peacock-100 text-peacock-600"
      >
        <CheckCircle2 size={32} />
      </motion.span>
      <h3 className="mt-6 font-display text-3xl font-semibold text-ink-900">Request received</h3>
      <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-ink-600">
        Thank you, {record.name.split(' ')[0]}. We will reply to <strong className="font-semibold text-ink-900">{record.email}</strong> within one working day.
      </p>
      <ReferenceBadge reference={record.reference} className="mt-6" />
      <p className="mt-3 text-[12px] text-ink-500">Saved under “Your enquiries” on this device.</p>
      <div className="mt-8 flex w-full flex-col gap-3">
        <button onClick={onViewHistory} className="btn-secondary w-full">
          View your enquiries
        </button>
        <button onClick={onClose} className="btn-dark w-full">
          Done
        </button>
      </div>
    </div>
  );
}

export function ReferenceBadge({ reference, className = '' }: { reference: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable — the reference is still visible to copy by hand.
    }
  };
  return (
    <div className={`inline-flex items-center gap-1 rounded-full bg-ink-900 py-1 pl-5 pr-1 text-cream-50 ${className}`}>
      <span className="text-[11px] uppercase tracking-[0.18em] text-cream-200/60">Ref</span>
      <span className="ml-1 font-mono text-[15px] font-semibold tracking-wider">{reference}</span>
      <button
        type="button"
        onClick={copy}
        className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
        aria-label={copied ? 'Reference copied' : `Copy reference ${reference}`}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
    </div>
  );
}

/** Drafts and submitted enquiries, clearly separated. Shared by the drawer and My Plans. */
export function EnquiryHistory({ onNavigate, compact = true }: { onNavigate?: () => void; compact?: boolean }) {
  const { submitted, quoteDrafts, plans } = useLocalData();
  const draftCount = quoteDrafts.length + plans.length;

  return (
    <div className="space-y-8">
      <section aria-labelledby="hist-sent">
        <h3 id="hist-sent" className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink-500">
          <Send size={13} /> Sent enquiries
          <span className="tabular-nums">({submitted.length})</span>
        </h3>
        {submitted.length === 0 ? (
          <EmptyNote icon={<Inbox size={22} />} text="Nothing sent yet. When an enquiry is received, its reference appears here." />
        ) : (
          <ul className="mt-3 space-y-2">
            {submitted.slice(0, compact ? 6 : undefined).map((s) => (
              <SubmittedRow key={s.reference} s={s} onNavigate={onNavigate} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="hist-drafts">
        <h3 id="hist-drafts" className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink-500">
          <PencilLine size={13} /> Unsent drafts
          <span className="tabular-nums">({draftCount})</span>
        </h3>
        <p className="mt-1 text-[12px] text-ink-500">Saved on this device only — these have not been sent to us.</p>
        {draftCount === 0 ? (
          <EmptyNote icon={<PencilLine size={22} />} text="No drafts. Anything you start is saved here automatically." />
        ) : (
          <ul className="mt-3 space-y-2">
            {quoteDrafts.map((q) => (
              <li key={q.targetPath} className="flex items-center justify-between gap-3 rounded-md border border-dashed border-ink-900/20 bg-white/60 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-ink-900">{q.walkTitle || 'Quote request'}</p>
                  <p className="text-[12px] text-ink-500">Quote draft · edited {relativeTime(q.updatedAt)}</p>
                </div>
                <Link to={`${q.targetPath}?quote=open`} onClick={onNavigate} className="btn-text shrink-0">
                  Resume <ArrowRight size={13} />
                </Link>
              </li>
            ))}
            {plans.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 rounded-md border border-dashed border-ink-900/20 bg-white/60 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-ink-900">Custom plan</p>
                  <p className="text-[12px] text-ink-500">Builder draft · step {p.step + 1} of 5 · edited {relativeTime(p.updatedAt)}</p>
                </div>
                <Link to={`/plan?plan=${p.id}`} onClick={onNavigate} className="btn-text shrink-0">
                  Resume <ArrowRight size={13} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {compact && (
        <Link to="/plans" onClick={onNavigate} className="btn-secondary w-full">
          Manage everything in My Plans <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

function SubmittedRow({ s, onNavigate }: { s: SubmittedEnquiry; onNavigate?: () => void }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <li className="rounded-md bg-white px-4 py-3 ring-1 ring-ink-900/[0.07]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[14px] font-semibold tracking-wider text-coral-600">{s.reference}</p>
          <p className="mt-0.5 truncate text-[14px] font-medium text-ink-900">
            {s.targetPath ? (
              <Link to={s.targetPath} onClick={onNavigate} className="hover:underline">
                {s.title}
              </Link>
            ) : (
              s.title
            )}
          </p>
          <p className="text-[12px] text-ink-500">
            Sent {new Date(s.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
            {s.date && ` · for ${formatDate(s.date)}`} · {s.travellers} traveller{s.travellers === 1 ? '' : 's'}
            {s.legacy && ' · earlier site version'}
          </p>
        </div>
        {confirming ? (
          <span className="flex shrink-0 items-center gap-2">
            <button onClick={() => removeSubmitted(s.reference)} className="btn-text !text-coral-700">Remove</button>
            <button onClick={() => setConfirming(false)} className="btn-text">Keep</button>
          </span>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-ink-900/5 hover:text-coral-600"
            aria-label={`Remove ${s.reference} from this device`}
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </li>
  );
}

function EmptyNote({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-md bg-cream-100 px-4 py-4 text-[13px] leading-relaxed text-ink-500">
      <span className="text-ink-500/50">{icon}</span>
      {text}
    </div>
  );
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diff)) return 'recently';
  const m = Math.round(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
