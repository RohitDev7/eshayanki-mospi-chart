/* Builds a chart from an uploaded / pasted table, and recommends chart types for it. */
import { NOPANEL, SINGLE } from '../constants/chartTypes.js';
import { TILES, norm } from '../helpers/geo.js';
import { num, numCols } from '../helpers/numbers.js';
import { createViz } from './createViz.js';

export function vizFromRows(rows, type, name) {
  const n = numCols(rows),
    x = rows[0].map((_, i) => i).find((i) => !n.includes(i)) ?? 0;
  let y = n.filter((i) => i !== x);
  if (!y.length) y = [x ? 0 : 1];
  y = SINGLE.includes(type)
    ? NOPANEL.includes(type)
      ? [y[0]]
      : y.slice(0, 6)
    : y.slice(0, type === 'pyramid' ? 2 : 8);
  /* text columns with few repeating values (e.g. Sector: Rural / Urban / Combined) become filter buttons */
  const body = rows.slice(1),
    filters = rows[0]
      .map((h, i) => ({ h: String(h), i, vals: body.map((r) => r[i]).filter((c) => c !== '' && c != null) }))
      .filter(
        (c) =>
          c.h &&
          c.i !== x &&
          !n.includes(c.i) &&
          new Set(c.vals).size >= 2 &&
          new Set(c.vals).size <= 10 &&
          new Set(c.vals).size < c.vals.length / 2,
      )
      .map((c) => c.h);
  return {
    ...createViz(type),
    name,
    title: name,
    subtitle: '',
    source: name,
    rows,
    x,
    y,
    filters,
    switcher: filters.length > 0 && n.filter((i) => i !== x).length > 1,
    xLabel: String(rows[0][x]),
    yLabel: y.length === 1 ? String(rows[0][y[0]]) : 'Value',
  };
}
export function recommend(rows) {
  const n = numCols(rows),
    x = rows[0].map((_, i) => i).find((i) => !n.includes(i)) ?? 0,
    ys = n.filter((i) => i !== x).length;
  const b = rows.slice(1),
    time = b
      .slice(0, 20)
      .every((r) => /(19|20)\d\d|^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|q[1-4])/i.test(String(r[x])));
  const states = b.filter((r) => Object.keys(TILES).some((s) => norm(s) === norm(r[x]))).length;
  const out = [];
  if (states >= 5) out.push('india', 'rankedBar', 'tilemap');
  if (time) out.push('line', 'column', 'area');
  else out.push('bar', 'column');
  if (ys > 1) out.push('columnStack', 'barPct', 'combo');
  else if (b.length <= 12) out.push('donut', 'pie');
  if (n.length >= 2) out.push('scatter');
  out.push('line', 'treemap', 'smooth');
  const neg = b.some((r) => n.some((i) => i !== x && num(r[i]) < 0));
  return [...new Set(out)].filter((t) => !neg || !['barPct', 'donut', 'pie', 'treemap'].includes(t)).slice(0, 9);
}
