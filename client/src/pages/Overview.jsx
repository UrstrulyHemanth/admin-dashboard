import { useState } from 'react';
import { api, useLoad } from '../api';
import { Err, Panel, RequestTable, StatCard } from '../components';
import { CountryChart, PieCard, VisitsChart } from '../charts';

export default function Overview({ range, tick, refresh }) {
  const { data: s, error } = useLoad(() => api.stats(range), [range, tick], refresh);
  const [kind, setKind] = useState('browser');
  const t = s?.totals || {};
  return (<>
    <Err msg={error} />
    <div className="grid4">
      <StatCard icon="👥" label="Total Visitors" value={t.visitors} /><StatCard icon="🌐" label="Unique IPs" value={t.uniqueIps} />
      <StatCard icon="🏳" label="Countries" value={t.countries} /><StatCard icon="📄" label="Page Views" value={t.pageViews} />
    </div>
    {s && <>
      <div className="grid2">
        <Panel title="Visitors over time"><VisitsChart data={s.series} /></Panel>
        <Panel title="Visitors by country"><CountryChart data={s.byCountry} /></Panel>
      </div>
      <div className="grid2">
        <Panel title="Traffic distribution" right={<select value={kind} onChange={e => setKind(e.target.value)}>
          <option value="browser">Browser</option><option value="os">OS</option><option value="page">Page</option></select>}>
          <PieCard data={s.distribution[kind]} /></Panel>
        <Panel title="Recent visitors"><RequestTable rows={s.recent} /></Panel>
      </div></>}
  </>);
}
