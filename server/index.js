import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { store } from './lib/store.js';
import { SEASON, PROMENADA_PHASES, MAX_PER_ORDER, currentPhase, installmentPlan, priceCart } from './lib/pricing.js';
import { events, CATEGORIES } from './data/events.js';
import { venues } from './data/venues.js';
import { articles } from './data/articles.js';
import { faq } from './data/faq.js';
import { jobs } from './data/jobs.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-schimba-ma-in-productie';
if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  console.warn('⚠️  Setează JWT_SECRET în producție.');
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// ------------------------------------------------------------------ helpers
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const fail = (res, status, error, fields) => res.status(status).json({ error, fields });

function validate(body, rules) {
  const fields = {};
  for (const [key, rule] of Object.entries(rules)) {
    const v = body?.[key];
    if (rule.required && (v === undefined || v === null || v === '' || v === false)) fields[key] = rule.msg || 'Câmp obligatoriu';
    else if (rule.email && v && !EMAIL_RE.test(String(v))) fields[key] = 'Adresă de email invalidă';
    else if (rule.min && typeof v === 'string' && v.trim().length < rule.min) fields[key] = rule.msg || `Minim ${rule.min} caractere`;
  }
  return Object.keys(fields).length ? fields : null;
}

const publicUser = (u) => u && { id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, phone: u.phone, createdAt: u.createdAt };

function readUser(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return null;
  try {
    const { sub } = jwt.verify(token, JWT_SECRET);
    return store.find('users', (u) => u.id === sub) || null;
  } catch {
    return null;
  }
}

const requireUser = (req, res, next) => {
  const user = readUser(req);
  if (!user) return fail(res, 401, 'Trebuie să fii autentificat.');
  req.user = user;
  next();
};

const sign = (user) => jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '30d' });

