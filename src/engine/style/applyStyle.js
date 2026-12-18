/* The user's colours, background, font, font size, map label style and animation. */
import { fixCustom, walkTxt } from './textStyle.js';

export function applyStyle(v, o) {
  if (v.colors?.length) o.color = v.colors;
  if (v.bg) {
    o.backgroundColor = v.bg;
  }
  const f = v.font || 'system-ui,Segoe UI,sans-serif',
    z = (v.fsize || 100) / 100,
    ink = v.ink || null,
    k = { z, f, ink, mute: v.dark ? '#c3c2b7' : '#52514e' };
  o.textStyle = { ...o.textStyle, fontFamily: f };
  /* 1. all option-level text */
  walkTxt(o, k, false);
  /* 2. source line (graphic text) */
  [].concat(o.graphic || []).forEach((g) => {
    if (g && g.type === 'text' && g.style) {
      g.style.fontSize = Math.round((g.style.fontSize || 12) * z);
      g.style.fontFamily = f;
      if (ink) g.style.fill = ink;
    }
  });
  /* 3. text drawn by custom series (waterfall values, tile map codes, chord names ...) */
  [].concat(o.series || []).forEach((s) => {
    if (s && s.type === 'custom' && typeof s.renderItem === 'function' && !s._wrapped) {
      const ro = s.renderItem;
      s._wrapped = true;
      s.renderItem = (p, api) => {
        const r = ro(p, api);
        fixCustom(r, k);
        return r;
      };
    }
  });
  /* 4. bigger text needs more room: move legend / plot area down, widen axis-name gaps */
  if (z > 1) {
    const ex = Math.round((z - 1) * 34),
      bump = (q) => {
        if (q && typeof q.top === 'number') q.top += ex;
      };
    bump(o.legend);
    if (o.grid && !Array.isArray(o.grid)) {
      bump(o.grid);
      if (typeof o.grid.bottom === 'number') o.grid.bottom += Math.round((z - 1) * 20);
    }
    bump(o.geo);
    bump(o.singleAxis);
    bump(o.parallel);
    [].concat(o.series || []).forEach((s) => {
      if (['treemap', 'sankey', 'funnel', 'graph', 'map'].includes(s.type)) bump(s);
    });
    ['xAxis', 'yAxis'].forEach((q) =>
      [].concat(o[q] || []).forEach((a) => {
        if (typeof a.nameGap === 'number') a.nameGap += Math.round((z - 1) * 14);
      }),
    );
  }
  /* map state-name labels: own colour / size (Colour & Font > Map colours) */
  if (o.geo && o.geo.label && (v.mapLabel || v.mapLabelSize)) {
    if (v.mapLabel) o.geo.label.color = v.mapLabel;
    if (v.mapLabelSize) o.geo.label.fontSize = v.mapLabelSize;
  }
  const A = v.anim || 'grow',
    dur = v.dur ?? 1000;
  if (A === 'none') o.animation = false;
  else {
    const ease =
      {
        grow: 'cubicOut',
        elastic: 'elasticOut',
        bounce: 'bounceOut',
        smooth: 'quinticInOut',
        linear: 'linear',
        back: 'backOut',
      }[A] || 'cubicOut';
    Object.assign(o, {
      animation: true,
      animationDuration: dur,
      animationEasing: ease,
      animationDurationUpdate: dur / 2,
      animationThreshold: 5000,
    });
    [].concat(o.series || []).forEach((s) => {
      if (v.stagger) s.animationDelay = (i) => i * 90;
      if (s.type === 'pie' && A === 'smooth') s.animationType = 'scale';
    });
  }
  return o;
}
