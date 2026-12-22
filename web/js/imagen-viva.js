/* ==========================================================================
   IMAGEN VIVA (web/js/imagen-viva.js)
   Sin escena 3D, la foto de la cámara hace el mismo viaje: se acerca, se entra
   por el objetivo y detrás está el papel de la página. Solo transform, así que
   lo mueve el compositor en cualquier móvil.
   ========================================================================== */
import { $ } from './sec-comun.js';

// Centro y radio del cristal en la imagen (proyección de scripts/camara/fijas.py).
const CENTRO = [.3177, .5151];
const RADIO = .079;
const raiz = document.documentElement;
let medidas = null;

const suave = x => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

function medir() {
  const img = $('.encuadre-camara');
  // Medidas de maquetación: no dependen de la transformación en curso.
  const lado = img.offsetWidth;
  const x = img.offsetLeft - lado / 2 + lado * CENTRO[0];
  const y = img.offsetTop - lado / 2 + lado * CENTRO[1];
  const w = innerWidth, h = innerHeight;
  medidas = { lado, x, y, w, h, escala: Math.hypot(w, h) * .62 / (lado * RADIO) };
}
addEventListener('resize', () => { medidas = null; }, { passive: true });

export const usarImagen = () => !raiz.classList.contains('escena-interactiva') &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches;

/** p: 0 encuadre de portada, 1 dentro del objetivo con el papel a pantalla completa. */
export function moverImagen(p) {
  const foto = $('.fondo-plato picture');
  const paso = $('.paso-papel');
  if (p <= 0) {
    foto.style.transform = paso.style.transform = '';
    paso.style.visibility = 'hidden';
    return;
  }
  if (!medidas) medir();
  const { x, y, w, h, escala, lado } = medidas;
  const e = suave(p / .9);
  const s = Math.exp(Math.log(escala) * e);
  // El centro del cristal viaja al centro de la pantalla.
  const c = suave(p / .6);
  const cx = x + (w / 2 - x) * c, cy = y + (h / 2 - y) * c;
  foto.style.transform = `translate3d(${cx}px, ${cy}px, 0) scale(${s}) translate3d(${-x}px, ${-y}px, 0)`;
  // El diafragma se abre en el centro del cristal hasta cubrirlo todo.
  const abre = suave((p - .42) / .58);
  const r = lado * RADIO * s * (.34 + .66 * abre) * suave((p - .3) / .2) + Math.hypot(w, h) * .56 * suave((p - .8) / .2);
  paso.style.visibility = r > 1 ? 'visible' : 'hidden';
  paso.style.transform = `translate3d(${cx}px, ${cy}px, 0) scale(${r / 100})`;
}

/** Anima el avance de la imagen de `desde` a `hasta` y avisa al terminar. */
export function viajarImagen(desde, hasta, ms, alTerminar, alAvanzar = () => {}) {
  let t = 0, antes = 0, raf = 0, vivo = true;
  medidas = null;
  const cuadro = ahora => {
    if (!vivo) return;
    t = Math.min(1, t + Math.min(34, ahora - (antes || ahora)) / ms);
    antes = ahora;
    // Al entrar acelera hasta el papel, donde la página toma el relevo; al salir
    // arranca ya en marcha y frena con suavidad.
    const k = hasta > desde ? t ** 2.3 : 1 - (1 - t) ** 2.3;
    moverImagen(desde + (hasta - desde) * k);
    alAvanzar(t);
    if (t >= 1) { vivo = false; alTerminar(); return; }
    raf = requestAnimationFrame(cuadro);
  };
  moverImagen(desde);
  raf = requestAnimationFrame(cuadro);
  return () => { if (!vivo) return; vivo = false; cancelAnimationFrame(raf); moverImagen(hasta); alTerminar(); };
}
