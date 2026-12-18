/* Which builder draws which extra chart type. */
import { bullet, compare, dumbbellSlope, histogram, marimekko, rankedBars, waterfall } from './bars.js';
import { chart3d } from './chart3d.js';
import { funnel, gauge, halfDonut, radialPolar, sunburst } from './circular.js';
import { distribution } from './distribution.js';
import { candleOhlc } from './finance.js';
import { flow } from './flow.js';
import { contour, heatmap } from './heat.js';
import { indiaMap } from './indiaMap.js';
import { control, dual, pareto, stream } from './lines.js';
import { bubble, parallel } from './scatter.js';
import { ganttTimeline } from './timeline.js';

export const EXTRA = {
  rankedBar: rankedBars,
  lollipop: rankedBars,
  dumbbell: dumbbellSlope,
  slope: dumbbellSlope,
  bullet,
  compare,
  waterfall,
  marimekko,
  histogram,
  dual,
  pareto,
  control,
  stream,
  gantt: ganttTimeline,
  timeline: ganttTimeline,
  sunburst,
  halfDonut,
  radial: radialPolar,
  polar: radialPolar,
  gauge,
  funnel,
  pyramidChart: funnel,
  heatmap,
  heatTable: heatmap,
  contour,
  bubble,
  parallel,
  box: distribution,
  violin: distribution,
  ridge: distribution,
  density: distribution,
  kde: distribution,
  sankey: flow,
  alluvial: flow,
  chord: flow,
  chordChart: flow,
  network: flow,
  candle: candleOhlc,
  ohlc: candleOhlc,
  india: indiaMap,
  bar3d: chart3d,
  surface3d: chart3d,
};
