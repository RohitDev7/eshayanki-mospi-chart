/* Map animation: the state borders are traced one by one, then each state fills. */
import * as echarts from 'echarts';
import { norm } from '../helpers/geo.js';

const ease3 = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export function mapIntro(el, v, o, opts) {
  if (!['india', 'geomap'].includes(v.type) || !o.geo || !o.series || !o.series.length) return null;
  const mode = v.mapAnim || 'borders';
  if (mode === 'none' || v.anim === 'none') return null;
  const host = (opts && opts.sigHost) || el,
    key = opts && opts.panel ? String(v.y[0]) : '';
  let h = 5381;
  for (const ch of JSON.stringify([v.type, mode, v.dur, v.y, v.x, v.geoKey, v.rows])) {
    h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;
  }
  host._ms = host._ms || {};
  if (host._ms[key] === h) return null;
  host._ms[key] = h;
  const mapS = o.series.find((s) => s.type === 'map'),
    tinyS = o.series.find((s) => s.type === 'scatter');
  const gm = echarts.getMap(o.geo.map);
  if (!mapS || !gm) return null;
  const gk = o.geo.nameProperty || 'name',
    feats = gm.geoJson.features;
  const full = mapS.data,
    tinyFull = tinyS ? tinyS.data : null,
    byName = {};
  full.forEach((d) => (byName[norm(d.name)] = d));
  const dur = Math.max(200, v.dur || 1000),
    N = feats.length;
  /* per-state info: outer rings, centroid, order */
  const F = feats.map((f, i) => {
    const g = f.geometry,
      polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates,
      rings = polys.map((p) => p[0]).filter((r) => r && r.length > 3);
    let big = rings[0] || [[0, 0]],
      ba = -1;
    rings.forEach((r) => {
      const xs = r.map((q) => q[0]),
        ys = r.map((q) => q[1]),
        a = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
      if (a > ba) {
        ba = a;
        big = r;
      }
    });
    const xs = big.map((q) => q[0]),
      ys = big.map((q) => q[1]);
    return {
      i,
      name: String(f.properties[gk]),
      rings,
      cx: (Math.max(...xs) + Math.min(...xs)) / 2,
      cy: (Math.max(...ys) + Math.min(...ys)) / 2,
    };
  });
  const val = (f) => {
    const d = byName[norm(f.name)];
    const q = d && (Array.isArray(d.value) ? d.value[2] : d.value);
    return q == null || isNaN(q) ? -Infinity : q;
  };
  let order = [...F];
  if (mode === 'borders') order.sort((a, b) => b.cy - a.cy || a.cx - b.cx); /* north -> south */
  else if (mode === 'value') order.sort((a, b) => val(b) - val(a)); /* highest value first */
  else order.sort((a, b) => a.cx - b.cx); /* west -> east sweep */
  const trace = mode !== 'sweep',
    T = trace ? Math.max(600, dur) : Math.max(350, dur * 0.4),
    D = Math.min(9000, Math.max(trace ? 3000 : 1800, N * (trace ? 95 : 60) + T));
  const minX = Math.min(...F.map((f) => f.cx)),
    maxX = Math.max(...F.map((f) => f.cx));
  order.forEach((f, j) => {
    f.T = T;
    f.start = mode === 'sweep' ? ((f.cx - minX) / (maxX - minX || 1)) * (D - T) : (j * (D - T)) / Math.max(1, N - 1);
  });
  const hiddenItem = (f) => ({
    name: f.name,
    value: NaN,
    itemStyle: { opacity: 0 },
    label: { show: false },
    emphasis: { disabled: true },
  });
  const gi = o.geo.itemStyle,
    gl = o.geo.label || {},
    lab = gl.show ? { show: true, fontSize: gl.fontSize, color: gl.color, fontFamily: gl.fontFamily } : { show: false };
  const frame = (set) =>
    F.map((f) =>
      set.has(f.i) ? { ...(byName[norm(f.name)] || { name: f.name, value: NaN }), label: lab } : hiddenItem(f),
    );
  /* start: every state hidden */
  o.geo = {
    ...o.geo,
    itemStyle: { ...gi, areaColor: 'rgba(0,0,0,0)', borderColor: 'rgba(0,0,0,0)' },
    label: { ...gl, show: false },
  };
  mapS.id = 'mapdata';
  mapS.data = frame(new Set());
  if (tinyS) {
    tinyS.id = 'tiny';
    tinyS.data = [];
  }
  o.animationDurationUpdate = 380;
  return (c) => {
    const zr = c.getZr(),
      g = new echarts.graphic.Group(),
      stroke = (o.color && o.color[0]) || '#23336c';
    if (trace) {
      F.forEach((f) => {
        f.pl = f.rings.map((r) => {
          const pts = r.map((q) => c.convertToPixel({ geoIndex: 0 }, q));
          pts.push(pts[0]);
          let L = 0;
          for (let k = 1; k < pts.length; k++) L += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
          const pl = new echarts.graphic.Polyline({
            shape: { points: pts },
            style: { stroke, lineWidth: 1.8, fill: 'none', lineJoin: 'round', opacity: 1, lineDash: [0.01, L + 20] },
            silent: true,
            z: 100,
            z2: 100,
          });
          pl._L = L;
          g.add(pl);
          return pl;
        });
      });
      zr.add(g);
    }
    const t0 = performance.now();
    let shown = 0;
    const loop = (now) => {
      if (c.isDisposed()) return;
      const t = now - t0,
        set = new Set();
      F.forEach((f) => {
        const p = Math.max(0, Math.min(1, (t - f.start) / f.T));
        if (trace && f.pl) {
          const e = ease3(p);
          f.pl.forEach((pl) => pl.attr({ style: { lineDash: [Math.max(0.01, pl._L * e), pl._L + 20] } }));
        }
        if (p >= 1) set.add(f.i);
      });
      if (set.size !== shown) {
        shown = set.size;
        c.setOption({ series: [{ id: 'mapdata', data: frame(set) }] });
      }
      if (set.size < N || t < D + 400) {
        if (set.size === N && trace) {
          const k = Math.min(1, (t - D) / 400);
          if (k > 0) F.forEach((f) => f.pl && f.pl.forEach((pl) => pl.attr({ style: { opacity: 1 - k } })));
        }
        requestAnimationFrame(loop);
        return;
      }
      /* finished: remove the tracing lines and restore the exact final map */
      zr.remove(g);
      const ser = [{ id: 'mapdata', data: full }];
      if (tinyS) ser.push({ id: 'tiny', data: tinyFull });
      c.setOption({ geo: { itemStyle: gi, label: gl }, series: ser });
    };
    requestAnimationFrame(loop);
  };
}
