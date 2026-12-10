import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft, ArrowRight, Check, CalendarDays, Sun, Sunset, Moon, Sunrise, Users, Minus, Plus, X, PencilLine,
  RotateCcw, Trash2, Compass, Send, Save, Lightbulb, MailCheck,
} from 'lucide-react';
import { Link, useRouter } from '@/lib/router';
import { Spinner } from '@/components/shared';
import VoiceCapture from '@/components/VoiceCapture';
import PreferenceEditor from '@/components/PreferenceEditor';
import { ReferenceBadge, formatDate } from '@/components/QuoteDrawer';
import { toast } from '@/components/Toaster';
import { EASE, FadeUp, MaskedText } from '@/components/motion';
import { experiences } from '@/data/experiences';
import type { Experience } from '@/data/experiences';
import { themes, getTheme, suggestPairings } from '@/data/themes';
import { occasions, timeOptions, STEPS, validateStep, firstInvalidStep, todayISO } from '@/lib/enquiry';
import type { StepErrors } from '@/lib/enquiry';
import {
  addSubmitted, blankPlan, deletePlan, ensureActivePlan, getActivePlanId, getPlan, loadPlans, newId, planHasContent,
  savePlan, setActivePlanId, lastKnownContact,
} from '@/lib/storage';
import type { PlanDraft, SubmittedEnquiry } from '@/lib/storage';
import { submitEnquiry } from '@/lib/submit';
import { timingToTimeOfDay } from '@/lib/interpret';
import { planInterestIds } from '@/lib/planActions';
import type { VoicePreferences } from '@/lib/interpret';

const TIME_ICONS: Record<string, typeof Sun> = { morning: Sunrise, afternoon: Sun, evening: Sunset, night: Moon };
const uniq = <T,>(a: T[]) => [...new Set(a)];

/** Decide which plan to open from the URL, without ever losing an existing draft. */
function resolvePlan(query: URLSearchParams): { plan: PlanDraft; incomingThemes: string[] } {
  const planParam = query.get('plan');
  const expParam = query.get('experience');
  const themeParam = query.get('themes');

  let plan: PlanDraft | null = planParam ? getPlan(planParam) : null;

  if (!plan && expParam) {
    const exp = experiences.find((e) => e.slug === expParam);
    if (exp) {
      plan =
        loadPlans().find((p) => p.experienceSlug === exp.slug) ??
        savePlan(blankPlan({ experienceSlug: exp.slug, themes: themes.filter((t) => t.experienceSlugs[0] === exp.slug).map((t) => t.id).slice(0, 2) }));
    }
  }
  if (!plan) plan = ensureActivePlan();

  const incoming = themeParam ? themeParam.split(',').map((s) => s.trim()).filter((s) => !!getTheme(s)) : [];
  const addedThemes = incoming.filter((t) => !plan!.themes.includes(t));
  if (addedThemes.length) plan = { ...plan, themes: [...plan.themes, ...addedThemes], step: Math.max(plan.step, plan.occasion ? 1 : 0) };

  setActivePlanId(plan.id);
  return { plan: savePlan(plan), incomingThemes: incoming };
}

type SubmitState = 'idle' | 'submitting' | 'error';

