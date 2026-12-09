// Sample data only. No real DFA slot data is used anywhere in this prototype.
// "Today" is fixed so the demo is identical on presentation day.
export const TODAY = new Date(2026, 11, 7); // 7 December 2026

export const OFFICE = { id: 'butuan', en: 'DFA Consular Office – Butuan City', fil: 'DFA Consular Office – Butuan City', short: 'CO Butuan' };

export const NEARBY = [
  { id: 'cdo', name: 'DFA CO Cagayan de Oro', next: new Date(2026, 11, 16) },
  { id: 'davao', name: 'DFA CO Davao', next: new Date(2026, 11, 18) },
];

const HOLIDAYS = {
  '2026-12-8': { en: 'Immaculate Conception', fil: 'Immaculada Concepcion' },
  '2026-12-24': { en: 'Christmas Eve', fil: 'Bisperas ng Pasko' },
  '2026-12-25': { en: 'Christmas Day', fil: 'Pasko' },
  '2026-12-30': { en: 'Rizal Day', fil: 'Araw ni Rizal' },
  '2026-12-31': { en: 'New Year’s Eve', fil: 'Bisperas ng Bagong Taon' },
  '2027-1-1': { en: 'New Year’s Day', fil: 'Bagong Taon' },
  '2027-2-25': { en: 'EDSA Anniversary', fil: 'Anibersaryo ng EDSA' },
};

export const SLOT_TIMES = [
  ['07:30', '08:30', 'am'], ['08:30', '09:30', 'am'], ['09:30', '10:30', 'am'], ['10:30', '11:30', 'am'],
  ['13:00', '14:00', 'pm'], ['14:00', '15:00', 'pm'], ['15:00', '16:00', 'pm'],
];
export const SLOT_CAPACITY = 40;

// Hand-set days so the demo month reads like the manuscript figures.
const PRESET = {
  '2027-1-4': [0, 2, 4, 3, 2, 1, 0], '2027-1-5': [0, 0, 1, 0, 1, 0, 0], '2027-1-6': 'full', '2027-1-7': 'full',
  '2027-1-8': [0, 1, 0, 0, 2, 0, 0], '2027-1-11': [3, 2, 0, 4, 3, 2, 1], '2027-1-12': [0, 2, 1, 3, 2, 1, 0],
  '2027-1-13': [0, 0, 2, 0, 1, 1, 0], '2027-1-14': [0, 3, 6, 4, 5, 0, 2],
};

const key = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const rand = (seed) => { const x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); };

function makeSlots(date, counts) {
  return SLOT_TIMES.map(([start, end, period], i) => {
    const left = counts[i];
    return { id: `${key(date)}-${start}`, start, end, period, left,
      status: left === 0 ? 'full' : left <= 3 ? 'few' : 'open' };
  });
}

export function getDay(date) {
  const k = key(date);
  const dow = date.getDay();
  const holiday = HOLIDAYS[k];
  if (date <= TODAY) return { date, kind: 'past', left: 0, slots: [] };
  if (holiday) return { date, kind: 'holiday', holiday, left: 0, slots: [] };
  if (dow === 0 || dow === 6) return { date, kind: 'closed', left: 0, slots: [] };
  let counts;
  if (PRESET[k] === 'full' || date.getMonth() === 11) counts = SLOT_TIMES.map(() => 0);
  else if (PRESET[k]) counts = PRESET[k];
  else {
    const s = date.getDate() + date.getMonth() * 31;
    counts = SLOT_TIMES.map((_, i) => Math.floor(rand(s * 7 + i) * 7));
  }
  const slots = makeSlots(date, counts);
  const left = counts.reduce((a, b) => a + b, 0);
  const kind = left === 0 ? 'full' : left <= 4 ? 'few' : 'open';
  return { date, kind, left, slots };
}

export function getMonth(year, month) {
  const days = [];
  const n = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= n; d++) days.push(getDay(new Date(year, month, d)));
  return days;
}

export const MONTHS = [[2026, 11], [2027, 0], [2027, 1]];

export function firstOpenMonthIndex() {
  return MONTHS.findIndex(([y, m]) => getMonth(y, m).some((d) => d.left > 0));
}

export function nextOpenDay(from) {
  for (const [y, m] of MONTHS) {
    const hit = getMonth(y, m).find((d) => d.left > 0 && d.date > from);
    if (hit) return hit;
  }
  return null;
}

export const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
