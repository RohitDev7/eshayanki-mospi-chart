import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [msg, setMsg] = useState('');
  const [on, setOn] = useState(false);
  const timer = useRef();

  const toast = useCallback((m) => {
    setMsg(m);
    setOn(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOn(false), 2800);
  }, []);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className={'toast' + (on ? ' on' : '')} role="status">
        {msg}
      </div>
    </ToastCtx.Provider>
  );
}
