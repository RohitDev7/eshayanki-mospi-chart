import { useState } from 'react';

export default function PasteBox({ onLoad }) {
  const [text, setText] = useState('');
  return (
    <div className="pane">
      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Copy cells from Excel / Sheets and paste them here (including the header row)"
      />
      <button className="btn ghost" onClick={() => onLoad(text)}>Load pasted data</button>
    </div>
  );
}
