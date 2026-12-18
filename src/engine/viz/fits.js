/* Does the table fit the chart type? (enough number columns, state names, flow shape ...) */
import { isFlow } from '../helpers/flow.js';
import { TILES, norm } from '../helpers/geo.js';
import { date, numCols } from '../helpers/numbers.js';

export const fits = (t, rows) => {
  const n = numCols(rows),
    b = rows.slice(1);
  if (['sankey', 'alluvial', 'chord', 'chordChart', 'network'].includes(t))
    return isFlow(rows) || (n.length >= 1 && rows[0].length >= 2);
  if (['candle', 'ohlc'].includes(t)) return n.length >= 1;
  if (['gantt', 'timeline'].includes(t)) return n.length >= 1 || (b.length > 0 && date(b[0][1]) != null);
  if (['india', 'tilemap'].includes(t))
    return b.some((r) => Object.keys(TILES).some((s) => r.some((c) => norm(c) === norm(s))));
  if (['dumbbell', 'compare', 'dual', 'bullet', 'scatter', 'slope', 'pyramid'].includes(t)) return n.length >= 2;
  if (['parallel', 'surface3d', 'marimekko'].includes(t)) return n.length >= 2;
  if (['bubble', 'contour'].includes(t)) return n.length >= (t === 'bubble' ? 3 : 2);
  return n.length >= 1;
};
