/* drawViz: draws a chart into a DOM element with ECharts. */
import * as echarts from 'echarts';
import { is3d } from '../constants/chartTypes.js';
import { drawPanels } from './drawPanels.js';
import { mapIntro } from './mapIntro.js';
import { applyThumbnail } from './thumbnail.js';
import { panelCols, vizHeight } from '../layout.js';
import { buildOption } from '../options/index.js';

export function drawViz(el, v, opts = {}) {
  if (opts.thumb && is3d(v.type)) {
    el.style.height = (opts.height || v.height) + 'px';
    el.className = 'ph';
    el.textContent = '◧ 3D';
    return;
  }
  if (el._kids) {
    el._kids.forEach((k) => {
      try {
        k.dispose();
      } catch (e) {}
    });
    el._kids = null;
    el.innerHTML = '';
    el.style.background = '';
    el.style.padding = '';
  }
  if (!opts.thumb && !opts.panel) {
    const pc = panelCols(v);
    if (pc.length > 1) return drawPanels(el, v, opts, pc, drawViz);
  }
  el.style.height = (opts.height || vizHeight(v)) + 'px';
  let c = echarts.getInstanceByDom(el);
  if (c) c.dispose();
  c = echarts.init(el, null, { renderer: opts.renderer || 'canvas' });
  const o = buildOption(v, el.clientWidth);
  if (opts.thumb) applyThumbnail(o, el, v);
  const intro = !opts.thumb ? mapIntro(el, v, o, opts) : null;
  c.setOption(o);
  if (intro) intro(c);
  return c;
}
