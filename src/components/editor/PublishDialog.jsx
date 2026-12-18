import { useEffect, useRef, useState } from 'react';
import { encodeViz } from '../../utils/vizCodec.js';
import { esc } from '../../utils/helpers.js';
import { resolveControls } from '../../utils/controls.js';
import { vizHeight } from '../../engine/index.js';
import { useToast } from '../../context/ToastContext.jsx';

/* Publish & Embed: builds the view URL (chart stored inside the URL) and the iframe embed code */
export default function PublishDialog({ viz, onClose }) {
  const ref = useRef(null);
  const toast = useToast();
  const [enc, setEnc] = useState('');

  useEffect(() => {
    if (!viz) return;
    const { id, ...rest } = viz;
    encodeViz(rest).then(setEnc);
    ref.current && !ref.current.open && ref.current.showModal();
  }, [viz]);

  const root = window.location.href.split('#')[0]; // jis URL par app khuli hai wahi (local ya UAT)
  const url = enc ? `${root}#/view/${enc}` : '';
  const code = viz && enc
    ? `<iframe src="${url}" title="${esc(viz.title)}" width="100%" height="${vizHeight(viz) + (resolveControls(viz, {}).groups.length ? 70 : 20)}" style="border:0" loading="lazy"></iframe>`
    : '';
  const notes = [];
  if (url.startsWith('file:')) notes.push('This is a local file URL and will work only on this computer. Open the app from a server (localhost or UAT) to get a shareable URL.');
  if (url.length > 8000) notes.push(`The URL is very long (${url.length} characters). For large data, create a short URL via a server/API.`);

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (x) {
      /* ignore */
    }
    toast('Copied');
  };
  const close = () => { ref.current?.close(); onClose(); };

  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); close(); }}>
      <h2>Published ✔</h2>
      <p className="warn">{notes.join(' ')}</p>
      <label>Visualization URL<textarea rows={3} readOnly value={url} /></label>
      <button className="btn ghost" onClick={() => copy(url)}>Copy URL</button>{' '}
      <a className="btn ghost" href={url} target="_blank" rel="noreferrer">Open</a>
      <label>Embed code (paste into the eSankhyiki page)<textarea rows={4} readOnly value={code} /></label>
      <button className="btn ghost" onClick={() => copy(code)}>Copy embed code</button>
      <p className="muted" style={{ fontSize: 12 }}>Base URL (auto-detected): {root}</p>
      <div className="actions"><button className="btn solid" onClick={close}>Done</button></div>
    </dialog>
  );
}
