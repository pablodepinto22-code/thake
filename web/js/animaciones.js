/* ==========================================================================
   ANIMACIONES (web/js/animaciones.js) · GSAP + Inclinación 3D
   - Carga GSAP bajo demanda sin bloquear el primer pintado.
   - Anima solo opacity y transform, respetando prefers-reduced-motion.
   - Añade inclinación 3D táctil a las tarjetas (.tarjeta-3d) en escritorio.
   ========================================================================== */

const BASE = new URL('../vendor/gsap/', import.meta.url);

export const SELECTOR_BLOQUES = [
  '.hero-texto', '.cifra-item', '.disc-card', '.obra-card', '.banda-cta',
  '.serv-hero', '.detalle-item', '.proceso-paso', '.faq-item',
  '.estudio-relato', '.estudio-foto', '.principio-card', '.newsletter-caja',
  '.panel-form', '.canal-card', '.legal-doc'
].join(', ');

let promesa = null;
let gsap = null;
let ctxVista = null;
let vistaAnimada = '';
let enEspera = false;

const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = () => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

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
      gsap.defaults({ ease: 'power2.out', duration: 0.28 });
      return true;
    })
    .catch(() => false);
  return promesa;
}

const CLASE_ANIM = 'gsap-anim';
const marcar = els => { for (const el of els) el.classList.add(CLASE_ANIM); };
const desmarcar = els => () => { for (const el of els) el.classList.remove(CLASE_ANIM); };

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
  desmarcar(document.querySelectorAll(`.${CLASE_ANIM}`))();
  ctxVista = gsap.context(() => {
    const arriba = tardia ? [] : bloquesArriba(sec, window.innerHeight, 12);
    if (arriba.length) {
      marcar(arriba);
      gsap.from(arriba, {
        opacity: 0,
        y: 12,
        duration: 0.34,
        stagger: Math.min(0.035, 0.18 / arriba.length),
        clearProps: 'opacity,transform',
        onComplete: desmarcar(arriba),
        onInterrupt: desmarcar(arriba)
      });
    }
  }, sec);
}

export function trasRender(vista) {
  const sec = document.querySelector(`section[data-vista="${vista}"]`);
  if (sec) enlazarTarjetas3D(sec);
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
  if (!el) return;
  enlazarTarjetas3D(el);
  if (!gsap || reducido()) return;
  const arriba = bloquesArriba(el, window.innerHeight, 12);
  if (arriba.length) {
    marcar(arriba);
    gsap.from(arriba, {
      opacity: 0,
      y: 10,
      duration: 0.24,
      stagger: Math.min(0.025, 0.14 / arriba.length),
      overwrite: true,
      clearProps: 'opacity,transform',
      onComplete: desmarcar(arriba),
      onInterrupt: desmarcar(arriba)
    });
  }
}

export function desplazarA(el, { block = 'start' } = {}) {
  if (!el) return;
  el.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth', block });
}

export function abrirPanel(panel) {
  if (!panel || !gsap || reducido()) return;
  gsap.fromTo(panel, { y: 24, opacity: 0.5 }, {
    y: 0, opacity: 1, duration: 0.24, overwrite: true, clearProps: 'transform,opacity'
  });
}

/** Inclinación 3D sutil en tarjetas de escritorio al mover el puntero. */
export function enlazarTarjetas3D(raiz = document) {
  if (reducido() || !fino()) return;
  for (const el of raiz.querySelectorAll('.tarjeta-3d')) {
    if (el.dataset.tilt === '1') continue;
    el.dataset.tilt = '1';
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--ry', `${(x * 5.2).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-y * 4.5).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
    });
  }
}

export const activo = () => Boolean(gsap);
