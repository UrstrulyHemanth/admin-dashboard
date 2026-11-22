import { useState } from 'react';
import { api } from '../api';
import { Err, Panel, RequestTable } from '../components';

const SAMPLES = ['49.36.1.20', '34.120.3.9', '51.15.2.7', '133.18.4.30', '8.8.8.8'];
export default function IPLookup() {
  const [ip, setIp] = useState(''), [res, setRes] = useState(null), [error, setError] = useState('');
  async function go(v = ip) {
    setError(''); setRes(null);
    try { setRes(await api.lookup(v.trim())); } catch (e) { setError(e.message); }
  }
  return (<>
    <Panel title="Look up an IP address">
      <form className="row" onSubmit={e => { e.preventDefault(); go(); }}>
        <input value={ip} onChange={e => setIp(e.target.value)} placeholder="e.g. 49.36.1.20" maxLength={15} />
        <button className="btn">Lookup</button></form>
      <p className="muted">Try: {SAMPLES.map(s => <a key={s} href="#" onClick={e => { e.preventDefault(); setIp(s); go(s); }}>{s} </a>)}</p>
      <Err msg={error} />
      {res && <div className="result"><div className="flag">{res.flag}</div><div><h3>{res.country}</h3>
        <p className="muted"><code>{res.ip}</code> · code {res.code} · {res.found ? 'sample GeoIP match' : 'not in sample database'} · {res.visits} recorded visits</p></div></div>}
    </Panel>
    {res?.recent.length > 0 && <Panel title="Recent requests from this IP"><RequestTable rows={res.recent} /></Panel>}
  </>);
}
