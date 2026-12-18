import { useEffect, useState } from 'react';
import InteractiveChart from '../components/common/InteractiveChart.jsx';
import { decodeViz } from '../utils/vizCodec.js';

/* Public embed page: #/view/<encoded chart>. No login needed, so it works inside an iframe. */
export default function ViewPage({ code }) {
  const [viz, setViz] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    decodeViz(code)
      .then((d) => {
        if (!live) return;
        document.title = d.title || 'Visualization';
        setViz(d);
        setError('');
      })
      .catch(() => live && setError('Could not load the visualization. The URL is incomplete or incorrect.'));
    return () => { live = false; };
  }, [code]);

  return (
    <>
      {viz && <InteractiveChart viz={viz} />}
      {error && <div style={{ padding: 24, color: '#000' }}>{error}</div>}
    </>
  );
}
