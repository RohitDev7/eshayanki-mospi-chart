/* India tile map and your-own-GeoJSON map. */
import * as echarts from 'echarts';
import { INDIA_GEO } from '../../../data/indiaGeo.js';
import { esc } from '../../../utils/helpers.js';
import { mapNoData, mapRamp } from '../../constants/palettes.js';
import { TILES, norm, stateCol } from '../../helpers/geo.js';
import { num } from '../../helpers/numbers.js';

/* India tile map / own GeoJSON map */
export function tileGeoMapOption(ctx) {
  const { v, w, o, T, body, ys, col, mute, line, surf, small, fmt } = ctx;

  o.legend.show = false;
  const vals = body.map((r) => num(r[ys[0]])).filter((n) => n != null),
    min = v._lo ?? Math.min(0, ...vals),
    max = v._hi ?? Math.max(1, ...vals);
  o.visualMap = {
    min,
    max,
    orient: 'horizontal',
    right: 12,
    bottom: 24,
    calculable: true,
    itemWidth: 12,
    itemHeight: small ? 90 : 160,
    textStyle: { color: mute },
    inRange: { color: mapRamp(v) },
  };
  if (T === 'geomap') {
    const gj = v.geo || INDIA_GEO,
      gk = v.geo ? v.geoKey : 'name';
    if (!gj) {
      o.graphic.push({
        type: 'text',
        left: 'center',
        top: 'middle',
        style: { text: 'Upload the official GeoJSON in the Data tab', fill: mute, fontSize: 14 },
      });
      delete o.visualMap;
      return o;
    }
    const mapName = 'm' + (v.id || 'x') + (v.geo ? '' : '_in');
    echarts.registerMap(mapName, gj);
    const names = gj.features.map((f) => String(f.properties[gk])),
      set = new Set(names.map(norm));
    let sc = v.x,
      bs = body.filter((r) => set.has(norm(r[v.x]))).length;
    (body[0] || []).forEach((_, i) => {
      const q = body.filter((r) => set.has(norm(r[i]))).length;
      if (q > bs) {
        bs = q;
        sc = i;
      }
    });
    o.geo = {
      map: mapName,
      nameProperty: gk,
      top: v._panel ? 44 : 90,
      bottom: v._panel ? 10 : 60,
      roam: true,
      itemStyle: { areaColor: mapNoData(v), borderColor: v.mapBorder || surf },
      label: { show: v.labels, fontSize: 9 },
      emphasis: { itemStyle: { areaColor: col[2] }, label: { show: true } },
    };
    o.visualMap.outOfRange = { color: mapNoData(v) };
    o.series = [
      {
        type: 'map',
        geoIndex: 0,
        data: body.map((r) => ({
          name: names.find((n) => norm(n) === norm(r[sc])) ?? String(r[sc]),
          value: num(r[ys[0]]),
        })),
      },
    ];
    return o;
  }
  const T0 = v._panel ? 44 : 90,
    H = v.height - (v._panel ? 70 : 170),
    s = Math.max(18, Math.min((w - 24) / 8, H / 8)),
    ox = (w - s * 8) / 2;
  const lut = {},
    scol = stateCol(body, v.x);
  body.forEach((r) => (lut[norm(r[scol])] = num(r[ys[0]])));
  const data = Object.entries(TILES).map(([n, [c, cx, cy]]) => ({
    name: n,
    value: [cx, cy, lut[norm(n)] ?? null],
    code: c,
  }));
  o.visualMap.dimension = 2;
  o.visualMap.seriesIndex = 0;
  o.series = [
    {
      type: 'custom',
      coordinateSystem: 'none',
      data,
      encode: { tooltip: 2 },
      renderItem: (p, api) => {
        const d = data[p.dataIndex],
          val = d.value[2],
          px = ox + api.value(0) * s,
          py = T0 + api.value(1) * s,
          dk = val != null && (val - min) / (max - min) > 0.5;
        return {
          type: 'group',
          children: [
            {
              type: 'rect',
              shape: { x: px + 1, y: py + 1, width: s - 2, height: s - 2, r: 4 },
              style: { fill: val == null ? v.mapNoData || line : api.visual('color') },
            },
            {
              type: 'text',
              style: {
                text: d.code + (v.labels && val != null && s > 34 ? '\n' + fmt(val) : ''),
                x: px + s / 2,
                y: py + s / 2,
                align: 'center',
                verticalAlign: 'middle',
                fill: dk ? '#fff' : val == null && v.dark ? '#fff' : '#0b0b0b',
                fontSize: Math.max(9, Math.min(12, s / 4)),
              },
            },
          ],
        };
      },
    },
  ];
  o.tooltip.formatter = (p) => esc(p.name) + ': <b>' + esc(fmt(p.value[2])) + '</b>';
  return o;
}
