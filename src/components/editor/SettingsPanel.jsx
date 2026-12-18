import { NOPANEL, SINGLE, fits, is3d } from '../../engine/index.js';
import TypeSection from './panel/TypeSection.jsx';
import DataSection from './panel/DataSection.jsx';
import ControlsSection from './panel/ControlsSection.jsx';
import LabelsSection from './panel/LabelsSection.jsx';
import ColourFontSection from './panel/ColourFontSection.jsx';
import AnimationSection from './panel/AnimationSection.jsx';
import ThreeDSection from './panel/ThreeDSection.jsx';
import AppearanceSection from './panel/AppearanceSection.jsx';

/* warning shown at the bottom of the panel */
function warning(v) {
  const n = v.y.length;
  if (!fits(v.type, v.rows)) return 'Your data does not match the format of this chart. Choose another chart type or different columns.';
  if (v.type === 'pyramid' && n !== 2) return 'Select exactly 2 value columns for a pyramid.';
  if (NOPANEL.includes(v.type) && n > 1) return 'This chart shows only the first value column.';
  if (SINGLE.includes(v.type) && n > 6) return 'Panels are created for the first 6 value columns only.';
  if (n > 8) return 'Only the first 8 series are shown.';
  return '';
}

export default function SettingsPanel({ viz, onChange, onType, onX, onToggleY, onColor, onResetColors, onResetMap, onReplay }) {
  return (
    <aside className="panel">
      <TypeSection viz={viz} onType={onType} />
      <DataSection viz={viz} onChange={onChange} onX={onX} onToggleY={onToggleY} />
      <ControlsSection viz={viz} onChange={onChange} />
      <LabelsSection viz={viz} onChange={onChange} />
      <ColourFontSection viz={viz} onChange={onChange} onColor={onColor} onReset={onResetColors} onResetMap={onResetMap} />
      <AnimationSection viz={viz} onChange={onChange} onReplay={onReplay} isMap={['india', 'geomap'].includes(viz.type)} />
      {is3d(viz.type) && <ThreeDSection viz={viz} onChange={onChange} />}
      <AppearanceSection viz={viz} onChange={onChange} />
      <p className="warn">{warning(viz)}</p>
    </aside>
  );
}
