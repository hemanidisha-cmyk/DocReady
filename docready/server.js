// Backend: serves the web page and a small JSON API
const express = require('express');
const path = require('path');
const { DatabaseSync } = require('node:sqlite'); // database built into Node 24

const app = express();
const PORT = process.env.PORT || 3000;
const db = new DatabaseSync(process.env.DB_FILE || path.join(__dirname, 'docready.db'));

db.exec(`CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service TEXT NOT NULL,
  office TEXT NOT NULL,
  documents TEXT NOT NULL,
  minutes INTEGER NOT NULL,
  done INTEGER NOT NULL,
  tip TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`);

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const clean = (value, max) => String(value || '').trim().slice(0, max);

// Read reports, optionally filtered by a search word
app.get('/api/visits', (req, res) => {
  const q = `%${clean(req.query.q, 60)}%`;
  const rows = db.prepare(
    'SELECT * FROM visits WHERE service LIKE ? OR office LIKE ? ORDER BY id DESC LIMIT 100'
  ).all(q, q);
  res.json(rows);
});

// Simple spam guard: 5 reports per minute from one address
const hits = new Map();
setInterval(() => hits.clear(), 60000).unref();

// Save a new report
app.post('/api/visits', (req, res) => {
  const count = (hits.get(req.ip) || 0) + 1;
  hits.set(req.ip, count);
  if (count > 5) return res.status(429).json({ error: 'Too many reports. Wait a minute.' });

  const b = req.body || {};
  const service = clean(b.service, 80);
  const office = clean(b.office, 100);
  const documents = clean(b.documents, 400);
  const minutes = Number(b.minutes);
  if (!service || !office || !documents || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
    return res.status(400).json({ error: 'Fill in every field. Minutes must be 1 to 1440.' });
  }
  db.prepare('INSERT INTO visits (service, office, documents, minutes, done, tip) VALUES (?,?,?,?,?,?)')
    .run(service, office, documents, minutes, b.done ? 1 : 0, clean(b.tip, 250));
  res.status(201).json({ ok: true });
});

app.listen(PORT, '0.0.0.0', () => console.log(`DocReady running on port ${PORT}`));
