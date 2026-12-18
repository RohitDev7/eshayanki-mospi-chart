/* Shared values for the option builders (columns, colours, sizes, small helpers). */
import { MAP_RAMP, PALETTES } from '../constants/palettes.js';
import { num, numCols } from '../helpers/numbers.js';

/* standard charts */
export function baseContext(v, w) {
  const head = v.rows[0] || [],
    body = v.rows.slice(1).filter((r) => r.some((c) => c !== '' && c != null));
  let ys = v.y.filter((i) => i < head.length);
  if (!ys.length) ys = [Math.min(1, head.length - 1)];
  if (v.sort !== 'none')
    body.sort((a, b) => ((num(a[ys[0]]) ?? 0) - (num(b[ys[0]]) ?? 0)) * (v.sort === 'asc' ? 1 : -1));
  const x = body.map((r) => String(r[v.x] ?? '')),
    col = v.colors?.length ? v.colors : PALETTES[v.palette] || PALETTES['MoSPI Default'];
  const ink = v.dark ? '#ffffff' : '#0b0b0b',
    mute = v.dark ? '#c3c2b7' : '#52514e',
    line = v.dark ? '#33332f' : '#e6e5e0',
    surf = v.dark ? '#1a1a19' : '#ffffff';
  const small = w < 520,
    T = v.type,
    fz = (v.fsize || 100) / 100;
  const fmt = (n) =>
    n == null ? '-' : Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }) + (v.unit || '');
  const o = {
    color: col,
    backgroundColor: surf,
    textStyle: { fontFamily: 'system-ui,Segoe UI,sans-serif', color: mute },
    animationDuration: 500,
    title: {
      text: v.title,
      subtext: v.subtitle,
      left: 12,
      top: 8,
      textStyle: { color: ink, fontSize: small ? 15 : 19, width: w - 30, overflow: 'break' },
      subtextStyle: { color: mute, width: w - 30, overflow: 'break' },
    },
    legend: { show: v.legend, top: small ? 82 : 66, left: 12, right: 12, type: 'scroll', textStyle: { color: mute } },
    tooltip: { trigger: 'item', confine: true, valueFormatter: fmt },
    graphic: v.source
      ? [{ type: 'text', left: 12, bottom: 6, style: { text: 'Source: ' + v.source, fill: mute, fontSize: 11 } }]
      : [],
  };
  const top = v._panel ? 48 : v.legend ? (small ? 122 : 108) : 92;
  /* every row is shown as its own slice (no "Others" grouping) */
  const parts = () => body.map((r) => ({ name: String(r[v.x]), value: Math.max(0, num(r[ys[0]]) ?? 0) }));
  return { v, w, o, T, head, body, ys, x, col, ink, mute, line, surf, small, fz, fmt, top, parts };
}

/* extra charts: the standard theme option 'o' is created first, then these are added */
export function extraContext(v, w, o, T) {
  const mute = v.dark ? '#c3c2b7' : '#52514e',
    line = v.dark ? '#33332f' : '#e6e5e0',
    surf = o.backgroundColor,
    col = v.colors?.length ? v.colors : PALETTES[v.palette] || PALETTES['MoSPI Default'];
  const head = v.rows[0],
    body = v.rows.slice(1).filter((r) => r.some((c) => c !== '' && c != null)),
    n = numCols(v.rows);
  let ys = v.y.filter((i) => i < head.length && n.includes(i));
  if (!ys.length) ys = [n.find((i) => i !== v.x) ?? n[0] ?? 1];
  const two = () => (ys.length > 1 ? ys : [ys[0], n.find((i) => i !== ys[0] && i !== v.x) ?? ys[0]]);
  if (v.sort !== 'none') body.sort((a, b) => (num(a[ys[0]]) - num(b[ys[0]])) * (v.sort === 'asc' ? 1 : -1));
  const x = body.map((r) => String(r[v.x] ?? '')),
    val = (i) => body.map((r) => num(r[i]) ?? 0),
    small = w < 520,
    H = v.height;
  const top = v._panel ? 48 : v.legend ? (small ? 122 : 108) : 92;
  const ax = (type, name, extra = {}) => ({
    type,
    name,
    nameLocation: 'middle',
    nameGap: type === 'category' ? 30 : 46,
    axisLabel: extra.inverse
      ? v._panel
        ? { color: mute, hideOverlap: false, interval: 0, width: 105, overflow: 'truncate' }
        : { color: mute, hideOverlap: false, interval: 0 }
      : { color: mute, hideOverlap: true },
    axisLine: { lineStyle: { color: line } },
    splitLine: { show: v.grid && type !== 'category', lineStyle: { color: line } },
    ...extra,
  });
  const grid = { left: 36, right: 30, top, bottom: v.source ? 56 : 40, containLabel: true };
  const xy = (xa, ya, series, more = {}) =>
    Object.assign(o, { grid, xAxis: xa, yAxis: ya, series, tooltip: { trigger: 'item', confine: true } }, more);
  const noLeg = () => (o.legend.show = false);
  const lab = { show: v.labels, color: mute };
  const pairs = () => x.map((name, i) => ({ name, value: val(ys[0])[i] }));
  const vmap = (min, max, more = {}) => ({
    min,
    max,
    orient: 'horizontal',
    left: 'center',
    bottom: 20,
    itemWidth: 12,
    itemHeight: 140,
    calculable: true,
    textStyle: { color: mute },
    inRange: { color: v.colors?.length > 1 ? v.colors.slice(0, 3) : MAP_RAMP },
    ...more,
  });
  const ranked = () => pairs().sort((a, b) => b.value - a.value); /* all rows, no limit */
  const vfmt = (q) =>
    q == null || isNaN(q) ? '-' : Number(q).toLocaleString('en-IN', { maximumFractionDigits: 2 }) + (v.unit || '');
  return {
    v,
    w,
    o,
    T,
    mute,
    line,
    surf,
    col,
    head,
    body,
    n,
    ys,
    two,
    x,
    val,
    small,
    H,
    top,
    ax,
    grid,
    xy,
    noLeg,
    lab,
    pairs,
    vmap,
    ranked,
    vfmt,
  };
}
