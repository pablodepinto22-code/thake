/* ==========================================================================
   UTILIDADES COMUNES (web/js/sec-comun.js)
   Escape seguro para HTML, selectores cortos y formateadores puros.
   ========================================================================== */

export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Quita espacios, guiones y signos para construir enlaces tel: y wa.me. */
export const telLimpio = tel => String(tel ?? '').replace(/[^\d]/g, '');

/** Normaliza texto para búsquedas sin tildes ni mayúsculas. */
export const normalizarTexto = txt => String(txt ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim();

/** Formatea segundos a MM:SS. */
export function formatoDuracion(seg) {
  const s = Math.max(0, Math.round(Number(seg) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
