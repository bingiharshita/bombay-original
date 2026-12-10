/**
 * Extracts travel preferences from free-form text (spoken or typed).
 *
 * Ground rules — this function must never invent anything:
 *   - Matches whole words / phrases only ("comfortable" never matches "fort").
 *   - Ignores negated mentions ("no nightlife", "not vegetarian", "non-veg").
 *   - Traveller counts only come from an explicit number or an unambiguous phrase
 *     ("just me", "the two of us", "me and my wife"). "Couple" or "family" set the
 *     party type but never a count.
 *   - Dates and specific times are never produced. Timing is a part of day only.
 * Everything detected is shown to the visitor for editing before it is applied.
 */
import { themes } from '@/data/themes';

export interface VoicePreferences {
  themeIds: string[];
  activities: string[];
  timing: string;
  duration: string;
  /** Explicit headcount, or null when not stated. */
  travellers: number | null;
  party: string;
  neighbourhoods: string[];
  dietary: string[];
  accessibility: string[];
  pace: string;
}

export const emptyVoicePreferences: VoicePreferences = {
  themeIds: [],
  activities: [],
  timing: '',
  duration: '',
  travellers: null,
  party: '',
  neighbourhoods: [],
  dietary: [],
  accessibility: [],
  pace: '',
};

export const TIMING_OPTIONS = ['Early morning', 'Morning', 'Afternoon', 'Evening', 'Late night'];
export const DURATION_OPTIONS = ['A couple of hours', 'Half a day', 'A full day', 'Multiple days', 'Not sure yet'];
export const PACE_OPTIONS = ['Relaxed', 'Balanced', 'Packed'];
export const PARTY_OPTIONS = ['Solo', 'Couple', 'Friends', 'Family', 'With kids', 'Group', 'Other'];

/* ── Matching primitives ───────────────────────────────────────────── */

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function phraseRe(phrase: string): RegExp {
  // Spaces and hyphens are interchangeable: "half day" ≈ "half-day".
  const body = phrase
    .split(/[\s-]+/)
    .map(escapeRe)
    .join('[\\s-]+');
  return new RegExp(`(?:^|[^a-z0-9])(${body})(?=$|[^a-z0-9])`, 'g');
}

const NEGATION = /\b(no|not|non|without|avoid|avoiding|skip|skipping|dont|don't|do not|never|nothing|hate|except|rather not|not into|not interested in|isn't|aren't)\b[^.,;!?]*$/;

/** True when the text just before `index` (same clause) negates it. */
function isNegated(text: string, index: number): boolean {
  let before = text.slice(Math.max(0, index - 40), index);
  // Only look within the current clause.
  const cut = Math.max(before.lastIndexOf('.'), before.lastIndexOf(','), before.lastIndexOf(';'), before.lastIndexOf('!'), before.lastIndexOf('?'), before.lastIndexOf(' but '), before.lastIndexOf(' and '));
  if (cut >= 0) before = before.slice(cut + 1);
  if (/non[\s-]*$/.test(before)) return true;
  // Negation only counts if it is within ~4 words of the match.
  const words = before.trim().split(/\s+/).slice(-4).join(' ');
  return NEGATION.test(words);
}

interface Hit {
  index: number;
  end: number;
}

/** Earliest non-negated occurrence of any phrase, or null. */
function find(text: string, phrases: string[], opts: { allowNegated?: boolean } = {}): Hit | null {
  let best: Hit | null = null;
  for (const p of phrases) {
    const re = phraseRe(p);
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const index = m.index + m[0].indexOf(m[1]);
      if (!opts.allowNegated && isNegated(text, index)) continue;
      if (!best || index < best.index) best = { index, end: index + m[1].length };
      break;
    }
  }
  return best;
}

const has = (text: string, phrases: string[], opts?: { allowNegated?: boolean }) => find(text, phrases, opts) !== null;

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
};
const NUM = `(\\d{1,2}|${Object.keys(NUMBER_WORDS).join('|')})`;
const toNum = (s: string) => (/^\d+$/.test(s) ? parseInt(s, 10) : NUMBER_WORDS[s] ?? NaN);

