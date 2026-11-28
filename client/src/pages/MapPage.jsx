import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ZoomIn, ZoomOut, RotateCcw, X, ArrowRight } from 'lucide-react';
import { Chip } from '../components/ui.jsx';

// Harta stilizată a stațiunii. Coordonate într-un viewBox 1000×640.
const TYPES = {
  venue: { label: 'Locații', color: '#ff2e88' },
  stage: { label: 'Scene', color: '#7c5cff' },
  food: { label: 'Food & Drinks', color: '#ff9b3d' },
  fun: { label: 'Atracții', color: '#22d3ee' },
  sport: { label: 'Sport', color: '#3df5c2' },
  info: { label: 'Info & Resolution Points', color: '#d7ff3a' },
  medical: { label: 'Prim-ajutor', color: '#ff4d4d' },
  access: { label: 'Intrări & parcare', color: '#ffffff' },
};

const POIS = [
  { id: 'arena', type: 'venue', name: 'NIBIRU Arena', x: 760, y: 170, r: 70, desc: 'Cel mai mare club de noapte în aer liber din lume. Festivaluri și party-uri de luni până duminică.', link: '/location/nibiru-arena' },
  { id: 'berarie', type: 'venue', name: 'Berăria NIBIRU', x: 470, y: 150, r: 46, desc: '1.000+ locuri la mese, concerte live 22:00 — 00:00.', link: '/location/the-beer-garden' },
  { id: 'hype', type: 'venue', name: 'Hype Play', x: 250, y: 400, r: 48, desc: '3.500 m² de joacă pentru copii: podea interactivă, VR, escaladă.', link: '/location/hype-play' },
  { id: 'fool', type: 'venue', name: 'The Fool', x: 330, y: 190, r: 30, desc: 'Comedy club — stand-up la malul mării.', link: '/location/the-fool' },
  { id: 'center', type: 'stage', name: 'Center Stage', x: 560, y: 360, r: 44, desc: 'Scena principală a Promenadei. Concerte zilnice incluse în biletul de acces.', link: '/events?category=center-stage' },
  { id: 'food1', type: 'food', name: 'Food Court Nord', x: 610, y: 245, r: 28, desc: 'Burgeri, pizza, street-food internațional.' },
  { id: 'food2', type: 'food', name: 'Food Court Sud', x: 400, y: 470, r: 28, desc: 'Fructe de mare, grătar, deserturi și cafenele.' },
  { id: 'food3', type: 'food', name: 'Beach Bars', x: 720, y: 470, r: 24, desc: 'Cocktailuri și limonadă cu vedere la mare.' },
  { id: 'wheel', type: 'fun', name: 'Roata gigant', x: 160, y: 250, r: 34, desc: 'Cea mai bună priveliște asupra stațiunii și a mării.', link: '/location/parc-de-distractii' },
  { id: 'zip', type: 'fun', name: 'Zipline', x: 120, y: 120, r: 22, desc: 'Zbor deasupra Promenadei.' },
  { id: 'vr', type: 'fun', name: 'VR & Gaming Café', x: 400, y: 300, r: 24, desc: 'Experiențe VR și gaming.' },
  { id: 'museum', type: 'fun', name: 'Planets Museum', x: 880, y: 330, r: 26, desc: 'Muzeul planetelor și proiecții MINA.' },
  { id: 'book', type: 'fun', name: 'Bookzone', x: 470, y: 560, r: 20, desc: 'Bibliotecă în aer liber și zonă de relaxare.' },
  { id: 'padel', type: 'sport', name: 'Padel (2 terenuri)', x: 120, y: 470, r: 26, desc: 'Două terenuri de padel, rezervare la fața locului.' },
  { id: 'basket', type: 'sport', name: 'Teren de baschet', x: 130, y: 560, r: 22, desc: 'Teren de baschet 3x3.' },
  { id: 'roller', type: 'sport', name: 'Roller Rink', x: 280, y: 540, r: 24, desc: 'Patinoar cu role sub cerul liber.' },
  { id: 'info1', type: 'info', name: 'Resolution Point — Intrare', x: 60, y: 330, r: 16, desc: 'Informații, bilete, brățări, obiecte pierdute.' },
  { id: 'info2', type: 'info', name: 'Resolution Point — Arena', x: 660, y: 90, r: 16, desc: 'Punct de informare lângă NIBIRU Arena.' },
  { id: 'med1', type: 'medical', name: 'Prim-ajutor Promenadă', x: 500, y: 420, r: 16, desc: 'Punct medical cu personal de specialitate.' },
  { id: 'med2', type: 'medical', name: 'Prim-ajutor Arena', x: 860, y: 230, r: 16, desc: 'Punct medical lângă Arena.' },
  { id: 'gate', type: 'access', name: 'Intrare principală', x: 40, y: 260, r: 18, desc: 'Intrarea principală dinspre DN39 și Costinești.' },
  { id: 'park', type: 'access', name: 'Parcare & Drop-off', x: 60, y: 70, r: 22, desc: 'Parcare dedicată și zonă de drop-off pentru taxi / ride-sharing.', link: '/cum-ajungi' },
];

