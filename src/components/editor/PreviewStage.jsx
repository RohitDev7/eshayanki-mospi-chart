import { useState } from 'react';
import InteractiveChart from '../common/InteractiveChart.jsx';

const DEVICES = { Desktop: '100%', Tablet: '760px', Mobile: '380px' };

export default function PreviewStage({ viz, redrawKey, onReady }) {
  const [device, setDevice] = useState('Desktop');
  const [showTable, setShowTable] = useState(false);
  const [head, ...body] = viz.rows;
  const cell = (c) => String(c ?? '');

  return (
    <div className="stage" id="previewTab">
      <div className="devices">
        {Object.keys(DEVICES).map((name) => (
          <button key={name} className={device === name ? 'on' : ''} onClick={() => setDevice(name)}>{name}</button>
        ))}
        <button className={showTable ? 'on' : ''} onClick={() => setShowTable(!showTable)}>Table view</button>
      </div>

      {/* the chart redraws itself whenever this frame changes width */}
      <div id="frame" style={{ maxWidth: DEVICES[device] }}>
        <InteractiveChart viz={viz} redrawKey={redrawKey} onReady={onReady} />
        {showTable && (
          <div id="table">
            <table>
              <thead>
                <tr>{head.map((c, j) => <th key={j}>{cell(c)}</th>)}</tr>
              </thead>
              <tbody>
                {body.map((r, i) => (
                  <tr key={i}>{r.map((c, j) => <td key={j}>{cell(c)}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
