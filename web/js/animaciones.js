/* ==========================================================================
   ANIMACIONES (web/js/animaciones.js) · GSAP
   - Carga GSAP bajo demanda sin bloquear el primer pintado.
   - Anima solo opacity y transform, respetando prefers-reduced-motion.
   ========================================================================== */

const BASE = new URL('../vendor/gsap/', import.meta.url);

export const SELECTOR_BLOQUES = [
  '.hero-slate', '.hero-titulo', '.hero-lado',
  '.poster-item', '.indice-fila', '.cap-fila', '.cierre-rodaje',
  '.serv-portada-img', '.serv-intro-grid', '.detalle-item', '.proceso-paso',
  '.estudio-quote', '.estudio-relato', '.estudio-foto', '.principio-card',
  '.callsheet', '.canal-card', '.legal-doc'
].join(', ');

let promesa = null;
let gsap = null;
let ctxVista = null;
let vistaAnimada = '';
let enEspera = false;

const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function cargarScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

export function cargar() {
  if (promesa) return promesa;
  if (reducido() || typeof window === 'undefined') return (promesa = Promise.resolve(false));
  promesa = cargarScript(new URL('gsap.min.js', BASE).href)
    .then(() => {
      gsap = window.gsap;
      if (!gsap) return false;
      gsap.defaults({ ease: 'power3.out', duration: 0.34 });
      return true;
    })
    .catch(() => false);
  return promesa;
}

function bloquesArriba(raiz, alto, max) {
  const elegidos = [];
  for (const el of raiz.querySelectorAll(SELECTOR_BLOQUES)) {
    if (elegidos.length >= max) break;
    if (elegidos.some(p => p.contains(el))) continue;
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    if (r.top >= alto) { if (r.top > alto * 1.8) break; continue; }
    elegidos.push(el);
  }
  return elegidos;
}

function entrada(vista, { tardia = false } = {}) {
  const sec = document.querySelector(`section[data-vista="${vista}"]`);
  if (!sec || !gsap) return;
  ctxVista?.revert();
  ctxVista = gsap.context(() => {
    const arriba = tardia ? [] : bloquesArriba(sec, window.innerHeight, 12);
    if (arriba.length) {
      gsap.from(arriba, {
        opacity: 0,
        y: 16,
        duration: 0.4,
        stagger: Math.min(0.04, 0.22 / arriba.length),
        clearProps: 'opacity,transform'
      });
    }
  }, sec);
}

export function trasRender(vista) {
  if (!gsap) {
    if (vista === 'inicio' && enEspera) return;
    const portada = vista === 'inicio' && !promesa;
    if (portada) enEspera = true;
    const pedir = () => cargar().then(ok => {
      const actual = document.documentElement.dataset.vista;
      if (!ok || actual !== vista) return;
      if (portada) { vistaAnimada = vista; requestAnimationFrame(() => entrada(vista, { tardia: true })); }
      else trasRender(vista);
    });
    if (portada && typeof requestIdleCallback === 'function') requestIdleCallback(pedir, { timeout: 2200 });
    else if (portada) setTimeout(pedir, 900);
    else pedir();
    return;
  }
  if (vista !== vistaAnimada) {
    vistaAnimada = vista;
    requestAnimationFrame(() => entrada(vista));
  }
}

export function contenido(el) {
  if (!el || !gsap || reducido()) return;
  const arriba = bloquesArriba(el, window.innerHeight, 12);
  if (arriba.length) {
    gsap.from(arriba, {
      opacity: 0,
      y: 12,
      duration: 0.26,
      stagger: Math.min(0.03, 0.16 / arriba.length),
      overwrite: true,
      clearProps: 'opacity,transform'
    });
  }
}

export function desplazarA(el, { block = 'start' } = {}) {
  if (!el) return;
  el.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth', block });
}

export function abrirPanel(panel) {
  if (!panel || !gsap || reducido()) return;
  gsap.fromTo(panel, { y: 20, opacity: 0.5 }, {
    y: 0, opacity: 1, duration: 0.24, overwrite: true, clearProps: 'transform,opacity'
  });
}

export const activo = () => Boolean(gsap);
