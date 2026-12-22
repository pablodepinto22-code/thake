/* ==========================================================================
   TRÁNSITO ENTRE SECCIONES (web/js/transito.js)
   La página se cambia detrás del diafragma. Con escena 3D lo cierra la propia
   cámara (fondo-3d.js); sin ella, un diafragma dibujado en 2D con la misma curva.
   ========================================================================== */
import { $ } from './sec-comun.js';
import { volar, aterrizar, calcularCorte, VUELO_MS } from './fondo-3d.js';
import { usarImagen, moverImagen, viajarImagen } from './imagen-viva.js';

const NOMBRES = {
  inicio: 'Inicio', trabajos: 'Proyectos', servicios: 'Servicios',
  estudio: 'Estudio', contacto: 'Contacto', legal: 'Legal'
};
const raiz = document.documentElement;
const tactil = () => matchMedia('(pointer: coarse)').matches;
let cancelar = null;

function rotular(vista) {
  const el = document.createElement('div');
  el.className = 'corte-rotulo';
  el.setAttribute('aria-hidden', 'true');
  const cinta = document.createElement('span');
  cinta.textContent = NOMBRES[vista];
  el.append(cinta);
  document.body.append(el);
  return el;
}

/* Nueve palas en espiral. La pala se dibuja una sola vez en un lienzo aparte;
   en cada fotograma solo se estampa girada, que es barato en cualquier móvil. */
function crearPala(R) {
  const c = document.createElement('canvas');
  const lado = Math.min(1024, Math.ceil(R * 1.25));
  c.width = c.height = lado;
  const g = c.getContext('2d');
  const k = lado / (R * 1.25);
  g.scale(k, k);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(R * .16, R * .3, R * .62, R * .62, R * .72, R * 1.25);
  g.lineTo(R * 1.25, R * 1.25);
  g.lineTo(R * 1.25, 0);
  g.closePath();
  const d = g.createLinearGradient(0, 0, R * .5, R * .62);
  d.addColorStop(0, '#484b4d');
  d.addColorStop(.35, '#2b2d2f');
  d.addColorStop(1, '#0e0f10');
  g.fillStyle = d;
  g.fill();
  g.strokeStyle = 'rgb(255 255 255 / 20%)';
  g.lineWidth = 1.4 / k;
  g.stroke();
  return c;
}

function dibujarIris(g, w, h, R, pala, radio, giro) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#0c0d0e';
  g.fillRect(0, 0, w, h);
  const N = 9;
  for (let i = 0; i < N; i++) {
    const a = giro + i * 2 * Math.PI / N;
    const c = Math.cos(a), s = Math.sin(a);
    g.setTransform(c, s, -s, c, w / 2 + c * radio, h / 2 + s * radio);
    // Cada pala recibe la luz según su orientación.
    g.globalAlpha = .5 + .5 * (.5 + .5 * Math.sin(a + 2.2));
    g.drawImage(pala, 0, 0, R * 1.25, R * 1.25);
  }
  g.globalAlpha = 1;
  g.setTransform(1, 0, 0, 1, w / 2, h / 2);
  // Luz del otro lado que se cuela por el filo, y el agujero.
  const r1 = radio + Math.min(w, h) * .16;
  const fuga = g.createRadialGradient(0, 0, Math.max(0, radio), 0, 0, r1);
  fuga.addColorStop(0, 'rgb(255 246 222 / 70%)');
  fuga.addColorStop(.3, 'rgb(255 244 214 / 26%)');
  fuga.addColorStop(1, 'rgb(255 244 214 / 0%)');
  g.fillStyle = fuga;
  g.beginPath();
  g.arc(0, 0, r1, 0, 2 * Math.PI);
  g.fill();
  if (radio > .5) {
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.beginPath();
    g.arc(0, 0, radio, 0, 2 * Math.PI);
    g.fill();
  }
}

function corte2D({ alCubrir, alAvanzar, alTerminar }) {
  const lienzo = document.createElement('canvas');
  lienzo.className = 'corte-iris';
  lienzo.setAttribute('aria-hidden', 'true');
  const esc = Math.min(1, Math.sqrt(520000 / (innerWidth * innerHeight)));
  const w = lienzo.width = Math.round(innerWidth * esc);
  const h = lienzo.height = Math.round(innerHeight * esc);
  document.body.append(lienzo);
  const g = lienzo.getContext('2d');
  const R = Math.hypot(w, h) / 2 + 8;
  const pala = crearPala(R);
  let t = 0, antes = 0, cubierto = false, raf = 0;
  const acabar = () => {
    cancelAnimationFrame(raf);
    if (!cubierto) { cubierto = true; alCubrir(); }
    lienzo.remove();
    alTerminar();
  };
  const cuadro = ahora => {
    t = Math.min(1, t + Math.min(34, ahora - (antes || ahora)) / VUELO_MS.corte);
    antes = ahora;
    const c = calcularCorte(t, w / h);
    alAvanzar(t);
    dibujarIris(g, w, h, R, pala, R * (1 - c.cierre), c.cierre * 1.5 + t * .35);
    if (t >= .47 && !cubierto) { cubierto = true; alCubrir(); }
    if (t >= 1) { acabar(); return; }
    raf = requestAnimationFrame(cuadro);
  };
  raf = requestAnimationFrame(cuadro);
  return acabar;
}

