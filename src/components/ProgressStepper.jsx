import { Check } from 'lucide-react';
import { useLang } from '../i18n.js';

// Module 1 · Progress Stepper
// <nav> + <ol>, aria-current="step" on the active step (SC 1.3.1, 2.4.6).
// Completed steps say "completed" in words, not only with a check (SC 1.4.1).
export default function ProgressStepper({ current = 3 }) {
  const { t } = useLang();
  const total = t.steps.length;
  return (
    <nav className="stepper" aria-label={t.progress}>
      <ol>
        {t.steps.map((name, i) => {
          const n = i + 1;
          const state = n < current ? 'done' : n === current ? 'current' : 'todo';
          return (
            <li key={name} className={`step step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="step__dot" aria-hidden="true">
                {state === 'done' ? <Check size={14} strokeWidth={3} /> : n}
              </span>
              <span className="step__name">
                {name}
                {state === 'done' && <span className="sr-only">, {t.done}</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="stepper__count">{t.stepOf(current, total)}</p>
    </nav>
  );
}
