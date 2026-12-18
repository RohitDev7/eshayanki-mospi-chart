import { useMemo, useState } from 'react';
import { resolveControls } from '../../utils/controls.js';
import ChartCanvas from './ChartCanvas.jsx';

/* A chart with its viewer controls (dropdowns / tabs) above it.
   Use it everywhere a chart is shown to people: preview, dashboard, fullscreen and the embed page. */
export default function InteractiveChart({ viz, redrawKey, onReady }) {
  const [sel, setSel] = useState({});
  const { groups, shown } = useMemo(() => resolveControls(viz, sel), [viz, sel]);
  const pick = (key, value) => setSel({ ...sel, [key]: value });

  return (
    <>
      {groups.length > 0 && (
        <div className="ctrls">
          {groups.map((g) => (
            <div className="cg" key={g.key}>
              {/* <span>{g.label}:</span> */}
              {g.style === 'search' ? (
                <input type="search" placeholder="Search…" value={g.current} onChange={(e) => pick(g.key, e.target.value)} />
              ) : g.style === 'dropdown' ? (
                <select value={g.current} onChange={(e) => pick(g.key, e.target.value)}>
                  {g.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <div className="seg">
                  {g.options.map((o) => (
                    <button key={o.value} className={o.value === g.current ? 'on' : ''} onClick={() => pick(g.key, o.value)}>{o.label}</button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <ChartCanvas viz={shown} redrawKey={redrawKey} onReady={onReady} />
    </>
  );
}
