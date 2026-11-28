import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../lib/api.js';
import Poster from '../components/Poster.jsx';
import { Chip, Loader } from '../components/ui.jsx';
import { fmtLong } from '../lib/format.js';

const CATS = ['all', 'News', 'Line-up', 'Guidelines', 'Misc'];

export default function News() {
  const [cat, setCat] = useState('all');
  const { data, loading } = useApi(`/articles?category=${encodeURIComponent(cat)}`);
  const [first, ...rest] = data || [];

  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container">
          <span className="eyebrow">Nibiru NEWS</span>
          <h1 className="display-lg">
            Ce mai e nou <span className="grad-text">în univers.</span>
          </h1>
        </div>
      </section>
      <section className="section-tight">
        <div className="container">
          <div className="chips-scroll">
            {CATS.map((c) => (
              <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
                {c === 'all' ? 'Toate' : c}
              </Chip>
            ))}
          </div>
          {loading ? (
            <Loader />
          ) : (
            <>
              {first && (
                <Link to={`/article/${first.slug}`} className="news-hero">
                  <Poster palette={first.palette} seed={first.slug} className="news-hero-poster" />
                  <div className="news-hero-body">
                    <span className="cat-chip is-inline">{first.category}</span>
                    <h2 className="h2">{first.title}</h2>
                    <p className="muted">{first.excerpt}</p>
                    <span className="dim small">{fmtLong(first.date)}</span>
                  </div>
                </Link>
              )}
              <div className="news-grid">
                {rest.map((a) => (
                  <Link key={a.slug} to={`/article/${a.slug}`} className="news-card">
                    <Poster palette={a.palette} seed={a.slug} className="news-poster" />
                    <div className="news-body">
                      <span className="cat-chip is-inline">{a.category}</span>
                      <h3 className="h4">{a.title}</h3>
                      <p className="muted small">{a.excerpt}</p>
                      <span className="dim small">{fmtLong(a.date)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
