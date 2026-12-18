/* 3D bar and 3D surface. */
import { esc } from '../../../utils/helpers.js';
import { num } from '../../helpers/numbers.js';

/* 3D bar + 3D surface */
export function chart3d(ctx) {
  const { v, o, T, mute, head, body, n, ys, x, small, noLeg, vmap } = ctx;
  noLeg();
  const cols = (ys.length > 1 ? ys : n.filter((i) => i !== v.x)).slice(0, 12),
    d = body.flatMap((r, j) => cols.map((c, i) => [i, j, num(r[c]) ?? 0])),
    a = d.map((q) => q[2]),
    lo = Math.min(...a),
    hi = Math.max(...a),
    surface = T === 'surface3d';
  const cat = (data) => ({ type: 'category', data, name: '', axisLabel: { color: mute } });
  Object.assign(o, {
    grid3D: {
      top: 50,
      bottom: 30,
      boxWidth: 110,
      boxHeight: 70,
      boxDepth: Math.max(80, Math.min(240, body.length * 5)),
      viewControl: { alpha: 22, beta: 35, distance: small ? 380 : 300, autoRotate: !!v.rotate },
      light: { main: { intensity: 1.1 }, ambient: { intensity: 0.4 } },
    },
    xAxis3D: surface
      ? {
          type: 'value',
          min: 0,
          max: cols.length - 1,
          name: '',
          axisLabel: { color: mute, formatter: (q) => String(head[cols[q]] ?? '') },
        }
      : cat(cols.map((c) => String(head[c]))),
    yAxis3D: surface
      ? {
          type: 'value',
          min: 0,
          max: body.length - 1,
          name: '',
          axisLabel: { color: mute, formatter: (q) => x[q] ?? '' },
        }
      : cat(x),
    zAxis3D: { type: 'value', scale: surface, name: v.yLabel, axisLabel: { color: mute } },
    visualMap: vmap(lo, hi, { dimension: 2, orient: 'vertical', left: 'auto', right: 14 }),
    tooltip: {
      formatter: (p) => esc(x[p.value[1]]) + ' · ' + esc(head[cols[p.value[0]]]) + ': <b>' + p.value[2] + '</b>',
    },
    series: [
      surface
        ? {
            type: 'surface',
            data: d,
            dataShape: [body.length, cols.length],
            wireframe: { show: true },
            shading: 'color',
          }
        : {
            type: 'bar3D',
            data: d.map((q) => ({ value: q })),
            shading: 'lambert',
            bevelSize: 0.2,
            label: { show: v.labels },
          },
    ],
  });
}
