import { ensureActivePlan, getActivePlan, savePlan } from '@/lib/storage';
import type { PlanDraft, PlannedActivity } from '@/lib/storage';
import { experiences } from '@/data/experiences';
import { themes } from '@/data/themes';

/**
 * Every "Add to My Plan" action in the site writes to the visitor's one active plan
 * (the same draft the Custom Builder edits). There is no separate store.
 */

const update = (fn: (p: PlanDraft) => PlanDraft) => savePlan(fn(ensureActivePlan()));

/* ── Themes ─────────────────────────────────────────────────────────── */

export function addThemeToPlan(themeId: string): boolean {
  const plan = ensureActivePlan();
  if (plan.themes.includes(themeId)) return false;
  savePlan({ ...plan, themes: [...plan.themes, themeId] });
  return true;
}

export function removeThemeFromPlan(themeId: string) {
  const plan = getActivePlan();
  if (!plan) return;
  savePlan({ ...plan, themes: plan.themes.filter((t) => t !== themeId) });
}

/** Returns true when the theme is now in the plan. */
export function toggleThemeInPlan(themeId: string): boolean {
  const plan = getActivePlan();
  if (plan?.themes.includes(themeId)) {
    removeThemeFromPlan(themeId);
    return false;
  }
  addThemeToPlan(themeId);
  return true;
}

/* ── Places / activities ────────────────────────────────────────────── */

/**
 * Adds a place or experience to the visitor's current plan. Returns false if already there.
 * Its theme is remembered on the item (and sent with the enquiry) but not added as a
 * separate pick, so every tap adds exactly one thing.
 */
export function addActivityToPlan(a: PlannedActivity): boolean {
  const plan = ensureActivePlan();
  if (plan.activities.some((x) => x.key === a.key)) return false;
  savePlan({ ...plan, activities: [...plan.activities, a] });
  return true;
}

export function removeActivityFromPlan(key: string) {
  const plan = getActivePlan();
  if (!plan) return;
  savePlan({ ...plan, activities: plan.activities.filter((x) => x.key !== key) });
}

/** Keys of activities in the current plan (for "added" states). */
export function activePlanActivityKeys(): string[] {
  return getActivePlan()?.activities.map((a) => a.key) ?? [];
}

/* ── Ready-made experiences (stored as planned activities) ──────────── */

export const experienceKey = (slug: string) => `experience:${slug}`;

/** Returns true when the experience is now in the plan. */
export function toggleExperienceInPlan(slug: string): boolean {
  const key = experienceKey(slug);
  if (getActivePlan()?.activities.some((a) => a.key === key)) {
    removeActivityFromPlan(key);
    return false;
  }
  const exp = experiences.find((e) => e.slug === slug);
  if (!exp) return false;
  const themeId = themes.find((t) => t.experienceSlugs.includes(slug))?.id ?? themes[0].id;
  addActivityToPlan({ key, title: exp.title, themeId });
  return true;
}

/* ── Neighbourhood preferences ──────────────────────────────────────── */

/** Returns true when the neighbourhood is now in the plan's preferences. */
export function toggleNeighbourhoodInPlan(name: string): boolean {
  let added = false;
  update((p) => {
    const has = p.preferences.neighbourhoods.includes(name);
    added = !has;
    return {
      ...p,
      preferences: {
        ...p.preferences,
        neighbourhoods: has ? p.preferences.neighbourhoods.filter((n) => n !== name) : [...p.preferences.neighbourhoods, name],
      },
    };
  });
  return added;
}

/* ── Counting ───────────────────────────────────────────────────────── */

/** Things the visitor has added: every theme, place and ready-made experience counts once. */
export function planItemCount(p: PlanDraft | null | undefined): number {
  return p ? p.themes.length + p.activities.length : 0;
}

/** Theme ids to send with an enquiry: picked themes plus the themes of picked places. */
export function planInterestIds(p: PlanDraft): string[] {
  return [...new Set([...p.themes, ...p.activities.filter((a) => !a.key.startsWith('experience:')).map((a) => a.themeId)])];
}
