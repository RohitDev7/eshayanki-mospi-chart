import { useEffect, useRef } from 'react';
import { drawViz } from '../../engine/index.js';

/* Draws a chart into a div using the chart engine.
   - viz: chart config      - opts: engine options (thumb, height...)
   - redrawKey: change it to force a redraw (e.g. "Replay" button)
   - onReady(chart): receives the chart instance (used for PNG export)
   The chart is redrawn automatically when the width of its box changes
   (window resize, Tablet / Mobile preview, side panel, ...). */
export default function ChartCanvas({ viz, opts, redrawKey = 0, onReady, className, style }) {
  const ref = useRef(null);

  const draw = () => {
    const el = ref.current;
    if (!el || !viz) return;
    try {
      const chart = drawViz(el, viz, opts || {});
      onReady && onReady(chart);
    } catch (e) {
      console.error(e);
      el.textContent = 'This chart could not be drawn with the current data.';
    }
  };

  // draw on first render and when the chart config changes
  useEffect(() => {
    if (ref.current) ref.current._ms = null; // map intro animation runs again on redraw
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viz, redrawKey]);

  // redraw when the width changes
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let lastWidth = el.clientWidth;
    let timer;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === lastWidth) return; // height changes (made by the chart itself) are ignored
      clearTimeout(timer);
      timer = setTimeout(() => {
        draw();
        lastWidth = el.clientWidth;
      }, 100);
    });
    observer.observe(el);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viz]);

  return <div ref={ref} className={className} style={style} />;
}
