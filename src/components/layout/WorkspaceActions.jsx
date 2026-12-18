import { useRef } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { download } from '../../utils/helpers.js';

/* Nothing is stored in the browser. To keep your work, save it to a .json file and open it again later. */
export default function WorkspaceActions() {
  const { pj, dash, loadWorkspace } = useApp();
  const toast = useToast();
  const input = useRef(null);

  const save = () => {
    const blob = new Blob([JSON.stringify({ app: 'mospi-viz-designer', v: 1, pj, dash })], { type: 'application/json' });
    download('mospi-workspace.json', blob);
  };

  const open = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const w = JSON.parse(await f.text());
      if (w.app !== 'mospi-viz-designer') throw Error('bad file');
      loadWorkspace(w);
      toast('Workspace opened');
    } catch (err) {
      toast('This is not a valid workspace file');
    }
  };

  return (
    <span className="user">
      <button className="link" onClick={save}>Save workspace</button>
      <button className="link" onClick={() => input.current.click()}>Open workspace</button>
      <input ref={input} type="file" accept=".json,application/json" hidden onChange={open} />
    </span>
  );
}
