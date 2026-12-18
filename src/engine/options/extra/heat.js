/* Heatmap, heat table and contour plot. */
import { R, num } from '../../helpers/numbers.js';

/* heatmap + heat table */
export function heatmap(ctx) {
  const { v, T, surf, head, body, n, ys, x, top, ax, grid, xy, noLeg, vmap } = ctx;
  noLeg();
  const cols = ys.length > 1 ? ys : n.filter((i) => i !== v.x),
    d = body.flatMap((r, j) => cols.map((c, i) => [i, j, num(r[c]) ?? 0])),
    a = d.map((q) => q[2]),
    lo = Math.min(...a),
    hi = Math.max(...a),
    table = T === 'heatTable';
  xy(
    ax('category', '', { data: cols.map((c) => String(head[c])), position: table ? 'top' : 'bottom' }),
    ax('category', '', { data: x, inverse: true }),
    [
      {
        type: 'heatmap',
        data: d.map((q) => ({ value: q, label: { color: (q[2] - lo) / (hi - lo || 1) > 0.5 ? '#fff' : '#111' } })),
        label: { show: table || v.labels, formatter: (p) => p.value[2] },
        itemStyle: { borderColor: surf, borderWidth: table ? 3 : 1, borderRadius: table ? 5 : 0 },
      },
    ],
    { visualMap: vmap(lo, hi), grid: { ...grid, top: table ? top + 10 : top, bottom: 80 } },
  );
}

export function contour(ctx) {
  const { v, head, n, ys, two, val, ax, xy, noLeg } = ctx;
  noLeg();
  const [a, b] = n.includes(v.x) ? [v.x, ys[0]] : two(),
    X = val(a),
    Y = val(b),
    N = 36,
    pad = (q) => {
      const l = Math.min(...q),
        h = Math.max(...q),
        p = (h - l) * 0.2 || 1;
      return [l - p, h + p];
    },
    [x0, x1] = pad(X),
    [y0, y1] = pad(Y),
    hx = (x1 - x0) / 9,
    hy = (y1 - y0) / 9;
  const d = R(N, (i) =>
      R(N, (j) => [
        i,
        j,
        X.reduce(
          (s, q, k) =>
            s +
            Math.exp(
              -0.5 *
                (((x0 + ((x1 - x0) * i) / (N - 1) - q) / hx) ** 2 +
                  ((y0 + ((y1 - y0) * j) / (N - 1) - Y[k]) / hy) ** 2),
            ),
          0,
        ),
      ]),
    ).flat(),
    m = Math.max(...d.map((q) => q[2]));
  xy(
    ax('category', head[a], { data: R(N, (i) => (x0 + ((x1 - x0) * i) / (N - 1)).toFixed(0)) }),
    ax('category', head[b], { data: R(N, (i) => (y0 + ((y1 - y0) * i) / (N - 1)).toFixed(0)) }),
    [{ type: 'heatmap', data: d }],
    {
      visualMap: {
        type: 'piecewise',
        min: 0,
        max: m,
        splitNumber: 7,
        show: false,
        dimension: 2,
        inRange: { color: ['#f4f8fe', '#b7d3f6', '#6da7ec', '#256abf', '#0d366b'] },
      },
    },
  );
}
