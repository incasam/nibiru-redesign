import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MessageCircle } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { Accordion, Chip, Loader } from '../components/ui.jsx';

const norm = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

export default function Faq() {
  const { data, loading } = useApi('/faq');
  const [cat, setCat] = useState('general');
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    if (!data) return [];
    const needle = norm(q.trim());
    return data.filter((f) => (needle ? norm(`${f.q} ${f.a}`).includes(needle) : f.category === cat));
  }, [data, cat, q]);

  return (
    <div className="page">
      <section className="page-hero compact center">
        <div className="container narrow">
          <span className="eyebrow">Trebuie să știi</span>
          <h1 className="display-lg">
            Cum te putem <span className="grad-text">ajuta?</span>
          </h1>
          <p className="lead">Găsești răspunsuri la cele mai frecvente întrebări despre NIBIRU.</p>
          <label className="search search-lg">
            <Search size={20} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Caută: bilet, copii, parcare, rate…" aria-label="Caută în întrebări" />
          </label>
        </div>
      </section>
      <section className="section-tight">
        <div className="container narrow">
          {!q && (
            <div className="chips-scroll center">
              <Chip active={cat === 'general'} onClick={() => setCat('general')}>
                General
              </Chip>
              <Chip active={cat === 'promenada'} onClick={() => setCat('promenada')}>
                Promenadă
              </Chip>
            </div>
          )}
          {loading ? (
            <Loader />
          ) : list.length === 0 ? (
            <div className="empty-state">
              <h3 className="h4">Niciun rezultat pentru „{q}”</h3>
              <p className="muted">Încearcă alte cuvinte sau scrie-ne direct.</p>
            </div>
          ) : (
            <Accordion key={`${cat}-${q}`} items={list} defaultOpen={list[0]?.id} />
          )}
          <div className="help-card">
            <MessageCircle size={26} />
            <div>
              <strong className="h4">Nu ai găsit ce căutai?</strong>
              <p className="muted small">Îți vom răspunde în cel mai scurt timp posibil.</p>
            </div>
            <Link to="/contact" className="btn btn-primary">
              Contactează-ne
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
