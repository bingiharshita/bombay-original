/**
 * Local persistence for Bombay Original.
 *
 * Everything here lives only in the visitor's browser (localStorage). Three kinds of
 * record are kept strictly apart:
 *   - PlanDraft      — an unfinished Custom Builder plan (never has a reference)
 *   - QuoteDraft     — an unsent quote-drawer request for one walk (never has a reference)
 *   - SubmittedEnquiry — something the server confirmed it received (always has a reference)
 *
 * All reads are validated; anything malformed or from an unknown version is dropped
 * rather than crashing the page.
 */
import { useEffect, useState } from 'react';
import { themes } from '@/data/themes';

/* ── Types ─────────────────────────────────────────────────────────── */

export interface TripPreferences {
  timing: string;
  duration: string;
  pace: string;
  party: string;
  neighbourhoods: string[];
  dietary: string[];
  accessibility: string[];
}

export const emptyPreferences: TripPreferences = {
  timing: '',
  duration: '',
  pace: '',
  party: '',
  neighbourhoods: [],
  dietary: [],
  accessibility: [],
};

export interface PlannedActivity {
  /** Stable key, e.g. "street-food:dawn-chai" */
  key: string;
  title: string;
  themeId: string;
}

export interface PlanDraft {
  id: string;
  createdAt: string;
  updatedAt: string;
  step: number;
  occasion: string;
  themes: string[];
  activities: PlannedActivity[];
  /** Free-form activity ideas the visitor typed or said ("cooking class"). */
  ideas: string[];
  date: string;
  timeOfDay: string;
  travellers: number;
  name: string;
  email: string;
  phone: string;
  notes: string;
  experienceSlug: string;
  preferences: TripPreferences;
  /** Set while a submission is in flight / after a failed attempt, so retries reuse it. */
  pendingId: string;
}

export interface QuoteDraft {
  /** Where the walk lives, e.g. "/experiences/flight-of-flavours" or "/discover/heritage" */
  targetPath: string;
  walkTitle: string;
  date: string;
  timeWindow: string;
  adults: number;
  children: number;
  name: string;
  email: string;
  phone: string;
  notes: string;
  updatedAt: string;
  pendingId: string;
}

export interface SubmittedEnquiry {
  id: string;
  reference: string;
  submittedAt: string;
  source: 'builder' | 'quote';
  title: string;
  date: string;
  timeOfDay: string;
  travellers: number;
  name: string;
  email: string;
  themes: string[];
  /** Path to revisit the related walk or theme, if any. */
  targetPath: string;
  /** Imported from an older version of the site, before references were linked to the server. */
  legacy?: boolean;
}

/* ── Keys ──────────────────────────────────────────────────────────── */

const KEYS = {
  plans: 'bo_plans_v2',
  activePlan: 'bo_active_plan_v2',
  quoteDrafts: 'bo_quote_drafts_v2',
  submitted: 'bo_submitted_v2',
  themes: 'bo_selected_themes_v1',
  // legacy
  legacyEnquiries: 'bo_saved_enquiries_v1',
  legacyDraft: 'bo_builder_draft_v1',
};

const CHANGE_EVENT = 'bo-storage-change';

/** Notify listeners after the current task, so writes made during a render never update other components mid-render. */
function notify(key: string) {
  const fire = () => window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
  if (typeof queueMicrotask === 'function') queueMicrotask(fire);
  else window.setTimeout(fire, 0);
}
const MAX_SUBMITTED = 50;
const MAX_PLANS = 12;

/* ── Low-level helpers ─────────────────────────────────────────────── */

function readRaw(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    notify(key);
    return true;
  } catch {
    // Storage unavailable (private mode, quota) — persistence is best-effort.
    return false;
  }
}

