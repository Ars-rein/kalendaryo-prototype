import { forwardRef, useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLang, fmt } from '../i18n.js';
import StatusGlyph from './StatusGlyph.jsx';

// Module 4 · Time Slot Card (the basic unit) and its group
// Native radio inputs inside <fieldset>/<legend>: arrow keys, checked state and
// "3 of 7" position come from the browser (SC 4.1.2, 2.1.1). Full slots are
// disabled, struck through and say "Full" (SC 1.4.1). 44px+ targets (SC 2.5.8).
export function TimeSlotCard({ slot, checked, onChange, name, disabled }) {
  const { t } = useLang();
  const isFull = slot.status === 'full';
  const word = isFull ? t.full : slot.status === 'few' ? t.few(slot.left) : t.open(slot.left);
  const range = fmt.range(slot.start, slot.end);
  return (
    <label className={`slot slot--${slot.status}${checked ? ' is-checked' : ''}`}>
      <input
        type="radio"
        name={name}
        value={slot.id}
        checked={checked}
        disabled={isFull || disabled}
        onChange={() => onChange(slot)}
        aria-label={`${fmt.spokenRange(slot.start, slot.end, t.to)}, ${isFull ? t.fullLong : t.slotsLeftLong(slot.left)}`}
      />
      <span className="slot__radio" aria-hidden="true" />
      <span className="slot__time num" aria-hidden="true">{range}</span>
      <span className="slot__tag" aria-hidden="true"><StatusGlyph kind={slot.status} />{word}</span>
    </label>
  );
}

const TimeSlotGroup = forwardRef(function TimeSlotGroup({ day, selectedId, onSelect, locked, away }, ref) {
  const { lang, t } = useLang();
  if (!day) {
    return (
      <section className="sheet sheet--empty" aria-labelledby="slots-h">
        <h2 id="slots-h" className="sheet__title" tabIndex={-1} ref={ref}>{t.pickTimeCta}</h2>
        <p className="sheet__note">{t.noDay}</p>
      </section>
    );
  }
  return <DockedSheet ref={ref} day={day} selectedId={selectedId} onSelect={onSelect} locked={locked} away={away} key={day.date.toISOString()} />;
});

// The tear-off page: on phones it docks above the action bar and slides up over the
// lower grid rows; it can be folded down to its title so the calendar stays reachable.
const DockedSheet = forwardRef(function DockedSheet({ day, selectedId, onSelect, locked, away }, ref) {
  const { lang, t } = useLang();
  const [open, setOpen] = useState(true);
  const [obscured, setObscured] = useState(false);
  // Fold down while the user browses a month that does not hold the chosen day.
  useEffect(() => { setOpen(!away); }, [away]);
  // Phones: fold while the circled day would sit behind the open sheet, so the grid
  // stays the hero; unfold again once it is in view above the sheet.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 959px)');
    let raf = 0;
    const check = () => {
      raf = 0;
      const cell = document.querySelector('.day.is-selected');
      if (!mq.matches || !cell) return setObscured(false);
      const sheetTop = window.innerHeight - 76 - window.innerHeight * 0.4;
      setObscured(cell.getBoundingClientRect().top > sheetTop);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    const t = setTimeout(check, 450);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); clearTimeout(t); cancelAnimationFrame(raf); };
  }, []);
  const shown = open && !obscured;
  useEffect(() => {
    document.documentElement.classList.add('is-docked');
    return () => document.documentElement.classList.remove('is-docked');
  }, []);
  const groups = ['am', 'pm'].map((p) => [p, day.slots.filter((s) => s.period === p)]);
  return (
    <section className={`sheet sheet--docked${shown ? '' : ' is-folded'}`} aria-labelledby="slots-h">
      <div className="sheet__head">
        <h2 id="slots-h" className="sheet__title" tabIndex={-1} ref={ref}>
          <span className="sheet__full">{t.pickTime(fmt.medium(lang, day.date))}</span>
          <span className="sheet__short" aria-hidden="true">{t.timesFor(fmt.short(lang, day.date))}</span>
        </h2>
        <button type="button" className="btn btn--square sheet__fold" aria-expanded={shown} aria-controls="slot-body" aria-label={shown ? t.fold : t.unfold}
          onClick={() => { if (obscured) { setObscured(false); setOpen(true); } else setOpen((v) => !v); }}>
          <ChevronDown size={22} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>
      <div id="slot-body" className="sheet__body" hidden={!shown}>
      <p className="sheet__note">{t.slotNote}</p>
      <fieldset className="slots">
        <legend className="sr-only">{t.pickTime(fmt.medium(lang, day.date))}</legend>
        {groups.map(([p, list]) => (
          <div className="slots__group" key={p} role="group" aria-label={t[p]}>
            <p className="slots__period" aria-hidden="true">{t[p]}</p>
            {list.map((s) => (
              <TimeSlotCard key={s.id} slot={s} name="slot" checked={s.id === selectedId} onChange={onSelect} disabled={locked} />
            ))}
          </div>
        ))}
      </fieldset>
      </div>
    </section>
  );
});

export default TimeSlotGroup;
