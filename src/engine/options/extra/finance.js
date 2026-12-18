/* Candlestick and OHLC. */
import { num } from '../../helpers/numbers.js';

/* candlestick + OHLC */
export function candleOhlc(ctx) {
  const { v, T, body, n, x, ax, xy, noLeg } = ctx;
  noLeg();
  const c = n.filter((i) => i !== v.x).slice(0, 4);
  let d;
  if (c.length >= 4)
    d = body.map((r) => {
      const [op, h, l, cl] = c.map((i) => num(r[i]));
      return [op, cl, l, h];
    });
  else {
    const a = body.map((r) => num(r[c[0]]) ?? 0);
    d = a.map((q, i) => {
      const op = i ? a[i - 1] : q;
      return [op, q, Math.min(op, q), Math.max(op, q)];
    });
  }
  const up = '#008300',
    dn = '#e34948';
  const s =
    T === 'candle'
      ? { type: 'candlestick', data: d, itemStyle: { color: up, borderColor: up, color0: dn, borderColor0: dn } }
      : {
          type: 'custom',
          data: d.map((q, i) => [i, ...q]),
          encode: { x: 0, y: [1, 2, 3, 4], tooltip: [1, 2, 3, 4] },
          dimensions: ['i', 'Open', 'Close', 'Low', 'High'],
          renderItem: (p, api) => {
            const i = api.value(0),
              pt = (k) => api.coord([i, api.value(k)]),
              w_ = api.size([1, 0])[0] * 0.35,
              o_ = pt(1),
              cl = pt(2),
              l = pt(3),
              h = pt(4),
              st = { stroke: api.value(2) >= api.value(1) ? up : dn, lineWidth: 2 },
              ln = (x1, y1, x2, y2) => ({ type: 'line', shape: { x1, y1, x2, y2 }, style: st });
            return {
              type: 'group',
              children: [
                ln(l[0], l[1], h[0], h[1]),
                ln(o_[0] - w_, o_[1], o_[0], o_[1]),
                ln(cl[0], cl[1], cl[0] + w_, cl[1]),
              ],
            };
          },
        };
  xy(ax('category', v.xLabel, { data: x }), ax('value', v.yLabel, { scale: true }), [s], {
    tooltip: { trigger: 'axis', confine: true },
  });
}
