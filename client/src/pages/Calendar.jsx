import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Armchair, ArrowRight } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { EventRow } from '../components/EventCard.jsx';
import ReserveTableModal from '../components/ReserveTableModal.jsx';
import { Chip, Loader } from '../components/ui.jsx';
import { addDays, eachDay, fmtLong, fmtRange, parseDate, toISO } from '../lib/format.js';

const SEASON_START = '2027-06-24';
const SEASON_END = '2027-09-05';

function buildWeeks() {
  // Săptămâna 1 = 24–27 iun (joi–duminică), apoi săptămâni luni–duminică.
  const weeks = [];
  let start = SEASON_START;
  while (start <= SEASON_END) {
    const d = parseDate(start);
    const toSunday = (7 - d.getDay()) % 7;
    let end = addDays(start, toSunday);
    if (end > SEASON_END) end = SEASON_END;
    weeks.push({ start, end });
    start = addDays(end, 1);
  }
  return weeks;
}

const CATS = [
  ['all', 'Toate'],
  ['center-stage', 'Center Stage'],
  ['berarie', 'Berăria'],
  ['arena', 'Arena'],
  ['festival', 'Festivaluri'],
];

export default function Calendar() {
  const weeks = useMemo(buildWeeks, []);
  const todayIso = toISO(new Date());
  const initial = Math.max(0, weeks.findIndex((w) => w.end >= todayIso));
  const [week, setWeek] = useState(initial === -1 ? 0 : initial);
  const [cat, setCat] = useState('all');
  const [reserve, setReserve] = useState(null);
  const { data, loading } = useApi('/events');

  const w = weeks[week];
  const byDay = useMemo(() => {
    if (!data) return [];
    return eachDay(w.start, w.end).map((day) => ({
      day,
      items: data.items.filter((e) => e.start <= day && e.end >= day && (cat === 'all' || e.category === cat)),
    }));
  }, [data, w, cat]);

  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container">
          <span className="eyebrow">Calendar · NIBIRU 2027</span>
          <h1 className="display-lg">
            Toate evenimentele, <span className="grad-text">zi de zi.</span>
          </h1>
          <p className="lead">Alege săptămâna și vezi ce se întâmplă pe Center Stage, la Berărie, în Arena și la festivaluri.</p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="week-scroll" role="tablist" aria-label="Săptămâni">
            {weeks.map((wk, i) => (
              <button key={wk.start} role="tab" aria-selected={week === i} className={`week-chip ${week === i ? 'is-on' : ''}`} onClick={() => setWeek(i)}>
                <span>Săpt. {i + 1}</span>
                <strong>{fmtRange(wk.start, wk.end)}</strong>
              </button>
            ))}
          </div>
          <div className="chips-scroll" style={{ marginTop: 16 }}>
            {CATS.map(([v, l]) => (
              <Chip key={v} active={cat === v} onClick={() => setCat(v)}>
                {l}
              </Chip>
            ))}
          </div>

          {loading ? (
            <Loader />
          ) : (
            <div className="cal-days">
              {byDay.map(({ day, items }) => (
                <div key={day} className="cal-day">
                  <div className="cal-day-head">
                    <h3 className="h4">{fmtLong(day, false)}</h3>
                    <span className="dim small">{items.length ? `${items.length} evenimente` : 'Promenada deschisă de la 17:00'}</span>
                  </div>
                  {items.length === 0 ? (
                    <div className="cal-empty">
                      <span className="muted">Nicio seară specială anunțată încă — Promenada te așteaptă cu nopțile tematice.</span>
                      <Link to="/promenada" className="link-arrow">
                        Promenada <ArrowRight size={16} />
                      </Link>
                    </div>
                  ) : (
                    items.map((ev) => (
                      <EventRow
                        key={ev.slug}
                        ev={ev}
                        action={
                          <div className="row-actions">
                            {(ev.category === 'berarie' || ev.category === 'center-stage') && (
                              <button className="btn btn-ghost btn-sm" onClick={() => setReserve(ev)}>
                                <Armchair size={16} /> Rezervă masă
                              </button>
                            )}
                            <Link to={`/event/${ev.slug}`} className="btn btn-primary btn-sm">
                              {ev.includedInPromenada ? 'Află mai multe' : 'Ia bilet'}
                            </Link>
                          </div>
                        }
                      />
                    ))
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <ReserveTableModal ev={reserve} onClose={() => setReserve(null)} />
    </div>
  );
}
