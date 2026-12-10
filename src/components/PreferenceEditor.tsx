import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, X } from 'lucide-react';
import { themes } from '@/data/themes';
import { DURATION_OPTIONS, PACE_OPTIONS, PARTY_OPTIONS, SUGGESTIONS, TIMING_OPTIONS } from '@/lib/interpret';
import type { VoicePreferences } from '@/lib/interpret';

/**
 * Fully editable view of detected preferences. Every category can be added to,
 * removed from or changed. Nothing here is applied until the parent decides to.
 */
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

  return (
    <div className="space-y-6">
      {showThemes && (
        <Section title="Mumbai themes">
          <ChipList
            items={value.themeIds.map((id) => themes.find((t) => t.id === id)?.title ?? id)}
            onRemove={(i) => set('themeIds', value.themeIds.filter((_, idx) => idx !== i))}
            emptyText="None mentioned"
          >
            <ThemeAdder excluded={value.themeIds} onAdd={(id) => set('themeIds', [...value.themeIds, id])} />
          </ChipList>
        </Section>
      )}

      <Section title="Activity ideas">
        <ChipList
          items={value.activities}
          onRemove={(i) => set('activities', value.activities.filter((_, idx) => idx !== i))}
          emptyText="None mentioned"
        >
          <TextAdder label="Add an activity" suggestions={SUGGESTIONS.activities} existing={value.activities} onAdd={(v) => set('activities', [...value.activities, v])} />
        </ChipList>
      </Section>

      <div className="grid gap-4 sm:grid-cols-2">
        {showTiming && <SelectPref label="Preferred timing" value={value.timing} options={TIMING_OPTIONS} onChange={(v) => set('timing', v)} />}
        <SelectPref label="Duration" value={value.duration} options={DURATION_OPTIONS} onChange={(v) => set('duration', v)} />
        <SelectPref label="Pace" value={value.pace} options={PACE_OPTIONS} onChange={(v) => set('pace', v)} />
        <SelectPref label="Travelling as" value={value.party} options={PARTY_OPTIONS} onChange={(v) => set('party', v)} />
        {showTravellers && <TravellerInput value={value.travellers} onChange={(v) => set('travellers', v)} />}
      </div>

      <Section title="Neighbourhoods">
        <ChipList
          items={value.neighbourhoods}
          onRemove={(i) => set('neighbourhoods', value.neighbourhoods.filter((_, idx) => idx !== i))}
          emptyText="None mentioned"
        >
          <TextAdder label="Add a neighbourhood" suggestions={SUGGESTIONS.neighbourhoods} existing={value.neighbourhoods} onAdd={(v) => set('neighbourhoods', [...value.neighbourhoods, v])} />
        </ChipList>
      </Section>

      <Section title="Dietary requirements">
        <ChipList
          items={value.dietary}
          onRemove={(i) => set('dietary', value.dietary.filter((_, idx) => idx !== i))}
          emptyText="None mentioned"
        >
          <TextAdder label="Add a dietary need" suggestions={SUGGESTIONS.dietary} existing={value.dietary} onAdd={(v) => set('dietary', [...value.dietary, v])} />
        </ChipList>
      </Section>

      <Section title="Accessibility requirements">
        <ChipList
          items={value.accessibility}
          onRemove={(i) => set('accessibility', value.accessibility.filter((_, idx) => idx !== i))}
          emptyText="None mentioned"
        >
          <TextAdder label="Add an accessibility need" suggestions={SUGGESTIONS.accessibility} existing={value.accessibility} onAdd={(v) => set('accessibility', [...value.accessibility, v])} />
        </ChipList>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">{title}</p>
      {children}
    </div>
  );
}

function ChipList({
  items, onRemove, emptyText, children,
}: { items: string[]; onRemove: (index: number) => void; emptyText: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <AnimatePresence initial={false}>
        {items.map((label, i) => (
          <motion.span
            key={label}
            layout
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.15 } }}
            className="inline-flex items-center gap-1 rounded-full bg-ink-900 py-1.5 pl-4 pr-1.5 text-[13px] font-medium text-cream-50"
          >
            {label}
            <button
              type="button"
              onClick={() => onRemove(i)}
              className="flex h-6 w-6 items-center justify-center rounded-full text-cream-200/70 transition-colors hover:bg-coral-500 hover:text-white"
              aria-label={`Remove ${label}`}
            >
              <X size={12} strokeWidth={2.5} />
            </button>
          </motion.span>
        ))}
      </AnimatePresence>
      {items.length === 0 && <span className="text-[13px] italic text-ink-500/70">{emptyText}</span>}
      {children}
    </div>
  );
}

function ThemeAdder({ excluded, onAdd }: { excluded: string[]; onAdd: (id: string) => void }) {
  const id = useId();
  const available = themes.filter((t) => !excluded.includes(t.id));
  if (available.length === 0) return null;
  return (
    <span className="relative inline-flex items-center gap-1 rounded-full border border-dashed border-ink-900/25 px-3 py-1.5 text-[13px] text-ink-600 transition-colors focus-within:border-coral-500 hover:border-coral-500">
      <Plus size={12} aria-hidden="true" />
      <label htmlFor={id} className="sr-only">Add a theme</label>
      <select
        id={id}
        value=""
        onChange={(e) => e.target.value && onAdd(e.target.value)}
        className="cursor-pointer appearance-none bg-transparent pr-1 text-[13px] outline-none"
      >
        <option value="">Add theme</option>
        {available.map((t) => (
          <option key={t.id} value={t.id}>{t.title}</option>
        ))}
      </select>
    </span>
  );
}

function TextAdder({
  label, suggestions, existing, onAdd,
}: { label: string; suggestions: string[]; existing: string[]; onAdd: (v: string) => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const lower = existing.map((e) => e.toLowerCase());
  const options = suggestions.filter((s) => !lower.includes(s.toLowerCase()));

  const commit = () => {
    const v = text.trim().replace(/\s+/g, ' ').slice(0, 80);
    if (v && !lower.includes(v.toLowerCase())) onAdd(v.charAt(0).toUpperCase() + v.slice(1));
    setText('');
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-full border border-dashed border-ink-900/25 px-3 py-1.5 text-[13px] text-ink-600 transition-colors hover:border-coral-500 hover:text-ink-900"
      >
        <Plus size={12} /> Add
        <span className="sr-only">: {label}</span>
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-coral-500 bg-white py-0.5 pl-3 pr-1">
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
        placeholder="Type or choose…"
        className="w-40 bg-transparent py-1 text-[13px] outline-none placeholder:text-ink-500/60"
      />
      <datalist id={`${id}-list`}>
        {options.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={commit}
        className="flex h-7 items-center rounded-full bg-ink-900 px-3 text-[12px] font-semibold text-white"
      >
        Add
      </button>
    </span>
  );
}

function SelectPref({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  const id = useId();
  // Keep a detected custom value (e.g. "3 hours") selectable rather than silently dropping it.
  const opts = value && !options.includes(value) ? [value, ...options] : options;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field-input !py-2.5">
        <option value="">Not mentioned</option>
        {opts.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function TravellerInput({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">Number of travellers</label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        max={40}
        value={value ?? ''}
        placeholder="Not mentioned"
        onChange={(e) => {
          const n = parseInt(e.target.value, 10);
          onChange(Number.isFinite(n) ? Math.min(40, Math.max(1, n)) : null);
        }}
        className="field-input !py-2.5"
      />
    </div>
  );
}
