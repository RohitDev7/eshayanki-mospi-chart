/* Bubble chart and parallel coordinates. */
import { esc } from '../../../utils/helpers.js';
import { num } from '../../helpers/numbers.js';

export function bubble(ctx) {
  const { v, o, col, head, body, n, ys, val, ax, xy, noLeg } = ctx;
  noLeg();
  const a = n.includes(v.x) ? v.x : n[0],
    r = n.filter((i) => i !== a),
    b = r.includes(ys[0]) ? ys[0] : r[0],
    c = ys.find((i) => i !== a && i !== b) ?? r.find((i) => i !== b),
    m = Math.max(...val(c)) || 1;
  xy(ax('value', head[a], { scale: true }), ax('value', head[b], { scale: true }), [
    {
      type: 'scatter',
      data: body.map((q, i) => ({
        name: String(q[0]),
        value: [num(q[a]), num(q[b]), num(q[c])],
        itemStyle: { color: col[i % col.length], opacity: 0.75 },
      })),
      symbolSize: (q) => 8 + 42 * Math.sqrt(Math.abs(q[2]) / m),
      label: { show: v.labels, formatter: '{b}' },
    },
  ]);
  o.tooltip.formatter = (p) =>
    esc(p.name) +
    '<br>' +
    esc(head[a]) +
    ': ' +
    p.value[0] +
    '<br>' +
    esc(head[b]) +
    ': ' +
    p.value[1] +
    '<br>' +
    esc(head[c]) +
    ': ' +
    p.value[2];
}

export function parallel(ctx) {
  const { o, mute, col, head, body, n, ys, val, top, noLeg } = ctx;
  noLeg();
  const cols = ys.length > 1 ? ys : n;
  o.parallelAxis = cols.map((c, i) => ({
    dim: i,
    name: String(head[c]),
    min: Math.floor(Math.min(...val(c)) * 0.95),
    max: Math.ceil(Math.max(...val(c)) * 1.05),
    nameTextStyle: { color: mute },
    axisLabel: { color: mute },
  }));
  o.parallel = { left: 50, right: 60, top: top + 10, bottom: 50 };
  o.series = body
    .slice(0, 200)
    .map((r, i) => ({
      type: 'parallel',
      name: String(r[0]),
      lineStyle: { width: 2, color: col[i % col.length] },
      data: [cols.map((c) => num(r[c]))],
    }));
}
