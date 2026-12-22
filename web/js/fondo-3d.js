/* El recorrido por el exterior, el objetivo, el diafragma, el obturador y
   el sensor comparte un único contexto WebGL entre las vistas de la SPA. */
import { vestirEstudio, cargarCamara, cargarLuz } from './escena-estudio.js';
import { VERSION } from './version.js';

const VISTAS = ['inicio', 'trabajos', 'servicios', 'estudio', 'contacto', 'legal'];
/** Duración de cada tránsito: entrar o salir del objetivo y corte entre secciones. */
export const VUELO_MS = { entrar: 1500, salir: 1400, corte: 1250, paseo: 1850 };
const Z_IRIS = 5.42; // plano del diafragma en el eje óptico
const AP_MAX = 3.07;
// La imagen fija es 1,6 veces el encuadre (scripts/camara/fijas.py).
const MARGEN_FIJA = 1.6;

// La portada se encuadra con teleobjetivo, como una foto de producto. Las demás
// secciones esperan dentro del objetivo, cada vez más cerca del diafragma.
export const ESTACIONES_CAMARA = {
  inicio: {
    id: 'inicio', profundidad: 0, interior: false, fov: 21.5, iris: 0.34, irisFin: 0.93,
    pos: [[44, 21, 64], [0, 11, 10.8]],
    look: [[0, 10.1, 0], [0, 11, -4]]
  },
  trabajos: {
    id: 'trabajos', profundidad: 0.28, interior: true, fov: 50, iris: 0.9,
    pos: [[0.3, 11.1, 12.4], [-0.3, 11, 11.8]],
    look: [[0, 11, -4], [0, 11, -10]]
  },
  servicios: {
    id: 'servicios', profundidad: 0.52, interior: true, fov: 52, iris: 0.9,
    pos: [[0.3, 11.1, 11.1], [-0.3, 11, 10.5]],
    look: [[0, 11, -12], [0, 11, -15]]
  },
  estudio: {
    id: 'estudio', profundidad: 0.76, interior: true, fov: 54, iris: 0.92,
    pos: [[0.25, 11.1, 9.8], [-0.25, 11, 9.4]],
    look: [[0, 11, -14], [0, 11, -15.5]]
  },
  contacto: {
    id: 'contacto', profundidad: 1, interior: true, fov: 54, iris: 0.94,
    pos: [[0.2, 11.1, 8.7], [-0.2, 11, 8.4]],
    look: [[0, 11, -14], [0, 11, -15]]
  },
  legal: {
    id: 'legal', profundidad: 0, interior: false, fov: 42, iris: 0.45,
    pos: [[0, 44, 14], [0, 38, 22]],
    look: [[0, 11, -1], [0, 11, -2]]
  }
};

/**
 * Paseo entre pestañas en el móvil: se sale por el objetivo, la cámara se ve
 * entera girando y se vuelve a entrar por él. Devuelve la pose y cuánto se ha
 * alejado (k: 0 en la página, 1 en el punto más lejano).
 */
export function calcularPaseo(u, aspecto, sentido = 1) {
  const c = Math.max(0, Math.min(1, u));
  const k = c < .5 ? sedoso(c / .5) : 1 - sedoso((c - .5) / .5);
  const cerca = Z_IRIS + distanciaPlena(aspecto);
  const lejos = aspecto < 1 ? 58 : 44;
  const radio = cerca + (lejos - cerca) * k;
  const giro = sentido * .62 * (1 - 2 * c) * k;
  return {
    k, pos: [Math.sin(giro) * radio, 11 + 3.4 * k * k, Math.cos(giro) * radio],
    look: [0, 11 - .5 * k, -10 + 13 * k], fov: 50 - 14 * k, apertura: AP_MAX - 2.1 * k
  };
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerp3(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function bezier2(p0, p1, p2, t) {
  const m = 1 - t;
  return [
    m * m * p0[0] + 2 * m * t * p1[0] + t * t * p2[0],
    m * m * p0[1] + 2 * m * t * p1[1] + t * t * p2[1],
    m * m * p0[2] + 2 * m * t * p1[2] + t * t * p2[2]
  ];
}

function bezier3(p0, p1, p2, p3, t) {
  const m = 1 - t;
  return [
    m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0],
    m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1],
    m * m * m * p0[2] + 3 * m * m * t * p1[2] + 3 * m * t * t * p2[2] + t * t * t * p3[2]
  ];
}

