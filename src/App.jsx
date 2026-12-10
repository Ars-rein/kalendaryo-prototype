import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Watch, Smartphone, ChevronRight } from 'lucide-react';
import { STR, LangContext, fmt } from './i18n.js';
import { MONTHS, OFFICE, firstOpenMonthIndex, getDay } from './data.js';
import ProgressStepper from './components/ProgressStepper.jsx';
import SessionTimer from './components/SessionTimer.jsx';
import AvailabilityCalendar from './components/AvailabilityCalendar.jsx';
import TimeSlotGroup from './components/TimeSlotGroup.jsx';
import SummaryPanel, { ActionBar } from './components/SummaryPanel.jsx';
import HeldPage from './components/HeldPage.jsx';
import WatchAdaptation from './components/WatchAdaptation.jsx';

const HOLD_SECONDS = 15 * 60;
const MAX_EXTENSIONS = 10;
const startMonth = firstOpenMonthIndex();

function useHashView() {
  const read = () => (window.location.hash === '#watch' ? 'watch' : 'book');
  const [view, setView] = useState(read);
  useEffect(() => {
    const on = () => setView(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return view;
}

export default function App() {
  const [lang, setLang] = useState('en');
  const t = STR[lang];
  const ctx = useMemo(() => ({ lang, t }), [lang, t]);
  const route = useHashView();

  const [monthIdx, setMonthIdx] = useState(startMonth);
  const [autoSkipped] = useState(startMonth > 0);
  const [focused, setFocused] = useState(null);
  const [day, setDay] = useState(null);
  const [slot, setSlot] = useState(null);
  const [seconds, setSeconds] = useState(HOLD_SECONDS);
  const [extensions, setExtensions] = useState(MAX_EXTENSIONS);
  const [expired, setExpired] = useState(false);
  const [held, setHeld] = useState(false);
  const [polite, setPolite] = useState('');
  const [assertive, setAssertive] = useState('');
  const slotsHeading = useRef(null);
  const calRef = useRef(null);

  useEffect(() => { document.documentElement.lang = lang === 'fil' ? 'fil' : 'en'; }, [lang]);

  // Countdown. Warnings are spoken at 5:00 and 2:00 only.
  useEffect(() => {
    if (route !== 'book' || held || expired) return undefined;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [route, held, expired]);
  useEffect(() => {
    if (seconds === 300) setPolite(t.five);
    if (seconds === 120) setAssertive(t.warn);
    if (seconds === 0 && !expired) { setExpired(true); setAssertive(t.expiredTitle + '. ' + t.expiredBody); }
  }, [seconds]); // eslint-disable-line react-hooks/exhaustive-deps

  const scrollIntoView = (el) => el?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start',
  });

  const selectDay = useCallback((d) => {
    setDay(d);
    setSlot((s) => (s && d && s.id.startsWith(`${d.date.getFullYear()}-${d.date.getMonth() + 1}-${d.date.getDate()}-`) ? s : null));
    setPolite(t.daySel(fmt.medium(lang, d.date), d.slots.filter((s) => s.left > 0).length));
    // Keep the circled day visible above the docked sheet (SC 2.4.11).
    setTimeout(() => document.querySelector('.day.is-selected')?.scrollIntoView({
      block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    }), 60);
  }, [lang, t]);

  function selectSlot(s) {
    setSlot(s);
    setPolite(t.timeSel(fmt.range(s.start, s.end)));
  }

  function extend() {
    if (!extensions) return;
    setSeconds((s) => s + 20 * 60);
    setExtensions((n) => n - 1);
    setAssertive('');
  }

  function holdAgain() {
    setExpired(false);
    setSeconds(HOLD_SECONDS);
    setAssertive('');
  }

  function onPrimary(kind) {
    if (kind === 'hold') return holdAgain();
    if (kind === 'date') {
      scrollIntoView(calRef.current);
      calRef.current?.querySelector('.grid [tabindex="0"]')?.focus({ preventScroll: true });
      return;
    }
    if (kind === 'time') {
      scrollIntoView(slotsHeading.current);
      slotsHeading.current?.focus({ preventScroll: true });
      return;
    }
    setHeld(true);
    window.scrollTo(0, 0);
  }

  // Presentation controls
  const demo = {
    warn: () => { setExpired(false); setSeconds(121); },
    expire: () => setSeconds(0),
    none: () => { setMonthIdx(0); setFocused(null); },
    reset: () => {
      setMonthIdx(startMonth); setDay(null); setSlot(null); setFocused(null); setHeld(false);
      setExpired(false); setSeconds(HOLD_SECONDS); setExtensions(MAX_EXTENSIONS); setAssertive(''); setPolite('');
    },
  };

  const header = (
    <header className="band">
      <a className="skip" href="#main">{t.skip}</a>
      <div className="band__inner">
        <div className="band__id">
          <p className="band__title">{t.appTitle}</p>
          <p className="band__sub">{t.concept}</p>
        </div>
        <div className="lang" role="group" aria-label={t.langGroup}>
          <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')} lang="en" aria-label="EN, English"><span aria-hidden="true">EN</span></button>
          <button type="button" aria-pressed={lang === 'fil'} onClick={() => setLang('fil')} lang="fil" aria-label="FIL, Filipino"><span aria-hidden="true">FIL</span></button>
        </div>
      </div>
    </header>
  );

  const footer = (
    <footer className="foot">
      <p>{t.footer}</p>
      <p>
        {route === 'watch'
          ? <a className="link" href="#"><Smartphone size={16} aria-hidden="true" />{t.phoneLink}</a>
          : <a className="link" href="#watch"><Watch size={16} aria-hidden="true" />{t.watchLink}</a>}
      </p>
      {route === 'book' && (
        <details className="demo">
          <summary><ChevronRight className="demo__chev" size={18} aria-hidden="true" />{t.demo}</summary>
          <div className="demo__row">
            <button type="button" className="btn btn--small" onClick={demo.warn}>{t.demoWarn}</button>
            <button type="button" className="btn btn--small" onClick={demo.expire}>{t.demoExpire}</button>
            <button type="button" className="btn btn--small" onClick={demo.none}>{t.demoNone}</button>
            <button type="button" className="btn btn--small" onClick={demo.reset}>{t.demoReset}</button>
          </div>
        </details>
      )}
    </footer>
  );

  if (route === 'watch') {
    return <LangContext.Provider value={ctx}>{header}<WatchAdaptation />{footer}</LangContext.Provider>;
  }

  if (held && day && slot) {
    return (
      <LangContext.Provider value={ctx}>
        {header}
        <HeldPage day={day} slot={slot} onBack={() => setHeld(false)} />
        {footer}
      </LangContext.Provider>
    );
  }

  return (
    <LangContext.Provider value={ctx}>
      {header}
      <div className="live sr-only" aria-live="polite">{polite}</div>
      <div className="live sr-only" aria-live="assertive">{assertive}</div>
      <div className="top">
        <SessionTimer seconds={seconds} extensionsLeft={extensions} onExtend={extend} expired={expired} onHoldAgain={holdAgain} />
      </div>
      <ProgressStepper current={3} />
      <main id="main" className="layout">
        <div className="layout__main" ref={calRef}>
          <h1 className="page-title">{t.chooseDate}</h1>
          <p className="office">{OFFICE[lang]} · <a className="link" href="#office">{t.change}</a></p>
          <AvailabilityCalendar
            monthIdx={monthIdx}
            onMonth={(i) => { if (i >= 0 && i < MONTHS.length) setMonthIdx(i); }}
            selected={day?.date}
            focused={focused}
            onFocusDate={setFocused}
            onSelect={(d) => selectDay(getDay(d.date))}
            autoSkipped={autoSkipped}
          />
        </div>
        <div className="layout__side">
          <TimeSlotGroup ref={slotsHeading} day={day} selectedId={slot?.id} onSelect={selectSlot} locked={expired}
            away={!!day && (day.date.getFullYear() !== MONTHS[monthIdx][0] || day.date.getMonth() !== MONTHS[monthIdx][1])} />
          <ActionBar inline day={day} slot={slot} expired={expired} onPrimary={onPrimary} />
          <SummaryPanel day={day} slot={slot} expired={expired} onRelease={() => setSlot(null)} />
        </div>
      </main>
      {footer}
      <ActionBar day={day} slot={slot} expired={expired} onPrimary={onPrimary} />
    </LangContext.Provider>
  );
}
