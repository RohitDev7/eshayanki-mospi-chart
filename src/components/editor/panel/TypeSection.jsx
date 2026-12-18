import { CATS, TYPES, is3d } from '../../../engine/index.js';

export default function TypeSection({ viz, onType }) {
  const i = Math.max(0, CATS.findIndex((c) => c[1].includes(viz.type)));
  const cat = CATS[i];
  return (
    <details open>
      <summary>Visualization type</summary>
      <label>
        Chart (parent)
        <select value={i} onChange={(e) => onType(CATS[+e.target.value][1][0])}>
          {CATS.map((c, k) => (
            <option key={c[0]} value={k}>{c[0]} ({c[1].length})</option>
          ))}
        </select>
      </label>
      {cat[1].length > 1 && (
        <label>
          Chart type (child)
          <select value={viz.type} onChange={(e) => onType(e.target.value)}>
            {cat[1].map((t) => (
              <option key={t} value={t}>{TYPES.find((x) => x[0] === t)[1]}</option>
            ))}
          </select>
        </label>
      )}
      <p className="hint">
        {cat[0]}: {cat[1].length} chart type{cat[1].length > 1 ? 's' : ''} | {TYPES.length} charts in total
      </p>
    </details>
  );
}

export const show3d = (type) => is3d(type);
