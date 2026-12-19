/* ==========================================================================
   MOTOR DE CÁMARA Y CICLO DE VIDA 3D · THAKE STUDIO (web/js/fondo-3d.js)
   Basado en la arquitectura de fondo-hud.js de Superliga Alegría:
   - Una sola escena persistente: cada sección y el scroll mueven la cámara
     por arco orbital más cercano (anguloCercano) con muelle amortiguado.
   - Parallax suave con ratón en escritorio.
   - Vigilante de rendimiento, ahorro de batería y respaldo estático seguro.
   ========================================================================== */
import { vestirEstudio } from './escena-estudio.js';
import { VERSION } from './version.js';

const VISTAS = ['inicio', 'servicios', 'trabajos', 'estudio', 'contacto', 'legal'];

/* Planos de cámara: [px, py, pz, ox, oy, oz] al empezar y al final de cada vista. */
const PLANOS = {
  inicio:    [[28, 22, 54, -4, 10, 0], [18, 16, 40, 2, 9, 0]],
  servicios: [[-34, 18, 42, 4, 11, 0], [-14, 24, 48, 0, 9, 0]],
  trabajos:  [[8, 36, 58, 0, 9, 0], [42, 16, 36, 0, 10, 0]],
  estudio:   [[-42, 15, -24, 0, 10, 0], [-22, 22, -40, 0, 9, 0]],
  contacto:  [[36, 14, -28, 0, 10, 0], [16, 18, -42, 0, 10, 0]],
  legal:     [[0, 56, 30, 0, 8, 0], [0, 48, 42, 0, 8, 0]]
};

const TELEMETRIA = {
  inicio:    { lente: '35MM', apertura: 'T1.8', escena: 'PLATÓ 01' },
  servicios: { lente: '50MM', apertura: 'T2.0', escena: 'ÓPTICA' },
  trabajos:  { lente: '24MM', apertura: 'T2.8', escena: 'ARCHIVO' },
  estudio:   { lente: '85MM', apertura: 'T1.4', escena: 'ESTUDIO' },
  contacto:  { lente: '100MM', apertura: 'T2.8', escena: 'BRIEFING' },
  legal:     { lente: '18MM', apertura: 'T4.0', escena: 'BASE' }
};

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

/** Apunta un fallo gráfico. Con 2 seguidos apaga el 3D temporalmente (3 días o hasta nueva versión). */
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

/** Comprueba si este dispositivo puede ejecutar WebGL 2 fluido o debe usar respaldo estático. */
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

/** Devuelve true si el usuario ha desactivado el 3D manualmente. */
export const fondo3DApagadoManual = () => leer(CLAVE_OFF) === 'manual';

/** Arranca el motor 3D (o su respaldo estático). */
export async function iniciarFondo3D() {
  if (controladorActivo) return controladorActivo;
  if (document.getElementById('fondo3D')) return null;

  const lienzo = document.createElement('canvas');
  const modo = puedeFondo3D(lienzo);
  document.documentElement.classList.toggle('escena-apagada', !modo);
  if (!modo) {
    document.documentElement.classList.remove('escena-on', 'escena-lista', 'escena-interactiva');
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
    document.getElementById('fondo3D')?.remove();
    document.querySelectorAll('.escena-velo, .visor-hud, .visor-tele').forEach(e => e.remove());
    document.documentElement.classList.remove('escena-on', 'escena-lista', 'escena-interactiva');
    montarImagen();
    console.warn('[3d]', err?.message || err);
    return null;
  }
}

