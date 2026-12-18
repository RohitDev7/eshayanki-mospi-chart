/* Chart height and the panel layout (one panel per value column for single-series charts). */
import { FUNNEL, HORIZ, NOPANEL, SINGLE } from './constants/chartTypes.js';
import { numCols } from './helpers/numbers.js';

export function panelCols(v) {
  if (!SINGLE.includes(v.type) || NOPANEL.includes(v.type)) return [];
  const n = numCols(v.rows),
    w = v.rows[0].length;
  return v.y.filter((i) => i < w && i !== v.x && n.includes(i)).slice(0, 6);
}
export function panelHeight(v) {
  const pv = { ...v, _panel: true, legend: false };
  if (HORIZ.includes(v.type) || FUNNEL.includes(v.type)) return vizHeight(pv);
  return v.type === 'india' || v.type === 'tilemap' || v.type === 'geomap'
    ? 520
    : Math.max(380, Math.min(v.height, 560));
}
export function vizHeight(v) {
  let h = v.height;
  const pc = v._panel ? [] : panelCols(v);
  if (pc.length > 1) {
    const nc = Math.min(pc.length, 3);
    return Math.min(110 + Math.ceil(pc.length / nc) * (panelHeight(v) + 14), FUNNEL.includes(v.type) ? 12000 : 4800);
  }
  if (HORIZ.includes(v.type)) {
    const n = Math.max(0, (v.rows || []).slice(1).filter((r) => r.some((c) => c !== '' && c != null)).length);
    const per =
      v.type === 'heatmap' || v.type === 'heatTable'
        ? 30
        : v.type === 'barStack' || v.type === 'barPct'
          ? 26
          : v.type === 'dumbbell'
            ? 28
            : 24;
    h = Math.max(h, (v.legend ? 170 : 140) + n * per);
  }
  if (FUNNEL.includes(v.type)) {
    /* space for every row: no state is hidden */
    const n = Math.max(0, (v.rows || []).slice(1).filter((r) => r.some((c) => c !== '' && c != null)).length);
    h = Math.max(h, (v._panel ? 120 : 170) + n * 30);
  }
  if (['pie', 'donut', 'halfDonut', 'radial', 'polar', 'treemap', 'sunburst'].includes(v.type)) {
    /* many slices / rings need more room */
    const n = Math.max(0, (v.rows || []).slice(1).filter((r) => r.some((c) => c !== '' && c != null)).length);
    if (n > 10) h = Math.max(h, Math.min(380 + n * 14, 1100));
  }
  if (v.type === 'india' || v.type === 'tilemap' || v.type === 'geomap') h = Math.max(h, 640);
  if (v.type === 'bar3d' || v.type === 'surface3d') h = Math.max(h, 560);
  return Math.min(h, FUNNEL.includes(v.type) ? 6000 : 2400);
}
