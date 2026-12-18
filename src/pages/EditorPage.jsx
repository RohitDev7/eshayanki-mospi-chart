import { useEffect, useRef, useState } from 'react';
import { PAGE, useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsk } from '../context/DialogContext.jsx';
import useEditor from '../hooks/useEditor.js';
import useProjects from '../hooks/useProjects.js';
import { recommend, vizFromRows } from '../engine/index.js';
import { selectedRows } from '../utils/fileUtils.js';
import { fileName, uid } from '../utils/helpers.js';
import { downloadHtml } from '../utils/exportHtml.js';
import { folderOptions, folderPath, folderById, projectById } from '../utils/projectTree.js';
import { DEFAULT_FONT } from '../components/editor/panel/ColourFontSection.jsx';
import EditorBar from '../components/editor/EditorBar.jsx';
import PreviewStage from '../components/editor/PreviewStage.jsx';
import DataTab from '../components/editor/DataTab.jsx';
import SettingsPanel from '../components/editor/SettingsPanel.jsx';
import PublishDialog from '../components/editor/PublishDialog.jsx';

const DEFAULTS = { anim: 'grow', dur: 1000, fsize: 100, font: DEFAULT_FONT, stagger: false, rotate: false, mapAnim: 'borders' };

export default function EditorPage() {
  const app = useApp();
  const { file, viz, setViz, editIdx, setEditIdx, pid, setPid, sig, setSig, dash, saveDash, pj, go } = app;
  const toast = useToast();
  const ask = useAsk();
  const projects = useProjects();
  const editor = useEditor(setViz);

  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState('preview');
  const [shown, setShown] = useState(null); // debounced copy of viz that is drawn
  const [saved, setSaved] = useState('Saved');
  const [replay, setReplay] = useState(0);
  const [pub, setPub] = useState(null);
  const chartRef = useRef(null);

  /* ---- start: build the chart from the selected columns (or open the one being edited) ---- */
  useEffect(() => {
    let v = viz;
    if (editIdx != null) setPid(null);
    if (editIdx == null && file) {
      const rows = selectedRows(file);
      const s = file.name + file.active + rows[0].join('|');
      if (rows[0].length < 2 || rows.length < 2) {
        toast('Select at least 2 columns');
        return go(PAGE.COLUMNS);
      }
      if (!v || sig !== s) {
        setPid(null);
        setSig(s);
        const name = file.name.replace(/\.\w+$/, '');
        v = { ...vizFromRows(rows, recommend(rows)[0] || 'bar', name), source: name };
      }
    }
    if (!v) return go(PAGE.PROJECTS);
    setViz({ ...DEFAULTS, ...v });
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- debounce drawing + autosave of saved projects ---- */
  useEffect(() => {
    if (!viz || !ready) return;
    if (!shown) return setShown(viz);
    setSaved('Saving…');
    const t = setTimeout(() => {
      setShown(viz);
      setSaved('Saved');
      if (pid && editor.dirty.current)
        projects.patchProject(pid, { viz: structuredClone(viz), name: viz.name || undefined, type: viz.type, upd: Date.now() });
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viz, ready]);

  if (!ready || !viz || !shown) return null;

  const editing = editIdx != null;
  const project = pid && projectById(pj, pid);
  const crumb = project
    ? project.folder && folderById(pj, project.folder)
      ? 'In folder: ' + folderPath(pj, project.folder).join(' / ')
      : 'In My projects'
    : 'Not saved to a project yet';

  /* ---- toolbar actions ---- */
  const png = () => {
    setTab('preview');
    setTimeout(async () => {
      const c = chartRef.current;
      if (!c) return;
      try {
        const a = document.createElement('a');
        a.href = await c.getDataURL({ pixelRatio: 2 });
        a.download = fileName(viz) + '.png';
        a.click();
      } catch (x) {
        toast('Could not create the PNG, try again');
      }
    }, 900);
  };

  const html = async () => {
    try {
      await downloadHtml(viz);
    } catch (x) {
      toast('To export HTML, run the project from a server (see README)');
    }
  };

  const addToDashboard = () => {
    const c = structuredClone(viz);
    if (editing) {
      saveDash((d) => d.map((x, i) => (i === editIdx ? c : x)));
      setEditIdx(null);
      toast('Chart updated');
      return go(PAGE.DASHBOARD);
    }
    c.id = uid();
    saveDash((d) => [...d, c]);
    toast('Chart added to dashboard (' + (dash.length + 1) + ' saved)');
  };

  const saveProject = async () => {
    const cur = project;
    const r = await ask({
      title: cur ? 'Save project' : 'Save to project',
      fields: [
        { name: 'n', label: 'Project name', value: cur ? cur.name : viz.name || viz.title },
        { type: 'select', name: 'f', label: 'Folder', value: cur ? cur.folder || '' : '', options: folderOptions(pj) },
        { name: 'nf', label: 'Or create a new folder (inside the folder above)', ph: 'New folder name (optional)' },
      ],
      ok: 'Save',
    });
    if (!r) return;
    let fid = r.f || null;
    if (r.nf.trim()) fid = projects.addFolder(r.nf, fid).id;
    const name = r.n.trim() || 'Untitled';
    const v = { ...viz, name };
    setViz(v);
    if (cur) projects.patchProject(cur.id, { name, folder: fid, type: v.type, viz: structuredClone(v), upd: Date.now() });
    else setPid(projects.addProject(name, fid, v).id);
    setSaved('Saved');
    toast('Saved to ' + (fid ? '“' + folderPath(pj, fid).join(' / ') + '”' : 'My projects'));
  };

  const publish = () => {
    setPub(viz);
    if (pid) projects.patchProject(pid, { pub: true });
  };

  return (
    <section className="scr">
      <EditorBar
        name={viz.name} onName={(n) => editor.update({ name: n || 'Untitled' })}
        saved={saved} crumb={crumb} tab={tab} onTab={setTab}
        canGoBack={!editing} backTitle={file ? 'Back to columns' : 'Back to projects'}
        onBack={() => go(file ? PAGE.COLUMNS : PAGE.PROJECTS)}
        saveLabel={project ? 'Save' : 'Save to project'} onSave={saveProject}
        onPng={png} onHtml={html} editing={editing} onAdd={addToDashboard}
        onCancel={() => { setEditIdx(null); setViz(null); go(PAGE.DASHBOARD); }}
        onDashboard={() => { setEditIdx(null); go(PAGE.DASHBOARD); }}
        onPublish={publish}
      />
      <div className="work">
        <div style={{ display: 'contents' }}>
          {tab === 'preview' ? (
            <PreviewStage viz={shown} redrawKey={replay} onReady={(c) => (chartRef.current = c)} />
          ) : (
            <DataTab viz={viz} editor={editor} />
          )}
        </div>
        <SettingsPanel
          viz={viz}
          onChange={editor.setKey}
          onType={(t) => { setTab('preview'); editor.setType(t); }}
          onX={editor.setX}
          onToggleY={editor.toggleY}
          onColor={editor.setColor}
          onResetColors={editor.resetColors}
          onResetMap={editor.resetMapColors}
          onReplay={() => { setTab('preview'); setReplay((n) => n + 1); }}
        />
      </div>
      {pub && <PublishDialog viz={pub} onClose={() => setPub(null)} />}
    </section>
  );
}
