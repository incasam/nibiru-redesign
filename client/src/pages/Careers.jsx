import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { Loader } from '../components/ui.jsx';

export default function Careers() {
  const { data, loading } = useApi('/jobs');
  const teams = data ? [...new Set(data.map((j) => j.team))] : [];
  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container">
          <span className="eyebrow">Cariere · Nibiru & Beach, Please!</span>
          <h1 className="display-lg">
            Construiește vara <span className="grad-text">a sute de mii de oameni.</span>
          </h1>
          <p className="lead">
            Căutăm oameni pentru echipa de marketing a celui mai mare festival de hip-hop din Europa și pentru platforma de bilete care va agrega toate evenimentele din țară.
          </p>
        </div>
      </section>
      <section className="section-tight">
        <div className="container">
          {loading ? (
            <Loader />
          ) : (
            teams.map((t) => (
              <div key={t} className="job-team">
                <h2 className="h3">{t}</h2>
                <div className="job-list">
                  {data
                    .filter((j) => j.team === t)
                    .map((j) => (
                      <Link key={j.slug} to={`/cariere/${j.slug}`} className="job-row">
                        <div>
                          <strong className="h4">{j.title}</strong>
                          <p className="muted small">{j.summary}</p>
                        </div>
                        <div className="job-tags">
                          {[j.seniority, `Raportează: ${j.reportsTo}`, j.mode, ...j.tags].map((tag) => (
                            <span key={tag} className="tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <span className="arrow-btn">
                          <ArrowUpRight size={18} />
                        </span>
                      </Link>
                    ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
