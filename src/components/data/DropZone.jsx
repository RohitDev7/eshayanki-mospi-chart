import { useRef, useState } from 'react';

export default function DropZone({ onFile }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const open = () => input.current.click();

  return (
    <div className="pane">
      <div
        className={'drop' + (over ? ' over' : '')}
        tabIndex={0}
        onClick={open}
        onKeyDown={(e) => e.key === 'Enter' && open()}
        onDragEnter={(e) => { e.preventDefault(); setOver(true); }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          onFile(e.dataTransfer.files[0]);
        }}
      >
        <div className="dz-i">⬆</div>
        <div className="dz-h">Drag &amp; drop your file here</div>
        <div className="dz-s">Excel (.xlsx, .xls) or CSV · processed in your browser</div>
        <button className="btn ghost" onClick={(e) => { e.stopPropagation(); open(); }}>
          Browse files
        </button>
        <input
          ref={input}
          type="file"
          accept=".csv,.xlsx,.xls"
          hidden
          onChange={(e) => {
            onFile(e.target.files[0]);
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
}
