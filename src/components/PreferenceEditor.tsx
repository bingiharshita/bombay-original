import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Baby, Check, Coffee, Heart, Home, Minus, Plus, Rocket, Scale, Sparkles, User, Users, UsersRound,
} from 'lucide-react';
import { themes } from '@/data/themes';
import { DURATION_OPTIONS, PACE_OPTIONS, PARTY_OPTIONS, SUGGESTIONS, TIMING_OPTIONS } from '@/lib/interpret';
import type { VoicePreferences } from '@/lib/interpret';
import { EASE } from '@/components/motion';

/**
 * Tap-to-choose preferences. Every option is a chip or a card — no dropdowns — and
 * anything can be deselected or added in the visitor's own words. Used by the
 * Custom Builder and by the voice/text confirmation, so both feel the same.
 */

const ACTIVITY_IDEAS = uniq([
  'Food tasting', 'Heritage walk', 'Market browsing', 'Street art', 'Photography', 'Temple visit', 'Boat ride',
  'Local train ride', 'Sunset by the sea', 'Live music', 'Cooking class', 'Cycling', 'Dance class', 'Birdwatching',
  'Shopping', 'Meditation',
]);

const POPULAR_NEIGHBOURHOODS = [
  'Colaba', 'Fort', 'Kala Ghoda', 'Marine Drive', 'Bandra', 'Girgaon', 'Mohammed Ali Road', 'Crawford Market',
  'Malabar Hill', 'Dadar', 'Worli', 'Juhu', 'Khotachiwadi', 'Mahalaxmi',
];

const DIETARY_OPTIONS = [
  'Vegetarian', 'Vegan', 'Jain food (no onion or garlic)', 'Eggless', 'Gluten-free', 'Dairy-free', 'Nut allergy',
  'Halal', 'No beef', 'No pork', 'No seafood', 'Diabetic', 'Kosher', 'Non-vegetarian',
];

const ACCESS_OPTIONS = [
  'Wheelchair access', 'Step-free routes', 'Limited mobility', 'Rest breaks', 'Pushchair / stroller', 'Pregnancy',
  'Hearing support', 'Visual support',
];

const PACE_DETAIL: Record<string, { icon: typeof Coffee; text: string }> = {
  Relaxed: { icon: Coffee, text: 'Fewer stops, long chai breaks' },
  Balanced: { icon: Scale, text: 'A good mix of seeing and sitting' },
  Packed: { icon: Rocket, text: 'As much of the city as the day allows' },
};

const PARTY_ICON: Record<string, typeof User> = {
  Solo: User, Couple: Heart, Friends: UsersRound, Family: Home, 'With kids': Baby, Group: Users, Other: Sparkles,
};

function uniq<T>(a: T[]) {
  return [...new Set(a)];
}

