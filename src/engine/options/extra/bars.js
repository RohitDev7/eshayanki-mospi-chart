/* Ranked bar, lollipop, dumbbell, slope, bullet, compare A/B, waterfall, marimekko and histogram. */
import { R, num } from '../../helpers/numbers.js';

/* ranked bar + lollipop */
export function rankedBars(ctx) {
  const { v, T, mute, col, ax, xy, noLeg, ranked, vfmt } = ctx;
  noLeg();
  const d = ranked(),
    cat = ax('category', '', { data: d.map((i) => i.name), inverse: true });
  const s =
    T === 'rankedBar'
      ? [
          {
            type: 'bar',
            realtimeSort: false,
            data: d.map((i) => i.value),
            barMaxWidth: 26,
            itemStyle: { borderRadius: [0, 6, 6, 0] },
            showBackground: true,
            backgroundStyle: { color: v.dark ? '#ffffff12' : '#00000008', borderRadius: 6 },
            label: { show: true, position: 'right', color: mute, formatter: (p) => vfmt(p.value) },
          },
        ]
      : [
          { type: 'bar', data: d.map((i) => i.value), barWidth: 3 },
          {
            type: 'scatter',
            symbolSize: 14,
            data: d.map((i, k) => [i.value, k]),
            label: { show: true, color: mute, position: 'right', formatter: (p) => vfmt(p.value[0]) },
            itemStyle: { color: col[0] },
          },
        ];
  xy(ax('value', v.yLabel, v._hi != null ? { min: 0, max: Math.ceil(v._hi * 1.12) } : {}), cat, s);
}

/* dumbbell + slope */
export function dumbbellSlope(ctx) {
  const { v, T, mute, col, head, body, n, ys, two, x, val, ax, grid, xy, noLeg, lab } = ctx;

  if (T === 'dumbbell') {
    const [a, b] = two();
    xy(ax('value', v.yLabel, { scale: true }), ax('category', '', { data: x, inverse: true }), [
      {
        type: 'custom',
        silent: true,
        data: x.map((_, i) => [val(a)[i], val(b)[i], i]),
        encode: { x: [0, 1], y: 2 },
        renderItem: (p, api) => {
          const s = api.coord([api.value(0), api.value(2)]),
            e = api.coord([api.value(1), api.value(2)]);
          return {
            type: 'line',
            shape: { x1: s[0], y1: s[1], x2: e[0], y2: e[1] },
            style: { stroke: mute, lineWidth: 2 },
          };
        },
      },
      ...[a, b].map((c, k) => ({
        type: 'scatter',
        name: head[c],
        symbolSize: 14,
        itemStyle: { color: col[k] },
        data: val(c).map((d, i) => [d, i]),
        label: { ...lab, position: 'top', formatter: (p) => p.value[0] },
      })),
    ]);
  } else {
    const f = body[0],
      l = body[body.length - 1],
      cols = ys.length > 1 ? ys : n.filter((i) => i !== v.x);
    noLeg();
    xy(
      ax('category', '', { data: [String(f[v.x]), String(l[v.x])], boundaryGap: true }),
      ax('value', v.yLabel, { scale: true }),
      cols
        .slice(0, 8)
        .map((c) => ({
          type: 'line',
          name: head[c],
          symbolSize: 10,
          data: [num(f[c]), num(l[c])],
          endLabel: { show: true, formatter: '{a}', color: mute },
        })),
      { grid: { ...grid, right: 100 } },
    );
  }
}

/* bullet */
export function bullet(ctx) {
  const { v, col, head, two, x, val, ax, xy, lab } = ctx;
  const [a, b] = two(),
    m = Math.max(...val(a), ...val(b)) * 1.15;
  xy(ax('value', v.yLabel, { max: Math.ceil(m) }), ax('category', '', { data: x, inverse: true }), [
    {
      type: 'bar',
      silent: true,
      data: x.map(() => Math.ceil(m)),
      barWidth: 24,
      barGap: '-100%',
      itemStyle: { color: v.dark ? '#ffffff18' : '#0000000f' },
    },
    {
      type: 'bar',
      name: head[a],
      data: val(a),
      barWidth: 10,
      barGap: '-100%',
      z: 3,
      itemStyle: { color: col[0] },
      barCategoryGap: '40%',
      label: { ...lab, position: 'right' },
    },
    {
      type: 'scatter',
      name: head[b] + ' (target)',
      symbol: 'rect',
      symbolSize: [4, 26],
      z: 4,
      itemStyle: { color: col[5] || '#e34948' },
      data: val(b).map((d, i) => [d, i]),
    },
  ]);
}