const ticketCode = () =>
  `NB-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

// Câmpuri publice pentru listări (fără descrieri lungi)
const summary = (e) => ({
  slug: e.slug,
  title: e.title,
  short: e.short,
  subtitle: e.subtitle,
  genre: e.genre,
  category: e.category,
  categoryLabel: CATEGORIES[e.category],
  venue: e.venue,
  start: e.start,
  end: e.end,
  time: e.time,
  priceFrom: e.priceFrom,
  includedInPromenada: Boolean(e.includedInPromenada),
  comingSoon: Boolean(e.comingSoon),
  featured: Boolean(e.featured),
  installments: Boolean(e.installments),
  plan: e.installments && e.priceFrom ? installmentPlan(e.priceFrom, e.start) : null,
  palette: e.palette,
  recap: e.recap ? { start: e.recap.start, end: e.recap.end, attendance: e.recap.attendance, lineup: e.recap.lineup.slice(0, 6) } : undefined,
});

// ------------------------------------------------------------------ meta
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/meta', (_req, res) => {
  res.json({
    season: SEASON,
    phases: PROMENADA_PHASES,
    currentPhase: currentPhase(),
    maxPerOrder: MAX_PER_ORDER,
    categories: CATEGORIES,
    counts: {
      events: events.length,
      festivals: events.filter((e) => e.category === 'festival').length,
    },
  });
});

// ------------------------------------------------------------------ events
app.get('/api/events', (req, res) => {
  const { category, venue, q, month, from, to, sort, limit } = req.query;
  let list = events;
  if (category && category !== 'all') {
    const cats = String(category).split(',');
    list = list.filter((e) => cats.includes(e.category));
  }
  if (venue) list = list.filter((e) => e.venue === venue);
  if (month) list = list.filter((e) => e.start.slice(5, 7) === String(month).padStart(2, '0') || e.end.slice(5, 7) === String(month).padStart(2, '0'));
  if (from) list = list.filter((e) => e.end >= from);
  if (to) list = list.filter((e) => e.start <= to);
  if (q) {
    const needle = String(q)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase();
    list = list.filter((e) =>
      [e.title, e.subtitle, e.genre, CATEGORIES[e.category], ...(e.lineup || [])]
        .filter(Boolean)
        .join(' ')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .includes(needle)
    );
  }
  if (sort === 'price') list = [...list].sort((a, b) => (a.priceFrom ?? 0) - (b.priceFrom ?? 0));
  const total = list.length;
  if (limit) list = list.slice(0, Number(limit));
  res.json({ total, items: list.map(summary) });
});

app.get('/api/events/:slug', (req, res) => {
  const ev = events.find((e) => e.slug === req.params.slug);
  if (!ev) return fail(res, 404, 'Evenimentul nu a fost găsit.');
  const plan = ev.installments ? installmentPlan(ev.priceFrom, ev.start) : null;
  const related = events
    .filter((e) => e.category === ev.category && e.slug !== ev.slug && e.start >= ev.start)
    .slice(0, 4)
    .map(summary);
  res.json({ ...ev, categoryLabel: CATEGORIES[ev.category], venueInfo: venues.find((v) => v.slug === ev.venue), plan, related });
});

// ------------------------------------------------------------------ content
app.get('/api/venues', (_req, res) => res.json(venues));
app.get('/api/venues/:slug', (req, res) => {
  const v = venues.find((x) => x.slug === req.params.slug);
  if (!v) return fail(res, 404, 'Locația nu a fost găsită.');
  res.json({ ...v, events: events.filter((e) => e.venue === v.slug).map(summary) });
});

app.get('/api/articles', (req, res) => {
  const { category, limit } = req.query;
  let list = [...articles].sort((a, b) => b.date.localeCompare(a.date));
  if (category && category !== 'all') list = list.filter((a) => a.category === category);
  if (limit) list = list.slice(0, Number(limit));
  res.json(list.map(({ body, ...a }) => a));
});
app.get('/api/articles/:slug', (req, res) => {
  const a = articles.find((x) => x.slug === req.params.slug);
  if (!a) return fail(res, 404, 'Articolul nu a fost găsit.');
  const more = articles.filter((x) => x.slug !== a.slug).slice(0, 3).map(({ body, ...x }) => x);
  res.json({ ...a, more });
});

app.get('/api/faq', (req, res) => {
  const { category } = req.query;
  res.json(category ? faq.filter((f) => f.category === category) : faq);
});

app.get('/api/jobs', (_req, res) => res.json(jobs.map(({ responsibilities, requirements, ...j }) => j)));
app.get('/api/jobs/:slug', (req, res) => {
  const j = jobs.find((x) => x.slug === req.params.slug);
  if (!j) return fail(res, 404, 'Rolul nu a fost găsit.');
  res.json(j);
});

// ------------------------------------------------------------------ forms
app.post('/api/contact', (req, res) => {
  const b = req.body || {};
  const fields = validate(b, {
    name: { required: true, min: 3, msg: 'Scrie-ți numele complet' },
    email: { required: true, email: true },
    phone: { required: true, min: 6, msg: 'Număr de telefon invalid' },
    details: { required: true, min: 10, msg: 'Descrie pe scurt cererea ta (minim 10 caractere)' },
    consent: { required: true, msg: 'Este necesar acordul pentru procesarea datelor' },
  });
  if (fields) return fail(res, 422, 'Verifică câmpurile marcate.', fields);
  const msg = store.insert('messages', {
    id: crypto.randomUUID(),
    kind: 'client',
    name: str(b.name, 120),
    email: str(b.email, 160),
    phone: `${str(b.dial, 8)} ${str(b.phone, 30)}`.trim(),
    details: str(b.details, 4000),
    createdAt: new Date().toISOString(),
  });
  res.status(201).json({ ok: true, id: msg.id });
});

app.post('/api/contact/business', (req, res) => {
  const b = req.body || {};
  const fields = validate(b, {
    company: { required: true, min: 2 },
    name: { required: true, min: 3 },
    email: { required: true, email: true },
    phone: { required: true, min: 6, msg: 'Număr de telefon invalid' },
    interest: { required: true, msg: 'Alege tipul colaborării' },
    message: { required: true, min: 10, msg: 'Minim 10 caractere' },
    consent: { required: true, msg: 'Este necesar acordul pentru procesarea datelor' },
  });
  if (fields) return fail(res, 422, 'Verifică câmpurile marcate.', fields);
  store.insert('messages', {
    id: crypto.randomUUID(),
    kind: 'business',
    company: str(b.company, 160),
    name: str(b.name, 120),
    email: str(b.email, 160),
    phone: `${str(b.dial, 8)} ${str(b.phone, 30)}`.trim(),
    interest: str(b.interest, 60),
    message: str(b.message, 4000),
    createdAt: new Date().toISOString(),
  });
  res.status(201).json({ ok: true });
});

app.post('/api/reservations', (req, res) => {
  const b = req.body || {};
  const fields = validate(b, {
    eventSlug: { required: true },
    name: { required: true, min: 3 },
    phone: { required: true, min: 6, msg: 'Număr de telefon invalid' },
    persons: { required: true },
  });
  if (fields) return fail(res, 422, 'Verifică câmpurile marcate.', fields);
  const ev = events.find((e) => e.slug === b.eventSlug);
  if (!ev) return fail(res, 404, 'Evenimentul nu a fost găsit.');
  const persons = Number(b.persons);
  if (!Number.isInteger(persons) || persons < 1 || persons > 20) return fail(res, 422, 'Număr de persoane invalid.', { persons: '1–20 persoane' });
  const r = store.insert('reservations', {
    id: crypto.randomUUID(),
    code: `MASA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    eventSlug: ev.slug,
    eventTitle: ev.title,
    date: ev.start,
    name: str(b.name, 120),
    phone: str(b.phone, 30),
    persons,
    notes: str(b.notes, 500),
    createdAt: new Date().toISOString(),
  });
  res.status(201).json({ ok: true, code: r.code });
});

