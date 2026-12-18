/* buildOption: turns a chart (viz object) into an ECharts option. */
import { EXTRA_IDS, NEEDS } from '../constants/chartTypes.js';
import { extraContext } from './context.js';
import { EXTRA } from './extra/index.js';
import { buildStandard } from './standard/index.js';
import { applyStyle } from '../style/applyStyle.js';
import { fits } from '../viz/fits.js';

export function buildOption(v, w) {
  const T = v.type;
  /* the table does not fit this chart: show a hint instead */
  if (!fits(T, v.rows)) {
    const o = buildStandard({ ...v, type: 'column', y: [], rows: [['a', 'b']] }, w);
    return {
      backgroundColor: o.backgroundColor,
      title: o.title,
      graphic: [
        {
          type: 'text',
          left: 'center',
          top: 'middle',
          style: {
            text:
              (NEEDS[T] || 'This chart needs a different data format.') +
              '\nSee "Sample data" in the Data tab or change the columns.',
            align: 'center',
            fontSize: 13,
            fill: '#888',
          },
        },
      ],
      series: [],
    };
  }
  /* standard chart types */
  if (!EXTRA_IDS.has(T)) return applyStyle(v, buildStandard(v, w));
  /* extra chart types: standard theme (title, legend, source) + the chart itself */
  const o = buildStandard({ ...v, type: 'column', sort: 'none' }, w);
  delete o.xAxis;
  delete o.yAxis;
  delete o.grid;
  delete o.visualMap;
  o.series = [];
  o.tooltip = { trigger: 'item', confine: true };
  EXTRA[T](extraContext(v, w, o, T));
  return applyStyle(v, o);
}
