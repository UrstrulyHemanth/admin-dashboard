export const Err = ({ msg }) => msg ? <div className="alert">⚠ {msg}</div> : null;
export const StatCard = ({ label, value, icon }) => (
  <div className="card stat"><span className="icon">{icon}</span><div><div className="muted">{label}</div><b>{value ?? '…'}</b></div></div>);
export const RangeFilter = ({ value, onChange }) => (
  <div className="seg">{[['today', 'Today'], ['7d', 'Last 7 Days'], ['30d', 'Last 30 Days']].map(([k, l]) =>
    <button key={k} className={value === k ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>)}</div>);
export const Panel = ({ title, right, children }) => (
  <section className="card"><div className="row between"><h3>{title}</h3>{right}</div>{children}</section>);
export function RequestTable({ rows }) {
  if (!rows?.length) return <p className="muted">No requests found.</p>;
  return (<div className="tw"><table><thead><tr><th>Time</th><th>IP Address</th><th>Country</th><th>Browser</th><th>OS</th><th>Page</th></tr></thead>
    <tbody>{rows.map(r => <tr key={r.id}><td>{new Date(r.timestamp).toLocaleString()}</td><td><code>{r.ip}</code></td>
      <td>{r.flag} {r.country}</td><td>{r.browser}</td><td>{r.os}</td><td><code>{r.page}</code></td></tr>)}</tbody></table></div>);
}
