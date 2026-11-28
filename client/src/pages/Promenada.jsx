import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Zap,
  UtensilsCrossed,
  BookOpen,
  Trophy,
  Baby,
  Music,
  FerrisWheel,
  Gamepad2,
  Trees,
  Mail,
  ArrowRight,
  Users,
  Heart,
  User,
  Sparkles,
  CalendarDays,
  Infinity as InfinityIcon,
  MapPinned,
} from 'lucide-react';
import { useApi } from '../lib/api.js';
import { useMeta } from '../lib/useMeta.js';
import PromenadaBooking, { PriceTimeline } from '../components/Promenada.jsx';
import Poster from '../components/Poster.jsx';
import { EventRow } from '../components/EventCard.jsx';
import { Accordion, SectionHead, Marquee } from '../components/ui.jsx';

const CATEGORIES = [
  [Zap, 'Adrenalină', 'Roată gigant, zipline, Roller Rink, VR'],
  [UtensilsCrossed, 'Food & Drinks', '30+ restaurante, cafenele și baruri'],
  [BookOpen, 'Cultură', 'Bookzone, proiecții MINA, Planets Museum'],
  [Trophy, 'Sport', 'Baschet, 2 terenuri de padel, Roller Rink'],
  [Baby, 'Pentru copii', 'Hype Play, parc de distracții, magazin Noriel'],
  [Music, 'Concerte', 'Center Stage în fiecare seară'],
];

const AMENITIES = ['Roată gigant', 'Zipline', 'Roller Rink', 'VR & jocuri', 'Gaming Café', 'Magazin Noriel', 'Artiști stradali', 'Teren de baschet', '2 terenuri de padel', 'Parc de distracții', 'Hype Play', 'Bookzone', 'Proiecții MINA', 'Planets Museum', '5.000+ copaci și plante'];

const NIGHTS = [
  ['Luni', 'Summer Disco Love', ['#ff9ad5', '#c86bfa', '#3a1c71']],
  ['Marți', 'American Soul System', ['#ffbe0b', '#fb5607', '#3a0ca3']],
  ['Miercuri', 'Worlds of NIBIRU', ['#00f5d4', '#00bbf9', '#3a0ca3']],
  ['Joi', 'Circus of Wonders', ['#ff3c38', '#ff8c42', '#1b1b3a']],
  ['Vineri', 'Neon Asia', ['#ff70a6', '#ffd670', '#7c3aed']],
  ['Sâmbătă', 'Velvet Cabaret', ['#ff5f6d', '#ffc371', '#5a1240']],
  ['Duminică', 'Barrio Carnaval', ['#f9d423', '#e65c00', '#3b0a45']],
];

const EXPERIENCES = {
  familie: {
    icon: Heart,
    label: 'Cu familia',
    title: 'O seară întreagă pentru toată familia',
    text: 'Începeți la Hype Play, continuați cu cina pe Promenadă și încheiați cu un concert pe Center Stage. Copiii sub 5 ani intră gratuit, iar aleile sunt accesibile cu căruciorul.',
  },
  prieteni: {
    icon: Users,
    label: 'Cu prietenii',
    title: 'Padel, bere rece și concerte',
    text: 'Rezervați un teren de padel, prindeți o masă la Berăria NIBIRU și terminați seara la un party în Arena.',
  },
  solo: {
    icon: User,
    label: 'Solo',
    title: 'Vii singur, pleci cu o poveste',
    text: 'Gaming Café, Bookzone, artiști stradali și concerte în fiecare seară — NIBIRU e un loc sigur și prietenos și pentru cei care vin singuri.',
  },
  full: {
    icon: Sparkles,
    label: 'Experiența completă',
    title: 'NIBIRU de la apus la răsărit',
    text: 'Acces pe Promenadă, atracții, cină, un concert și un party în Arena. Bugetul mediu estimat pentru o experiență completă este de aproximativ 150 RON de persoană.*',
  },
};

