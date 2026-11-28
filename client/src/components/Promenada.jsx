import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Infinity as InfinityIcon, Users, ArrowRight, TrendingUp, Baby } from 'lucide-react';
import { useMeta } from '../lib/useMeta.js';
import { useCart } from '../context/CartContext.jsx';
import { Stepper } from './ui.jsx';
import { MONTHS_LONG, WEEKDAYS_SHORT, eachDay, fmtDay, money, parseDate, plural, toISO } from '../lib/format.js';

const fmtUntil = (iso) => {
  const d = parseDate(iso);
  d.setDate(d.getDate() - 1);
  return fmtDay(toISO(d));
};

/** Linie de timp cu fazele de preț + markerul „Tu ești aici”. */
export function PriceTimeline({ ticket = 'pick' }) {
  const meta = useMeta();
  if (!meta) return <div className="timeline skeleton" />;
  const { phases, currentPhase } = meta;
  return (
    <div className="timeline">
      <div className="timeline-head">
        <span className="with-icon">
          <TrendingUp size={16} /> Prețul crește în timp
        </span>
        {currentPhase.daysLeft !== null && (
          <span className="pulse-chip">
            <i /> Crește în {plural(currentPhase.daysLeft, 'zi', 'zile')}
          </span>
        )}
      </div>
      <ol className="timeline-steps">
        {phases.map((p, i) => {
          const state = i < currentPhase.index ? 'past' : i === currentPhase.index ? 'now' : 'next';
          return (
            <li key={p.id} className={`tl-step is-${state}`}>
              {state === 'now' && <span className="tl-here">Tu ești aici</span>}
              <span className="tl-dot" />
              <strong>{p[ticket]} lei</strong>
              <span className="dim small">{p.until ? `până la ${fmtUntil(p.until)}` : 'din 24 iul'}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Calendar multi-select pentru zilele sezonului. */
export function SeasonPicker({ season, selected, onToggle, max = 20 }) {
  const months = useMemo(() => {
    const days = eachDay(season.start, season.end);
    const map = new Map();
    for (const d of days) {
      const key = d.slice(0, 7);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(d);
    }
    return [...map.entries()].map(([key]) => {
      const [y, m] = key.split('-').map(Number);
      const first = new Date(y, m - 1, 1);
      const offset = (first.getDay() + 6) % 7; // luni = 0
      const total = new Date(y, m, 0).getDate();
      const cells = Array.from({ length: offset }, () => null).concat(
        Array.from({ length: total }, (_, i) => toISO(new Date(y, m - 1, i + 1)))
      );
      return { key, name: MONTHS_LONG[m - 1], cells };
    });
  }, [season]);
  const [idx, setIdx] = useState(0);
  const month = months[idx];
  const order = [1, 2, 3, 4, 5, 6, 0];

  return (
    <div className="season-picker">
      <div className="sp-head">
        <button type="button" className="icon-btn icon-btn-sm" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0} aria-label="Luna anterioară">
          ‹
        </button>
        <strong className="sp-month">{month.name} 2027</strong>
        <button type="button" className="icon-btn icon-btn-sm" onClick={() => setIdx((i) => Math.min(months.length - 1, i + 1))} disabled={idx === months.length - 1} aria-label="Luna următoare">
          ›
        </button>
      </div>
      <div className="sp-grid">
        {order.map((d) => (
          <span key={d} className="sp-wd">
            {WEEKDAYS_SHORT[d]}
          </span>
        ))}
        {month.cells.map((iso, i) => {
          if (!iso) return <span key={`e${i}`} />;
          const disabled = iso < season.start || iso > season.end;
          const on = selected.includes(iso);
          return (
            <button
              key={iso}
              type="button"
              className={`sp-day ${on ? 'is-on' : ''}`}
              disabled={disabled || (!on && selected.length >= max)}
              onClick={() => onToggle(iso)}
              aria-pressed={on}
            >
              {Number(iso.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Widgetul „Rezervă accesul” — persoane, tip bilet, zile, total. */
export default function PromenadaBooking({ compact = false }) {
  const meta = useMeta();
  const { add } = useCart();
  const navigate = useNavigate();
  const [persons, setPersons] = useState(2);
  const [ticket, setTicket] = useState('pick');
  const [dates, setDates] = useState([]);
  const [days, setDays] = useState(1);

  if (!meta) return <div className="booking skeleton" style={{ minHeight: 420 }} />;
  const price = meta.currentPhase[ticket];
  const nDays = ticket === 'pick' ? dates.length : days;
  const total = price * persons * nDays;
  const canContinue = nDays > 0;

  const toggle = (iso) => setDates((d) => (d.includes(iso) ? d.filter((x) => x !== iso) : [...d, iso].sort()));

  const submit = (goCheckout) => {
    add(
      {
        type: 'promenada',
        ticket,
        persons,
        dates: ticket === 'pick' ? dates : undefined,
        days: nDays,
        unitPrice: price,
        title: ticket === 'pick' ? 'Promenada NIBIRU — Alegi ziua' : 'Promenada NIBIRU — Any-Day',
        tierName: `${persons} pers. × ${plural(nDays, 'zi', 'zile')}`,
        slug: `promenada-${ticket}`,
        palette: ['#ff8a5b', '#ff3d77', '#5b2cff'],
      },
      { open: !goCheckout }
    );
    setDates([]);
    if (goCheckout) navigate('/checkout');
  };

  return (
    <div className={`booking ${compact ? 'is-compact' : ''}`} id="rezerva">
      <div className="booking-head">
        <span className="eyebrow">Rezervă accesul</span>
        <h3 className="h3">Promenada NIBIRU 2027</h3>
      </div>

      <div className="booking-step">
        <div className="step-label">
          <span className="step-num">1</span>
          <span>
            <strong>Câte persoane vin?</strong>
            <span className="dim small">Fiecare persoană are biletul ei. Max. {meta.maxPerOrder} / comandă.</span>
          </span>
        </div>
        <div className="row-between">
          <span className="with-icon muted">
            <Users size={16} /> {plural(persons, 'persoană', 'persoane')}
          </span>
          <Stepper value={persons} onChange={setPersons} max={meta.maxPerOrder} label="Număr de persoane" />
        </div>
      </div>

      <div className="booking-step">
        <div className="step-label">
          <span className="step-num">2</span>
          <strong>Ce bilet alegi?</strong>
        </div>
        <div className="ticket-toggle">
          <button type="button" className={ticket === 'pick' ? 'is-on' : ''} onClick={() => setTicket('pick')}>
            <CalendarDays size={18} />
            <span>
              <strong>Alegi ziua</strong>
              <small>{meta.currentPhase.pick} lei / zi</small>
            </span>
          </button>
          <button type="button" className={ticket === 'any' ? 'is-on' : ''} onClick={() => setTicket('any')}>
            <InfinityIcon size={18} />
            <span>
              <strong>Any-Day</strong>
              <small>{meta.currentPhase.any} lei / zi</small>
            </span>
          </button>
        </div>
      </div>

      <div className="booking-step">
        <div className="step-label">
          <span className="step-num">3</span>
          <span>
            <strong>Când vii?</strong>
            <span className="dim small">{ticket === 'pick' ? 'Selectează una sau mai multe zile din calendar.' : 'Folosești biletul în orice zi din sezon, fără să alegi data acum.'}</span>
          </span>
        </div>
        {ticket === 'pick' ? (
          <>
            <SeasonPicker season={meta.season} selected={dates} onToggle={toggle} />
            {dates.length > 0 && (
              <div className="picked">
                {dates.map((d) => (
                  <button key={d} type="button" className="chip is-active is-small" onClick={() => toggle(d)}>
                    {fmtDay(d)} ×
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="row-between">
            <span className="muted">Număr de zile</span>
            <Stepper value={days} onChange={setDays} max={20} label="Număr de zile" />
          </div>
        )}
      </div>

      <div className="booking-total">
        <div>
          <span className="dim small">
            Total · {plural(persons, 'persoană', 'persoane')} · {plural(nDays, 'zi', 'zile')}
          </span>
          <strong className="total-value">{money(total)}</strong>
          <span className="dim small">
            {money(price)} / persoană / zi
          </span>
        </div>
        <div className="booking-ctas">
          <button type="button" className="btn btn-ghost" disabled={!canContinue} onClick={() => submit(false)}>
            Adaugă în coș
          </button>
          <button type="button" className="btn btn-primary" disabled={!canContinue} onClick={() => submit(true)}>
            Continuă <ArrowRight size={18} />
          </button>
        </div>
      </div>
      <p className="booking-note dim small with-icon">
        <Baby size={14} /> Copiii sub 5 ani intră gratuit. Biletele nu sunt nominale.
      </p>
    </div>
  );
}
