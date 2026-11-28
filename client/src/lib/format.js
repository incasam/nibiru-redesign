export const MONTHS_SHORT = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];
export const MONTHS_LONG = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
export const WEEKDAYS = ['duminică', 'luni', 'marți', 'miercuri', 'joi', 'vineri', 'sâmbătă'];
export const WEEKDAYS_SHORT = ['Du', 'Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ'];

export const parseDate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const toISO = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const addDays = (iso, n) => {
  const d = parseDate(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

export function eachDay(start, end) {
  const out = [];
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
  return out;
}

export function fmtDay(iso) {
  const d = parseDate(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

export function fmtRange(start, end) {
  if (!end || start === end) return fmtDay(start);
  const a = parseDate(start);
  const b = parseDate(end);
  if (a.getMonth() === b.getMonth()) return `${a.getDate()} – ${b.getDate()} ${MONTHS_SHORT[b.getMonth()]}`;
  return `${fmtDay(start)} – ${fmtDay(end)}`;
}

export function fmtRangeYear(start, end) {
  return `${fmtRange(start, end)} ${parseDate(end || start).getFullYear()}`;
}

export function fmtLong(iso, withYear = true) {
  const d = parseDate(iso);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS_LONG[d.getMonth()]}${withYear ? ` ${d.getFullYear()}` : ''}`;
}

export function dateChip(iso) {
  const d = parseDate(iso);
  return { day: d.getDate(), month: MONTHS_SHORT[d.getMonth()].toUpperCase(), weekday: WEEKDAYS[d.getDay()] };
}

const nf = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 2 });
export const money = (n) => `${nf.format(n)} RON`;
export const num = (n) => nf.format(n);

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
