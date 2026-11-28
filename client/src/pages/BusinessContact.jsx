import { Link } from 'react-router-dom';
import { Store, Handshake, Megaphone, UtensilsCrossed } from 'lucide-react';
import { Field, Check } from '../components/ui.jsx';
import PhoneInput from '../components/PhoneInput.jsx';
import { useForm, SuccessCard } from './Contact.jsx';

const INTERESTS = [
  ['spatiu', 'Închiriere spațiu comercial', Store],
  ['parteneriat', 'Parteneriat strategic', Handshake],
  ['brand', 'Activare de brand', Megaphone],
  ['operator', 'Operator F&B / atracții', UtensilsCrossed],
];

export default function BusinessContact() {
  const { form, set, errors, status, submit, reset } = useForm({ company: '', name: '', email: '', dial: '+40', phone: '', interest: '', message: '', consent: false });

  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container">
          <span className="eyebrow">NIBIRU Business</span>
          <h1 className="display-lg">
            Hai să construim <span className="grad-text">vara împreună.</span>
          </h1>
          <p className="lead">Spații comerciale, parteneriate strategice, zone de brand și oportunități pentru operatori — într-o destinație cu milioane de vizite pe sezon.</p>
        </div>
      </section>
      <section className="section-tight">
        <div className="container narrow">
          <div className="form-card">
            {status.done ? (
              <SuccessCard title="Mulțumim!" text="Echipa de business te va contacta în cel mai scurt timp." onReset={reset} />
            ) : (
              <form className="form-grid" onSubmit={submit('/contact/business')} noValidate>
                <div className="span-2">
                  <span className="field-label">Ce te interesează?</span>
                  <div className="interest-grid">
                    {INTERESTS.map(([v, l, Icon]) => (
                      <button type="button" key={v} className={`interest ${form.interest === v ? 'is-on' : ''}`} onClick={() => set('interest')(v)}>
                        <Icon size={20} />
                        <span>{l}</span>
                      </button>
                    ))}
                  </div>
                  {errors.interest && <span className="field-error">{errors.interest}</span>}
                </div>
                <Field label="Companie" error={errors.company}>
                  <input value={form.company} onChange={(e) => set('company')(e.target.value)} autoComplete="organization" />
                </Field>
                <Field label="Persoană de contact" error={errors.name}>
                  <input value={form.name} onChange={(e) => set('name')(e.target.value)} autoComplete="name" />
                </Field>
                <Field label="Email" error={errors.email}>
                  <input type="email" value={form.email} onChange={(e) => set('email')(e.target.value)} autoComplete="email" />
                </Field>
                <Field label="Telefon" error={errors.phone}>
                  <PhoneInput dial={form.dial} phone={form.phone} onDial={set('dial')} onPhone={set('phone')} invalid={errors.phone} />
                </Field>
                <Field label="Mesaj" error={errors.message} className="span-2">
                  <textarea rows={5} value={form.message} onChange={(e) => set('message')(e.target.value)} placeholder="Spune-ne pe scurt despre companie și ce ți-ai dori la NIBIRU." />
                </Field>
                <div className="span-2">
                  <Check checked={form.consent} onChange={set('consent')} error={errors.consent}>
                    Sunt de acord cu procesarea datelor conform <Link to="/legal/politica-de-confidentialitate">Politicii de confidențialitate</Link>.
                  </Check>
                </div>
                {status.error && <p className="form-error span-2">{status.error}</p>}
                <button className="btn btn-primary btn-lg span-2" disabled={status.loading}>
                  {status.loading ? 'Se trimite…' : 'Trimite cererea'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
