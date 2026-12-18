import { useEffect, useState } from 'react';
import { PAGE, useApp } from '../context/AppContext.jsx';
import Stat from '../components/data/Stat.jsx';

export default function ParsePage() {
  const { file, go } = useApp();
  const sh = file.sheets[file.active];
  const [pct, setPct] = useState(0);
  const done = pct >= 100;

  useEffect(() => {
    const t = setInterval(() => setPct((p) => Math.min(100, p + 4)), 45);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="scr">
      <div className="hero">
        <div className="card an">
          <div className={'spin' + (done ? ' stop' : '')} />
          <h2>{done ? 'Analysis complete!' : 'Analyzing your data…'}</h2>
          <p className="sub">
            {done ? 'Your data is ready for dashboard generation.' : 'Extracting columns, detecting data types.'}
          </p>
          <div className="stats2">
            <Stat label="Rows detected" value={(sh.rows.length - 1).toLocaleString('en-IN')} />
            <Stat label="Columns" value={sh.cols.length} />
          </div>
          <div className="bar"><i style={{ width: pct + '%' }} /></div>
          <p className="mut">{done ? 'Done' : 'Processing… ' + pct + '%'}</p>
          {done && (
            <button className="btn solid" autoFocus onClick={() => go(PAGE.COLUMNS)}>Continue →</button>
          )}
        </div>
      </div>
    </section>
  );
}
