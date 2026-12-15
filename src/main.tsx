import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter/index.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import '@fontsource/poppins/latin-800.css';
import './styles/index.css';
import App from './App';

// Clear storage keys that are no longer used.
try {
  for (const k of ['metrics', 'volunteers', 'initiatives', 'logs', 'admin_auth']) localStorage.removeItem('renewea_' + k);
} catch { /* storage blocked */ }

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
