/* Gantt and timeline. */
import { esc } from '../../../utils/helpers.js';
import { date, num } from '../../helpers/numbers.js';

/* gantt + timeline */
export function ganttTimeline(ctx) {
  const { v, o, T, mute, line, col, body, n, ax, xy, noLeg } = ctx;
  noLeg();
  const isDt = body.length > 0 && date(body[0][1]) != null && !n.includes(1),
    nn = n.filter((i) => i !== v.x);
  const d = (
    isDt
      ? body.map((r, i) => [date(r[1]), date(r[2]) ?? date(r[1]), i])
      : body.map((r, i) => (nn.length > 1 ? [num(r[nn[0]]) ?? 0, num(r[nn[1]]) ?? 0, i] : [0, num(r[nn[0]]) ?? 0, i]))
  ).filter((q) => q[0] != null && q[1] != null);
  const f = (t) =>
      isDt
        ? new Date(t).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })
        : String(+(+t).toFixed(2)),
    lab_ = (r) => String(r[isDt ? 0 : v.x]);
  xy(
    ax(isDt ? 'time' : 'value', '', { min: Math.min(...d.map((q) => q[0])), max: Math.max(...d.map((q) => q[1])) }),
    ax('category', '', { data: body.map(lab_), inverse: true, axisLabel: { show: T === 'gantt', color: mute } }),
    [
      {
        type: 'custom',
        data: d,
        encode: { x: [0, 1], y: 2 },
        renderItem: (p, api) => {
          const i = api.value(2),
            a = api.coord([api.value(0), i]),
            b = api.coord([api.value(1), i]),
            c = col[i % col.length];
          return T === 'gantt'
            ? {
                type: 'rect',
                shape: { x: a[0], y: a[1] - 10, width: Math.max(3, b[0] - a[0]), height: 20, r: 5 },
                style: { fill: c },
              }
            : {
                type: 'group',
                children: [
                  { type: 'line', shape: { x1: p.coordSys.x, y1: a[1], x2: a[0], y2: a[1] }, style: { stroke: line } },
                  { type: 'circle', shape: { cx: a[0], cy: a[1], r: 8 }, style: { fill: c } },
                  {
                    type: 'text',
                    style: {
                      text: lab_(body[i]) + ' · ' + f(api.value(0)),
                      x: a[0] > p.coordSys.x + p.coordSys.width / 2 ? a[0] - 14 : a[0] + 14,
                      y: a[1],
                      align: a[0] > p.coordSys.x + p.coordSys.width / 2 ? 'right' : 'left',
                      verticalAlign: 'middle',
                      fill: mute,
                    },
                  },
                ],
              };
        },
      },
    ],
  );
  o.tooltip.formatter = (p) => esc(lab_(body[p.value[2]])) + '<br>' + f(p.value[0]) + ' → ' + f(p.value[1]);
}
