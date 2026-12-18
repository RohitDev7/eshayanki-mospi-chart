/* Viewer controls (like Flourish "Controls & filters").
   viz.filters   = names of text columns used as filters (e.g. ["Sector"] or ["Index/Inflation"]); the viewer picks one value, rows are filtered
   viz.switcher  = true -> viewer can switch between the value columns (e.g. Rural / Urban / Combined)
   viz.typeChoices = [{ id, name }]  chart types the viewer can switch between (buttons)
   viz.search    = true -> a search box that keeps only the rows whose X value contains the typed text
   viz.ctrl      = { [key]: { label, style } }  label text and style ("dropdown" | "tabs") edited in the sidebar
                   key is "f:<column name>", "metric", "type" or "search"

   resolveControls(viz, sel) returns:
     groups: the controls to show   [{ key, label, style, current, options: [{ value, label }] }]
     shown:  the viz to draw (filtered rows / chosen value column)
   This function must stay self-contained (no outside variables): it is also copied into the exported HTML file. */
export function resolveControls(viz, sel) {
  /* older saved charts used viz.controls = [{kind:'filter'|'values', column, label, style}] -> convert */
  if (viz.controls && !viz.filters && !viz.ctrl && !viz.switcher) {
    const ctrl = {};
    const filters = [];
    let switcher = false;
    viz.controls.forEach((c) => {
      if (c.kind === 'filter') { filters.push(c.column); ctrl['f:' + c.column] = { label: c.label, style: c.style }; }
      else if (c.kind === 'values') { switcher = true; ctrl.metric = { label: c.label, style: c.style }; }
    });
    viz = { ...viz, filters, switcher, ctrl };
  }
  const head = viz.rows[0];
  const body = viz.rows.slice(1);
  const cfg = viz.ctrl || {};
  const isNum = (v) => v !== '' && v != null && isFinite(Number(String(v).replace(/[,%₹\s]/g, '')));
  const groups = [];
  const filterCols = [];
  let rows = body;

  (viz.filters || []).forEach((name) => {
    const idx = head.indexOf(name);
    if (idx < 0 || idx === viz.x) return;
    const values = [];
    body.forEach((r) => {
      const s = String(r[idx] == null ? '' : r[idx]);
      if (s !== '' && values.indexOf(s) < 0) values.push(s);
    });
    if (values.length < 2) return;
    const key = 'f:' + name;
    const c = cfg[key] || {};
    const current = values.indexOf(sel[key]) >= 0 ? sel[key] : values[0];
    filterCols.push(idx);
    groups.push({ key, label: c.label || name, style: c.style || 'dropdown', current, options: values.map((v) => ({ value: v, label: v })) });
    rows = rows.filter((r) => String(r[idx] == null ? '' : r[idx]) === current);
  });

  let y = viz.y.filter((i) => filterCols.indexOf(i) < 0);
  if (!y.length) y = viz.y;
  let yLabel = viz.yLabel;
  let type = viz.type;

  if (viz.switcher) {
    /* every numeric column (except X and filter columns) becomes a choice */
    const cols = head
      .map((h, i) => i)
      .filter((i) => {
        if (i === viz.x || filterCols.indexOf(i) >= 0) return false;
        const f = body.filter((r) => r[i] !== '' && r[i] != null);
        return f.length > 0 && f.filter((r) => isNum(r[i])).length >= f.length * 0.7;
      });
    if (cols.length > 1) {
      const values = cols.map(String);
      const c = cfg.metric || {};
      const first = values.indexOf(String(y[0])) >= 0 ? String(y[0]) : values[0];
      const current = values.indexOf(sel.metric) >= 0 ? sel.metric : first;
      groups.push({ key: 'metric', label: c.label || 'Show', style: c.style || 'tabs', current, options: cols.map((i) => ({ value: String(i), label: String(head[i] || 'Column ' + (i + 1)) })) });
      y = [+current];
      yLabel = String(head[y[0]]);
    }
  }

  if (viz.typeChoices && viz.typeChoices.length > 1) {
    const values = viz.typeChoices.map((t) => t.id);
    const c = cfg.type || {};
    const current = values.indexOf(sel.type) >= 0 ? sel.type : values.indexOf(viz.type) >= 0 ? viz.type : values[0];
    groups.push({ key: 'type', label: c.label || 'Chart style', style: c.style || 'tabs', current, options: viz.typeChoices.map((t) => ({ value: t.id, label: t.name })) });
    type = current;
  }

  if (viz.search) {
    const c = cfg.search || {};
    const q = String(sel.search || '').trim().toLowerCase();
    groups.push({ key: 'search', label: c.label || 'Find', style: 'search', current: sel.search || '', options: [] });
    if (q) rows = rows.filter((r) => String(r[viz.x] == null ? '' : r[viz.x]).toLowerCase().indexOf(q) >= 0);
  }

  if (!groups.length) return { groups, shown: viz };
  return { groups, shown: { ...viz, type, rows: [head].concat(rows), y, yLabel } };
}

/* text columns that make good filters: not the X column, not numeric, 2+ different values */
export function filterCandidates(viz, numericCols) {
  const body = viz.rows.slice(1);
  return viz.rows[0]
    .map((name, i) => ({ name: String(name), i }))
    .filter(({ name, i }) => name && i !== viz.x && !numericCols.includes(i) && new Set(body.map((r) => r[i]).filter((c) => c !== '' && c != null)).size >= 2)
    .map(({ name }) => name);
}
