import { useRef, useState } from 'react';
import { exportXlsx, readBook, sheetRows } from '../../utils/fileUtils.js';
import { fileName } from '../../utils/helpers.js';
import { useToast } from '../../context/ToastContext.jsx';
import DataGrid from './DataGrid.jsx';

/* "Data" tab of the editor: upload, sample data, add row / column, Excel export, own GeoJSON */
export default function DataTab({ viz, editor }) {
  const toast = useToast();
  const fileRef = useRef(null);
  const geoRef = useRef(null);
  const [book, setBook] = useState(null);
  const [sheet, setSheet] = useState('');

  const readSheet = (wb, n) => editor.setRows(sheetRows(wb, n));

  const onFile = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const wb = await readBook(f);
      const first = wb.SheetNames.find((n) => n !== 'Read_Me' && sheetRows(wb, n).length > 1) || wb.SheetNames[0];
      setBook(wb);
      setSheet(first);
      editor.update({ source: f.name });
      readSheet(wb, first);
      toast('Data loaded');
    } catch (x) {
      toast('Could not read the file');
    }
  };

  return (
    <div className="stage" id="dataTab">
      <div className="dtools">
        <button className="btn solid" onClick={() => fileRef.current.click()}>⬆ Upload Excel / CSV</button>
        <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={onFile} />
        {book && book.SheetNames.length > 1 && (
          <select
            aria-label="Sheet"
            value={sheet}
            onChange={(e) => { setSheet(e.target.value); readSheet(book, e.target.value); }}
          >
            {book.SheetNames.map((n) => <option key={n}>{n}</option>)}
          </select>
        )}
        {/* <select
          aria-label="Sample data"
          value=""
          onChange={(e) => {
            const k = e.target.value;
            if (k && window.confirm('Replace the existing data?')) {
              editor.update({ source: 'Sample data' });
              editor.setRows(structuredClone(SAMPLE[k]));
            }
          }}
        >
          <option value="">Choose sample data…</option>
          {Object.keys(SAMPLE).map((k) => <option key={k}>{k}</option>)}
        </select> */}
        <button className="btn ghost" onClick={editor.addRow}>+ Row</button>
        <button className="btn ghost" onClick={editor.addCol}>+ Column</button>
        <button className="btn ghost" onClick={() => exportXlsx(viz.rows, fileName(viz))}>⬇ Excel</button>
        {viz.type === 'geomap' && (
          <>
            <button className="btn ghost" onClick={() => geoRef.current.click()}>⬆ GeoJSON</button>
            <input
              ref={geoRef} type="file" accept=".json,.geojson" hidden
              onChange={async (e) => {
                const f = e.target.files[0];
                e.target.value = '';
                if (f) editor.loadGeo(await f.text());
              }}
            />
          </>
        )}
      </div>
      <p className="hint">Click a cell to edit it. You can also copy from Excel and paste into any cell. Use × to delete a row/column.</p>
      <DataGrid
        viz={viz}
        onCell={editor.setCell}
        onPaste={editor.pasteCells}
        onDeleteRow={editor.deleteRow}
        onDeleteCol={editor.deleteCol}
      />
    </div>
  );
}

