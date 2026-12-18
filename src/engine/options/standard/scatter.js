/* Scatter plot. */
import { esc } from '../../../utils/helpers.js';
import { num } from '../../helpers/numbers.js';
import { makeAxis } from '../axis.js';

/* scatter plot */
export function scatterOption(ctx) {
  const { v, o, head, body, ys, x, top } = ctx;
  const axis = makeAxis(ctx);
  o.grid = { left: 36, right: 24, top, bottom: v.source ? 56 : 40, containLabel: true };

  const textX = body.some((r) => num(r[v.x]) == null);
  o.xAxis = { type: textX ? 'category' : 'value', scale: true, data: textX ? x : undefined, ...axis(v.xLabel, 30) };
  o.yAxis = { type: 'value', scale: true, ...axis(v.yLabel, 42) };
  o.series = ys
    .slice(0, 8)
    .map((i) => ({
      type: 'scatter',
      name: String(head[i]),
      symbolSize: 11,
      data: body.map((r) => ({ name: String(r[0]), value: [textX ? String(r[v.x]) : num(r[v.x]), num(r[i])] })),
      label: { show: v.labels, formatter: '{b}', position: 'top' },
    }));
  o.tooltip.formatter = (p) =>
    esc(p.name) + ' (' + esc(p.seriesName) + ')<br>' + esc(p.value[0]) + ' , <b>' + esc(p.value[1]) + '</b>';
  return o;
}