export default function Promenada() {
  const meta = useMeta();
  const events = useApi('/events?category=center-stage&limit=8');
  const faq = useApi('/faq?category=promenada');
  const [exp, setExp] = useState('familie');
  const E = EXPERIENCES[exp];

  return (
    <div className="page">
      <section className="promenada-hero">
        <Poster palette={['#ff8a5b', '#ff3d77', '#5b2cff']} seed="promenada-hero" className="event-hero-bg" />
        <div className="container promenada-hero-inner">
          <div>
            <span className="glass-chip">
              <Clock size={14} /> Deschisă în fiecare zi la ora 17:00
            </span>
            <h1 className="display-xl">
              NIBIRU.
              <br />
              <span className="grad-text">Vara se trăiește împreună.</span>
            </h1>
            <p className="lead">
              Biletele pentru 2027 pornesc de la 10 lei/zi, iar prețul crește pe măsură ce se apropie vara. Copiii sub 5 ani intră gratuit. Biletele nu sunt nominale.
            </p>
            <div className="tier-pills">
              <div className="tier-pill">
                <CalendarDays size={18} />
                <span>
                  <strong>{meta?.currentPhase.pick ?? 10} RON</strong>
                  <small>Alegi ziua din calendar</small>
                </span>
              </div>
              <div className="tier-pill">
                <InfinityIcon size={18} />
                <span>
                  <strong>{meta?.currentPhase.any ?? 15} RON</strong>
                  <small>Any-Day, orice zi din sezon</small>
                </span>
              </div>
              <div className="tier-pill is-muted">
                <Clock size={18} />
                <span>
                  <strong>35 RON</strong>
                  <small>Preț final, din 24 iulie</small>
                </span>
              </div>
            </div>
            <PriceTimeline />
          </div>
          <PromenadaBooking />
        </div>
      </section>

      <Marquee items={AMENITIES} speed={60} className="marquee-hero" />

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Ce poți să faci" title="Șase moduri de a-ți petrece seara" />
          <div className="cat-grid">
            {CATEGORIES.map(([Icon, t, d], i) => (
              <div key={t} className="cat-card" style={{ '--i': i }}>
                <span className="cat-icon">
                  <Icon size={24} />
                </span>
                <h3 className="h4">{t}</h3>
                <p className="muted small">{d}</p>
              </div>
            ))}
          </div>
          <div className="map-teaser">
            <div>
              <h3 className="h3">Harta oficială & ce poți să faci</h3>
              <p className="muted">Zone de mâncare, scene, atracții, puncte de informare și prim-ajutor — totul pe o hartă interactivă.</p>
            </div>
            <Link to="/harta" className="btn btn-primary">
              <MapPinned size={18} /> Deschide harta
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Programul 2026 · Se reia în 2027" title="O temă nouă în fiecare seară" desc="Fiecare zi a săptămânii are propria noapte tematică pe Promenadă." />
          <div className="nights">
            {NIGHTS.map(([day, name, pal]) => (
              <div key={day} className="night-card">
                <Poster palette={pal} seed={name} horizon={false} />
                <div className="night-body">
                  <span className="glass-chip">{day}</span>
                  <strong>{name}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            eyebrow="NIBIRU Center Stage"
            title="Concerte incluse în biletul de Promenadă"
            action={{ to: '/events?category=center-stage', label: 'Toate concertele' }}
          />
          <div className="rows">
            {events.data?.items.map((ev) => (
              <EventRow
                key={ev.slug}
                ev={ev}
                action={
                  <Link to={`/event/${ev.slug}`} className="btn btn-ghost btn-sm">
                    Vezi detalii
                  </Link>
                }
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="exp">
            <div className="seg seg-lg" role="tablist">
              {Object.entries(EXPERIENCES).map(([k, x]) => {
                const Icon = x.icon;
                return (
                  <button key={k} role="tab" aria-selected={exp === k} className={exp === k ? 'is-on' : ''} onClick={() => setExp(k)}>
                    <Icon size={16} /> {x.label}
                  </button>
                );
              })}
            </div>
            <div className="exp-body">
              <Poster palette={['#3df5c2', '#2f8bff', '#40129b']} seed={exp} className="exp-poster" />
              <div>
                <h3 className="h2">{E.title}</h3>
                <p className="lead">{E.text}</p>
                <div className="btn-row">
                  <Link to="/calendar" className="btn btn-glass">
                    Vezi evenimentele zilnice
                  </Link>
                  <a href="#rezerva" className="btn btn-primary">
                    Cumpără acum <ArrowRight size={18} />
                  </a>
                </div>
                {exp === 'full' && <p className="dim small">* Estimare orientativă; costurile reale depind de alegerile fiecăruia.</p>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container faq-home">
          <div>
            <span className="eyebrow">Promenada · FAQ</span>
            <h2 className="h2">Întrebări despre Promenadă</h2>
            <p className="muted">Nu ai găsit răspunsul? Scrie-ne la help@nibiru.net.</p>
            <div className="btn-row">
              <a href="mailto:help@nibiru.net" className="btn btn-glass">
                <Mail size={18} /> help@nibiru.net
              </a>
              <Link to="/contact" className="btn btn-primary">
                Trimite un mesaj
              </Link>
            </div>
          </div>
          {faq.data && <Accordion items={faq.data.slice(0, 8)} defaultOpen="p1" />}
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="notice">
            <Trees size={20} />
            <p>
              Biletul de Promenadă nu include acces în NIBIRU Arena, Berăria NIBIRU sau alte locații cu bilet plătit. Accesul se face în limita capacității — îți recomandăm
              să cumperi online, din timp. Atracțiile (<FerrisWheel size={14} /> roata, <Gamepad2 size={14} /> VR etc.) se plătesc separat.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
