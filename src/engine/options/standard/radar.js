/* Radar chart. */
import { num } from '../../helpers/numbers.js';

export function radarOption(ctx) {
  const { v, o, head, body, ys, x, mute, line } = ctx;

  const max = Math.max(1, ...body.flatMap((r) => ys.map((i) => num(r[i]) ?? 0)));
  o.radar = {
    center: ['50%', '60%'],
    radius: '55%',
    indicator: x.map((n) => ({ name: n, max })),
    axisName: { color: mute },
    splitLine: { lineStyle: { color: line } },
    splitArea: { show: false },
  };
  o.series = [
    {
      type: 'radar',
      data: ys
        .slice(0, 8)
        .map((i) => ({ name: String(head[i]), value: body.map((r) => num(r[i]) ?? 0), label: { show: v.labels } })),
    },
  ];
  return o;
}
