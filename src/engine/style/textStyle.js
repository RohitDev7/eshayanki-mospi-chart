/* Applies the chosen text colour / font size / font to every text of a chart option. */

/* Text colour + font size are applied to EVERY text in the chart (title, legend, axes, data labels, pie / map / radar labels, source line,
   and text drawn by custom charts). Labels printed inside coloured shapes keep their contrast colour. */
const TXT = new Set([
  'textStyle',
  'label',
  'axisLabel',
  'nameTextStyle',
  'subtextStyle',
  'endLabel',
  'axisName',
  'detail',
]);
function fixTxt(t, k, keepColor) {
  if (!t || typeof t !== 'object' || Array.isArray(t)) return;
  t.fontSize = Math.max(6, Math.round((typeof t.fontSize === 'number' ? t.fontSize : 12) * k.z));
  t.fontFamily = k.f;
  if (k.ink && !keepColor) t.color = k.ink;
}
export function walkTxt(n, k, inSeries) {
  if (Array.isArray(n)) {
    n.forEach((x) => walkTxt(x, k, inSeries));
    return;
  }
  if (!n || typeof n !== 'object') return;
  for (const key of Object.keys(n)) {
    const val = n[key];
    if (key === 'tooltip' || key === 'renderItem' || key === 'links' || key === 'graphic') continue;
    if (key === 'data') {
      if (Array.isArray(val) && val.length <= 3000)
        val.forEach((it) => {
          if (it && typeof it === 'object' && !Array.isArray(it) && it.label) fixTxt(it.label, k, true);
        });
      continue;
    }
    if (TXT.has(key) || (inSeries && key === 'title')) {
      const keep = key === 'label' && typeof val?.position === 'string' && val.position.startsWith('inside');
      fixTxt(val, k, keep);
      continue;
    }
    if (key === 'series') {
      walkTxt(val, k, true);
      continue;
    }
    if (val && typeof val === 'object') walkTxt(val, k, inSeries && key !== 'series');
  }
}
export function fixCustom(r, k) {
  if (!r || typeof r !== 'object') return;
  if (r.type === 'text' && r.style) {
    r.style.fontSize = Math.max(6, Math.round((r.style.fontSize || 12) * k.z));
    r.style.fontFamily = k.f;
    if (k.ink && (!r.style.fill || r.style.fill === k.mute)) r.style.fill = k.ink;
  }
  if (Array.isArray(r.children)) r.children.forEach((c) => fixCustom(c, k));
}
