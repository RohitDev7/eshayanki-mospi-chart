/* India state map (with circle markers for the very small UTs). */
import * as echarts from 'echarts';
import { INDIA_GEO } from '../../../data/indiaGeo.js';
import { esc } from '../../../utils/helpers.js';
import { mapNoData, mapRamp } from '../../constants/palettes.js';
import { TILES, norm } from '../../helpers/geo.js';
import { num } from '../../helpers/numbers.js';

export function indiaMap(ctx) {
  const { v, o, surf, col, head, body, ys, small, noLeg, vmap } = ctx;
  noLeg();
  echarts.registerMap('india', INDIA_GEO);
  const sc = body.some((r) => Object.keys(TILES).some((s) => norm(r[v.x]) === norm(s)))
    ? v.x
    : head.findIndex((_, i) => body.some((r) => Object.keys(TILES).some((s) => norm(r[i]) === norm(s))));
  const lut = {};
  body.forEach((r) => (lut[norm(r[sc])] = num(r[ys[0]])));
  const a = Object.values(lut).filter((q) => q != null),
    lo = v._lo ?? Math.min(0, ...a),
    hi = v._hi ?? Math.max(1, ...a);
  const data = INDIA_GEO.features.map((f) => {
    const nm = f.properties.name,
      q = lut[norm(nm)];
    return { name: nm, value: q ?? NaN };
  });
  /* chhote UTs (Delhi, Chandigarh, Puducherry, Lakshadweep, DNH&DD) not visible on the map: use a circle marker for them */
  const TINYU = ['Chandigarh', 'Delhi', 'Puducherry', 'Lakshadweep', 'Dadra & Nagar Haveli and Daman & Diu'];
  const mid = (f) => {
    const g = f.geometry,
      polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    let best = null,
      ba = -1;
    polys.forEach((p) => {
      const r = p[0],
        xs = r.map((q) => q[0]),
        ys_ = r.map((q) => q[1]),
        w_ = Math.max(...xs) - Math.min(...xs),
        h_ = Math.max(...ys_) - Math.min(...ys_);
      if (w_ * h_ > ba) {
        ba = w_ * h_;
        best = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys_) + Math.min(...ys_)) / 2];
      }
    });
    return best;
  };
  const tiny = INDIA_GEO.features
    .filter((f) => TINYU.some((t) => norm(t) === norm(f.properties.name)))
    .map((f) => ({ name: f.properties.name, value: [...mid(f), lut[norm(f.properties.name)] ?? NaN] }));
  o.visualMap = vmap(lo, hi, {
    left: 'auto',
    right: 14,
    bottom: 24,
    orient: 'vertical',
    itemHeight: small ? 80 : 130,
    seriesIndex: [0, 1],
    inRange: { color: mapRamp(v) },
    outOfRange: { color: mapNoData(v) },
  });
  const tip = (p) => {
    const q = Array.isArray(p.value) ? p.value[2] : p.value;
    return esc(p.name) + ': <b>' + (isFinite(q) ? q + esc(v.unit || '') : 'no data') + '</b>';
  };
  o.tooltip = { trigger: 'item', confine: true, formatter: tip };
  o.geo = {
    map: 'india',
    nameProperty: 'name',
    top: v._panel ? 40 : 70,
    bottom: v._panel ? 10 : 24,
    roam: true,
    aspectScale: 0.9,
    itemStyle: { areaColor: mapNoData(v), borderColor: v.mapBorder || surf },
    label: { show: v.labels, fontSize: 8 },
    emphasis: { itemStyle: { areaColor: col[2] }, label: { show: true } },
  };
  o.series = [
    { type: 'map', geoIndex: 0, data },
    {
      type: 'scatter',
      coordinateSystem: 'geo',
      data: tiny,
      symbolSize: small || v._panel ? 9 : 12,
      itemStyle: { borderColor: v.dark ? '#fff' : '#444', borderWidth: 1 },
      zlevel: 2,
    },
  ];
}