// Al llegar, la foto vuelve a su encuadre cuando ya nadie la ve.
const fijarImagen = () => moverImagen(0);

/** Cambia de sección con el diafragma. `cambiar` monta la página nueva. */
export function transitar({ desde, hacia, cambiar }) {
  cancelar?.();
  const main = $('#contenido');
  const conCamara = raiz.classList.contains('escena-interactiva');
  const conPortada = conCamara && (desde === 'inicio' || hacia === 'inicio');
  const corte = conPortada ? null : rotular(hacia);
  let hecho = false;
  let red = 0;

  const alAvanzar = t => corte?.style.setProperty('--t', t.toFixed(4));
  const limpiar = () => {
    if (hecho) return;
    hecho = true;
    cancelar = null;
    clearTimeout(red);
    corte?.remove();
    raiz.classList.remove('viajando-camara', 'despegando', 'papel-delante', 'viajando-imagen');
    main.classList.remove('fundiendo');
  };

  if (conCamara) {
    if (desde === 'inicio') {
      main.classList.add('fundiendo');
      raiz.classList.add('despegando');
    }
    else raiz.classList.add('viajando-camara');
    const en3D = volar({
      desde, hacia, alAvanzar,
      // Con la cámara a la vista, una hoja de papel tapa la página que hay detrás.
      alAlejar: lejos => raiz.classList.toggle('papel-delante', lejos),
      alCubrir() {
        if (hacia === 'inicio') main.classList.add('fundiendo');
        raiz.classList.add('viajando-camara');
        cambiar();
      },
      alMostrar() {
        if (hacia === 'inicio') raiz.classList.remove('viajando-camara');
        main.classList.remove('fundiendo');
      },
      alTerminar: limpiar
    });
    if (en3D) {
      // Si el navegador deja de pintar, la página no se queda tapada.
      red = setTimeout(aterrizar, 6000);
      cancelar = aterrizar;
      return;
    }
    limpiar();
    cambiar();
    return;
  }
  // Sin 3D, la foto de la cámara hace el viaje. En escritorio, entre dos
  // secciones interiores basta con el diafragma dibujado.
  const portada = desde === 'inicio' || hacia === 'inicio';
  if (!usarImagen() || !(portada || tactil())) {
    cancelar = corte2D({ alCubrir: cambiar, alAvanzar, alTerminar: limpiar });
    return;
  }
  corte?.classList.toggle('sobre-papel', true);
  main.classList.add('fundiendo');
  if (desde === 'inicio') {
    raiz.classList.add('despegando', 'viajando-imagen');
    cancelar = viajarImagen(0, 1, VUELO_MS.entrar, () => { cambiar(); limpiar(); fijarImagen(); }, alAvanzar);
  } else if (hacia === 'inicio') {
    raiz.classList.add('viajando-imagen');
    cancelar = viajarImagen(1, 0, VUELO_MS.salir, () => { cambiar(); limpiar(); });
  } else {
    raiz.classList.add('viajando-imagen');
    const medio = VUELO_MS.paseo / 2;
    let segunda = null;
    const primera = viajarImagen(1, .02, medio, () => {
      cambiar();
      main.classList.add('fundiendo');
      segunda = viajarImagen(.02, 1, medio, () => { limpiar(); fijarImagen(); }, t => alAvanzar(.5 + t / 2));
    }, t => alAvanzar(t / 2));
    cancelar = () => { primera(); segunda?.(); };
  }
}

/** Cambio de disposición con morphing nativo (View Transitions), si existe. */
export function conMorphing(cambiar, { tipo = '' } = {}) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) {
    cambiar();
    return Promise.resolve();
  }
  if (tipo) raiz.dataset.morphing = tipo;
  const vt = document.startViewTransition(cambiar);
  vt.ready.catch(() => {});
  return vt.finished.catch(() => {}).then(() => { if (raiz.dataset.morphing === tipo) delete raiz.dataset.morphing; });
}
