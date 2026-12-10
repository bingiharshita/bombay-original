import { toast } from '@/components/Toaster';
import {
  addActivityToPlan, removeActivityFromPlan, toggleExperienceInPlan, toggleNeighbourhoodInPlan, toggleThemeInPlan,
} from '@/lib/planActions';
import type { PlannedActivity } from '@/lib/storage';

/** Plan actions with consistent, friendly feedback. The sticky plan bar shows the running total. */

export function toggleThemeWithFeedback(themeId: string, title: string) {
  const added = toggleThemeInPlan(themeId);
  toast(
    added
      ? { title: 'Added to your plan', body: title }
      : { title: 'Removed from your plan', body: title, tone: 'info' }
  );
}

export function toggleActivityWithFeedback(activity: PlannedActivity, inPlan: boolean) {
  if (inPlan) {
    removeActivityFromPlan(activity.key);
    toast({ title: 'Removed from your plan', body: activity.title, tone: 'info' });
  } else {
    addActivityToPlan(activity);
    toast({ title: 'Added to your plan', body: activity.title });
  }
}

export function toggleExperienceWithFeedback(slug: string, title: string) {
  const added = toggleExperienceInPlan(slug);
  toast(
    added
      ? { title: 'Added to your plan', body: title }
      : { title: 'Removed from your plan', body: title, tone: 'info' }
  );
}

export function toggleNeighbourhoodWithFeedback(name: string) {
  const added = toggleNeighbourhoodInPlan(name);
  toast(
    added
      ? { title: `${name} noted for your day`, body: 'Saved in your plan’s preferences.' }
      : { title: `${name} removed from your preferences`, tone: 'info' }
  );
}
