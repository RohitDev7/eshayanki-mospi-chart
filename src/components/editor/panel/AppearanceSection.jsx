import { PALETTES } from '../../../engine/index.js';
import { CheckField, SelectField } from './Controls.jsx';

export default function AppearanceSection({ viz, onChange }) {
  return (
    <details>
      <summary>Appearance</summary>
      <SelectField viz={viz} k="palette" label="Colour palette" onChange={onChange} options={Object.keys(PALETTES).map((k) => [k, k])} />
      <label>
        Height (px)
        <input type="number" min="280" max="900" step="20" value={viz.height ?? ''} onChange={(e) => onChange('height', e.target.value)} />
      </label>
      <CheckField viz={viz} k="legend" label="Legend" onChange={onChange} />
      <CheckField viz={viz} k="grid" label="Grid lines" onChange={onChange} />
      <CheckField viz={viz} k="dark" label="Dark background" onChange={onChange} />
    </details>
  );
}
