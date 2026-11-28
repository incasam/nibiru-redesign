import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, Share2, ChevronRight, Users, Info, ShieldAlert, Check, ArrowRight, Sparkles, Ticket } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { useCart } from '../context/CartContext.jsx';
import Poster from '../components/Poster.jsx';
import EventCard from '../components/EventCard.jsx';
import PromenadaBooking from '../components/Promenada.jsx';
import { Loader, ErrorState, Stepper } from '../components/ui.jsx';
import { eachDay, fmtDay, fmtLong, fmtRangeYear, money, plural } from '../lib/format.js';

function TicketSelector({ ev }) {
  const { add } = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(() => Object.fromEntries(ev.tiers.map((t) => [t.id, 0])));
  const days = useMemo(() => eachDay(ev.start, ev.end), [ev.start, ev.end]);
  const [day, setDay] = useState(days[0]);

  useEffect(() => {
    setQty(Object.fromEntries(ev.tiers.map((t) => [t.id, 0])));
    setDay(days[0]);
  }, [ev.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const total = ev.tiers.reduce((s, t) => s + t.price * (qty[t.id] || 0), 0);
  const count = Object.values(qty).reduce((s, n) => s + n, 0);

  const submit = (goCheckout) => {
    ev.tiers.forEach((t) => {
      if (!qty[t.id]) return;
      add(
        {
          type: 'event',
          slug: ev.slug,
          title: ev.title,
          tierId: t.id,
          tierName: t.name,
          unitPrice: t.price,
          qty: qty[t.id],
          date: t.needsDate ? day : undefined,
          start: ev.start,
          end: ev.end,
          palette: ev.palette,
        },
        { open: !goCheckout }
      );
    });
    setQty(Object.fromEntries(ev.tiers.map((t) => [t.id, 0])));
    if (goCheckout) navigate('/checkout');
  };

  return (
    <div className="tickets" id="bilete">
      {ev.tiers.map((t) => (
        <div key={t.id} className={`tier ${qty[t.id] ? 'is-on' : ''}`}>
          <div className="tier-main">
            <div className="row-between">
              <strong className="tier-name">{t.name}</strong>
              <strong className="tier-price">{money(t.price)}</strong>
            </div>
            <ul className="perks">
              {t.perks.map((p) => (
                <li key={p}>
                  <Check size={14} /> {p}
                </li>
              ))}
            </ul>
            {t.needsDate && qty[t.id] > 0 && (
              <div className="day-pick">
                <span className="dim small">Alege ziua:</span>
                <div className="chips-scroll">
                  {days.map((d) => (
                    <button type="button" key={d} className={`chip is-small ${day === d ? 'is-active' : ''}`} onClick={() => setDay(d)}>
                      {fmtDay(d)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <Stepper value={qty[t.id]} min={0} max={10} onChange={(v) => setQty((q) => ({ ...q, [t.id]: v }))} label={`Cantitate ${t.name}`} />
        </div>
      ))}
      <div className="tickets-total">
        <div>
          <span className="dim small">{count ? plural(count, 'bilet', 'bilete') : 'Alege biletele'}</span>
          <strong className="total-value">{money(total)}</strong>
          {ev.plan && total > 0 && <span className="installment-pill small">Sau 10 RON acum + rate lunare</span>}
        </div>
        <div className="booking-ctas">
          <button className="btn btn-ghost" disabled={!count} onClick={() => submit(false)}>
            Adaugă în coș
          </button>
          <button className="btn btn-primary" disabled={!count} onClick={() => submit(true)}>
            Cumpără <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EventDetail() {
  const { slug } = useParams();
  const { data: ev, loading, error } = useApi(`/events/${slug}`);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (ev) document.title = `${ev.title} — ${fmtRangeYear(ev.start, ev.end)} | NIBIRU`;
    return () => {
      document.title = 'NIBIRU — Vara 2027 · Costinești';
    };
  }, [ev]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: ev.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* anulat */
    }
  };

  if (loading) return <Loader />;
  if (error)
    return (
      <div className="page container">
        <ErrorState error={error}>
          <Link to="/events" className="btn btn-primary">
            Înapoi la evenimente
          </Link>
        </ErrorState>
      </div>
    );

  const isFestival = ev.category === 'festival';
  const days = eachDay(ev.start, ev.end);

  return (
    <div className="page event-page">
      <section className="event-hero">
        <Poster palette={ev.palette} seed={ev.slug} className="event-hero-bg" />
        <div className="container event-hero-inner">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Acasă</Link>
            <ChevronRight size={14} />
            <Link to={`/events?category=${ev.category}`}>{ev.categoryLabel}</Link>
            <ChevronRight size={14} />
            <span>{ev.title}</span>
          </nav>
          <span className="glass-chip">{ev.genre || ev.subtitle || ev.categoryLabel}</span>
          <h1 className="display-lg">{ev.title}</h1>
          <div className="event-facts">
            <span>
              <CalendarDays size={18} /> {fmtRangeYear(ev.start, ev.end)}
            </span>
            <span>
              <Clock size={18} /> {ev.time}
            </span>
            <Link to={ev.venue === 'promenada' ? '/promenada' : `/location/${ev.venue}`}>
              <MapPin size={18} /> {ev.venueInfo?.name}
            </Link>
          </div>
          <div className="btn-row">
            {ev.tiers.length > 0 && (
              <a href="#bilete" className="btn btn-primary btn-lg">
                Cumpără bilet · de la {money(ev.priceFrom)}
              </a>
            )}
            {ev.includedInPromenada && (
              <a href="#rezerva" className="btn btn-primary btn-lg">
                Inclus în biletul de Promenadă
              </a>
            )}
            <button className="btn btn-glass btn-lg" onClick={share}>
              <Share2 size={18} /> {copied ? 'Link copiat!' : 'Distribuie'}
            </button>
          </div>
          {ev.plan && (
            <p className="installment-pill">
              Poți cumpăra acum și în rate: <b>10 RON acum</b>, apoi {ev.plan.months} × {money(ev.plan.rate)}/lună
            </p>
          )}
        </div>
      </section>

      <div className="container event-layout">
        <div className="event-main">
          <section className="block">
            <h2 className="h3">Despre eveniment</h2>
            <p className="lead">{ev.description}</p>
            {isFestival && (
              <div className="row-links">
                <Link to="/profil" className="link-arrow">
                  Ai deja bilet? Fă upgrade <ArrowRight size={16} />
                </Link>
                {ev.recap && (
                  <a href="#recap-2026" className="link-arrow">
                    Vezi cum a fost anul trecut <ArrowRight size={16} />
                  </a>
                )}
              </div>
            )}
          </section>

          <section className="block">
            <h2 className="h3">Lineup</h2>
            {ev.lineup.length ? (
              <div className="lineup-grid">
                {ev.lineup.map((a) => (
                  <div key={a} className="artist-card">
                    <Poster palette={ev.palette} seed={a} className="artist-poster" horizon={false} />
                    <strong>{a}</strong>
                  </div>
                ))}
                {isFestival && (
                  <div className="artist-card is-more">
                    <Sparkles size={22} />
                    <strong>Mai mulți artiști în curând</strong>
                  </div>
                )}
              </div>
            ) : (
              <p className="muted">Lineup-ul ediției 2027 va fi anunțat în curând. Urmărește-ne ca să afli primul.</p>
            )}
          </section>

          {ev.recap && (
            <section className="block" id="recap-2026">
              <h2 className="h3">Așa a fost anul trecut</h2>
              <div className="stat-row">
                <div className="stat">
                  <strong>{ev.recap.attendance}</strong>
                  <span>participanți</span>
                </div>
                <div className="stat">
                  <strong>{fmtRangeYear(ev.recap.start, ev.recap.end)}</strong>
                  <span>ediția 2026</span>
                </div>
                <div className="stat">
                  <strong>{plural(ev.recap.days, 'zi', 'zile')}</strong>
                  <span>de festival</span>
                </div>
              </div>
              <span className="dim small upper">Pe scenă în 2026</span>
              <div className="tag-cloud">
                {ev.recap.lineup.map((a) => (
                  <span key={a} className="tag">
                    {a}
                  </span>
                ))}
              </div>
            </section>
          )}

          {days.length > 1 && (
            <section className="block">
              <h2 className="h3">Program</h2>
              <div className="program">
                {days.map((d) => (
                  <div key={d} className="program-day">
                    <strong>{fmtLong(d, false)}</strong>
                    <span className="dim small">Programul va fi anunțat în curând</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="block">
            <h2 className="h3">Informații importante</h2>
            <div className="info-list">
              <div className="info-item">
                <Users size={20} />
                <p>
                  Nu există limită de vârstă. Minorii între 15 și 18 ani pot veni neînsoțiți doar cu{' '}
                  <Link to="/legal/acord-parental">declarația de acord parental</Link> semnată în original. Copiii sub 15 ani au acces doar însoțiți de un
                  părinte sau tutore cu bilet valid.
                </p>
              </div>
              <div className="info-item">
                <ShieldAlert size={20} />
                <p>
                  Toate biletele sunt <b>nerambursabile</b>. Achiziția confirmă acceptarea <Link to="/legal/regulament">Regulamentului Oficial NIBIRU</Link>.
                </p>
              </div>
              {(isFestival || ev.category === 'arena') && (
                <div className="info-item">
                  <Info size={20} />
                  <p>Biletul garantează accesul pe Promenada NIBIRU în ziua evenimentului.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="event-side">
          {ev.comingSoon ? (
            <div className="side-card">
              <Ticket size={26} />
              <h3 className="h4">Biletele vin în curând</h3>
              <p className="muted">Detaliile despre bilete pentru această ediție vor fi anunțate în curând.</p>
              <Link to="/events" className="btn btn-glass btn-block">
                Vezi alte evenimente
              </Link>
            </div>
          ) : ev.includedInPromenada ? (
            <>
              <div className="side-card is-accent">
                <strong>Inclus în biletul de Promenadă</strong>
                <p className="muted small">Concertul de pe Center Stage este inclus în accesul pe Promenada NIBIRU din ziua respectivă.</p>
              </div>
              <PromenadaBooking compact />
            </>
          ) : (
            <div className="side-sticky">
              <h3 className="h4">Alege biletele</h3>
              <TicketSelector ev={ev} />
            </div>
          )}
        </aside>
      </div>

      {ev.related?.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <h2 className="h2">Îți mai poate plăcea</h2>
            </div>
            <div className="event-grid">
              {ev.related.map((r) => (
                <EventCard key={r.slug} ev={r} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
