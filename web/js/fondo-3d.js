/* El recorrido por el exterior, el objetivo, el diafragma, el obturador y
   el sensor comparte un único contexto WebGL entre las vistas de la SPA. */
import { vestirEstudio, cargarCamara, cargarLuz } from './escena-estudio.js';
import { VERSION } from './version.js';

const VISTAS = ['inicio', 'trabajos', 'servicios', 'estudio', 'contacto', 'legal'];
export const VUELO_MS = 960;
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

function easeInOutCubic(x) {
  const c = Math.max(0, Math.min(1, x));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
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
  const t = easeInOutCubic(raw);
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
  // Entre dos secciones interiores el diafragma se cierra y se vuelve a abrir:
  // el contenido cambia mientras las palas tapan el paso de la luz.
  const base = lerp(origen.iris, destino.iris, t);
  const iris = origen.interior && destino.interior ? Math.max(0, base * (1 - impulso * 1.06)) : Math.min(1, base + impulso * 0.38);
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
  if (!forzado() && ((navigator.deviceMemory || 4) <= 3 || ((navigator.hardwareConcurrency || 4) <= 4 && esTactil()))) {
    return 'imagen';
  }
  try {
    const gl = lienzo.getContext('webgl2', {
      antialias: true,
      alpha: true,
      failIfMajorPerformanceCaveat: !forzado(),
      powerPreference: esTactil() ? 'low-power' : 'default'
    });
    if (!gl) return 'imagen';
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
  const presupuesto = tactil ? 1600000 : 2700000;
  let dpr = Math.min(tactil ? 1.8 : 1.5, window.devicePixelRatio || 1,
    Math.sqrt(presupuesto / (window.innerWidth * window.innerHeight)));
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0, 0);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(42, 1, 0.35, 360);
  const estudio = vestirEstudio(THREE, renderer, escena, modelo, tactil);
  estudio.preparar(claroInicial, luzInicial);

  let tema = '';
  function aplicarTema() {
    if (tema === raiz.dataset.theme) return;
    tema = raiz.dataset.theme;
    const claro = tema === 'light';
    const encender = () => {
      if (detenido || (raiz.dataset.theme === 'light') !== claro) return;
      estudio.iluminar(claro, getComputedStyle(raiz).getPropertyValue('--bg').trim());
      despertar();
    };
    if (estudio.listo(claro)) { encender(); return; }
    cargarLuz(claro, tactil).then(luz => {
      if (detenido) return;
      estudio.preparar(claro, luz);
      encender();
    }).catch(() => {});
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
  let cintaProg = 0;
  let focoOffset = 0;
  let ptrX = 0, ptrY = 0, ptrMetaX = 0, ptrMetaY = 0;
  let enfoque = 0;

  // Estado del vuelo óptico entre estaciones
  let inicioVuelo = 0;
  let enVuelo = false;
  let vueloOrigen = null;
  let giroManual = 0;
  let pulsoTransicion = 0;

  function amortiguar(cur, obj, v, tau, dt) {
    const w = 2 / tau;
    const x = w * dt;
    const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    dA.subVectors(cur, obj);
    dB.copy(v).addScaledVector(dA, w).multiplyScalar(dt);
    v.addScaledVector(dB, -w).multiplyScalar(e);
    cur.copy(obj).add(dA.add(dB).multiplyScalar(e));
  }

  function arrancarVuelo() {
    inicioVuelo = performance.now();
    vueloOrigen = {
      interior: actual.encuadre < .01 && actual.pos.z < 17,
      encuadre: actual.encuadre,
      pos: [actual.pos.x, actual.pos.y, actual.pos.z],
      look: [actual.look.x, actual.look.y, actual.look.z],
      fov: actual.fov,
      iris: actual.iris,
      profundidad: actual.profundidad
    };
    enVuelo = true;
    velPos.set(0, 0, 0);
    velLook.set(0, 0, 0);
    despertar(3800);
  }

  let altoPagina = 0;
  const medirPagina = () => { altoPagina = document.documentElement.scrollHeight; };
  const ro = new ResizeObserver(medirPagina);
  ro.observe(document.body);

  function leerScroll() {
    enfoque = 0;
    if (vista === 'inicio') {
      const hero = document.getElementById('heroScrollEscena');
      if (hero) {
        progreso = calcularProgresoPortada(window.scrollY, hero.offsetHeight, window.innerHeight);
        enfoque = progreso * 2.4;
        return;
      }
    }
    if (!altoPagina) medirPagina();
    const max = Math.max(1, altoPagina - window.innerHeight);
    progreso = Math.min(1, Math.max(0, window.scrollY / max));
  }

  function leerVista({ inicial = false } = {}) {
    const v = VISTAS.includes(raiz.dataset.vista) ? raiz.dataset.vista : 'inicio';
    if (v === vista) return;
    const primera = inicial || !vista;
    vista = v;
    focoOffset = 0;

    if (primera) {
      leerScroll();
      const target = obtenerEstacionCamara(vista, progreso);
      actual.pos.set(...target.pos);
      actual.look.set(...target.look);
      actual.encuadre = target.encuadre;
      actual.fov = target.fov;
      actual.iris = target.iris;
      actual.profundidad = target.profundidad;
      enVuelo = false;
    } else {
      arrancarVuelo();
    }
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

  const pausado = () => document.hidden || !!document.querySelector('dialog[open]');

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

  function fallar(motivo) {
    apagarFondo3D(motivo);
    detener();
    controladorActivo = null;
    document.documentElement.classList.add('escena-estatica');
  }

  const vMetaPos = new THREE.Vector3();
  const vMetaLook = new THREE.Vector3();

  function fotograma(ahora) {
    raf = 0;
    if (detenido) return;
    if (pausado()) { durmiendo = true; return; }
    const dt = Math.max(0.001, Math.min(0.1, (ahora - (ultimoPintado || ahora)) / 1000));
    ptrX += (ptrMetaX - ptrX) * Math.min(1, dt * 6);
    ptrY += (ptrMetaY - ptrY) * Math.min(1, dt * 6);

    const destino = obtenerEstacionCamara(vista, progreso);
    let moviendo = false;

    if (enVuelo && vueloOrigen) {
      const vueloT = Math.min(1, (ahora - inicioVuelo) / VUELO_MS);
      const res = calcularTrayectoriaCamara(vueloOrigen, destino, vueloT);
      actual.pos.set(...res.pos);
      actual.look.set(...res.look);
      actual.encuadre = res.encuadre;
      actual.fov = res.fov;
      actual.iris = res.iris;
      actual.profundidad = res.profundidad;
      pulsoTransicion = res.impulso;
      enfoque += dt * (1.4 + res.impulso * 3.0);
      moviendo = true;
      if (vueloT >= 1) {
        enVuelo = false;
        pulsoTransicion = 0;
      }
    } else {
      // Movimiento orbital alrededor del centro físico, sin desplazar el rótulo.
      const exterior = destino.encuadre;
      const angulo = (giroManual + .085*ptrX + .018*Math.sin(ahora*.00065))*exterior;
      const [x,y,z] = destino.pos;
      const c = Math.cos(angulo), s = Math.sin(angulo);
      const px = ptrX * .32 * (1-exterior);
      const py = -ptrY * (.23 + 3.6 * exterior);
      vMetaPos.set(x*c + z*s + px, y + py, z*c - x*s);
      vMetaLook.set(destino.look[0] + px + focoOffset*.02, destino.look[1] - ptrY*.18, destino.look[2]);
      actual.encuadre = lerp(actual.encuadre, exterior, 1-Math.exp(-dt*9));

      const dist = actual.pos.distanceTo(vMetaPos) + actual.look.distanceTo(vMetaLook);
      moviendo = dist > 0.03 || Math.abs(actual.fov - destino.fov) > 0.05 || Math.abs(actual.iris - destino.iris) > 0.01;
      amortiguar(actual.pos, vMetaPos, velPos, 0.30, dt);
      amortiguar(actual.look, vMetaLook, velLook, 0.30, dt);
      actual.fov = lerp(actual.fov, destino.fov, Math.min(1, dt * 6));
      actual.iris = lerp(actual.iris, destino.iris, Math.min(1, dt * 7));
      actual.profundidad = lerp(actual.profundidad, destino.profundidad, Math.min(1, dt * 6));
      pulsoTransicion *= Math.max(0, 1 - dt * 5);
    }

    camara.position.copy(actual.pos);
    camara.lookAt(actual.look);
    const enc = actual.encuadre;
    camara.fov = actual.fov;
    camara.zoom = 1 / lerp(1, escala, enc);
    // El desplazamiento de la proyección deja sitio para la tipografía sin
    // deformar el objetivo. Desaparece al llegar al eje óptico.
    camara.setViewOffset(ancho, alto, recorteX * enc, recorteY * enc, ancho, alto);

    const z = actual.pos.z;
    const enEje = Math.abs(actual.pos.y - 11) < 6;
    estudio.actualizar({
      iris: actual.iris,
      enfoque: enfoque + cintaProg * 2,
      dentro: enEje ? 1 - suavizar((z - 13) / 13) : 0,
      zCamara: enEje ? z : 60
    });

    try { renderer.render(escena, camara); }
    catch (err) { fallar('error al renderizar: ' + err.message); return; }

    if (ultimoPintado) {
      vigilar(ahora - ultimoPintado);
      if (detenido) return;
    }
    ultimoPintado = ahora;

    if (!visible && !detenido) {
      poner(CLAVE_ARRANQUE, null);
      visible = true;
      raiz.classList.add('escena-lista', 'escena-interactiva');
    }

    if ((!moviendo || progreso >= 1 || tactil) && ahora > activoHasta && (tactil || vista !== 'inicio' || progreso >= 1)) {
      durmiendo = true;
      return;
    }
    raf = requestAnimationFrame(fotograma);
  }

  raiz.classList.add('escena-on');
  leerVista({ inicial: true });
  medir(true);
  aplicarTema();

  const onResize = () => { medir(false); leerScroll(); despertar(); };
  const onScroll = () => {
    if (raiz.dataset.vista !== vista) return;
    const anterior = progreso;
    leerScroll();
    if (anterior !== progreso) despertar();
  };
  const onPointer = e => {
    if (tactil || (vista === 'inicio' && progreso >= 1)) return;
    ptrMetaX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    ptrMetaY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    despertar(2800);
  };
  const onFoco = e => {
    const idx = e.detail?.indice;
    if (typeof idx === 'number' && idx >= 0) {
      focoOffset = ((idx % 6) - 2.5) * 8;
    } else {
      focoOffset = 0;
    }
    despertar(3000);
  };
  const onTransicion = e => {
    const hacia = e.detail?.hacia;
    if (hacia && VISTAS.includes(hacia)) {
      progreso = 0;
      altoPagina = 0;
      if (hacia !== vista) {
        vista = hacia;
        focoOffset = 0;
      }
      giroManual = 0;
      arrancarVuelo();
    }
  };
  const onGiro = e => {
    giroManual = e.detail * Math.PI / 180;
    despertar();
  };
  const onCinta = e => {
    const p = e.detail?.progreso;
    if (typeof p === 'number') {
      cintaProg = Math.max(0, Math.min(1, p));
      despertar(2400);
    }
  };
  const onVis = () => { if (!document.hidden) despertar(3500); };
  const onHide = () => poner(CLAVE_ARRANQUE, null);
  const onLost = e => { e.preventDefault(); fallar('contexto WebGL perdido'); };

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('thake:foco', onFoco);
  window.addEventListener('thake:transicion', onTransicion);
  window.addEventListener('thake:cinta', onCinta);
  window.addEventListener('thake:giro', onGiro);
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pagehide', onHide);
  lienzo.addEventListener('webglcontextlost', onLost);

  const obs = new MutationObserver(() => {
    const cambioVista = vista !== (VISTAS.includes(raiz.dataset.vista) ? raiz.dataset.vista : 'inicio');
    if (cambioVista) {
      progreso = 0;
      altoPagina = 0;
      leerVista();
    }
    aplicarTema();
    despertar(3600);
  });
  obs.observe(raiz, { attributes: true, attributeFilter: ['data-vista', 'data-theme'] });

  const obsDialog = new MutationObserver(() => { if (!pausado()) despertar(); });
  obsDialog.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });

  camara.position.copy(actual.pos);
  camara.lookAt(actual.look);
  Promise.resolve(renderer.compileAsync?.(escena, camara)).catch(() => {}).then(() => {
    if (!detenido) {
      activoHasta = performance.now() + 5000;
      raf = requestAnimationFrame(fotograma);
    }
  });

  function detener() {
    if (detenido) return;
    detenido = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    obs.disconnect();
    obsDialog.disconnect();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('thake:foco', onFoco);
    window.removeEventListener('thake:transicion', onTransicion);
    window.removeEventListener('thake:cinta', onCinta);
    window.removeEventListener('thake:giro', onGiro);
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pagehide', onHide);
    lienzo.removeEventListener('webglcontextlost', onLost);
    renderer.dispose();
    renderer.forceContextLoss();
    lienzo.remove();

    raiz.classList.remove('escena-on', 'escena-lista', 'escena-interactiva', 'viajando-camara');
  }

  return { detener, estado: () => ({ dpr, vista, progreso, confirmado, enVuelo }) };
}

export function anguloCercano(actual, destino) {
  return destino + 360 * Math.round((actual - destino) / 360);
}