function suavizar(x) {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

/** Arranque y frenada sin tirones (quinto grado: velocidad y aceleración nulas en los extremos). */
export function sedoso(x) {
  const c = Math.max(0, Math.min(1, x));
  return c * c * c * (c * (c * 6 - 15) + 10);
}

/** Distancia a la que el diafragma abierto cubre toda la pantalla, esquinas incluidas. */
export function distanciaPlena(aspecto, fov = 50) {
  return (AP_MAX - .2) / (Math.tan(fov * Math.PI / 360) * Math.hypot(1, aspecto));
}

/** Corte entre secciones: la cámara retrocede, las palas se cierran, y avanza al abrirse. */
export function calcularCorte(u, aspecto) {
  const c = Math.max(0, Math.min(1, u));
  const cierre = sedoso(c / .42) * (1 - sedoso((c - .56) / .44));
  const d0 = distanciaPlena(aspecto);
  const retroceso = Math.min(3.4, 7 - d0);
  return { z: Z_IRIS + d0 + retroceso * cierre, apertura: AP_MAX * (1 - cierre), cierre, fov: 50 };
}

export function calcularProgresoPortada(scrollY, altoSeccion, altoVentana) {
  const recorrido = altoSeccion - altoVentana;
  if (!(recorrido > 0)) return 1;
  return Math.max(0, Math.min(1, scrollY / recorrido));
}

export function obtenerEstacionCamara(vista, progreso = 0) {
  const est = ESTACIONES_CAMARA[vista] || ESTACIONES_CAMARA.inicio;
  const k = suavizar(progreso);
  const exterior = est.id === 'inicio';
  const giro = exterior ? suavizar(progreso / .72) : k;
  const iris = typeof est.irisFin === 'number' ? lerp(est.iris, est.irisFin, k) : est.iris;
  return {
    estacion: est,
    interior: est.interior,
    pos: exterior
      ? bezier3(est.pos[0], [3, 12, 42], [0, 11, 25], est.pos[1], k)
      : lerp3(est.pos[0], est.pos[1], k),
    look: lerp3(est.look[0], est.look[1], giro),
    encuadre: exterior ? 1 - giro : 0,
    fov: exterior ? lerp(est.fov, 49, k) : est.fov,
    iris,
    profundidad: est.profundidad
  };
}

export function calcularTrayectoriaCamara(origen, destino, u) {
  const raw = Math.max(0, Math.min(1, u));
  const t = sedoso(raw);
  const impulso = Math.sin(raw * Math.PI) ** 2;

  let pos;
  if (!origen.interior && (origen.encuadre > .1 || origen.pos[2] > 24) && destino.interior) {
    pos = bezier3(origen.pos, [-1.6, 11.6, 40], [0, 11.0, 17.5], destino.pos, t);
  } else if (origen.interior && !destino.interior && destino.pos[2] > 24) {
    pos = bezier3(origen.pos, [0, 11.0, 17.5], [-1.6, 11.6, 40], destino.pos, t);
  } else if (origen.interior && destino.interior) {
    const ctrl = [0, 11.0, (origen.pos[2] + destino.pos[2]) * 0.5];
    pos = bezier2(origen.pos, ctrl, destino.pos, t);
  } else {
    const ctrl = lerp3(origen.pos, destino.pos, 0.5);
    pos = bezier2(origen.pos, ctrl, destino.pos, t);
  }

  const encuadre = lerp(origen.encuadre, destino.encuadre, t);
  const look = lerp3(origen.look, destino.look, t);
  // El campo se abre por encima de ambos planos, incluso al pasar del
  // angular interior al encuadre más cerrado de la portada.
  const apertura = Math.abs(destino.fov - origen.fov) / 2 + 3;
  const fov = lerp(origen.fov, destino.fov, t) + impulso * apertura;
  const base = lerp(origen.iris, destino.iris, t);
  const iris = Math.min(1, base + impulso * 0.38);
  const profundidad = lerp(origen.profundidad, destino.profundidad, t);

  return { pos, look, fov, iris, profundidad, impulso, encuadre };
}

const CLAVE_OFF = 'thake-3d-off';
const CLAVE_ARRANQUE = 'thake-3d-arranque';
const CLAVE_FALLOS = 'thake-3d-fallos';
const CLAVE_FORZAR = 'thake-3d-forzar';
const DIAS_APAGADO = 3;

const leer = k => { try { return localStorage.getItem(k); } catch { return null; } };
const poner = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };
const forzado = () => leer(CLAVE_FORZAR) === '1';
const esTactil = () => typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

let controladorActivo = null;

export function apagarFondo3D(motivo) {
  poner(CLAVE_ARRANQUE, null);
  const fallos = (Number(leer(CLAVE_FALLOS)) || 0) + 1;
  poner(CLAVE_FALLOS, String(fallos));
  const apagar = fallos >= 2;
  if (apagar) poner(CLAVE_OFF, `auto:${Date.now()}:${VERSION}`);
  console.warn(`[3d] escena ${apagar ? `apagada ${DIAS_APAGADO} días` : 'desactivada en esta visita'}:`, motivo);
  return apagar;
}

