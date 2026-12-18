/* Data shape helpers for flow charts (sankey, chord, network ...). */
import { num, numCols } from './numbers.js';

export const isFlow = (rows) => {
  const n = numCols(rows);
  return rows[0].length >= 3 && n.includes(2) && !n.includes(1);
};
/* Source/Target/Value as is; otherwise: category column -> each selected value column (wide table becomes links) */
export function flowBody(rows, ys, x) {
  if (isFlow(rows)) return rows.slice(1);
  const n = numCols(rows),
    sx = n.includes(x) ? rows[0].findIndex((_, i) => !n.includes(i)) : x,
    cols = (ys && ys.length ? ys : n).filter((i) => i !== sx && n.includes(i)),
    out = [];
  rows.slice(1).forEach((r) =>
    cols.forEach((c) => {
      const q = num(r[c]);
      if (q && r[sx] !== '' && r[sx] != null) out.push([String(r[sx]), String(rows[0][c]), q]);
    }),
  );
  return out;
}
