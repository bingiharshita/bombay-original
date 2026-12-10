import { useRef, useState } from 'react';
import { submitContact, EMAIL_RE } from '@/lib/submit';
import { newId } from '@/lib/storage';
import { Reveal } from '@/components/Reveal';
import { Spinner } from '@/components/shared';
import { Link } from '@/lib/router';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MailCheck,
  MessageCircleQuestion,
  CalendarCheck,
} from 'lucide-react';

type State = 'idle' | 'submitting' | 'success' | 'error';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'general', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<State>('idle');
  const [failure, setFailure] = useState('');
  const inFlight = useRef(false);
  const pendingId = useRef('');

  const set = (key: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = 'Please tell us your name.';
    if (!EMAIL_RE.test(form.email.trim())) errs.email = 'That email does not look right.';
    if (form.message.trim().length < 10) errs.message = 'A few more words would help us help you (at least 10 characters).';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (inFlight.current) return; // duplicate-submit guard
    inFlight.current = true;
    setState('submitting');
    // Reused on retry, so the same message can never be stored twice.
    pendingId.current = pendingId.current || newId();
    const result = await submitContact({ id: pendingId.current, ...form });
    inFlight.current = false;
    if (result.ok) {
      pendingId.current = '';
      setState('success');
    } else {
      setFailure(result.message);
      setState('error');
    }
  };

  return (
    <div className="pt-[72px]">
      <section className="bg-cream-100 pb-20 pt-16 lg:pb-28 lg:pt-24">
        <div className="container-bx grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          {/* Info side */}
          <Reveal>
            <p className="eyebrow text-coral-600">Contact</p>
            <h1 className="mt-3 font-display text-display-lg font-semibold text-ink-900 text-balance">
              Talk to a human in <em className="font-light italic text-coral-500">Mumbai</em>.
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-[1.7] text-ink-600">
              A question about a route, a food need, a surprise anniversary? Write in — your message goes
              straight to the Experience Concierge, not a call centre.
            </p>

            <div className="mt-10 space-y-5">
              {[
                { icon: Mail, label: 'hello@bombayoriginal.in', sub: 'We reply within one working day' },
                { icon: Phone, label: '+91 22 4000 1234', sub: 'Mon–Sat, 9 am–7 pm IST' },
                { icon: MapPin, label: 'Kala Ghoda, Fort, Mumbai 400001', sub: 'Visits by appointment' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-coral-500 shadow-soft">
                    <Icon size={19} />
                  </span>
                  <div>
                    <p className="font-semibold text-ink-900">{label}</p>
                    <p className="text-[14px] text-ink-500">{sub}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 space-y-4 rounded-lg border border-ink-900/10 bg-white p-6">
              <p className="flex items-start gap-3 text-[15px] text-ink-700">
                <MessageCircleQuestion size={18} className="mt-0.5 shrink-0 text-peacock-500" />
                Already know roughly what you want? The planner reaches the same person, with your
                dates and picks already attached.
              </p>
              <Link to="/plan" className="btn-secondary w-full">
                <CalendarCheck size={16} /> Plan an experience instead
              </Link>
            </div>
          </Reveal>

          {/* Form side */}
          <Reveal delay={150}>
            {state === 'success' ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl bg-white p-10 text-center shadow-card">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-peacock-100 text-peacock-600">
                  <MailCheck size={30} />
                </span>
                <h2 className="mt-6 font-display text-3xl font-semibold text-ink-900">Message received</h2>
                <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-ink-600">
                  Thank you — we have your note and will reply to <strong>{form.email}</strong>{' '}
                  within one working day.
                </p>
                <Link to="/" className="btn-secondary mt-8">
                  Back to home
                </Link>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="rounded-xl bg-white p-7 shadow-card sm:p-10">
                <h2 className="font-display text-2xl font-semibold text-ink-900">Send us a note</h2>
                <div className="mt-7 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-name" className="field-label">Your name</label>
                      <input
                        id="c-name"
                        type="text"
                        autoComplete="name"
                        placeholder="James Okafor"
                        value={form.name}
                        onChange={(e) => set('name', e.target.value)}
                        aria-invalid={!!errors.name}
                        className={`field-input ${errors.name ? 'field-input-error' : ''}`}
                      />
                      {errors.name && <p className="mt-2 text-[13px] font-medium text-coral-700">{errors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="c-email" className="field-label">Email</label>
                      <input
                        id="c-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => set('email', e.target.value)}
                        aria-invalid={!!errors.email}
                        className={`field-input ${errors.email ? 'field-input-error' : ''}`}
                      />
                      {errors.email && <p className="mt-2 text-[13px] font-medium text-coral-700">{errors.email}</p>}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="c-subject" className="field-label">What is this about?</label>
                    <select
                      id="c-subject"
                      value={form.subject}
                      onChange={(e) => set('subject', e.target.value)}
                      className="field-input"
                    >
                      <option value="general">A general question</option>
                      <option value="booking">Help with a booking</option>
                      <option value="private">Private or group event</option>
                      <option value="press">Press & partnerships</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="c-message" className="field-label">Your message</label>
                    <textarea
                      id="c-message"
                      rows={5}
                      placeholder="Tell us as much or as little as you like…"
                      value={form.message}
                      onChange={(e) => set('message', e.target.value)}
                      aria-invalid={!!errors.message}
                      className={`field-input resize-y ${errors.message ? 'field-input-error' : ''}`}
                    />
                    {errors.message && <p className="mt-2 text-[13px] font-medium text-coral-700">{errors.message}</p>}
                  </div>
                  {state === 'error' && (
                    <p className="rounded-xl bg-coral-50 p-4 text-sm font-medium text-coral-700" role="alert">
                      {failure || 'Sorry — the message did not send. Please try again.'}
                    </p>
                  )}
                  <button type="submit" disabled={state === 'submitting'} className="btn-primary w-full sm:w-auto">
                    {state === 'submitting' ? (
                      <><Spinner /> Sending…</>
                    ) : (
                      <>Send message <Send size={15} /></>
                    )}
                  </button>
                  <p className="flex items-center gap-2 text-[13px] text-ink-500">
                    <Clock size={13} /> One working day, any timezone. Usually much faster.
                  </p>
                </div>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </div>
  );
}
