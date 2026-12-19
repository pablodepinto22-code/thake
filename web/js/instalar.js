import { VERSION } from './version.js';

/** Registra el service worker y recarga limpiamente si se publica una nueva versión. */
export function iniciarInstalar() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;

  const habiaVersion = Boolean(navigator.serviceWorker.controller);
  let recargado = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!habiaVersion || recargado || document.querySelector('dialog[open]')) return;
    recargado = true;
    location.reload();
  });

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        reg.update().catch(() => {});
        comprobarVersion();
      }
    });
  }).catch(() => {});
}

async function comprobarVersion() {
  if (VERSION === 'dev') return;
  try {
    const res = await fetch('./version.json', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.v && data.v !== VERSION && !document.querySelector('dialog[open]')) {
      location.reload();
    }
  } catch { /* sin red */ }
}

iniciarInstalar();
