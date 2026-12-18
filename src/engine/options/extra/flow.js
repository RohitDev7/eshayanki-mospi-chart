/* Sankey, alluvial, chord, chord (curved links) and network graph. */
import { flowBody } from '../../helpers/flow.js';
import { num } from '../../helpers/numbers.js';

/* sankey / alluvial / chord / network */
export function flow(ctx) {
  const { v, o, T, mute, col, ys, small, top, noLeg } = ctx;
  noLeg();
  let L = flowBody(v.rows, ys, v.x)
    .map((r) => ({ source: String(r[0]), target: String(r[1]), value: Math.abs(num(r[2]) ?? 0) }))
    .filter((l) => l.source && l.target && l.source !== l.target && l.value);
  const names = [...new Set(L.flatMap((l) => [l.source, l.target]))],
    tot = (nm) => L.reduce((s, l) => s + (l.source === nm || l.target === nm ? l.value : 0), 0),
    C = (i) => col[i % col.length];
  if (T === 'sankey' || T === 'alluvial') {
    const adj = {},
      reach = (a, b, seen = new Set()) =>
        a === b || (!seen.has(a) && (seen.add(a), (adj[a] || []).some((c) => reach(c, b, seen))));
    L = L.filter((l) => {
      if (reach(l.target, l.source)) return false;
      (adj[l.source] ??= []).push(l.target);
      return true;
    });
    o.series = [
      {
        type: 'sankey',
        top,
        bottom: 40,
        left: 12,
        right: small ? 70 : 110,
        nodeWidth: T === 'alluvial' ? 8 : 20,
        nodeGap: T === 'alluvial' ? 4 : 12,
        data: names.map((name, i) => ({ name, itemStyle: { color: C(i) } })),
        links: L,
        lineStyle: {
          color: T === 'alluvial' ? 'source' : 'gradient',
          opacity: T === 'alluvial' ? 0.55 : 0.4,
          curveness: 0.5,
        },
        label: { color: mute },
      },
    ];
  } else if (T === 'network' || T === 'chordChart') {
    const m = Math.max(...names.map(tot)) || 1;
    o.series = [
      {
        type: 'graph',
        layout: T === 'network' ? 'force' : 'circular',
        top,
        bottom: 40,
        roam: true,
        draggable: T === 'network',
        circular: { rotateLabel: true },
        force: { repulsion: 260, edgeLength: 90 },
        label: { show: true, color: mute, position: 'right' },
        data: names.map((name, i) => ({
          name,
          value: tot(name),
          symbolSize: 12 + (26 * tot(name)) / m,
          itemStyle: { color: C(i) },
        })),
        links: L.map((l) => ({ ...l, lineStyle: { width: 1 + l.value / 8 } })),
        lineStyle: { color: 'source', curveness: T === 'network' ? 0 : 0.35, opacity: 0.6 },
      },
    ];
  } else {
    const all = names.reduce((s, q) => s + tot(q), 0) || 1,
      gap = 0.03,
      k = (Math.PI * 2 - gap * names.length) / all;
    let a = -Math.PI / 2;
    const arc = {},
      cur = {};
    names.forEach((q) => {
      arc[q] = [a, a + tot(q) * k];
      cur[q] = a;
      a += tot(q) * k + gap;
    });
    o.series = [
      {
        type: 'custom',
        coordinateSystem: 'none',
        data: [0],
        renderItem: (p, api) => {
          const W = api.getWidth(),
            Hh = api.getHeight(),
            cx = W / 2,
            cy = (Hh + 70) / 2,
            r = Math.max(40, Math.min(W / 2 - 80, (Hh - 150) / 2)),
            P = (t, q = r) => (cx + q * Math.cos(t)).toFixed(1) + ' ' + (cy + q * Math.sin(t)).toFixed(1),
            A = (s, e, q = r, sw = 1) => `A${q} ${q} 0 ${e - s > Math.PI ? 1 : 0} ${sw} ${P(sw ? e : s, q)}`,
            ch = [],
            c = { ...cur };
          L.forEach((l) => {
            const s = c[l.source],
              se = (c[l.source] += l.value * k),
              t = c[l.target],
              te = (c[l.target] += l.value * k);
            ch.push({
              type: 'path',
              shape: { pathData: `M${P(s)}${A(s, se)}Q${cx} ${cy} ${P(t)}${A(t, te)}Q${cx} ${cy} ${P(s)}Z` },
              style: { fill: C(names.indexOf(l.source)), opacity: 0.45 },
              emphasis: { style: { opacity: 0.9 } },
            });
          });
          names.forEach((q, i) => {
            const [s, e] = arc[q],
              m = (s + e) / 2;
            ch.push(
              {
                type: 'path',
                shape: { pathData: `M${P(s)}${A(s, e)}L${P(e, r + 14)}${A(s, e, r + 14, 0)}Z` },
                style: { fill: C(i) },
              },
              {
                type: 'text',
                style: {
                  text: q,
                  x: cx + (r + 20) * Math.cos(m),
                  y: cy + (r + 20) * Math.sin(m),
                  align: Math.cos(m) < 0 ? 'right' : 'left',
                  verticalAlign: 'middle',
                  fill: mute,
                },
              },
            );
          });
          return { type: 'group', children: ch };
        },
      },
    ];
    o.tooltip = { show: false };
  }
}
