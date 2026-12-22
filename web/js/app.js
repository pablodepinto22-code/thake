/* ==========================================================================
   CONTROLADOR SPA · THAKE STUDIO (web/js/app.js)
   - Navegación SPA con hash y alias.
   - Reproductor de Vimeo bajo demanda y galería de fotografías.
   - Vista previa por fila en el índice de filmografía.
   - Tema oscuro/claro, conmutador 3D, buscador ⌘K y Call Sheet.
   ========================================================================== */
import { iniciarMenuMovil, cerrarMenuMovil } from './menu-movil.js';
import { abrirReel, enlazarMedios, portadaVideo, tiraFotos } from './medios.js';
import * as datos from './datos.js';
import { ico, icoTxt } from './iconos.js';
import { esc, $, $$, formatoDuracion, normalizarTexto } from './sec-comun.js';
import {
  filtrarTrabajos,
  calcularOrientacionProyecto,
  validarContacto,
  validarSuscripcion,
  construirEnlaceWhatsApp,
  construirEnlaceMailto
} from './motor-estudio.js';
import * as animaciones from './animaciones.js';
import {
  iniciarFondo3D, alternarFondo3D, fondo3DApagadoManual,
  actualizarPreferenciaMovimiento, calcularProgresoPortada, fijarAvance
} from './fondo-3d.js';
import { transitar, conMorphing } from './transito.js';
import { usarImagen, moverImagen } from './imagen-viva.js';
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
  contacto: { nombre: '', email: '', telefono: '', mensaje: '', privacidad: false },
  contactoError: '',
  contactoOk: ''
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

/* ==================== NAVEGACIÓN SPA ==================== */

