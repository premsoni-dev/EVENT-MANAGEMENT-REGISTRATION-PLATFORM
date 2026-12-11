// EventFlow API — Node.js + Express + JWT with an in-memory store seeded from seed.json.
// Mirrors the business rules enforced in the frontend (src/App.jsx).
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'eventflow-dev-secret';

const db = JSON.parse(JSON.stringify(require('./seed.json')));

const publicOrg = ({ password, ...rest }) => rest;

function slugify(title, ignoreId = null) {
  const base =
    String(title).toLowerCase().trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'untitled-event';
  let slug = base;
  let count = 2;
  while (db.events.some((e) => e.slug === slug && e.id !== ignoreId)) {
    slug = `${base}-${count++}`;
  }
  return slug;
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.org = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

function ownEvent(req, res) {
  const event = db.events.find((e) => e.id === req.params.id);
  if (!event) { res.status(404).json({ error: 'Event not found' }); return null; }
  if (event.orgId !== req.org.id) { res.status(403).json({ error: 'Forbidden' }); return null; }
  return event;
}

// ---------- Auth ----------
app.post('/api/orgs/register', (req, res) => {
  const { name, email, password, description } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required' });
  if (db.orgs.some((o) => o.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(400).json({ error: 'Email already registered' });
  }
  const logo = String(name).trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'OR';
  const org = { id: `org-${Date.now()}`, name, email: String(email).toLowerCase(), password, logo, description: description || '' };
  db.orgs.push(org);
  const token = jwt.sign({ id: org.id, email: org.email }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, org: publicOrg(org) });
});

app.post('/api/orgs/login', (req, res) => {
  const { email, password } = req.body || {};
  const org = db.orgs.find((o) => o.email.toLowerCase() === String(email).toLowerCase() && o.password === password);
  if (!org) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: org.id, email: org.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, org: publicOrg(org) });
});

// ---------- Public ----------
app.get('/api/public/events', (req, res) => {
  const q = String(req.query.q || '').toLowerCase();
  const category = req.query.category;
  res.json(
    db.events.filter((e) =>
      e.isPublished &&
      (!category || category === 'All' || e.category === category) &&
      (!q || [e.title, e.venue, e.description].some((f) => f.toLowerCase().includes(q)))
    )
  );
});

app.get('/api/public/events/:slug', (req, res) => {
  const event = db.events.find((e) => e.slug === req.params.slug && e.isPublished);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  const confirmed = db.registrations.filter((r) => r.eventId === event.id && r.status === 'confirmed').length;
  res.json({ ...event, seatsLeft: Math.max(0, event.capacity - confirmed) });
});

app.post('/api/public/events/:slug/register', (req, res) => {
  const event = db.events.find((e) => e.slug === req.params.slug);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  if (!event.isPublished) return res.status(400).json({ error: 'Event not published' });
  if (event.endAt && new Date(event.endAt) < new Date()) return res.status(400).json({ error: 'Event has ended' });

  const { name, email, phone, answers } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });
  const normalizedEmail = String(email).trim().toLowerCase();

  const dup = db.registrations.some(
    (r) => r.eventId === event.id && r.email.toLowerCase() === normalizedEmail && r.status !== 'cancelled'
  );
  if (dup) return res.status(400).json({ error: 'Already registered' });

  const confirmedCount = db.registrations.filter((r) => r.eventId === event.id && r.status === 'confirmed').length;
  const reg = {
    id: `reg-${Date.now()}`,
    eventId: event.id,
    name: String(name).trim(),
    email: normalizedEmail,
    phone: phone || '',
    answers: answers || {},
    status: confirmedCount >= event.capacity ? 'waitlist' : 'confirmed',
    createdAt: new Date().toISOString()
  };
  db.registrations.push(reg);
  res.status(201).json(reg);
});

// ---------- Organization (protected) ----------
app.get('/api/events/mine', auth, (req, res) => {
  res.json(db.events.filter((e) => e.orgId === req.org.id));
});

app.post('/api/events', auth, (req, res) => {
  const { id, orgId, slug, ...body } = req.body || {};
  if (!body.title || !body.venue) return res.status(400).json({ error: 'Title and venue are required' });
  const event = {
    ...body,
    id: `evt-${Date.now()}`,
    orgId: req.org.id,
    slug: slugify(body.title),
    isPublished: body.isPublished ?? true
  };
  db.events.push(event);
  res.status(201).json(event);
});

app.put('/api/events/:id', auth, (req, res) => {
  const event = ownEvent(req, res);
  if (!event) return;
  const { id, orgId, slug, ...body } = req.body || {};
  Object.assign(event, body, { slug: slugify(body.title || event.title, event.id) });
  res.json(event);
});

app.post('/api/events/:id/publish', auth, (req, res) => {
  const event = ownEvent(req, res);
  if (!event) return;
  event.isPublished = true;
  res.json(event);
});

app.post('/api/events/:id/unpublish', auth, (req, res) => {
  const event = ownEvent(req, res);
  if (!event) return;
  event.isPublished = false;
  res.json(event);
});

app.delete('/api/events/:id', auth, (req, res) => {
  const event = ownEvent(req, res);
  if (!event) return;
  db.events = db.events.filter((e) => e.id !== event.id);
  db.registrations = db.registrations.filter((r) => r.eventId !== event.id);
  res.status(204).end();
});

app.get('/api/events/:id/registrations', auth, (req, res) => {
  const event = ownEvent(req, res);
  if (!event) return;
  res.json(db.registrations.filter((r) => r.eventId === event.id));
});

app.get('/api/events/:id/stats', auth, (req, res) => {
  const event = ownEvent(req, res);
  if (!event) return;
  const regs = db.registrations.filter((r) => r.eventId === event.id);
  const confirmed = regs.filter((r) => r.status === 'confirmed').length;
  res.json({
    total: regs.length,
    confirmed,
    waitlist: regs.filter((r) => r.status === 'waitlist').length,
    cancelled: regs.filter((r) => r.status === 'cancelled').length,
    capacityLeft: Math.max(0, event.capacity - confirmed),
    revenue: confirmed * Number(event.price || 0)
  });
});

app.post('/api/registrations/:id/cancel', auth, (req, res) => {
  const reg = db.registrations.find((r) => r.id === req.params.id);
  if (!reg) return res.status(404).json({ error: 'Not found' });
  const event = db.events.find((e) => e.id === reg.eventId && e.orgId === req.org.id);
  if (!event) return res.status(403).json({ error: 'Forbidden' });

  const wasConfirmed = reg.status === 'confirmed';
  reg.status = 'cancelled';

  // Freed seat -> promote earliest waitlisted attendee
  let promoted = null;
  if (wasConfirmed) {
    promoted = db.registrations
      .filter((r) => r.eventId === event.id && r.status === 'waitlist')
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))[0] || null;
    if (promoted) promoted.status = 'confirmed';
  }
  res.json({ cancelled: reg, promoted });
});

app.listen(PORT, () => console.log(`EventFlow API running on http://localhost:${PORT}`));
