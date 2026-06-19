const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Admin password (set via env var ADMIN_PASSWORD, default shown below) ──────
// CHANGE THIS before deploying! Set env var ADMIN_PASSWORD=yourSecretPassword
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'nomad2026';
const ADMIN_TOKEN = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest('hex');

// ── Database setup ─────────────────────────────────────────────────────────────
const db = new Database(process.env.DB_PATH || './feedback.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS feedback (
    id TEXT PRIMARY KEY,
    rating INTEGER NOT NULL,
    strength TEXT,
    growth TEXT,
    submitted_at TEXT NOT NULL
  )
`);

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Auth middleware for admin routes ──────────────────────────────────────────
function requireAdmin(req, res, next) {
  const token = req.headers['x-admin-token'] || req.query.token;
  if (!token || token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorised. Wrong password, nomad.' });
  }
  next();
}

// ── PUBLIC: Submit feedback ────────────────────────────────────────────────────
app.post('/api/feedback', (req, res) => {
  const { rating, strength, growth } = req.body;

  if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be 1–5' });
  }

  const id = uuidv4();
  const submitted_at = new Date().toISOString();

  db.prepare(
    'INSERT INTO feedback (id, rating, strength, growth, submitted_at) VALUES (?, ?, ?, ?, ?)'
  ).run(id, rating, strength || '', growth || '', submitted_at);

  res.json({ ok: true, message: 'Feedback received, captain! ✈️' });
});

// ── ADMIN: Get auth token (login) ─────────────────────────────────────────────
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: 'Password required' });

  const hash = crypto.createHash('sha256').update(password).digest('hex');
  if (hash !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Wrong password! Try again, Sherlock.' });
  }
  res.json({ token: ADMIN_TOKEN });
});

// ── ADMIN: Get all feedback ───────────────────────────────────────────────────
app.get('/api/admin/feedback', requireAdmin, (req, res) => {
  const rows = db.prepare(
    'SELECT * FROM feedback ORDER BY submitted_at DESC'
  ).all();

  const stats = db.prepare(
    'SELECT COUNT(*) as total, ROUND(AVG(rating),2) as avg_rating FROM feedback'
  ).get();

  const dist = db.prepare(
    'SELECT rating, COUNT(*) as count FROM feedback GROUP BY rating ORDER BY rating DESC'
  ).all();

  res.json({ stats, distribution: dist, feedback: rows });
});

// ── ADMIN: Delete a single entry ──────────────────────────────────────────────
app.delete('/api/admin/feedback/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM feedback WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── ADMIN: Export as CSV ──────────────────────────────────────────────────────
app.get('/api/admin/export', requireAdmin, (req, res) => {
  const rows = db.prepare('SELECT * FROM feedback ORDER BY submitted_at DESC').all();
  const csv = [
    'id,rating,strength,growth,submitted_at',
    ...rows.map(r =>
      [r.id, r.rating, `"${(r.strength||'').replace(/"/g,'""')}"`,
       `"${(r.growth||'').replace(/"/g,'""')}"`, r.submitted_at].join(',')
    )
  ].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="nomad-feedback.csv"');
  res.send(csv);
});

// ── Catch-all: serve SPA ──────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🏹 Nomad Feedback app running on http://localhost:${PORT}`);
  console.log(`🔑 Admin dashboard: http://localhost:${PORT}/admin`);
  console.log(`🔐 Default password: ${process.env.ADMIN_PASSWORD ? '(set via env)' : 'nomad2026  ← CHANGE THIS!'}`);
});
