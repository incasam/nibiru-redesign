import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import Poster from './Poster.jsx';
import { dateChip, fmtRange, money } from '../lib/format.js';

const VENUE_NAMES = {
  'nibiru-arena': 'NIBIRU Arena',
  promenada: 'Promenada · Center Stage',
  'the-beer-garden': 'Berăria NIBIRU',
};

export function PriceTag({ ev }) {
  if (ev.comingSoon) return <span className="price-tag is-soon">În curând</span>;
  if (ev.includedInPromenada) return <span className="price-tag is-included">Inclus în Promenadă</span>;
  return (
    <span className="price-tag">
      <small>de la</small> {money(ev.priceFrom)}
    </span>
  );
}

export default function EventCard({ ev, variant = 'default' }) {
  const chip = dateChip(ev.start);
  return (
    <Link to={`/event/${ev.slug}`} className={`event-card event-card-${variant}`}>
      <Poster palette={ev.palette} seed={ev.slug} className="event-card-poster">
        <div className="date-chip">
          <strong>{chip.day}</strong>
          <span>{chip.month}</span>
        </div>
        <span className={`cat-chip cat-${ev.category}`}>{ev.categoryLabel}</span>
        {variant === 'feature' && <div className="poster-title">{ev.short || ev.title}</div>}
      </Poster>
      <div className="event-card-body">
        <div className="event-card-meta">
          <span>{fmtRange(ev.start, ev.end)}</span>
          <span className="dot" />
          <span className="with-icon">
            <MapPin size={13} /> {VENUE_NAMES[ev.venue] || ev.venue}
          </span>
        </div>
        <h3 className="event-card-title">{ev.title}</h3>
        {ev.genre && <p className="event-card-genre">{ev.genre}</p>}
        <div className="event-card-foot">
          <PriceTag ev={ev} />
          <span className="arrow-btn" aria-hidden="true">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function EventRow({ ev, action }) {
  const chip = dateChip(ev.start);
  return (
    <div className="event-row">
      <div className="date-block">
        <strong>{chip.day}</strong>
        <span>{chip.month}</span>
        <em>{chip.weekday.slice(0, 3)}</em>
      </div>
      <Poster palette={ev.palette} seed={ev.slug} className="event-row-poster" horizon={false} />
      <div className="event-row-main">
        <span className={`cat-chip cat-${ev.category} is-inline`}>{ev.categoryLabel}</span>
        <Link to={`/event/${ev.slug}`} className="event-row-title">
          {ev.title}
        </Link>
        <span className="muted small">
          {ev.time} · {VENUE_NAMES[ev.venue]}
        </span>
      </div>
      <div className="event-row-side">
        <PriceTag ev={ev} />
        {action}
      </div>
    </div>
  );
}
