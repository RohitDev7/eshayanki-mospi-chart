import { download, esc, fileName } from './helpers.js';
import { resolveControls } from './controls.js';

/* "Download HTML": one self-contained file (chart engine inlined, data inside). */
export async function downloadHtml(viz) {
  const r = await fetch(new URL('engine/mospi-engine.iife.js', document.baseURI));
  if (!r.ok) throw new Error('engine not found');
  const lib = (await r.text()).replace(/<\/script/gi, '<\\/script');
  const { id, folder, updated, published, ...payload } = viz;
  const data = JSON.stringify(payload).replace(/</g, '\\u003c');
  const html =
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(viz.title)}</title>` +
    `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap">` +
    `<style>.ctrls{display:flex;flex-wrap:wrap;gap:8px 22px;padding:6px 8px;font-family:Poppins,sans-serif}.cg{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600}.seg{display:inline-flex;flex-wrap:wrap;background:#e1e4ec;padding:3px;border-radius:10px}.seg button{padding:7px 22px;border:0;border-radius:8px;background:none;color:#111;font:600 13px Poppins,sans-serif;cursor:pointer}.seg button.on{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);color:#1b2a6b}.cg select,.cg input{font:inherit;padding:5px 12px;border:1px solid #d6d6d6;border-radius:6px;background:#fff}.ctrls{justify-content:center}</style>` +
    `<body style="margin:0"><div id="b" class="ctrls"></div><div id="c"></div><script>var process={env:{NODE_ENV:"production"}};${lib}</script>` +
    `<script>var resolveControls=${resolveControls.toString()};const d=${data};const el=document.getElementById('c'),bar=document.getElementById('b');let sel={};` +
    `function draw(){const r=resolveControls(d,sel);bar.innerHTML='';bar.style.display=r.groups.length?'flex':'none';` +
    `r.groups.forEach(function(g){const w=document.createElement('div');w.className='cg';w.innerHTML='<span></span><div class="seg"></div>';w.firstChild.textContent=g.label+':';` +
    `if(g.style==='search'){const i=document.createElement('input');i.type='search';i.placeholder='Search…';i.value=g.current;i.oninput=function(){sel[g.key]=i.value;draw();setTimeout(function(){const n=document.querySelector('input[type=search]');n&&n.focus()},0)};w.lastChild.replaceWith(i)}else if(g.style==='dropdown'){const s=document.createElement('select');g.options.forEach(function(o){const op=document.createElement('option');op.value=o.value;op.textContent=o.label;if(o.value===g.current)op.selected=true;s.appendChild(op)});s.onchange=function(){sel[g.key]=s.value;draw()};w.lastChild.replaceWith(s)}else{` +
    `g.options.forEach(function(o){const b=document.createElement('button');b.textContent=o.label;if(o.value===g.current)b.className='on';b.onclick=function(){sel[g.key]=o.value;draw()};w.lastChild.appendChild(b)})}bar.appendChild(w)});` +
    `MoSPI.drawViz(el,r.shown)}draw();onresize=draw</script>`;
  download(fileName(viz) + '.html', new Blob([html], { type: 'text/html' }));
}
