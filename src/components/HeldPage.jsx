import { useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useLang, fmt } from '../i18n.js';
import { OFFICE } from '../data.js';

// Shown after Continue: the torn-off calendar page the applicant keeps.
export default function HeldPage({ day, slot, onBack }) {
  const { lang, t } = useLang();
  const h = useRef(null);
  useEffect(() => { h.current?.focus(); }, []);
  return (
    <main id="main" className="held">
      <h1 className="held__title" tabIndex={-1} ref={h}>{t.heldTitle}</h1>
      <div className="leaf">
        <p className="leaf__month">{fmt.month(lang, day.date)} {day.date.getFullYear()}</p>
        <p className="leaf__n num" aria-hidden="true">{day.date.getDate()}</p>
        <p className="leaf__day">{fmt.long(lang, day.date)}</p>
        <p className="leaf__time num">{fmt.range(slot.start, slot.end)}</p>
        <p className="leaf__office">{OFFICE[lang]}</p>
      </div>
      <p className="held__body">{t.heldBody}</p>
      <button type="button" className="btn btn--ink" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />{t.back}</button>
    </main>
  );
}
