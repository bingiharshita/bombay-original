import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { EASE } from '@/components/motion';

/**
 * A calm, inline calendar for picking one date (value is ISO "YYYY-MM-DD", same as a native
 * date input, so stored drafts and payloads are unchanged).
 *
 * - Opens inline beneath its trigger, so it can never be clipped by a drawer or modal.
 * - Past dates (before `min`) are disabled.
 * - Keyboard: arrows move a day/week, Home/End jump to the week's start/end,
 *   PageUp/PageDown change month, Enter/Space picks, Escape closes.
 */

const pad = (n: number) => String(n).padStart(2, '0');
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last));
};
const monthKey = (d: Date) => d.getFullYear() * 12 + d.getMonth();

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const longDate = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export default function DatePicker({
  id,
  value,
  min,
  onChange,
  invalid = false,
  describedBy,
  dataField,
  placeholder = 'Choose a date',
}: {
  id: string;
  value: string;
  min: string;
  onChange: (iso: string) => void;
  invalid?: boolean;
  describedBy?: string;
  dataField?: string;
  placeholder?: string;
}) {
  const minDate = useMemo(() => fromISO(min) ?? new Date(), [min]);
  const selected = fromISO(value);
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState<Date>(() => (selected && selected >= minDate ? selected : minDate));
  const gridRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const moveFocusRef = useRef(false);

  const openPanel = () => {
    setFocus(selected && selected >= minDate ? selected : minDate);
    moveFocusRef.current = true;
    setOpen(true);
  };

  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  // After keyboard navigation (or opening), put real focus on the active day.
  useEffect(() => {
    if (!open || !moveFocusRef.current) return;
    moveFocusRef.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-iso="${toISO(focus)}"]`)?.focus({ preventScroll: false });
  }, [open, focus]);

  const go = (d: Date, moveFocus = true) => {
    const next = d < minDate ? minDate : d;
    moveFocusRef.current = moveFocus;
    setFocus(next);
  };

  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dow = (focus.getDay() + 6) % 7; // Monday = 0
    const map: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      Home: () => addDays(focus, -dow),
      End: () => addDays(focus, 6 - dow),
      PageUp: () => addMonths(focus, -1),
      PageDown: () => addMonths(focus, 1),
    };
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation(); // close the calendar, not the drawer around it
      close();
      return;
    }
    const fn = map[e.key];
    if (!fn) return;
    e.preventDefault();
    go(fn());
  };

  // Days of the visible month, padded so the 1st lands under its weekday.
  const view = new Date(focus.getFullYear(), focus.getMonth(), 1);
  const lead = (view.getDay() + 6) % 7;
  const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1)),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  const todayIso = toISO(new Date());
  const canGoBack = monthKey(view) > monthKey(minDate);
  const monthLabel = view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const panelId = `${id}-calendar`;

  return (
    <div>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        data-field={dataField}
        onClick={() => (open ? close(false) : openPanel())}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={`field-input flex min-h-[52px] items-center gap-3 text-left ${invalid ? 'field-input-error' : ''} ${open ? '!border-coral-500 ring-2 ring-coral-500/25' : ''}`}
      >
        <Calendar size={18} className="shrink-0 text-coral-500" aria-hidden="true" />
        <span className={`min-w-0 flex-1 truncate ${selected ? 'font-medium text-ink-900' : 'text-ink-500'}`}>
          {selected ? longDate(selected) : placeholder}
        </span>
        <ChevronDown size={18} aria-hidden="true" className={`shrink-0 text-ink-500 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            role="dialog"
            aria-label="Choose a date"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="mt-2 rounded-xl border border-ink-900/10 bg-white p-3 shadow-card sm:p-4"
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => go(addMonths(focus, -1), false)}
                disabled={!canGoBack}
                aria-label="Previous month"
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-cream-200 disabled:pointer-events-none disabled:opacity-25"
              >
                <ChevronLeft size={18} />
              </button>
              <p className="font-display text-lg font-semibold text-ink-900" aria-live="polite">{monthLabel}</p>
              <button
                type="button"
                onClick={() => go(addMonths(focus, 1), false)}
                aria-label="Next month"
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-cream-200"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <div ref={gridRef} role="grid" aria-label={monthLabel} onKeyDown={onGridKey} className="mt-2">
              <div role="row" className="grid grid-cols-7">
                {WEEKDAYS.map((d) => (
                  <span key={d} role="columnheader" className="py-2 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-500">
                    {d}
                  </span>
                ))}
              </div>
              {weeks.map((week, wi) => (
                <div role="row" key={wi} className="grid grid-cols-7">
                  {week.map((d, di) => {
                    if (!d) return <span key={di} role="gridcell" />;
                    const iso = toISO(d);
                    const disabled = d < minDate;
                    const isSel = iso === value;
                    const isToday = iso === todayIso;
                    const isFocus = iso === toISO(focus);
                    return (
                      <span key={di} role="gridcell" aria-selected={isSel} className="flex justify-center py-0.5">
                        <button
                          type="button"
                          data-iso={iso}
                          tabIndex={isFocus ? 0 : -1}
                          disabled={disabled}
                          aria-label={`${longDate(d)}${isToday ? ' (today)' : ''}`}
                          aria-pressed={isSel}
                          onClick={() => {
                            onChange(iso);
                            close();
                          }}
                          className={`relative flex aspect-square w-full max-w-[44px] items-center justify-center rounded-full text-[15px] tabular-nums transition-colors duration-200 ${
                            isSel
                              ? 'bg-coral-500 font-semibold text-white shadow-soft'
                              : disabled
                                ? 'cursor-not-allowed text-ink-900/25 line-through decoration-ink-900/20'
                                : 'font-medium text-ink-800 hover:bg-cream-200'
                          }`}
                        >
                          {d.getDate()}
                          {isToday && !isSel && <span aria-hidden="true" className="absolute bottom-1.5 h-1 w-1 rounded-full bg-coral-500" />}
                        </button>
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <p className="mt-2 border-t hairline pt-3 text-center text-[12px] text-ink-500">
              Dates are flexible — the Concierge confirms availability.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
