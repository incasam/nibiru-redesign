import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Timer, Lock, ShoppingBag, UserCheck, ShieldCheck, CreditCard, ArrowLeft, AlertTriangle } from 'lucide-react';
import { api } from '../lib/api.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { CartLine } from '../components/CartDrawer.jsx';
import { Field, Check } from '../components/ui.jsx';
import PhoneInput from '../components/PhoneInput.jsx';
import { money } from '../lib/format.js';

const COUNTIES = ['Alba', 'Arad', 'Argeș', 'Bacău', 'Bihor', 'Bistrița-Năsăud', 'Botoșani', 'Brașov', 'Brăila', 'București', 'Buzău', 'Caraș-Severin', 'Călărași', 'Cluj', 'Constanța', 'Covasna', 'Dâmbovița', 'Dolj', 'Galați', 'Giurgiu', 'Gorj', 'Harghita', 'Hunedoara', 'Ialomița', 'Iași', 'Ilfov', 'Maramureș', 'Mehedinți', 'Mureș', 'Neamț', 'Olt', 'Prahova', 'Satu Mare', 'Sălaj', 'Sibiu', 'Suceava', 'Teleorman', 'Timiș', 'Tulcea', 'Vaslui', 'Vâlcea', 'Vrancea'];
const COUNTRIES = ['România', 'Republica Moldova', 'Bulgaria', 'Ungaria', 'Germania', 'Italia', 'Spania', 'Franța', 'Regatul Unit', 'Austria', 'Olanda', 'Belgia', 'Altă țară'];
const HOLD_SECONDS = 5 * 60;

function useHoldTimer() {
  const [left, setLeft] = useState(HOLD_SECONDS);
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  return [left, () => setLeft(HOLD_SECONDS)];
}

