import { useEffect, useState } from 'react';
import { api, useLoad } from '../api';
import { Err, Panel, RequestTable } from '../components';

export default function Simulator({ tick, bump, settings }) {
  const [count, setCount] = useState(10), [auto, setAuto] = useState(false), [error, setError] = useState('');
  const { data } = useLoad(() => api.requests('today', '', 15), [tick], 2);
  useEffect(() => { if (settings) setCount(settings.defaultBatch); }, [settings?.defaultBatch]);
  async function run(n = count) {
    try { setError(''); await api.simulate(Number(n)); bump(); } catch (e) { setError(e.message); setAuto(false); }
  }
  useEffect(() => { if (!auto) return; const t = setInterval(() => run(1 + Math.floor(Math.random() * 3)), 2000); return () => clearInterval(t); }, [auto]);
  return (<>
    <Panel title="Generate simulated traffic">
      <p className="muted">Creates fake sample requests inside this app's database. No real traffic is sent and no IPs are spoofed.</p>
      <div className="row">
        <label>Requests <input type="number" min="1" max="500" value={count} onChange={e => setCount(e.target.value)} style={{ width: 90 }} /></label>
        <button className="btn" onClick={() => run()}>⚡ Simulate Traffic</button>
        <label className="chk"><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} /> Live stream (every 2s)</label></div>
      <Err msg={error} />
    </Panel>
    <Panel title={<>Live incoming requests {auto && <span className="live">● LIVE</span>}</>}><RequestTable rows={data?.rows} /></Panel>
  </>);
}
