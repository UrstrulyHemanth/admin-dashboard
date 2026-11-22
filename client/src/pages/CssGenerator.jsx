import { useState } from 'react';
import { Err, Panel, StatCard } from '../components';
import { DEFAULTS, FONTS, SHADOWS, applyCss, generateCss, validate, vars } from '../themeCss';

const COLORS = [['pri', 'Primary'], ['side', 'Sidebar'], ['bg', 'Page background'], ['card', 'Card background'], ['ink', 'Text']];

export default function CssGenerator() {
  const [t, setT] = useState(DEFAULTS), [file, setFile] = useState('custom-theme.css'), [msg, setMsg] = useState('');
  const error = validate(t), css = generateCss(t);
  const set = (k, num) => e => { setMsg(''); setT({ ...t, [k]: num ? Number(e.target.value) : e.target.value }); };

  function apply() { applyCss(css); localStorage.setItem('themeCss', css); setMsg('Applied to the dashboard'); }
  function reset() { setT(DEFAULTS); applyCss(''); localStorage.removeItem('themeCss'); setMsg('Reset to defaults'); }
  async function copy() { try { await navigator.clipboard.writeText(css); setMsg('CSS copied'); } catch { setMsg('Copy failed, select the code manually'); } }
  function download() {
    const name = (file.trim().replace(/[^\w.-]/g, '_') || 'custom-theme').replace(/(\.css)?$/i, '.css');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([css], { type: 'text/css' })), download: name });
    a.click(); URL.revokeObjectURL(a.href);
  }
  return (<div className="grid2">
    <Panel title="Customize appearance">
      <div className="ctl">
        {COLORS.map(([k, l]) => <label key={k}>{l}<input type="color" value={t[k]} onChange={set(k)} /></label>)}
        <label>Border radius ({t.radius}px)<input type="range" min="0" max="32" value={t.radius} onChange={set('radius', true)} /></label>
        <label>Font size ({t.fs}px)<input type="range" min="12" max="20" value={t.fs} onChange={set('fs', true)} /></label>
        <label>Font<select value={t.font} onChange={set('font')}>{Object.keys(FONTS).map(f => <option key={f}>{f}</option>)}</select></label>
        <label>Card shadow<select value={t.shadow} onChange={set('shadow')}>{Object.keys(SHADOWS).map(s => <option key={s}>{s}</option>)}</select></label>
      </div>
      <label className="stack">Filename<input value={file} onChange={e => setFile(e.target.value)} /></label>
      <Err msg={error} />{msg && <p className="ok">✓ {msg}</p>}
      <div className="row">
        <button className="btn" disabled={!!error} onClick={download}>⬇ Download CSS</button>
        <button className="btn ghost" disabled={!!error} onClick={apply}>Apply to dashboard</button>
        <button className="btn ghost" disabled={!!error} onClick={copy}>Copy</button>
        <button className="btn ghost" onClick={reset}>Reset</button></div>
    </Panel>
    <div>
      <Panel title="Live preview">
        <div className="demo" style={{ ...vars(t), background: 'var(--bg)', color: 'var(--ink)', fontFamily: 'var(--font)', fontSize: 'var(--fs)' }}>
          <div style={{ background: 'var(--side)', color: '#fff', padding: '8px 12px', borderRadius: 'var(--radius)', marginBottom: 12 }}>◈ Sidebar</div>
          <StatCard icon="👥" label="Total Visitors" value="1,284" />
          <div className="card" style={{ marginTop: 12 }}><h3>Sample card</h3><p>Body text in your chosen font and size.</p><button className="btn">Primary button</button></div>
        </div>
      </Panel>
      <Panel title="Generated CSS"><pre className="preview">{css}</pre></Panel>
    </div>
  </div>);
}
