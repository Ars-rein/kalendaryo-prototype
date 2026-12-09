import { ShieldCheck, ArrowRight, Phone } from 'lucide-react';
import { useLang, fmt } from '../i18n.js';
import { OFFICE } from '../data.js';

// Module 5 · Appointment Summary & Action Panel
// <dl> ties each label to its value (SC 1.3.1). No image CAPTCHA: background check plus a
// pasteable emailed code (SC 3.3.8). The button names its result (SC 2.4.6). "Release" is
// outline-only and set apart from Continue so it is never hit by accident. Help is always
// in the same place (SC 3.2.6).
export function primaryAction(t, day, slot, expired) {
  if (expired) return { label: t.holdAgain, kind: 'hold' };
  if (!day) return { label: t.pickDateCta, kind: 'date' };
  if (!slot) return { label: t.pickTimeCta, kind: 'time' };
  return { label: t.cont, short: t.contShort, kind: 'continue' };
}

export default function SummaryPanel({ day, slot, expired, onRelease }) {
  const { lang, t } = useLang();
  return (
    <aside className="summary" aria-labelledby="sum-h">
      <h2 id="sum-h" className="summary__title">{t.summary}</h2>
      <dl className="summary__list">
        <div><dt>{t.lDate}</dt><dd>{day ? fmt.long(lang, day.date) : <span className="is-empty">{t.notYet}</span>}</dd></div>
        <div><dt>{t.lTime}</dt><dd>{slot ? fmt.range(slot.start, slot.end) : <span className="is-empty">{t.notYet}</span>}</dd></div>
        <div><dt>{t.lOffice}</dt><dd>{OFFICE[lang]} <a className="link" href="#office">{t.change}</a></dd></div>
      </dl>
      <p className="verify">
        <ShieldCheck size={22} aria-hidden="true" />
        <span><b>{t.verifyTitle}</b> {t.verifyBody}</span>
      </p>
      {slot && !expired && (
        <button type="button" className="btn btn--quiet summary__release" onClick={onRelease}>{t.release}</button>
      )}
      <p className="help"><Phone size={16} aria-hidden="true" />{t.help}</p>
    </aside>
  );
}

// Mobile thumb-zone bar: the only primary action on small screens.
export function ActionBar({ day, slot, expired, onPrimary, inline = false }) {
  const { lang, t } = useLang();
  const action = primaryAction(t, day, slot, expired);
  return (
    <div className={inline ? 'actionbar actionbar--inline' : 'actionbar actionbar--fixed'}>
      <p className="actionbar__sum" aria-hidden="true">
        <span>{day ? fmt.short(lang, day.date) : t.notYet}</span>
        {slot && <b className="num">{fmt.range(slot.start, slot.end)}</b>}
      </p>
      <button type="button" className="btn btn--primary" onClick={() => onPrimary(action.kind)} aria-label={action.short ? action.label : undefined}>
        {action.short || action.label}<ArrowRight size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
