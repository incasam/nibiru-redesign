import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle2, Instagram, Mail, Music2, Youtube, Facebook, ArrowRight } from 'lucide-react';
import { api } from '../lib/api.js';
import { Field, Check } from '../components/ui.jsx';
import PhoneInput from '../components/PhoneInput.jsx';

export function useForm(initial) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ loading: false, done: false, error: null });
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));
  };
  const submit = (path) => async (e) => {
    e.preventDefault();
    setStatus({ loading: true, done: false, error: null });
    try {
      await api(path, { method: 'POST', body: form });
      setStatus({ loading: false, done: true, error: null });
    } catch (err) {
      setErrors(err.fields);
      setStatus({ loading: false, done: false, error: err.message });
    }
  };
  const reset = () => {
    setForm(initial);
    setStatus({ loading: false, done: false, error: null });
  };
  return { form, set, errors, status, submit, reset };
}

export function SuccessCard({ title, text, onReset }) {
  return (
    <div className="success-box is-big">
      <CheckCircle2 size={36} />
      <div>
        <h3 className="h3">{title}</h3>
        <p className="muted">{text}</p>
        {onReset && (
          <button className="btn btn-glass" onClick={onReset}>
            Trimite alt mesaj
          </button>
        )}
      </div>
    </div>
  );
}

export default function Contact() {
  const { form, set, errors, status, submit, reset } = useForm({ name: '', email: '', dial: '+40', phone: '', details: '', consent: false });

  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container">
          <span className="eyebrow">Contactează-ne</span>
          <h1 className="display-lg">
            Ne poți contacta <span className="grad-text">oricând.</span>
          </h1>
        </div>
      </section>
      <section className="section-tight">
        <div className="container contact-layout">
          <div className="contact-side">
            <div className="glass-card">
              <h3 className="h4">Formular pentru clienți NIBIRU</h3>
              <p className="muted small">Ai o întrebare despre bilete, acces sau o comandă? Completează formularul și îți răspundem rapid.</p>
              <a href="mailto:help@nibiru.net" className="with-icon">
                <Mail size={16} /> help@nibiru.net
              </a>
            </div>
            <Link to="/contact/business" className="glass-card is-link">
              <Briefcase size={22} />
              <div>
                <strong>Business & parteneriate</strong>
                <p className="muted small">Vrei să închiriezi un spațiu sau să devii partener? Folosește formularul de business.</p>
              </div>
              <ArrowRight size={18} />
            </Link>
            <div className="social">
              {[
                [Music2, 'TikTok', 'https://www.tiktok.com/@nibiru'],
                [Instagram, 'Instagram', 'https://www.instagram.com/nibiru.universe'],
                [Youtube, 'YouTube', 'https://www.youtube.com/@NIBIRU.Universe'],
                [Facebook, 'Facebook', 'https://www.facebook.com/'],
              ].map(([I, l, h]) => (
                <a key={l} href={h} target="_blank" rel="noreferrer" className="icon-btn" aria-label={l}>
                  <I size={18} />
                </a>
              ))}
            </div>
          </div>

          <div className="form-card">
            {status.done ? (
              <SuccessCard title="Mesaj trimis!" text="Îți vom răspunde în cel mai scurt timp posibil." onReset={reset} />
            ) : (
              <form className="form-grid" onSubmit={submit('/contact')} noValidate>
                <Field label="Numele complet" error={errors.name} className="span-2">
                  <input value={form.name} onChange={(e) => set('name')(e.target.value)} autoComplete="name" />
                </Field>
                <Field label="Email" error={errors.email}>
                  <input type="email" value={form.email} onChange={(e) => set('email')(e.target.value)} autoComplete="email" />
                </Field>
                <Field label="Număr de telefon" error={errors.phone}>
                  <PhoneInput dial={form.dial} phone={form.phone} onDial={set('dial')} onPhone={set('phone')} invalid={errors.phone} />
                </Field>
                <Field label="Detalii" error={errors.details} className="span-2">
                  <textarea rows={6} value={form.details} onChange={(e) => set('details')(e.target.value)} placeholder="Spune-ne cu ce te putem ajuta…" />
                </Field>
                <div className="span-2">
                  <Check checked={form.consent} onChange={set('consent')} error={errors.consent}>
                    Sunt de acord cu procesarea datelor mele personale de către NIBIRU și partenerii săi, conform{' '}
                    <Link to="/legal/politica-de-confidentialitate">Politicii de confidențialitate</Link>.
                  </Check>
                </div>
                {status.error && <p className="form-error span-2">{status.error}</p>}
                <button className="btn btn-primary btn-lg span-2" disabled={status.loading}>
                  {status.loading ? 'Se trimite…' : 'Contactează-ne'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
