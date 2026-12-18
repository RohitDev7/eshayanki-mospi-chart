import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

/* Pages (same numbering as the original app) */
export const PAGE = { LOGIN: 1, UPLOAD: 2, PARSE: 3, COLUMNS: 4, EDITOR: 5, DASHBOARD: 6, PROJECTS: 7, TEMPLATES: 8 };

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

const emptyProjects = () => ({ folders: [], projects: [], collapsed: [] });

export function AppProvider({ children }) {
  const [page, setPage] = useState(PAGE.PROJECTS);
  const [file, setFile] = useState(null); // { name, sheets, active, checked }
  const [viz, setViz] = useState(null); // the chart being edited
  const [editIdx, setEditIdx] = useState(null); // index in dashboard when editing a dashboard chart
  const [pid, setPid] = useState(null); // current project id
  const [sig, setSig] = useState('');
  const [pjView, setPjView] = useState({ sel: 'root', filter: 'all', view: 'thumb', q: '' }); // Projects page state
  const [dash, setDash] = useState([]);
  const [pj, setPj] = useState(emptyProjects);

  // always-fresh copies so several updates in the same tick build on each other
  const dashRef = useRef(dash);
  const pjRef = useRef(pj);

  const go = useCallback(
    (n) => {
      setPage(n);
      window.scrollTo(0, 0);
    },
    []
  );

  /* replace the whole workspace (used by "Open workspace" from a .json file) */
  const loadWorkspace = (w) => {
    const d = Array.isArray(w.dash) ? w.dash : [];
    const p = { ...emptyProjects(), ...(w.pj || {}) };
    dashRef.current = d;
    pjRef.current = p;
    setDash(d);
    setPj(p);
    setFile(null);
    setViz(null);
    setPid(null);
    setPage(PAGE.PROJECTS);
  };

  /* dashboard + projects live in memory only (nothing is stored in the browser) */
  // both accept a new value OR an updater function (old) => new
  const saveDash = (u) => {
    const next = typeof u === 'function' ? u(dashRef.current) : u;
    dashRef.current = next;
    setDash(next);
    return true;
  };
  const saveProjects = (u) => {
    const next = typeof u === 'function' ? u(pjRef.current) : u;
    pjRef.current = next;
    setPj(next);
    return true;
  };

  const value = useMemo(
    () => ({
      page, go, loadWorkspace,
      file, setFile, viz, setViz, editIdx, setEditIdx, pid, setPid, sig, setSig, pjView, setPjView,
      dash, saveDash, pj, saveProjects,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [page, file, viz, editIdx, pid, sig, dash, pj, pjView]
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
