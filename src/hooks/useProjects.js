import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { uid } from '../utils/helpers.js';
import { descendants, folderById, folderPath, projectById } from '../utils/projectTree.js';

/* All project / folder actions. Data lives in AppContext (memory only). */
export default function useProjects() {
  const { pj, saveProjects } = useApp();
  const toast = useToast();

  const save = (fn) => {
    saveProjects(fn);
  };

  const setOpen = (id, open) =>
    save((d) => {
      const has = d.collapsed.includes(id);
      if (open && has) return { ...d, collapsed: d.collapsed.filter((x) => x !== id) };
      if (!open && !has) return { ...d, collapsed: [...d.collapsed, id] };
      return d;
    });

  /* make sure a folder (and its parents) are expanded */
  const openTo = (id) =>
    save((d) => {
      const need = ['root'];
      let f = folderById(d, id);
      while (f && f.parent) {
        need.push(f.parent);
        f = folderById(d, f.parent);
      }
      return { ...d, collapsed: d.collapsed.filter((x) => !need.includes(x)) };
    });

  const addFolder = (name, parent = null) => {
    const f = { id: uid(), name: name.trim(), parent: parent || null };
    save((d) => ({ ...d, folders: [...d.folders, f] }));
    if (parent) openTo(f.id);
    return f;
  };

  const renameFolder = (id, name) =>
    save((d) => ({ ...d, folders: d.folders.map((f) => (f.id === id ? { ...f, name: name.trim() } : f)) }));

  /* contents move up one level; nothing else is deleted */
  const deleteFolder = (id) =>
    save((d) => {
      const f = folderById(d, id);
      const up = f.parent || null;
      return {
        ...d,
        projects: d.projects.map((p) => (p.folder === id ? { ...p, folder: up } : p)),
        folders: d.folders.filter((x) => x.id !== id).map((x) => (x.parent === id ? { ...x, parent: up } : x)),
      };
    });

  const moveFolder = (id, parent) => {
    save((d) => ({ ...d, folders: d.folders.map((f) => (f.id === id ? { ...f, parent: parent || null } : f)) }));
    if (parent) openTo(id);
  };

  const addProject = (name, folder, viz) => {
    const p = { id: uid(), name, folder, type: viz.type, viz: structuredClone(viz), upd: Date.now(), pub: false };
    save((d) => ({ ...d, projects: [...d.projects, p] }));
    return p;
  };

  const patchProject = (id, patch) =>
    save((d) => ({ ...d, projects: d.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

  const renameProject = (id, name) =>
    save((d) => ({
      ...d,
      projects: d.projects.map((p) =>
        p.id === id ? { ...p, name, viz: { ...p.viz, name, title: name } } : p
      ),
    }));

  const duplicateProject = (id) => {
    const p = projectById(pj, id);
    const name = p.name + ' (copy)';
    const c = { ...structuredClone(p), id: uid(), name, upd: Date.now(), pub: false };
    c.viz.name = c.viz.title = name;
    save((d) => ({ ...d, projects: [...d.projects, c] }));
    toast('Project duplicated');
  };

  const deleteProject = (id) => save((d) => ({ ...d, projects: d.projects.filter((x) => x.id !== id) }));

  return {
    pj, setOpen, openTo, addFolder, renameFolder, deleteFolder, moveFolder,
    addProject, patchProject, renameProject, duplicateProject, deleteProject,
    folderPath: (id) => folderPath(pj, id),
    descendants: (id) => descendants(pj, id),
  };
}
