import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/* small "⋯" popup menu, positioned under the button that opened it */
export default function ProjectMenu({ anchor, items, onClose }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    const r = anchor.getBoundingClientRect();
    const m = ref.current;
    setPos({
      top: Math.min(r.bottom + 4, window.innerHeight - m.offsetHeight - 8),
      left: Math.max(8, Math.min(r.right - m.offsetWidth, window.innerWidth - m.offsetWidth - 8)),
    });
  }, [anchor]);

  useEffect(() => {
    const t = setTimeout(() => document.addEventListener('click', onClose, { once: true }), 0);
    return () => { clearTimeout(t); document.removeEventListener('click', onClose); };
  }, [onClose]);

  return (
    <div ref={ref} className="pmenu" style={pos}>
      {items.map(([label, fn, red]) => (
        <button key={label} className={red ? 'red' : ''} onClick={() => { onClose(); fn(); }}>{label}</button>
      ))}
    </div>
  );
}
