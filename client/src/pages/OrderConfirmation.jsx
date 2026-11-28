import { Link, useParams } from 'react-router-dom';
import { PartyPopper, Mail } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import TicketCard from '../components/TicketCard.jsx';
import { Loader, ErrorState } from '../components/ui.jsx';
import { money } from '../lib/format.js';

export default function OrderConfirmation() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: order, loading, error } = useApi(`/orders/${id}`);

  if (loading) return <Loader />;
  if (error) return <div className="page container"><ErrorState error={error} /></div>;

  const paid = order.status === 'paid';
  return (
    <div className="page">
      <section className="page-hero compact center">
        <div className="container narrow">
          <span className="empty-icon is-big">
            <PartyPopper size={34} />
          </span>
          <h1 className="display-md">{paid ? 'Gata! Ne vedem la NIBIRU.' : 'Comanda așteaptă plata'}</h1>
          <p className="lead">
            Comanda <b>{order.number}</b> · {money(order.total)}
            {order.installments && ` · plătit acum ${money(order.dueNow)}, restul în ${order.installments.months} rate`}
          </p>
          <p className="muted with-icon" style={{ justifyContent: 'center' }}>
            <Mail size={16} /> Confirmarea și biletele ajung pe {order.customer.email}
          </p>
        </div>
      </section>
      {paid && (
        <section className="section-tight">
          <div className="container">
            <div className="ticket-grid">
              {order.tickets.map((t) => (
                <TicketCard key={t.code} ticket={t} />
              ))}
            </div>
            <div className="btn-row center" style={{ marginTop: 32 }}>
              {user ? (
                <Link to="/profil" className="btn btn-primary">
                  Biletele mele
                </Link>
              ) : (
                <Link to="/auth?mode=register" className="btn btn-primary">
                  Creează cont ca să-ți găsești biletele ușor
                </Link>
              )}
              <Link to="/events" className="btn btn-glass">
                Mai vezi evenimente
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