export default function PreferenceEditor({
  value,
  onChange,
  showThemes = true,
  showTravellers = true,
  showTiming = true,
}: {
  value: VoicePreferences;
  onChange: (next: VoicePreferences) => void;
  showThemes?: boolean;
  showTravellers?: boolean;
  showTiming?: boolean;
}) {
  const set = <K extends keyof VoicePreferences>(k: K, v: VoicePreferences[K]) => onChange({ ...value, [k]: v });
  const toggleIn = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

  return (
    <div className="space-y-9">
      {showThemes && (
        <Group title="Mumbai themes" hint="Tap to add or remove.">
          <ThemeChips selected={value.themeIds} onToggle={(id) => set('themeIds', toggleIn(value.themeIds, id))} />
        </Group>
      )}

      <Group title="Things you’d love to do" hint="Pick as many as you like.">
        <MultiChips
          label="activity ideas"
          options={ACTIVITY_IDEAS}
          selected={value.activities}
          onChange={(v) => set('activities', v)}
          suggestions={SUGGESTIONS.activities}
          addLabel="Add your own idea"
          visible={10}
        />
      </Group>

      {showTiming && (
        <Group title="Best time of day">
          <SingleChips label="Best time of day" options={TIMING_OPTIONS} value={value.timing} onChange={(v) => set('timing', v)} />
        </Group>
      )}

      <Group title="How long?">
        <SingleChips label="How long" options={DURATION_OPTIONS} value={value.duration} onChange={(v) => set('duration', v)} />
      </Group>

      <Group title="Pace">
        <div className="grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Pace">
          {uniq([...PACE_OPTIONS, ...(value.pace && !PACE_OPTIONS.includes(value.pace) ? [value.pace] : [])]).map((p) => {
            const active = value.pace === p;
            const d = PACE_DETAIL[p];
            const Icon = d?.icon ?? Sparkles;
            return (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => set('pace', active ? '' : p)}
                className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-all duration-300 ease-soft active:scale-[0.98] ${
                  active ? 'border-ink-900 bg-ink-900 text-cream-50 shadow-card' : 'border-ink-900/10 bg-white hover:border-ink-900/35'
                }`}
              >
                <Icon size={19} className={`mt-0.5 shrink-0 ${active ? 'text-mango-300' : 'text-coral-500'}`} />
                <span>
                  <span className="block text-[15px] font-semibold">{p}</span>
                  {d && <span className={`mt-0.5 block text-[13px] leading-snug ${active ? 'text-cream-200/70' : 'text-ink-500'}`}>{d.text}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Travelling as">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Travelling as">
          {uniq([...PARTY_OPTIONS, ...(value.party && !PARTY_OPTIONS.includes(value.party) ? [value.party] : [])]).map((p) => {
            const Icon = PARTY_ICON[p] ?? Sparkles;
            const active = value.party === p;
            return (
              <Chip key={p} active={active} role="radio" onClick={() => set('party', active ? '' : p)}>
                <Icon size={14} className={active ? 'text-mango-300' : 'text-ink-500'} /> {p}
              </Chip>
            );
          })}
        </div>
      </Group>

      {showTravellers && (
        <Group title="How many of you?">
          <TravellerStepper value={value.travellers} onChange={(v) => set('travellers', v)} />
        </Group>
      )}

      <Group title="Neighbourhoods" hint="Places you’d like to see, or where you’re staying.">
        <MultiChips
          label="neighbourhoods"
          options={POPULAR_NEIGHBOURHOODS}
          selected={value.neighbourhoods}
          onChange={(v) => set('neighbourhoods', v)}
          suggestions={SUGGESTIONS.neighbourhoods}
          addLabel="Add a neighbourhood"
          visible={8}
        />
      </Group>

      <Group title="Food needs" hint="So every stop works for everyone.">
        <MultiChips
          label="dietary requirements"
          options={DIETARY_OPTIONS}
          selected={value.dietary}
          onChange={(v) => set('dietary', v)}
          suggestions={SUGGESTIONS.dietary}
          addLabel="Add a food need"
          visible={7}
        />
      </Group>

      <Group title="Access needs" hint="We plan the route around these.">
        <MultiChips
          label="accessibility requirements"
          options={ACCESS_OPTIONS}
          selected={value.accessibility}
          onChange={(v) => set('accessibility', v)}
          suggestions={SUGGESTIONS.accessibility}
          addLabel="Add an access need"
          visible={5}
        />
      </Group>
    </div>
  );
}

/* ── Building blocks ─────────────────────────────────────────────── */

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-display text-lg font-semibold text-ink-900">
        {title}
        {hint && <span className="ml-2 font-sans text-[13px] font-normal text-ink-500">{hint}</span>}
      </p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Chip({
  active, onClick, children, role, label,
}: { active: boolean; onClick: () => void; children: ReactNode; role?: 'radio'; label?: string }) {
  return (
    <motion.button
      type="button"
      layout="position"
      role={role}
      aria-checked={role === 'radio' ? active : undefined}
      aria-pressed={role ? undefined : active}
      aria-label={label}
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.25, ease: EASE }}
      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-[14px] font-medium transition-colors duration-200 ${
        active ? 'bg-ink-900 text-cream-50 shadow-soft' : 'bg-white text-ink-800 ring-1 ring-ink-900/10 hover:ring-ink-900/35'
      }`}
    >
      <AnimatePresence initial={false}>
        {active && !role && (
          <motion.span
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 'auto', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="inline-flex overflow-hidden"
          >
            <Check size={14} strokeWidth={3} className="text-mango-300" />
          </motion.span>
        )}
      </AnimatePresence>
      {children}
    </motion.button>
  );
}

function SingleChips({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  // Keep a detected custom value (e.g. "3 hours") visible and selected rather than dropping it.
  const all = value && !options.includes(value) ? [...options, value] : options;
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
      {all.map((o) => (
        <Chip key={o} role="radio" active={value === o} onClick={() => onChange(value === o ? '' : o)}>
          {o}
        </Chip>
      ))}
    </div>
  );
}

function MultiChips({
  label, options, selected, onChange, suggestions, addLabel, visible,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (v: string[]) => void;
  suggestions: string[];
  addLabel: string;
  visible: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const lower = (s: string) => s.toLowerCase();
  const custom = selected.filter((s) => !options.some((o) => lower(o) === lower(s)));
  const shownOptions = expanded ? options : options.slice(0, visible);
  // Selected options beyond the fold stay visible so a choice never disappears.
  const extraSelected = options.slice(visible).filter((o) => !expanded && selected.includes(o));
  const hiddenCount = options.length - shownOptions.length - extraSelected.length;
  const toggle = (o: string) => onChange(selected.includes(o) ? selected.filter((x) => x !== o) : [...selected, o]);

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      {[...shownOptions, ...extraSelected, ...custom].map((o) => (
        <Chip key={o} active={selected.includes(o)} onClick={() => toggle(o)}>
          {o}
        </Chip>
      ))}
      {hiddenCount > 0 && (
        <button type="button" onClick={() => setExpanded(true)} className="min-h-[40px] px-2 text-[13px] font-semibold text-ink-600 underline-offset-4 hover:text-ink-900 hover:underline">
          +{hiddenCount} more
        </button>
      )}
      <CustomAdder
        label={addLabel}
        suggestions={suggestions.filter((s) => !selected.some((x) => lower(x) === lower(s)))}
        onAdd={(v) => {
          const match = options.find((o) => lower(o) === lower(v));
          const val = match ?? v;
          if (!selected.some((x) => lower(x) === lower(val))) onChange([...selected, val]);
        }}
      />
    </div>
  );
}

function CustomAdder({ label, suggestions, onAdd }: { label: string; suggestions: string[]; onAdd: (v: string) => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  const commit = () => {
    const v = text.trim().replace(/\s+/g, ' ').slice(0, 80);
    if (v) onAdd(v.charAt(0).toUpperCase() + v.slice(1));
    setText('');
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-dashed border-ink-900/25 px-4 text-[14px] text-ink-600 transition-colors hover:border-coral-500 hover:text-ink-900"
      >
        <Plus size={13} /> Other
        <span className="sr-only">: {label}</span>
      </button>
    );
  }

  return (
    <span className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-coral-500 bg-white py-0.5 pl-4 pr-1">
      <label htmlFor={id} className="sr-only">{label}</label>
      <input
        id={id}
        autoFocus
        list={`${id}-list`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            e.stopPropagation();
            setText('');
            setOpen(false);
          }
        }}
        onBlur={() => (text.trim() ? commit() : setOpen(false))}
        placeholder="Type it…"
        className="w-40 bg-transparent py-1 text-[16px] outline-none placeholder:text-ink-500/60 sm:text-[14px]"
      />
      <datalist id={`${id}-list`}>
        {suggestions.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={commit}
        className="flex h-8 items-center rounded-full bg-ink-900 px-3.5 text-[12px] font-semibold text-white"
      >
        Add
      </button>
    </span>
  );
}

function ThemeChips({ selected, onToggle }: { selected: string[]; onToggle: (id: string) => void }) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? themes : themes.filter((t) => selected.includes(t.id));
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Mumbai themes">
      {shown.map((t) => (
        <Chip key={t.id} active={selected.includes(t.id)} onClick={() => onToggle(t.id)}>
          {t.title}
        </Chip>
      ))}
      {selected.length === 0 && !showAll && <span className="text-[14px] italic text-ink-500">None picked up yet.</span>}
      {!showAll && (
        <button type="button" onClick={() => setShowAll(true)} className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-dashed border-ink-900/25 px-4 text-[14px] text-ink-600 hover:border-coral-500 hover:text-ink-900">
          <Plus size={13} /> Show all 16 themes
        </button>
      )}
    </div>
  );
}

function TravellerStepper({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  const n = value ?? 0;
  return (
    <div className="flex items-center gap-3" role="group" aria-label="Number of travellers">
      <button type="button" onClick={() => onChange(n <= 1 ? null : n - 1)} disabled={value === null} className="flex h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-ink-900/15 transition-all hover:ring-coral-500 active:scale-95 disabled:opacity-30" aria-label="Fewer travellers">
        <Minus size={15} />
      </button>
      <span className="min-w-[7rem] text-center text-[15px] text-ink-800" aria-live="polite" data-testid="traveller-count">
        {value === null ? <span className="italic text-ink-500">Not mentioned</span> : <><strong className="font-display text-2xl tabular-nums">{value}</strong> {value === 1 ? 'person' : 'people'}</>}
      </span>
      <button type="button" onClick={() => onChange(Math.min(40, n + 1))} disabled={n >= 40} className="flex h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-ink-900/15 transition-all hover:ring-coral-500 active:scale-95 disabled:opacity-30" aria-label="More travellers">
        <Plus size={15} />
      </button>
    </div>
  );
}
