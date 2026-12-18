/* Box plot, violin, ridgeline, density and KDE. */
import { kde, num, qt, sorted } from '../../helpers/numbers.js';

/* box / violin / ridge / density / kde */
export function distribution(ctx) {
  const { v, o, T, mute, surf, col, head, body, n, ys, H, top, ax, xy, noLeg } = ctx;
  const cols = (ys.length ? ys : n).slice(0, 8),
    G = cols.map((c) => body.map((r) => num(r[c])).filter((q) => q != null)),
    names = cols.map((c) => String(head[c])),
    all = G.flat(),
    r0 = Math.min(...all),
    r1 = Math.max(...all),
    p = (r1 - r0) * 0.15 || 1,
    lo = r0 - p,
    hi = r1 + p;
  if (T === 'box') {
    noLeg();
    xy(ax('category', v.xLabel, { data: names }), ax('value', v.yLabel, { scale: true }), [
      {
        type: 'boxplot',
        data: G.map((g, i) => {
          const s = sorted(g);
          return {
            value: [s[0], qt(s, 0.25), qt(s, 0.5), qt(s, 0.75), s[s.length - 1]],
            itemStyle: { color: col[i % col.length] + '55', borderColor: col[i % col.length], borderWidth: 2 },
          };
        }),
      },
    ]);
  } else if (T === 'violin') {
    noLeg();
    const K = G.map((g) => kde(g, lo, hi)),
      m = Math.max(...K.flat().map((q) => q[1]));
    xy(ax('category', v.xLabel, { data: names }), ax('value', v.yLabel, { min: Math.floor(lo), max: Math.ceil(hi) }), [
      {
        type: 'custom',
        data: G.map((g, i) => [i, qt(sorted(g), 0.5)]),
        encode: { x: 0, y: 1 },
        renderItem: (q, api) => {
          const i = api.value(0),
            bw = api.size([1, 0])[0] * 0.42,
            L = K[i].map(([y, d]) => {
              const c = api.coord([i, y]);
              return [c[0] - (d / m) * bw, c[1]];
            }),
            Rr = K[i]
              .map(([y, d]) => {
                const c = api.coord([i, y]);
                return [c[0] + (d / m) * bw, c[1]];
              })
              .reverse(),
            md = api.coord([i, api.value(1)]);
          return {
            type: 'group',
            children: [
              { type: 'polygon', shape: { points: [...L, ...Rr] }, style: { fill: col[i % col.length], opacity: 0.7 } },
              { type: 'circle', shape: { cx: md[0], cy: md[1], r: 5 }, style: { fill: '#fff', stroke: '#111' } },
            ],
          };
        },
      },
    ]);
  } else if (T === 'ridge') {
    noLeg();
    const K = G.map((g) => kde(g, lo, hi)),
      m = Math.max(...K.flat().map((q) => q[1])),
      h = (H - top - 60) / (G.length + 0.8);
    o.grid = [];
    o.xAxis = [];
    o.yAxis = [];
    o.series = [];
    K.forEach((k, i) => {
      o.grid.push({ left: 90, right: 24, top: top + i * h, height: h * 1.7 });
      o.xAxis.push({
        gridIndex: i,
        type: 'value',
        min: lo,
        max: hi,
        show: i === K.length - 1,
        axisLabel: { color: mute, formatter: (q) => q.toFixed(0) },
        splitLine: { show: false },
      });
      o.yAxis.push({
        gridIndex: i,
        type: 'value',
        max: m,
        axisLabel: { show: false },
        splitLine: { show: false },
        name: names[i],
        nameLocation: 'start',
        nameRotate: 0,
        nameTextStyle: { color: mute, align: 'right', padding: [-12, 6, 0, 0] },
      });
      o.series.push({
        type: 'line',
        xAxisIndex: i,
        yAxisIndex: i,
        data: k,
        symbol: 'none',
        smooth: true,
        z: i + 2,
        lineStyle: { color: surf, width: 2 },
        areaStyle: { color: col[i % col.length], opacity: 0.9 },
      });
    });
  } else {
    const s = G.map((g, i) => ({
      type: 'line',
      name: names[i],
      symbol: 'none',
      smooth: true,
      data: kde(g, lo, hi, 90),
      areaStyle: T === 'density' ? { opacity: 0.3 } : undefined,
      lineStyle: { width: T === 'kde' ? 3 : 2 },
    }));
    if (T === 'kde')
      G.forEach((g, i) =>
        s.push({
          type: 'scatter',
          name: names[i],
          symbol: 'rect',
          symbolSize: [1.5, 10],
          itemStyle: { color: col[i % col.length] },
          data: g.map((q) => [q, 0]),
        }),
      );
    xy(ax('value', v.xLabel, { min: Math.floor(lo), max: Math.ceil(hi) }), ax('value', 'Density'), s);
  }
}
