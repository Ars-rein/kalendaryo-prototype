import { useRef, useState } from 'react';
import { ChevronUp, ChevronDown, Check, QrCode, Navigation, Smartphone } from 'lucide-react';
import { useLang, fmt, STR } from '../i18n.js';
import { getDay, OFFICE } from '../data.js';
import StatusGlyph from './StatusGlyph.jsx';

const W = {
  en: {
    title: 'The Time Slot Card on a smartwatch',
    intro: 'The same basic unit, adapted to a round 1.4-inch screen. One slot per screen, browsed with the crown; typing moves to the phone.',
    a: 'A · Choose', b: 'B · Hold and confirm', c: 'C · Reminder',
    pick: 'Pick this time', of: (i, n) => `${i} of ${n}`, earlier: 'Earlier time', later: 'Later time',
    held: 'Held', toConfirm: '14 min left', confirm: 'Confirm', phone: 'Finish on phone',
    tomorrow: 'Tomorrow', confirmed: 'Confirmed', qr: 'Show QR code', dir: 'Directions', to: 'to',
    capA: 'Turn the crown, swipe, or use the arrow keys to move between open times. Full times are skipped.',
    capB: 'The hold time is written in words and the watch taps your wrist at 2 minutes.',
    capC: 'On the day, the same card shows the appointment QR code for the guard.',
    tradeTitle: 'Accessibility trade-offs',
    trade: [
      ['Fewer slots at once', 'One slot per screen means more steps to compare times. The page count and earliest-first order keep the user oriented.'],
      ['Short office name', '“CO Butuan” fits the screen; the screen reader still says “DFA Consular Office, Butuan City”.'],
      ['Dark ground', 'Green #0E5A3A fails on black, so the watch uses lighter tints of the same colours (7:1 or higher). Words and glyphs are unchanged.'],
      ['Typing on the phone', 'Personal details are slow to enter on a watch, so the watch only holds and confirms. The hold time moves with the user to the phone.'],
      ['Simple input', 'At most two actions per screen, pill buttons at least 44px tall, single taps only (SC 2.5.1). No long-press or hidden gestures.'],
    ],
  },
  fil: {
    title: 'Ang Time Slot Card sa smartwatch',
    intro: 'Parehong basic unit, iniangkop sa bilog na 1.4-pulgadang screen. Isang slot bawat screen gamit ang crown; sa phone ang pag-type.',
    a: 'A · Pumili', b: 'B · Hawakan at kumpirmahin', c: 'C · Paalala',
    pick: 'Piliin ang oras', of: (i, n) => `${i} sa ${n}`, earlier: 'Mas maagang oras', later: 'Mas huling oras',
    held: 'Hawak', toConfirm: '14 min pa', confirm: 'Kumpirmahin', phone: 'Tapusin sa phone',
    tomorrow: 'Bukas', confirmed: 'Kumpirmado', qr: 'Ipakita ang QR code', dir: 'Direksiyon', to: 'hanggang',
    capA: 'Iikot ang crown, mag-swipe, o gamitin ang arrow keys. Nilalaktawan ang mga punong oras.',
    capB: 'Nakasulat ang natitirang oras at kumikibot ang relo sa 2 minuto.',
    capC: 'Sa araw mismo, ipinapakita ng card ang QR code para sa guwardiya.',
    tradeTitle: 'Mga trade-off sa accessibility',
    trade: [
      ['Mas kaunting slot sa isang tingin', 'Isang slot bawat screen kaya mas maraming hakbang sa paghahambing. Tinutulungan ito ng bilang ng pahina at pagkakasunod mula pinakamaaga.'],
      ['Maikling pangalan ng opisina', '“CO Butuan” ang kasya sa screen; buong pangalan pa rin ang binabasa ng screen reader.'],
      ['Madilim na background', 'Hindi pasado ang berdeng #0E5A3A sa itim, kaya mas maliliwanag na kulay ang gamit (7:1 pataas). Pareho pa rin ang mga salita at simbolo.'],
      ['Pag-type sa phone', 'Mabagal mag-type sa relo, kaya paghawak at pagkumpirma lang ang ginagawa rito. Sumusunod sa phone ang oras ng paghawak.'],
      ['Simpleng input', 'Hanggang dalawang aksyon bawat screen, button na hindi bababa sa 44px, isang tap lang (SC 2.5.1).'],
    ],
  },
};

