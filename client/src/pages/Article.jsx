import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useApi } from '../lib/api.js';
import Poster from '../components/Poster.jsx';
import { Loader, ErrorState } from '../components/ui.jsx';
import { fmtLong } from '../lib/format.js';

export default function Article() {
  const { slug } = useParams();
  const { data: a, loading, error } = useApi(`/articles/${slug}`);
  if (loading) return <Loader />;
  if (error)
    return (
      <div className="page container">
        <ErrorState error={error}>
          <Link to="/noutati" className="btn btn-primary">
            Toate noutățile
          </Link>
        </ErrorState>
      </div>
    );
  return (
    <div className="page">
      <article className="article">
        <div className="container narrow">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Acasă</Link>
            <ChevronRight size={14} />
            <Link to="/noutati">Noutăți</Link>
          </nav>
          <span className="cat-chip is-inline">{a.category}</span>
          <h1 className="display-md">{a.title}</h1>
          <p className="dim">{fmtLong(a.date)}</p>
        </div>
        <div className="container">
          <Poster palette={a.palette} seed={a.slug} className="article-poster" />
        </div>
        <div className="container narrow article-body">
          <p className="lead">{a.excerpt}</p>
          {a.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </article>
      <section className="section">
        <div className="container">
          <h2 className="h3">Mai citește</h2>
          <div className="news-grid">
            {a.more.map((m) => (
              <Link key={m.slug} to={`/article/${m.slug}`} className="news-card">
                <Poster palette={m.palette} seed={m.slug} className="news-poster" />
                <div className="news-body">
                  <span className="cat-chip is-inline">{m.category}</span>
                  <h3 className="h4">{m.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
