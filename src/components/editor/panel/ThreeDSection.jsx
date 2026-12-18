import { CheckField } from './Controls.jsx';

export default function ThreeDSection({ viz, onChange }) {
  return (
    <details open>
      <summary>3D settings</summary>
      <CheckField viz={viz} k="rotate" label="Auto rotate" onChange={onChange} />
      <p className="hint">Drag with the mouse to rotate, scroll to zoom.</p>
    </details>
  );
}