function removeRaw(key: string) {
  try {
    window.localStorage.removeItem(key);
    notify(key);
  } catch {
    // ignore
  }
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, max = 4000): string => (typeof v === 'string' ? v.slice(0, max) : '');
const strArr = (v: unknown, max = 40): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map((s) => s.slice(0, 200)).slice(0, max) : [];
const int = (v: unknown, min: number, max: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
const isoDate = (v: unknown): string => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');

const knownTheme = new Set(themes.map((t) => t.id));
const themeIds = (v: unknown) => [...new Set(strArr(v).filter((id) => knownTheme.has(id)))];

export function newId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch {
    // fall through
  }
  // RFC4122 v4 fallback using getRandomValues
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** The public reference shown to visitors, derived from the server row id. */
export function referenceFromId(id: string): string {
  const hex = id.replace(/-/g, '').toUpperCase();
  return `BO-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

/* ── Validators ────────────────────────────────────────────────────── */

/** Labels used by earlier versions of the preference options, mapped to the current wording. */
const LEGACY_LABELS: Record<string, string> = {
  'A few hours': 'A couple of hours',
  'Half day': 'Half a day',
  'Full day': 'A full day',
  'More than one day': 'Multiple days',
  Colleagues: 'Group',
};
const relabel = (v: string) => LEGACY_LABELS[v] ?? v;

function parsePreferences(v: unknown): TripPreferences {
  if (!isObj(v)) return { ...emptyPreferences };
  return {
    timing: str(v.timing, 60),
    duration: relabel(str(v.duration, 60)),
    pace: str(v.pace, 60),
    party: relabel(str(v.party, 80)),
    neighbourhoods: strArr(v.neighbourhoods),
    dietary: strArr(v.dietary),
    accessibility: strArr(v.accessibility),
  };
}

function parseActivities(v: unknown): PlannedActivity[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: PlannedActivity[] = [];
  for (const a of v) {
    if (!isObj(a)) continue;
    const key = str(a.key, 120);
    const title = str(a.title, 160);
    const themeId = str(a.themeId, 60);
    if (!key || !title || seen.has(key)) continue;
    seen.add(key);
    out.push({ key, title, themeId });
  }
  return out.slice(0, 40);
}

export function blankPlan(partial: Partial<PlanDraft> = {}): PlanDraft {
  const now = new Date().toISOString();
  return {
    id: newId(),
    createdAt: now,
    updatedAt: now,
    step: 0,
    occasion: '',
    themes: [],
    activities: [],
    ideas: [],
    date: '',
    timeOfDay: '',
    travellers: 2,
    name: '',
    email: '',
    phone: '',
    notes: '',
    experienceSlug: '',
    preferences: { ...emptyPreferences },
    pendingId: '',
    ...partial,
  };
}

function parsePlan(v: unknown): PlanDraft | null {
  if (!isObj(v) || typeof v.id !== 'string' || !v.id) return null;
  return {
    id: v.id.slice(0, 64),
    createdAt: str(v.createdAt, 40) || new Date().toISOString(),
    updatedAt: str(v.updatedAt, 40) || new Date().toISOString(),
    step: int(v.step, 0, 4, 0),
    occasion: str(v.occasion, 60),
    themes: themeIds(v.themes),
    activities: parseActivities(v.activities),
    ideas: strArr(v.ideas),
    date: isoDate(v.date),
    timeOfDay: str(v.timeOfDay, 20),
    travellers: int(v.travellers, 1, 40, 2),
    name: str(v.name, 120),
    email: str(v.email, 200),
    phone: str(v.phone, 40),
    notes: str(v.notes, 2000),
    experienceSlug: str(v.experienceSlug, 80),
    preferences: parsePreferences(v.preferences),
    pendingId: str(v.pendingId, 64),
  };
}

function parseQuoteDraft(v: unknown): QuoteDraft | null {
  if (!isObj(v) || typeof v.targetPath !== 'string' || !v.targetPath.startsWith('/')) return null;
  return {
    targetPath: v.targetPath.slice(0, 200),
    walkTitle: str(v.walkTitle, 160),
    date: isoDate(v.date),
    timeWindow: str(v.timeWindow, 60),
    adults: int(v.adults, 1, 20, 2),
    children: int(v.children, 0, 20, 0),
    name: str(v.name, 120),
    email: str(v.email, 200),
    phone: str(v.phone, 40),
    notes: str(v.notes, 2000),
    updatedAt: str(v.updatedAt, 40) || new Date().toISOString(),
    pendingId: str(v.pendingId, 64),
  };
}

function parseSubmitted(v: unknown): SubmittedEnquiry | null {
  if (!isObj(v) || typeof v.reference !== 'string' || !v.reference) return null;
  return {
    id: str(v.id, 64),
    reference: v.reference.slice(0, 40),
    submittedAt: str(v.submittedAt, 40) || new Date().toISOString(),
    source: v.source === 'quote' ? 'quote' : 'builder',
    title: str(v.title, 160) || 'Custom Mumbai day',
    date: isoDate(v.date),
    timeOfDay: str(v.timeOfDay, 60),
    travellers: int(v.travellers, 1, 40, 1),
    name: str(v.name, 120),
    email: str(v.email, 200),
    themes: themeIds(v.themes),
    targetPath: str(v.targetPath, 200),
    legacy: v.legacy === true ? true : undefined,
  };
}

function readList<T>(key: string, parse: (v: unknown) => T | null): T[] {
  const raw = readRaw(key);
  if (!Array.isArray(raw)) return [];
  return raw.map(parse).filter((x): x is T => x !== null);
}

/* ── One-time migration from the v1 storage format ─────────────────── */

const LEGACY_INTEREST_TO_THEME: Record<string, string> = {
  food: 'street-food',
  history: 'heritage',
  art: 'art-photography',
  'local-life': 'local-life',
  nightlife: 'nightlife',
  shopping: 'markets',
  bollywood: 'bollywood',
  nature: 'nature-coastal',
};

let migrated = false;
export function migrateLegacy() {
  if (migrated || typeof window === 'undefined') return;
  migrated = true;

  const oldDraft = readRaw(KEYS.legacyDraft);
  if (isObj(oldDraft)) {
    const interests = strArr(oldDraft.interests);
    const themesFromOld = [...new Set(interests.map((i) => LEGACY_INTEREST_TO_THEME[i]).filter(Boolean))];
    const hasContent =
      themesFromOld.length > 0 || str(oldDraft.occasion) || str(oldDraft.name) || str(oldDraft.email) || str(oldDraft.notes);
    if (hasContent) {
      const plan = blankPlan({
        occasion: str(oldDraft.occasion, 60),
        themes: themesFromOld,
        date: isoDate(oldDraft.date),
        timeOfDay: str(oldDraft.timeOfDay, 20),
        travellers: int(oldDraft.travellers, 1, 40, 2),
        name: str(oldDraft.name, 120),
        email: str(oldDraft.email, 200),
        phone: str(oldDraft.phone, 40),
        notes: str(oldDraft.notes, 2000),
      });
      if (writeRaw(KEYS.plans, [plan, ...loadPlans()])) removeRaw(KEYS.legacyDraft);
    } else {
      removeRaw(KEYS.legacyDraft);
    }
  }

  const oldEnquiries = readRaw(KEYS.legacyEnquiries);
  if (Array.isArray(oldEnquiries)) {
    const imported: SubmittedEnquiry[] = [];
    for (const e of oldEnquiries) {
      if (!isObj(e) || typeof e.reference !== 'string') continue;
      imported.push({
        id: '',
        reference: e.reference.slice(0, 40),
        submittedAt: str(e.createdAt, 40) || new Date().toISOString(),
        source: e.source === 'quote' ? 'quote' : 'builder',
        title: str(e.experienceTitle, 160) || 'Custom Mumbai day',
        date: isoDate(e.date),
        timeOfDay: str(e.timeOfDay, 60),
        travellers: int(e.travellers, 1, 40, 1),
        name: str(e.name, 120) === 'Quote request' ? '' : str(e.name, 120),
        email: str(e.email, 200),
        themes: [],
        targetPath: '',
        legacy: true,
      });
    }
    const merged = [...loadSubmitted(), ...imported];
    if (writeRaw(KEYS.submitted, merged.slice(0, MAX_SUBMITTED))) removeRaw(KEYS.legacyEnquiries);
  }

  // Themes picked in the old separate "combination" tray now live in the plan itself.
  const picked = loadSelectedThemes();
  if (picked.length) {
    const plan = ensureActivePlan();
    const added = picked.filter((t) => !plan.themes.includes(t));
    if (added.length) savePlan({ ...plan, themes: [...plan.themes, ...added] });
    removeRaw(KEYS.themes);
  }
}

/* ── Plans (Custom Builder drafts) ─────────────────────────────────── */

export const loadPlans = (): PlanDraft[] =>
  readList(KEYS.plans, parsePlan).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export const getPlan = (id: string) => loadPlans().find((p) => p.id === id) ?? null;

export function savePlan(plan: PlanDraft) {
  const stamped = { ...plan, updatedAt: new Date().toISOString() };
  const others = loadPlans().filter((p) => p.id !== plan.id);
  writeRaw(KEYS.plans, [stamped, ...others].slice(0, MAX_PLANS));
  return stamped;
}

export function deletePlan(id: string) {
  writeRaw(KEYS.plans, loadPlans().filter((p) => p.id !== id));
  if (getActivePlanId() === id) removeRaw(KEYS.activePlan);
}

export function getActivePlanId(): string {
  const v = readRaw(KEYS.activePlan);
  return typeof v === 'string' ? v : '';
}

export const setActivePlanId = (id: string) => writeRaw(KEYS.activePlan, id);

/** The plan the visitor is currently working on, without creating one. */
export function getActivePlan(): PlanDraft | null {
  const id = getActivePlanId();
  return id ? getPlan(id) : null;
}

/** The plan the visitor is currently working on, creating one if needed. */
export function ensureActivePlan(): PlanDraft {
  const id = getActivePlanId();
  const existing = id ? getPlan(id) : null;
  if (existing) return existing;
  const latest = loadPlans()[0];
  if (latest) {
    setActivePlanId(latest.id);
    return latest;
  }
  const fresh = savePlan(blankPlan());
  setActivePlanId(fresh.id);
  return fresh;
}

/** True when a plan holds anything worth keeping. */
export function planHasContent(p: PlanDraft): boolean {
  return Boolean(
    p.occasion || p.themes.length || p.activities.length || p.ideas.length || p.date || p.timeOfDay ||
      p.name || p.email || p.phone || p.notes || p.experienceSlug ||
      p.preferences.timing || p.preferences.duration || p.preferences.pace || p.preferences.party ||
      p.preferences.neighbourhoods.length || p.preferences.dietary.length || p.preferences.accessibility.length
  );
}

/* ── Quote drafts ──────────────────────────────────────────────────── */

export const loadQuoteDrafts = (): QuoteDraft[] =>
  readList(KEYS.quoteDrafts, parseQuoteDraft).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export const getQuoteDraft = (targetPath: string) =>
  loadQuoteDrafts().find((q) => q.targetPath === targetPath) ?? null;

export function saveQuoteDraft(d: QuoteDraft) {
  const stamped = { ...d, updatedAt: new Date().toISOString() };
  const others = loadQuoteDrafts().filter((q) => q.targetPath !== d.targetPath);
  writeRaw(KEYS.quoteDrafts, [stamped, ...others].slice(0, 20));
}

export const deleteQuoteDraft = (targetPath: string) =>
  writeRaw(KEYS.quoteDrafts, loadQuoteDrafts().filter((q) => q.targetPath !== targetPath));

export function quoteDraftHasContent(q: QuoteDraft): boolean {
  return Boolean(q.date || q.timeWindow || q.name || q.email || q.phone || q.notes || q.adults !== 2 || q.children !== 0);
}

/* ── Submitted enquiries ───────────────────────────────────────────── */

export const loadSubmitted = (): SubmittedEnquiry[] =>
  readList(KEYS.submitted, parseSubmitted).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

export function addSubmitted(e: SubmittedEnquiry) {
  const others = loadSubmitted().filter((s) => s.reference !== e.reference);
  writeRaw(KEYS.submitted, [e, ...others].slice(0, MAX_SUBMITTED));
}

export const removeSubmitted = (reference: string) =>
  writeRaw(KEYS.submitted, loadSubmitted().filter((s) => s.reference !== reference));

export const clearSubmitted = () => writeRaw(KEYS.submitted, []);

/* ── Contact details the visitor already gave us (so they never type them twice) ── */

export function lastKnownContact(): { name: string; email: string; phone: string } {
  const sent = loadSubmitted()[0];
  const drafts = [...loadPlans(), ...loadQuoteDrafts()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const withEmail = drafts.find((d) => d.email && d.name);
  const withPhone = drafts.find((d) => d.phone);
  return {
    name: sent?.name || withEmail?.name || '',
    email: sent?.email || withEmail?.email || '',
    phone: withPhone?.phone || '',
  };
}

/* ── Legacy: theme selection from the old combination tray (migrated into the plan) ── */

const loadSelectedThemes = (): string[] => themeIds(readRaw(KEYS.themes));

/* ── React hook: re-render when any stored data changes ────────────── */

export interface LocalSnapshot {
  /** The plan that "Add to My Plan" actions write to (null until something is added). */
  activePlan: PlanDraft | null;
  plans: PlanDraft[];
  quoteDrafts: QuoteDraft[];
  submitted: SubmittedEnquiry[];
}

function snapshot(): LocalSnapshot {
  return {
    activePlan: getActivePlan(),
    plans: loadPlans().filter(planHasContent),
    quoteDrafts: loadQuoteDrafts().filter(quoteDraftHasContent),
    submitted: loadSubmitted(),
  };
}

export function useLocalData(): LocalSnapshot {
  const [data, setData] = useState<LocalSnapshot>(() => {
    migrateLegacy();
    return snapshot();
  });
  useEffect(() => {
    const refresh = () => setData(snapshot());
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener('storage', refresh); // other tabs
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return data;
}
