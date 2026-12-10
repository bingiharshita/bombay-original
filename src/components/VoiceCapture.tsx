import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Mic, Square, RotateCcw, Eraser, Keyboard, ShieldCheck, Wand2, Check, ArrowLeft, MicOff, Sparkles, PencilLine,
} from 'lucide-react';
import PreferenceEditor from '@/components/PreferenceEditor';
import { EASE } from '@/components/motion';
import { interpret, hasAnyPreference } from '@/lib/interpret';
import type { VoicePreferences } from '@/lib/interpret';

/* Minimal Web Speech API typings (not in lib.dom for all TS versions) */
interface SpeechResultLike {
  isFinal: boolean;
  0: { transcript: string };
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<SpeechResultLike> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}
type RecognitionCtor = new () => SpeechRecognitionLike;

const getCtor = (): RecognitionCtor | null => {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  return ((w.SpeechRecognition || w.webkitSpeechRecognition) as RecognitionCtor | undefined) ?? null;
};

type Phase = 'idle' | 'requesting' | 'listening' | 'transcript' | 'confirm' | 'applied';
type Notice = { tone: 'info' | 'warn'; text: string } | null;

const MIN_CHARS = 8;

export default function VoiceCapture({
  onApply,
  autoFocus = false,
}: {
  onApply: (prefs: VoicePreferences) => void;
  autoFocus?: boolean;
}) {
  const [supported] = useState(() => getCtor() !== null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [finalText, setFinalText] = useState('');
  const [interim, setInterim] = useState('');
  const [text, setText] = useState(''); // the editable transcription / description
  const [prefs, setPrefs] = useState<VoicePreferences | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [elapsed, setElapsed] = useState(0);
  const [recordedOnce, setRecordedOnce] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const phaseRef = useRef<Phase>('idle');
  const rootRef = useRef<HTMLDivElement>(null);
  phaseRef.current = phase;

  useEffect(() => {
    if (autoFocus) rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [autoFocus]);

  // Stop listening if the visitor navigates away mid-recording.
  useEffect(() => () => recRef.current?.abort(), []);

  // Recording timer
  useEffect(() => {
    if (phase !== 'listening') return;
    setElapsed(0);
    const t = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  // If the microphone permission is already blocked, say so up front.
  useEffect(() => {
    if (!supported || !navigator.permissions?.query) return;
    navigator.permissions
      .query({ name: 'microphone' as PermissionName })
      .then((status) => {
        if (status.state === 'denied') {
          setNotice({ tone: 'warn', text: 'Microphone access is turned off for this site, so describe your day in words below — it works exactly the same.' });
        }
      })
      .catch(() => undefined);
  }, [supported]);

  const goToText = (n: Notice) => {
    setNotice(n);
    setPhase('transcript');
  };

  const start = async () => {
    const Ctor = getCtor();
    if (!Ctor) {
      goToText({ tone: 'info', text: 'Voice input isn’t available in this browser — type your ideas below instead. Everything else works the same.' });
      return;
    }
    setNotice(null);
    setFinalText('');
    setInterim('');
    setText('');
    setPhase('requesting');

    // Ask for microphone permission explicitly, then release the device straight away.
    // We never record or keep audio; this only triggers the browser's permission prompt.
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      } catch (err) {
        const name = (err as DOMException)?.name;
        if (name === 'NotFoundError' || name === 'OverconstrainedError') {
          goToText({ tone: 'warn', text: 'We couldn’t find a microphone on this device. No problem — describe your ideal day in words instead.' });
        } else {
          goToText({ tone: 'warn', text: 'No problem — the microphone wasn’t allowed. Describe your ideal Mumbai day in words below and we’ll do the rest.' });
        }
        return;
      }
    }

    const rec = new Ctor();
    rec.lang = 'en-IN';
    rec.continuous = true;
    rec.interimResults = true;
    let committed = '';
    rec.onstart = () => {
      setRecordedOnce(true);
      setPhase('listening');
    };
    rec.onresult = (e) => {
      let live = '';
      committed = '';
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) committed += r[0].transcript;
        else live += r[0].transcript;
      }
      setFinalText(committed);
      setInterim(live);
    };
    rec.onerror = (e) => {
      const map: Record<string, Notice> = {
        'not-allowed': { tone: 'warn', text: 'No problem — the microphone wasn’t allowed. Describe your day in words below instead.' },
        'service-not-allowed': { tone: 'warn', text: 'Voice input is switched off in this browser. Type your ideas below — it works exactly the same.' },
        'no-speech': { tone: 'info', text: 'We didn’t catch anything that time. Try again, or simply type your ideas below.' },
        'audio-capture': { tone: 'warn', text: 'We couldn’t hear a microphone. Check it’s connected, or type below instead.' },
        network: { tone: 'warn', text: 'Voice input needs an internet connection in this browser. You can type your ideas below meanwhile.' },
      };
      if (e.error === 'aborted') return;
      setNotice(map[e.error] ?? { tone: 'info', text: 'The microphone stopped unexpectedly. You can try again or type below.' });
    };
    rec.onend = () => {
      recRef.current = null;
      setInterim('');
      setText((prev) => prev || committed.trim());
      if (phaseRef.current === 'listening' || phaseRef.current === 'requesting') setPhase('transcript');
    };
    recRef.current = rec;
    try {
      rec.start();
    } catch {
      goToText({ tone: 'info', text: 'Voice input couldn’t start. Please type your ideas below instead.' });
    }
  };

  const stop = () => {
    recRef.current?.stop();
    setText((finalText + ' ' + interim).trim());
    setInterim('');
    setPhase('transcript');
  };

  const retry = () => {
    recRef.current?.abort();
    void start();
  };

  const clear = () => {
    setText('');
    setFinalText('');
    setInterim('');
  };

  const review = () => {
    setPrefs(interpret(text));
    setPhase('confirm');
  };

  const apply = () => {
    if (!prefs || !hasAnyPreference(prefs)) return;
    onApply(prefs);
    setPhase('applied');
  };

  const reset = () => {
    clear();
    setPrefs(null);
    setNotice(null);
    setPhase('idle');
  };

  const liveText = (finalText + ' ' + interim).trim();
  const canReview = text.trim().length >= MIN_CHARS;

  return (
    <div ref={rootRef} id="voice" className="relative overflow-hidden rounded-xl bg-ink-900 text-cream-50 shadow-lifted">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-coral-500/20 blur-3xl" />
      <div className="relative p-6 sm:p-9">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-coral-500 text-white">
            <Sparkles size={19} />
          </span>
          <div className="min-w-0">
            <p className="eyebrow text-mango-300">Optional · voice or text</p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold leading-tight sm:text-3xl">
              Describe your perfect Mumbai day
            </h2>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-cream-200/75">
              Say or type it naturally — “a relaxed food morning in Colaba for four, one of us is vegetarian” — and we’ll
              set up your plan. You review everything before it’s applied.
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {/* ── Idle ───────────────────────────────── */}
          {phase === 'idle' && (
            <motion.div key="idle" {...fade} className="mt-7">
              {notice && <NoticeBar notice={notice} />}
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {supported ? (
                  <button onClick={() => void start()} className="btn-primary group !py-4 text-[16px]">
                    <Mic size={18} className="transition-transform group-hover:scale-110" />
                    Tell Us What You’d Love to Experience
                  </button>
                ) : (
                  <p className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-3 text-[14px] text-cream-200/80">
                    <MicOff size={16} className="shrink-0 text-mango-300" />
                    Voice input isn’t supported in this browser — typing works just as well.
                  </p>
                )}
                <button onClick={() => setPhase('transcript')} className="btn-ghost-light">
                  <Keyboard size={16} /> {supported ? 'Type it instead' : 'Describe your day'}
                </button>
              </div>
            </motion.div>
          )}

          {/* ── Requesting permission / Listening ─── */}
          {(phase === 'requesting' || phase === 'listening') && (
            <motion.div key="listening" {...fade} className="mt-7">
              <div className="rounded-lg bg-white/[0.06] p-5 ring-1 ring-white/10">
                <div className="flex items-center gap-4">
                  <ListeningOrb active={phase === 'listening'} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em]">
                      {phase === 'listening' ? (
                        <>
                          <span className="relative flex h-2.5 w-2.5">
                            <span className="absolute inset-0 animate-ping rounded-full bg-coral-400" />
                            <span className="relative h-2.5 w-2.5 rounded-full bg-coral-500" />
                          </span>
                          <span className="text-coral-300">Recording</span>
                          <span className="tabular-nums text-cream-200/50">
                            {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
                          </span>
                        </>
                      ) : (
                        <span className="text-mango-300">Waiting for microphone permission…</span>
                      )}
                    </p>
                    <p className="mt-1 text-[13px] text-cream-200/60">
                      {phase === 'listening' ? 'Speak naturally — pause whenever you like.' : 'Your browser may ask to use the microphone.'}
                    </p>
                  </div>
                </div>
                <div className="mt-4 min-h-[88px] rounded-md bg-ink-800/80 p-4 text-[16px] leading-relaxed" aria-live="polite" aria-label="Live transcription">
                  {liveText ? (
                    <>
                      <span>{finalText}</span> <span className="text-cream-200/50">{interim}</span>
                    </>
                  ) : (
                    <span className="text-cream-200/40">Your words will appear here as you speak…</span>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button onClick={stop} className="btn-primary">
                    <Square size={14} fill="currentColor" /> Stop recording
                  </button>
                  <button
                    onClick={() => {
                      recRef.current?.abort();
                      goToText(null);
                    }}
                    className="btn-ghost-light"
                  >
                    <Keyboard size={16} /> Switch to typing
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Editable transcription / text fallback ─ */}
          {phase === 'transcript' && (
            <motion.div key="transcript" {...fade} className="mt-7">
              {notice && <NoticeBar notice={notice} />}
              <label htmlFor="voice-desc" className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-cream-100">
                <PencilLine size={14} className="text-mango-300" />
                {finalText ? 'Your transcription — edit anything that’s not quite right' : 'Describe your ideal Mumbai experience'}
              </label>
              <textarea
                id="voice-desc"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={1500}
                autoFocus
                placeholder="e.g. An evening of street food and old architecture for two of us, ending by the sea. Relaxed pace, no seafood."
                className="w-full resize-y rounded-lg border border-white/15 bg-white/[0.06] px-4 py-3 text-[16px] leading-relaxed text-cream-50 placeholder:text-cream-200/35 focus:border-coral-400 focus:outline-none focus:ring-2 focus:ring-coral-400/30"
              />
              <p className="mt-1.5 text-[12px] text-cream-200/50">
                Mention themes, timing, duration, how many of you, neighbourhoods, food or access needs, and pace.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button onClick={review} disabled={!canReview} className="btn-primary">
                  <Wand2 size={16} /> Review my preferences
                </button>
                {supported && (
                  <button onClick={retry} className="btn-ghost-light">
                    <RotateCcw size={15} /> {recordedOnce ? 'Retry recording' : 'Use voice instead'}
                  </button>
                )}
                {text && (
                  <button onClick={clear} className="btn-ghost-light">
                    <Eraser size={15} /> Clear
                  </button>
                )}
              </div>
              {!canReview && text.length > 0 && (
                <p className="mt-3 text-[13px] text-cream-200/60">A few more words will help us understand.</p>
              )}
            </motion.div>
          )}

          {/* ── Confirm (editable) ────────────────── */}
          {phase === 'confirm' && prefs && (
            <motion.div key="confirm" {...fade} className="mt-7">
              <div className="rounded-lg bg-cream-50 p-5 text-ink-800 sm:p-7">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-ink-900">Here’s what we understood</h3>
                    <p className="mt-1 text-[14px] text-ink-500">
                      Add, remove or change anything. Nothing is applied until you choose “Apply My Preferences”.
                    </p>
                  </div>
                </div>
                <blockquote className="mt-4 border-l-2 border-coral-400 pl-4 text-[14px] italic leading-relaxed text-ink-600">
                  “{text.trim()}”
                </blockquote>

                {!hasAnyPreference(prefs) && (
                  <p className="mt-5 rounded-md bg-mango-100 p-4 text-[14px] text-ink-800" role="status">
                    We couldn’t confidently pick out any preferences. Add them below, or go back and describe it a little differently.
                  </p>
                )}

                <div className="mt-6">
                  <PreferenceEditor value={prefs} onChange={setPrefs} />
                </div>

                <div className="mt-8 flex flex-wrap gap-3 border-t hairline pt-6">
                  <button onClick={apply} disabled={!hasAnyPreference(prefs)} className="btn-primary">
                    <Check size={17} /> Apply My Preferences
                  </button>
                  <button onClick={() => setPhase('transcript')} className="btn-secondary">
                    <ArrowLeft size={15} /> Edit description
                  </button>
                  <button onClick={reset} className="btn-text ml-auto">
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Applied ───────────────────────────── */}
          {phase === 'applied' && prefs && (
            <motion.div key="applied" {...fade} className="mt-7" role="status" aria-live="polite">
              <div className="flex flex-col gap-4 rounded-lg bg-peacock-600/30 p-5 ring-1 ring-peacock-300/30 sm:flex-row sm:items-center">
                <motion.span
                  initial={{ scale: 0.3, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-peacock-400 text-white"
                >
                  <Check size={22} strokeWidth={3} />
                </motion.span>
                <div className="flex-1">
                  <p className="font-display text-xl font-semibold">Preferences applied to your plan</p>
                  <p className="mt-0.5 text-[14px] text-cream-200/75">{summarise(prefs)}. You can fine-tune everything in the steps below.</p>
                </div>
                <button onClick={reset} className="btn-ghost-light btn-sm shrink-0">
                  <RotateCcw size={13} /> Describe again
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-6 flex items-start gap-2 text-[12px] leading-relaxed text-cream-200/55">
          <ShieldCheck size={14} className="mt-0.5 shrink-0 text-peacock-300" />
          Privacy: we never record or store your audio. Speech is turned into text by your browser’s built-in speech
          recognition (some browsers use their provider’s online service to do this). Only the text you review is used, and
          it stays on this device until you send an enquiry.
        </p>
      </div>
    </div>
  );
}

const fade = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

function NoticeBar({ notice }: { notice: NonNullable<Notice> }) {
  return (
    <p
      role="status"
      className={`mb-5 flex items-start gap-2.5 rounded-lg p-4 text-[14px] leading-relaxed ${
        notice.tone === 'warn' ? 'bg-mango-300/15 text-mango-100' : 'bg-white/[0.07] text-cream-100'
      }`}
    >
      <ShieldCheck size={16} className="mt-0.5 shrink-0 text-mango-300" />
      {notice.text}
    </p>
  );
}

function ListeningOrb({ active }: { active: boolean }) {
  return (
    <span className="relative flex h-14 w-14 shrink-0 items-center justify-center" aria-hidden="true">
      {active && (
        <>
          <motion.span
            className="absolute inset-0 rounded-full bg-coral-500/30"
            animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
          />
          <motion.span
            className="absolute inset-0 rounded-full bg-coral-500/25"
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0.6 }}
          />
        </>
      )}
      <span className={`relative flex h-12 w-12 items-center justify-center gap-[3px] rounded-full ${active ? 'bg-coral-500' : 'bg-white/10'}`}>
        {active ? (
          [0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="block h-5 w-[3px] origin-center animate-listen-bar rounded-full bg-white"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))
        ) : (
          <Mic size={20} className="text-cream-200/70" />
        )}
      </span>
    </span>
  );
}

function summarise(p: VoicePreferences): string {
  const parts: string[] = [];
  if (p.themeIds.length) parts.push(`${p.themeIds.length} theme${p.themeIds.length === 1 ? '' : 's'}`);
  if (p.activities.length) parts.push(`${p.activities.length} activit${p.activities.length === 1 ? 'y' : 'ies'}`);
  if (p.timing) parts.push(p.timing.toLowerCase());
  if (p.travellers) parts.push(`${p.travellers} traveller${p.travellers === 1 ? '' : 's'}`);
  if (p.pace) parts.push(`${p.pace.toLowerCase()} pace`);
  const needs = p.dietary.length + p.accessibility.length;
  if (needs) parts.push(`${needs} requirement${needs === 1 ? '' : 's'}`);
  if (p.neighbourhoods.length) parts.push(p.neighbourhoods.slice(0, 2).join(' & '));
  return parts.length ? parts.join(' · ').replace(/^./, (c) => c.toUpperCase()) : 'Saved';
}