function apagado() {
  const v = leer(CLAVE_OFF);
  if (!v) return false;
  if (v === 'manual') return true;
  const [, cuando, version] = v.split(':');
  if (v.startsWith('auto:') && Date.now() - Number(cuando) < DIAS_APAGADO * 864e5 && version === VERSION) return true;
  poner(CLAVE_OFF, null);
  poner(CLAVE_FALLOS, null);
  return false;
}

export function puedeFondo3D(lienzo = document.createElement('canvas'), manual = false) {
  const param = new URLSearchParams(location.search).get('3d');
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'imagen';
  if (param === '0' && !manual) return '';
  if (param === '1' || manual) {
    poner(CLAVE_OFF, null);
    poner(CLAVE_ARRANQUE, null);
    poner(CLAVE_FALLOS, null);
    poner(CLAVE_FORZAR, '1');
  }
  if (leer(CLAVE_OFF) === 'manual') return '';
  if (apagado()) return 'imagen';
  if (leer(CLAVE_ARRANQUE)) {
    if (apagarFondo3D('el último arranque no terminó')) return 'imagen';
  }
  const con = navigator.connection;
  if (con?.saveData) return 'imagen';
  // Solo se descartan los equipos sin memoria para la escena. El resto lo intenta:
  // la resolución se adapta y, si no llega, la imagen fija hace el mismo recorrido.
  if (!forzado() && (navigator.deviceMemory || 4) <= 2) return 'imagen';
  try {
    const gl = lienzo.getContext('webgl2', {
      antialias: true,
      alpha: true,
      failIfMajorPerformanceCaveat: !forzado(),
      powerPreference: esTactil() ? 'low-power' : 'default'
    });
    if (!gl) return 'imagen';
    // Sin tarjeta gráfica el navegador dibuja por software y se bloquearía.
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const motor = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (!forzado() && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(motor)) return 'imagen';
  } catch {
    return 'imagen';
  }
  return 'animado';
}

export const fondo3DApagadoManual = () => leer(CLAVE_OFF) === 'manual';

function limpiarElementos3D() {
  document.getElementById('fondo3D')?.remove();
  document.documentElement.classList.remove('escena-on', 'escena-lista', 'escena-interactiva', 'viajando-camara');
}

export async function iniciarFondo3D(manual = false) {
  if (controladorActivo) return controladorActivo;
  if (document.getElementById('fondo3D')) return null;

  const lienzo = document.createElement('canvas');
  const modo = puedeFondo3D(lienzo, manual);
  document.documentElement.classList.toggle('escena-apagada', !modo);
  document.documentElement.classList.toggle('escena-estatica', modo === 'imagen');
  if (!modo) {
    document.documentElement.classList.remove('escena-on', 'escena-lista', 'escena-interactiva', 'viajando-camara');
    return null;
  }
  if (modo === 'imagen') {
    return null;
  }
  try {
    const claro = document.documentElement.dataset.theme === 'light';
    const [THREE, modelo, luz] = await Promise.race([
      Promise.all([import('../vendor/three/three-camara.min.js'), cargarCamara(), cargarLuz(claro, esTactil())]),
      new Promise((_, no) => setTimeout(() => no(new Error('tarda demasiado en cargar')), 20000))
    ]);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || controladorActivo) return controladorActivo;
    poner(CLAVE_ARRANQUE, String(Date.now()));
    controladorActivo = montar(THREE, lienzo, modelo, luz, claro);
    return controladorActivo;
  } catch (err) {
    poner(CLAVE_ARRANQUE, null);
    limpiarElementos3D();
    document.documentElement.classList.add('escena-estatica');
    console.warn('[3d]', err?.message || err);
    return null;
  }
}

/** El avance suavizado de la portada llega ya calculado: texto y cámara van a la vez. */
export const fijarAvance = p => controladorActivo?.fijarAvance(p);

/**
 * Tránsito entre secciones. Devuelve false si no hay escena 3D.
 * alCubrir: la página está tapada y se puede cambiar. alTerminar: el lienzo se retira.
 */
export const volar = opciones => controladorActivo?.volar(opciones) ?? false;

/** Termina de golpe el tránsito en curso (navegación encadenada o navegador en pausa). */
export const aterrizar = () => controladorActivo?.aterrizar();

export function actualizarPreferenciaMovimiento() {
  controladorActivo?.detener();
  controladorActivo = null;
  return iniciarFondo3D();
}