/* compare A / B */
export function compare(ctx) {
  const { v, col, head, two, x, val, ax, xy, lab } = ctx;
  const [a, b] = two();
  xy(
    ax('category', v.xLabel, { data: x }),
    ax('value', v.yLabel),
    [
      { type: 'bar', name: 'A: ' + head[a], data: val(a), barGap: '10%', label: { ...lab, position: 'top' } },
      { type: 'bar', name: 'B: ' + head[b], data: val(b), label: { ...lab, position: 'top' } },
      {
        type: 'scatter',
        name: 'Difference (A − B)',
        symbol: 'diamond',
        symbolSize: 12,
        data: val(a).map((q, i) => +(q - val(b)[i]).toFixed(2)),
        itemStyle: { color: col[2] },
      },
    ],
    { tooltip: { trigger: 'axis', confine: true } },
  );
}

/* waterfall */
export function waterfall(ctx) {
  const { v, mute, col, ys, x, val, ax, xy, noLeg } = ctx;
  noLeg();
  let s = 0;
  const d = val(ys[0]).map((q) => {
    const a = s;
    s += q;
    return [a, s, q];
  });
  d.push([0, s, s]);
  xy(ax('category', v.xLabel, { data: [...x, 'Total'] }), ax('value', v.yLabel), [
    {
      type: 'custom',
      data: d.map((r, i) => [i, r[0], r[1], r[2]]),
      encode: { x: 0, y: [1, 2], tooltip: 3 },
      renderItem: (p, api) => {
        const i = api.value(0),
          a = api.coord([i, api.value(1)]),
          b = api.coord([i, api.value(2)]),
          bw = api.size([1, 0])[0] * 0.6;
        return {
          type: 'group',
          children: [
            {
              type: 'rect',
              shape: {
                x: a[0] - bw / 2,
                y: Math.min(a[1], b[1]),
                width: bw,
                height: Math.max(1, Math.abs(a[1] - b[1])),
                r: 3,
              },
              style: { fill: i === d.length - 1 ? col[0] : api.value(3) >= 0 ? col[1] : col[5] },
            },
            {
              type: 'text',
              style: {
                text: v.labels ? String(+api.value(3).toFixed(2)) : '',
                x: a[0],
                y: Math.min(a[1], b[1]) - 12,
                align: 'center',
                fill: mute,
              },
            },
          ],
        };
      },
    },
  ]);
}

/* marimekko */
export function marimekko(ctx) {
  const { v, surf, col, head, body, n, ys, x, ax, xy } = ctx;
  const cols = ys.length > 1 ? ys : n.filter((i) => i !== v.x),
    tot = body.map((r) => cols.reduce((s, c) => s + Math.abs(num(r[c]) ?? 0), 0)),
    all = tot.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  const st = tot.map((t) => {
    const a = acc;
    acc += (t / all) * 100;
    return [a, acc];
  });
  xy(
    ax('value', 'Width = share of total (%)', { max: 100 }),
    ax('value', 'Share (%)', { max: 100 }),
    cols.slice(0, 8).map((c, k) => ({
      type: 'custom',
      name: head[c],
      itemStyle: { color: col[k % col.length] },
      data: body.map((r, i) => {
        const below = cols.slice(0, k).reduce((s, q) => s + Math.abs(num(r[q]) ?? 0), 0),
          me = Math.abs(num(r[c]) ?? 0),
          t = tot[i] || 1;
        return { name: x[i], value: [st[i][0], st[i][1], (below / t) * 100, ((below + me) / t) * 100, me] };
      }),
      encode: { x: [0, 1], y: [2, 3], tooltip: 4 },
      renderItem: (p, api) => {
        const a = api.coord([api.value(0), api.value(3)]),
          b = api.coord([api.value(1), api.value(2)]);
        return {
          type: 'group',
          children: [
            {
              type: 'rect',
              shape: { x: a[0], y: a[1], width: b[0] - a[0], height: b[1] - a[1] },
              style: { fill: col[k % col.length], stroke: surf, lineWidth: 2 },
            },
            {
              type: 'text',
              style: {
                text: k === 0 && b[0] - a[0] > 34 ? x[p.dataIndex] : '',
                x: (a[0] + b[0]) / 2,
                y: b[1] - 10,
                align: 'center',
                fill: '#fff',
                fontSize: 10,
              },
            },
          ],
        };
      },
    })),
  );
}

/* histogram */
export function histogram(ctx) {
  const { head, body, ys, ax, xy, noLeg, lab } = ctx;
  noLeg();
  const a = body.map((r) => num(r[ys[0]])).filter((q) => q != null),
    lo = Math.min(...a),
    hi = Math.max(...a),
    k = Math.max(5, Math.ceil(Math.log2(a.length) + 1)),
    st = (hi - lo) / k || 1,
    c = R(k, () => 0);
  a.forEach((q) => c[Math.min(k - 1, Math.floor((q - lo) / st))]++);
  xy(
    ax('category', head[ys[0]], { data: R(k, (i) => (lo + i * st).toFixed(0) + '–' + (lo + (i + 1) * st).toFixed(0)) }),
    ax('value', 'Count'),
    [{ type: 'bar', data: c, barCategoryGap: '2%', label: { ...lab, position: 'top' } }],
  );
}
