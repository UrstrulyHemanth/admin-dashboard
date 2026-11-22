import { useEffect, useState } from 'react';
import { api } from '../api';
import { Err, Panel } from '../components';

export default function Settings({ settings, bump }) {
  const [f, setF] = useState({ refreshSeconds: 3, defaultBatch: 10 }), [msg, setMsg] = useState(''), [error, setError] = useState('');
  useEffect(() => { if (settings) setF(settings); }, [settings]);
  const set = k => e => setF({ ...f, [k]: Number(e.target.value) });
  async function save(e) {
    e.preventDefault(); setMsg(''); setError('');
    try { await api.saveSettings(f); setMsg('Settings saved'); bump(); } catch (er) { setError(er.message); }
  }
  async function reset() {
    if (!confirm('Replace all data with fresh sample data?')) return;
    try { await api.reset(); setMsg('Sample data regenerated'); bump(); } catch (er) { setError(er.message); }
  }
  return (<Panel title="Preferences">
    <form className="stack" onSubmit={save}>
      <label>Dashboard refresh interval (seconds, 1-60) <input type="number" min="1" max="60" value={f.refreshSeconds} onChange={set('refreshSeconds')} /></label>
      <label>Default simulation batch size (1-100) <input type="number" min="1" max="100" value={f.defaultBatch} onChange={set('defaultBatch')} /></label>
      <div className="row"><button className="btn">Save</button><button type="button" className="btn ghost" onClick={reset}>Reset sample data</button></div>
    </form>
    <Err msg={error} />{msg && <p className="ok">✓ {msg}</p>}
  </Panel>);
}
