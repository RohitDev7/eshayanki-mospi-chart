import { CheckField, SelectField } from './Controls.jsx';

export default function DataSection({ viz, onChange, onX, onToggleY }) {
  const head = viz.rows[0];
  return (
    <details open>
      <summary>Data (X-Axis, Y-Axis)</summary>
      <label>
        X-Axis / Category column
        <select value={viz.x} onChange={(e) => onX(+e.target.value)}>
          {head.map((c, i) => (
            <option key={i} value={i}>{c || 'Column ' + (i + 1)}</option>
          ))}
        </select>
      </label>
      <label>Y-Axis / Value columns</label>
      <div id="ys">
        {head.map((c, i) =>
          i === viz.x ? null : (
            <label key={i} className="ck">
              <input type="checkbox" checked={viz.y.includes(i)} onChange={(e) => onToggleY(i, e.target.checked)} />
              {c || 'Column ' + (i + 1)}
            </label>
          )
        )}
      </div>
      <CheckField
        viz={viz} k="labels" label="Show value on every bar / point" onChange={onChange}
        style={{ margin: '10px 0 4px', paddingTop: 8, borderTop: '1px solid var(--ln)' }}
      />
      <SelectField
        viz={viz} k="sort" label="Sort" onChange={onChange}
        options={[['none', 'Original order'], ['asc', 'Ascending'], ['desc', 'Descending']]}
      />
    </details>
  );
}
