import { useState } from 'react';
import { PAGE, useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsk } from '../context/DialogContext.jsx';
import useProjects from '../hooks/useProjects.js';
import { TYPES } from '../engine/index.js';
import {
  descendants, folderById, folderIds, folderOptions, folderPath, isOpen, kids, projectById,
} from '../utils/projectTree.js';
import ProjectSidebar from '../components/projects/ProjectSidebar.jsx';
import ProjectGrid from '../components/projects/ProjectGrid.jsx';
import ProjectTable from '../components/projects/ProjectTable.jsx';
import ProjectMenu from '../components/projects/ProjectMenu.jsx';

const typeName = (t) => (TYPES.find((x) => x[0] === t) || [])[1] || t;

export default function ProjectsPage() {
  const { setFile, setViz, setEditIdx, setPid, pid, pjView, setPjView, go } = useApp();
  const toast = useToast();
  const ask = useAsk();
  const P = useProjects();
  const d = P.pj;
  const { sel, filter, view, q } = pjView;
  const [menu, setMenu] = useState(null);
  const setView = (patch) => setPjView({ ...pjView, ...patch });

  /* if the selected folder was deleted, go back to My projects */
  const current = sel !== 'root' && sel !== 'all' && !folderById(d, sel) ? 'root' : sel;
  const folder = folderById(d, current);

  /* ----- what to show ----- */
  const query = q.trim().toLowerCase();
  let items = query
    ? d.projects.filter((p) =>
        (p.name + ' ' + typeName(p.type) + ' ' + (folderById(d, p.folder)?.name || '')).toLowerCase().includes(query))
    : d.projects.filter((p) => current === 'all' || (current === 'root' ? !p.folder : p.folder === current));
  if (filter === 'pub') items = items.filter((p) => p.pub);
  items = [...items].sort((a, b) => b.upd - a.upd);
  const folders = (current === 'root' || folder) && !query && filter === 'all' ? kids(d, folder ? folder.id : null) : [];

  const folderLabel = (p) => (p.folder && folderById(d, p.folder) ? folderPath(d, p.folder).join(' / ') : '—');
  const folderText = (id) => {
    const ids = descendants(d, id);
    const n = d.projects.filter((x) => ids.includes(x.folder)).length;
    const s = kids(d, id).length;
    return n + (n === 1 ? ' project' : ' projects') + (s ? ` · ${s} ${s === 1 ? 'folder' : 'folders'}` : '');
  };

  /* ----- actions ----- */
  const startNew = () => {
    setFile(null); setViz(null); setEditIdx(null); setPid(null);
    go(PAGE.TEMPLATES);
  };

  const openProject = (id) => {
    const p = projectById(d, id);
    if (!p) return;
    setFile(null); setEditIdx(null); setPid(id); setViz(structuredClone(p.viz));
    go(PAGE.EDITOR);
  };

  const newFolder = async (parent = null, select = false) => {
    const r = await ask({
      title: parent ? 'New subfolder in “' + folderById(d, parent).name + '”' : 'New folder',
      fields: [{ name: 'n', label: 'Folder name', ph: 'e.g. Data catalogue' }],
      ok: 'Create',
    });
    if (!r || !r.n.trim()) return;
    const f = P.addFolder(r.n, parent);
    if (select) setView({ sel: f.id });
    else if (parent) setView({ sel: parent });
  };

  const renameFolder = async (id) => {
    const r = await ask({ title: 'Rename folder', fields: [{ name: 'n', label: 'Folder name', value: folderById(d, id).name }], ok: 'Rename' });
    if (r && r.n.trim()) P.renameFolder(id, r.n);
  };

  const deleteFolder = async (id) => {
    const f = folderById(d, id);
    const n = d.projects.filter((p) => p.folder === id).length;
    const k = kids(d, id).length;
    const where = f.parent ? '“' + folderById(d, f.parent).name + '”' : 'My projects';
    const what = [n ? n + ' project' + (n > 1 ? 's' : '') : '', k ? k + ' subfolder' + (k > 1 ? 's' : '') : ''].filter(Boolean).join(' and ');
    const r = await ask({
      title: 'Delete folder?',
      fields: [{ type: 'text', text: `“${f.name}” will be deleted.${what ? ' Its ' + what + ' will move to ' + where + ' (nothing else is deleted).' : ''}` }],
      ok: 'Delete folder', danger: true,
    });
    if (!r) return;
    P.deleteFolder(id);
    if (current === id) setView({ sel: f.parent || 'root' });
  };

  const moveFolder = async (id) => {
    const bad = descendants(d, id);
    const r = await ask({
      title: 'Move folder',
      fields: [{
        type: 'select', name: 'f', label: 'Move “' + folderById(d, id).name + '” into',
        value: folderById(d, id).parent || '', options: folderOptions(d).filter((o) => !bad.includes(o[0])),
      }],
      ok: 'Move',
    });
    if (!r) return;
    P.moveFolder(id, r.f || null);
    toast('Folder moved');
  };

  const renameProject = async (id) => {
    const p = projectById(d, id);
    const r = await ask({ title: 'Rename project', fields: [{ name: 'n', label: 'Project name', value: p.name }], ok: 'Rename' });
    if (r && r.n.trim()) P.renameProject(id, r.n.trim());
  };

  const moveProject = async (id) => {
    const p = projectById(d, id);
    const r = await ask({
      title: 'Move to folder',
      fields: [
        { type: 'select', name: 'f', label: 'Folder', value: p.folder || '', options: folderOptions(d) },
        { name: 'nf', label: 'Or create a new folder (inside the folder above)', ph: 'New folder name (optional)' },
      ],
      ok: 'Move',
    });
    if (!r) return;
    let fid = r.f || null;
    if (r.nf.trim()) fid = P.addFolder(r.nf, fid).id;
    P.patchProject(id, { folder: fid });
    toast('Moved to ' + (fid ? '“' + folderPath(d, fid).join(' / ') + '”' : 'My projects'));
  };

  const deleteProject = async (id) => {
    const p = projectById(d, id);
    const r = await ask({ title: 'Delete project?', fields: [{ type: 'text', text: `“${p.name}” will be permanently deleted.` }], ok: 'Delete', danger: true });
    if (!r) return;
    P.deleteProject(id);
    if (pid === id) setPid(null);
  };

  const openFolder = (id) => {
    setView({ sel: id });
    P.openTo(id);
  };

  const menuItems = (kind, id) =>
    kind === 'folder'
      ? [['Open', () => openFolder(id)], ['New subfolder', () => newFolder(id)], ['Rename', () => renameFolder(id)],
         ['Move to folder…', () => moveFolder(id)], ['Delete', () => deleteFolder(id), true]]
      : [['Open', () => openProject(id)], ['Rename', () => renameProject(id)], ['Move to folder…', () => moveProject(id)],
         ['Duplicate', () => P.duplicateProject(id)], ['Delete', () => deleteProject(id), true]];

  const sidebarActions = {
    add: (id, select) => newFolder(id, select),
    rename: renameFolder,
    remove: deleteFolder,
  };

  /* ----- heading (breadcrumbs) ----- */
  const crumbs =
    current === 'all' ? (
      'All projects'
    ) : (
      <>
        <button className="crumb" onClick={() => setView({ sel: 'root' })}>My projects</button>
        {folder && (() => {
          const ids = folderIds(d, folder.id);
          return folderPath(d, folder.id).map((n, i) => (
            <span key={i}>
              {' '}<span className="cs">›</span>{' '}
              {i === ids.length - 1 ? <span className="cur">{n}</span> : <button className="crumb" onClick={() => setView({ sel: ids[i] })}>{n}</button>}
            </span>
          ));
        })()}
      </>
    );

  const empty = !items.length && !folders.length;
  const emptyText = query ? 'No projects match your search.'
    : filter === 'pub' ? 'No published projects yet.'
    : folder ? 'This folder is empty. Add a subfolder or create a visualization.'
    : 'It looks like you haven’t made a project yet';

  const listProps = {
    folders, items, typeName, folderLabel, folderText,
    onOpenFolder: openFolder, onOpenProject: openProject,
    onMenu: (kind, id, el) => setMenu({ kind, id, el }),
  };

  return (
    <section className="scr">
      <div className="pj">
        <ProjectSidebar
          data={d}
          onToggle={(id) => P.setOpen(id, !isOpen(d, id))}
          actions={sidebarActions}
        />
        <div className="pj-main">
          <div className="pj-head">
            <h2 className="crumbs">{crumbs}</h2>
            <span className="grow" />
            <select aria-label="Filter" value={filter} onChange={(e) => setView({ filter: e.target.value })}>
              <option value="all">Show all projects</option>
              <option value="viz">Show visualisations</option>
              <option value="pub">Show published</option>
            </select>
            <button className="ib" title={view === 'thumb' ? 'Switch to list view' : 'Switch to thumbnail view'} onClick={() => setView({ view: view === 'thumb' ? 'list' : 'thumb' })}>
              {view === 'thumb' ? '☰' : '▦'}
            </button>
            {current !== 'all' && <button className="btn ghost" onClick={() => newFolder(current === 'root' ? null : current)}>＋ New folder</button>}
            <button className="btn solid" onClick={startNew}>＋ Create new visualization</button>
          </div>
          <div>
            {empty ? (
              <div className="pempty">
                <b>{emptyText}</b>
                <button className="btn solid" onClick={startNew}>＋ Create new visualization</button>
              </div>
            ) : view === 'thumb' ? (
              <ProjectGrid {...listProps} showFolder={current === 'all' || !!query} />
            ) : (
              <ProjectTable {...listProps} />
            )}
          </div>
        </div>
      </div>
      {menu && <ProjectMenu anchor={menu.el} items={menuItems(menu.kind, menu.id)} onClose={() => setMenu(null)} />}
    </section>
  );
}
