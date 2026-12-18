import { useState } from 'react';
import { PAGE, useApp } from '../context/AppContext.jsx';
import { CATS, TYPES, createViz } from '../engine/index.js';
import TemplateCard from '../components/templates/TemplateCard.jsx';

const typeName = (t) => (TYPES.find((x) => x[0] === t) || [])[1] || t;

export default function TemplatesPage() {
  const { setFile, setViz, setEditIdx, setPid, setSig, go } = useApp();
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();

  const pick = (t) => {
    const v = createViz(t);
    v.name = typeName(t);
    setFile(null); setEditIdx(null); setPid(null); setSig('');
    setViz(v);
    go(PAGE.EDITOR);
  };

  const groups = CATS.map((c) => [c, c[1].filter((t) => !query || (typeName(t) + ' ' + c[0]).toLowerCase().includes(query))])
    .filter(([c, ts]) => (!cat || cat === c[0]) && ts.length);

  return (
    <section className="scr">
      <div className="tp">
        <div className="tptabs">
          <button className="on">▦ Choose a template</button>
          <button onClick={() => { setFile(null); setViz(null); setEditIdx(null); setPid(null); go(PAGE.UPLOAD); }}>▤ Start with data</button>
        </div>
        <div className="tpbody">
          <aside className="tpside">
            <input type="search" placeholder="Search templates" value={q} onChange={(e) => setQ(e.target.value)} />
            <h3>Type</h3>
            <div id="tchips">
              {[['', 'All'], ...CATS.map((c) => [c[0], c[0]])].map(([k, n]) => (
                <button key={k} className={'chip' + (cat === k ? ' on' : '')} onClick={() => setCat(k)}>{n}</button>
              ))}
            </div>
          </aside>
          <div>
            {groups.length ? (
              groups.map(([c, ts]) => (
                <div key={c[0]}>
                  <h3 className="tph">{c[0]}</h3>
                  <div className="tgrid">
                    {ts.map((t) => <TemplateCard key={t} type={t} name={typeName(t)} onPick={pick} />)}
                  </div>
                </div>
              ))
            ) : (
              <div className="pempty"><b>No templates match your search.</b></div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
