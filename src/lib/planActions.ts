import { ensureActivePlan, getActivePlanId, getPlan, savePlan } from '@/lib/storage';
import type { PlannedActivity } from '@/lib/storage';

/** Adds an activity (and its theme) to the visitor's current plan. Returns false if already there. */
export function addActivityToPlan(a: PlannedActivity): boolean {
  const plan = ensureActivePlan();
  if (plan.activities.some((x) => x.key === a.key)) return false;
  savePlan({
    ...plan,
    activities: [...plan.activities, a],
    themes: plan.themes.includes(a.themeId) ? plan.themes : [...plan.themes, a.themeId],
  });
  return true;
}

export function removeActivityFromPlan(key: string) {
  const id = getActivePlanId();
  const plan = id ? getPlan(id) : null;
  if (!plan) return;
  savePlan({ ...plan, activities: plan.activities.filter((x) => x.key !== key) });
}

export function addThemeToPlan(themeId: string): boolean {
  const plan = ensureActivePlan();
  if (plan.themes.includes(themeId)) return false;
  savePlan({ ...plan, themes: [...plan.themes, themeId] });
  return true;
}

/** Keys of activities in the current plan (for "added" states). */
export function activePlanActivityKeys(): string[] {
  const id = getActivePlanId();
  const plan = id ? getPlan(id) : null;
  return plan ? plan.activities.map((a) => a.key) : [];
}