function normalise(text: string): string {
  return ` ${text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()} `;
}

/* ── Vocabularies ──────────────────────────────────────────────────── */

const ACTIVITIES: [string, string[]][] = [
  ['Photography', ['photography', 'photo walk', 'take photos', 'take pictures', 'photographs']],
  ['Cooking class', ['cooking class', 'cookery class', 'learn to cook', 'cooking lesson']],
  ['Cycling', ['cycling', 'bike ride', 'bicycle', 'cycle ride']],
  ['Kayaking', ['kayak', 'kayaking']],
  ['Hiking', ['hike', 'hiking', 'trek', 'trekking']],
  ['Boat ride', ['boat ride', 'boat trip', 'ferry', 'ferry ride']],
  ['Shopping', ['shopping']],
  ['Food tasting', ['food tasting', 'tasting', 'food walk', 'food tour']],
  ['Street art', ['street art', 'murals', 'graffiti']],
  ['Live music', ['live music', 'concert', 'gig', 'jazz']],
  ['Dance class', ['dance class', 'dance lesson', 'learn to dance', 'bollywood dancing']],
  ['Yoga', ['yoga']],
  ['Meditation', ['meditation', 'meditate']],
  ['Birdwatching', ['birdwatching', 'bird watching', 'flamingos', 'flamingo']],
  ['Gallery visits', ['gallery', 'galleries']],
  ['Museum visit', ['museum', 'museums']],
  ['Local train ride', ['local train', 'train ride']],
  ['Heritage walk', ['heritage walk', 'walking tour', 'architecture walk']],
  ['Cricket', ['cricket']],
  ['Sunset viewing', ['watch the sunset', 'see the sunset', 'sunset view']],
];

const TIMING: [string, string[]][] = [
  ['Early morning', ['early morning', 'sunrise', 'dawn', 'first light', 'crack of dawn']],
  ['Late night', ['late night', 'late at night', 'midnight', 'after dark', 'night']],
  ['Morning', ['morning', 'mornings', 'before noon', 'before lunch']],
  ['Afternoon', ['afternoon', 'midday', 'noon', 'lunchtime', 'after lunch']],
  ['Evening', ['evening', 'evenings', 'sunset', 'dusk', 'golden hour', 'after work']],
];

const PACE: [string, string[]][] = [
  ['Relaxed', ['relaxed', 'relaxing', 'slow', 'slowly', 'leisurely', 'unhurried', 'easy pace', 'laid back', 'gentle pace', 'take it easy', 'no rush', 'not rushed', 'chilled', 'chill']],
  ['Packed', ['action packed', 'jam packed', 'packed day', 'packed schedule', 'fast paced', 'as much as possible', 'as much as we can', 'see everything', 'cram in', 'pack in', 'full on']],
  ['Balanced', ['balanced', 'moderate pace', 'medium pace', 'steady pace']],
];

const NEIGHBOURHOODS: [string, string[]][] = [
  ['Colaba', ['colaba']],
  ['Fort', ['fort district', 'fort area', 'the fort area', 'in fort', 'around fort']],
  ['Kala Ghoda', ['kala ghoda']],
  ['Bandra', ['bandra']],
  ['Juhu', ['juhu']],
  ['Dadar', ['dadar']],
  ['Worli', ['worli']],
  ['Marine Drive', ['marine drive', "queen's necklace"]],
  ['Girgaon Chowpatty', ['chowpatty', 'girgaon chowpatty']],
  ['Girgaon', ['girgaon']],
  ['Powai', ['powai']],
  ['Andheri', ['andheri']],
  ['Malabar Hill', ['malabar hill']],
  ['Mazgaon', ['mazgaon']],
  ['Byculla', ['byculla']],
  ['Dharavi', ['dharavi']],
  ['Crawford Market', ['crawford market']],
  ['Mohammed Ali Road', ['mohammed ali road', 'mohammad ali road']],
  ['Bhuleshwar', ['bhuleshwar']],
  ['Khotachiwadi', ['khotachiwadi']],
  ['Matunga', ['matunga']],
  ['Versova', ['versova']],
  ['Elephanta Island', ['elephanta']],
  ['Banganga', ['banganga']],
  ['Gateway of India', ['gateway of india', 'the gateway']],
  ['Lower Parel', ['lower parel']],
  ['Mahim', ['mahim']],
  ['Chor Bazaar', ['chor bazaar']],
  ['Mahalaxmi', ['mahalaxmi', 'mahalakshmi']],
  ['Churchgate', ['churchgate']],
  ['Nariman Point', ['nariman point']],
  ['Sanjay Gandhi National Park', ['sanjay gandhi', 'national park', 'sgnp']],
  ['Haji Ali', ['haji ali']],
  ['Ballard Estate', ['ballard estate']],
  ['Sassoon Dock', ['sassoon dock']],
];

