import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Car, Train, Bus, Plane, Navigation, MapPin, Lightbulb, Clock } from 'lucide-react';

const MODES = {
  masina: {
    icon: Car,
    label: 'Mașină',
    title: 'Cu mașina',
    lead: 'Din București: A2 până la Constanța, apoi DN39 spre sud. Aproximativ 3 ore, în funcție de trafic.',
    steps: ['Autostrada A2 București — Constanța', 'Ieșire spre DN39 (Constanța — Mangalia)', 'Urmezi indicatoarele NIBIRU între Tuzla și Costinești', 'Parcare dedicată și zone de drop-off la intrare'],
  },
  tren: {
    icon: Train,
    label: 'Tren',
    title: 'Cu trenul',
    lead: 'Cea mai bună opțiune în zilele aglomerate. Ajungi pe litoral, apoi transfer local sau shuttle.',
    steps: ['Tren până în zona Costinești (stațiile de pe litoral)', 'Transfer local / shuttle până la NIBIRU', 'În serile cu evenimente mari, verifică orarul shuttle-urilor speciale'],
  },
  autocar: {
    icon: Bus,
    label: 'Autocar / shuttle',
    title: 'Cu autocarul sau shuttle-ul',
    lead: 'Legături regionale către litoral, plus shuttle-uri speciale în serile cu evenimente mari.',
    steps: ['Autocar până în Constanța / Eforie / Costinești', 'Shuttle către NIBIRU din stațiunile apropiate', 'Detaliile despre transportul local se actualizează înainte de deschidere'],
  },
  avion: {
    icon: Plane,
    label: 'Avion',
    title: 'Cu avionul',
    lead: 'Zbori spre OTP București pentru cele mai multe opțiuni sau spre CND Constanța pentru o aterizare mai aproape.',
    steps: ['OTP București — cele mai multe zboruri internaționale', 'CND Constanța — cel mai apropiat aeroport (rute limitate)', 'Din aeroport: tren, autocar sau mașină închiriată'],
  },
};

const DIST = [
  ['Costinești', '5 min'],
  ['Tuzla', '5 min'],
  ['Eforie', '15 min'],
  ['Constanța', '25 min'],
  ['Mamaia', '35 min'],
];

export default function HowToGet() {
  const [params, setParams] = useSearchParams();
  const initial = MODES[params.get('route')] ? params.get('route') : 'masina';
  const [mode, setMode] = useState(initial);
  const M = MODES[mode];
  const Icon = M.icon;

  const pick = (k) => {
    setMode(k);
    setParams({ route: k }, { replace: true });
  };

  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container">
          <span className="eyebrow">Cum ajungi</span>
          <h1 className="display-lg">
            Drumul spre <span className="grad-text">vară.</span>
          </h1>
          <p className="lead">NIBIRU se află între Costinești și Tuzla, pe malul Mării Negre, în județul Constanța. Alege cum vii: avion, tren, autocar sau mașină.</p>
          <div className="btn-row">
            <a className="btn btn-primary" href="https://waze.com/ul/hsxu65fgpy" target="_blank" rel="noreferrer">
              <Navigation size={18} /> Deschide în Waze
            </a>
            <a className="btn btn-glass" href="https://maps.app.goo.gl/naiGK9dFFoncGNcJ6" target="_blank" rel="noreferrer">
              <MapPin size={18} /> Deschide în Google Maps
            </a>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="quick-facts">
            {[
              ['Din București', '≈ 3 ore', 'în funcție de trafic'],
              ['Cel mai apropiat tren', 'Zona Costinești', 'stațiile de pe litoral'],
              ['Cel mai apropiat aeroport', 'CND Constanța', 'rute limitate'],
              ['Aeroportul principal', 'OTP București', 'cele mai multe zboruri'],
            ].map(([l, v, d]) => (
              <div key={l} className="qf">
                <span className="dim small">{l}</span>
                <strong>{v}</strong>
                <span className="muted small">{d}</span>
              </div>
            ))}
          </div>

          <div className="mode-tabs" role="tablist">
            {Object.entries(MODES).map(([k, m]) => {
              const I = m.icon;
              return (
                <button key={k} role="tab" aria-selected={mode === k} className={`mode-tab ${mode === k ? 'is-on' : ''}`} onClick={() => pick(k)}>
                  <I size={22} />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mode-panel">
            <div className="mode-icon">
              <Icon size={34} />
            </div>
            <div>
              <h2 className="h2">{M.title}</h2>
              <p className="lead">{M.lead}</p>
              <ol className="steps">
                {M.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          </div>

          <div className="two-col" style={{ marginTop: 32 }}>
            <div className="glass-card">
              <h3 className="h4 with-icon">
                <Clock size={18} /> Timp până la NIBIRU
              </h3>
              <ul className="dist-list">
                {DIST.map(([p, t]) => (
                  <li key={p}>
                    <span>{p}</span>
                    <strong>{t}</strong>
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass-card is-accent">
              <h3 className="h4 with-icon">
                <Lightbulb size={18} /> Sfat
              </h3>
              <p className="muted">
                În serile cu evenimente mari, evită să vii cu mașina târziu. Trenul și autocarul sunt de obicei cele mai fluide opțiuni. Detaliile despre transportul local vor fi
                actualizate înainte de deschidere.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