export default function MapPage() {
  const [active, setActive] = useState(() => new Set(Object.keys(TYPES)));
  const [sel, setSel] = useState(null);
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  const drag = useRef(null);
  const moved = useRef(false);

  const toggle = (t) =>
    setActive((s) => {
      const n = new Set(s);
      if (n.has(t)) n.delete(t);
      else n.add(t);
      return n;
    });

  const zoom = (f) => setView((v) => ({ ...v, k: Math.min(3, Math.max(1, v.k * f)) }));
  const reset = () => setView({ k: 1, x: 0, y: 0 });

  const onDown = (e) => {
    drag.current = { sx: e.clientX, sy: e.clientY, x: view.x, y: view.y };
    moved.current = false;
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved.current = true;
    if (moved.current) setView((v) => ({ ...v, x: d.x + dx, y: d.y + dy }));
  };
  const onUp = () => {
    drag.current = null;
  };

  const poi = POIS.find((p) => p.id === sel);

  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container">
          <span className="eyebrow">Hartă · Ediția 2027</span>
          <h1 className="display-lg">
            Harta oficială <span className="grad-text">& ce poți să faci.</span>
          </h1>
          <p className="lead">Filtrează după ce te interesează, mărește harta și apasă pe orice punct pentru detalii.</p>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="chips-scroll legend">
            {Object.entries(TYPES).map(([k, t]) => (
              <Chip key={k} active={active.has(k)} onClick={() => toggle(k)}>
                <i className="legend-dot" style={{ background: t.color }} /> {t.label}
              </Chip>
            ))}
          </div>

          <div className="map-wrap">
            <div className="map-controls">
              <button className="icon-btn" onClick={() => zoom(1.3)} aria-label="Mărește harta">
                <ZoomIn size={18} />
              </button>
              <button className="icon-btn" onClick={() => zoom(1 / 1.3)} aria-label="Micșorează harta">
                <ZoomOut size={18} />
              </button>
              <button className="icon-btn" onClick={reset} aria-label="Resetează harta">
                <RotateCcw size={18} />
              </button>
            </div>

            <div
              className="map-viewport"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerLeave={onUp}
            >
              <svg
                viewBox="0 0 1000 640"
                style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}
                className="map-svg"
                role="img"
                aria-label="Harta stațiunii NIBIRU"
              >
                <defs>
                  <linearGradient id="mapSea" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#22d3ee" stopOpacity=".05" />
                    <stop offset="1" stopColor="#22d3ee" stopOpacity=".28" />
                  </linearGradient>
                  <pattern id="mapDots" width="18" height="18" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="1" fill="rgba(255,255,255,.06)" />
                  </pattern>
                  <linearGradient id="promGrad" x1="0" x2="1">
                    <stop offset="0" stopColor="#ff6a3d" />
                    <stop offset=".5" stopColor="#ff2e88" />
                    <stop offset="1" stopColor="#7c5cff" />
                  </linearGradient>
                </defs>
                <rect width="1000" height="640" fill="url(#mapDots)" />
                {/* uscat */}
                <path d="M0 0 H1000 V520 C 880 560, 760 520, 640 545 S 380 600, 260 590 S 60 610, 0 600 Z" fill="rgba(255,255,255,.035)" stroke="rgba(255,255,255,.08)" />
                {/* mare */}
                <path d="M0 600 C 60 610, 140 590, 260 590 S 520 560, 640 545 S 880 560, 1000 520 V640 H0 Z" fill="url(#mapSea)" />
                <text x="820" y="610" fill="rgba(255,255,255,.35)" fontSize="16" letterSpacing="6">
                  MAREA NEAGRĂ
                </text>
                {/* promenada */}
                <path
                  d="M40 260 C 140 300, 220 330, 320 360 S 520 400, 600 330 S 720 220, 760 170"
                  fill="none"
                  stroke="url(#promGrad)"
                  strokeWidth="22"
                  strokeLinecap="round"
                  opacity=".55"
                />
                <path d="M40 260 C 140 300, 220 330, 320 360 S 520 400, 600 330 S 720 220, 760 170" fill="none" stroke="#fff" strokeDasharray="2 10" strokeWidth="2" opacity=".5" />
                {/* copaci */}
                {Array.from({ length: 40 }, (_, i) => (
                  <circle key={i} cx={(i * 137) % 980 + 10} cy={(i * 89) % 480 + 20} r={4 + (i % 3)} fill="#3df5c2" opacity=".08" />
                ))}

                {POIS.filter((p) => active.has(p.type)).map((p) => {
                  const t = TYPES[p.type];
                  const isSel = sel === p.id;
                  return (
                    <g
                      key={p.id}
                      className={`map-poi ${isSel ? 'is-sel' : ''}`}
                      onClick={() => !moved.current && setSel(p.id)}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSel(p.id)}
                      tabIndex={0}
                      role="button"
                      aria-label={p.name}
                    >
                      <circle cx={p.x} cy={p.y} r={p.r} fill={t.color} opacity={isSel ? 0.35 : 0.16} />
                      <circle cx={p.x} cy={p.y} r={Math.min(10, p.r / 2.5)} fill={t.color} />
                      {p.r >= 24 && (
                        <text x={p.x} y={p.y + p.r + 16} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">
                          {p.name}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {poi && (
              <div className="map-panel">
                <button className="icon-btn icon-btn-sm map-close" onClick={() => setSel(null)} aria-label="Închide">
                  <X size={16} />
                </button>
                <span className="legend-dot" style={{ background: TYPES[poi.type].color }} />
                <span className="dim small upper">{TYPES[poi.type].label}</span>
                <h3 className="h4">{poi.name}</h3>
                <p className="muted small">{poi.desc}</p>
                {poi.link && (
                  <Link to={poi.link} className="link-arrow">
                    Detalii <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="poi-list">
            {POIS.filter((p) => active.has(p.type)).map((p) => (
              <button key={p.id} className={`poi-item ${sel === p.id ? 'is-on' : ''}`} onClick={() => setSel(p.id)}>
                <i className="legend-dot" style={{ background: TYPES[p.type].color }} />
                <span>
                  <strong>{p.name}</strong>
                  <span className="dim small">{TYPES[p.type].label}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="dim small">Harta este orientativă. Amplasarea finală a zonelor pentru 2027 poate suferi modificări.</p>
        </div>
      </section>
    </div>
  );
}
