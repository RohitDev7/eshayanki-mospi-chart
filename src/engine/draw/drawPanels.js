/* Several value columns: one small chart (panel) for each column, inside one frame. */
import * as echarts from 'echarts';
import { FUNNEL } from '../constants/chartTypes.js';
import { num } from '../helpers/numbers.js';
import { panelHeight } from '../layout.js';

export function drawPanels(el, v, opts, cols, drawViz) {
  const old = echarts.getInstanceByDom(el);
  if (old) old.dispose();
  const head = v.rows[0],
    dark = v.dark,
    surf = v.bg || (dark ? '#1a1a19' : '#ffffff'),
    ink = v.ink || (dark ? '#ffffff' : '#0b0b0b'),
    mute = v.ink || (dark ? '#c3c2b7' : '#52514e'),
    z = (v.fsize || 100) / 100,
    F = (n, w) => (w || '') + ' ' + Math.round(n * z) + 'px ',
    line = dark ? '#33332f' : '#e6e5e0';
  const vals = v.rows
    .slice(1)
    .flatMap((r) => cols.map((i) => num(r[i])))
    .filter((q) => q != null);
  const lo = Math.min(0, ...vals),
    hi = Math.max(1, ...vals);
  const w = el.clientWidth || 800,
    minW = ['rankedBar', 'lollipop'].includes(v.type) ? 330 : FUNNEL.includes(v.type) ? 480 : 370;
  const nc = Math.max(1, Math.min(cols.length, Math.floor((w + 12) / (minW + 12))));
  el.innerHTML = '';
  el.style.height = 'auto';
  el.style.background = surf;
  el.style.padding = '6px 4px 10px';
  const mk = (css, txt) => {
    const d = document.createElement('div');
    d.style.cssText = css;
    if (txt != null) d.textContent = txt;
    return d;
  };
  const f = v.font || 'system-ui,Segoe UI,sans-serif';
  if (v.title) el.append(mk('padding:4px 12px 0;font:' + F(19, 700) + f + ';color:' + ink, v.title));
  if (v.subtitle) el.append(mk('padding:2px 12px 0;font:' + F(13) + f + ';color:' + mute, v.subtitle));
  const grid = mk('display:grid;gap:12px;padding:10px 8px 0;grid-template-columns:repeat(' + nc + ',minmax(0,1fr))');
  el.append(grid);
  const ph = panelHeight(v),
    kids = [];
  cols.forEach((i) => {
    const card = mk('min-width:0;border:1px solid ' + line + ';border-radius:8px;overflow:hidden'),
      d = mk('');
    card.append(d);
    grid.append(card);
    const pv = {
      ...v,
      y: [i],
      title: String(head[i]),
      subtitle: '',
      source: '',
      legend: false,
      _panel: true,
      _lo: lo,
      _hi: hi,
    };
    kids.push(drawViz(d, pv, { renderer: opts.renderer, height: ph, panel: true, sigHost: el }));
  });
  if (v.source) el.append(mk('padding:8px 12px 0;font:' + F(11) + f + ';color:' + mute, 'Source: ' + v.source));
  el._kids = kids;
  return {
    kids,
    getOption() {
      return kids[0].getOption();
    },
    getDom() {
      return el;
    },
    dispose() {
      kids.forEach((k) => k.dispose());
    },
    resize() {
      kids.forEach((k) => k.resize());
    },
    getDataURL(o = {}) {
      const pr = o.pixelRatio || 1,
        er = el.getBoundingClientRect(),
        cv = document.createElement('canvas');
      cv.width = Math.round(er.width * pr);
      cv.height = Math.round(el.scrollHeight * pr);
      const x = cv.getContext('2d');
      x.fillStyle = surf;
      x.fillRect(0, 0, cv.width, cv.height);
      x.scale(pr, pr);
      x.fillStyle = ink;
      x.font = F(19, 700) + f;
      x.fillText(v.title || '', 12, 28);
      if (v.subtitle) {
        x.fillStyle = mute;
        x.font = F(13) + f;
        x.fillText(v.subtitle, 12, 48 + Math.round(6 * (z - 1)));
      }
      kids.forEach((k) => {
        const r = k.getDom().getBoundingClientRect();
        x.drawImage(
          k.getRenderedCanvas({ pixelRatio: pr, backgroundColor: surf }),
          r.left - er.left,
          r.top - er.top,
          r.width,
          r.height,
        );
      });
      if (v.source) {
        x.fillStyle = mute;
        x.font = F(11) + f;
        x.fillText('Source: ' + v.source, 12, el.scrollHeight - 8);
      }
      return cv.toDataURL('image/png');
    },
  };
}
