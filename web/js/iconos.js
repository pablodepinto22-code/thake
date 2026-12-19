/* ==========================================================================
   ICONOS VECTORIALES PROPIOS (web/js/iconos.js)
   SVG inline limpios y coherentes, sin emojis ni librerías externas.
   ========================================================================== */
import { esc } from './sec-comun.js';

const TRAZOS = {
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  bajar: '<path d="M12 3v18m-7-7 7 7 7-7"/>',
  orbita: '<path d="M3 11c0-5.3 18-5.3 18 0s-18 5.3-18 0ZM6.5 13.8l3 2-3 2.5"/><path d="M12 4v2m0 12v2"/>',
  camara: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3z"/>',
  foto: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M8 6l1.5-2h5L16 6"/><circle cx="12" cy="12.5" r="3.5"/>',
  motion: '<path d="M4 17l5-5 4 4 7-9"/><path d="M15 7h5v5"/>',
  redes: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 18.5h4"/><path d="M10 9.5l5 3-5 3z"/>',
  play: '<path d="M7 5l12 7-12 7z"/>',
  flecha: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  telefono: '<path d="M6.5 4h3l1.5 4.5-2 1.5a12 12 0 005 5l1.5-2L20 14.5v3a2 2 0 01-2 2C10.5 19.5 4.5 13.5 4.5 6a2 2 0 012-2z"/>',
  correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  whatsapp: '<path d="M4.5 19.5l1.4-4.2A8 8 0 1112 20a8.1 8.1 0 01-3.8-.95z"/><path d="M9.5 9.2c.2-.3.5-.3.7-.3h.6c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6a5.4 5.4 0 002.6 2.6l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.6c0 .2 0 .5-.3.7-.5.4-1.3.7-2.2.4a8.2 8.2 0 01-4.8-4.8c-.3-.9 0-1.7.4-2.2z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M4.5 4.5l1.8 1.8M17.7 17.7l1.8 1.8M2.5 12H5M19 12h2.5M4.5 19.5l1.8-1.8M17.7 6.3l1.8-1.8"/>',
  luna: '<path d="M20 14.5A8 8 0 119.5 4a6.4 6.4 0 0010.5 10.5z"/>',
  cubo3d: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  copiar: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M6 15H5a2 2 0 01-2-2V5a2 2 0 012-2h8a2 2 0 012 2v1"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  ubicacion: '<path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 1113 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  inicio: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6h-5v6H4a1 1 0 01-1-1z"/>'
};

export function ico(nombre, cls = '') {
  const trazo = TRAZOS[nombre] || TRAZOS.flecha;
  return `<svg class="ic${cls ? ` ${esc(cls)}` : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trazo}</svg>`;
}

export function icoTxt(nombre, texto, cls = '') {
  return `<span class="ic-txt${cls ? ` ${esc(cls)}` : ''}">${ico(nombre)}<span>${esc(texto)}</span></span>`;
}
