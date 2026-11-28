import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Trash2, X, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { Stepper } from './ui.jsx';
import Poster from './Poster.jsx';
import { fmtDay, fmtRange, money } from '../lib/format.js';

export function CartLine({ item, compact = false }) {
  const { remove, updateQty, lineTotal } = useCart();
  const meta =
    item.type === 'promenada'
      ? item.ticket === 'pick'
        ? item.dates.map(fmtDay).join(', ')
        : `Orice ${item.days === 1 ? 'zi' : `${item.days} zile`} din sezon`
      : item.date
        ? fmtDay(item.date)
        : fmtRange(item.start, item.end);
  return (
    <div className="cart-line">
      <Poster palette={item.palette || ['#ff8a5b', '#ff3d77', '#5b2cff']} seed={item.slug || item.title} className="cart-thumb" horizon={false} />
      <div className="cart-line-main">
        <strong>{item.title}</strong>
        <span className="muted small">{item.tierName}</span>
        <span className="dim small">{meta}</span>
        {!compact && item.type === 'event' && (
          <Stepper value={item.qty} onChange={(q) => updateQty(item.id, q)} label={`Cantitate ${item.title}`} />
        )}
      </div>
      <div className="cart-line-side">
        <strong>{money(lineTotal(item))}</strong>
        <button className="icon-btn icon-btn-sm" onClick={() => remove(item.id)} aria-label={`Elimină ${item.title}`}>
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

export default function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, subtotal, toast } = useCart();
  const { pathname } = useLocation();

  useEffect(() => setDrawerOpen(false), [pathname, setDrawerOpen]);
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setDrawerOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen, setDrawerOpen]);

  return (
    <>
      <div className={`drawer-backdrop ${drawerOpen ? 'is-open' : ''}`} onClick={() => setDrawerOpen(false)} />
      <aside className={`drawer ${drawerOpen ? 'is-open' : ''}`} aria-label="Coșul tău" aria-hidden={!drawerOpen}>
        <div className="drawer-head">
          <h3 className="h4">Coșul tău</h3>
          <button className="icon-btn" onClick={() => setDrawerOpen(false)} aria-label="Închide coșul">
            <X size={20} />
          </button>
        </div>
        {items.length === 0 ? (
          <div className="drawer-empty">
            <span className="empty-icon">
              <ShoppingBag size={28} />
            </span>
            <p>Coșul e gol. Hai să-l umplem cu vară.</p>
            <Link to="/events" className="btn btn-primary">
              Vezi evenimentele
            </Link>
          </div>
        ) : (
          <>
            <div className="drawer-items">
              {items.map((i) => (
                <CartLine key={i.id} item={i} />
              ))}
            </div>
            <div className="drawer-foot">
              <div className="row-between">
                <span className="muted">Subtotal estimat</span>
                <strong className="h4">{money(subtotal)}</strong>
              </div>
              <p className="dim small">Prețul final se confirmă la checkout. Biletele sunt nerambursabile.</p>
              <Link to="/checkout" className="btn btn-primary btn-lg btn-block">
                Finalizează comanda
              </Link>
            </div>
          </>
        )}
      </aside>

      {toast && (
        <div key={toast.id} className={`toast toast-${toast.tone}`} role="status">
          <CheckCircle2 size={18} /> {toast.message}
        </div>
      )}
    </>
  );
}
