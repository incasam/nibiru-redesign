import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Youtube, Music2 } from 'lucide-react';
import { Logo } from './Header.jsx';

const COLS = [
  {
    title: 'Universul NIBIRU',
    links: [
      ['Festivaluri & evenimente', '/events'],
      ['Promenada NIBIRU', '/promenada'],
      ['NIBIRU Arena', '/location/nibiru-arena'],
      ['Berăria NIBIRU', '/location/the-beer-garden'],
      ['Calendar', '/calendar'],
      ['Hartă', '/harta'],
    ],
  },
  {
    title: 'Despre NIBIRU',
    links: [
      ['Despre noi', '/despre'],
      ['Întrebări frecvente', '/intrebari-frecvente'],
      ['Cum ajungi', '/cum-ajungi'],
      ['Persoane cu dizabilități', '/pers-dizabilitati'],
      ['Noutăți', '/noutati'],
      ['Cariere', '/cariere'],
    ],
  },
  {
    title: 'Contact',
    links: [
      ['Contact clienți', '/contact'],
      ['Business & parteneriate', '/contact/business'],
      ['Acreditare presă', 'https://presa.nibiru.net/'],
      ['help@nibiru.net', 'mailto:help@nibiru.net'],
    ],
  },
];

const LEGAL = [
  ['Regulament', '/legal/regulament'],
  ['Regulament campanie', '/legal/regulament-campanie'],
  ['Acord parental', '/legal/acord-parental'],
  ['Confidențialitate', '/legal/politica-de-confidentialitate'],
  ['Cookies', '/legal/cookies'],
  ['Rambursare', '/legal/politica-de-rambursare'],
];

const SOCIAL = [
  [Instagram, 'Instagram', 'https://www.instagram.com/nibiru.universe'],
  [Music2, 'TikTok', 'https://www.tiktok.com/@nibiru'],
  [Youtube, 'YouTube', 'https://www.youtube.com/@NIBIRU.Universe'],
  [Facebook, 'Facebook', 'https://www.facebook.com/'],
  [Linkedin, 'LinkedIn', 'https://www.linkedin.com/company/nibiruuniverse'],
];

const A = ({ to, children }) =>
  /^(https?:|mailto:)/.test(to) ? (
    <a href={to} target={to.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
      {children}
    </a>
  ) : (
    <Link to={to}>{children}</Link>
  );

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-cta">
          <div>
            <span className="eyebrow">24 iunie – 5 septembrie 2027</span>
            <h2 className="display-md">
              Vara ta începe <span className="grad-text">cu o rezervare.</span>
            </h2>
          </div>
          <Link to="/events" className="btn btn-primary btn-lg">
            Cumpără bilete
          </Link>
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <Logo size="lg" />
            <p className="muted">Făcut de români care au crezut că se poate. Costinești · România.</p>
            <div className="social">
              {SOCIAL.map(([Icon, label, href]) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="icon-btn">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
          {COLS.map((c) => (
            <div key={c.title} className="footer-col">
              <h4>{c.title}</h4>
              <ul>
                {c.links.map(([l, to]) => (
                  <li key={l}>
                    <A to={to}>{l}</A>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-legal">
          <div className="legal-links">
            {LEGAL.map(([l, to]) => (
              <Link key={to} to={to}>
                {l}
              </Link>
            ))}
            <button type="button" className="linklike" onClick={() => window.dispatchEvent(new Event('nb:cookies'))}>
              Preferințe cookies
            </button>
          </div>
          <div className="legal-badges">
            <a href="https://anpc.ro/ce-este-sal/" target="_blank" rel="noreferrer" className="pill-link">
              ANPC · SAL
            </a>
            <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noreferrer" className="pill-link">
              SOL · ODR
            </a>
          </div>
          <p className="dim small">© {new Date().getFullYear()} Nibiru. Toate drepturile rezervate. · Ticketing powered by Event Platform Systems.</p>
        </div>
      </div>
      <div className="footer-word" aria-hidden="true">
        NIBIRU
      </div>
    </footer>
  );
}
