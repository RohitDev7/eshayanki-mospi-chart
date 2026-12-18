import { TextField } from './Controls.jsx';

export default function LabelsSection({ viz, onChange }) {
  const f = (k, label) => <TextField viz={viz} k={k} label={label} onChange={onChange} />;
  return (
    <details open>
      <summary>Labels</summary>
      {f('title', 'Title')}
      {f('subtitle', 'Subtitle')}
      {f('xLabel', 'X-Axis label')}
      {f('yLabel', 'Y-Axis label')}
      {f('unit', 'Value unit (e.g. %, Cr)')}
      {f('source', 'Source')}
    </details>
  );
}
