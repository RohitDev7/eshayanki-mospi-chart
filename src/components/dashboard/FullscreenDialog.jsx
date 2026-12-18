import { useEffect, useRef } from 'react';
import InteractiveChart from '../common/InteractiveChart.jsx';

export default function FullscreenDialog({ viz, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current && !ref.current.open && ref.current.showModal();
  }, []);
  const close = () => { ref.current?.close(); onClose(); };
  return (
    <dialog id="fs" ref={ref} onCancel={(e) => { e.preventDefault(); close(); }}>
      <div className="ctop">
        <b>{viz.title}</b>
        <button className="btn ghost" onClick={close}>Close</button>
      </div>
      <InteractiveChart viz={viz} />
    </dialog>
  );
}
