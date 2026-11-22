import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { makeRequest, lookupIP, isIPv4 } from './data.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const DB = path.join(dir, 'db.json');
const DAY = 864e5;
let db = { requests: [], settings: { refreshSeconds: 3, defaultBatch: 10 } };
try { db = { ...db, ...JSON.parse(fs.readFileSync(DB, 'utf8')) }; } catch { /* first run */ }
let timer;
const save = () => { clearTimeout(timer); timer = setTimeout(() => fs.writeFile(DB, JSON.stringify(db), () => {}), 300); };
function seed() {
  const now = Date.now();
  db.requests = Array.from({ length: 600 }, () => makeRequest(new Date(now - Math.random() ** 1.5 * 30 * DAY)))
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  save();
}
if (!db.requests.length) seed();

const bad = (m, status = 400) => { const e = new Error(m); e.status = status; throw e; };
const getRange = r => { r = r || '7d'; if (!['today', '7d', '30d'].includes(r)) bad('range must be today, 7d or 30d'); return r; };
function inRange(r) {
  const d = new Date();
  const since = r === 'today' ? d.setHours(0, 0, 0, 0) : Date.now() - (r === '30d' ? 30 : 7) * DAY;
  return db.requests.filter(x => Date.parse(x.timestamp) >= since);
}
const count = (rows, fn) => { const m = new Map(); rows.forEach(r => m.set(fn(r), (m.get(fn(r)) || 0) + 1));
  return [...m].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value); };
function series(rows, r) {
  const m = new Map(); const hh = d => String(new Date(d).getHours()).padStart(2, '0') + ':00';
  if (r === 'today') for (let h = 0; h < 24; h++) m.set(String(h).padStart(2, '0') + ':00', { views: 0, ips: new Set() });
  else for (let i = (r === '30d' ? 29 : 6); i >= 0; i--) m.set(new Date(Date.now() - i * DAY).toISOString().slice(0, 10), { views: 0, ips: new Set() });
  rows.forEach(x => { const b = m.get(r === 'today' ? hh(x.timestamp) : x.timestamp.slice(0, 10)); if (b) { b.views++; b.ips.add(x.ip); } });
  return [...m].map(([label, b]) => ({ label, views: b.views, ips: b.ips.size }));
}

const app = express();
app.use(express.json({ limit: '100kb' }));

app.get('/api/requests', (req, res) => {
  const r = getRange(req.query.range);
  const q = String(req.query.q || '').toLowerCase().slice(0, 100);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 500, 1), 2000);
  const rows = inRange(r).filter(x => !q || [x.ip, x.country, x.browser, x.os, x.page].some(v => v.toLowerCase().includes(q))).reverse();
  res.json({ total: rows.length, rows: rows.slice(0, limit) });
});
app.get('/api/stats', (req, res) => {
  const r = getRange(req.query.range);
  const rows = inRange(r);
  res.json({
    totals: { visitors: new Set(rows.map(x => `${x.ip}|${x.browser}|${x.os}`)).size, uniqueIps: new Set(rows.map(x => x.ip)).size,
      countries: new Set(rows.map(x => x.countryCode)).size, pageViews: rows.length },
    series: series(rows, r),
    byCountry: count(rows, x => x.country).slice(0, 8),
    distribution: { browser: count(rows, x => x.browser), os: count(rows, x => x.os), page: count(rows, x => x.page) },
    recent: rows.slice(-8).reverse()
  });
});
app.post('/api/simulate', (req, res) => {
  const n = Number(req.body?.count ?? 10);
  if (!Number.isInteger(n) || n < 1 || n > 500) bad('count must be a whole number from 1 to 500');
  const now = Date.now();
  const created = Array.from({ length: n }, (_, i) => makeRequest(new Date(now - (n - i) * 150)));
  db.requests.push(...created); save();
  res.status(201).json({ created: created.length });
});
app.get('/api/lookup/:ip', (req, res) => {
  const ip = req.params.ip.trim();
  if (!isIPv4(ip)) bad('Enter a valid IPv4 address, e.g. 49.36.1.20');
  const hits = db.requests.filter(x => x.ip === ip);
  res.json({ ip, ...lookupIP(ip), visits: hits.length, recent: hits.slice(-5).reverse() });
});
app.get('/api/settings', (_q, res) => res.json(db.settings));
app.put('/api/settings', (req, res) => {
  const { refreshSeconds: a, defaultBatch: b } = req.body || {};
  if (!Number.isInteger(a) || a < 1 || a > 60) bad('refreshSeconds must be 1-60');
  if (!Number.isInteger(b) || b < 1 || b > 100) bad('defaultBatch must be 1-100');
  db.settings = { refreshSeconds: a, defaultBatch: b }; save(); res.json(db.settings);
});
app.post('/api/reset', (_q, res) => { seed(); res.json({ ok: true }); });

// Production: serve the built React app
const dist = path.join(dir, '../client/dist');
if (fs.existsSync(dist)) { app.use(express.static(dist)); app.get(/^\/(?!api).*/, (_q, res) => res.sendFile(path.join(dist, 'index.html'))); }
app.use('/api', (_q, _r, next) => next(Object.assign(new Error('Not found'), { status: 404 })));
app.use((err, _q, res, _n) => res.status(err.status || 500).json({ error: err.status ? err.message : 'Internal server error' }));
app.listen(4000, () => console.log('API running on http://localhost:4000'));