export async function alternarFondo3D() {
  if (controladorActivo || document.getElementById('fondo3D')) {
    controladorActivo?.detener();
    controladorActivo = null;
    limpiarElementos3D();
    poner(CLAVE_OFF, 'manual');
    return false;
  }
  poner(CLAVE_OFF, null);
  poner(CLAVE_ARRANQUE, null);
  poner(CLAVE_FALLOS, null);
  return Boolean(await iniciarFondo3D(true));
}

function montar(THREE, lienzo, modelo, luzInicial, claroInicial) {
  const raiz = document.documentElement;
  const tactil = esTactil();

  lienzo.id = 'fondo3D';
  lienzo.className = 'escena-lienzo';
  lienzo.setAttribute('aria-hidden', 'true');
  document.querySelector('.fondo-plato').after(lienzo);
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, context: lienzo.getContext('webgl2'), alpha: true });
  // Limitar también el número de píxeles en monitores grandes.
  const modesto = tactil && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4);
  const presupuesto = modesto ? 700000 : tactil ? 1300000 : 2700000;
  let dpr = Math.min(tactil ? 1.8 : 1.5, window.devicePixelRatio || 1,
    Math.sqrt(presupuesto / (window.innerWidth * window.innerHeight)));
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0, 0);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(42, 1, 0.35, 360);
  const estudio = vestirEstudio(THREE, renderer, escena, modelo, tactil);
  estudio.preparar(claroInicial, luzInicial);

  let tema = '';
  let luces = null; // cambio de plató en curso
  const papelActual = new THREE.Color();
  const papelDe = () => getComputedStyle(raiz).getPropertyValue('--papel').trim();
  function aplicarTema() {
    if (tema === raiz.dataset.theme) return;
    const primera = !tema;
    tema = raiz.dataset.theme;
    const claro = tema === 'light';
    const vigente = () => !detenido && (raiz.dataset.theme === 'light') === claro;
    const encender = () => {
      if (!vigente()) return;
      if (primera) { estudio.iluminar(claro, papelDe()); papelActual.set(papelDe()); return; }
      // Se apagan los focos, cambia el plató y se encienden los nuevos.
      luces = { t: 0, claro, desde: papelActual.clone(), hasta: new THREE.Color(papelDe()), cambiado: false };
      despertar();
    };
    if (estudio.listo(claro)) { encender(); return; }
    cargarLuz(claro, tactil).then(luz => {
      if (detenido) return;
      estudio.preparar(claro, luz);
      encender();
    }).catch(() => {});
  }
  // Los focos de descarga prenden con un par de titubeos antes de estabilizarse.
  const prender = x => x >= 1 ? 1 : x < .16 ? x * 3.4 : x < .24 ? .12 : x < .42 ? .75 : x < .5 ? .45 : 1 + .08 * Math.sin((x - .5) * 12) * (1 - x);
  function avanzarLuces(dt) {
    if (!luces) return 1;
    luces.t += dt;
    const k = Math.min(1, luces.t / .7);
    papelActual.lerpColors(luces.desde, luces.hasta, suavizar(k));
    if (luces.t >= .24 && !luces.cambiado) { luces.cambiado = true; estudio.iluminar(luces.claro, papelActual); }
    estudio.entintar(papelActual);
    const energia = luces.t < .24 ? 1 - suavizar(luces.t / .24) : prender((luces.t - .24) / .75);
    if (luces.t >= 1) { luces = null; return 1; }
    return energia;
  }

  const actual = {
    pos: new THREE.Vector3(),
    encuadre: 1,
    look: new THREE.Vector3(0, 10.1, 0),
    fov: 42,
    iris: 0.30,
    profundidad: 0
  };
  const velPos = new THREE.Vector3();
  const velLook = new THREE.Vector3();
  const dA = new THREE.Vector3();
  const dB = new THREE.Vector3();

  let vista = '';
  let progreso = 0;
  let ptrX = 0, ptrY = 0, ptrMetaX = 0, ptrMetaY = 0;
  let enfoque = 0;

  // Tránsito en curso (ver volar)
  let vuelo = null;
  let giroManual = 0;
  let giroVivo = 0;
  let avance = 0;
  let reloj = 0;
  let recVivo = 0;
  let recMeta = 0;

  function amortiguar(cur, obj, v, tau, dt) {
    const w = 2 / tau;
    const x = w * dt;
    const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    dA.subVectors(cur, obj);
    dB.copy(v).addScaledVector(dA, w).multiplyScalar(dt);
    v.addScaledVector(dB, -w).multiplyScalar(e);
    cur.copy(obj).add(dA.add(dB).multiplyScalar(e));
  }

  const instantanea = () => ({
    interior: false,
    encuadre: actual.encuadre,
    pos: [actual.pos.x, actual.pos.y, actual.pos.z],
    look: [actual.look.x, actual.look.y, actual.look.z],
    fov: actual.fov,
    iris: actual.iris,
    profundidad: 0
  });
  // Pose junto al diafragma, con el paso de luz cubriendo toda la pantalla.
  const plena = () => ({
    interior: true, encuadre: 0, pos: [0, 11, Z_IRIS + distanciaPlena(camara.aspect)],
    look: [0, 11, -10], fov: 50, iris: 1, profundidad: 1
  });

  function cerrarVuelo() {
    if (!vuelo) return;
    const v = vuelo;
    vuelo = null;
    if (!v.cubierto) v.alCubrir();
    leerVista();
    v.alTerminar();
  }

  function volar({ desde, hacia, alCubrir, alMostrar = () => {}, alAvanzar = () => {}, alAlejar = () => {}, alTerminar }) {
    if (detenido || document.hidden) return false;
    cerrarVuelo();
    const tipo = desde === 'inicio' ? 'entrar' : hacia === 'inicio' ? 'salir' : tactil ? 'paseo' : 'corte';
    vuelo = { tipo, t: 0, cubierto: false, mostrado: false, origen: tipo === 'entrar' ? instantanea() : plena(), alCubrir, alMostrar, alAvanzar, alAlejar, alTerminar,
      sentido: VISTAS.indexOf(hacia) >= VISTAS.indexOf(desde) ? 1 : -1 };
    giroManual = 0;
    despertar(4000);
    return true;
  }

  /** Coloca la cámara dentro del tránsito y devuelve el estado de diafragma y paso. */
  function pasoDeVuelo(dt) {
    const v = vuelo;
    // El reloj avanza por fotogramas: si montar la página nueva cuesta unos
    // milisegundos, el tránsito espera en vez de dar un salto.
    v.t = Math.min(1, v.t + Math.min(dt, .034) * 1000 / VUELO_MS[v.tipo]);
    const u = v.t;
    v.alAvanzar(u);
    const cubrir = () => { if (!v.cubierto) { v.cubierto = true; v.alCubrir(); } };
    const mostrar = () => { if (!v.mostrado) { v.mostrado = true; v.alMostrar(); } };
    const r = { hueco: 0, apertura: null, roll: 0, dentro: null };
    if (v.tipo === 'corte') {
      const c = calcularCorte(u, camara.aspect);
      actual.pos.set(0, 11, c.z);
      actual.look.set(0, 11, -10);
      actual.fov = c.fov;
      Object.assign(r, { apertura: c.apertura, hueco: 1, roll: v.sentido * c.cierre * (.16 + (u - .5) * .3), dentro: 1 });
      if (u >= .47) { cubrir(); mostrar(); }
    } else if (v.tipo === 'paseo') {
      const c = calcularPaseo(u, camara.aspect, v.sentido);
      actual.pos.set(...c.pos);
      actual.look.set(...c.look);
      actual.fov = c.fov;
      actual.encuadre = 0;
      const z = Math.hypot(c.pos[0], c.pos[2]);
      const borde = Z_IRIS + distanciaPlena(camara.aspect);
      const k = suavizar((12.6 - z) / Math.max(.6, 12.6 - borde - .4));
      Object.assign(r, { apertura: c.apertura, hueco: k });
      // Con el paso ya convertido en papel se puede tapar la página y cambiarla.
      if (k <= .001 && u < .5) cubrir();
      v.alAlejar(k <= .001);
      if (u > .5 && k > .001) mostrar();
    } else {
      const entra = v.tipo === 'entrar';
      const fin = entra ? plena() : obtenerEstacionCamara('inicio', 0);
      const c = calcularTrayectoriaCamara(v.origen, fin, u);
      actual.pos.set(...c.pos);
      actual.look.set(...c.look);
      actual.fov = c.fov;
      actual.encuadre = c.encuadre;
      actual.iris = c.iris;
      // Dentro del barril las paredes tapan la pantalla y el paso puede abrirse a la página.
      const borde = Z_IRIS + distanciaPlena(camara.aspect);
      const k = suavizar((12.6 - c.pos[2]) / Math.max(.6, 12.6 - borde - .4));
      r.apertura = Math.min(AP_MAX, .12 + c.iris * 2.95);
      if (entra) {
        if (u >= .16) cubrir();
        r.hueco = k;
        if (k > .01) mostrar();
      } else {
        r.hueco = v.cubierto ? 0 : k * (1 - suavizar(u / .2));
        if (r.hueco <= .01) cubrir();
        if (u > .78) mostrar();
      }
    }
    return r;
  }


  function leerScroll() {
    if (vista !== 'inicio') { progreso = enfoque = 0; return; }
    progreso = avance;
    enfoque = progreso * 2.4;
  }

  function leerVista() {
    vista = VISTAS.includes(raiz.dataset.vista) ? raiz.dataset.vista : 'inicio';
    leerScroll();
    const target = vista === 'inicio' ? obtenerEstacionCamara(vista, progreso) : plena();
    actual.pos.set(...target.pos);
    actual.look.set(...target.look);
    actual.encuadre = target.encuadre;
    actual.fov = target.fov;
    actual.iris = target.iris;
    actual.profundidad = target.profundidad;
    velPos.set(0, 0, 0);
    velLook.set(0, 0, 0);
  }

  let ancho = 0, alto = 0;
  const marco = document.querySelector('.encuadre-camara');
  let escala = 1, recorteX = 0, recorteY = 0;
  function medir(forzar) {
    const w = window.innerWidth;
    let h = Math.max(window.innerHeight, document.documentElement.clientHeight);
    if (tactil && w === ancho) {
      if (h <= alto && !forzar) return;
      h = Math.max(h, alto);
    }
    ancho = w;
    alto = h;
    renderer.setSize(w, h, true);
    camara.aspect = w / h;
    const encuadre = marco.getBoundingClientRect();
    escala = h * MARGEN_FIJA / encuadre.height;
    recorteX = w/2 - encuadre.left - encuadre.width/2;
    recorteY = h/2 - encuadre.top - encuadre.height/2;
  }

  let ultimoPintado = 0;
  let visible = false;
  let raf = 0;
  let detenido = false;
  let durmiendo = false;
  let activoHasta = 0;

  const pausado = () => document.hidden || (!vuelo && !!document.querySelector('dialog[open]'));

  function despertar(ms = 3400) {
    activoHasta = Math.max(activoHasta, performance.now() + ms);
    if (durmiendo && !detenido && !pausado()) {
      durmiendo = false;
      raf = requestAnimationFrame(fotograma);
    }
  }

  const primeros = [];
  let calentamiento = 10;
  let confirmado = false;
  let ajustado = false;
  function vigilar(intervalo) {
    if (confirmado || intervalo <= 0) return;
    if (calentamiento > 0) { calentamiento--; return; }
    primeros.push(Math.min(intervalo, 1000));
    if (primeros.length < 12) return;
    const orden = [...primeros].sort((a, b) => a - b);
    const mediana = orden[Math.floor(orden.length / 2)];
    if (!ajustado && mediana > 48 && dpr > .72) {
      ajustado = true;
      dpr = Math.max(.7, dpr * .65);
      renderer.setPixelRatio(dpr);
      primeros.length = 0;
      calentamiento = 4;
      return;
    }
    if (!forzado() && mediana > (primeros.length < 24 ? 180 : 100)) {
      fallar(`rendimiento bajo (${Math.round(mediana)} ms/frame)`);
      return;
    }
    if (primeros.length < 24) return;
    confirmado = true;
    poner(CLAVE_ARRANQUE, null);
    poner(CLAVE_FALLOS, null);
  }

  // Resolución adaptativa: si el equipo no llega a unos 50 fps sostenidos, baja un
  // escalón de nitidez (nunca durante un tránsito, donde se notaría).
  let media = 16, pendiente = 0;
  function adaptar(intervalo) {
    if (!confirmado || intervalo > 120) return;
    media += (intervalo - media) * .05;
    pendiente = media > 21 ? pendiente + 1 : 0;
    if (pendiente > 45 && !vuelo && dpr > .75) {
      dpr = Math.max(.75, dpr * .85);
      renderer.setPixelRatio(dpr);
      pendiente = 0;
      media = 16;
    }
  }

  function fallar(motivo) {
    apagarFondo3D(motivo);
    detener();
    controladorActivo = null;
    document.documentElement.classList.add('escena-estatica');
  }

  let turno = false;
  const vMetaPos = new THREE.Vector3();
  const vMetaLook = new THREE.Vector3();
  const vLuz = new THREE.Vector3();
  const vPantalla = new THREE.Vector3();
  const destello = document.querySelector('.destello');
  const vCentro = new THREE.Vector3(0, 11, 4);

  // El botón REC del modelo abre el showreel: un botón real sigue su posición.
  const botonRec = document.getElementById('puntoRec');
  function situarRec() {
    if (!botonRec) return;
    const v = estudio.puntoRec().project(camara);
    const visible = progreso < .12 && giroVivo > -.5;
    botonRec.style.transform = `translate3d(${((v.x + 1) * ancho / 2).toFixed(1)}px, ${((1 - v.y) * alto / 2).toFixed(1)}px, 0)`;
    botonRec.classList.toggle('visible', visible);
  }

  function fotograma(ahora) {
    raf = 0;
    if (detenido) return;
    if (pausado()) { durmiendo = true; return; }
    // En reposo, el vaivén del móvil va a media cadencia para no gastar batería.
    const reposo = tactil && !vuelo && !luces && ahora > activoHasta;
    if (reposo && (turno = !turno)) { raf = requestAnimationFrame(fotograma); return; }
    const dt = Math.max(0.001, Math.min(0.1, (ahora - (ultimoPintado || ahora)) / 1000));
    ptrX += (ptrMetaX - ptrX) * Math.min(1, dt * 6);
    ptrY += (ptrMetaY - ptrY) * Math.min(1, dt * 6);

    let moviendo = false;
    let paso = null;
    reloj += dt;
    recVivo += (recMeta - recVivo) * Math.min(1, dt * 7);
    giroVivo += (giroManual - giroVivo) * (1 - Math.exp(-dt * 7));

    if (vuelo) {
      paso = pasoDeVuelo(dt);
      moviendo = true;
    } else {
      // El avance ya viene suavizado: la cámara recorre la curva exacta y solo
      // el puntero añade un muelle propio.
      const destino = obtenerEstacionCamara(vista, progreso);
      const exterior = destino.encuadre;
      // En el móvil no hay cursor: la cámara gira sola despacio y sigue la inclinación.
      const vaiven = tactil ? .17 * Math.sin(reloj * .5) : .018 * Math.sin(reloj * .65);
      const angulo = (giroVivo + (tactil ? .2 : .085) * ptrX + vaiven) * exterior;
      const [x, y, z] = destino.pos;
      const c = Math.cos(angulo), s = Math.sin(angulo);
      const px = ptrX * .32 * (1 - exterior);
      vMetaPos.set(x * c + z * s + px, y - ptrY * (.23 + 3.6 * exterior) + (tactil ? 1.6 * Math.sin(reloj * .37) * exterior : 0), z * c - x * s);
      vMetaLook.set(destino.look[0] + px, destino.look[1] - ptrY * .18, destino.look[2]);
      moviendo = actual.pos.distanceTo(vMetaPos) > .02 || Math.abs(giroVivo - giroManual) > .002 || Math.abs(ptrMetaX - ptrX) + Math.abs(ptrMetaY - ptrY) > .01 || Math.abs(recMeta - recVivo) > .01;
      amortiguar(actual.pos, vMetaPos, velPos, .075, dt);
      amortiguar(actual.look, vMetaLook, velLook, .075, dt);
      actual.fov = destino.fov;
      actual.iris = destino.iris;
      actual.encuadre = destino.encuadre;
    }
    const energia = avanzarLuces(dt);
    if (luces) moviendo = true;

    camara.position.copy(actual.pos);
    camara.lookAt(actual.look);
    if (paso?.roll) camara.rotateZ(paso.roll);
    const enc = actual.encuadre;
    camara.fov = actual.fov;
    camara.zoom = 1 / lerp(1, escala, enc);
    // El desplazamiento de la proyección deja sitio para la tipografía sin
    // deformar el objetivo. Desaparece al llegar al eje óptico.
    camara.setViewOffset(ancho, alto, recorteX * enc, recorteY * enc, ancho, alto);
    camara.updateMatrixWorld();

    // La linterna va delante de la cámara, en la dirección del puntero.
    const alcance = actual.pos.length() > 40 ? 20 : 9;
    vLuz.set(tactil ? -.35 + .3 * Math.sin(reloj * .5) : ptrX, tactil ? .35 : -ptrY, .5).unproject(camara).sub(actual.pos).normalize()
      .multiplyScalar(Math.max(4, actual.pos.distanceTo(vCentro) - alcance)).add(actual.pos);

    const z = actual.pos.z;
    const enEje = Math.abs(actual.pos.y - 11) < 6;
    estudio.actualizar({
      t: reloj,
      iris: actual.iris,
      apertura: paso?.apertura ?? null,
      enfoque,
      hueco: paso?.hueco ?? 0,
      dentro: paso?.dentro ?? (enEje ? 1 - suavizar((z - 13) / 13) : 0),
      zCamara: enEje ? z : 60,
      energia,
      rec: recVivo,
      luz: vLuz
    });
    if (vista === 'inicio' && !vuelo) {
      situarRec();
      if (destello && tema === 'dark') {
        vPantalla.copy(vLuz).project(camara);
        destello.style.transform = `translate3d(${((vPantalla.x + 1) * ancho / 2).toFixed(1)}px, ${((1 - vPantalla.y) * alto / 2).toFixed(1)}px, 0)`;
      }
    }

    try { renderer.render(escena, camara); }
    catch (err) { fallar('error al renderizar: ' + err.message); return; }

    if (ultimoPintado) {
      vigilar(ahora - ultimoPintado);
      if (detenido) return;
      if (!reposo) adaptar(ahora - ultimoPintado);
    }
    ultimoPintado = ahora;
    // El cierre va después de pintar: el último fotograma ya es la página limpia.
    if (vuelo && vuelo.t >= 1) cerrarVuelo();

    if (!visible && !detenido) {
      poner(CLAVE_ARRANQUE, null);
      visible = true;
      raiz.classList.add('escena-lista', 'escena-interactiva');
    }

    // Fuera de la portada la escena está tapada: no se dibuja nada.
    if (!moviendo && (vista !== 'inicio' || (progreso >= 1 && ahora > activoHasta))) {
      durmiendo = true;
      ultimoPintado = 0;
      return;
    }
    raf = requestAnimationFrame(fotograma);
  }

  raiz.classList.add('escena-on');
  medir(true);
  leerVista();
  aplicarTema();

  const onResize = () => { medir(false); despertar(); };
  const onPointer = e => {
    if (tactil || vista !== 'inicio' || progreso >= 1) return;
    ptrMetaX = (e.clientX / Math.max(1, window.innerWidth) - .5) * 2;
    ptrMetaY = (e.clientY / Math.max(1, window.innerHeight) - .5) * 2;
    despertar(2800);
  };
  // Inclinación del teléfono, respecto a cómo lo sostiene la persona.
  let base = null;
  const onInclinar = e => {
    if (e.gamma == null || vista !== 'inicio') return;
    if (!base) base = { g: e.gamma, b: e.beta };
    base.g += (e.gamma - base.g) * .008;
    base.b += (e.beta - base.b) * .008;
    const acotar = x => Math.max(-1, Math.min(1, x));
    ptrMetaX = acotar((e.gamma - base.g) / 16);
    ptrMetaY = acotar((e.beta - base.b) / 20);
  };
  const onRec = e => { recMeta = e.detail ? 1 : 0; despertar(); };
  const onGiro = e => {
    giroManual = e.detail * Math.PI / 180;
    despertar();
  };
  const onVis = () => { if (document.hidden) cerrarVuelo(); else despertar(3500); };
  const onHide = () => poner(CLAVE_ARRANQUE, null);
  const onLost = e => { e.preventDefault(); fallar('contexto WebGL perdido'); };

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('thake:rec', onRec);
  if (tactil) window.addEventListener('deviceorientation', onInclinar, { passive: true });
  window.addEventListener('thake:giro', onGiro);
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pagehide', onHide);
  lienzo.addEventListener('webglcontextlost', onLost);

  const obs = new MutationObserver(() => {
    if (!vuelo && raiz.dataset.vista !== vista) { leerVista(); despertar(600); }
    aplicarTema();
  });
  obs.observe(raiz, { attributes: true, attributeFilter: ['data-vista', 'data-theme'] });

  const obsDialog = new MutationObserver(() => { if (!pausado()) despertar(); });
  obsDialog.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });

  camara.position.copy(actual.pos);
  camara.lookAt(actual.look);
  // Algunos móviles no llegan a avisar de que han compilado: no se espera sin fin.
  Promise.race([
    Promise.resolve(renderer.compileAsync?.(escena, camara)).catch(() => {}),
    new Promise(si => setTimeout(si, 4000))
  ]).then(() => {
    if (!detenido) {
      activoHasta = performance.now() + 5000;
      raf = requestAnimationFrame(fotograma);
    }
  });

  function detener() {
    if (detenido) return;
    cerrarVuelo();
    detenido = true;
    cancelAnimationFrame(raf);
    document.getElementById('puntoRec')?.classList.remove('visible');
    obs.disconnect();
    obsDialog.disconnect();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('thake:rec', onRec);
    window.removeEventListener('deviceorientation', onInclinar);
    window.removeEventListener('thake:giro', onGiro);
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pagehide', onHide);
    lienzo.removeEventListener('webglcontextlost', onLost);
    renderer.dispose();
    renderer.forceContextLoss();
    lienzo.remove();

    raiz.classList.remove('escena-on', 'escena-lista', 'escena-interactiva', 'viajando-camara');
  }

  return {
    detener,
    volar,
    aterrizar: cerrarVuelo,
    fijarAvance(p) {
      if (p === avance) return;
      avance = p;
      if (vista === 'inicio' && !vuelo) { leerScroll(); despertar(400); }
    },
    estado: () => ({ dpr, vista, progreso, confirmado, vuelo: vuelo && { tipo: vuelo.tipo, t: vuelo.t } })
  };
}

export function anguloCercano(actual, destino) {
  return destino + 360 * Math.round((actual - destino) / 360);
}
