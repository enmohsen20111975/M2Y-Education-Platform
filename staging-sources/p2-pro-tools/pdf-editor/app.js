import { initUI, setStatus } from './ui.js';
import { initOcrControls } from './ocr.js';
import { initToolsPalette } from './tools-palette.js';

window.addEventListener('DOMContentLoaded', async () => {
  await initUI();
  initOcrControls();
  initToolsPalette();
  registerServiceWorker();
  setupShortcuts();
});

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    const secure = window.isSecureContext; // SW requires https or localhost
    if (!secure) {
      console.warn('Service worker requires a secure context (https/localhost).');
      return;
    }
    navigator.serviceWorker.register('./sw.js').then(() => {
      console.log('Service worker registered');
    }).catch((err) => console.warn('SW registration failed', err));
  }
}

function setupShortcuts() {
  window.addEventListener('keydown', (e) => {
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key.toLowerCase() === 's') { e.preventDefault(); document.getElementById('btn-save')?.click(); }
    if (ctrl && e.key.toLowerCase() === 'o') { e.preventDefault(); document.getElementById('btn-open')?.click(); }
    if (ctrl && e.key.toLowerCase() === 'n') { e.preventDefault(); document.getElementById('btn-new')?.click(); }
    if (ctrl && e.key.toLowerCase() === 'p') { e.preventDefault(); document.getElementById('btn-print')?.click(); }
  });
}