/** Activa o desactiva manualmente el fondo 3D y guarda la preferencia. */
export async function alternarFondo3D() {
  if (controladorActivo || document.getElementById('fondo3D')) {
    controladorActivo?.detener();
    controladorActivo = null;
    document.getElementById('fondo3D')?.remove();
    document.querySelectorAll('.escena-velo, .visor-hud, .visor-tele').forEach(e => e.remove());
    document.documentElement.classList.remove('escena-on', 'escena-lista', 'escena-interactiva');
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
  tele.innerHTML = '<span class="punto-rec"></span><strong>35MM</strong><span>T1.8</span><span>PLATÓ 01</span><span>24 FPS</span>';
  return { marco, tele };
}

function actualizarTelemetria(tele, vista) {
  if (!tele) return;
  const t = TELEMETRIA[vista] || TELEMETRIA.inicio;
  tele.innerHTML = `<span class="punto-rec"></span><strong>${t.lente}</strong><span>${t.apertura}</span><span>${t.escena}</span><span>24 FPS</span>`;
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
  const { marco, tele } = crearHud();
  document.body.prepend(lienzo, velo, marco, tele);

  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, context: lienzo.getContext('webgl2') });
  const dprMax = tactil ? Math.min(window.devicePixelRatio || 1, 2) : Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
  let dpr = forzado() ? 0.75 : tactil ? dprMax : Math.min(dprMax, Math.max(1, window.devicePixelRatio || 1));
  renderer.setPixelRatio(dpr);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(42, 1, 0.5, 360);
  const tiempo = { value: 0 };
  const estudio = vestirEstudio(THREE, escena, tiempo, tactil);

  let tema = '';
  function aplicarTema() {
    if (tema === raiz.dataset.theme) return;
    tema = raiz.dataset.theme;
    estudio.iluminar(tema === 'light');
    const bg = getComputedStyle(raiz).getPropertyValue('--bg').trim() || '#0b0b0c';
    renderer.setClearColor(bg, 1);
    sucio = true;
  }

  /* ---------- Cámara orbital amortiguada ---------- */
  const actual = { p: new THREE.Vector3(), o: new THREE.Vector3() };
  const meta = { p: new THREE.Vector3(), o: new THREE.Vector3() };
  const orbita = new THREE.Vector3();
  const orbitaMeta = new THREE.Vector3();
  const vel = { p: new THREE.Vector3(), o: new THREE.Vector3() };
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const dA = new THREE.Vector3();
  const dB = new THREE.Vector3();

  let vista = '';
  let progreso = 0;
  let nuevaVista = true;
  let viajeOrbita = 0.42;
  const VIAJE = 0.36;

  // Parallax suave con ratón (solo en escritorio)
  let ptrX = 0, ptrY = 0, ptrMetaX = 0, ptrMetaY = 0;

  function amortiguar(cur, obj, v, tau, dt) {
    const w = 2 / tau;
    const x = w * dt;
    const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    dA.subVectors(cur, obj);
    dB.copy(v).addScaledVector(dA, w).multiplyScalar(dt);
    v.addScaledVector(dB, -w).multiplyScalar(e);
    cur.copy(obj).add(dA.add(dB).multiplyScalar(e));
  }

  function medirEncuadre() {
    const visor = document.getElementById('visorEstudio');
    if (vista === 'inicio' && visor) {
      const r = visor.getBoundingClientRect();
      if (r.width) {
        raiz.style.setProperty('--inicio-escena', `${Math.round(r.top)}px`);
        raiz.style.setProperty('--limite-escena', `${Math.round(r.bottom)}px`);
      }
    }
  }

  function calcularMeta() {
    const [a, b] = PLANOS[vista] || PLANOS.inicio;
    const k = suavizar(progreso);
    meta.p.copy(vA.set(a[0], a[1], a[2])).lerp(vB.set(b[0], b[1], b[2]), k);
    meta.o.copy(vA.set(a[3], a[4], a[5])).lerp(vB.set(b[3], b[4], b[5]), k);
    const dx = meta.p.x - meta.o.x;
    const dz = meta.p.z - meta.o.z;
    const angulo = Math.atan2(dx, dz) * 180 / Math.PI;
    orbitaMeta.set(anguloCercano(orbita.x, angulo + ptrX * 9), meta.p.y - meta.o.y - ptrY * 4.5, Math.hypot(dx, dz));
    if (!visible) {
      orbita.copy(orbitaMeta);
      actual.o.copy(meta.o);
    }
    if (nuevaVista) {
      vel.p.set(0, 0, 0);
      vel.o.set(0, 0, 0);
      viajeOrbita = Math.max(VIAJE, Math.abs(orbitaMeta.x - orbita.x) / 260);
      nuevaVista = false;
    }
  }

  function situarCamara() {
    const rad = orbita.x * Math.PI / 180;
    actual.p.set(Math.sin(rad) * orbita.z, orbita.y, Math.cos(rad) * orbita.z).add(actual.o);
    camara.position.copy(actual.p);
    camara.lookAt(actual.o);
  }

  let altoPagina = 0;
  const medirPagina = () => { altoPagina = document.documentElement.scrollHeight; };
  const ro = new ResizeObserver(medirPagina);
  ro.observe(document.body);

  function leerScroll() {
    if (!altoPagina) medirPagina();
    const max = Math.max(1, altoPagina - window.innerHeight);
    progreso = Math.min(1, Math.max(0, window.scrollY / max));
  }

  function leerVista() {
    const v = VISTAS.includes(raiz.dataset.vista) ? raiz.dataset.vista : 'inicio';
    if (v === vista) return;
    vista = v;
    nuevaVista = true;
    actualizarTelemetria(tele, vista);
    medirEncuadre();
  }

  let ancho = 0, alto = 0;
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
    camara.fov = camara.aspect < 0.9 ? 54 : 42;
    camara.updateProjectionMatrix();
    medirEncuadre();
    sucio = true;
  }

  /* ---------- Bucle de render ---------- */
  let sucio = true;
  let ultimoPintado = 0;
  let visible = false;
  let raf = 0;
  let detenido = false;
  let durmiendo = false;
  let activoHasta = 0;
  const inicioMs = performance.now();

  const pausado = () => document.hidden || !!document.querySelector('dialog[open]');

  function despertar(ms = 3200) {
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
    if (confirmado || intervalo <= 0) return;
    if (calentamiento > 0) { calentamiento--; return; }
    primeros.push(Math.min(intervalo, 1000));
    if (primeros.length < 12) return;
    const orden = [...primeros].sort((a, b) => a - b);
    const mediana = orden[Math.floor(orden.length / 2)];
    if (mediana > (primeros.length < 24 ? 120 : 75)) {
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

  function fotograma(ahora) {
    raf = 0;
    if (detenido) return;
    if (pausado()) { durmiendo = true; return; }
    const dt = Math.max(0.001, Math.min(1 / 30, (ahora - (ultimoPintado || ahora)) / 1000));
    ptrX += (ptrMetaX - ptrX) * Math.min(1, dt * 6);
    ptrY += (ptrMetaY - ptrY) * Math.min(1, dt * 6);
    calcularMeta();

    const dist = orbita.distanceTo(orbitaMeta) + actual.o.distanceTo(meta.o);
    const moviendo = dist > 0.04 || vel.p.lengthSq() + vel.o.lengthSq() > 0.0004;
    if (moviendo) {
      amortiguar(orbita, orbitaMeta, vel.p, viajeOrbita, dt);
      amortiguar(actual.o, meta.o, vel.o, VIAJE, dt);
    } else {
      orbita.copy(orbitaMeta);
      actual.o.copy(meta.o);
      vel.p.set(0, 0, 0);
      vel.o.set(0, 0, 0);
    }

    const t = (ahora - inicioMs) / 1000;
    tiempo.value = t;
    estudio.actualizar(t, ptrX, ptrY);
    situarCamara();

    try {
      renderer.render(escena, camara);
    } catch (err) {
      fallar('error al renderizar: ' + err.message);
      return;
    }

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

  /* ---------- Eventos ---------- */
  raiz.classList.add('escena-on');
  leerVista();
  medir(true);
  aplicarTema();

  const onResize = () => { medir(false); despertar(); };
  const onScroll = () => { leerScroll(); despertar(); };
  const onPointer = e => {
    if (tactil) return;
    ptrMetaX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    ptrMetaY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    despertar(2400);
  };
  const onVis = () => { if (!document.hidden) despertar(3500); };
  const onHide = () => poner(CLAVE_ARRANQUE, null);
  const onLost = e => { e.preventDefault(); fallar('contexto WebGL perdido'); };

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pagehide', onHide);
  lienzo.addEventListener('webglcontextlost', onLost);

  const obs = new MutationObserver(() => {
    leerVista();
    if (nuevaVista) { progreso = 0; altoPagina = 0; }
    aplicarTema();
    despertar(3600);
  });
  obs.observe(raiz, { attributes: true, attributeFilter: ['data-vista', 'data-theme'] });

  const obsDialog = new MutationObserver(() => { if (!pausado()) despertar(); });
  obsDialog.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });

  calcularMeta();
  situarCamara();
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
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pagehide', onHide);
    lienzo.removeEventListener('webglcontextlost', onLost);
    try { renderer.dispose(); } catch { /* nada */ }
    lienzo.remove();
    velo.remove();
    marco.remove();
    tele.remove();
    raiz.classList.remove('escena-on', 'escena-lista', 'escena-interactiva');
  }

  return { detener, estado: () => ({ dpr, vista, progreso, confirmado }) };
}

/** El plano angular equivalente más cercano evita dar casi toda la vuelta al cruzar ±180°. */
export function anguloCercano(actual, destino) {
  return destino + 360 * Math.round((actual - destino) / 360);
}

function suavizar(x) {
  return x * x * (3 - 2 * x);
}
