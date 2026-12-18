/* Sunburst, half donut, radial bars, polar, gauge, funnel and pyramid. */
import { esc } from '../../../utils/helpers.js';
import { num } from '../../helpers/numbers.js';

export function sunburst(ctx) {
  const { o, surf, head, body, n, ys, small, noLeg, pairs } = ctx;
  noLeg();
  const two_ = !n.includes(1) && head.length > 2;
  let data;
  if (two_) {
    const m = new Map();
    body.forEach((r) => {
      if (!m.has(r[0])) m.set(r[0], []);
      m.get(r[0]).push({ name: String(r[1]), value: num(r[ys[0]]) ?? 0 });
    });
    data = [...m].map(([name, children]) => ({ name: String(name), children }));
  } else data = pairs();
  o.series = [
    {
      type: 'sunburst',
      data,
      center: ['50%', '57%'],
      radius: ['12%', small ? '60%' : '72%'],
      itemStyle: { borderColor: surf, borderWidth: 2 },
      label: { minAngle: 10, rotate: 'radial' },
    },
  ];
}

export function halfDonut(ctx) {
  const { v, o, mute, surf, ranked } = ctx;
  o.series = [
    {
      type: 'pie',
      radius: ['50%', '85%'],
      center: ['50%', '78%'],
      startAngle: 180,
      endAngle: 360,
      data: ranked(),
      itemStyle: { borderColor: surf, borderWidth: 2 },
      label: { color: mute, formatter: v.labels ? '{b}: {c}' : '{b}' },
    },
  ];
}

/* radial bars + polar */
export function radialPolar(ctx) {
  const { v, o, T, mute, line, col, noLeg, ranked } = ctx;
  noLeg();
  const d = ranked();
  o.polar = { center: ['50%', '58%'], radius: [T === 'radial' ? '18%' : 0, '70%'] };
  if (T === 'radial') {
    o.angleAxis = {
      max: Math.ceil(d[0].value * 1.3),
      startAngle: 90,
      axisLabel: { color: mute },
      splitLine: { lineStyle: { color: line } },
    };
    o.radiusAxis = { type: 'category', data: d.map((i) => i.name), inverse: true, axisLabel: { color: mute }, z: 10 };
  } else {
    o.angleAxis = { type: 'category', data: d.map((i) => i.name), axisLabel: { color: mute } };
    o.radiusAxis = { axisLabel: { color: mute }, splitLine: { lineStyle: { color: line } } };
  }
  o.series = [
    {
      type: 'bar',
      coordinateSystem: 'polar',
      roundCap: T === 'radial',
      data: d.map((i, k) => ({ value: i.value, itemStyle: { color: col[k % col.length] } })),
      label: { show: v.labels },
    },
  ];
}

export function gauge(ctx) {
  const { v, o, mute, ys, x, val, noLeg } = ctx;
  noLeg();
  const a = val(ys[0]),
    m = a[0] || 0,
    max = Math.max(100, ...a);
  o.series = [
    {
      type: 'gauge',
      max,
      center: ['50%', '62%'],
      radius: '72%',
      progress: { show: true, width: 18 },
      axisLine: { lineStyle: { width: 18 } },
      axisLabel: { color: mute, distance: 24 },
      pointer: { width: 5 },
      detail: {
        valueAnimation: true,
        fontSize: 28,
        color: mute,
        offsetCenter: [0, '42%'],
        formatter: (q) => q + (v.unit || ''),
      },
      title: { color: mute, offsetCenter: [0, '70%'] },
      data: [{ value: m, name: x[0] + ' (first row)' }],
    },
  ];
}

/* funnel + pyramid */
export function funnel(ctx) {
  const { o, T, mute, line, surf, small, top, noLeg, ranked, vfmt } = ctx;
  noLeg();
  const d = ranked(); /* all rows/states are shown, no limit or hiding */
  o.series = [
    {
      type: 'funnel',
      sort: T === 'funnel' ? 'descending' : 'ascending',
      minSize: T === 'funnel' ? '8%' : '0%',
      left: '4%',
      width: small ? '42%' : '52%',
      top,
      bottom: 44,
      gap: 2,
      data: d,
      label: {
        show: true,
        color: mute,
        position: 'right',
        fontSize: 12,
        formatter: (p) => p.name + ': ' + vfmt(p.value),
      },
      labelLine: { show: true, length: 12, lineStyle: { color: line } },
      labelLayout: { hideOverlap: false },
      itemStyle: { borderColor: surf },
    },
  ];
  o.tooltip = { trigger: 'item', confine: true, formatter: (p) => esc(p.name) + ': <b>' + vfmt(p.value) + '</b>' };
}
