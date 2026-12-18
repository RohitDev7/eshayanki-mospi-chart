/* Small controlled form controls used by the settings panel.
   Each one reads viz[k] and calls onChange(k, value). */
export const TextField = ({ viz, k, label, onChange, type = 'text', ...rest }) => (
  <label>
    {label}
    <input type={type} value={viz[k] ?? ''} onChange={(e) => onChange(k, e.target.value)} {...rest} />
  </label>
);

export const SelectField = ({ viz, k, label, onChange, options, id }) => (
  <label>
    {label}
    <select id={id} value={viz[k] ?? ''} onChange={(e) => onChange(k, e.target.value)}>
      {options.map(([v, n]) => (
        <option key={v} value={v}>{n}</option>
      ))}
    </select>
  </label>
);

export const CheckField = ({ viz, k, label, onChange, style }) => (
  <label className="ck" style={style}>
    <input type="checkbox" checked={!!viz[k]} onChange={(e) => onChange(k, e.target.checked)} />
    {label}
  </label>
);

export const RangeField = ({ viz, k, label, onChange, min, max, step, suffix }) => (
  <label>
    {label} {suffix && <b className="mut">{suffix}</b>}
    <input type="range" min={min} max={max} step={step} value={viz[k] ?? min} onChange={(e) => onChange(k, +e.target.value)} />
  </label>
);
