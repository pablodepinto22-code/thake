/* ==========================================================================
   CONTROLADOR SPA · THAKE STUDIO (web/js/app.js)
   - Navegación SPA con hash y alias.
   - Showreel interactivo modal (#modalReel) con capítulos y timecode 24 FPS.
   - Vista previa flotante en el índice de filmografía + enfoque 3D (thake:foco).
   - Tema oscuro/claro, conmutador 3D, buscador ⌘K y Call Sheet.
   ========================================================================== */
import * as datos from './datos.js';
import { ico, icoTxt } from './iconos.js';
import { esc, $, $$, formatoDuracion, normalizarTexto } from './sec-comun.js';
import {
  filtrarTrabajos,
  calcularOrientacionProyecto,
  validarContacto,
  validarSuscripcion,
  construirEnlaceWhatsApp
} from './motor-estudio.js';
import * as animaciones from './animaciones.js';
import { iniciarFondo3D, alternarFondo3D, fondo3DApagadoManual, calcularProgresoPortada } from './fondo-3d.js';
import { renderInicio } from './vista-inicio.js';
import { renderServicios } from './vista-servicios.js';
import { renderTrabajos, pintarGrid } from './vista-trabajos.js';
import { renderEstudio } from './vista-estudio.js';
import { renderContacto, pintarResumenOrientacion } from './vista-contacto.js';
import { renderLegal } from './vista-legal.js';

const VISTAS = ['inicio', 'servicios', 'trabajos', 'estudio', 'contacto', 'legal'];

const ALIAS_HASH = {
  produccion: { vista: 'servicios', servTab: 'produccion' },
  fotografia: { vista: 'servicios', servTab: 'fotografia' },
  motion: { vista: 'servicios', servTab: 'motion' },
  redes: { vista: 'servicios', servTab: 'redes' },
  portfolio: { vista: 'trabajos' },
  proyectos: { vista: 'trabajos' },
  'quienes-somos': { vista: 'estudio' },
  'aviso-legal': { vista: 'legal', legalTab: 'aviso-legal' },
  privacidad: { vista: 'legal', legalTab: 'privacidad' },
  cookies: { vista: 'legal', legalTab: 'cookies' },
  accesibilidad: { vista: 'legal', legalTab: 'accesibilidad' }
};

const RENDERERS = {
  inicio: renderInicio,
  servicios: renderServicios,
  trabajos: renderTrabajos,
  estudio: renderEstudio,
  contacto: renderContacto,
  legal: renderLegal
};

const REEL_IDS = [
  'velada-del-ano',
  'pereira-lg',
  'spotahome',
  'master-horizon',
  'flavia-casa-del-libro',
  'padel-restauracion-eventos'
];

const ui = {
  vista: VISTAS.includes(document.documentElement.dataset.vista) ? document.documentElement.dataset.vista : 'inicio',
  servTab: 'produccion',
  trabCat: 'todas',
  trabBusca: '',
  trabModo: 'cinta',
  legalTab: 'aviso-legal',
  brief: {
    servicios: ['produccion'],
    formatos: ['16:9', '9:16'],
    plazo: 'normal',
    extras: ['guion']
  },
  contacto: { nombre: '', email: '', mensaje: '', privacidad: false },
  contactoError: '',
  contactoOk: '',
  newsError: '',
  newsOk: ''
};

let toastTimer = null;
function mostrarToast(msg, tipo = 'ok') {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.className = `toast${tipo === 'error' ? ' error' : ''}`;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
}

async function copiarTexto(texto, mensajeOk = 'Copiado al portapapeles.') {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texto);
    } else {
      const ta = document.createElement('textarea');
      ta.value = texto;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    mostrarToast(mensajeOk);
  } catch {
    mostrarToast('No se pudo copiar automáticamente.', 'error');
  }
}

const ctx = { ui, datos, esc, ico, icoTxt, formatoDuracion, mostrarToast, copiarTexto };
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let tFundido = 0;
let tViaje = 0;

/* ==================== TIMECODE EN PORTADA ==================== */
let tcTimer = 0;
let tcFrame = 0;
function formatearTC(frame) {
  const fps = 24;
  const f = frame % fps;
  const sTot = Math.floor(frame / fps);
  const s = sTot % 60;
  const m = Math.floor(sTot / 60) % 60;
  const h = Math.floor(sTot / 3600) % 24;
  const z = n => String(n).padStart(2, '0');
  return `TC ${z(h)}:${z(m)}:${z(s)}:${z(f)} · 24FPS`;
}

