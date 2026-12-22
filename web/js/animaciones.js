/* ==========================================================================
   ANIMACIONES (web/js/animaciones.js)
   Entradas por CSS (transform y opacity, en el compositor) y detalles de
   puntero. Sin librerías. Todo se omite con prefers-reduced-motion.
   ========================================================================== */
import { $, $$ } from './sec-comun.js';

const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const conVista = typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: view()');

const BLOQUES = [
  '.titulo-seccion p', '.tabs-linea', '.archivo-ctrls', '.cinta-pie', '.film-celda', '.poster-item', '.indice-fila',
  '.serv-ctas-inicio > *', '.serv-pieza', '.tira-fotos button', '.serv-intro-grid > *', '.estudio-relato > *',
  '.estudio-foto', '.callsheet', '.canal-card', '.legal-doc > *'
].join(', ');

/* El titular entra palabra a palabra desde detrás de su línea. */
function partirTitular(h1) {
  if (h1.dataset.partido) return;
  h1.dataset.partido = '1';
  let i = 0;
  const envolver = nodo => {
    for (const hijo of [...nodo.childNodes]) {
      if (hijo.nodeType === 3) {
        const trozos = hijo.textContent.split(/(\s+)/);
        hijo.replaceWith(...trozos.filter(Boolean).map(t => {
          if (/^\s+$/.test(t)) return document.createTextNode(' ');
          const caja = document.createElement('span');
          caja.className = 'palabra';
          caja.style.setProperty('--i', i++);
          const dentro = document.createElement('span');
          dentro.textContent = t;
          caja.append(dentro);
          return caja;
        }));
      } else if (hijo.classList?.contains('enfasis')) hijo.style.setProperty('--i', i++);
    }
  };
  envolver(h1);
}

export function entrada(vista) {
  const sec = document.querySelector(`section.vista[data-vista="${vista}"]`);
  if (!sec || reducido()) return;
  const h1 = $('.titulo-seccion h1', sec);
  if (h1) partirTitular(h1);
  // Primero se mide todo y después se escribe: un solo cálculo de layout.
  const alto = innerHeight, ancho = innerWidth;
  const visibles = $$(BLOQUES, sec).filter(el => {
    const r = el.getBoundingClientRect();
    return r.width && r.top <= alto && r.bottom >= 0 && r.left <= ancho;
  });
  visibles.forEach((el, i) => {
    el.style.setProperty('--i', Math.min(i, 9));
    el.classList.add('entra');
    el.addEventListener('animationend', () => { el.classList.remove('entra'); el.style.removeProperty('--i'); }, { once: true });
  });
}

/* Lo que está por debajo del pliegue se revela con el scroll. Donde existe
   animation-timeline lo hace el compositor (ver relato.css). */
let observador;
export function trasRender(vista) {
  observador?.disconnect();
  if (conVista || reducido() || !window.IntersectionObserver) return;
  observador = new IntersectionObserver((entradas, origen) => {
    for (const { target, isIntersecting } of entradas) {
      if (!isIntersecting) continue;
      origen.unobserve(target);
      target.classList.add('revelado');
    }
  }, { rootMargin: '0px 0px -4% 0px' });
  const sec = document.querySelector(`section.vista[data-vista="${vista}"]`);
  for (const el of $$('.poster-marco, .cap-fila, .cierre-titulo, .bloque-cab h2, .proceso-paso, .principio-card, .tira-fotos button', sec)) {
    if (el.getBoundingClientRect().top >= innerHeight) observador.observe(el);
  }
}

export function desplazarA(el, { block = 'start' } = {}) {
  el?.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth', block });
}

/* ---------- Inercia al soltar la cinta ---------- */
export function lanzarCinta(pista, velocidad) {
  if (reducido() || Math.abs(velocidad) < .05) return;
  let v = Math.max(-4.5, Math.min(4.5, velocidad));
  let antes = 0;
  let x = pista.scrollLeft;
  const id = pista.dataset.inercia = String(performance.now());
  pista.style.scrollSnapType = 'none';
  const cuadro = t => {
    if (pista.dataset.inercia !== id || !pista.isConnected) return;
    const dt = Math.min(34, t - (antes || t));
    antes = t;
    x += v * dt;
    pista.scrollLeft = x;
    v *= Math.exp(-dt / 325);
    if (Math.abs(v) < .02 || Math.abs(pista.scrollLeft - x) > 2) { frenarCinta(pista); return; }
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
}
export function frenarCinta(pista) {
  delete pista.dataset.inercia;
  pista.style.scrollSnapType = '';
}

/* ---------- Fotograma flotante del índice ---------- */
export function iniciarFlotante() {
  if (!fino() || reducido()) return;
  const caja = document.createElement('div');
  caja.className = 'flotante';
  caja.setAttribute('aria-hidden', 'true');
  document.body.append(caja);
  let fila = null, x = 0, y = 0, mx = 0, my = 0, raf = 0, antes = 0;
  const cuadro = t => {
    const dt = Math.min(34, t - (antes || t));
    antes = t;
    const k = 1 - Math.exp(-dt / 90);
    const dx = mx - x;
    x += dx * k;
    y += (my - y) * k;
    caja.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${Math.max(-7, Math.min(7, dx * .035)).toFixed(2)}deg)`;
    raf = fila || Math.abs(dx) > .4 ? requestAnimationFrame(cuadro) : 0;
    if (!raf) antes = 0;
  };
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const nueva = e.target.closest?.('.indice-fila') || null;
    if (nueva) { mx = Math.min(innerWidth - 190, e.clientX + 210); my = Math.max(130, Math.min(innerHeight - 130, e.clientY)); }
    if (nueva === fila) return;
    if (nueva) {
      if (!fila) { x = mx; y = my; }
      const img = $('.indice-preview img', nueva).cloneNode();
      img.removeAttribute('loading');
      img.sizes = '360px';
      img.alt = '';
      caja.style.setProperty('--r', nueva.style.getPropertyValue('--r') || 1.778);
      caja.append(img);
      requestAnimationFrame(() => img.classList.add('dentro'));
      while (caja.children.length > 2) caja.firstChild.remove();
    }
    fila = nueva;
    caja.classList.toggle('visible', Boolean(fila));
    if (!raf) raf = requestAnimationFrame(cuadro);
  }, { passive: true });
  document.addEventListener('scroll', () => { if (fila) { fila = null; caja.classList.remove('visible'); } }, { passive: true });
}