export default function WatchAdaptation() {
  const { lang } = useLang();
  const w = W[lang];
  const day = getDay(new Date(2027, 0, 14));
  const open = day.slots.filter((s) => s.left > 0);
  const [i, setI] = useState(open.findIndex((s) => s.start === '10:30'));
  const s = open[i];
  const ap = (x) => (Number(x.split(':')[0]) < 12 ? 'AM' : 'PM');
  const dayLabel = day.date.toLocaleDateString(lang === 'fil' ? 'fil-PH' : 'en-PH', { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase();

  // Swipe up/down on the watch face moves to the next/previous open time.
  const startY = useRef(null);
  function onPointerDown(e) { startY.current = e.clientY; }
  function onPointerUp(e) {
    if (startY.current === null) return;
    const dy = e.clientY - startY.current;
    startY.current = null;
    if (Math.abs(dy) < 30) return;
    setI((v) => (dy < 0 ? Math.min(open.length - 1, v + 1) : Math.max(0, v - 1)));
  }

  function onKey(e) {
    if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(0, v - 1)); }
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.min(open.length - 1, v + 1)); }
  }

  return (
    <main id="main" className="watchpage">
      <h1 className="watchpage__title">{w.title}</h1>
      <p className="watchpage__intro">{w.intro}</p>
      <div className="watches">
        <figure className="watchfig">
          <div className="watch-shell">
            <div className="watch" role="group" aria-label={w.a} tabIndex={0} onKeyDown={onKey}
              onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { startY.current = null; }}>
              <p className="wf-big num" aria-live="polite">
                {fmt.time(s.start)}<span className="wf-ap">{ap(s.start)}</span>
                <span className="sr-only"> {w.to} {fmt.time(s.end)} {ap(s.end)}, {STR[lang].slotsLeftLong(s.left)}</span>
              </p>
              <p className="wf-mid" aria-hidden="true">{w.to} {fmt.time(s.end)} {ap(s.end)}</p>
              <p className="wf-mid">{dayLabel} · {w.of(i + 1, open.length)}</p>
              <p className={`wf-chip is-${s.status}`} aria-hidden="true"><StatusGlyph kind={s.status} />{s.status === 'few' ? STR[lang].few(s.left) : STR[lang].open(s.left)}</p>
              <button type="button" className="wbtn">{w.pick}</button>
            </div>
            <div className="crown">
              <button type="button" onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0} aria-label={w.earlier}><ChevronUp size={20} aria-hidden="true" /></button>
              <button type="button" onClick={() => setI((v) => Math.min(open.length - 1, v + 1))} disabled={i === open.length - 1} aria-label={w.later}><ChevronDown size={20} aria-hidden="true" /></button>
            </div>
          </div>
          <figcaption><b>{w.a}</b>{w.capA}</figcaption>
        </figure>

        <figure className="watchfig">
          <div className="watch-shell">
            <div className="watch">
              <p className="wf-big num">{fmt.time(s.start)}<span className="wf-ap">{ap(s.start)}</span></p>
              <p className="wf-mid">{dayLabel} · <span aria-hidden="true">{OFFICE.short}</span><span className="sr-only">{OFFICE[lang]}</span></p>
              <p className="wf-chip is-few"><StatusGlyph kind="few" />{w.held} · {w.toConfirm}</p>
              <button type="button" className="wbtn"><Check size={18} aria-hidden="true" />{w.confirm}</button>
              <button type="button" className="wbtn wbtn--ghost"><Smartphone size={16} aria-hidden="true" />{w.phone}</button>
            </div>
          </div>
          <figcaption><b>{w.b}</b>{w.capB}</figcaption>
        </figure>

        <figure className="watchfig">
          <div className="watch-shell">
            <div className="watch">
              <p className="wf-big num">{fmt.time(s.start)}<span className="wf-ap">{ap(s.start)}</span></p>
              <p className="wf-mid">{w.tomorrow} · <span aria-hidden="true">DFA {OFFICE.short}</span><span className="sr-only">{OFFICE[lang]}</span></p>
              <p className="wf-chip is-open"><Check size={14} aria-hidden="true" />{w.confirmed}</p>
              <button type="button" className="wbtn"><QrCode size={18} aria-hidden="true" />{w.qr}</button>
              <button type="button" className="wbtn wbtn--ghost"><Navigation size={16} aria-hidden="true" />{w.dir}</button>
            </div>
          </div>
          <figcaption><b>{w.c}</b>{w.capC}</figcaption>
        </figure>
      </div>

      <section className="trade" aria-labelledby="trade-h">
        <h2 id="trade-h">{w.tradeTitle}</h2>
        <dl>
          {w.trade.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </section>
    </main>
  );
}
