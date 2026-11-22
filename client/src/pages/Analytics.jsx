import { useState } from 'react';
import { api, useLoad } from '../api';
import { Err, Panel, RequestTable } from '../components';

export default function Analytics({ range, q, setQ, tick, refresh }) {
  const { data, error } = useLoad(() => api.requests(range, q, 1000), [range, q, tick], refresh);
  const [country, setCountry] = useState('');
  const rows = (data?.rows || []).filter(r => !country || r.country === country);
  const countries = [...new Set((data?.rows || []).map(r => r.country))].sort();
  return (<>
    <Err msg={error} />
    <Panel title={`Requests (${rows.length}${data ? ` of ${data.total}` : ''})`} right={<div className="row">
      <input placeholder="Filter…" value={q} onChange={e => setQ(e.target.value)} />
      <select value={country} onChange={e => setCountry(e.target.value)}><option value="">All countries</option>{countries.map(c => <option key={c}>{c}</option>)}</select></div>}>
      <RequestTable rows={rows.slice(0, 100)} />
      {rows.length > 100 && <p className="muted">Showing first 100 rows. Use the filters to narrow results.</p>}
    </Panel>
  </>);
}
