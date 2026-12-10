import { Clock, AlertTriangle, RotateCcw } from 'lucide-react';
import { useLang } from '../i18n.js';

// Module 2 · Session Timer Alert
// Visible countdown + one-tap extension, up to 10 times (SC 2.2.1 Timing Adjustable).
// The clock itself is aria-live="off"; spoken warnings come from App's live regions
// at 5 and 2 minutes only, so screen readers are not interrupted every second (SC 4.1.3).
export default function SessionTimer({ seconds, extensionsLeft, onExtend, expired, onHoldAgain }) {
  const { t } = useLang();
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  const urgent = seconds <= 120;

  if (expired) {
    return (
      <section className="timer timer--expired" aria-labelledby="timer-exp-h">
        <AlertTriangle size={22} aria-hidden="true" />
        <div className="timer__text">
          <h2 id="timer-exp-h" className="timer__title">{t.expiredTitle}</h2>
          <p>{t.expiredBody}</p>
        </div>
        <button type="button" className="btn btn--ribbon" onClick={onHoldAgain}>
          <RotateCcw size={18} aria-hidden="true" />{t.holdAgain}
        </button>
      </section>
    );
  }

  return (
    <section className={`timer${urgent ? ' timer--urgent' : ''}`} aria-label={t.holding}>
      {urgent ? <AlertTriangle size={22} aria-hidden="true" /> : <Clock size={22} aria-hidden="true" />}
      <p className="timer__text">
        <span className="timer__lead">{t.holding}</span>
        <span className="timer__clock" role="timer" aria-live="off">
          <span className="num">{mm}:{ss}</span> {t.timeLeft}
        </span>
      </p>
      <button
        type="button"
        className="btn btn--ribbon"
        onClick={onExtend}
        disabled={extensionsLeft === 0}
        aria-label={`${t.add}: ${t.addLabel}. ${t.addsLeft(extensionsLeft)}`}
      >
        {t.add}
      </button>
    </section>
  );
}