function arrancarTimecode() {
  clearInterval(tcTimer);
  if (sinMovimiento()) return;
  tcTimer = setInterval(() => {
    if (document.hidden || ui.vista !== 'inicio') return;
    const el = $('#heroTimecode');
    if (!el) return;
    tcFrame += 3;
    el.textContent = formatearTC(tcFrame);
  }, 125);
}

/* ==================== SHOWREEL MODAL ==================== */
let reelIdx = 0;
let reelPlaying = true;
let reelTimer = 0;
let reelProg = 0;
const REEL_DUR_MS = 4500;

function obtenerCapitulosReel() {
  return REEL_IDS.map(id => datos.TRABAJOS.find(t => t.id === id)).filter(Boolean);
}

const REEL_LABELS = {
  'velada-del-ano': 'La Velada',
  'pereira-lg': 'Pereira × LG',
  spotahome: 'Spotahome',
  'master-horizon': 'Horizon',
  'flavia-casa-del-libro': 'Casa del Libro',
  'padel-restauracion-eventos': 'Pádel Madrid'
};

function pintarReel() {
  const caps = obtenerCapitulosReel();
  const actual = caps[reelIdx] || caps[0];
  const cont = $('#modalReelCuerpo');
  if (!cont || !actual) return;
  cont.innerHTML = `
    <div class="reel-escena">
      <img src="${esc(actual.imagen)}" alt="${esc(actual.titulo)}">
      <div class="reel-oscuro"></div>
      <div class="reel-hud-top">
        <span class="slate-rec"><i class="slate-dot" aria-hidden="true"></i><span>THAKE SHOWREEL · ${String(reelIdx + 1).padStart(2, '0')}/${String(caps.length).padStart(2, '0')}</span></span>
        <span class="mono">${esc(actual.ratio)} · ${actual.duracion ? esc(formatoDuracion(actual.duracion)) : esc(actual.anio)}</span>
      </div>
      <div class="reel-hud-bot">
        <div>
          <span class="etiqueta">${esc(actual.cliente)}</span>
          <h3>${esc(actual.titulo)}</h3>
        </div>
        <div class="hero-acciones">
          <button type="button" class="btn btn-borde btn-sm" style="color:#ffffff;border-color:rgba(255,255,255,0.42)" data-reel-ficha="${esc(actual.id)}">Ver ficha →</button>
        </div>
      </div>
    </div>
    <div class="reel-barra-prog"><i id="reelProgBar" style="width:${reelProg}%"></i></div>
    <div class="reel-controles">
      <div class="reel-caps" role="tablist" aria-label="Capítulos del showreel">
        ${caps.map((c, i) => `
          <button type="button" class="reel-cap-btn${i === reelIdx ? ' activo' : ''}" data-reel-cap="${i}">
            ${String(i + 1).padStart(2, '0')} ${esc(REEL_LABELS[c.id] || c.titulo)}
          </button>
        `).join('')}
      </div>
      <button type="button" class="btn btn-borde btn-sm" style="color:#ffffff;border-color:rgba(255,255,255,0.38)" id="btnReelPlay">
        ${reelPlaying ? 'Pausar' : 'Reanudar'}
      </button>
    </div>
  `;
}

function detenerReelLoop() {
  clearInterval(reelTimer);
  reelTimer = 0;
}

function iniciarReelLoop() {
  detenerReelLoop();
  if (!reelPlaying || sinMovimiento()) return;
  const paso = 100;
  reelTimer = setInterval(() => {
    const dlg = $('#modalReel');
    if (!dlg?.open) { detenerReelLoop(); return; }
    reelProg += (paso / REEL_DUR_MS) * 100;
    if (reelProg >= 100) {
      reelProg = 0;
      const caps = obtenerCapitulosReel();
      reelIdx = (reelIdx + 1) % caps.length;
      pintarReel();
      return;
    }
    const bar = $('#reelProgBar');
    if (bar) bar.style.width = `${Math.min(100, reelProg)}%`;
  }, paso);
}

function abrirReel() {
  const dlg = $('#modalReel');
  if (!dlg) return;
  reelIdx = 0;
  reelProg = 0;
  reelPlaying = true;
  pintarReel();
  if (typeof dlg.showModal === 'function') dlg.showModal();
  else dlg.setAttribute('open', '');
  iniciarReelLoop();
}

/* ==================== NAVEGACIÓN SPA ==================== */

