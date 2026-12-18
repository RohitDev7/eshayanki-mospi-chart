/* Dual axis, pareto, control chart and stream graph. */

/* dual axis */
export function dual(ctx) {
  const { v, col, head, two, x, val, ax, grid, xy } = ctx;
  const [a, b] = two();
  xy(
    ax('category', v.xLabel, { data: x }),
    [ax('value', head[a], { scale: false }), ax('value', head[b], { scale: true, splitLine: { show: false } })],
    [
      { type: 'bar', name: head[a], data: val(a), barMaxWidth: 34 },
      { type: 'line', name: head[b], yAxisIndex: 1, data: val(b), symbolSize: 8, itemStyle: { color: col[2] } },
    ],
    { tooltip: { trigger: 'axis', confine: true }, grid: { ...grid, right: 50 } },
  );
}

/* pareto */
export function pareto(ctx) {
  const { v, col, head, ys, ax, grid, xy, noLeg, lab, pairs } = ctx;
  noLeg();
  const d = pairs().sort((a, b) => b.value - a.value),
    tot = d.reduce((s, i) => s + i.value, 0) || 1;
  let c = 0;
  xy(
    ax('category', v.xLabel, { data: d.map((i) => i.name) }),
    [ax('value', v.yLabel), ax('value', 'Cumulative %', { max: 100, splitLine: { show: false } })],
    [
      { type: 'bar', name: head[ys[0]], data: d.map((i) => i.value), label: { ...lab, position: 'top' } },
      {
        type: 'line',
        name: 'Cumulative %',
        yAxisIndex: 1,
        data: d.map((i) => +(((c += i.value) / tot) * 100).toFixed(1)),
        symbolSize: 8,
        itemStyle: { color: col[2] },
      },
    ],
    { tooltip: { trigger: 'axis', confine: true }, grid: { ...grid, right: 50 } },
  );
}

/* control chart */
export function control(ctx) {
  const { v, mute, col, head, ys, x, val, ax, xy, noLeg, lab } = ctx;
  const a = val(ys[0]),
    m = a.reduce((s, q) => s + q, 0) / a.length,
    mr = a.slice(1).reduce((s, q, i) => s + Math.abs(q - a[i]), 0) / Math.max(1, a.length - 1),
    u = m + 2.66 * mr,
    l = m - 2.66 * mr;
  noLeg();
  xy(
    ax('category', v.xLabel, { data: x }),
    ax('value', head[ys[0]], {
      scale: true,
      min: Math.floor(Math.min(l, ...a) - 1),
      max: Math.ceil(Math.max(u, ...a) + 1),
    }),
    [
      {
        type: 'line',
        symbolSize: 9,
        data: a.map((q) => ({ value: q, itemStyle: { color: q > u || q < l ? '#e34948' : col[0] } })),
        label: lab,
        markLine: {
          symbol: 'none',
          label: { formatter: (p) => p.name + ' ' + (+p.value).toFixed(1), color: mute, position: 'insideEndTop' },
          data: [
            { name: 'UCL', yAxis: u, lineStyle: { color: '#e34948' } },
            { name: 'Mean', yAxis: m, lineStyle: { color: mute } },
            { name: 'LCL', yAxis: l, lineStyle: { color: '#e34948' } },
          ],
        },
      },
    ],
  );
}

/* stream graph */
export function stream(ctx) {
  const { o, mute, head, ys, x, val, top } = ctx;
  const cols = ys.slice(0, 8);
  o.singleAxis = { type: 'category', data: x, boundaryGap: false, top, bottom: 50, axisLabel: { color: mute } };
  o.series = [
    {
      type: 'themeRiver',
      data: cols.flatMap((c) => val(c).map((q, i) => [i, Math.abs(q), String(head[c])])),
      label: { show: false },
      emphasis: { focus: 'series' },
    },
  ];
  o.tooltip = { trigger: 'axis', confine: true };
}
