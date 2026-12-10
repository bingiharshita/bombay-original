import type { PlanDraft } from '@/lib/storage';
import { validateContactFields } from '@/lib/submit';

export const occasions = [
  { value: 'first-visit', label: 'First visit to Mumbai', detail: 'The essential city, done properly' },
  { value: 'returning', label: 'Returning traveller', detail: 'Beyond the guidebook this time' },
  { value: 'celebration', label: 'Birthday or celebration', detail: 'A day that feels like a gift' },
  { value: 'honeymoon', label: 'Honeymoon or couple trip', detail: 'Romance, Mumbai-style' },
  { value: 'family', label: 'Family with children', detail: 'Energy-friendly routes for all ages' },
  { value: 'work', label: 'Work trip or conference', detail: 'The one free day, spent brilliantly' },
];

export const timeOptions = [
  { value: 'morning', label: 'Morning', detail: '6–11 am · markets at full tilt' },
  { value: 'afternoon', label: 'Afternoon', detail: '12–5 pm · museums and shade' },
  { value: 'evening', label: 'Evening', detail: '5–10 pm · golden hour and dinner' },
  { value: 'night', label: 'Late night', detail: '10 pm onwards · the other city' },
];

export const STEPS = ['Occasion', 'Interests', 'When & how', 'Your details', 'Review'] as const;

export type StepErrors = Partial<Record<'occasion' | 'interests' | 'date' | 'timeOfDay' | 'name' | 'email' | 'phone', string>>;

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function validateStep(step: number, p: PlanDraft): StepErrors {
  const e: StepErrors = {};
  if (step === 0 && !p.occasion) e.occasion = 'Pick the one that feels closest — you can refine it later.';
  if (step === 1 && p.themes.length === 0 && p.activities.length === 0 && p.ideas.length === 0) {
    e.interests = 'Choose at least one theme or activity so we know where to start.';
  }
  if (step === 2) {
    if (!p.date) e.date = 'Tell us roughly which day you have in mind.';
    else if (p.date < todayISO()) e.date = 'That date has passed — please choose a future date.';
    if (!p.timeOfDay) e.timeOfDay = 'Choose a part of the day.';
  }
  if (step === 3) Object.assign(e, validateContactFields(p));
  return e;
}

/** First step (0–3) with a problem, or -1 when everything is valid. */
export function firstInvalidStep(p: PlanDraft): number {
  for (let s = 0; s <= 3; s++) if (Object.keys(validateStep(s, p)).length > 0) return s;
  return -1;
}
