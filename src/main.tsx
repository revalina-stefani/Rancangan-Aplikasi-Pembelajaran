import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import App from './App';
import './styles/index.css';

// Build `--mode standalone`: berjalan tanpa server (satu halaman web).
const STANDALONE = import.meta.env.MODE === 'standalone';

// PWA: daftarkan service worker hanya di build produksi biasa,
// supaya saat pengembangan perubahan kode langsung terlihat.
if (import.meta.env.PROD && !STANDALONE && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* tanpa service worker aplikasi tetap berjalan normal */
    });
  });
}

function render() {
  const Router = STANDALONE ? HashRouter : BrowserRouter;
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Router>
        <App />
      </Router>
    </StrictMode>,
  );
}

if (STANDALONE) {
  void import('./lib/standaloneApi').then(({ installStandaloneApi }) => {
    installStandaloneApi();
    render();
  });
} else {
  render();
}
