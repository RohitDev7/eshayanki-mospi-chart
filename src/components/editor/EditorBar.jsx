export default function EditorBar({
  name, onName, saved, crumb, tab, onTab, canGoBack, backTitle, onBack,
  saveLabel, onSave, onPng, onHtml, editing, onAdd, onCancel, onDashboard, onPublish,
}) {
  return (
    <div className="ebar">
      {canGoBack && <button className="ib" title={backTitle} onClick={onBack}>←</button>}
      {/* <input id="name" aria-label="Project name" value={name} onChange={(e) => onName(e.target.value)} /> */}
      <h4 id="name" aria-label="Project name">{name}</h4>
      {/* <span id="saved">{saved}</span> */}
      {/* <span id="pcrumb" className="mut">{crumb}</span> */}
      <span className="grow" />
      <div className="seg">
        <button className={tab === 'preview' ? 'on' : ''} onClick={() => onTab('preview')}>Preview</button>
        <button className={tab === 'data' ? 'on' : ''} onClick={() => onTab('data')}>Data</button>
      </div>
      <span className="grow" />
      <button className="btn solid" onClick={onSave}>{saveLabel}</button>
      <button className="btn ghost" onClick={onPng}>⬇ PNG</button>
      <button className="btn ghost" onClick={onHtml}>⬇ HTML</button>
      <button className="btn ghost" onClick={onAdd}>{editing ? 'Update chart' : 'Add to dashboard'}</button>
      {editing && <button className="btn ghost" onClick={onCancel}>Cancel edit</button>}
      <button className="btn ghost" onClick={onDashboard}>Dashboard →</button>
      <button className="btn solid" onClick={onPublish}>Publish &amp; Embed</button>
    </div>
  );
}
