import { TYPES, fits, numCols } from '../../../engine/index.js';
import { filterCandidates } from '../../../utils/controls.js';

/* chart types a viewer can be allowed to switch between */
const TYPE_IDS = ['column', 'bar', 'line', 'area', 'pie', 'donut', 'rankedBar', 'radial', 'funnel', 'treemap'];
const STYLES = [['dropdown', 'Dropdown'], ['tabs', 'Tabs']];

/* One control: on/off checkbox, and when on: its label text and style (dropdown / tabs). */
function ControlRow({ viz, onChange, k, name, defLabel, defStyle, on, onToggle, disabled, hint, noStyle, children }) {
  const cfg = (viz.ctrl || {})[k] || {};
  const set = (patch) => onChange('ctrl', { ...(viz.ctrl || {}), [k]: { ...cfg, ...patch } });
  return (
    <div className="ctrl-row">
      <label className="ck" style={disabled ? { opacity: 0.5 } : undefined}>
        <input type="checkbox" disabled={disabled} checked={on} onChange={(e) => onToggle(e.target.checked)} />
        {name}{hint}
      </label>
      {on && (
        <div className="ctrl-edit">
          <label>
            Label
            <input type="text" value={cfg.label ?? defLabel} onChange={(e) => set({ label: e.target.value })} />
          </label>
          {!noStyle && (
            <label>
              Show as
              <select value={cfg.style || defStyle} onChange={(e) => set({ style: e.target.value })}>
                {STYLES.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
              </select>
            </label>
          )}
        </div>
      )}
      {on && children}
    </div>
  );
}

/* Choose which options the viewer gets above the chart (also inside the embedded iframe). */
export default function ControlsSection({ viz, onChange }) {
  const numeric = numCols(viz.rows);
  const candidates = filterCandidates(viz, numeric);
  const filters = viz.filters || [];
  const toggleFilter = (name, on) => onChange('filters', on ? [...filters, name] : filters.filter((f) => f !== name));
  const typeChoices = viz.typeChoices || [];
  const typeOptions = TYPE_IDS.map((id) => TYPES.find((t) => t[0] === id)).filter((t) => t && fits(t[0], viz.rows));
  const toggleType = ([id, name], on) =>
    onChange('typeChoices', on ? [...typeChoices, { id, name }] : typeChoices.filter((t) => t.id !== id));
  const tabCols = numeric.filter((i) => i !== viz.x && !filters.includes(String(viz.rows[0][i])));

  return (
    <details open>
      <summary>Controls &amp; filters (for viewers)</summary>
      <p className="muted" style={{ fontSize: 12, margin: '0 0 8px' }}>
        These options appear above the chart, also inside the embedded iframe.
      </p>
      {candidates.map((name) => (
        <ControlRow
          key={name} viz={viz} onChange={onChange} k={'f:' + name} name={'Filter by ' + name}
          defLabel={name} defStyle="dropdown" on={filters.includes(name)} onToggle={(on) => toggleFilter(name, on)}
        />
      ))}
      <ControlRow
        viz={viz} onChange={onChange} k="metric" name="Choose value column"
        hint={tabCols.length > 1 ? '' : ' (needs 2+ value columns)'} disabled={tabCols.length < 2}
        defLabel="Show" defStyle="tabs" on={!!viz.switcher} onToggle={(on) => onChange('switcher', on)}
      />
      <ControlRow
        viz={viz} onChange={onChange} k="type" name="Let viewers change chart style"
        defLabel="Chart style" defStyle="tabs" on={typeChoices.length > 0}
        onToggle={(on) => onChange('typeChoices', on ? typeOptions.filter((t) => t[0] === viz.type || ['column', 'line', 'pie'].includes(t[0])).map(([id, name]) => ({ id, name })) : [])}
      >
        <div className="type-pick">
          {typeOptions.map((t) => (
            <label key={t[0]} className="ck">
              <input type="checkbox" checked={typeChoices.some((c) => c.id === t[0])} onChange={(e) => toggleType(t, e.target.checked)} />
              {t[1]}
            </label>
          ))}
        </div>
      </ControlRow>
      <ControlRow
        viz={viz} onChange={onChange} k="search" name="Search box (find by name)" noStyle
        defLabel="Find" on={!!viz.search} onToggle={(on) => onChange('search', on)}
      />
    </details>
  );
}
