// Prețuri Promenadă (cresc în timp), rate și calculul comenzilor — sursa de adevăr pentru prețuri.

export const SEASON = { start: '2027-06-24', end: '2027-09-05', days: 74 };

// `until` = prima zi în care faza NU mai e activă (exclusiv).
export const PROMENADA_PHASES = [
  { id: 'early', label: 'Early Bird', until: '2026-12-01', pick: 10, any: 15 },
  { id: 'winter', label: 'Iarnă', until: '2027-02-01', pick: 15, any: 20 },
  { id: 'spring', label: 'Primăvară', until: '2027-05-01', pick: 20, any: 25 },
  { id: 'summer', label: 'Vară', until: '2027-07-24', pick: 25, any: 30 },
  { id: 'final', label: 'Preț final', until: null, pick: 35, any: 35 },
];

export const MAX_PER_ORDER = 10;
export const INSTALLMENT_DOWN = 10;

const parse = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

export function currentPhase(now = new Date()) {
  const today = todayISO(now);
  const idx = PROMENADA_PHASES.findIndex((p) => p.until === null || today < p.until);
  const phase = PROMENADA_PHASES[idx];
  const daysLeft = phase.until ? Math.ceil((parse(phase.until) - parse(today)) / 86_400_000) : null;
  return { ...phase, index: idx, daysLeft };
}

export function installmentPlan(total, eventStart, now = new Date()) {
  const start = parse(eventStart);
  const months = (start.getFullYear() - now.getFullYear()) * 12 + (start.getMonth() - now.getMonth()) - 1;
  const n = Math.max(1, Math.min(9, months));
  if (total <= INSTALLMENT_DOWN * 2 || months < 1) return null;
  const rate = Math.round(((total - INSTALLMENT_DOWN) / n) * 100) / 100;
  return { down: INSTALLMENT_DOWN, months: n, rate };
}

const inSeason = (d) => d >= SEASON.start && d <= SEASON.end;

class PricingError extends Error {
  constructor(msg) {
    super(msg);
    this.status = 400;
  }
}

/**
 * Recalculează coșul pe server. Primește itemii trimiși de client, întoarce liniile validate.
 * item eveniment:  { type:'event', slug, tierId, qty, date? }
 * item promenadă:  { type:'promenada', ticket:'pick'|'any', persons, dates?: string[], days?: number }
 */
export function priceCart(items, events, now = new Date()) {
  if (!Array.isArray(items) || items.length === 0) throw new PricingError('Coșul este gol.');
  if (items.length > 20) throw new PricingError('Prea multe produse în coș.');

  const phase = currentPhase(now);
  const lines = [];
  let tickets = 0;

  for (const it of items) {
    if (it?.type === 'event') {
      const ev = events.find((e) => e.slug === it.slug);
      if (!ev) throw new PricingError('Eveniment inexistent.');
      const tier = ev.tiers.find((t) => t.id === it.tierId);
      if (!tier) throw new PricingError(`Categoria de bilet nu este disponibilă pentru ${ev.title}.`);
      const qty = Number(it.qty);
      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_PER_ORDER)
        throw new PricingError(`Poți cumpăra între 1 și ${MAX_PER_ORDER} bilete per categorie.`);
      let date = null;
      if (tier.needsDate) {
        if (typeof it.date !== 'string' || it.date < ev.start || it.date > ev.end)
          throw new PricingError(`Alege o zi validă pentru ${tier.name}.`);
        date = it.date;
      }
      lines.push({
        type: 'event',
        slug: ev.slug,
        title: ev.title,
        tierId: tier.id,
        tierName: tier.name,
        date,
        start: ev.start,
        end: ev.end,
        qty,
        unitPrice: tier.price,
        total: tier.price * qty,
        installmentsAllowed: Boolean(ev.installments),
      });
      tickets += qty;
    } else if (it?.type === 'promenada') {
      const persons = Number(it.persons);
      if (!Number.isInteger(persons) || persons < 1 || persons > MAX_PER_ORDER)
        throw new PricingError(`Poți cumpăra pentru 1–${MAX_PER_ORDER} persoane per comandă.`);
      if (it.ticket === 'pick') {
        const dates = [...new Set(Array.isArray(it.dates) ? it.dates : [])].sort();
        if (dates.length < 1 || dates.length > 20 || !dates.every((d) => typeof d === 'string' && inSeason(d)))
          throw new PricingError('Alege cel puțin o zi din sezon (24 iunie – 5 septembrie).');
        const days = dates.length;
        lines.push({
          type: 'promenada',
          ticket: 'pick',
          title: 'Promenada NIBIRU — Alegi ziua',
          tierName: `${persons} pers. × ${days} ${days === 1 ? 'zi' : 'zile'}`,
          dates,
          persons,
          days,
          qty: persons * days,
          unitPrice: phase.pick,
          total: phase.pick * persons * days,
          start: dates[0],
          installmentsAllowed: false,
        });
      } else if (it.ticket === 'any') {
        const days = Number(it.days);
        if (!Number.isInteger(days) || days < 1 || days > 20) throw new PricingError('Alege între 1 și 20 de zile.');
        lines.push({
          type: 'promenada',
          ticket: 'any',
          title: 'Promenada NIBIRU — Any-Day',
          tierName: `${persons} pers. × ${days} ${days === 1 ? 'zi' : 'zile'}`,
          persons,
          days,
          qty: persons * days,
          unitPrice: phase.any,
          total: phase.any * persons * days,
          start: SEASON.start,
          installmentsAllowed: false,
        });
      } else {
        throw new PricingError('Tip de bilet Promenadă invalid.');
      }
      tickets += persons * Number(lines.at(-1).days);
    } else {
      throw new PricingError('Produs invalid în coș.');
    }
  }

  const total = lines.reduce((s, l) => s + l.total, 0);
  const installmentsAllowed = lines.every((l) => l.installmentsAllowed);
  const earliest = lines.map((l) => l.start).sort()[0];
  const plan = installmentsAllowed ? installmentPlan(total, earliest, now) : null;

  return { lines, total, tickets, plan, phase: { id: phase.id, label: phase.label } };
}