/** [label, phrases, phrasesThatAreThemselvesNegative] */
const DIETARY: [string, string[], boolean?][] = [
  ['Non-vegetarian', ['non veg', 'non vegetarian', 'nonveg'], true],
  ['Vegetarian', ['vegetarian', 'vegetarians', 'veggie', 'pure veg']],
  ['Vegan', ['vegan', 'vegans', 'plant based']],
  ['Jain food (no onion or garlic)', ['jain food', 'jain diet', 'jain meals', 'no onion', 'no garlic'], true],
  ['Halal', ['halal']],
  ['Kosher', ['kosher']],
  ['Gluten-free', ['gluten free', 'gluten intolerant', 'coeliac', 'celiac', 'no gluten'], true],
  ['Nut allergy', ['nut allergy', 'nut allergies', 'allergic to nuts', 'peanut allergy', 'allergic to peanuts', 'tree nut'], true],
  ['Dairy-free', ['lactose intolerant', 'lactose', 'dairy free', 'no dairy'], true],
  ['Eggless', ['eggless', 'no eggs', 'egg free'], true],
  ['No beef', ['no beef', "don't eat beef", 'do not eat beef'], true],
  ['No pork', ['no pork', "don't eat pork", 'do not eat pork'], true],
  ['No seafood', ['no seafood', 'allergic to seafood', 'shellfish allergy', 'allergic to shellfish', "don't eat fish", 'no fish'], true],
  ['Diabetic', ['diabetic', 'diabetes']],
  ['Not spicy', ['not spicy', 'no spice', "can't handle spice", 'mild food', 'less spicy', 'not too spicy'], true],
];

const ACCESSIBILITY: [string, string[], boolean?][] = [
  ['Wheelchair access', ['wheelchair', 'wheel chair']],
  ['Limited mobility', ['limited mobility', 'mobility issues', 'mobility problems', "can't walk far", 'cannot walk far', 'can not walk far', 'difficulty walking', 'trouble walking', 'bad knee', 'bad knees', 'knee problems', 'walking stick', 'bad back', 'bad hip'], true],
  ['Step-free routes', ['step free', 'no stairs', 'avoid stairs', "can't climb stairs", 'cannot climb stairs', 'no steps'], true],
  ['Hearing support', ['hard of hearing', 'deaf', 'hearing impaired', 'hearing aid']],
  ['Visual support', ['blind', 'visually impaired', 'low vision', 'partially sighted']],
  ['Pushchair / stroller', ['stroller', 'pram', 'pushchair', 'baby buggy']],
  ['Pregnancy', ['pregnant', 'pregnancy']],
  ['Rest breaks', ['need breaks', 'frequent breaks', 'lots of rest', 'need to sit']],
];

/* ── Main entry ────────────────────────────────────────────────────── */

