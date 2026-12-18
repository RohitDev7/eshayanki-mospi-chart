import { CheckField, RangeField, SelectField } from './Controls.jsx';

const ANIMS = [
  ['grow', 'Grow'], ['smooth', 'Smooth'], ['elastic', 'Elastic'], ['bounce', 'Bounce'],
  ['back', 'Overshoot'], ['linear', 'Linear'], ['none', 'No animation'],
];
const MAP_ANIMS = [
  ['borders', 'Border by border (north → south)'], ['value', 'Border by border (highest value first)'],
  ['sweep', 'Sweep (west → east)'], ['none', 'No map animation'],
];

export default function AnimationSection({ viz, onChange, onReplay, isMap }) {
  return (
    <details open>
      <summary>Animation</summary>
      <SelectField viz={viz} k="anim" label="Style" options={ANIMS} onChange={onChange} />
      {isMap && <SelectField viz={viz} k="mapAnim" label="Map animation" options={MAP_ANIMS} onChange={onChange} />}
      <RangeField viz={viz} k="dur" label="Duration (ms)" min={200} max={4000} step={100} onChange={onChange} />
      <CheckField viz={viz} k="stagger" label="One by one (stagger)" onChange={onChange} />
      <button className="btn ghost sm" onClick={onReplay}>▶ Replay</button>
    </details>
  );
}
