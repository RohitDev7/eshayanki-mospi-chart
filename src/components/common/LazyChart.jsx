import { useEffect, useRef, useState } from 'react';
import ChartCanvas from './ChartCanvas.jsx';

/* A chart that is drawn only when it scrolls into view (used for thumbnails) */
export default function LazyChart({ viz, opts, className, height, margin = '120px' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.some((e) => e.isIntersecting) && (setVisible(true), io.disconnect()),
      { rootMargin: margin }
    );
    ref.current && io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);

  return (
    <div ref={ref} className={className} style={{ minHeight: height }}>
      {visible && <ChartCanvas viz={viz} opts={opts} />}
    </div>
  );
}
