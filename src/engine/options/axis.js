/* Axis style shared by scatter and the line / bar / area charts. */

export function makeAxis(ctx) {
  const { v, mute, ink, line } = ctx;
  return (name, gap) => ({
    name,
    nameLocation: 'middle',
    nameGap: gap,
    nameTextStyle: { color: ink, fontWeight: 600 },
    axisLabel: { color: mute, hideOverlap: true },
    axisLine: { lineStyle: { color: line } },
    splitLine: { show: v.grid, lineStyle: { color: line } },
  });
}
