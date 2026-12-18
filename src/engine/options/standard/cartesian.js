/* Line, area, column, bar (and stacked / proportional), pyramid and combo charts. */
import { num } from '../../helpers/numbers.js';
import { makeAxis } from '../axis.js';

/* line / area / column / bar families */
export function cartesianOption(ctx) {
  let { v, w, o, T, head, body, ys, x, mute, surf, small, fz, fmt, top } = ctx;
  const axis = makeAxis(ctx);
  o.grid = { left: 36, right: 24, top, bottom: v.source ? 56 : 40, containLabel: true };
  const horiz = ['bar', 'barStack', 'barPct', 'pyramid'].includes(T),
    pct = T.endsWith('Pct'),
    stack = pct || T.endsWith('Stack');
  const isLine = ['line', 'smooth', 'projected', 'area', 'areaStack', 'areaPct'].includes(T);
  if (T === 'pyramid') ys = ys.slice(0, 2);
  const use = ys.slice(0, 8),
    tot = body.map((r) => use.reduce((s, i) => s + Math.abs(num(r[i]) ?? 0), 0));
  const cat = {
    type: 'category',
    data: x,
    boundaryGap: !isLine,
    inverse: horiz && T !== 'pyramid',
    ...axis(v.xLabel, horiz ? (small ? 60 : 90) : 30),
    splitLine: { show: false },
  };
  if (horiz) cat.axisLabel = { ...cat.axisLabel, hideOverlap: false, interval: 0 };
  /* vertical charts: every category label is shown; rotate when crowded */
  let per = 99,
    rot = 0,
    lblH = 0;
  if (!horiz) {
    const names = x.map(String),
      maxLen = Math.min(24, Math.max(1, ...names.map((n) => n.length)));
    per = Math.max(1, (w - 110) / Math.max(1, names.length));
    rot = per >= maxLen * 6.4 * fz + 8 ? 0 : per >= 26 * fz ? 45 : 90;
    lblH = rot === 0 ? 0 : Math.round(maxLen * fz * (rot === 45 ? 4.6 : 6.2));
    cat.axisLabel = {
      ...cat.axisLabel,
      interval: 0,
      hideOverlap: false,
      rotate: rot,
      fontSize: per < 34 ? 10 : small ? 11 : 12,
      formatter: (n) => (String(n).length > 24 ? String(n).slice(0, 23) + '…' : n),
    };
    cat.nameGap = 30 + lblH;
    o.grid.bottom += 14;
    if (rot) o.grid.left += 16;
  }
  const val = {
    type: 'value',
    scale: ['line', 'smooth', 'projected'].includes(T),
    ...axis(v.yLabel, horiz ? 30 : 46),
    max: pct ? 100 : null,
  };
  if (T === 'pyramid') val.axisLabel.formatter = (n) => Math.abs(n);
  if (pct) val.axisLabel.formatter = '{value}%';
  o.xAxis = horiz ? val : cat;
  o.yAxis = horiz ? cat : val;
  o.tooltip = {
    trigger: 'axis',
    confine: true,
    axisPointer: { type: isLine ? 'line' : 'shadow' },
    valueFormatter: (n) =>
      pct ? (n == null ? '-' : (+n).toFixed(1) + '%') : fmt(n == null ? n : T === 'pyramid' ? Math.abs(n) : n),
  };
  o.series = use
    .map((c, k) => {
      const data = body.map((r, j) => {
        let n = num(r[c]);
        if (n == null) return null;
        if (pct) n = tot[j] ? +((n / tot[j]) * 100).toFixed(2) : 0;
        if (T === 'pyramid' && k === 0) n = -n;
        return n;
      });
      const asLine = isLine || (T === 'combo' && k === use.length - 1 && use.length > 1);
      const s = {
        name: String(head[c]),
        type: asLine ? 'line' : 'bar',
        data,
        label: {
          show: v.labels,
          color: mute,
          fontSize: per < 40 ? 10 : 11,
          position: stack ? 'inside' : horiz ? 'right' : 'top',
          ...(!horiz && !stack && !isLine && use.length === 1 && per < 30
            ? { rotate: 90, align: 'left', verticalAlign: 'middle', distance: 5 }
            : {}),
          formatter: (p) => (T === 'pyramid' ? Math.abs(p.value) : p.value == null ? '' : p.value),
        },
      };
      if (asLine) {
        Object.assign(s, { smooth: T === 'smooth', symbol: 'circle', symbolSize: 8, lineStyle: { width: 2 } });
        if (T.startsWith('area')) s.areaStyle = { opacity: stack ? 0.85 : 0.15 };
      } else {
        s.barMaxWidth = 38;
        s.barCategoryGap = '20%';
        s.itemStyle = {
          borderRadius: stack || T === 'pyramid' ? 0 : horiz ? [0, 4, 4, 0] : [4, 4, 0, 0],
          borderColor: surf,
          borderWidth: stack ? 1 : 0,
        };
      }
      if (stack || T === 'pyramid') s.stack = 't';
      if (T === 'projected' && data.length > 2) {
        const cut = data.length - 2;
        s.data = data.map((d, j) => (j <= cut ? d : null));
        return [s, { ...s, data: data.map((d, j) => (j >= cut ? d : null)), lineStyle: { width: 2, type: 'dashed' } }];
      }
      return s;
    })
    .flat();
  return o;
}