app.post('/api/jobs/:slug/apply', (req, res) => {
  const job = jobs.find((x) => x.slug === req.params.slug);
  if (!job) return fail(res, 404, 'Rolul nu a fost găsit.');
  const b = req.body || {};
  const fields = validate(b, {
    name: { required: true, min: 3 },
    email: { required: true, email: true },
    phone: { required: true, min: 6, msg: 'Număr de telefon invalid' },
    link: { required: true, min: 6, msg: 'Adaugă un link către CV / LinkedIn / portofoliu' },
    consent: { required: true, msg: 'Este necesar acordul pentru procesarea datelor' },
  });
  if (fields) return fail(res, 422, 'Verifică câmpurile marcate.', fields);
  store.insert('applications', {
    id: crypto.randomUUID(),
    job: job.slug,
    name: str(b.name, 120),
    email: str(b.email, 160),
    phone: str(b.phone, 30),
    link: str(b.link, 500),
    message: str(b.message, 4000),
    createdAt: new Date().toISOString(),
  });
  res.status(201).json({ ok: true });
});

// ------------------------------------------------------------------ auth
app.post('/api/auth/register', async (req, res) => {
  const b = req.body || {};
  const fields = validate(b, {
    firstName: { required: true, min: 2 },
    lastName: { required: true, min: 2 },
    email: { required: true, email: true },
    password: { required: true, min: 8, msg: 'Parola trebuie să aibă minim 8 caractere' },
  });
  if (fields) return fail(res, 422, 'Verifică câmpurile marcate.', fields);
  const email = str(b.email, 160).toLowerCase();
  if (store.find('users', (u) => u.email === email)) return fail(res, 409, 'Există deja un cont cu acest email.', { email: 'Email deja folosit' });
  const user = store.insert('users', {
    id: crypto.randomUUID(),
    email,
    firstName: str(b.firstName, 60),
    lastName: str(b.lastName, 60),
    phone: str(b.phone, 30),
    passwordHash: await bcrypt.hash(String(b.password), 10),
    createdAt: new Date().toISOString(),
  });
  res.status(201).json({ token: sign(user), user: publicUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const email = str(req.body?.email, 160).toLowerCase();
  const password = String(req.body?.password || '');
  const user = store.find('users', (u) => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return fail(res, 401, 'Email sau parolă greșită.');
  res.json({ token: sign(user), user: publicUser(user) });
});

app.get('/api/auth/me', requireUser, (req, res) => res.json({ user: publicUser(req.user) }));

// ------------------------------------------------------------------ orders
app.post('/api/cart/quote', (req, res, next) => {
  try {
    res.json(priceCart(req.body?.items, events));
  } catch (e) {
    next(e);
  }
});

app.post('/api/orders', (req, res, next) => {
  try {
    const b = req.body || {};
    const c = b.customer || {};
    const fields = validate(c, {
      email: { required: true, email: true },
      firstName: { required: true, min: 2 },
      lastName: { required: true, min: 2 },
      phone: { required: true, min: 6, msg: 'Număr de telefon invalid' },
      country: { required: true },
      city: { required: true, min: 2 },
      county: { required: true, min: 2 },
    });
    const consents = b.consents || {};
    const cf = {};
    if (!consents.terms) cf.terms = 'Trebuie să accepți Regulamentul și Politica de confidențialitate';
    if (!consents.operator) cf.operator = 'Trebuie să accepți termenii operatorului de ticketing';
    if (!consents.nonRefundable) cf.nonRefundable = 'Confirmă că ai luat la cunoștință politica de returnare';
    if (fields || Object.keys(cf).length) return fail(res, 422, 'Verifică câmpurile marcate.', { ...fields, ...cf });

    const quote = priceCart(b.items, events);
    const user = readUser(req);
    const payInInstallments = Boolean(b.installments && quote.plan);
    const order = store.insert('orders', {
      id: crypto.randomUUID(),
      number: `NB${Date.now().toString().slice(-8)}`,
      userId: user?.id || null,
      status: 'pending',
      customer: {
        email: str(c.email, 160).toLowerCase(),
        firstName: str(c.firstName, 60),
        lastName: str(c.lastName, 60),
        phone: `${str(c.dial, 8)} ${str(c.phone, 30)}`.trim(),
        country: str(c.country, 60),
        city: str(c.city, 80),
        county: str(c.county, 80),
      },
      marketing: Boolean(consents.marketing),
      lines: quote.lines,
      total: quote.total,
      installments: payInInstallments ? quote.plan : null,
      dueNow: payInInstallments ? quote.plan.down : quote.total,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
    });
    res.status(201).json(order);
  } catch (e) {
    next(e);
  }
});

app.get('/api/orders/:id', (req, res) => {
  const order = store.find('orders', (o) => o.id === req.params.id);
  if (!order) return fail(res, 404, 'Comanda nu a fost găsită.');
  res.json(order);
});

// Plată simulată. În producție aici se face redirect către procesatorul de plăți (ex. BT iPay)
// și se confirmă comanda pe baza callback-ului acestuia.
app.post('/api/orders/:id/pay', (req, res) => {
  const order = store.find('orders', (o) => o.id === req.params.id);
  if (!order) return fail(res, 404, 'Comanda nu a fost găsită.');
  if (order.status === 'paid') return res.json(order);
  if (new Date(order.expiresAt) < new Date()) return fail(res, 410, 'Rezervarea a expirat. Reia comanda.');
  const tickets = order.lines.flatMap((line, li) => {
    if (line.type === 'promenada') {
      return Array.from({ length: line.persons }, (_, i) => ({
        code: ticketCode(),
        line: li,
        title: line.title,
        label: line.ticket === 'pick' ? `Persoana ${i + 1} · ${line.dates.length} ${line.dates.length === 1 ? 'zi' : 'zile'}` : `Persoana ${i + 1} · ${line.days} ${line.days === 1 ? 'zi' : 'zile'} Any-Day`,
        dates: line.dates || null,
      }));
    }
    return Array.from({ length: line.qty }, () => ({
      code: ticketCode(),
      line: li,
      title: line.title,
      label: line.tierName + (line.date ? ` · ${line.date}` : ''),
      dates: line.date ? [line.date] : null,
    }));
  });
  const updated = store.update('orders', order.id, { status: 'paid', paidAt: new Date().toISOString(), tickets });
  res.json(updated);
});

app.get('/api/me/orders', requireUser, (req, res) => {
  const list = store
    .filter('orders', (o) => o.status === 'paid' && (o.userId === req.user.id || o.customer.email === req.user.email))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(list);
});

// ------------------------------------------------------------------ errors & static
app.use('/api', (_req, res) => fail(res, 404, 'Endpoint inexistent.'));

const DIST = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST, { maxAge: '1h', index: false }));
  app.get('*', (_req, res) => res.sendFile(path.join(DIST, 'index.html')));
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.status && err.status < 500) return fail(res, err.status, err.message);
  console.error(err);
  fail(res, 500, 'A apărut o eroare. Încearcă din nou.');
});

app.listen(PORT, () => {
  console.log(`🪐 NIBIRU API pornit pe http://localhost:${PORT}`);
});