export default function Plan() {
  const { query, navigate } = useRouter();
  const [initial] = useState(() => resolvePlan(query));
  const [plan, setPlan] = useState<PlanDraft>(initial.plan);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<StepErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [submitError, setSubmitError] = useState('');
  const [done, setDone] = useState<SubmittedEnquiry | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const inFlight = useRef(false);
  const builderRef = useRef<HTMLDivElement>(null);
  const wantsVoice = query.get('voice') === '1';

  const preselected: Experience | undefined = experiences.find((e) => e.slug === plan.experienceSlug);

  // Tidy the URL once (so reloads don't re-apply ?themes=…), and confirm anything we pre-filled.
  const mountedOnce = useRef(false);
  useEffect(() => {
    if (mountedOnce.current) return;
    mountedOnce.current = true;
    navigate(`/plan?plan=${initial.plan.id}${wantsVoice ? '&voice=1' : ''}`, { replace: true });
    if (initial.incomingThemes.length) {
      const names = initial.incomingThemes.map((t) => getTheme(t)?.title).filter(Boolean);
      toast({ title: `${names.length} theme${names.length === 1 ? '' : 's'} added to your plan`, body: names.join(' · ') });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resume a different plan if the URL changes while we're on this page (e.g. from My Plans).
  const planParam = query.get('plan');
  useEffect(() => {
    if (!planParam || planParam === plan.id) return;
    const other = getPlan(planParam);
    if (other) {
      setActivePlanId(other.id);
      setPlan(other);
      setErrors({});
      setDone(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planParam]);

  // Autosave every change.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (done) return;
    savePlan(plan);
    setSavedAt(Date.now());
  }, [plan, done]);

  const set = <K extends keyof PlanDraft>(key: K, value: PlanDraft[K]) => {
    setPlan((p) => ({ ...p, [key]: value }));
    setErrors((e) => {
      const next = { ...e };
      delete next[key as keyof StepErrors];
      if (key === 'themes' || key === 'activities' || key === 'ideas') delete next.interests;
      return next;
    });
    setSubmitError('');
  };

  const goTo = (s: number) => {
    setDir(s > plan.step ? 1 : -1);
    setPlan((p) => ({ ...p, step: s }));
    setErrors({});
    window.requestAnimationFrame(() => builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const next = () => {
    const e = validateStep(plan.step, plan);
    setErrors(e);
    if (Object.keys(e).length === 0) goTo(Math.min(plan.step + 1, STEPS.length - 1));
    else focusFirstError();
  };

  const focusFirstError = () =>
    window.requestAnimationFrame(() => builderRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-error="true"]')?.focus());

  /* ── Voice / text preferences → plan ─────────────────── */
  const applyPreferences = (v: VoicePreferences) => {
    setPlan((p) => ({
      ...p,
      themes: uniq([...p.themes, ...v.themeIds]),
      ideas: uniq([...p.ideas, ...v.activities]),
      timeOfDay: v.timing ? timingToTimeOfDay(v.timing) : p.timeOfDay,
      travellers: v.travellers ?? p.travellers,
      preferences: {
        timing: v.timing || p.preferences.timing,
        duration: v.duration || p.preferences.duration,
        pace: v.pace || p.preferences.pace,
        party: v.party || p.preferences.party,
        neighbourhoods: uniq([...p.preferences.neighbourhoods, ...v.neighbourhoods]),
        dietary: uniq([...p.preferences.dietary, ...v.dietary]),
        accessibility: uniq([...p.preferences.accessibility, ...v.accessibility]),
      },
    }));
    setErrors({});
    toast({ title: 'Your preferences are applied', body: 'Review them in the steps below — everything stays editable.' });
  };

  /* ── Submit ──────────────────────────────────────────── */
  const submit = async () => {
    if (inFlight.current || submitState === 'submitting') return;
    const bad = firstInvalidStep(plan);
    if (bad >= 0) {
      goTo(bad);
      setErrors(validateStep(bad, plan));
      focusFirstError();
      return;
    }
    inFlight.current = true;
    setSubmitState('submitting');
    setSubmitError('');

    const id = plan.pendingId || newId();
    const pending = savePlan({ ...plan, pendingId: id });
    setPlan(pending);

    const pr = plan.preferences;
    const themeTitles = plan.themes.map((t) => getTheme(t)?.title).filter(Boolean) as string[];
    const notes = [
      plan.notes.trim(),
      themeTitles.length && `Themes: ${themeTitles.join(', ')}`,
      plan.activities.length && `Planned activities: ${plan.activities.map((a) => a.title).join(', ')}`,
      plan.ideas.length && `Activity ideas: ${plan.ideas.join(', ')}`,
      pr.duration && `Duration: ${pr.duration}`,
      pr.pace && `Pace: ${pr.pace}`,
      pr.party && `Travelling as: ${pr.party}`,
      pr.neighbourhoods.length && `Neighbourhoods: ${pr.neighbourhoods.join(', ')}`,
      pr.dietary.length && `Dietary: ${pr.dietary.join(', ')}`,
      pr.accessibility.length && `Accessibility: ${pr.accessibility.join(', ')}`,
    ].filter(Boolean).join('\n');

    const result = await submitEnquiry({
      id,
      occasion: plan.occasion,
      interests: planInterestIds(plan),
      preferredDate: plan.date,
      timeOfDay: plan.timeOfDay,
      travellers: plan.travellers,
      name: plan.name,
      email: plan.email,
      phone: plan.phone,
      notes,
      interestedExperience: preselected?.title ?? '',
    });

    inFlight.current = false;
    if (!result.ok) {
      setSubmitState('error');
      setSubmitError(result.message);
      return;
    }

    const record: SubmittedEnquiry = {
      id: result.id,
      reference: result.reference,
      submittedAt: new Date().toISOString(),
      source: 'builder',
      title: preselected?.title ?? (themeTitles.length ? `Custom day: ${themeTitles.slice(0, 3).join(', ')}` : 'Custom Mumbai day'),
      date: plan.date,
      timeOfDay: timeOptions.find((t) => t.value === plan.timeOfDay)?.label ?? '',
      travellers: plan.travellers,
      name: plan.name.trim(),
      email: plan.email.trim(),
      themes: plan.themes,
      targetPath: preselected ? `/experiences/${preselected.slug}` : '',
    };
    addSubmitted(record);
    deletePlan(plan.id);
    setSubmitState('idle');
    setDone(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startFresh = () => {
    const fresh = savePlan(blankPlan());
    setActivePlanId(fresh.id);
    setPlan(fresh);
    setErrors({});
    setDone(null);
    setConfirmDiscard(false);
    navigate(`/plan?plan=${fresh.id}`, { replace: true });
  };

  const discard = () => {
    deletePlan(plan.id);
    toast({ title: 'Plan discarded', tone: 'info' });
    startFresh();
  };

  if (done) return <Confirmation record={done} onNew={startFresh} />;

  const otherDrafts = loadPlans().filter((p) => p.id !== plan.id && planHasContent(p)).length;

  return (
    <div className="min-h-screen bg-cream-100 pt-[72px]">
      {/* ── Header ─────────────────────────────────────────── */}
      <section className="container-bx max-w-5xl pb-10 pt-14 lg:pt-20">
        <FadeUp>
          <p className="eyebrow text-coral-600">{preselected ? `Planning around ${preselected.title}` : 'Plan an experience'}</p>
        </FadeUp>
        <MaskedText
          className="mt-4 max-w-3xl font-display text-display-lg font-semibold text-ink-900"
          segments={
            preselected
              ? ['Shape your ', { text: preselected.title, className: 'italic font-light text-coral-500' }, ' day.']
              : ['Design your ', { text: 'perfect', className: 'italic font-light text-coral-500' }, ' Mumbai day.']
          }
        />
        <FadeUp delay={0.4}>
          <p className="lede mt-5 max-w-xl">
            A few taps, about two minutes. It saves as you go, so you can leave and come back — nothing is sent until you
            say so.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-500">
            <span className="inline-flex items-center gap-1.5" aria-live="polite">
              <Save size={14} className="text-peacock-500" />
              {!planHasContent(plan) ? 'Autosave is on — progress is kept on this device' : savedAt ? 'Draft saved on this device' : 'Resumed your saved draft'}
            </span>
            {otherDrafts > 0 && (
              <Link to="/plans" className="link-underline text-ink-700">
                {otherDrafts} other saved plan{otherDrafts === 1 ? '' : 's'}
              </Link>
            )}
            {planHasContent(plan) && (
              <button onClick={startFresh} className="btn-text">
                <RotateCcw size={13} /> Start a new plan
              </button>
            )}
          </div>
        </FadeUp>
      </section>

      <div className="container-bx max-w-5xl pb-24">
        {/* ── Voice / text assistant ───────────────────────── */}
        <FadeUp delay={0.55}>
          <VoiceCapture onApply={applyPreferences} autoFocus={wantsVoice} />
        </FadeUp>

        {/* ── Builder ─────────────────────────────────────── */}
        <div ref={builderRef} className="scroll-mt-24 pt-14">
          <Progress step={plan.step} onJump={(i) => i < plan.step && goTo(i)} />

          <div className="mt-8 overflow-hidden rounded-xl bg-white shadow-card">
            <div className="relative p-6 sm:p-10">
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                <motion.div
                  key={plan.step}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({ opacity: 0, x: d * 40 }),
                    center: { opacity: 1, x: 0 },
                    exit: (d: number) => ({ opacity: 0, x: d * -40 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  {plan.step === 0 && <StepOccasion plan={plan} set={set} errors={errors} />}
                  {plan.step === 1 && <StepInterests plan={plan} set={set} errors={errors} />}
                  {plan.step === 2 && <StepWhen plan={plan} set={set} errors={errors} />}
                  {plan.step === 3 && <StepDetails plan={plan} set={set} errors={errors} />}
                  {plan.step === 4 && <StepReview plan={plan} preselected={preselected} onEdit={goTo} />}
                </motion.div>
              </AnimatePresence>
            </div>

            {submitError && (
              <p className="mx-6 mb-2 rounded-md bg-coral-50 p-4 text-[14px] leading-relaxed text-coral-800 sm:mx-10" role="alert">
                {submitError}
              </p>
            )}

            <div className="flex items-center justify-between gap-4 border-t hairline bg-cream-50/60 px-6 py-5 sm:px-10">
              <button onClick={() => goTo(Math.max(plan.step - 1, 0))} disabled={plan.step === 0} className="btn-secondary !px-5">
                <ArrowLeft size={16} /> <span className="hidden sm:inline">Back</span>
              </button>
              <span className="text-[13px] tabular-nums text-ink-500">
                Step {plan.step + 1} of {STEPS.length}
              </span>
              {plan.step < STEPS.length - 1 ? (
                <button onClick={next} className="btn-primary">
                  Continue <ArrowRight size={16} strokeWidth={2.4} />
                </button>
              ) : (
                <button onClick={() => void submit()} disabled={submitState === 'submitting'} aria-busy={submitState === 'submitting'} className="btn-primary">
                  {submitState === 'submitting' ? (
                    <>
                      <Spinner /> Sending…
                    </>
                  ) : (
                    <>
                      {submitState === 'error' ? 'Try again' : 'Send enquiry'} <Send size={15} />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {planHasContent(plan) && (
            <div className="mt-6 flex justify-end text-[13px]">
              {confirmDiscard ? (
                <span className="flex items-center gap-3 rounded-full bg-white px-4 py-2 shadow-soft">
                  Discard this plan for good?
                  <button onClick={discard} className="btn-text !text-coral-700">Discard</button>
                  <button onClick={() => setConfirmDiscard(false)} className="btn-text">Keep it</button>
                </span>
              ) : (
                <button onClick={() => setConfirmDiscard(true)} className="btn-text">
                  <Trash2 size={13} /> Discard this plan
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Progress ─────────────────────────────────────────────────────── */

function Progress({ step, onJump }: { step: number; onJump: (i: number) => void }) {
  return (
    <ol className="grid grid-cols-5 gap-2" aria-label="Progress">
      {STEPS.map((label, i) => {
        const state = i < step ? 'done' : i === step ? 'current' : 'todo';
        return (
          <li key={label}>
            <button
              type="button"
              onClick={() => onJump(i)}
              disabled={i >= step}
              aria-current={state === 'current' ? 'step' : undefined}
              aria-label={`Step ${i + 1}: ${label}${state === 'done' ? ' (completed — edit)' : ''}`}
              className="group w-full text-left disabled:cursor-default"
            >
              <span className="relative block h-[3px] overflow-hidden rounded-full bg-ink-900/10">
                <motion.span
                  className="absolute inset-y-0 left-0 rounded-full bg-coral-500"
                  initial={false}
                  animate={{ width: state === 'todo' ? '0%' : '100%', backgroundColor: state === 'done' ? '#1D7A6C' : '#FF5A3C' }}
                  transition={{ duration: 0.6, ease: EASE }}
                />
              </span>
              <span className={`mt-2.5 hidden items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] sm:flex ${state === 'todo' ? 'text-ink-500/60' : 'text-ink-900'}`}>
                {state === 'done' && <Check size={12} className="text-peacock-500" strokeWidth={3} />}
                <span className={state === 'done' ? 'group-hover:underline' : ''}>{label}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/* ── Steps ─────────────────────────────────────────────────────────── */

type StepProps = {
  plan: PlanDraft;
  set: <K extends keyof PlanDraft>(k: K, v: PlanDraft[K]) => void;
  errors: StepErrors;
};

function StepHeading({ index, children, sub }: { index: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <div>
      <p className="section-index">{index}</p>
      <h2 className="mt-1 font-display text-[1.9rem] font-semibold leading-tight text-ink-900 sm:text-4xl">{children}</h2>
      {sub && <p className="mt-2 text-[15px] text-ink-600">{sub}</p>}
    </div>
  );
}

function ErrorText({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error" role="alert">
      {message}
    </p>
  );
}

function StepOccasion({ plan, set, errors }: StepProps) {
  return (
    <div>
      <StepHeading index="01" sub="This helps us pitch the day right.">What brings you to Mumbai?</StepHeading>
      <div className="mt-8 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Occasion" aria-describedby={errors.occasion ? 'occasion-err' : undefined}>
        {occasions.map((o, i) => {
          const active = plan.occasion === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              data-error={i === 0 && !!errors.occasion}
              onClick={() => set('occasion', o.value)}
              className={`group flex items-start justify-between gap-4 rounded-lg border p-5 text-left transition-all duration-300 ease-soft ${
                active ? 'border-ink-900 bg-ink-900 text-cream-50' : 'border-ink-900/12 bg-cream-50 hover:border-ink-900/40'
              }`}
            >
              <span>
                <span className={`block font-display text-lg font-semibold ${active ? 'text-white' : 'text-ink-900'}`}>{o.label}</span>
                <span className={`mt-1 block text-[13px] ${active ? 'text-cream-200/70' : 'text-ink-500'}`}>{o.detail}</span>
              </span>
              <span className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${active ? 'border-coral-500 bg-coral-500' : 'border-ink-900/25'}`}>
                {active && <Check size={11} strokeWidth={3.5} className="text-white" />}
              </span>
            </button>
          );
        })}
      </div>
      <ErrorText id="occasion-err" message={errors.occasion} />
    </div>
  );
}

function StepInterests({ plan, set, errors }: StepProps) {
  const toggle = (id: string) =>
    set('themes', plan.themes.includes(id) ? plan.themes.filter((t) => t !== id) : [...plan.themes, id]);
  const pairs = suggestPairings(plan.themes).slice(0, 3);

  return (
    <div>
      <StepHeading index="02" sub="Pick as many as you like — we’ll weave them into one day.">What are you curious about?</StepHeading>

      <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4" role="group" aria-label="Mumbai themes" aria-describedby={errors.interests ? 'interests-err' : undefined}>
        {themes.map((t, i) => {
          const active = plan.themes.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              data-error={i === 0 && !!errors.interests}
              onClick={() => toggle(t.id)}
              className={`group relative flex items-center gap-3 overflow-hidden rounded-lg border p-2 pr-3 text-left transition-all duration-300 ${
                active ? 'border-ink-900 bg-ink-900 text-cream-50' : 'border-ink-900/10 bg-cream-50 hover:border-ink-900/35'
              }`}
            >
              <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md">
                <img src={t.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                {active && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 flex items-center justify-center bg-coral-500/80">
                    <Check size={16} strokeWidth={3} className="text-white" />
                  </motion.span>
                )}
              </span>
              <span className="text-[13px] font-semibold leading-tight">{t.title}</span>
            </button>
          );
        })}
      </div>
      <ErrorText id="interests-err" message={errors.interests} />

      <AnimatePresence initial={false}>
        {pairs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-6 flex flex-wrap items-center gap-2 rounded-lg bg-mango-100/70 p-4">
              <span className="mr-1 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink-700">
                <Lightbulb size={13} className="text-mango-500" /> Pairs well
              </span>
              {pairs.map((p) => (
                <button key={p.theme.id} type="button" onClick={() => toggle(p.theme.id)} title={p.reason} className="chip !py-1.5 !text-[13px]">
                  <Plus size={12} /> {p.theme.title}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-10 border-t hairline pt-8">
        <h3 className="font-display text-xl font-semibold text-ink-900">Places & experiences you’ve added</h3>
        {plan.activities.length === 0 && plan.ideas.length === 0 ? (
          <p className="mt-2 text-[14px] text-ink-500">
            Nothing yet — that’s fine.{' '}
            <Link to="/discover" className="link-underline text-ink-800">
              <Compass size={13} /> Explore the themes
            </Link>{' '}
            and tap “Add to My Plan” on anything you like.
          </p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            <AnimatePresence initial={false}>
              {plan.activities.map((a) => (
                <motion.li key={a.key} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                  <span className="tag !bg-cream-200 !py-1.5 !pl-3 !pr-1.5 !text-[13px]">
                    <span className="text-ink-500">{getTheme(a.themeId)?.title.split(' & ')[0]} ·</span> {a.title}
                    <button type="button" onClick={() => set('activities', plan.activities.filter((x) => x.key !== a.key))} className="ml-1 flex h-6 w-6 items-center justify-center rounded-full hover:bg-ink-900 hover:text-white" aria-label={`Remove ${a.title}`}>
                      <X size={12} />
                    </button>
                  </span>
                </motion.li>
              ))}
              {plan.ideas.map((idea) => (
                <motion.li key={`idea-${idea}`} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                  <span className="tag !bg-cream-200 !py-1.5 !pl-3 !pr-1.5 !text-[13px]">
                    <span className="text-ink-500">Idea ·</span> {idea}
                    <button type="button" onClick={() => set('ideas', plan.ideas.filter((x) => x !== idea))} className="ml-1 flex h-6 w-6 items-center justify-center rounded-full hover:bg-ink-900 hover:text-white" aria-label={`Remove ${idea}`}>
                      <X size={12} />
                    </button>
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}

function StepWhen({ plan, set, errors }: StepProps) {
  const pr = plan.preferences;
  const asVoice: VoicePreferences = {
    themeIds: [], activities: plan.ideas, timing: pr.timing, duration: pr.duration, travellers: null, party: pr.party,
    neighbourhoods: pr.neighbourhoods, dietary: pr.dietary, accessibility: pr.accessibility, pace: pr.pace,
  };
  return (
    <div>
      <StepHeading index="03" sub="A rough date is fine — we’ll fine-tune it together.">When — and how — do you want it?</StepHeading>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <div>
          <label htmlFor="date" className="field-label">
            <CalendarDays size={15} className="mr-1.5 inline text-coral-500" />
            Preferred date
          </label>
          <input
            id="date"
            type="date"
            min={todayISO()}
            value={plan.date}
            onChange={(e) => set('date', e.target.value)}
            aria-invalid={!!errors.date}
            aria-describedby={errors.date ? 'date-err' : undefined}
            className={`field-input ${errors.date ? 'field-input-error' : ''}`}
          />
          <ErrorText id="date-err" message={errors.date} />
        </div>

        <fieldset>
          <legend className="field-label">Part of the day</legend>
          <div className="grid grid-cols-2 gap-2.5" aria-describedby={errors.timeOfDay ? 'tod-err' : undefined}>
            {timeOptions.map((t, i) => {
              const active = plan.timeOfDay === t.value;
              const Icon = TIME_ICONS[t.value] ?? Sun;
              return (
                <button
                  key={t.value}
                  type="button"
                  aria-pressed={active}
                  data-error={i === 0 && !!errors.timeOfDay}
                  onClick={() => set('timeOfDay', t.value)}
                  className={`flex items-center gap-3 rounded-lg border p-3.5 text-left transition-all duration-300 ${
                    active ? 'border-ink-900 bg-ink-900 text-cream-50' : 'border-ink-900/10 bg-cream-50 hover:border-ink-900/35'
                  }`}
                >
                  <Icon size={20} className={active ? 'text-mango-300' : 'text-ink-500'} />
                  <span>
                    <span className="block text-[14px] font-semibold">{t.label}</span>
                    <span className={`block text-[12px] ${active ? 'text-cream-200/65' : 'text-ink-500'}`}>{t.detail}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <ErrorText id="tod-err" message={errors.timeOfDay} />
        </fieldset>
      </div>

      <div className="mt-10 border-t hairline pt-8">
        <h3 className="font-display text-2xl font-semibold text-ink-900">Make it yours</h3>
        <p className="mt-1 text-[15px] text-ink-500">All optional. Tap whatever fits — skip whatever doesn’t.</p>
        <div className="mt-6">
          <PreferenceEditor
            value={asVoice}
            showThemes={false}
            showTravellers={false}
            showTiming={false}
            onChange={(v) => {
              set('ideas', v.activities);
              set('preferences', {
                timing: pr.timing,
                duration: v.duration,
                pace: v.pace,
                party: v.party,
                neighbourhoods: v.neighbourhoods,
                dietary: v.dietary,
                accessibility: v.accessibility,
              });
            }}
          />
        </div>
      </div>
    </div>
  );
}

function StepDetails({ plan, set, errors }: StepProps) {
  // Fill in details the visitor already gave us on this device, once, if these are empty.
  const [prefilled, setPrefilled] = useState(false);
  useEffect(() => {
    if (plan.name || plan.email || plan.phone) return;
    const c = lastKnownContact();
    if (!c.name && !c.email && !c.phone) return;
    if (c.name) set('name', c.name);
    if (c.email) set('email', c.email);
    if (c.phone) set('phone', c.phone);
    setPrefilled(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div>
      <StepHeading index="04" sub="Only used to reply with your plan. No newsletters, no sharing.">
        Where should we send your plan?
      </StepHeading>

      <div className="mt-8">
        <span className="field-label flex items-center gap-1.5">
          <Users size={15} className="text-coral-500" /> How many travellers?
        </span>
        <div className="flex items-center gap-4" role="group" aria-label="Number of travellers">
          <button type="button" onClick={() => set('travellers', Math.max(1, plan.travellers - 1))} disabled={plan.travellers <= 1} className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-900/15 transition-all hover:border-coral-500 active:scale-95 disabled:opacity-30" aria-label="Fewer travellers">
            <Minus size={16} />
          </button>
          <span className="w-10 text-center font-display text-3xl font-semibold tabular-nums text-ink-900" aria-live="polite">
            {plan.travellers}
          </span>
          <button type="button" onClick={() => set('travellers', Math.min(40, plan.travellers + 1))} disabled={plan.travellers >= 40} className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-900/15 transition-all hover:border-coral-500 active:scale-95 disabled:opacity-30" aria-label="More travellers">
            <Plus size={16} />
          </button>
        </div>
      </div>

      {prefilled && (
        <p className="mt-6 flex items-center gap-2 rounded-md bg-peacock-100/60 px-4 py-2.5 text-[13px] text-peacock-700">
          <Check size={14} strokeWidth={3} /> We’ve filled in your details from last time — change anything you like.
        </p>
      )}
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <TextField id="name" label="Your name" autoComplete="name" value={plan.name} onChange={(v) => set('name', v)} error={errors.name} />
        <TextField id="email" label="Email address" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={plan.email} onChange={(v) => set('email', v)} error={errors.email} />
        <div className="sm:col-span-2">
          <TextField id="phone" label="Phone / WhatsApp" optional type="tel" inputMode="tel" autoComplete="tel" placeholder="+44 7700 900000" value={plan.phone} onChange={(v) => set('phone', v)} error={errors.phone} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="notes" className="field-label">
            Anything else we should know? <span className="font-normal text-ink-500">(optional)</span>
          </label>
          <textarea
            id="notes"
            rows={4}
            maxLength={2000}
            placeholder="A special occasion, experiences you have your eye on, things you’d rather avoid…"
            value={plan.notes}
            onChange={(e) => set('notes', e.target.value)}
            className="field-input resize-y"
          />
        </div>
      </div>
    </div>
  );
}

function TextField({
  id, label, value, onChange, error, optional, type = 'text', inputMode, autoComplete, placeholder,
}: {
  id: string; label: string; value: string; onChange: (v: string) => void; error?: string; optional?: boolean;
  type?: string; inputMode?: 'email' | 'tel' | 'text'; autoComplete?: string; placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label} {optional && <span className="font-normal text-ink-500">(optional)</span>}
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className={`field-input ${error ? 'field-input-error' : ''}`}
      />
      <ErrorText id={`${id}-err`} message={error} />
    </div>
  );
}

function StepReview({ plan, preselected, onEdit }: { plan: PlanDraft; preselected?: Experience; onEdit: (step: number) => void }) {
  const pr = plan.preferences;
  const sections: { title: string; step: number; rows: [string, string][] }[] = [
    { title: 'Occasion', step: 0, rows: [['Occasion', occasions.find((o) => o.value === plan.occasion)?.label ?? '']] },
    {
      title: 'Interests',
      step: 1,
      rows: [
        ['Themes', plan.themes.map((t) => getTheme(t)?.title).filter(Boolean).join(', ')],
        ['Planned activities', plan.activities.map((a) => a.title).join(', ')],
        ['Activity ideas', plan.ideas.join(', ')],
      ],
    },
    {
      title: 'When & how',
      step: 2,
      rows: [
        ['Date', plan.date ? formatDate(plan.date) : ''],
        ['Time of day', timeOptions.find((t) => t.value === plan.timeOfDay)?.label ?? ''],
        ['Duration', pr.duration],
        ['Pace', pr.pace],
        ['Travelling as', pr.party],
        ['Neighbourhoods', pr.neighbourhoods.join(', ')],
        ['Dietary', pr.dietary.join(', ')],
        ['Accessibility', pr.accessibility.join(', ')],
      ],
    },
    {
      title: 'Your details',
      step: 3,
      rows: [
        ['Travellers', String(plan.travellers)],
        ['Name', plan.name],
        ['Email', plan.email],
        ['Phone', plan.phone],
        ['Notes', plan.notes],
      ],
    },
  ];

  return (
    <div>
      <StepHeading index="05" sub="Check it reads right, then send it to the Concierge.">One last look</StepHeading>
      {preselected && (
        <div className="mt-6 flex items-center gap-4 rounded-lg bg-cream-100 p-3">
          <img src={preselected.image} alt="" className="h-16 w-20 rounded-md object-cover" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">You are enquiring about</p>
            <p className="font-display text-lg font-semibold text-ink-900">{preselected.title}</p>
          </div>
        </div>
      )}
      <div className="mt-8 space-y-4">
        {sections.map((s) => {
          const rows = s.rows.filter(([, v]) => v);
          return (
            <section key={s.title} className="rounded-lg border hairline">
              <header className="flex items-center justify-between border-b hairline px-5 py-3">
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink-500">{s.title}</h3>
                <button type="button" onClick={() => onEdit(s.step)} className="btn-text">
                  <PencilLine size={13} /> Edit
                </button>
              </header>
              <dl className="divide-y hairline">
                {rows.length === 0 ? (
                  <p className="px-5 py-3 text-[14px] italic text-ink-500">Nothing added</p>
                ) : (
                  rows.map(([k, v]) => (
                    <div key={k} className="grid gap-1 px-5 py-3 sm:grid-cols-[170px_1fr] sm:gap-4">
                      <dt className="text-[13px] text-ink-500">{k}</dt>
                      <dd className="whitespace-pre-line text-[15px] leading-relaxed text-ink-900">{v}</dd>
                    </div>
                  ))
                )}
              </dl>
            </section>
          );
        })}
      </div>
      <p className="mt-6 text-[13px] leading-relaxed text-ink-500">
        The Concierge reads every plan personally and replies within one working day with ideas, dates and the details.
        Sending it commits you to nothing.
      </p>
    </div>
  );
}

/* ── Confirmation ─────────────────────────────────────────────────── */

function Confirmation({ record, onNew }: { record: SubmittedEnquiry; onNew: () => void }) {
  const first = record.name.split(' ')[0] || 'traveller';
  // Keep the "active plan" pointer clean after a successful send.
  useEffect(() => {
    if (getActivePlanId() && !getPlan(getActivePlanId())) setActivePlanId('');
  }, []);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-6 pb-20 pt-[110px] text-center">
      <motion.span
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-peacock-100 text-peacock-600"
      >
        <MailCheck size={34} />
      </motion.span>
      <MaskedText
        className="mt-8 max-w-2xl font-display text-display-md font-semibold text-ink-900"
        segments={[`Thank you, ${first}. `, { text: 'Your enquiry is on its way.', className: 'italic font-light text-coral-500' }]}
        delay={0.2}
      />
      <FadeUp delay={0.6} className="flex flex-col items-center">
        <ReferenceBadge reference={record.reference} className="mt-6" />
        <p className="mx-auto mt-6 max-w-lg text-[17px] leading-[1.7] text-ink-600">
          The Concierge will write to <strong className="font-semibold text-ink-900">{record.email}</strong> within one
          working day with a first draft of your day. Mention your reference in any message.
        </p>
        <p className="mt-2 text-[14px] text-ink-500">Your reference is saved in My Plans on this device.</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/plans" className="btn-dark">
            View My Plans <ArrowRight size={16} />
          </Link>
          <button onClick={onNew} className="btn-secondary">
            Start another plan
          </button>
        </div>
      </FadeUp>
    </div>
  );
}
