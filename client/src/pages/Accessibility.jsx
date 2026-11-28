import { Link } from 'react-router-dom';
import { Accessibility as A11y, Check } from 'lucide-react';

export default function Accessibility() {
  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container narrow">
          <span className="eyebrow with-icon">
            <A11y size={14} /> Accesibilitate
          </span>
          <h1 className="display-md">NIBIRU pentru toată lumea</h1>
          <p className="lead">Vrem ca toți vizitatorii să se poată bucura de vară. Aici găsești informațiile despre accesul persoanelor cu dizabilități și al însoțitorilor.</p>
        </div>
      </section>
      <section className="section-tight">
        <div className="container narrow">
          <div className="glass-card">
            <ul className="check-list">
              {[
                'Alei late, accesibile cu scaunul rulant și căruciorul',
                'Platforme dedicate în NIBIRU Arena',
                'Toalete adaptate în fiecare zonă',
                'Locuri de parcare rezervate lângă intrarea principală',
                'Personal instruit la Resolution Points',
                'Câinii de asistență au acces permis',
              ].map((t) => (
                <li key={t}>
                  <Check size={18} /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="demo-note" style={{ marginTop: 24 }}>
            <p className="small">Condițiile exacte de acces gratuit pentru persoanele cu dizabilități și însoțitori se completează din documentul oficial.</p>
          </div>
          <div className="btn-row">
            <Link to="/contact" className="btn btn-primary">
              Contactează-ne pentru asistență
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
