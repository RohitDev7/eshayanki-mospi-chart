import { useMemo } from 'react';
import LazyChart from '../common/LazyChart.jsx';
import { createViz } from '../../engine/index.js';

export default function TemplateCard({ type, name, onPick }) {
  const v = useMemo(() => ({ ...createViz(type), anim: 'none', labels: false }), [type]);
  return (
    <button className="tc" onClick={() => onPick(type)}>
      <LazyChart className="tth" viz={v} opts={{ thumb: true, height: 104 }} height={104} margin="160px" />
      <span>{name}</span>
    </button>
  );
}
