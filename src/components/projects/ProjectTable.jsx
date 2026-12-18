import { FolderIcon } from './Icons.jsx';
import { fmtDate } from '../../utils/helpers.js';

/* list view */
export default function ProjectTable({ folders, items, typeName, folderLabel, folderText, onOpenFolder, onOpenProject, onMenu }) {
  return (
    <table className="ptable">
      <thead>
        <tr><th>Name</th><th>Type</th><th>Folder</th><th>Last edited</th><th>Status</th><th></th></tr>
      </thead>
      <tbody>
        {folders.map((x) => (
          <tr key={x.id} className="pfold" onClick={() => onOpenFolder(x.id)}>
            <td><span className="pi"><FolderIcon /></span> <b>{x.name}</b></td>
            <td>Folder</td><td>—</td><td>—</td><td>{folderText(x.id)}</td>
            <td><button className="ib pm" onClick={(e) => { e.stopPropagation(); onMenu('folder', x.id, e.currentTarget); }}>⋯</button></td>
          </tr>
        ))}
        {items.map((p) => (
          <tr key={p.id} onClick={() => onOpenProject(p.id)}>
            <td><b>{p.name}</b></td>
            <td>{typeName(p.type)}</td>
            <td>{folderLabel(p)}</td>
            <td>{fmtDate(p.upd)}</td>
            <td>{p.pub ? <span className="pubb">Published</span> : 'Draft'}</td>
            <td><button className="ib pm" onClick={(e) => { e.stopPropagation(); onMenu('project', p.id, e.currentTarget); }}>⋯</button></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
