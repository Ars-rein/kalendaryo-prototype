import { useEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, MapPin } from 'lucide-react';
import { useLang, fmt } from '../i18n.js';
import { getMonth, MONTHS, NEARBY, nextOpenDay, sameDay } from '../data.js';
import StatusGlyph from './StatusGlyph.jsx';

const bookable = (d) => d.kind === 'open' || d.kind === 'few';
const glyphKind = (d) => (['open', 'few', 'full', 'past'].includes(d.kind) ? d.kind : 'closed');

// Module 3 · Availability Calendar
// APG date-grid pattern: one tab stop, arrow keys move by day/week, Home/End by week,
// PageUp/PageDown by month (SC 2.1.1). Every day carries number + glyph + word (SC 1.4.1)
// and a full accessible name (SC 4.1.2). Unbookable days stay focusable so their reason is heard.
export default function AvailabilityCalendar({ monthIdx, onMonth, selected, focused, onFocusDate, onSelect, autoSkipped }) {
  const { lang, t } = useLang();
  const [year, month] = MONTHS[monthIdx];
  const days = useMemo(() => getMonth(year, month), [year, month]);
  const first = new Date(year, month, 1);
  const lead = first.getDay();
  const otherLang = lang === 'en' ? 'fil' : 'en';
  const gridRef = useRef(null);
  const anyOpen = days.some(bookable);
  const nextOpen = anyOpen ? null : nextOpenDay(new Date(year, month + 1, 0));

  // Keep the roving tab stop inside the shown month.
  const focusDate = focused && focused.getMonth() === month && focused.getFullYear() === year
    ? focused
    : (days.find((d) => sameDay(d.date, selected)) || days.find(bookable) || days[0]).date;

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || !grid.contains(document.activeElement)) return;
    grid.querySelector('[tabindex="0"]')?.focus();
  }, [focusDate, monthIdx]);

  function moveTo(target) {
    const idx = MONTHS.findIndex(([y, m]) => y === target.getFullYear() && m === target.getMonth());
    if (idx === -1) return; // outside the bookable window: stay put
    if (idx !== monthIdx) onMonth(idx);
    onFocusDate(target);
  }

  function onKeyDown(e) {
    const d = new Date(focusDate);
    const map = {
      ArrowLeft: () => d.setDate(d.getDate() - 1),
      ArrowRight: () => d.setDate(d.getDate() + 1),
      ArrowUp: () => d.setDate(d.getDate() - 7),
      ArrowDown: () => d.setDate(d.getDate() + 7),
      Home: () => d.setDate(d.getDate() - d.getDay()),
      End: () => d.setDate(d.getDate() + (6 - d.getDay())),
      PageUp: () => d.setMonth(d.getMonth() - 1),
      PageDown: () => d.setMonth(d.getMonth() + 1),
    };
    if (!map[e.key]) return;
    e.preventDefault();
    map[e.key]();
    moveTo(d);
  }

  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2027, 0, 3 + i)); // Sun..Sat
  const cells = [...Array(lead).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  const rows = Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7));

  function statusWord(d) {
    if (d.kind === 'holiday') return d.holiday[lang];
    if (d.kind === 'open') return t.open(d.left);
    if (d.kind === 'few') return t.few(d.left);
    if (d.kind === 'full') return t.full;
    if (d.kind === 'past') return t.past;
    return t.closed;
  }
  // Phone cells are ~50px wide: glyph + count; the glyph shapes and the legend carry the rest.
  function shortWord(d) {
    if (d.kind === 'holiday') return d.holiday[lang];
    if (d.kind === 'open' || d.kind === 'few') return d.left;
    if (d.kind === 'full') return t.full;
    return '';
  }
  function longName(d) {
    const base = fmt.long(lang, d.date);
    const why = d.kind === 'holiday' ? `${d.holiday[lang]}, ${t.closedLong}`
      : bookable(d) ? t.slotsLeftLong(d.left)
      : d.kind === 'full' ? t.fullLong : d.kind === 'past' ? t.pastLong : t.closedLong;
    return `${base}, ${why}`;
  }

  return (
    <section className="cal" aria-labelledby="cal-h">
      <div className="cal__head">
        <div className="cal__title">
          <h2 id="cal-h" className="sr-only">{fmt.monthYear(lang, first)}</h2>
          <p className="cal__month" aria-hidden="true">{fmt.month(lang, first)}</p>
          <p className="cal__sub" aria-live="polite">
            <span lang={lang === 'fil' ? 'fil' : 'en'}>{fmt.monthYear(lang, first)}</span>
            <span className="cal__alt" lang={otherLang === 'fil' ? 'fil' : 'en'} aria-hidden="true"> · {fmt.month(otherLang, first)}</span>
          </p>
        </div>
        <div className="cal__nav">
          <button type="button" className="btn btn--square" onClick={() => onMonth(monthIdx - 1)} disabled={monthIdx === 0} aria-label={t.prev}>
            <ChevronLeft size={22} strokeWidth={2.5} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn--square" onClick={() => onMonth(monthIdx + 1)} disabled={monthIdx === MONTHS.length - 1} aria-label={t.next}>
            <ChevronRight size={22} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      <ul className="legend" aria-label={t.legendTitle}>
        <li className="is-open"><StatusGlyph kind="open" />{t.lgOpen}</li>
        <li className="is-few"><StatusGlyph kind="few" />{t.lgFew}</li>
        <li className="is-full"><StatusGlyph kind="full" />{t.lgFull}</li>
        <li className="is-closed"><StatusGlyph kind="closed" />{t.lgClosed}</li>
        <li className="is-closed"><StatusGlyph kind="past" />{t.lgPast}</li>
      </ul>

      {autoSkipped && monthIdx === 1 && <p className="cal__note">{t.openedNote}</p>}

      {!anyOpen && (
        <div className="none" role="status">
          <h3 className="none__title">{t.noneTitle(fmt.month(lang, first))}</h3>
          <p>{t.noneBody}</p>
          {nextOpen && (
            <button type="button" className="btn btn--ink" onClick={() => { moveTo(nextOpen.date); onSelect(nextOpen); }}>
              {t.goNext(fmt.short(lang, nextOpen.date))}<ArrowRight size={18} aria-hidden="true" />
            </button>
          )}
          <h4 className="none__sub">{t.nearby}</h4>
          <ul className="none__list">
            {NEARBY.map((o) => (
              <li key={o.id}><MapPin size={16} aria-hidden="true" /><span><b>{o.name}</b> · {t.nextOpenAt(fmt.short(lang, o.next))}</span></li>
            ))}
          </ul>
        </div>
      )}

      <table className="grid" role="grid" aria-labelledby="cal-h" ref={gridRef} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {weekdays.map((w, i) => (
              <th key={i} scope="col" abbr={fmt.long(lang, w).split(',')[0]} className={i === 0 ? 'is-sun' : undefined}>
                {fmt.weekdayShort(lang, w)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((d, c) => {
                if (!d) return <td key={c} role="gridcell" className="day-empty" />;
                const isSel = sameDay(d.date, selected);
                const isFocus = sameDay(d.date, focusDate);
                const sunday = d.date.getDay() === 0;
                return (
                  <td key={c} role="gridcell" aria-selected={isSel}>
                    <button
                      type="button"
                      className={`day day--${d.kind}${isSel ? ' is-selected' : ''}${sunday ? ' is-sun' : ''}`}
                      tabIndex={isFocus ? 0 : -1}
                      aria-disabled={!bookable(d)}
                      aria-label={longName(d)}
                      onFocus={() => !isFocus && onFocusDate(d.date)}
                      onClick={() => { onFocusDate(d.date); if (bookable(d)) onSelect(d); }}
                    >
                      <span className="day__n num" aria-hidden="true">{d.date.getDate()}</span>
                      <span className="day__s day__s--long" aria-hidden="true">
                        {d.kind !== 'holiday' && <StatusGlyph kind={glyphKind(d)} />}
                        {statusWord(d)}
                      </span>
                      <span className={`day__s day__s--short${d.kind === 'holiday' ? ' is-name' : ''}`} aria-hidden="true">
                        {d.kind !== 'holiday' && d.kind !== 'full' && <StatusGlyph kind={glyphKind(d)} />}
                        {shortWord(d)}
                      </span>
                      {isSel && (
                        <svg className="ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" key={d.date.toISOString()}>
                          <path pathLength="1" d="M58 7 C 22 3, 5 26, 9 54 C 13 84, 46 96, 74 87 C 96 78, 98 44, 85 24 C 75 9, 52 4, 36 9" />
                        </svg>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
