import { useApp } from '../../context/AppContext.jsx';
import { countIn, isOpen, kids } from '../../utils/projectTree.js';
import { AllIcon, FolderIcon } from './Icons.jsx';

function Row({ id, name, depth, hasKids, icon, data, selected, onSelect, onToggle, actions }) {
  const special = id === 'root' || id === 'all';
  return (
    <div
      className={'pt' + (selected ? ' on' : '')}
      style={{ paddingLeft: 6 + depth * 16 }}
      tabIndex={0}
      onClick={() => onSelect(id)}
    >
      <button
        className={'tg' + (hasKids ? '' : ' nokid')}
        title={isOpen(data, id) ? 'Collapse' : 'Expand'}
        onClick={(e) => { e.stopPropagation(); hasKids && onToggle(id); }}
      >
        {hasKids ? (isOpen(data, id) ? '▾' : '▸') : ''}
      </button>
      <span className="pi">{icon}</span>
      <span className="nm" title={name}>{name}</span>
      {!special && (
        <>
          <button className="ib" title="New subfolder" onClick={(e) => { e.stopPropagation(); actions.add(id); }}>＋</button>
          <button className="ib" title="Rename folder" onClick={(e) => { e.stopPropagation(); actions.rename(id); }}>✎</button>
          <button className="ib" title="Delete folder" onClick={(e) => { e.stopPropagation(); actions.remove(id); }}>🗑</button>
        </>
      )}
      <small>{countIn(data, id)}</small>
    </div>
  );
}

/* left side: search + folder tree */
export default function ProjectSidebar({ data, onToggle, actions }) {
  const { pjView, setPjView } = useApp();
  const select = (id) => setPjView({ ...pjView, sel: id, q: '' });

  const common = { data, selected: false, onSelect: select, onToggle, actions };
  const walk = (pid, depth) =>
    kids(data, pid).map((f) => {
      const sub = kids(data, f.id);
      return (
        <div key={f.id}>
          <Row {...common} id={f.id} name={f.name} depth={depth} hasKids={sub.length > 0} icon={<FolderIcon />} selected={pjView.sel === f.id} />
          {sub.length > 0 && isOpen(data, f.id) && walk(f.id, depth + 1)}
        </div>
      );
    });

  return (
    <aside className="pj-side">
      <input
        type="search" placeholder="Search projects" aria-label="Search projects"
        value={pjView.q} onChange={(e) => setPjView({ ...pjView, q: e.target.value })}
      />
      <div>
        <Row {...common} id="root" name="My projects" depth={0} hasKids={kids(data, null).length > 0} icon={<FolderIcon />} selected={pjView.sel === 'root'} />
        {isOpen(data, 'root') && walk(null, 1)}
        <button className="pt ptadd" onClick={() => actions.add(null, true)}>
          <span className="pi">＋</span>
          <span className="nm">Add new folder</span>
        </button>
        <Row {...common} id="all" name="All projects" depth={0} hasKids={false} icon={<AllIcon />} selected={pjView.sel === 'all'} />
      </div>
    </aside>
  );
}
