import { PAGE, useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { retype } from '../utils/fileUtils.js';
import Stat from '../components/data/Stat.jsx';
import SheetList from '../components/data/SheetList.jsx';
import ColumnList from '../components/data/ColumnList.jsx';
import EditableTable, { TABLE_LIMIT } from '../components/data/EditableTable.jsx';

export default function ColumnsPage() {
  const { file, setFile, setEditIdx, go } = useApp();
  const toast = useToast();
  const sh = file.sheets[file.active];
  const checked = file.checked[file.active] || (file.checked[file.active] = {});
  const selected = sh.cols.filter((x) => checked[x.name]);
  const count = (t) => selected.filter((x) => x.type === t).length;
  const refresh = () => setFile({ ...file }); // sheet data is edited in place

  const toggle = (name, on) => {
    on ? (checked[name] = 1) : delete checked[name];
    refresh();
  };
  const move = (from, to) => {
    const [m] = sh.cols.splice(from, 1);
    sh.cols.splice(to, 0, m);
    checked[m.name] = 1;
    refresh();
  };
  const rename = (col, val) => {
    const old = col.name;
    sh.rows[0][col.idx] = val;
    col.name = val;
    if (checked[old]) {
      delete checked[old];
      checked[val] = 1;
    }
  };
  const commit = () => {
    retype(sh);
    refresh();
  };
  const deleteRow = (i) => {
    if (sh.rows.length <= 3) return toast('At least 2 rows are required');
    sh.rows.splice(i, 1);
    commit();
  };
  const addRow = () => {
    sh.rows.push(sh.rows[0].map(() => ''));
    commit();
  };

  return (
    <section className="scr">
      <div className="cols-wrap">
        <aside className="card side zsws">
          <h3>Sheets in file</h3>
          <small className="mut">{file.name}</small>
          <SheetList file={file} onPick={(n) => setFile({ ...file, active: n })} />
          <div className="flexsl-dhey">
            <h3 className='syheu'>Columns <small className="mut">(drag to reorder)</small></h3>
            <span>
              <button className="link" onClick={() => { sh.cols.forEach((x) => (checked[x.name] = 1)); refresh(); }}>All</button>
              <button className="link" onClick={() => { file.checked[file.active] = {}; refresh(); }}>None</button>
            </span>
          </div>
          <ColumnList cols={sh.cols} checked={checked} onToggle={toggle} onMove={move} />
          <p className="mut soclu"><b>{selected.length}</b> columns selected · drag ⋮⋮ to reorder</p>
        </aside>

        <div className="main4">
          <div className="stats4">
            <Stat label="Sheet" value={file.active} />
            <Stat label="Total rows" value={(sh.rows.length - 1).toLocaleString('en-IN')} />
            <Stat label="Selected cols" value={selected.length} />
            <Stat label="Num / Text / Date" value={`${count('n')} / ${count('t')} / ${count('d')}`} />
          </div>
          <div className="row tbar">
            <small className="mut">
              {selected.length
                ? 'Click any cell or column heading to edit it.' +
                  (sh.rows.length - 1 > TABLE_LIMIT ? ` Showing the first ${TABLE_LIMIT} rows; the chart uses all rows.` : '')
                : ''}
            </small>
            {selected.length > 0 && <button className="btn ghost sm" onClick={addRow}>+ Row</button>}
          </div>
          <div className="card tblwrap">
            <EditableTable sheet={sh} selected={selected} onRename={rename} onCommit={commit} onDeleteRow={deleteRow} />
          </div>
          <div className="actions">
            <button className="btn ghost" onClick={() => go(PAGE.UPLOAD)}>← Back</button>
            <button className="btn solid" disabled={selected.length < 2} onClick={() => { setEditIdx(null); go(PAGE.EDITOR); }}>
              Build chart ({selected.length} cols) →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
