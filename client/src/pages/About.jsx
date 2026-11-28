import { Link } from 'react-router-dom';
import { ArrowRight, Drama, TreePalm, Briefcase, Check } from 'lucide-react';
import { useApi } from '../lib/api.js';
import Poster from '../components/Poster.jsx';
import { Countdown, SectionHead } from '../components/ui.jsx';

const NUMBERS = [
  ['2M+', 'vizitatori la NIBIRU'],
  ['2,6M', 'vizite în ecosistem, inclusiv Beach, Please!'],
  ['53', 'de zile de operare'],
  ['350+', 'evenimente'],
  ['500', 'de artiști'],
  ['42.000', 'vizitatori pe zi, în medie'],
  ['≈ €400M', 'impact estimat în județul Constanța'],
  ['0', 'incidente majore'],
];

const WHY = [
  ['Prețuri accesibile', 'Acces pe Promenadă de la 10 lei/zi și festivaluri în rate.'],
  ['Activări în comunitate', 'Evenimente construite împreună cu publicul.'],
  ['Artiști în fiecare zi', 'Concerte pe Center Stage aproape în fiecare seară.'],
  ['Abordare sustenabilă', 'Peste 5.000 de copaci și plante în stațiune.'],
  ['Acces simplu', 'Direct din DN39 și din Costinești.'],
  ['Branduri internaționale', 'Parteneri globali, experiențe la standard internațional.'],
  ['Operare sigură', 'Sute de oameni în echipă, mediu îngrijit, zonă monitorizată 24/7.'],
  ['Model de business', 'Un ecosistem care susține economia locală.'],
];

const MILESTONES = [
  ['Iulie 2026', 'Beach, Please!', '600.000 de participanți'],
  ['August 2026', 'Guinness World Records', '425 kg de aripioare servite'],
  ['August 2026', 'Pragul NIBIRU', '2 milioane de vizitatori'],
  ['Septembrie 2026', 'Final de sezon', '53 de zile · 2,6M vizite în ecosistem'],
];

export default function About() {
  const venues = useApi('/venues');
  return (
    <div className="page">
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Despre NIBIRU · Costinești · România</span>
          <h1 className="display-xl">
            O nouă stațiune
            <br />
            <span className="grad-text">pe litoralul românesc.</span>
          </h1>
          <p className="lead">
            NIBIRU este un univers de entertainment care combină evenimente, viață de noapte, activități culturale și artistice, relaxare și gastronomie. Totul a pornit de la o
            întrebare simplă: <em>„ce facem seara, la mare?”</em>
          </p>
          <div className="btn-row">
            <Link to="/#presale-festivals" className="btn btn-primary btn-lg">
              Vino în NIBIRU <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <SectionHead eyebrow="Ecosistemul NIBIRU" title="Trei lumi, un singur loc" />
          <div className="eco-grid">
            {[
              [Drama, 'Divertisment', 'Atracții, NIBIRU Arena, Center Stage, cultură și comedie.', ['Parc de distracții', 'NIBIRU Arena', 'Center Stage', 'The Fool']],
              [TreePalm, 'Leisure', 'Promenada: familie și joacă, sport, gastronomie, relaxare.', ['Hype Play', 'Padel & baschet', 'Roller Rink & zipline', '30+ restaurante']],
              [Briefcase, 'Business', 'Spații comerciale, parteneriate strategice, activări de brand și oportunități pentru operatori.', ['Spații pentru comercianți', 'Zone de brand', 'Dezvoltarea turismului', 'Impact economic local']],
            ].map(([Icon, t, d, items]) => (
              <div key={t} className="eco-card">
                <span className="cat-icon">
                  <Icon size={24} />
                </span>
                <h3 className="h3">{t}</h3>
                <p className="muted">{d}</p>
                <ul className="check-list">
                  {items.map((i) => (
                    <li key={i}>
                      <Check size={16} /> {i}
                    </li>
                  ))}
                </ul>
                {t === 'Business' && (
                  <Link to="/contact/business" className="link-arrow">
                    Hai să colaborăm <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="NIBIRU în cifre · Primul sezon" title="Primul an, în numere" />
          <div className="numbers">
            {NUMBERS.map(([n, l]) => (
              <div key={l} className="number">
                <strong className="grad-text">{n}</strong>
                <span className="muted">{l}</span>
              </div>
            ))}
          </div>
          <p className="dim small">Cifre furnizate de organizator; impactul economic este o estimare.</p>
        </div>
      </section>

      <section className="section">
        <div className="container two-col">
          <div>
            <span className="eyebrow">De ce este NIBIRU diferit</span>
            <h2 className="h2">Opt motive pentru care vara arată altfel aici.</h2>
          </div>
          <div className="why-grid">
            {WHY.map(([t, d], i) => (
              <div key={t} className="why">
                <span className="why-n">{String(i + 1).padStart(2, '0')}</span>
                <strong>{t}</strong>
                <span className="muted small">{d}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Milestones 2026" title="Cum a fost primul sezon" action={{ to: '/noutati', label: 'Citește mai multe' }} />
          <ol className="milestones">
            {MILESTONES.map(([when, t, d]) => (
              <li key={t}>
                <span className="dim small upper">{when}</span>
                <strong className="h4">{t}</strong>
                <span className="muted">{d}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Comunitatea NIBIRU" title="Muzica unește generații" desc="Multiculturalism, muzică și generații împreună — NIBIRU e pentru toată lumea." />
          <div className="chips-scroll">
            {['Adolescenți', 'Prieteni', 'Cupluri', 'Familii', 'Adulți'].map((c) => (
              <span key={c} className="chip is-active">
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="6 locații. Un univers." title="Locațiile NIBIRU" action={{ to: '/locations', label: 'Descoperă' }} />
          <div className="mini-venues">
            {venues.data?.map((v) => (
              <Link key={v.slug} to={v.link || `/location/${v.slug}`} className="mini-venue">
                <Poster palette={v.palette} seed={v.slug} horizon={false} />
                <strong>{v.name}</strong>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="countdown-card">
            <span className="eyebrow">Startul sezonului NIBIRU</span>
            <h2 className="h2">Până începe următoarea vară</h2>
            <Countdown to="2027-06-24T17:00:00" />
            <p className="muted">Următorul sezon începe cu o rezervare.</p>
            <Link to="/#presale-festivals" className="btn btn-primary btn-lg">
              Cumpără bilet!
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
