import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Modal, Field, Stepper } from './ui.jsx';
import { api } from '../lib/api.js';
import { fmtLong } from '../lib/format.js';

export default function ReserveTableModal({ ev, onClose }) {
  const [form, setForm] = useState({ name: '', phone: '', persons: 4, notes: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ loading: false, code: null, error: null });
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, code: null, error: null });
    try {
      const r = await api('/reservations', { method: 'POST', body: { ...form, eventSlug: ev.slug } });
      setStatus({ loading: false, code: r.code, error: null });
    } catch (err) {
      setErrors(err.fields);
      setStatus({ loading: false, code: null, error: err.message });
    }
  };

  return (
    <Modal open={Boolean(ev)} onClose={onClose} title="Rezervă o masă">
      {ev && (
        <>
          <p className="muted">
            {ev.title} · {fmtLong(ev.start, false)} · {ev.time}
          </p>
          {status.code ? (
            <div className="success-box">
              <CheckCircle2 size={28} />
              <div>
                <strong>Rezervarea a fost înregistrată!</strong>
                <p className="muted small">
                  Cod rezervare: <b>{status.code}</b>. Te sunăm pentru confirmare înainte de eveniment.
                </p>
              </div>
            </div>
          ) : (
            <form className="form-grid" onSubmit={submit} noValidate>
              <Field label="Nume complet" error={errors.name}>
                <input value={form.name} onChange={(e) => set('name')(e.target.value)} autoComplete="name" />
              </Field>
              <Field label="Telefon" error={errors.phone}>
                <input type="tel" value={form.phone} onChange={(e) => set('phone')(e.target.value)} autoComplete="tel" />
              </Field>
              <div className="field">
                <span className="field-label">Număr de persoane</span>
                <Stepper value={form.persons} onChange={set('persons')} max={20} label="Persoane" />
              </div>
              <Field label="Observații (opțional)" className="span-2">
                <textarea rows={3} value={form.notes} onChange={(e) => set('notes')(e.target.value)} placeholder="Ex: aniversare, scaun pentru copil…" />
              </Field>
              {status.error && <p className="form-error span-2">{status.error}</p>}
              <button className="btn btn-primary btn-block span-2" disabled={status.loading}>
                {status.loading ? 'Se trimite…' : 'Trimite rezervarea'}
              </button>
            </form>
          )}
        </>
      )}
    </Modal>
  );
}
