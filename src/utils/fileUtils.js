import * as XLSX from 'xlsx';
import { num, numCols } from '../engine/index.js';
import { isDate } from './helpers.js';

export { XLSX };

/* file/paste -> rows (removes title rows above the header and empty columns) */
export async function readBook(f) {
  return XLSX.read(
    await f.arrayBuffer(),
    f.name.toLowerCase().endsWith('.csv') ? { type: 'array', raw: true, codepage: 65001 } : { type: 'array' }
  );
}

export function cleanRows(rows) {
  const full = (c) => String(c ?? '').trim() !== '';
  rows = rows.filter((r) => r.some(full));
  if (!rows.length) return [];
  const wide = Math.max(...rows.map((r) => r.filter(full).length));
  const h = rows.findIndex((r) => r.filter(full).length >= Math.max(2, Math.ceil(wide / 2)));
  if (h < 0) return [];
  rows = rows.slice(h);
  const w = Math.max(...rows.map((r) => r.length));
  const keep = [...Array(w).keys()].filter((i) => rows.some((r) => full(r[i])));
  const seen = {};
  return rows.map((r, j) =>
    keep.map((i) => {
      if (j) return r[i] ?? '';
      const n = String(r[i] ?? '').trim() || 'Column ' + (i + 1);
      seen[n] = (seen[n] || 0) + 1;
      return seen[n] > 1 ? n + ' (' + seen[n] + ')' : n;
    })
  );
}

export const sheetRows = (wb, n) =>
  cleanRows(XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '', raw: false }));

export function textRows(t) {
  t = t.replace(/\r/g, '').trim();
  if (t.includes('\t')) return cleanRows(t.split('\n').map((l) => l.split('\t')));
  const wb = XLSX.read(t, { type: 'string', raw: true });
  return sheetRows(wb, wb.SheetNames[0]);
}

export function columnType(rows, i, nums) {
  const s = rows
    .slice(1, 40)
    .map((r) => r[i])
    .filter((v) => v !== '' && v != null);
  return nums.includes(i) ? 'n' : s.length && s.filter(isDate).length > s.length * 0.5 ? 'd' : 't';
}

/* sheets {name: rows} -> {name: {rows, cols:[{name, idx, type}]}} */
export function buildSheets(sheets) {
  const out = {};
  for (const [n, rows] of Object.entries(sheets)) {
    if (rows.length < 2 || rows[0].length < 2) continue;
    const nums = numCols(rows);
    out[n] = { rows, cols: rows[0].map((h, i) => ({ name: h, idx: i, type: columnType(rows, i, nums) })) };
  }
  return out;
}

export function retype(sh) {
  const nums = numCols(sh.rows);
  sh.cols.forEach((x) => (x.type = columnType(sh.rows, x.idx, nums)));
}

export function exportXlsx(rows, name) {
  const b = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    b,
    XLSX.utils.aoa_to_sheet(rows.map((r, i) => r.map((c) => (i && num(c) != null ? num(c) : c)))),
    'Data'
  );
  XLSX.writeFile(b, name + '.xlsx');
}

/* build the "file" object used by the app */
export function makeFile(name, sheets, active) {
  const out = buildSheets(sheets);
  const names = Object.keys(out);
  if (!names.length) return null;
  const act = out[active] ? active : names.find((n) => n !== 'Read_Me') || names[0];
  return {
    name,
    sheets: out,
    active: act,
    checked: Object.fromEntries(
      names.map((n) => [n, Object.fromEntries(out[n].cols.slice(0, 12).map((c) => [c.name, 1]))])
    ),
  };
}

/* the selected columns of the active sheet -> rows (header + body) */
export function selectedRows(file) {
  const sh = file.sheets[file.active];
  const c = file.checked[file.active] || {};
  const cols = sh.cols.filter((x) => c[x.name]);
  return [cols.map((x) => x.name), ...sh.rows.slice(1).map((r) => cols.map((x) => r[x.idx] ?? ''))];
}
