import { useCallback, useEffect, useState } from 'react';
import { api, useLoad } from './api';
import { RangeFilter } from './components';
import Overview from './pages/Overview';
import Analytics from './pages/Analytics';
import IPLookup from './pages/IPLookup';
import Simulator from './pages/Simulator';
import CssGenerator from './pages/CssGenerator';
import { applyCss } from './themeCss';
import Settings from './pages/Settings';

const NAV = [['overview', 'Overview', '▦', Overview], ['analytics', 'User Analytics', '📈', Analytics], ['lookup', 'IP Lookup', '🔎', IPLookup],
  ['simulator', 'Traffic Simulator', '⚡', Simulator], ['css', 'CSS Generator', '🎨', CssGenerator], ['settings', 'Settings', '⚙', Settings]];

export default function App() {
  const [page, setPage] = useState('overview'), [range, setRange] = useState('7d'), [q, setQ] = useState(''), [tick, setTick] = useState(0), [open, setOpen] = useState(false);
  useEffect(() => { const c = localStorage.getItem('themeCss'); if (c) applyCss(c); }, []);
  const bump = useCallback(() => setTick(t => t + 1), []);
  const { data: settings } = useLoad(api.settings, [tick]);
  const Page = NAV.find(n => n[0] === page)[3];
  const props = { range, q, setQ, tick, bump, settings, refresh: settings?.refreshSeconds || 3 };
  return (
    <div className="app">
      <aside className={open ? 'open' : ''}><div className="brand">◈ AdminPanel</div>
        {NAV.map(([k, label, icon]) => <button key={k} className={page === k ? 'on' : ''} onClick={() => { setPage(k); setOpen(false); }}>{icon} {label}</button>)}</aside>
      <div className="main">
        <header><button className="burger" onClick={() => setOpen(!open)}>☰</button>
          <input placeholder="Search IP, country, browser, page…" value={q} onChange={e => { setQ(e.target.value); setPage('analytics'); }} />
          <RangeFilter value={range} onChange={setRange} /><span className="avatar">AD</span></header>
        <main><h2>{NAV.find(n => n[0] === page)[1]}</h2><Page {...props} /></main>
      </div>
    </div>);
}