function aplicarHashInicial() {
  const h = (location.hash || '').replace(/^#/, '').toLowerCase();
  if (!h) return;
  if (ALIAS_HASH[h]) Object.assign(ui, ALIAS_HASH[h]);
  else if (VISTAS.includes(h)) ui.vista = h;
}

let cintaArrastro = false;

/* La portada tiene un solo avance, suavizado con un muelle sin rebote. De él
   salen a la vez la cámara 3D, el rótulo y los textos: nada va por su cuenta. */
const portada = { meta: 0, p: 0, v: 0, raf: 0, antes: 0 };

function actualizarHeroScroll({ salto = false } = {}) {
  const raiz = document.documentElement;
  const y = window.scrollY;
  const hero = ui.vista === 'inicio' && $('#heroScrollEscena');
  raiz.classList.toggle('desplazado', y > 0);
  portada.meta = hero && y > 0 && !sinMovimiento() ? calcularProgresoPortada(y, hero.offsetHeight, window.innerHeight) : 0;
  if (!hero) { portada.p = portada.v = 0; fijarAvance(0); return; }
  if (salto) {
    portada.p = portada.meta;
    portada.v = 0;
    pintarPortada();
  } else if (!portada.raf) {
    portada.antes = 0;
    portada.raf = requestAnimationFrame(avanzarPortada);
  }
}

function avanzarPortada(ahora) {
  portada.raf = 0;
  const dt = Math.min(.034, portada.antes ? (ahora - portada.antes) / 1000 : .016);
  portada.antes = ahora;
  // Muelle con amortiguación crítica, integrado de forma exacta.
  const w = 15;
  const d = portada.p - portada.meta;
  const e = Math.exp(-w * dt);
  const c = portada.v + w * d;
  portada.p = portada.meta + (d + c * dt) * e;
  portada.v = (portada.v - w * c * dt) * e;
  const quieto = Math.abs(portada.p - portada.meta) < .0003 && Math.abs(portada.v) < .002;
  if (quieto) { portada.p = portada.meta; portada.v = 0; }
  pintarPortada();
  if (!quieto && ui.vista === 'inicio') portada.raf = requestAnimationFrame(avanzarPortada);
}

function pintarPortada() {
  const p = portada.p;
  fijarAvance(p);
  if (usarImagen()) moverImagen(p);
  else if (p <= 0 || document.documentElement.classList.contains('escena-interactiva')) moverImagen(0);
  const op1 = Math.min(1, Math.max(0, 1 - (p - .03) / .3));
  const op2 = Math.min(1, Math.max(0, (p - .8) / .18));
  const f1 = $('#heroFase1');
  const f2 = $('#heroFase2');
  // Si el plano que tenía el foco desaparece, la guía sigue siendo accesible.
  if ((op1 < .1 && f1.contains(document.activeElement)) ||
      (op2 < .1 && f2.contains(document.activeElement)) ||
      (p >= .34 && document.activeElement?.closest('.control-orbita'))) {
    $('[data-explorar]').focus({ preventScroll: true });
  }
  f1.style.opacity = op1;
  f1.style.transform = `translate3d(0, ${((op1 - 1) * 54).toFixed(2)}px, 0)`;
  f1.inert = op1 < .1;
  // Cada palabra del titular y cada bloque entra con su propio retraso.
  f2.style.setProperty('--f', op2.toFixed(4));
  f2.classList.toggle('activa', op2 > .001);
  f2.inert = op2 < .1;
  $('.rotulo').style.setProperty('--avance', Math.min(1, p * 2.3).toFixed(4));
  document.documentElement.classList.toggle('hero-fase-2-activa', p >= .34);
  const texto = $('[data-explorar] span:last-child');
  const siguiente = p >= .9 || sinMovimiento() ? 'Ver selección' : 'Explorar';
  if (texto.textContent !== siguiente) texto.textContent = siguiente;
}

// El deslizador y el arrastre del propio modelo comparten valor y límites.
// El gesto vertical siempre queda en manos del navegador.
function enlazarGiro() {
  const control = $('#giroCamara');
  const zona = $('#zonaCamara');
  const girar = grados => {
    control.value = grados;
    window.dispatchEvent(new CustomEvent('thake:giro', { detail: control.valueAsNumber }));
  };
  control.addEventListener('input', () => girar(control.value));
  $('.orbita-reset').addEventListener('click', () => girar(0));
  let desde, inicial, ultimoX = 0, ultimoT = 0, velocidad = 0;
  const limitar = g => Math.max(-48, Math.min(48, g));
  zona.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    desde = e.clientX;
    inicial = control.valueAsNumber;
    zona.setPointerCapture(e.pointerId);
  });
  zona.addEventListener('pointermove', e => {
    if (zona.hasPointerCapture(e.pointerId)) {
      girar(limitar(inicial + (desde - e.clientX) * 120 / zona.clientWidth));
      velocidad = .7 * velocidad + .3 * (ultimoX - e.clientX) / Math.max(1, e.timeStamp - ultimoT);
      ultimoX = e.clientX;
      ultimoT = e.timeStamp;
    }
  });
  // Al soltar conserva parte del impulso; el muelle de la escena lo frena.
  zona.addEventListener('pointerup', () => {
    if (Math.abs(velocidad) > .15) girar(limitar(control.valueAsNumber + velocidad * 14));
    velocidad = 0;
  });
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
    cont.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  }
  const fill = $('#cintaProgFill');
  if (fill) {
    fill.style.transform = `scaleX(${maxScroll ? .12 + progreso * .88 : 1})`;
  }
}

