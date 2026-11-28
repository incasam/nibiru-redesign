import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Ticket, ArrowUpCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../lib/api.js';
import TicketCard from '../components/TicketCard.jsx';
import { Loader } from '../components/ui.jsx';
import { fmtLong, money } from '../lib/format.js';

export default function Profile() {
  const { user, ready, logout } = useAuth();
  const navigate = useNavigate();
  const { data: orders, loading } = useApi(user ? '/me/orders' : null);

  useEffect(() => {
    if (ready && !user) navigate('/auth?next=/profil', { replace: true });
  }, [ready, user, navigate]);

  if (!user) return <Loader />;

  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container profile-head">
          <div className="avatar">{(user.firstName[0] + user.lastName[0]).toUpperCase()}</div>
          <div>
            <span className="eyebrow">Contul meu</span>
            <h1 className="display-md">Salut, {user.firstName}!</h1>
            <p className="muted">{user.email}</p>
          </div>
          <button className="btn btn-glass" onClick={logout}>
            <LogOut size={18} /> Ieși din cont
          </button>
        </div>
      </section>
      <section className="section-tight">
        <div className="container">
          <h2 className="h3 with-icon">
            <Ticket size={22} /> Biletele mele
          </h2>
          {loading ? (
            <Loader />
          ) : !orders?.length ? (
            <div className="empty-state">
              <h3 className="h4">Încă nu ai bilete</h3>
              <p className="muted">Biletele cumpărate cu emailul tău apar automat aici.</p>
              <Link to="/events" className="btn btn-primary">
                Cumpără bilete
              </Link>
            </div>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="order-block">
                <div className="row-between order-head">
                  <div>
                    <strong>Comanda {o.number}</strong>
                    <span className="dim small"> · {fmtLong(o.createdAt.slice(0, 10))}</span>
                  </div>
                  <span className="muted">
                    {money(o.total)}
                    {o.installments && ` · în ${o.installments.months} rate`}
                  </span>
                </div>
                <div className="ticket-grid">
                  {o.tickets.map((t) => (
                    <TicketCard key={t.code} ticket={t} />
                  ))}
                </div>
                {o.lines.some((l) => l.type === 'event' && l.tierId === 'general') && (
                  <Link to={`/event/${o.lines.find((l) => l.tierId === 'general').slug}#bilete`} className="link-arrow">
                    <ArrowUpCircle size={16} /> Fă upgrade la VIP
                  </Link>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
