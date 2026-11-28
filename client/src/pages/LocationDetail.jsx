import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronRight, ArrowRight } from 'lucide-react';
import { useApi } from '../lib/api.js';
import Poster from '../components/Poster.jsx';
import EventCard from '../components/EventCard.jsx';
import { Loader, ErrorState, Chip } from '../components/ui.jsx';

export default function LocationDetail() {
  const { slug } = useParams();
  const { data: v, loading, error } = useApi(`/venues/${slug}`);
  const [month, setMonth] = useState('all');

  const events = useMemo(() => {
    if (!v) return [];
    return month === 'all' ? v.events : v.events.filter((e) => e.start.slice(5, 7) === month);
  }, [v, month]);

  if (loading) return <Loader />;
  if (error)
    return (
      <div className="page container">
        <ErrorState error={error}>
          <Link to="/locations" className="btn btn-primary">
            Toate locațiile
          </Link>
        </ErrorState>
      </div>
    );

  return (
    <div className="page">
      <section className="event-hero">
        <Poster palette={v.palette} seed={v.slug} className="event-hero-bg" />
        <div className="container event-hero-inner">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Acasă</Link>
            <ChevronRight size={14} />
            <Link to="/locations">Descoperă</Link>
            <ChevronRight size={14} />
            <span>{v.name}</span>
          </nav>
          <span className="glass-chip">{v.tagline}</span>
          <h1 className="display-xl">{v.name}</h1>
          <div className="fact-row">
            {v.facts.map((f) => (
              <div key={f.label} className="fact">
                <span className="dim small">{f.label}</span>
                <strong>{f.value}</strong>
              </div>
            ))}
          </div>
          {v.events.length > 0 && (
            <a href="#program" className="btn btn-primary btn-lg">
              Alege zilele <ArrowRight size={18} />
            </a>
          )}
        </div>
      </section>

      <section className="section-tight">
        <div className="container two-col">
          <div>
            <span className="eyebrow">Despre {v.name}</span>
            {v.description.map((p) => (
              <p key={p} className="lead">
                {p}
              </p>
            ))}
          </div>
          <div className="glass-card">
            <h3 className="h4">Ce găsești</h3>
            <ul className="check-list">
              {v.highlights.map((h) => (
                <li key={h}>
                  <Check size={18} /> {h}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {v.pastArtists && (
        <section className="section-tight">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Hall of fame</span>
                <h2 className="h2">Au urcat pe scena Arenei</h2>
              </div>
            </div>
            <div className="artist-wall">
              {v.pastArtists.map((a) => (
                <div key={a.name} className="artist-pill">
                  <strong>{a.name}</strong>
                  <span className="dim small">{a.festival}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section-tight" id="program">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Sezonul 2027</span>
              <h2 className="h2">Ce se întâmplă la {v.name}</h2>
            </div>
          </div>
          {v.events.length === 0 ? (
            <div className="empty-state">
              <h3 className="h4">Programul se anunță în curând</h3>
              <p className="muted">Între timp, descoperă festivalurile și concertele deja anunțate.</p>
              <Link to="/events" className="btn btn-primary">
                Vezi evenimentele 2027
              </Link>
            </div>
          ) : (
            <>
              <div className="chips-scroll">
                {[
                  ['all', 'Tot sezonul'],
                  ['06', 'Iunie'],
                  ['07', 'Iulie'],
                  ['08', 'August'],
                  ['09', 'Septembrie'],
                ].map(([m, l]) => (
                  <Chip key={m} active={month === m} onClick={() => setMonth(m)}>
                    {l}
                  </Chip>
                ))}
              </div>
              <div className="event-grid" style={{ marginTop: 24 }}>
                {events.map((e) => (
                  <EventCard key={e.slug} ev={e} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
