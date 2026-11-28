import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, User, X, ArrowUpRight } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const NAV = [
  { label: 'Bilete', to: '/events' },
  { label: 'Calendar', to: '/calendar' },
  { label: 'Descoperă', to: '/locations' },
  { label: 'Promenada', to: '/promenada' },
  { label: 'Hartă', to: '/harta' },
  { label: 'Trebuie să știi', to: '/intrebari-frecvente' },
];

export function Logo({ size = 'md' }) {
  return (
    <Link to="/" className={`logo logo-${size}`} aria-label="NIBIRU — acasă">
      <span className="logo-planet" aria-hidden="true">
        <i />
      </span>
      <span className="logo-word">NIBIRU</span>
    </Link>
  );
}

export default function Header() {
  const { count, setDrawerOpen } = useCart();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    document.body.classList.toggle('no-scroll', menu);
  }, [menu]);

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="header-inner">
          <Logo />
          <nav className="main-nav" aria-label="Navigare principală">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <Link to={user ? '/profil' : '/auth'} className="icon-btn" aria-label={user ? 'Contul meu' : 'Autentificare'}>
              <User size={20} />
            </Link>
            <button className="icon-btn cart-btn" onClick={() => setDrawerOpen(true)} aria-label={`Coș (${count})`}>
              <ShoppingBag size={20} />
              {count > 0 && <span className="badge">{count}</span>}
            </button>
            <Link to={count > 0 ? '/checkout' : '/events'} className="btn btn-primary btn-sm hide-mobile">
              Cumpără bilet
            </Link>
            <button className="icon-btn show-mobile" onClick={() => setMenu((m) => !m)} aria-label="Meniu" aria-expanded={menu}>
              {menu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-menu ${menu ? 'is-open' : ''}`} aria-hidden={!menu}>
        <nav>
          {NAV.map((n, i) => (
            <NavLink key={n.to} to={n.to} style={{ '--i': i }} className="mobile-link" tabIndex={menu ? 0 : -1}>
              {n.label}
              <ArrowUpRight size={22} />
            </NavLink>
          ))}
        </nav>
        <Link to={count > 0 ? '/checkout' : '/events'} className="btn btn-primary btn-lg btn-block" tabIndex={menu ? 0 : -1}>
          Cumpără bilet
        </Link>
      </div>
    </>
  );
}
