import { useState } from 'react';
import { PAGE, useApp } from '../context/AppContext.jsx';
import Stat from '../components/data/Stat.jsx';
import DashboardCard from '../components/dashboard/DashboardCard.jsx';
import FullscreenDialog from '../components/dashboard/FullscreenDialog.jsx';
import PublishDialog from '../components/editor/PublishDialog.jsx';

export default function DashboardPage() {
  const { file, setFile, dash, saveDash, setViz, setEditIdx, go } = useApp();
  const [full, setFull] = useState(null);
  const [pub, setPub] = useState(null);
  const sh = file && file.sheets[file.active];

  const edit = (i) => {
    setViz(structuredClone(dash[i]));
    setEditIdx(i);
    go(PAGE.EDITOR);
  };
  const remove = (i) => {
    if (window.confirm('Remove this chart?')) saveDash((d) => d.filter((_, k) => k !== i));
  };

  return (
    <section className="scr">
      <div className="dash">
        <div className="stats4">
          <Stat label="Charts saved" value={dash.length} />
          <Stat label="File" value={file?.name || '—'} />
          <Stat label="Active sheet" value={file?.active || '—'} />
          <Stat label="Total rows" value={sh ? (sh.rows.length - 1).toLocaleString('en-IN') : '—'} />
        </div>
        <div className="actions">
          {file && <button className="btn ghost" onClick={() => { setEditIdx(null); go(PAGE.EDITOR); }}>← Builder</button>}
          <span className="grow" />
          <button className="btn solid" onClick={() => { setFile(null); setViz(null); setEditIdx(null); go(PAGE.PROJECTS); }}>
            + New file
          </button>
        </div>
        <div className="dgrid">
          {dash.map((c, i) => (
            <DashboardCard
              key={c.id || i}
              viz={c}
              onFullscreen={() => setFull(c)}
              onEdit={() => edit(i)}
              onPublish={() => setPub(c)}
              onRemove={() => remove(i)}
            />
          ))}
          <div
            className="add" role="button" tabIndex={0}
            onClick={() => { setEditIdx(null); go(file ? PAGE.EDITOR : PAGE.PROJECTS); }}
          >
            + Add chart
          </div>
        </div>
      </div>
      {full && <FullscreenDialog viz={full} onClose={() => setFull(null)} />}
      {pub && <PublishDialog viz={pub} onClose={() => setPub(null)} />}
    </section>
  );
}