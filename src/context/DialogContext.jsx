import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

/* Promise based prompt dialog:  const r = await ask({ title, fields, ok, danger })  -> values object or null */
const DialogCtx = createContext(async () => null);
export const useAsk = () => useContext(DialogCtx);

export function DialogProvider({ children }) {
  const [cfg, setCfg] = useState(null);
  const resolver = useRef(null);
  const ref = useRef(null);

  const ask = useCallback(
    (c) =>
      new Promise((res) => {
        resolver.current = res;
        setCfg(c);
      }),
    []
  );

  const finish = (v) => {
    const r = resolver.current;
    resolver.current = null;
    ref.current?.open && ref.current.close();
    setCfg(null);
    r && r(v);
  };

  useEffect(() => {
    if (cfg && ref.current && !ref.current.open) {
      ref.current.showModal();
      ref.current.querySelector('input,select')?.focus();
    }
  }, [cfg]);

  const submit = (e) => {
    e.preventDefault();
    finish(Object.fromEntries(new FormData(e.target)));
  };

  return (
    <DialogCtx.Provider value={ask}>
      {children}
      <dialog
        id="pdlg"
        ref={ref}
        onCancel={(e) => {
          e.preventDefault();
          finish(null);
        }}
      >
        {cfg && (
          <form onSubmit={submit}>
            <h2>{cfg.title}</h2>
            <div>
              {(cfg.fields || []).map((f, i) =>
                f.type === 'text' ? (
                  <p key={i} className="mut" style={{ margin: '6px 0' }}>
                    {f.text}
                  </p>
                ) : f.type === 'select' ? (
                  <label key={i}>
                    {f.label}
                    <select name={f.name} defaultValue={f.value}>
                      {f.options.map((o) => (
                        <option key={o[0]} value={o[0]}>
                          {o[1]}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <label key={i}>
                    {f.label}
                    <input name={f.name} defaultValue={f.value || ''} placeholder={f.ph} autoComplete="off" />
                  </label>
                )
              )}
            </div>
            <div className="actions">
              <button type="button" className="btn ghost" onClick={() => finish(null)}>
                Cancel
              </button>
              <button className={'btn solid' + (cfg.danger ? ' danger' : '')}>{cfg.ok || 'Save'}</button>
            </div>
          </form>
        )}
      </dialog>
    </DialogCtx.Provider>
  );
}
