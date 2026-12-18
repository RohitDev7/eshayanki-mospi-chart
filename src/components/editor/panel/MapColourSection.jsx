/* Colours of the map charts (India state map, own GeoJSON map, India tile map).
   Low colour = smallest value, High colour = largest value, the map is shaded between the two. */
export const MAP_TYPES = ['india', 'geomap', 'tilemap'];

const FIELDS = [
  ['mapLow', 'Low value colour', '#e4e7f2'],
  ['mapHigh', 'High value colour', '#23336c'],
  ['mapNoData', 'No data colour', '#e2e2e2'],
  ['mapBorder', 'Border colour', '#ffffff'],
];

export default function MapColourSection({ viz, onChange, onReset }) {
  const dark = viz.dark;
  const noData = dark ? '#33332f' : '#e2e2e2';
  const border = viz.bg || (dark ? '#1a1a19' : '#ffffff');
  const defaults = { mapLow: '#e4e7f2', mapHigh: '#23336c', mapNoData: noData, mapBorder: border };

  return (
    <>
      <label>Map colours</label>
      <div className="two">
        {FIELDS.map(([k, label]) => (
          <label key={k}>{label}
            <input type="color" value={viz[k] || defaults[k]} onChange={(e) => onChange(k, e.target.value)} />
          </label>
        ))}
      </div>
      <label>State name (label) colour
        <input type="color" value={viz.mapLabel || viz.ink || (dark ? '#ffffff' : '#000000')} onChange={(e) => onChange('mapLabel', e.target.value)} />
      </label>
      <label>State name (label) size <b className="mut">({viz.mapLabelSize || 8}px)</b>
        <input type="range" min={6} max={20} step={1} value={viz.mapLabelSize || 8} onChange={(e) => onChange('mapLabelSize', +e.target.value)} />
      </label>
      <p className="hint">State names are shown when "Show value on every bar / point" is ticked. The map is shaded from the low colour to the high colour. To hide a state completely, choose the background colour as "No data colour".</p>
      <button className="btn ghost sm" onClick={onReset}>Reset map colours</button>
    </>
  );
}