export function interpret(input: string): VoicePreferences {
  const t = normalise(input);
  const prefs: VoicePreferences = {
    ...emptyVoicePreferences,
    themeIds: [],
    activities: [],
    neighbourhoods: [],
    dietary: [],
    accessibility: [],
  };
  if (t.trim().length === 0) return prefs;

  // Themes
  for (const theme of themes) {
    if (has(t, theme.keywords)) prefs.themeIds.push(theme.id);
  }

  // Activities
  for (const [label, phrases] of ACTIVITIES) {
    if (has(t, phrases)) prefs.activities.push(label);
  }

  // Timing — the earliest-mentioned part of the day; more specific phrases are masked first
  {
    let masked = t;
    let best: { label: string; index: number } | null = null;
    for (const [label, phrases] of TIMING) {
      const hit = find(masked, phrases);
      if (hit && (!best || hit.index < best.index)) best = { label, index: hit.index };
      // Mask all occurrences so "early morning" doesn't also count as "morning".
      for (const p of phrases) masked = masked.replace(phraseRe(p), (m) => ' '.repeat(m.length));
    }
    // "late morning" / "mid morning" are mornings, not late nights
    if (best?.label === 'Late night' && has(t, ['late morning', 'mid morning'])) best = { label: 'Morning', index: 0 };
    prefs.timing = best?.label ?? '';
  }

  // Duration
  {
    const hours = new RegExp(`(?:^|[^a-z0-9])(?:${NUM}|a couple of|a few|few)\\s*(?:hours?|hrs?)\\b`).exec(t);
    if (has(t, ['half day', 'half a day'])) prefs.duration = 'Half a day';
    else if (has(t, ['full day', 'whole day', 'all day', 'entire day'])) prefs.duration = 'A full day';
    else if (hours) {
      const n = hours[1] ? toNum(hours[1]) : NaN;
      prefs.duration = Number.isFinite(n) ? `${n} hour${n === 1 ? '' : 's'}` : 'A couple of hours';
    } else if (new RegExp(`(?:^|[^a-z0-9])${NUM}\\s*days?\\b`).test(t) || has(t, ['weekend', 'couple of days', 'few days'])) {
      prefs.duration = 'Multiple days';
    }
  }

  // Travellers: explicit counts only
  {
    // "four of us" is a head-count; "one of us is vegan" / "two of us are vegetarian" describe a subset, not the group.
    const SUBSET = '(?!\\s+(?:is|are|has|have|need|needs|use|uses|eat|eats|can|cannot|can\'t|don\'t|doesn\'t|prefer|prefers|will|would|like|likes|love|loves|want|wants|who|uses)\\b)';
    const countRe = new RegExp(`(?:^|[^a-z0-9])${NUM}\\s+(?:people|persons|guests|travellers|travelers|pax|of us${SUBSET}|adults|in our group|in total)\\b`, 'g');
    const kidsRe = new RegExp(`(?:^|[^a-z0-9])${NUM}\\s+(?:kids|children|child|little ones|teenagers|teens)\\b`);
    const adultsRe = new RegExp(`(?:^|[^a-z0-9])${NUM}\\s+adults?\\b`);
    // "the two of us" / "all four of us" always means the whole group.
    const wholeRe = new RegExp(`(?:^|[^a-z0-9])(?:the|all)\\s+${NUM}\\s+of us\\b`);
    const whole = wholeRe.exec(t);
    const adults = adultsRe.exec(t);
    const kids = kidsRe.exec(t);
    const total = countRe.exec(t);
    if (adults) {
      prefs.travellers = toNum(adults[1]) + (kids ? toNum(kids[1]) : 0);
    } else if (whole) {
      prefs.travellers = toNum(whole[1]);
    } else if (total) {
      prefs.travellers = toNum(total[1]);
    } else if (has(t, ['just me', 'by myself', 'on my own', 'travelling alone', 'traveling alone', 'solo traveller', 'solo traveler', 'travelling solo', 'traveling solo', 'i am alone', "i'm alone"])) {
      prefs.travellers = 1;
    } else if (has(t, ['me and my wife', 'me and my husband', 'me and my partner', 'me and my girlfriend', 'me and my boyfriend', 'me and my fiance', 'me and my fiancee', 'my wife and i', 'my husband and i', 'my partner and i'])) {
      prefs.travellers = 2;
    }
    if (prefs.travellers !== null && (!Number.isFinite(prefs.travellers) || prefs.travellers < 1 || prefs.travellers > 40)) {
      prefs.travellers = null;
    }

    if (has(t, ['solo', 'just me', 'by myself', 'on my own', 'alone'])) prefs.party = 'Solo';
    else if (has(t, ['honeymoon', 'couple', 'my wife', 'my husband', 'my partner', 'my girlfriend', 'my boyfriend', 'my fiance', 'my fiancee', 'romantic'])) prefs.party = 'Couple';
    else if (has(t, ['kids', 'children', 'my son', 'my daughter', 'toddler', 'toddlers'])) prefs.party = 'With kids';
    else if (has(t, ['family', 'my parents', 'grandparents'])) prefs.party = 'Family';
    else if (has(t, ['colleagues', 'coworkers', 'co workers', 'work team', 'our team', 'offsite', 'a group of', 'our group'])) prefs.party = 'Group';
    else if (has(t, ['friends', 'my mates', 'bachelor', 'bachelorette', 'hen party', 'stag party'])) prefs.party = 'Friends';
  }

  // Neighbourhoods
  for (const [label, phrases] of NEIGHBOURHOODS) {
    if (has(t, phrases)) prefs.neighbourhoods.push(label);
  }
  // "Girgaon Chowpatty" shouldn't also produce plain "Girgaon"
  if (prefs.neighbourhoods.includes('Girgaon Chowpatty')) {
    prefs.neighbourhoods = prefs.neighbourhoods.filter((n) => n !== 'Girgaon');
  }

  // Dietary
  for (const [label, phrases, selfNegative] of DIETARY) {
    if (has(t, phrases, { allowNegated: selfNegative })) prefs.dietary.push(label);
  }
  // "non-veg" is not "vegetarian"
  if (prefs.dietary.includes('Non-vegetarian')) prefs.dietary = prefs.dietary.filter((d) => d !== 'Vegetarian');
  {
    const allergy = /allergic to ([a-z]+(?: [a-z]+)?)/.exec(t);
    if (allergy && !prefs.dietary.some((d) => /allerg|seafood|dairy|gluten/i.test(d))) {
      const what = allergy[1].replace(/\b(and|but|so|too|also)\b.*$/, '').trim();
      if (what) prefs.dietary.push(`Allergy: ${what}`);
    }
  }

  // Accessibility
  for (const [label, phrases, selfNegative] of ACCESSIBILITY) {
    if (has(t, phrases, { allowNegated: selfNegative })) prefs.accessibility.push(label);
  }

  // Pace
  for (const [label, phrases] of PACE) {
    if (has(t, phrases, { allowNegated: label === 'Relaxed' && has(t, ['not rushed', 'no rush'], { allowNegated: true }) })) {
      prefs.pace = label;
      break;
    }
  }

  return prefs;
}

export function hasAnyPreference(p: VoicePreferences): boolean {
  return (
    p.themeIds.length > 0 || p.activities.length > 0 || !!p.timing || !!p.duration ||
    p.travellers !== null || !!p.party || p.neighbourhoods.length > 0 || p.dietary.length > 0 ||
    p.accessibility.length > 0 || !!p.pace
  );
}

/** Map a detected part-of-day to the builder's time-of-day values. */
export function timingToTimeOfDay(timing: string): string {
  switch (timing) {
    case 'Early morning':
    case 'Morning':
      return 'morning';
    case 'Afternoon':
      return 'afternoon';
    case 'Evening':
      return 'evening';
    case 'Late night':
      return 'night';
    default:
      return '';
  }
}

/** Suggestion lists for the editable confirmation UI. */
export const SUGGESTIONS = {
  activities: ACTIVITIES.map(([l]) => l),
  neighbourhoods: NEIGHBOURHOODS.map(([l]) => l),
  dietary: DIETARY.map(([l]) => l),
  accessibility: ACCESSIBILITY.map(([l]) => l),
};
