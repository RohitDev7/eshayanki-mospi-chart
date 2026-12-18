import { PALETTES } from '../../../engine/index.js';
import { RangeField, SelectField } from './Controls.jsx';
import MapColourSection, { MAP_TYPES } from './MapColourSection.jsx';

const POP = 'Poppins,Segoe UI,sans-serif';
export const DEFAULT_FONT = POP;
const FONTS = [
  [POP, 'Poppins'], ['', 'System default'], ['Segoe UI,sans-serif', 'Segoe UI'], ['Arial,sans-serif', 'Arial'],
  ['Georgia,serif', 'Georgia'], ['Times New Roman,serif', 'Times New Roman'], ['Courier New,monospace', 'Courier New'],
  ['Nirmala UI,Mangal,sans-serif', 'Nirmala UI (हिन्दी)'],
];

export default function ColourFontSection({ viz, onChange, onColor, onReset, onResetMap }) {
  const colors = viz.colors || PALETTES[viz.palette];
  return (
    <details open>
      <summary>Colour &amp; Font</summary>
      {MAP_TYPES.includes(viz.type) ? (
        <MapColourSection viz={viz} onChange={onChange} onReset={onResetMap} />
      ) : (
        <>
          <label>Series colours</label>
          <div id="swatches">
            {colors.slice(0, 8).map((h, i) => (
              <input key={i} type="color" value={h} aria-label={'Colour ' + (i + 1)} onChange={(e) => onColor(i, e.target.value)} />
            ))}
          </div>
          <button className="btn ghost sm" onClick={onReset}>Reset colours</button>
        </>
      )}
      <div className="two">
        <label>Background
          <input type="color" value={viz.bg || (viz.dark ? '#1a1a19' : '#ffffff')} onChange={(e) => onChange('bg', e.target.value)} />
        </label>
        <label>Text colour
          <input type="color" value={viz.ink || (viz.dark ? '#ffffff' : '#000000')} onChange={(e) => onChange('ink', e.target.value)} />
        </label>
      </div>
      <SelectField viz={viz} k="font" label="Font family" onChange={onChange} options={FONTS} />
      <RangeField viz={viz} k="fsize" label="Font size" min={60} max={250} step={5} suffix={`(${viz.fsize || 100}%)`} onChange={onChange} />
    </details>
  );
}
