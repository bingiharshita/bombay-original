/**
 * Sends enquiries to Supabase.
 *
 * Duplicate protection: the caller supplies a client-generated UUID that becomes the
 * row's primary key. A retry of the same submission reuses that id, so the database
 * itself rejects a second copy (Postgres unique_violation 23505) — which we treat as
 * "already received". The public reference is derived from that same id, so every
 * reference shown to a visitor maps to exactly one stored row.
 *
 * No database or policy changes are needed: the existing RLS policy already allows the
 * anon role to INSERT (and only INSERT) into these tables.
 */
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { referenceFromId } from '@/lib/storage';

export type SubmitOutcome =
  | { ok: true; id: string; reference: string; alreadyReceived: boolean }
  | { ok: false; reason: 'not-configured' | 'offline' | 'timeout' | 'rejected'; message: string };

const TIMEOUT_MS = 15000;

const messages = {
  'not-configured': 'Online sending is not switched on for this preview yet — please try again later or write to hello@bombayoriginal.in.',
  offline: 'You seem to be offline. Please try again once you are reconnected.',
  timeout: 'The connection is taking too long. Please try again in a moment.',
  rejected: 'We could not send that just now. Please try again in a moment.',
};

const SAVED_NOTE = ' Nothing is lost — your details are saved on this device.';

async function insertRow(table: string, row: Record<string, unknown>): Promise<SubmitOutcome> {
  const id = String(row.id);
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, reason: 'not-configured', message: messages['not-configured'] };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, reason: 'offline', message: messages.offline };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const { error } = await supabase.from(table).insert(row).abortSignal(controller.signal);
    if (!error) return { ok: true, id, reference: referenceFromId(id), alreadyReceived: false };
    if (error.code === '23505') {
      // Same id already stored: a previous attempt succeeded but its response was lost.
      return { ok: true, id, reference: referenceFromId(id), alreadyReceived: true };
    }
    if (controller.signal.aborted) return { ok: false, reason: 'timeout', message: messages.timeout };
    return { ok: false, reason: 'rejected', message: messages.rejected };
  } catch {
    if (controller.signal.aborted) return { ok: false, reason: 'timeout', message: messages.timeout };
    return { ok: false, reason: 'offline', message: messages.offline };
  } finally {
    window.clearTimeout(timer);
  }
}

export interface EnquiryPayload {
  id: string;
  occasion: string;
  interests: string[];
  preferredDate: string;
  timeOfDay: string;
  travellers: number;
  name: string;
  email: string;
  phone: string;
  notes: string;
  interestedExperience: string;
}

/** Enquiry drafts are persisted locally, so failures can reassure the visitor nothing is lost. */
export async function submitEnquiry(p: EnquiryPayload): Promise<SubmitOutcome> {
  const r = await insertEnquiryRow(p);
  return r.ok ? r : { ...r, message: r.message + SAVED_NOTE };
}

function insertEnquiryRow(p: EnquiryPayload) {
  return insertRow('experience_enquiries', {
    id: p.id,
    occasion: p.occasion.slice(0, 60),
    interests: p.interests.slice(0, 20),
    preferred_date: p.preferredDate || null,
    time_of_day: p.timeOfDay || null,
    travellers: Math.max(1, Math.min(40, Math.round(p.travellers))),
    name: p.name.trim().slice(0, 120),
    email: p.email.trim().slice(0, 200),
    phone: p.phone.trim().slice(0, 40) || null,
    notes: p.notes.trim().slice(0, 4000) || null,
    interested_experience: p.interestedExperience.slice(0, 200) || null,
  });
}

export interface ContactPayload {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function submitContact(p: ContactPayload) {
  return insertRow('contact_messages', {
    id: p.id,
    name: p.name.trim().slice(0, 120),
    email: p.email.trim().slice(0, 200),
    subject: p.subject.slice(0, 40),
    message: p.message.trim().slice(0, 4000),
  });
}

/* ── Shared validation ─────────────────────────────────────────────── */

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^\+?[\d\s\-()]{7,20}$/;

export function validateContactFields(f: { name: string; email: string; phone: string }) {
  const errors: Record<string, string> = {};
  if (f.name.trim().length < 2) errors.name = 'Please tell us your name.';
  if (!EMAIL_RE.test(f.email.trim())) errors.email = 'That email does not look right — please check it.';
  if (f.phone.trim() && !PHONE_RE.test(f.phone.trim())) errors.phone = 'Please check the phone number — digits, spaces and + only.';
  return errors;
}