export default function Checkout() {
  const cart = useCart();
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [left, restart] = useHoldTimer();
  const [mode, setMode] = useState(user ? 'account' : 'guest');
  const [quote, setQuote] = useState({ data: null, error: null });
  const [installments, setInstallments] = useState(false);
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '', error: null, loading: false });

  const [c, setC] = useState({ email: '', firstName: '', lastName: '', dial: '+40', phone: '', country: 'România', city: '', county: '' });
  const [consents, setConsents] = useState({ terms: false, operator: false, nonRefundable: false, marketing: false });

  useEffect(() => {
    if (user) {
      setMode('account');
      setC((p) => ({ ...p, email: p.email || user.email, firstName: p.firstName || user.firstName, lastName: p.lastName || user.lastName, phone: p.phone || user.phone || '' }));
    }
  }, [user]);

  // Prețul autoritar vine de la server.
  const payloadKey = JSON.stringify(cart.payload);
  useEffect(() => {
    if (!cart.items.length) return;
    api('/cart/quote', { method: 'POST', body: { items: cart.payload } })
      .then((data) => setQuote({ data, error: null }))
      .catch((error) => setQuote({ data: null, error }));
  }, [payloadKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const setField = (k) => (v) => {
    setC((p) => ({ ...p, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const setConsent = (k) => (v) => {
    setConsents((p) => ({ ...p, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const doLogin = async (e) => {
    e.preventDefault();
    setLoginForm((f) => ({ ...f, loading: true, error: null }));
    try {
      await login(loginForm.email, loginForm.password);
      setLoginForm({ email: '', password: '', error: null, loading: false });
    } catch (err) {
      setLoginForm((f) => ({ ...f, loading: false, error: err.message }));
    }
  };

  const createOrder = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      const o = await api('/orders', { method: 'POST', body: { items: cart.payload, customer: c, consents, installments } });
      setOrder(o);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrors(err.fields);
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const pay = async () => {
    setBusy(true);
    setFormError(null);
    try {
      const paid = await api(`/orders/${order.id}/pay`, { method: 'POST' });
      cart.clear();
      navigate(`/comanda/${paid.id}`);
    } catch (err) {
      setFormError(err.message);
      setBusy(false);
    }
  };

  if (!cart.items.length && !order) {
    return (
      <div className="page container">
        <div className="empty-state" style={{ marginTop: 120 }}>
          <span className="empty-icon">
            <ShoppingBag size={28} />
          </span>
          <h1 className="h3">Niciun eveniment selectat</h1>
          <p className="muted">Întoarce-te și alege un eveniment sau biletul de Promenadă pentru a continua.</p>
          <div className="btn-row center">
            <Link to="/events" className="btn btn-primary">
              Vezi evenimentele
            </Link>
            <Link to="/promenada#rezerva" className="btn btn-glass">
              Bilet Promenadă
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const expired = left === 0 && !order;
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const q = quote.data;

  return (
    <div className="page checkout">
      <div className="container">
        <div className="checkout-top">
          <Link to="/events" className="link-arrow is-back">
            <ArrowLeft size={16} /> Continuă cumpărăturile
          </Link>
          {!order && (
            <div className={`hold-timer ${left < 60 ? 'is-low' : ''}`}>
              <Timer size={18} /> Finalizează comanda în: <strong>{mm}:{ss}</strong>
            </div>
          )}
        </div>
        <h1 className="display-md">{order ? 'Plată' : 'Checkout'}</h1>

        <div className="checkout-layout">
          <div className="checkout-main">
            {order ? (
              <div className="pay-card">
                <span className="pay-icon">
                  <CreditCard size={28} />
                </span>
                <h2 className="h3">Comanda {order.number} a fost creată</h2>
                <p className="muted">
                  De plată acum: <b>{money(order.dueNow)}</b>
                  {order.installments && (
                    <>
                      {' '}
                      · apoi {order.installments.months} rate × {money(order.installments.rate)}/lună
                    </>
                  )}
                </p>
                <div className="demo-note">
                  <AlertTriangle size={18} />
                  <p className="small">
                    <b>Mediu demo.</b> În producție, aici clientul este redirecționat către procesatorul de plăți (ex. BT iPay), iar comanda se confirmă pe baza răspunsului
                    acestuia. Acest site nu colectează date de card.
                  </p>
                </div>
                {formError && <p className="form-error">{formError}</p>}
                <button className="btn btn-primary btn-lg btn-block" onClick={pay} disabled={busy}>
                  <Lock size={18} /> {busy ? 'Se procesează…' : `Simulează plata · ${money(order.dueNow)}`}
                </button>
                <p className="dim small center with-icon" style={{ justifyContent: 'center' }}>
                  <ShieldCheck size={14} /> Plata este procesată securizat de BT iPay
                </p>
              </div>
            ) : (
              <form onSubmit={createOrder} noValidate className={expired ? 'is-disabled' : ''}>
                {/* Pas 1 */}
                <section className="co-step">
                  <h2 className="h4">
                    <span className="step-num">1</span> Cum vrei să cumperi?
                  </h2>
                  <div className="seg">
                    <button type="button" className={mode === 'account' ? 'is-on' : ''} onClick={() => setMode('account')}>
                      Cumpără cu cont
                    </button>
                    <button type="button" className={mode === 'guest' ? 'is-on' : ''} onClick={() => setMode('guest')}>
                      Cumpără fără cont
                    </button>
                  </div>
                  {mode === 'account' &&
                    (user ? (
                      <div className="user-pill">
                        <UserCheck size={20} />
                        <span>
                          Cumperi ca <b>{user.firstName} {user.lastName}</b> · {user.email}
                        </span>
                      </div>
                    ) : (
                      <div className="inline-login">
                        <div className="form-grid">
                          <Field label="Email">
                            <input type="email" value={loginForm.email} onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))} autoComplete="email" />
                          </Field>
                          <Field label="Parolă">
                            <input type="password" value={loginForm.password} onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))} autoComplete="current-password" />
                          </Field>
                        </div>
                        {loginForm.error && <p className="form-error">{loginForm.error}</p>}
                        <div className="row-between">
                          <span className="small muted">
                            Nu ai cont? <Link to="/auth?mode=register&next=/checkout">Creează cont</Link>
                          </span>
                          <button type="button" className="btn btn-glass btn-sm" onClick={doLogin} disabled={loginForm.loading}>
                            {loginForm.loading ? 'Se verifică…' : 'Intră în cont'}
                          </button>
                        </div>
                      </div>
                    ))}
                </section>

                {/* Pas 2 */}
                <section className="co-step">
                  <h2 className="h4">
                    <span className="step-num">2</span> Detalii contact
                  </h2>
                  <p className="dim small">Biletele ajung pe adresa de email de mai jos.</p>
                  <div className="form-grid">
                    <Field label="Email" error={errors.email} className="span-2">
                      <input type="email" value={c.email} onChange={(e) => setField('email')(e.target.value)} autoComplete="email" />
                    </Field>
                    <Field label="Prenume" error={errors.firstName}>
                      <input value={c.firstName} onChange={(e) => setField('firstName')(e.target.value)} autoComplete="given-name" />
                    </Field>
                    <Field label="Nume" error={errors.lastName}>
                      <input value={c.lastName} onChange={(e) => setField('lastName')(e.target.value)} autoComplete="family-name" />
                    </Field>
                    <Field label="Telefon" error={errors.phone} className="span-2">
                      <PhoneInput dial={c.dial} phone={c.phone} onDial={setField('dial')} onPhone={setField('phone')} invalid={errors.phone} />
                    </Field>
                    <Field label="Țară" error={errors.country}>
                      <select value={c.country} onChange={(e) => setField('country')(e.target.value)} autoComplete="country-name">
                        {COUNTRIES.map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Oraș" error={errors.city}>
                      <input value={c.city} onChange={(e) => setField('city')(e.target.value)} autoComplete="address-level2" />
                    </Field>
                    <Field label="Județ / Regiune" error={errors.county} className="span-2">
                      {c.country === 'România' ? (
                        <select value={c.county} onChange={(e) => setField('county')(e.target.value)}>
                          <option value="">Alege județul</option>
                          {COUNTIES.map((x) => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                      ) : (
                        <input value={c.county} onChange={(e) => setField('county')(e.target.value)} autoComplete="address-level1" />
                      )}
                    </Field>
                  </div>
                </section>

                {/* Pas 3 */}
                {q?.plan && (
                  <section className="co-step">
                    <h2 className="h4">
                      <span className="step-num">3</span> Cum plătești?
                    </h2>
                    <div className="pay-options">
                      <label className={`pay-option ${!installments ? 'is-on' : ''}`}>
                        <input type="radio" name="pay" checked={!installments} onChange={() => setInstallments(false)} />
                        <span>
                          <strong>Plată integrală</strong>
                          <span className="dim small">Plătești acum {money(q.total)}</span>
                        </span>
                      </label>
                      <label className={`pay-option ${installments ? 'is-on' : ''}`}>
                        <input type="radio" name="pay" checked={installments} onChange={() => setInstallments(true)} />
                        <span>
                          <strong>În rate</strong>
                          <span className="dim small">
                            {money(q.plan.down)} acum, apoi {q.plan.months} × {money(q.plan.rate)}/lună
                          </span>
                        </span>
                      </label>
                    </div>
                  </section>
                )}

                <section className="co-step">
                  <h2 className="h4">
                    <span className="step-num">{q?.plan ? 4 : 3}</span> Confirmări
                  </h2>
                  <div className="consents">
                    <Check checked={consents.terms} onChange={setConsent('terms')} error={errors.terms}>
                      Accept <Link to="/legal/regulament">Regulamentul Oficial al Evenimentului</Link> și{' '}
                      <Link to="/legal/politica-de-confidentialitate">Politica de confidențialitate</Link>. *
                    </Check>
                    <Check checked={consents.operator} onChange={setConsent('operator')} error={errors.operator}>
                      Accept{' '}
                      <a href="https://event-platform-systems.ro/terms" target="_blank" rel="noreferrer">
                        Regulamentul operatorului de ticketing
                      </a>{' '}
                      și sunt de acord ca datele de contact să fie transmise Organizatorului și Operatorului. *
                    </Check>
                    <Check checked={consents.nonRefundable} onChange={setConsent('nonRefundable')} error={errors.nonRefundable}>
                      Am luat la cunoștință că biletele <b>NU SE POT RETURNA</b> și sunt nerambursabile. *
                    </Check>
                    <Check checked={consents.marketing} onChange={setConsent('marketing')}>
                      Vreau să primesc noutăți și oferte pe email, SMS și WhatsApp. Mă pot dezabona oricând.
                    </Check>
                  </div>
                </section>

                {formError && <p className="form-error">{formError}</p>}
                <button className="btn btn-primary btn-lg btn-block" disabled={busy || expired || !q}>
                  <Lock size={18} /> {busy ? 'Se creează comanda…' : 'Continuă la plată'}
                </button>
                <p className="dim small center with-icon" style={{ justifyContent: 'center', marginTop: 12 }}>
                  <ShieldCheck size={14} /> Plata este procesată securizat de BT iPay
                </p>
              </form>
            )}
          </div>

          <aside className="checkout-side">
            <div className="summary-card">
              <h2 className="h4">Rezumat comandă</h2>
              {order ? (
                order.lines.map((l, i) => (
                  <div key={i} className="sum-line">
                    <span>
                      <strong>{l.title}</strong>
                      <span className="dim small">
                        {l.tierName}
                        {l.type === 'event' && ` × ${l.qty}`}
                      </span>
                    </span>
                    <strong>{money(l.total)}</strong>
                  </div>
                ))
              ) : (
                cart.items.map((i) => <CartLine key={i.id} item={i} />)
              )}
              {quote.error && !order && <p className="form-error">{quote.error.message}</p>}
              <div className="sum-total">
                <span>Total</span>
                <strong className="h3">{money(order ? order.total : (q?.total ?? cart.subtotal))}</strong>
              </div>
              {!order && installments && q?.plan && (
                <p className="installment-pill">
                  Plătești acum {money(q.plan.down)}, restul în {q.plan.months} rate
                </p>
              )}
              {q?.phase && !order && cart.items.some((i) => i.type === 'promenada') && (
                <p className="dim small">Preț Promenadă: faza „{q.phase.label}”.</p>
              )}
            </div>
          </aside>
        </div>
      </div>

      {expired && (
        <div className="modal-backdrop">
          <div className="modal modal-sm">
            <div className="modal-body center">
              <span className="empty-icon">
                <Timer size={28} />
              </span>
              <h3 className="h3">Timpul a expirat</h3>
              <p className="muted">Rezervarea biletelor a expirat. Biletele sunt încă în coș — poți relua comanda.</p>
              <button className="btn btn-primary btn-block" onClick={restart}>
                Reia comanda
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
