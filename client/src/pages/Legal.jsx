import { Link, useParams } from 'react-router-dom';
import { FileText } from 'lucide-react';

const DOCS = {
  regulament: ['Regulamentul Oficial NIBIRU', ['Condiții de acces', 'Obiecte interzise', 'Reguli pentru minori', 'Drepturile și obligațiile participanților', 'Siguranță și securitate']],
  'regulament-campanie': ['Regulament campanie', ['Organizatorul campaniei', 'Perioada de desfășurare', 'Mecanism și premii', 'Protecția datelor']],
  'acord-parental': ['Acord parental', ['Cine are nevoie de acord', 'Cum completezi declarația', 'Documente necesare la intrare']],
  'politica-de-confidentialitate': ['Politica de confidențialitate', ['Ce date colectăm', 'Scopul prelucrării', 'Temeiul legal', 'Drepturile tale', 'Contact DPO']],
  cookies: ['Politica de cookies', ['Ce sunt cookie-urile', 'Ce cookie-uri folosim', 'Cum îți gestionezi preferințele']],
  'politica-de-rambursare': ['Politica de rambursare', ['Bilete nerambursabile', 'Evenimente anulate', 'Termene de rambursare', 'Cum soliciți rambursarea']],
};

export default function Legal() {
  const { slug } = useParams();
  const doc = DOCS[slug];
  if (!doc)
    return (
      <div className="page container">
        <div className="empty-state" style={{ marginTop: 120 }}>
          <h1 className="h3">Documentul nu există</h1>
          <Link to="/" className="btn btn-primary">
            Acasă
          </Link>
        </div>
      </div>
    );
  const [title, sections] = doc;
  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container narrow">
          <span className="eyebrow with-icon">
            <FileText size={14} /> Legal
          </span>
          <h1 className="display-md">{title}</h1>
        </div>
      </section>
      <section className="section-tight">
        <div className="container narrow legal-body">
          <div className="demo-note">
            <p className="small">Conținut placeholder — înlocuiește cu documentul juridic oficial înainte de lansare.</p>
          </div>
          {sections.map((s, i) => (
            <div key={s}>
              <h2 className="h4">
                {i + 1}. {s}
              </h2>
              <p className="muted">Textul secțiunii „{s}” va fi completat cu versiunea oficială a documentului „{title}”.</p>
            </div>
          ))}
          <div className="tag-cloud">
            {Object.entries(DOCS)
              .filter(([k]) => k !== slug)
              .map(([k, [t]]) => (
                <Link key={k} to={`/legal/${k}`} className="tag">
                  {t}
                </Link>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}