function aplicarHashInicial() {
  const h = (location.hash || '').replace(/^#/, '').toLowerCase();
  if (!h) return;
  if (ALIAS_HASH[h]) Object.assign(ui, ALIAS_HASH[h]);
  else if (VISTAS.includes(h)) ui.vista = h;
}

let cintaArrastro = false;

function actualizarHeroScroll() {
  if (ui.vista !== 'inicio' || sinMovimiento()) return;
  const hero = $('#heroScrollEscena');
  const f1 = $('#heroFase1');
  const f2 = $('#heroFase2');
  if (!hero) return;
  const p = calcularProgresoPortada(window.scrollY, hero.offsetHeight, window.innerHeight);
  const f1Op = Math.max(0, Math.min(1, 1 - (p - 0.14) / 0.24));
  const f2Op = Math.max(0, Math.min(1, (p - 0.28) / 0.30));
  if (f1) {
    f1.style.opacity = String(f1Op.toFixed(3));
    f1.style.transform = `translateY(${((1 - f1Op) * -12).toFixed(1)}px)`;
  }
  if (f2) {
    f2.style.opacity = String(f2Op.toFixed(3));
    f2.style.transform = `translateY(${((1 - f2Op) * 24).toFixed(1)}px)`;
  }
  const bar = $('#heroProgBar');
  const txt = $('#heroProgTxt');
  const pct = Math.round(p * 100);
  if (bar) bar.style.width = `${pct}%`;
  if (txt) txt.textContent = `${String(pct).padStart(2, '0')}%`;
  document.documentElement.classList.toggle('hero-fase-2-activa', p >= 0.36);
}

function actualizarIndicadorCinta(pista) {
  if (!pista) return;
  const celdas = pista.querySelectorAll('.film-celda');
  const total = celdas.length;
  if (!total) return;
  const maxScroll = Math.max(0, pista.scrollWidth - pista.clientWidth);
  const progreso = maxScroll > 0 ? Math.max(0, Math.min(1, pista.scrollLeft / maxScroll)) : 0;
  const idx = Math.min(total - 1, Math.round(progreso * Math.max(0, total - 1)));
  const cont = $('#cintaContador');
  if (cont) {
    cont.textContent = `FOTOGRAMA ${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  }
  const fill = $('#cintaProgFill');
  if (fill) {
    fill.style.width = `${Math.max(10, Math.round((0.12 + progreso * 0.88) * 100))}%`;
  }
  window.dispatchEvent(new CustomEvent('thake:cinta', { detail: { progreso, indice: idx } }));
}

let cintaDrag = { pista: null, bajado: false, movido: false, startX: 0, startScroll: 0 };
let cintaDragGlobalListo = false;

function enlazarCintaFilm() {
  const pista = $('#cintaPistaFilm');
  if (!pista || pista.dataset.enlazada === '1') return;
  pista.dataset.enlazada = '1';

  pista.addEventListener('scroll', () => actualizarIndicadorCinta(pista), { passive: true });

  // Rueda vertical desplaza en horizontal sin atrapar el scroll al llegar a los extremos
  pista.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const max = pista.scrollWidth - pista.clientWidth;
    if (max <= 0) return;
    const haciaDer = e.deltaY > 0;
    const enInicio = pista.scrollLeft <= 1;
    const enFinal = pista.scrollLeft >= max - 1;
    if ((haciaDer && enFinal) || (!haciaDer && enInicio)) return;
    e.preventDefault();
    pista.scrollLeft += e.deltaY;
  }, { passive: false });

  // Arrastre físico con ratón / puntero (distingue drag > 8px de clic)
  pista.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    cintaDrag = {
      pista,
      bajado: true,
      movido: false,
      startX: e.clientX,
      startScroll: pista.scrollLeft
    };
    cintaArrastro = false;
    pista.classList.add('arrastrando');
  });

  if (!cintaDragGlobalListo) {
    cintaDragGlobalListo = true;
    window.addEventListener('pointermove', e => {
      if (!cintaDrag.bajado || !cintaDrag.pista) return;
      const dx = e.clientX - cintaDrag.startX;
      if (Math.abs(dx) > 8) cintaDrag.movido = true;
      cintaDrag.pista.scrollLeft = cintaDrag.startScroll - dx;
    });
    const soltar = () => {
      if (!cintaDrag.bajado) return;
      const mov = cintaDrag.movido;
      cintaDrag.pista?.classList.remove('arrastrando');
      cintaDrag.bajado = false;
      cintaDrag.pista = null;
      cintaArrastro = mov;
      if (mov) setTimeout(() => { cintaArrastro = false; }, 120);
    };
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
  }

  actualizarIndicadorCinta(pista);
}

function pintarVistaActual() {
  const sec = $(`section.vista[data-vista="${ui.vista}"]`);
  if (!sec) return;
  RENDERERS[ui.vista]?.(sec, ctx);
  if (ui.vista === 'inicio') actualizarHeroScroll();
  if (ui.vista === 'trabajos') enlazarCintaFilm();
  animaciones.trasRender(ui.vista);
}

function actualizarNavActiva() {
  for (const a of $$('[data-nav-vista]')) {
    const activo = a.dataset.navVista === ui.vista;
    a.classList.toggle('activo', activo);
    if (activo) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
}

function ocultarPreview() {
  $('#indicePreview')?.classList.remove('visible');
  window.dispatchEvent(new CustomEvent('thake:foco', { detail: { indice: -1 } }));
}

function navegar(destino, { empujarHash = true, extra = null } = {}) {
  cerrarMenuDock();
  ocultarPreview();
  let vista = destino;
  if (ALIAS_HASH[destino]) {
    vista = ALIAS_HASH[destino].vista;
    Object.assign(ui, ALIAS_HASH[destino]);
  }
  if (extra) Object.assign(ui, extra);
  if (!VISTAS.includes(vista)) vista = 'inicio';

  const vistaAnterior = ui.vista;
  const mismaVista = vista === ui.vista && document.documentElement.dataset.vista === vista;
  ui.vista = vista;
  if (empujarHash) {
    const nuevoHash = `#${vista}`;
    if (location.hash !== nuevoHash) history.pushState(null, '', nuevoHash);
  }

  const ejecutar = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.documentElement.dataset.vista = vista;
    actualizarNavActiva();
    pintarVistaActual();
  };

  const main = $('#contenido');
  if (mismaVista && !extra) {
    window.scrollTo({ top: 0, behavior: sinMovimiento() ? 'auto' : 'smooth' });
    return;
  }
  clearTimeout(tFundido);
  clearTimeout(tViaje);
  const raiz = document.documentElement;
  if (!main || sinMovimiento() || mismaVista) {
    raiz.classList.remove('viajando-camara');
    ejecutar();
    return;
  }

  const conCamara3D = raiz.classList.contains('escena-lista');
  main.classList.add('fundiendo');
  if (conCamara3D) {
    actualizarNavActiva();
    raiz.classList.add('viajando-camara');
    window.dispatchEvent(new CustomEvent('thake:transicion', {
      detail: { desde: vistaAnterior, hacia: vista }
    }));
  }

  tFundido = setTimeout(() => {
    ejecutar();
    requestAnimationFrame(() => main.classList.remove('fundiendo'));
    if (conCamara3D) {
      tViaje = setTimeout(() => raiz.classList.remove('viajando-camara'), 200);
    }
  }, conCamara3D ? 320 : 110);
}