let cintaDrag = { pista: null, bajado: false, movido: false, startX: 0, startScroll: 0, x: 0, t: 0, v: 0 };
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
    animaciones.frenarCinta(pista);
    cintaDrag = {
      x: e.clientX, t: e.timeStamp, v: 0,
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
      cintaDrag.v = .75 * cintaDrag.v + .25 * (cintaDrag.x - e.clientX) / Math.max(1, e.timeStamp - cintaDrag.t);
      cintaDrag.x = e.clientX;
      cintaDrag.t = e.timeStamp;
    });
    const soltar = e => {
      if (!cintaDrag.bajado) return;
      const mov = cintaDrag.movido;
      if (mov && e.timeStamp - cintaDrag.t < 90) animaciones.lanzarCinta(cintaDrag.pista, cintaDrag.v);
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

// Filtrar y cambiar de formato conserva el control activo y la posición del cursor.
function actualizarTrabajos() {
  const grid = $('#gridTrabajos');
  const lista = filtrarTrabajos(datos.TRABAJOS, { categoria: ui.trabCat, busqueda: ui.trabBusca });
  grid.innerHTML = pintarGrid(lista, { esc, formatoDuracion, modo: ui.trabModo });
  for (const boton of $$('[data-trab-cat], [data-trab-modo]')) {
    const activo = boton.hasAttribute('data-trab-cat')
      ? boton.dataset.trabCat === ui.trabCat
      : boton.dataset.trabModo === ui.trabModo;
    boton.classList.toggle('activo', activo);
    boton.setAttribute('aria-pressed', String(activo));
  }
  enlazarCintaFilm();
  animaciones.trasRender('trabajos');
}

// Cada foto viaja de su sitio en una disposición al que le toca en la siguiente.
function reordenarTrabajos() {
  const nombrar = si => {
    for (const el of $$('#gridTrabajos [data-abrir-proyecto]')) {
      const marco = $('.poster-marco, .film-frame, .indice-preview', el);
      if (marco) marco.style.viewTransitionName = si ? `pieza-${el.dataset.abrirProyecto}` : '';
    }
  };
  nombrar(true);
  conMorphing(() => { actualizarTrabajos(); nombrar(true); }, { tipo: 'piezas' }).then(() => nombrar(false));
}

function pintarVistaActual() {
  const sec = $(`section.vista[data-vista="${ui.vista}"]`);
  if (!sec) return;
  // Medir la portada antes de insertar las galerías evita recalcular
  // toda la página de forma síncrona después de montar las miniaturas.
  actualizarHeroScroll({ salto: true });
  RENDERERS[ui.vista]?.(sec, ctx);
  if (ui.vista === 'inicio') {
    $('#giroCamara').value = 0;
    actualizarBoton3D();
  }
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

function navegar(destino, { empujarHash = true, extra = null, luego = null } = {}) {
  cerrarMenuMovil();
  for (const dialogo of $$('dialog[open]')) dialogo.close();
  const vistaAnterior = ui.vista;
  let vista = destino;
  if (ALIAS_HASH[destino]) {
    vista = ALIAS_HASH[destino].vista;
    Object.assign(ui, ALIAS_HASH[destino]);
  }
  if (extra) Object.assign(ui, extra);
  if (!VISTAS.includes(vista)) vista = 'inicio';

  if (vista !== vistaAnterior) $('#toast').hidden = true;
  const mismaVista = vista === vistaAnterior && document.documentElement.dataset.vista === vista;
  ui.vista = vista;
  if (empujarHash) {
    const nuevoHash = `#${vista === 'servicios' ? ui.servTab : vista === 'legal' ? ui.legalTab : vista}`;
    if (location.hash !== nuevoHash) history.pushState(null, '', nuevoHash);
  }

  const ejecutar = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.documentElement.dataset.vista = vista;
    actualizarNavActiva();
    pintarVistaActual();
    animaciones.entrada(vista);
    main.focus({ preventScroll: true });
    luego?.();
  };

  const main = $('#contenido');
  if (mismaVista && !extra && !ALIAS_HASH[destino]) {
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: sinMovimiento() ? 'auto' : 'smooth' });
    luego?.();
    return;
  }
  if (sinMovimiento() || mismaVista) { ejecutar(); return; }
  actualizarNavActiva();
  transitar({ desde: vistaAnterior, hacia: vista, cambiar: ejecutar });
}

/* ==================== TEMA Y 3D ==================== */

