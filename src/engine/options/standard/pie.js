/* Pie, donut and treemap. */

/* pie / donut */
export function pieOption(ctx) {
  const { v, o, T, mute, surf, parts } = ctx;

  o.series = [
    {
      type: 'pie',
      radius: T === 'donut' ? ['35%', '62%'] : '62%',
      center: ['50%', '58%'],
      data: parts(),
      itemStyle: { borderColor: surf, borderWidth: 2 },
      label: { color: mute, formatter: v.labels ? '{b}: {d}%' : '{b}' },
    },
  ];
  return o;
}

/* treemap */
export function treemapOption(ctx) {
  const { v, o, surf, fmt, parts } = ctx;
  o.legend.show = false;
  o.series = [
    {
      type: 'treemap',
      top: 92,
      bottom: 30,
      left: 12,
      right: 12,
      roam: false,
      nodeClick: false,
      breadcrumb: { show: false },
      data: parts(),
      itemStyle: { borderColor: surf, borderWidth: 2, gapWidth: 2 },
      label: { formatter: v.labels ? (p) => p.name + '\n' + fmt(p.value) : '{b}' },
    },
  ];
  return o;
}
