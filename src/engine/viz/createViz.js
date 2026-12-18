/* Creates a new chart (viz object) of a given type with demo data. */
import { SAMPLE } from '../../data/sampleData.js';
import { uid } from '../../utils/helpers.js';
import { NOPANEL, SINGLE, TYPES } from '../constants/chartTypes.js';
import { numCols } from '../helpers/numbers.js';

/* the chart with its title, sample data and default look */
function baseViz(type) {
  const t = TYPES.find((t) => t[0] === type) || TYPES[0],
    rows = structuredClone(SAMPLE[t[3]]);
  const single = ['pie', 'donut', 'treemap', 'tilemap', 'geomap'].includes(t[0]);
  const y = t[0] === 'scatter' ? [2] : single ? [1] : rows[0].map((_, i) => i).slice(1);
  return {
    id: uid(),
    name: t[1],
    type: t[0],
    rows,
    x: t[0] === 'scatter' ? 1 : 0,
    y,
    title: t[1] + ' (demo data)',
    subtitle: 'Illustrative data, not official statistics',
    xLabel: rows[0][t[0] === 'scatter' ? 1 : 0],
    yLabel: single ? '' : t[0] === 'scatter' ? rows[0][2] : 'Value',
    source: 'Sample data',
    palette: 'MoSPI Navy',
    legend: true,
    labels: true,
    grid: true,
    sort: 'none',
    height: 480,
    unit: '',
    dark: false,
    published: false,
  };
}

/* then adjusted for the type (single value, distributions, bubble, parallel, dumbbell ...) */
export function createViz(type) {
  const v = baseViz(type),
    t = v.type,
    n = numCols(v.rows);
  const nx = n.filter((i) => i !== v.x);
  if (SINGLE.includes(t)) v.y = t === 'sunburst' ? [2] : NOPANEL.includes(t) ? [nx[0]] : nx.slice(0, 6);
  if (['box', 'violin', 'ridge', 'density', 'kde', 'histogram'].includes(t)) {
    v.y = t === 'histogram' ? [0] : [0, 1, 2, 3];
    v.xLabel = t === 'box' || t === 'violin' ? 'Group' : 'Value';
    v.yLabel = t === 'box' || t === 'violin' ? 'Value' : t === 'histogram' ? 'Count' : 'Density';
  }
  if (['bubble', 'contour'].includes(t)) {
    v.x = 1;
    v.y = [2, 3];
    v.xLabel = v.rows[0][1];
    v.yLabel = v.rows[0][2];
  }
  if (t === 'parallel') v.y = [1, 2, 3];
  if (['dumbbell', 'compare', 'dual', 'bullet'].includes(t)) {
    v.y = nx.slice(0, 2);
  }
  return v;
}
