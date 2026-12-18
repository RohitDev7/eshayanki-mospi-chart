import InteractiveChart from '../common/InteractiveChart.jsx';
import { TYPES, panelCols } from '../../engine/index.js';

export default function DashboardCard({ viz, onFullscreen, onEdit, onPublish, onRemove }) {
  const typeName = TYPES.find((t) => t[0] === viz.type)?.[1] || viz.type;
  return (
    <article className={'fc' + (panelCols(viz).length > 1 ? ' wide' : '')}>
      <div className="fch">
        <b>{viz.title || 'Untitled'}</b>
        <span>
          <button className="ib" title="Fullscreen" onClick={onFullscreen}>⛶</button>
          <button className="ib" title="Edit" onClick={onEdit}>✎</button>
          <button className="ib" title="Publish & Embed" onClick={onPublish}>&lt;/&gt;</button>
          <button className="ib" title="Remove" onClick={onRemove}>×</button>
        </span>
      </div>
      <div className="fcb"><InteractiveChart viz={viz} /></div>
      <div className="fcf">
        <span>{typeName}</span>
        <span>{viz.rows.length - 1} rows</span>
      </div>
    </article>
  );
}
