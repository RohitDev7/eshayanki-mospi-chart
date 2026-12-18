/* Small preview (project cards): removes titles, legends, axes and labels from the option. */

export function applyThumbnail(o, el, v) {
  Object.assign(o, {
    title: { show: false },
    legend: { show: false },
    graphic: [],
    tooltip: { show: false },
    animation: false,
    visualMap: o.visualMap && { ...o.visualMap, show: false },
  });
  if (Array.isArray(o.grid))
    o.grid = o.grid.map((g, i) => ({
      left: 4,
      right: 4,
      top: 4 + (i * (el.clientHeight - 30)) / o.grid.length,
      height: 30,
    }));
  else if (o.grid) o.grid = { left: 4, right: 4, top: 6, bottom: 4 };
  ['xAxis', 'yAxis'].forEach(
    (k) =>
      o[k] &&
      (o[k] = Array.isArray(o[k])
        ? o[k].map((a) => ({ ...a, show: false, name: '' }))
        : { ...o[k], show: false, name: '' }),
  );
  o.animation = false;
  if (o.singleAxis) o.singleAxis = { ...o.singleAxis, top: 4, bottom: 4, axisLabel: { show: false } };
  if (o.parallelAxis) {
    o.parallel = { left: 6, right: 6, top: 6, bottom: 6 };
    o.parallelAxis = o.parallelAxis.map((a) => ({ ...a, name: '', axisLabel: { show: false } }));
  }
  if (o.polar) {
    o.polar.center = ['50%', '50%'];
    o.angleAxis.axisLabel = { show: false };
    o.radiusAxis.axisLabel = { show: false };
  }
  (o.series || []).forEach((s) => {
    s.label = { show: false };
    if (s.type === 'pie') {
      s.center = ['50%', '50%'];
      s.radius = Array.isArray(s.radius) ? ['45%', '85%'] : '85%';
    }
    if (s.type === 'treemap') Object.assign(s, { top: 4, bottom: 4, left: 4, right: 4 });
    if (s.type === 'line') s.symbolSize = 3;
    if (s.type === 'graph' || s.type === 'sankey' || s.type === 'funnel')
      Object.assign(s, { top: 6, bottom: 6, left: 6, right: 6, width: undefined });
    if (s.type === 'gauge')
      Object.assign(s, {
        center: ['50%', '55%'],
        radius: '95%',
        axisLabel: { show: false },
        detail: { show: false },
        title: { show: false },
      });
    if (s.type === 'sunburst') {
      s.center = ['50%', '50%'];
      s.radius = ['10%', '95%'];
    }
    if (s.type === 'map') Object.assign(s, { top: 2, bottom: 2 });
  });
  if (o.radar) {
    o.radar.center = ['50%', '50%'];
    o.radar.radius = '80%';
    o.radar.axisName = { show: false };
  }
  if (v.type === 'tilemap') {
    const s = Math.min(el.clientWidth, el.clientHeight) / 8,
      ox = (el.clientWidth - s * 8) / 2;
    o.series[0].renderItem = (p, api) => ({
      type: 'rect',
      shape: { x: ox + api.value(0) * s, y: api.value(1) * s, width: s - 1, height: s - 1 },
      style: { fill: api.visual('color') },
    });
  }
}
