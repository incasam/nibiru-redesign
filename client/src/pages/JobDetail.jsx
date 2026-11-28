import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Check } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { Field, Check as CheckBox, Loader, ErrorState } from '../components/ui.jsx';
import { useForm, SuccessCard } from './Contact.jsx';

export default function JobDetail() {
  const { slug } = useParams();
  const { data: job, loading, error } = useApi(`/jobs/${slug}`);
  const { form, set, errors, status, submit } = useForm({ name: '', email: '', phone: '', link: '', message: '', consent: false });

  if (loading) return <Loader />;
  if (error)
    return (
      <div className="page container">
        <ErrorState error={error}>
          <Link to="/cariere" className="btn btn-primary">
            Toate rolurile
          </Link>
        </ErrorState>
      </div>
    );

  return (
    <div className="page">
      <section className="page-hero compact">
        <div className="container">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/cariere">Cariere</Link>
            <ChevronRight size={14} />
            <span>{job.title}</span>
          </nav>
          <span className="eyebrow">{job.team}</span>
          <h1 className="display-lg">{job.title}</h1>
          <div className="job-tags">
            {[job.seniority, `Raportează: ${job.reportsTo}`, job.mode, ...job.tags].map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>
      <section className="section-tight">
        <div className="container two-col">
          <div>
            <p className="lead">{job.summary}</p>
            <h3 className="h4">Ce vei face</h3>
            <ul className="check-list">
              {job.responsibilities.map((r) => (
                <li key={r}>
                  <Check size={16} /> {r}
                </li>
              ))}
            </ul>
            <h3 className="h4" style={{ marginTop: 28 }}>
              Ce căutăm
            </h3>
            <ul className="check-list">
              {job.requirements.map((r) => (
                <li key={r}>
                  <Check size={16} /> {r}
                </li>
              ))}
            </ul>
          </div>
          <div className="form-card">
            {status.done ? (
              <SuccessCard title="Aplicație trimisă!" text="Mulțumim! Revenim cu un răspuns după ce analizăm aplicația." />
            ) : (
              <form className="form-grid" onSubmit={submit(`/jobs/${job.slug}/apply`)} noValidate>
                <h3 className="h4 span-2">Aplică pentru acest rol</h3>
                <Field label="Nume complet" error={errors.name} className="span-2">
                  <input value={form.name} onChange={(e) => set('name')(e.target.value)} autoComplete="name" />
                </Field>
                <Field label="Email" error={errors.email}>
                  <input type="email" value={form.email} onChange={(e) => set('email')(e.target.value)} autoComplete="email" />
                </Field>
                <Field label="Telefon" error={errors.phone}>
                  <input type="tel" value={form.phone} onChange={(e) => set('phone')(e.target.value)} autoComplete="tel" />
                </Field>
                <Field label="Link CV / LinkedIn / portofoliu" error={errors.link} className="span-2">
                  <input type="url" value={form.link} onChange={(e) => set('link')(e.target.value)} placeholder="https://" />
                </Field>
                <Field label="De ce tu? (opțional)" className="span-2">
                  <textarea rows={4} value={form.message} onChange={(e) => set('message')(e.target.value)} />
                </Field>
                <div className="span-2">
                  <CheckBox checked={form.consent} onChange={set('consent')} error={errors.consent}>
                    Sunt de acord cu procesarea datelor mele în scop de recrutare.
                  </CheckBox>
                </div>
                {status.error && <p className="form-error span-2">{status.error}</p>}
                <button className="btn btn-primary btn-lg span-2" disabled={status.loading}>
                  {status.loading ? 'Se trimite…' : 'Trimite aplicația'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
