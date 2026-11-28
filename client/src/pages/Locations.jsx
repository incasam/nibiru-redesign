import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useApi } from '../lib/api.js';
import Poster from '../components/Poster.jsx';
import { Loader } from '../components/ui.jsx';

export default function Locations() {
  const { data, loading } = useApi('/venues');
  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container">
          <span className="eyebrow">Descoperă</span>
          <h1 className="display-lg">
            6 locații. <span className="grad-text">Un univers.</span>
          </h1>
          <p className="lead">De la cel mai mare club open-air din lume la cel mai mare loc de joacă de pe litoral — totul la câțiva pași unul de altul.</p>
        </div>
      </section>
      <section className="section-tight">
        <div className="container">
          {loading ? (
            <Loader />
          ) : (
            <div className="venue-list">
              {data.map((v, i) => (
                <Link key={v.slug} to={v.link || `/location/${v.slug}`} className="venue-card">
                  <Poster palette={v.palette} seed={v.slug} className="venue-poster" />
                  <div className="venue-body">
                    <span className="venue-index">0{i + 1}</span>
                    <span className="dim small upper">{v.tagline}</span>
                    <h2 className="h2">{v.name}</h2>
                    <p className="muted">{v.short}</p>
                    <ul className="venue-hl">
                      {v.highlights.slice(0, 3).map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                    <span className="btn btn-glass">
                      Vezi mai multe <ArrowUpRight size={18} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
