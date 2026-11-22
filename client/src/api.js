import { useEffect, useState } from 'react';
async function call(url, opt = {}) {
  const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opt, body: opt.body && JSON.stringify(opt.body) });
  if (!r.ok) { let m = `Request failed (${r.status})`; try { m = (await r.json()).error || m; } catch {} throw new Error(m); }
  return opt.raw ? r : r.json();
}
export const api = {
  stats: range => call(`/api/stats?range=${range}`),
  requests: (range, q = '', limit = 500) => call(`/api/requests?range=${range}&q=${encodeURIComponent(q)}&limit=${limit}`),
  simulate: count => call('/api/simulate', { method: 'POST', body: { count } }),
  lookup: ip => call(`/api/lookup/${encodeURIComponent(ip)}`),
  settings: () => call('/api/settings'),
  saveSettings: s => call('/api/settings', { method: 'PUT', body: s }),
  reset: () => call('/api/reset', { method: 'POST' })
};
// Loads data and re-runs when deps change; polls every `seconds` if given.
export function useLoad(fn, deps, seconds) {
  const [s, set] = useState({ data: null, error: null });
  useEffect(() => {
    let live = true;
    const run = () => fn().then(data => live && set({ data, error: null })).catch(e => live && set(p => ({ ...p, error: e.message })));
    run();
    const t = seconds && setInterval(run, seconds * 1000);
    return () => { live = false; clearInterval(t); };
  }, deps); // eslint-disable-line
  return s;
}