function actualizarBotonTema() {
  const claro = document.documentElement.dataset.theme === 'light';
  for (const b of $$('[data-tema]')) {
    b.innerHTML = ico(claro ? 'luna' : 'sol');
    b.setAttribute('aria-label', claro ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
    b.title = claro ? 'Modo oscuro' : 'Modo claro';
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--papel').trim();
}

let tLuz = 0;
function alternarTema() {
  const claro = document.documentElement.dataset.theme === 'light';
  const siguiente = claro ? 'dark' : 'light';
  const aplicar = () => {
    document.documentElement.dataset.theme = siguiente;
    $('#camaraOscura').media = claro ? 'all' : 'not all';
    actualizarBotonTema();
  };
  try { localStorage.setItem('thake-tema', siguiente); } catch { /* sin almacenamiento */ }
  const raiz = document.documentElement;
  if (raiz.classList.contains('escena-interactiva') && ui.vista === 'inicio' && !$('dialog[open]')) {
    // La escena apaga y enciende sus focos; el papel cambia al mismo ritmo.
    raiz.classList.add('cambiando-luz');
    aplicar();
    clearTimeout(tLuz);
    tLuz = setTimeout(() => raiz.classList.remove('cambiando-luz'), 900);
  } else conMorphing(aplicar, { tipo: 'luz' });
}

function actualizarBoton3D() {
  const encendido = !fondo3DApagadoManual() && !document.documentElement.classList.contains('escena-apagada');
  for (const b of $$('[data-toggle-3d]')) {
    b.setAttribute('aria-pressed', String(encendido));
    b.title = encendido ? 'Desactivar escena 3D' : 'Activar escena 3D';
  }
}

/* ==================== MODAL DE PROYECTO ==================== */

let marcoFicha = null;
const FOTO_FICHA = 'foto-ficha';

/** La foto pulsada se convierte en la portada de la ficha, y vuelve al cerrarla. */
function abrirProyecto(id, origen = null) {
  marcoFicha = origen && $('.poster-marco, .film-frame, .indice-preview, img', origen);
  if (marcoFicha) marcoFicha.style.viewTransitionName = FOTO_FICHA;
  conMorphing(() => {
    if (marcoFicha) marcoFicha.style.viewTransitionName = '';
    montarFicha(id);
    const portada = $('#modalProyectoCuerpo .video-portada');
    if (marcoFicha && portada) portada.style.viewTransitionName = FOTO_FICHA;
  }, { tipo: 'ficha' }).then(() => {
    const portada = $('#modalProyectoCuerpo .video-portada');
    if (portada) portada.style.viewTransitionName = '';
  });
}

function cerrarFicha() {
  const dlg = $('#modalProyecto');
  if (!dlg.open) return;
  const portada = $('.video-portada', dlg);
  const marco = marcoFicha?.isConnected ? marcoFicha : null;
  if (portada && marco) portada.style.viewTransitionName = FOTO_FICHA;
  conMorphing(() => {
    dlg.close();
    if (portada && marco) marco.style.viewTransitionName = FOTO_FICHA;
  }, { tipo: 'ficha' }).then(() => { if (marco) marco.style.viewTransitionName = ''; });
}

function montarFicha(id) {
  const t = datos.TRABAJOS.find(x => x.id === id);
  const dlg = $('#modalProyecto');
  const cuerpo = $('#modalProyectoCuerpo');
  const titulo = $('#modalProyectoTitulo');
  if (!t || !dlg || !cuerpo || !titulo) return;

  titulo.textContent = t.titulo;
  cuerpo.scrollTop = 0;
  cuerpo.innerHTML = `
    ${t.vimeo ? portadaVideo(t) : tiraFotos([2, 1, 4, 10, 9, 20])}
    <p class="modal-obra-txt">${esc(t.resumen)}</p>
    <dl class="modal-obra-meta">
      <div><dt>Cliente / contexto</dt><dd>${esc(t.cliente)}</dd></div>
      <div><dt>Formato</dt><dd>${esc(t.ratio)}</dd></div>
      <div><dt>Duración / año</dt><dd>${t.duracion ? esc(formatoDuracion(t.duracion)) : esc(t.anio)}</dd></div>
    </dl>
    <p class="modal-obra-txt">${esc(t.detalle)}</p>
    <div class="tags-plano" role="group" aria-label="Entregables">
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
    { tipo: 'Vista', titulo: 'Proyectos', sub: 'Archivo en galería o índice', acc: () => navegar('trabajos') },
    { tipo: 'Vista', titulo: 'Servicios', sub: 'Disciplinas y FAQs', acc: () => navegar('servicios') },
    { tipo: 'Vista', titulo: 'Estudio', sub: 'Dos hermanos en Madrid', acc: () => navegar('estudio') },
    { tipo: 'Vista', titulo: 'Contacto', sub: 'Hoja de producción (Call Sheet)', acc: () => navegar('contacto') },
    ...datos.SERVICIOS.map(s => ({
      tipo: 'Servicio',
      titulo: s.nombre,
      sub: s.corto,
      texto: [s.descripcion, ...s.subservicios.map(v => v.titulo), ...s.faqs.map(f => f.q)].join(' '),
      acc: () => navegar('servicios', { extra: { servTab: s.id } })
    })),
    ...datos.LEGAL_SECCIONES.map(d => ({
      tipo: 'Documento', titulo: d.nombre, sub: 'Información legal', acc: () => navegar(d.id)
    })),
    ...datos.TRABAJOS.map(t => ({
      tipo: 'Trabajo',
      titulo: t.titulo,
      sub: `${t.cliente} · ${t.ratio}`,
      texto: t.resumen,
      acc: () => navegar('trabajos', { luego: () => setTimeout(() => abrirProyecto(t.id), sinMovimiento() ? 0 : 750) })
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
    return normalizarTexto(`${item.tipo} ${item.titulo} ${item.sub} ${item.texto || ''}`).includes(q);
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
  cerrarMenuMovil();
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

    if (t.closest('.skip-link')) {
      e.preventDefault();
      $('#contenido').focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (t.closest('[data-explorar]')) {
      const hero = $('#heroScrollEscena');
      const final = hero.offsetHeight - window.innerHeight;
      if (sinMovimiento() || window.scrollY >= final * .9) {
        if (e.detail === 0) $('#titSeleccion').focus({ preventScroll: true });
        animaciones.desplazarA($('.inicio-cuerpo'));
      } else if (e.detail === 0) {
        window.scrollTo({ top: final, behavior: 'instant' });
        actualizarHeroScroll({ salto: true });
        $('#heroFase2 button').focus({ preventScroll: true });
      } else {
        window.scrollTo({ top: final, behavior: 'smooth' });
      }
      return;
    }

    if (t.closest('[data-abrir-reel]')) { cerrarMenuMovil(); abrirReel(); return; }

    const btnReelFicha = t.closest('[data-reel-ficha]');
    if (btnReelFicha) {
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
      if (location.hash !== `#${ui.servTab}`) history.pushState(null, '', `#${ui.servTab}`);
      conMorphing(() => {
        pintarVistaActual();
        document.getElementById(btnServTab.id).focus({ preventScroll: true });
      }, { tipo: 'panel' });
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
      reordenarTrabajos();
      return;
    }

    const btnTrabModo = t.closest('[data-trab-modo]');
    if (btnTrabModo) {
      ui.trabModo = btnTrabModo.dataset.trabModo;
      reordenarTrabajos();
      return;
    }

    if (t.closest('[data-limpiar-filtros]')) {
      ui.trabCat = 'todas';
      ui.trabBusca = '';
      $('#inputBuscaTrabajo').value = '';
      actualizarTrabajos();
      $('#inputBuscaTrabajo').focus();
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
      if (cintaArrastro && btnAbrirObra.closest('.cinta-film-pista')) return;
      abrirProyecto(btnAbrirObra.dataset.abrirProyecto, btnAbrirObra);
      return;
    }

    const btnProyPres = t.closest('[data-proyecto-presupuesto]');
    if (btnProyPres) {
      const obra = datos.TRABAJOS.find(x => x.id === btnProyPres.dataset.proyectoPresupuesto);
      $('#modalProyecto')?.close();
      if (obra) {
        ui.brief.servicios = [obra.categoria];
        ui.contactoOk = '';
        ui.contacto.mensaje = `Hola Thake Studio, me interesa un proyecto con enfoque similar a «${obra.titulo}» (${obra.ratio}).`;
      }
      navegar('contacto');
      return;
    }

    const btnLegalTab = t.closest('[data-legal-tab]');
    if (btnLegalTab) {
      ui.legalTab = btnLegalTab.dataset.legalTab;
      if (location.hash !== `#${ui.legalTab}`) history.pushState(null, '', `#${ui.legalTab}`);
      conMorphing(() => {
        pintarVistaActual();
        document.getElementById(btnLegalTab.id).focus({ preventScroll: true });
      }, { tipo: 'panel' });
      return;
    }

    const btnIrLegal = t.closest('[data-ir-legal]');
    if (btnIrLegal) { navegar('legal', { extra: { legalTab: btnIrLegal.dataset.irLegal } }); return; }

    const btnCopiar = t.closest('[data-copiar]');
    if (btnCopiar) { copiarTexto(btnCopiar.dataset.copiar, btnCopiar.dataset.copiarMsg || 'Copiado.'); return; }

    const btnCerrarModal = t.closest('[data-cerrar-modal]');
    if (btnCerrarModal) {
      const id = btnCerrarModal.dataset.cerrarModal;
      if (id === 'modalProyecto') cerrarFicha();
      else document.getElementById(id)?.close();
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
      ui.contactoOk = '';
      $('#formContacto .form-ok')?.remove();
      const ta = $('#cMensaje');
      if (ta) { ta.value = ori.resumenTexto; ta.focus(); }
      mostrarToast('Briefing volcado al formulario.');
      return;
    }

    if (t.closest('[data-tema]')) { alternarTema(); return; }

    if (t.closest('[data-toggle-3d]')) {
      await alternarFondo3D();
      actualizarBoton3D();
      if ($('#giroCamara')) $('#giroCamara').value = 0;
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

    if (t.tagName === 'DIALOG') {
      if (t.id === 'modalProyecto') cerrarFicha();
      else t.close();
    }
  });

  // El botón de showreel y el REC del modelo están conectados: al acercarse a
  // cualquiera de los dos, la cámara enciende sus testigos.
  const rec = e => {
    const dentro = Boolean(e.target.closest?.('#inicio [data-abrir-reel]'));
    window.dispatchEvent(new CustomEvent('thake:rec', { detail: dentro && e.type !== 'pointerout' && e.type !== 'focusout' }));
  };
  for (const tipo of ['pointerover', 'pointerout', 'focusin', 'focusout']) {
    document.addEventListener(tipo, e => { if (e.target.closest?.('#inicio [data-abrir-reel]')) rec(e); });
  }
  $('#modalProyecto').addEventListener('cancel', e => { e.preventDefault(); cerrarFicha(); });

  document.addEventListener('input', e => {
    if (e.target.id === 'inputBuscaTrabajo') {
      ui.trabBusca = e.target.value;
      actualizarTrabajos();
      return;
    }
    if (e.target.id === 'paletaInput') { pintarPaleta(e.target.value); return; }
    if (e.target.form?.id === 'formContacto') {
      ui.contactoOk = '';
      $('#formContacto .form-ok')?.remove();
    }
    if (e.target.id === 'cTelefono') ui.contacto.telefono = e.target.value;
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
        telefono: $('#cTelefono')?.value || '',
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
      $('#formContacto [role="alert"], #formContacto [role="status"]').focus();
      return;
    }

    if (e.target.id === 'formNewsletter') {
      e.preventDefault();
      const nombre = $('#newsNombre')?.value || '';
      const email = $('#newsEmail')?.value || '';
      const res = validarSuscripcion({ nombre, email });
      const aviso = $('#newsError');
      aviso.hidden = res.ok;
      aviso.textContent = res.errores[0] || '';
      if (res.ok) {
        location.href = construirEnlaceMailto(datos.ESTUDIO.email, 'Recursos audiovisuales de Thake Studio',
          `Hola, soy ${nombre.trim()}. Quiero recibir los recursos de Thake Studio en ${email.trim()}.`);
      }
    }
  });

  window.addEventListener('scroll', () => actualizarHeroScroll(), { passive: true });
  window.addEventListener('resize', () => actualizarHeroScroll({ salto: true }), { passive: true });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => {
    actualizarHeroScroll({ salto: true });
    actualizarPreferenciaMovimiento().finally(actualizarBoton3D);
  });

  window.addEventListener('keydown', e => {
    const tab = e.target.closest?.('[role="tab"]');
    if (tab && !e.altKey && !e.metaKey && !e.ctrlKey && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const lista = $$('[role="tab"]', tab.closest('[role="tablist"]'));
      const paso = e.key === 'ArrowRight' ? 1 : -1;
      const siguiente = (lista.indexOf(tab) + paso + lista.length) % lista.length;
      const indice = e.key === 'Home' ? 0 : e.key === 'End' ? lista.length - 1 : siguiente;
      lista[indice].click();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); abrirPaleta(); }
    if (e.key === 'Escape') {
      if ($('#modalPaleta')?.open) {
        e.preventDefault();
        $('#modalPaleta').close();
      }
    }
  });

  window.addEventListener('hashchange', () => {
    const h = (location.hash || '').replace(/^#/, '').toLowerCase() || 'inicio';
    navegar(h, { empujarHash: false });
  });
}

function iniciar() {
  aplicarHashInicial();
  iniciarMenuMovil();
  enlazarGiro();
  document.documentElement.dataset.vista = ui.vista;
  actualizarBotonTema();
  actualizarNavActiva();
  enlazarEventos();
  enlazarMedios();
  pintarVistaActual();
  if (ui.vista !== 'inicio') animaciones.entrada(ui.vista);
  animaciones.iniciarFlotante();

  // La cámara 3D llega cuando la página ya se ve y está libre: la imagen fija
  // tiene el mismo encuadre y la misma luz.
  const arrancar3D = () => (window.requestIdleCallback || setTimeout)(() => iniciarFondo3D().finally(actualizarBoton3D));
  if (document.readyState === 'complete') arrancar3D();
  else window.addEventListener('load', arrancar3D, { once: true });
}

iniciar();
