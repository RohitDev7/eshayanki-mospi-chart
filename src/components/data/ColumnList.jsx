import { useState } from 'react';

const TYPE_LABEL = { n: 'Num', d: 'Date', t: 'Text' };

/* checkable + drag to reorder list of columns */
export default function ColumnList({ cols, checked, onToggle, onMove }) {
  const [drag, setDrag] = useState(null);
  return (
    <div>
      {cols.map((x, i) => (
        <div
          key={x.idx + x.name}
          className={'ci' + (checked[x.name] ? ' on' : '') + (drag === i ? ' drag' : '')}
          draggable
          onDragStart={(e) => { e.dataTransfer.setData('text/plain', i); setDrag(i); }}
          onDragEnd={() => setDrag(null)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const from = +e.dataTransfer.getData('text/plain');
            setDrag(null);
            if (from !== i) onMove(from, i);
          }}
        >
          <span className="grip">⋮⋮</span>
          <input type="checkbox" checked={!!checked[x.name]} onChange={(e) => onToggle(x.name, e.target.checked)} aria-label={x.name} />
          <span className="nm" title={x.name}>{x.name}</span>
          <span className={'ty ' + x.type}>{TYPE_LABEL[x.type]}</span>
        </div>
      ))}
    </div>
  );
}
