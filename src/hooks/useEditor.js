import { useRef } from 'react';
import { NOPANEL, PALETTES, SINGLE, norm, numCols, vizFromRows } from '../engine/index.js';
import { useToast } from '../context/ToastContext.jsx';


/* keeps y (value columns) valid: never contains x, never empty */
function fixY(v) {
  const y = v.y.filter((i) => i !== v.x);
  if (y.length) return { ...v, y };
  const n = numCols(v.rows).find((i) => i !== v.x);
  return { ...v, y: [n ?? (v.x ? 0 : 1)] };
}

/* All the ways the chart settings and data can change. `setViz` is the React state setter. */
export default function useEditor(setViz) {
  const toast = useToast();
  const dirty = useRef(false); // true after the first edit (used to autosave only real changes)

  const mutate = (fn) => {
    dirty.current = true;
    setViz((v) => fn(v));
  };

  const update = (patch) => mutate((v) => ({ ...v, ...patch }));

  /* a single setting (title, palette, height ...) */
  const setKey = (k, val) =>
    mutate((v) => {
      let n = { ...v, [k]: k === 'height' ? Math.min(900, Math.max(280, +val || 480)) : val };
      if (k === 'palette') delete n.colors;
      if (k === 'dark') {
        delete n.bg;
        delete n.ink;
      }
      return n;
    });

  /* switching type: pick sensible value columns for the new chart */
  const setType = (t) =>
    mutate((v) => {
      const was = SINGLE.includes(v.type);
      const n = numCols(v.rows).filter((i) => i !== v.x);
      let y = v.y;
      if (['pyramid', 'dumbbell', 'compare', 'dual', 'bullet'].includes(t) && y.length !== 2 && n.length > 1) y = n.slice(0, 2);
      if (
        ['heatmap', 'heatTable', 'box', 'violin', 'ridge', 'density', 'kde', 'parallel', 'marimekko', 'bar3d', 'surface3d', 'stream', 'slope'].includes(t) &&
        y.length < 2 && n.length > 1
      )
        y = n.slice(0, 8);
      if (SINGLE.includes(t) && !NOPANEL.includes(t) && !was && y.length < 2 && n.length > 1) y = n.slice(0, 6);
      return { ...v, type: t, y };
    });

  const setX = (i) => mutate((v) => fixY({ ...v, x: i, xLabel: String(v.rows[0][i]) }));

  const toggleY = (i, on) =>
    mutate((v) => {
      const y = on ? [...v.y, i].sort((a, b) => a - b) : v.y.filter((k) => k !== i);
      if (!y.length) {
        toast('At least one column is required');
        return v;
      }
      return { ...v, y };
    });

  const setColor = (i, hex) =>
    mutate((v) => {
      const colors = [...(v.colors || PALETTES[v.palette])];
      colors[i] = hex;
      return { ...v, colors };
    });

  const resetColors = () =>
    mutate((v) => {
      const { colors, bg, ink, ...rest } = v;
      return rest;
    });

  const resetMapColors = () =>
    mutate((v) => {
      const { mapLow, mapHigh, mapNoData, mapBorder, mapLabel, mapLabelSize, ...rest } = v;
      return rest;
    });

  /* ----- data editing ----- */
  const setCell = (r, c, val) =>
    mutate((v) => {
      const rows = v.rows.slice();
      rows[r] = rows[r].slice();
      rows[r][c] = val;
      return { ...v, rows };
    });

  const pasteCells = (r0, c0, text) =>
    mutate((v) => {
      const m = text.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map((l) => l.split('\t'));
      let rows = v.rows.map((r) => r.slice());
      m.forEach((r, i) =>
        r.forEach((c, j) => {
          const R = r0 + i;
          const C = c0 + j;
          while (rows.length <= R) rows.push([]);
          rows[R][C] = c;
        })
      );
      const w = Math.max(...rows.map((r) => r.length));
      rows = rows.map((r) => Array.from({ length: w }, (_, i) => r[i] ?? ''));
      return fixY({ ...v, rows });
    });

  const deleteRow = (i) => mutate((v) => ({ ...v, rows: v.rows.filter((_, k) => k !== i) }));

  const deleteCol = (k) =>
    mutate((v) => {
      if (v.rows[0].length <= 2) {
        toast('2 columns are required');
        return v;
      }
      const fix = (i) => (i > k ? i - 1 : i);
      let y = v.y.filter((i) => i !== k).map(fix);
      if (!y.length) y = [1];
      return { ...v, rows: v.rows.map((r) => r.filter((_, j) => j !== k)), y, x: v.x === k ? 0 : fix(v.x) };
    });

  const addRow = () => mutate((v) => ({ ...v, rows: [...v.rows, v.rows[0].map(() => '')] }));
  const addCol = () => mutate((v) => ({ ...v, rows: v.rows.map((r, i) => [...r, i ? '' : 'New column']) }));

  /* replace the whole table (upload / sample data) */
  const setRows = (rows) => {
    if (rows.length < 2 || rows[0].length < 2) return toast('At least 2 columns and 2 rows are required');
    mutate((v) => {
      const n = vizFromRows(rows, v.type, v.name);
      return fixY({ ...v, rows, x: n.x, y: n.y, xLabel: n.xLabel, yLabel: n.yLabel });
    });
  };

  const loadGeo = (text) => {
    try {
      const g = JSON.parse(text);
      const p = g.features[0].properties;
      mutate((v) => {
        const keys = Object.keys(p).filter((k) => typeof p[k] === 'string');
        const set = new Set(v.rows.slice(1).map((r) => norm(r[v.x])));
        const score = (k) => g.features.filter((f) => set.has(norm(f.properties[k]))).length;
        const geoKey = keys.sort((a, b) => score(b) - score(a))[0];
        toast(score(geoKey) + ' regions matched the data');
        return { ...v, geo: g, geoKey };
      });
    } catch (x) {
      toast('Not a valid GeoJSON file');
    }
  };

  return { dirty, update, setKey, setType, setX, toggleY, setColor, resetColors, resetMapColors, setCell, pasteCells, deleteRow, deleteCol, addRow, addCol, setRows, loadGeo, mutate };
}
