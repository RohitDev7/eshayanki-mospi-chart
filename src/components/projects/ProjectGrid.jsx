import { useMemo } from 'react';
import LazyChart from '../common/LazyChart.jsx';
import { FolderIcon } from './Icons.jsx';
import { fmtDate } from '../../utils/helpers.js';

/* chart preview of a saved project (memoised so typing in the search box does not redraw it) */
function Thumb({ viz }) {
  const v = useMemo(() => ({ ...viz, anim: 'none' }), [viz]);
  return <LazyChart className="pth" viz={v} opts={{ thumb: true, height: 130 }} height={130} />;
}

/* thumbnail view: folders first, then project cards with a live chart preview */
export default function ProjectGrid({ folders, items, showFolder, typeName, folderLabel, folderText, onOpenFolder, onOpenProject, onMenu }) {
  return (
    <div className="pgrid">
      {folders.map((x) => (
        <div key={x.id} className="pcard pfold" tabIndex={0} onClick={() => onOpenFolder(x.id)}>
          <div className="fi"><FolderIcon size={54} /></div>
          <div className="pinfo"><b>{x.name}</b><small>{folderText(x.id)}</small></div>
          <button className="ib pm" title="More" onClick={(e) => { e.stopPropagation(); onMenu('folder', x.id, e.currentTarget); }}>⋯</button>
        </div>
      ))}
      {items.map((p) => (
        <div key={p.id} className="pcard" tabIndex={0} onClick={() => onOpenProject(p.id)}>
          <Thumb viz={p.viz} />
          <div className="pinfo">
            <b title={p.name}>{p.name}</b>
            <small>{typeName(p.type)} · {fmtDate(p.upd)}</small>
            <small>
              {showFolder ? 'Folder: ' + folderLabel(p) : ''}
              {p.pub && <> <span className="pubb">Published</span></>}
            </small>
          </div>
          <button className="ib pm" title="More" onClick={(e) => { e.stopPropagation(); onMenu('project', p.id, e.currentTarget); }}>⋯</button>
        </div>
      ))}
    </div>
  );
}