/* ==================== TEMA Y 3D ==================== */

function actualizarBotonTema() {
  const b = $('#btnTema');
  const claro = document.documentElement.dataset.theme === 'light';
  if (b) {
    b.innerHTML = ico(claro ? 'luna' : 'sol');
    b.setAttribute('aria-label', claro ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
    b.title = claro ? 'Modo oscuro' : 'Modo claro';
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = claro ? '#ffffff' : '#000000';
}

function alternarTema() {
  const claro = document.documentElement.dataset.theme === 'light';
  const siguiente = claro ? 'dark' : 'light';
  document.documentElement.dataset.theme = siguiente;
  try { localStorage.setItem('thake-tema', siguiente); } catch { /* sin almacenamiento */ }
  actualizarBotonTema();
}

function actualizarBoton3D() {
  const encendido = !fondo3DApagadoManual() && !document.documentElement.classList.contains('escena-apagada');
  for (const b of $$('[data-toggle-3d]')) {
    b.setAttribute('aria-pressed', String(encendido));
    b.title = encendido ? 'Desactivar escena 3D' : 'Activar escena 3D';
  }
}

/* ==================== DOCK MÓVIL ==================== */

function abrirMenuDock() {
  const menu = $('#dockMenu');
  const btn = $('#btnDockMas');
  if (!menu || !btn) return;
  menu.hidden = false;
  btn.setAttribute('aria-expanded', 'true');
  animaciones.abrirPanel(menu);
}

function cerrarMenuDock() {
  const menu = $('#dockMenu');
  const btn = $('#btnDockMas');
  if (!menu || !btn) return;
  menu.hidden = true;
  btn.setAttribute('aria-expanded', 'false');
}

/* ==================== MODAL DE PROYECTO ==================== */

function abrirProyecto(id) {
  ocultarPreview();
  const t = datos.TRABAJOS.find(x => x.id === id);
  const dlg = $('#modalProyecto');
  const cuerpo = $('#modalProyectoCuerpo');
  const titulo = $('#modalProyectoTitulo');
  if (!t || !dlg || !cuerpo || !titulo) return;

  titulo.textContent = t.titulo;
  cuerpo.innerHTML = `
    <img class="modal-obra-img" src="${esc(t.imagen)}" alt="${esc(t.titulo)}">
    <p class="modal-obra-txt">${esc(t.resumen)}</p>
    <dl class="modal-obra-meta">
      <div><dt>Cliente / contexto</dt><dd>${esc(t.cliente)}</dd></div>
      <div><dt>Formato</dt><dd>${esc(t.ratio)}</dd></div>
      <div><dt>Duración / año</dt><dd>${t.duracion ? esc(formatoDuracion(t.duracion)) : esc(t.anio)}</dd></div>
    </dl>
    <p class="modal-obra-txt">${esc(t.detalle)}</p>
    <div class="tags-plano" aria-label="Entregables">
      ${t.entregables.map(e => `<span class="tag-plano">${esc(e)}</span>`).join('')}
    </div>
    <div class="modal-obra-pie">
      <button type="button" class="btn btn-acento" data-proyecto-presupuesto="${esc(t.id)}">
        ${ico('flecha')}<span>Quiero algo similar</span>
      </button>
      <button type="button" class="btn btn-borde" data-cerrar-modal="modalProyecto">Cerrar</button>
    </div>
  `;
  if (typeof dlg.showModal === 'function') dlg.showModal();
  else dlg.setAttribute('open', '');
}

/* ==================== PALETA RÁPIDA (⌘K) ==================== */

function entradasPaleta() {
  return [
    { tipo: 'Acción', titulo: 'Reproducir Showreel', sub: 'Selección visual de Thake Studio', acc: () => abrirReel() },
    { tipo: 'Vista', titulo: 'Inicio', sub: 'Escenario 3D y selección', acc: () => navegar('inicio') },
    { tipo: 'Vista', titulo: 'Trabajos', sub: 'Archivo en galería o índice', acc: () => navegar('trabajos') },
    { tipo: 'Vista', titulo: 'Servicios', sub: 'Disciplinas y FAQs', acc: () => navegar('servicios') },
    { tipo: 'Vista', titulo: 'Estudio', sub: 'Dos hermanos en Madrid', acc: () => navegar('estudio') },
    { tipo: 'Vista', titulo: 'Contacto', sub: 'Hoja de producción (Call Sheet)', acc: () => navegar('contacto') },
    ...datos.SERVICIOS.map(s => ({
      tipo: 'Servicio',
      titulo: s.nombre,
      sub: s.corto,
      acc: () => navegar('servicios', { extra: { servTab: s.id } })
    })),
    ...datos.TRABAJOS.map(t => ({
      tipo: 'Trabajo',
      titulo: t.titulo,
      sub: `${t.cliente} · ${t.ratio}`,
      acc: () => { navegar('trabajos'); abrirProyecto(t.id); }
    }))
  ];
}

let paletaActual = [];
function pintarPaleta(filtro = '') {
  const lista = $('#paletaLista');
  if (!lista) return;
  const q = normalizarTexto(filtro);
  paletaActual = entradasPaleta().filter(item => {
    if (!q) return true;
    return normalizarTexto(`${item.tipo} ${item.titulo} ${item.sub}`).includes(q);
  });
  if (!paletaActual.length) {
    lista.innerHTML = '<div class="vacio-caja" style="padding:20px">Sin resultados.</div>';
    return;
  }
  lista.innerHTML = paletaActual.map((item, i) => `
    <button type="button" class="paleta-item" data-paleta-idx="${i}">
      <div><strong>${esc(item.titulo)}</strong><small>${esc(item.sub)}</small></div>
      <span class="mono">${esc(item.tipo)}</span>
    </button>
  `).join('');
}

function abrirPaleta() {
  const dlg = $('#modalPaleta');
  const inp = $('#paletaInput');
  if (!dlg || !inp) return;
  cerrarMenuDock();
  inp.value = '';
  pintarPaleta('');
  if (typeof dlg.showModal === 'function') dlg.showModal();
  else dlg.setAttribute('open', '');
  setTimeout(() => inp.focus(), 40);
}

function refrescarBrief() {
  const ori = calcularOrientacionProyecto(ui.brief);
  const res = $('#orientacionRes');
  if (res) res.innerHTML = pintarResumenOrientacion(ori, { esc });
  const link = $('#linkWaBrief');
  if (link) link.href = construirEnlaceWhatsApp(datos.ESTUDIO.telefonoRaw, ori.resumenTexto);
}

/* ==================== EVENTOS GLOBALES ==================== */

function enlazarEventos() {
  document.addEventListener('click', async e => {
    const t = e.target;

    if (t.closest('[data-abrir-reel]')) { abrirReel(); return; }

    const btnReelCap = t.closest('[data-reel-cap]');
    if (btnReelCap) {
      reelIdx = Number(btnReelCap.dataset.reelCap);
      reelProg = 0;
      pintarReel();
      iniciarReelLoop();
      return;
    }

    if (t.closest('#btnReelPlay')) {
      reelPlaying = !reelPlaying;
      if (reelPlaying) iniciarReelLoop();
      else detenerReelLoop();
      const b = $('#btnReelPlay');
      if (b) b.textContent = reelPlaying ? 'Pausar' : 'Reanudar';
      return;
    }

    const btnReelFicha = t.closest('[data-reel-ficha]');
    if (btnReelFicha) {
      detenerReelLoop();
      $('#modalReel')?.close();
      abrirProyecto(btnReelFicha.dataset.reelFicha);
      return;
    }

    const btnIr = t.closest('[data-ir]');
    if (btnIr) { e.preventDefault(); navegar(btnIr.dataset.ir); return; }

    const btnServ = t.closest('[data-ir-servicio]');
    if (btnServ) { e.preventDefault(); navegar('servicios', { extra: { servTab: btnServ.dataset.irServicio } }); return; }

    const btnServTab = t.closest('[data-serv-tab]');
    if (btnServTab) {
      ui.servTab = btnServTab.dataset.servTab;
      pintarVistaActual();
      animaciones.contenido($('#servContenido'));
      return;
    }

    const btnPresServ = t.closest('[data-presupuesto-serv]');
    if (btnPresServ) {
      const sId = btnPresServ.dataset.presupuestoServ;
      if (!ui.brief.servicios.includes(sId)) ui.brief.servicios = [sId];
      navegar('contacto');
      return;
    }

    const btnVerCat = t.closest('[data-ver-trabajos-cat]');
    if (btnVerCat) {
      navegar('trabajos', { extra: { trabCat: btnVerCat.dataset.verTrabajosCat, trabBusca: '' } });
      return;
    }

    const btnTrabCat = t.closest('[data-trab-cat]');
    if (btnTrabCat) {
      ui.trabCat = btnTrabCat.dataset.trabCat;
      pintarVistaActual();
      animaciones.contenido($('#gridTrabajos'));
      return;
    }

    const btnTrabModo = t.closest('[data-trab-modo]');
    if (btnTrabModo) {
      ui.trabModo = btnTrabModo.dataset.trabModo;
      pintarVistaActual();
      animaciones.contenido($('#gridTrabajos'));
      return;
    }

    if (t.closest('[data-limpiar-filtros]')) {
      ui.trabCat = 'todas';
      ui.trabBusca = '';
      pintarVistaActual();
      return;
    }

    const btnCintaDir = t.closest('[data-cinta-dir]');
    if (btnCintaDir) {
      const pista = $('#cintaPistaFilm');
      const celda = pista?.querySelector('.film-celda');
      if (pista && celda) {
        const paso = celda.getBoundingClientRect().width || 360;
        pista.scrollBy({
          left: Number(btnCintaDir.dataset.cintaDir) * paso,
          behavior: sinMovimiento() ? 'auto' : 'smooth'
        });
      }
      return;
    }

    const btnAbrirObra = t.closest('[data-abrir-proyecto]');
    if (btnAbrirObra) {
      if (cintaArrastro) return;
      abrirProyecto(btnAbrirObra.dataset.abrirProyecto);
      return;
    }

    const btnProyPres = t.closest('[data-proyecto-presupuesto]');
    if (btnProyPres) {
      const obra = datos.TRABAJOS.find(x => x.id === btnProyPres.dataset.proyectoPresupuesto);
      $('#modalProyecto')?.close();
      if (obra) {
        ui.brief.servicios = [obra.categoria];
        ui.contacto.mensaje = `Hola Thake Studio, me interesa un proyecto con enfoque similar a «${obra.titulo}» (${obra.ratio}).`;
      }
      navegar('contacto');
      return;
    }

    const btnLegalTab = t.closest('[data-legal-tab]');
    if (btnLegalTab) {
      ui.legalTab = btnLegalTab.dataset.legalTab;
      pintarVistaActual();
      animaciones.contenido($('#legalContenido'));
      return;
    }

    const btnIrLegal = t.closest('[data-ir-legal]');
    if (btnIrLegal) { navegar('legal', { extra: { legalTab: btnIrLegal.dataset.irLegal } }); return; }

    const btnCopiar = t.closest('[data-copiar]');
    if (btnCopiar) { copiarTexto(btnCopiar.dataset.copiar, btnCopiar.dataset.copiarMsg || 'Copiado.'); return; }

    const btnCerrarModal = t.closest('[data-cerrar-modal]');
    if (btnCerrarModal) {
      const id = btnCerrarModal.dataset.cerrarModal;
      if (id === 'modalReel') detenerReelLoop();
      document.getElementById(id)?.close();
      return;
    }

    // Briefing pills
    const pillServ = t.closest('[data-brief-serv]');
    if (pillServ) {
      const id = pillServ.dataset.briefServ;
      const set = new Set(ui.brief.servicios);
      if (set.has(id) && set.size > 1) set.delete(id);
      else set.add(id);
      ui.brief.servicios = [...set];
      pillServ.classList.toggle('activo', set.has(id));
      pillServ.setAttribute('aria-pressed', String(set.has(id)));
      refrescarBrief();
      return;
    }

    const pillFmt = t.closest('[data-brief-fmt]');
    if (pillFmt) {
      const id = pillFmt.dataset.briefFmt;
      const set = new Set(ui.brief.formatos);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      ui.brief.formatos = [...set];
      pillFmt.classList.toggle('activo', set.has(id));
      pillFmt.setAttribute('aria-pressed', String(set.has(id)));
      refrescarBrief();
      return;
    }

    const pillPlazo = t.closest('[data-brief-plazo]');
    if (pillPlazo) {
      ui.brief.plazo = pillPlazo.dataset.briefPlazo;
      for (const b of $$('[data-brief-plazo]')) {
        const activo = b.dataset.briefPlazo === ui.brief.plazo;
        b.classList.toggle('activo', activo);
        b.setAttribute('aria-pressed', String(activo));
      }
      refrescarBrief();
      return;
    }

    const pillExtra = t.closest('[data-brief-extra]');
    if (pillExtra) {
      const id = pillExtra.dataset.briefExtra;
      const set = new Set(ui.brief.extras);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      ui.brief.extras = [...set];
      pillExtra.classList.toggle('activo', set.has(id));
      pillExtra.setAttribute('aria-pressed', String(set.has(id)));
      refrescarBrief();
      return;
    }

    if (t.closest('#btnVolcarBrief')) {
      const ori = calcularOrientacionProyecto(ui.brief);
      ui.contacto.mensaje = ori.resumenTexto;
      const ta = $('#cMensaje');
      if (ta) { ta.value = ori.resumenTexto; ta.focus(); }
      mostrarToast('Briefing volcado al formulario.');
      return;
    }

    if (t.closest('#btnTema')) { alternarTema(); return; }

    if (t.closest('[data-toggle-3d]')) {
      const activo = await alternarFondo3D();
      actualizarBoton3D();
      mostrarToast(activo ? 'Escena 3D activada.' : 'Escena 3D desactivada.');
      return;
    }

    if (t.closest('[data-abrir-paleta]')) { abrirPaleta(); return; }

    const palItem = t.closest('[data-paleta-idx]');
    if (palItem) {
      const item = paletaActual[Number(palItem.dataset.paletaIdx)];
      $('#modalPaleta')?.close();
      item?.acc?.();
      return;
    }

    if (t.closest('#btnDockMas')) {
      const menu = $('#dockMenu');
      if (menu?.hidden) abrirMenuDock();
      else cerrarMenuDock();
      return;
    }

    if (t.closest('#cerrarDock')) { cerrarMenuDock(); return; }

    if (t.tagName === 'DIALOG') {
      if (t.id === 'modalReel') detenerReelLoop();
      t.close();
    }
  });

  // Hover en filas del índice y tarjetas: preview flotante + pivote 3D
  document.addEventListener('pointerover', e => {
    const focoEl = e.target.closest('[data-foco-3d]');
    if (focoEl) {
      window.dispatchEvent(new CustomEvent('thake:foco', { detail: { indice: Number(focoEl.dataset.foco3d) } }));
    }
    const prevEl = e.target.closest('[data-preview-img]');
    const caja = $('#indicePreview');
    if (prevEl && caja && window.innerWidth > 1024) {
      const img = $('#indicePreviewImg');
      const txt = $('#indicePreviewTxt');
      if (img) img.src = prevEl.dataset.previewImg;
      if (txt) txt.textContent = prevEl.dataset.previewTxt || '';
      caja.classList.add('visible');
    }
  });

  document.addEventListener('pointerout', e => {
    if (e.target.closest('[data-preview-img]') && !e.relatedTarget?.closest?.('[data-preview-img]')) {
      $('#indicePreview')?.classList.remove('visible');
    }
    if (e.target.closest('[data-foco-3d]') && !e.relatedTarget?.closest?.('[data-foco-3d]')) {
      window.dispatchEvent(new CustomEvent('thake:foco', { detail: { indice: -1 } }));
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'inputBuscaTrabajo') {
      ui.trabBusca = e.target.value;
      const grid = $('#gridTrabajos');
      if (grid) {
        const lista = filtrarTrabajos(datos.TRABAJOS, { categoria: ui.trabCat, busqueda: ui.trabBusca });
        grid.innerHTML = pintarGrid(lista, { esc, formatoDuracion, modo: ui.trabModo });
        enlazarCintaFilm();
      }
      return;
    }
    if (e.target.id === 'paletaInput') { pintarPaleta(e.target.value); return; }
    if (e.target.id === 'cNombre') ui.contacto.nombre = e.target.value;
    if (e.target.id === 'cEmail') ui.contacto.email = e.target.value;
    if (e.target.id === 'cMensaje') ui.contacto.mensaje = e.target.value;
    if (e.target.id === 'cPrivacidad') ui.contacto.privacidad = e.target.checked;
  });

  document.addEventListener('submit', e => {
    if (e.target.id === 'formContacto') {
      e.preventDefault();
      ui.contacto = {
        nombre: $('#cNombre')?.value || '',
        email: $('#cEmail')?.value || '',
        mensaje: $('#cMensaje')?.value || '',
        privacidad: Boolean($('#cPrivacidad')?.checked)
      };
      const res = validarContacto(ui.contacto);
      if (!res.ok) {
        ui.contactoError = res.errores[0];
        ui.contactoOk = '';
      } else {
        ui.contactoError = '';
        ui.contactoOk = `Listo, ${ui.contacto.nombre.trim()}. Tu mensaje está preparado: elige abrirlo en correo o WhatsApp.`;
        mostrarToast('Hoja de producción lista.');
      }
      pintarVistaActual();
      return;
    }

    if (e.target.id === 'formNewsletter') {
      e.preventDefault();
      const nombre = $('#newsNombre')?.value || '';
      const email = $('#newsEmail')?.value || '';
      const res = validarSuscripcion({ nombre, email });
      if (!res.ok) {
        ui.newsError = res.errores[0];
        ui.newsOk = '';
      } else {
        ui.newsError = '';
        ui.newsOk = `Gracias, ${nombre.trim()}. Escríbenos a ${datos.ESTUDIO.email} para confirmar el alta.`;
        mostrarToast('Solicitud registrada.');
      }
      pintarVistaActual();
    }
  });

  window.addEventListener('scroll', actualizarHeroScroll, { passive: true });
  window.addEventListener('resize', actualizarHeroScroll, { passive: true });

  window.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); abrirPaleta(); }
    if (e.key === 'Escape') { cerrarMenuDock(); detenerReelLoop(); }
  });

  window.addEventListener('hashchange', () => {
    const h = (location.hash || '').replace(/^#/, '').toLowerCase() || 'inicio';
    navegar(h, { empujarHash: false });
  });
}

function iniciar() {
  aplicarHashInicial();
  document.documentElement.dataset.vista = ui.vista;
  actualizarBotonTema();
  actualizarNavActiva();
  enlazarEventos();
  pintarVistaActual();
  arrancarTimecode();

  requestAnimationFrame(() => {
    iniciarFondo3D().finally(actualizarBoton3D);
  });
}

iniciar();
