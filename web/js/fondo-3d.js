/* ==========================================================================
   MOTOR DE CÁMARA Y VUELO ÓPTICO 3D · THAKE STUDIO (web/js/fondo-3d.js)
   Vuela físicamente desde el exterior de la cámara de cine hacia su interior
   (Matte Box → Óptica → Diafragma → Obturador → Sensor Full-Frame CMOS)
   al cambiar de pestaña, manteniendo anguloCercano, watchdog, DPR adaptativo
   y respaldo limpio (?3d=0 / sin WebGL2).
   ========================================================================== */
import { vestirEstudio } from './escena-estudio.js';
import { VERSION } from './version.js';

const VISTAS = ['inicio', 'trabajos', 'servicios', 'estudio', 'contacto', 'legal'];
const ORDEN_RAIL = ['inicio', 'trabajos', 'servicios', 'estudio', 'contacto'];

export const ESTACIONES_CAMARA = {
  inicio: {
    id: 'inicio',
    codigo: '01',
    nombre: 'EXTERIOR',
    corto: 'EXT',
    profundidad: 0,
    interior: false,
    lente: '35MM',
    apertura: 'T1.8',
    fov: 42,
    iris: 0.30,
    irisFin: 0.86,
    pos: [[0.0, 10.6, 62.0], [0.0, 11.0, 14.5]],
    look: [[0, 10.2, 2.0], [0, 11.0, -4.0]]
  },
  trabajos: {
    id: 'trabajos',
    codigo: '02',
    nombre: 'ÓPTICA',
    corto: 'LENTE',
    profundidad: 0.28,
    interior: true,
    lente: '24MM',
    apertura: 'T2.0',
    fov: 50,
    iris: 0.80,
    pos: [[0.8, 11.3, 18.0], [-0.6, 11.1, 12.8]],
    look: [[0, 11.0, -4], [0, 11.0, -10]]
  },
  servicios: {
    id: 'servicios',
    codigo: '03',
    nombre: 'DIAFRAGMA',
    corto: 'IRIS',
    profundidad: 0.52,
    interior: true,
    lente: '50MM',
    apertura: 'T2.8',
    fov: 54,
    iris: 0.60,
    pos: [[0.5, 11.2, 9.6], [-0.4, 11.0, 6.4]],
    look: [[0, 11.0, -12], [0, 11.0, -15]]
  },
  estudio: {
    id: 'estudio',
    codigo: '04',
    nombre: 'OBTURADOR',
    corto: 'SHUTTER',
    profundidad: 0.76,
    interior: true,
    lente: '85MM',
    apertura: 'T1.4',
    fov: 56,
    iris: 0.96,
    pos: [[1.4, 11.5, 2.0], [-1.2, 10.8, -0.4]],
    look: [[0, 11.0, -14], [0, 11.0, -15.5]]
  },
  contacto: {
    id: 'contacto',
    codigo: '05',
    nombre: 'SENSOR FF',
    corto: 'SENSOR',
    profundidad: 1.0,
    interior: true,
    lente: '100MM',
    apertura: 'T2.8',
    fov: 52,
    iris: 0.96,
    pos: [[0.4, 11.1, -6.2], [-0.4, 11.0, -9.2]],
    look: [[0, 11.0, -15.5], [0, 11.0, -15.5]]
  },
  legal: {
    id: 'legal',
    codigo: '06',
    nombre: 'PLANO CAD',
    corto: 'PLANO',
    profundidad: 0,
    interior: false,
    lente: '18MM',
    apertura: 'T4.0',
    fov: 42,
    iris: 0.45,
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
  const iris = typeof est.irisFin === 'number' ? lerp(est.iris, est.irisFin, k) : est.iris;
  return {
    estacion: est,
    interior: est.interior,
    pos: lerp3(est.pos[0], est.pos[1], k),
    look: lerp3(est.look[0], est.look[1], k),
    fov: est.fov,
    iris,
    profundidad: est.profundidad
  };
}

export function calcularTrayectoriaCamara(origen, destino, u) {
  const raw = Math.max(0, Math.min(1, u));
  const t = easeInOutCubic(raw);
  const impulso = Math.sin(raw * Math.PI);

  let pos;
  if (!origen.interior && destino.interior) {
    pos = bezier3(origen.pos, [0, 11.0, 24.5], [0, 11.0, 17.5], destino.pos, t);
  } else if (origen.interior && !destino.interior) {
    pos = bezier3(origen.pos, [0, 11.0, 17.5], [0, 11.0, 24.5], destino.pos, t);
  } else if (origen.interior && destino.interior) {
    const ctrl = [0, 11.0, (origen.pos[2] + destino.pos[2]) * 0.5];
    pos = bezier2(origen.pos, ctrl, destino.pos, t);
  } else {
    const ctrl = lerp3(origen.pos, destino.pos, 0.5);
    pos = bezier2(origen.pos, ctrl, destino.pos, t);
  }

  const look = lerp3(origen.look, destino.look, t);
  const fov = lerp(origen.fov, destino.fov, t) + impulso * 7.5;
  const iris = Math.min(1, lerp(origen.iris, destino.iris, t) + impulso * 0.38);
  const profundidad = lerp(origen.profundidad, destino.profundidad, t);

  return { pos, look, fov, iris, profundidad, impulso };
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

export function puedeFondo3D(lienzo = document.createElement('canvas')) {
  const param = new URLSearchParams(location.search).get('3d');
  if (param === '0') poner(CLAVE_OFF, 'manual');
  if (param === '1') {
    poner(CLAVE_OFF, null);
    poner(CLAVE_ARRANQUE, null);
    poner(CLAVE_FALLOS, null);
    poner(CLAVE_FORZAR, '1');
  }
  if (leer(CLAVE_OFF) === 'manual' || param === '0') return '';
  if (apagado()) return 'imagen';
  if (leer(CLAVE_ARRANQUE)) {
    if (apagarFondo3D('el último arranque no terminó')) return 'imagen';
  }
  const con = navigator.connection;
  if (con?.saveData) return 'imagen';
  if (!forzado() && ((navigator.deviceMemory || 4) <= 3 || ((navigator.hardwareConcurrency || 4) <= 4 && esTactil()))) {
    return 'imagen';
  }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'imagen';
  try {
    const gl = lienzo.getContext('webgl2', {
      antialias: true,
      alpha: false,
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
  document.querySelectorAll('.escena-velo, .visor-hud, .visor-tele, .camara-rail').forEach(e => e.remove());
  document.documentElement.classList.remove('escena-on', 'escena-lista', 'escena-interactiva', 'viajando-camara');
}

export async function iniciarFondo3D() {
  if (controladorActivo) return controladorActivo;
  if (document.getElementById('fondo3D')) return null;

  const lienzo = document.createElement('canvas');
  const modo = puedeFondo3D(lienzo);
  document.documentElement.classList.toggle('escena-apagada', !modo);
  if (!modo) {
    document.documentElement.classList.remove('escena-on', 'escena-lista', 'escena-interactiva', 'viajando-camara');
    return null;
  }
  if (modo === 'imagen') {
    montarImagen();
    return null;
  }
  try {
    const THREE = await Promise.race([
      import('../vendor/three/three-hud.min.js'),
      new Promise((_, no) => setTimeout(() => no(new Error('tarda demasiado en cargar')), 12000))
    ]);
    poner(CLAVE_ARRANQUE, String(Date.now()));
    controladorActivo = montar(THREE, lienzo);
    return controladorActivo;
  } catch (err) {
    poner(CLAVE_ARRANQUE, null);
    limpiarElementos3D();
    montarImagen();
    console.warn('[3d]', err?.message || err);
    return null;
  }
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
  await iniciarFondo3D();
  return true;
}

function montarImagen() {
  if (document.getElementById('fondo3D')) return;
  const raiz = document.documentElement;
  const foto = document.createElement('div');
  foto.id = 'fondo3D';
  foto.className = 'escena-lienzo escena-imagen';
  foto.setAttribute('aria-hidden', 'true');
  const velo = document.createElement('div');
  velo.className = 'escena-velo';
  velo.setAttribute('aria-hidden', 'true');
  document.body.prepend(foto, velo);
  raiz.classList.add('escena-on');
  requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('escena-lista')));
}

function crearHud() {
  const marco = document.createElement('div');
  marco.className = 'visor-hud';
  marco.setAttribute('aria-hidden', 'true');
  marco.innerHTML = '<i class="visor-esq visor-esq-1"></i><i class="visor-esq visor-esq-2"></i><i class="visor-esq visor-esq-3"></i><i class="visor-esq visor-esq-4"></i>';

  const tele = document.createElement('div');
  tele.className = 'visor-tele';
  tele.id = 'visorTele';
  tele.setAttribute('aria-hidden', 'true');

  const rail = document.createElement('nav');
  rail.className = 'camara-rail';
  rail.id = 'camaraRail';
  rail.setAttribute('aria-label', 'Profundidad dentro de la cámara 3D');
  rail.innerHTML = `
    <div class="camara-rail-pista" aria-hidden="true"><i id="camaraRailBar"></i></div>
    <div class="camara-rail-lista">
      ${ORDEN_RAIL.map(id => {
        const est = ESTACIONES_CAMARA[id];
        return `<button type="button" class="camara-rail-btn" data-ir="${est.id}" data-rail-vista="${est.id}"><span>${est.codigo}</span><strong>${est.corto}</strong></button>`;
      }).join('')}
    </div>
  `;

  return { marco, tele, rail };
}

function actualizarHud(tele, rail, vista) {
  const est = ESTACIONES_CAMARA[vista] || ESTACIONES_CAMARA.inicio;
  if (tele) {
    tele.innerHTML = `<span class="punto-rec"></span><strong>${est.lente}</strong><span>${est.apertura}</span><span>${est.codigo} ${est.nombre}</span><span>24 FPS</span>`;
  }
  if (rail) {
    const bar = rail.querySelector('#camaraRailBar');
    if (bar) bar.style.height = `${Math.max(8, Math.round(est.profundidad * 100))}%`;
    for (const btn of rail.querySelectorAll('[data-rail-vista]')) {
      const act = btn.dataset.railVista === est.id;
      btn.classList.toggle('activo', act);
      if (act) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    }
  }
}

function montar(THREE, lienzo) {
  const raiz = document.documentElement;
  const tactil = esTactil();

  lienzo.id = 'fondo3D';
  lienzo.className = 'escena-lienzo';
  lienzo.setAttribute('aria-hidden', 'true');
  const velo = document.createElement('div');
  velo.className = 'escena-velo';
  velo.setAttribute('aria-hidden', 'true');
  const { marco, tele, rail } = crearHud();
  document.body.prepend(lienzo, velo, marco, tele);
  document.body.appendChild(rail);

  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, context: lienzo.getContext('webgl2') });
  const dprMax = tactil ? Math.min(window.devicePixelRatio || 1, 2) : Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
  const dpr = forzado() ? 0.75 : tactil ? dprMax : Math.min(dprMax, Math.max(1, window.devicePixelRatio || 1));
  renderer.setPixelRatio(dpr);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(42, 1, 0.35, 360);
  const tiempo = { value: 0 };
  const estudio = vestirEstudio(THREE, escena, tiempo, tactil);

  let tema = '';
  function aplicarTema() {
    if (tema === raiz.dataset.theme) return;
    tema = raiz.dataset.theme;
    estudio.iluminar(tema === 'light');
    const bg = getComputedStyle(raiz).getPropertyValue('--bg').trim() || '#000000';
    renderer.setClearColor(bg, 1);
    sucio = true;
  }

  const actual = {
    pos: new THREE.Vector3(0.0, 10.6, 62.0),
    look: new THREE.Vector3(0, 10.2, 2.0),
    fov: 42,
    iris: 0.30,
    profundidad: 0,
    interior: false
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
  const DURACION_VUELO = 0.72;
  let enVuelo = false;
  let vueloT = 0;
  let vueloOrigen = null;
  let vueloDestinoVista = 'inicio';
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

  function arrancarVuelo(destinoVista) {
    vueloDestinoVista = VISTAS.includes(destinoVista) ? destinoVista : 'inicio';
    const estAct = ESTACIONES_CAMARA[vista] || ESTACIONES_CAMARA.inicio;
    vueloOrigen = {
      interior: actual.profundidad > 0.08 ? true : estAct.interior,
      pos: [actual.pos.x, actual.pos.y, actual.pos.z],
      look: [actual.look.x, actual.look.y, actual.look.z],
      fov: actual.fov,
      iris: actual.iris,
      profundidad: actual.profundidad
    };
    vueloT = 0;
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
    estudio.enfocar(-1);
    actualizarHud(tele, rail, vista);
    if (primera) {
      const target = obtenerEstacionCamara(vista, progreso);
      actual.pos.set(...target.pos);
      actual.look.set(...target.look);
      actual.fov = target.fov;
      actual.iris = target.iris;
      actual.profundidad = target.profundidad;
      actual.interior = target.interior;
      enVuelo = false;
    } else {
      arrancarVuelo(vista);
    }
  }

  let ancho = 0, alto = 0;
  let fovBaseAspect = 0;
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
    fovBaseAspect = camara.aspect < 0.9 ? 12 : 0;
    camara.fov = actual.fov + fovBaseAspect;
    camara.updateProjectionMatrix();
    sucio = true;
  }

  let sucio = true;
  let ultimoPintado = 0;
  let visible = false;
  let raf = 0;
  let detenido = false;
  let durmiendo = false;
  let activoHasta = 0;
  const inicioMs = performance.now();

  const pausado = () => document.hidden || !!document.querySelector('dialog[open]');

  function despertar(ms = 3400) {
    activoHasta = Math.max(activoHasta, performance.now() + ms);
    sucio = true;
    if (durmiendo && !detenido && !pausado()) {
      durmiendo = false;
      raf = requestAnimationFrame(fotograma);
    }
  }

  const primeros = [];
  let calentamiento = 10;
  let confirmado = false;
  function vigilar(intervalo) {
    if (confirmado || forzado() || intervalo <= 0) return;
    if (calentamiento > 0) { calentamiento--; return; }
    primeros.push(Math.min(intervalo, 1000));
    if (primeros.length < 12) return;
    const orden = [...primeros].sort((a, b) => a - b);
    const mediana = orden[Math.floor(orden.length / 2)];
    if (mediana > (primeros.length < 24 ? 180 : 100)) {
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
    montarImagen();
  }

  const vMetaPos = new THREE.Vector3();
  const vMetaLook = new THREE.Vector3();

  function fotograma(ahora) {
    raf = 0;
    if (detenido) return;
    if (pausado()) { durmiendo = true; return; }
    const dt = Math.max(0.001, Math.min(1 / 30, (ahora - (ultimoPintado || ahora)) / 1000));
    ptrX += (ptrMetaX - ptrX) * Math.min(1, dt * 6);
    ptrY += (ptrMetaY - ptrY) * Math.min(1, dt * 6);

    const destino = obtenerEstacionCamara(vista, progreso);
    let moviendo = false;

    if (enVuelo && vueloOrigen) {
      vueloT = Math.min(1, vueloT + dt / DURACION_VUELO);
      const res = calcularTrayectoriaCamara(vueloOrigen, destino, vueloT);
      actual.pos.set(...res.pos);
      actual.look.set(...res.look);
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
      // Gimbal más contenido al acercarse por los raíles y dentro del chasis
      const factorExt = vista === 'inicio' ? (1 - progreso * 0.65) : 1;
      const ampX = destino.interior ? 1.1 : (3.6 * factorExt + focoOffset * 0.08);
      const ampY = destino.interior ? 0.6 : 1.5 * factorExt;
      const offX = destino.interior ? ptrX * ampX : ptrX * ampX + focoOffset * 0.12;
      const offY = -ptrY * ampY;

      vMetaPos.set(destino.pos[0] + offX, destino.pos[1] + offY, destino.pos[2]);
      vMetaLook.set(destino.look[0] + ptrX * (destino.interior ? 0.9 : 0.45), destino.look[1] - ptrY * 0.35, destino.look[2]);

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
    const fovFinal = actual.fov + fovBaseAspect;
    if (Math.abs(camara.fov - fovFinal) > 0.04) {
      camara.fov = fovFinal;
      camara.updateProjectionMatrix();
    }

    const t = (ahora - inicioMs) / 1000;
    tiempo.value = t;
    estudio.actualizar(t, ptrX, ptrY, {
      iris: actual.iris,
      enfoque,
      profundidad: actual.profundidad,
      transicion: pulsoTransicion,
      cintaProg
    });

    try { renderer.render(escena, camara); }
    catch (err) { fallar('error al renderizar: ' + err.message); return; }

    if (ultimoPintado) {
      vigilar(ahora - ultimoPintado);
      if (detenido) return;
    }
    ultimoPintado = ahora;
    sucio = false;

    if (!visible && !detenido) {
      visible = true;
      raiz.classList.add('escena-lista', 'escena-interactiva');
    }

    if (!moviendo && !sucio && ahora > activoHasta && tactil) {
      durmiendo = true;
      return;
    }
    raf = requestAnimationFrame(fotograma);
  }

  raiz.classList.add('escena-on');
  leerVista({ inicial: true });
  medir(true);
  aplicarTema();

  const onResize = () => { medir(false); despertar(); };
  const onScroll = () => { leerScroll(); despertar(); };
  const onPointer = e => {
    if (tactil) return;
    ptrMetaX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    ptrMetaY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    despertar(2800);
  };
  const onFoco = e => {
    const idx = e.detail?.indice;
    if (typeof idx === 'number' && idx >= 0) {
      focoOffset = ((idx % 6) - 2.5) * 8;
      estudio.enfocar(idx);
    } else {
      focoOffset = 0;
      estudio.enfocar(-1);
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
        estudio.enfocar(-1);
        actualizarHud(tele, rail, vista);
      }
      arrancarVuelo(hacia);
    }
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
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pagehide', onHide);
    lienzo.removeEventListener('webglcontextlost', onLost);
    try { renderer.dispose(); } catch { /* nada */ }
    lienzo.remove();
    velo.remove();
    marco.remove();
    tele.remove();
    rail.remove();
    raiz.classList.remove('escena-on', 'escena-lista', 'escena-interactiva', 'viajando-camara');
  }

  return { detener, estado: () => ({ dpr, vista, progreso, confirmado, enVuelo }) };
}

export function anguloCercano(actual, destino) {
  return destino + 360 * Math.round((actual - destino) / 360);
}
