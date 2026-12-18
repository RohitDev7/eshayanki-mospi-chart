import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/app.css';
import App from './App.jsx';
import { AppProvider } from './context/AppContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { DialogProvider } from './context/DialogContext.jsx';

/* Errors thrown by browser extensions (e.g. React DevTools "Bridge has been shut down") are not app errors:
   do not show them in the red development overlay. */
window.addEventListener('error', (e) => {
  if (String(e.filename || '').startsWith('chrome-extension://')) e.stopImmediatePropagation();
}, true);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <DialogProvider>
        <AppProvider>
          <App />
        </AppProvider>
      </DialogProvider>
    </ToastProvider>
  </StrictMode>
);
