/* ==========================================================================
   CONTROLADOR SPA · THAKE STUDIO (web/js/app.js)
   Replica la arquitectura de Superliga Alegría:
   - Navegación con hash, alias y fundidos suaves sin recargar.
   - Tema oscuro/claro persistido.
   - Motor 3D opcional e intercambiable (fondo-3d.js).
   - Paleta de búsqueda rápida (⌘K / Ctrl+K), dock móvil y modal de obra.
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
import { iniciarFondo3D, alternarFondo3D, fondo3DApagadoManual } from './fondo-3d.js';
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

/* ==================== NAVEGACIÓN SPA ==================== */

const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let tFundido = 0;

function aplicarHashInicial() {
  const h = (location.hash || '').replace(/^#/, '').toLowerCase();
  if (!h) return;
  if (ALIAS_HASH[h]) {
    Object.assign(ui, ALIAS_HASH[h]);
  } else if (VISTAS.includes(h)) {
    ui.vista = h;
  }
}

function pintarVistaActual() {
  const sec = $(`section.vista[data-vista="${ui.vista}"]`);
  if (!sec) return;
  RENDERERS[ui.vista]?.(sec, ctx);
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

function navegar(destino, { empujarHash = true, extra = null } = {}) {
  cerrarMenuDock();
  let vista = destino;
  if (ALIAS_HASH[destino]) {
    vista = ALIAS_HASH[destino].vista;
    Object.assign(ui, ALIAS_HASH[destino]);
  }
  if (extra) Object.assign(ui, extra);
  if (!VISTAS.includes(vista)) vista = 'inicio';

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
  if (!main || sinMovimiento() || mismaVista) {
    ejecutar();
    return;
  }
  main.classList.add('fundiendo');
  tFundido = setTimeout(() => {
    ejecutar();
    requestAnimationFrame(() => main.classList.remove('fundiendo'));
  }, 115);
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
  if (meta) meta.content = claro ? '#f4f1ea' : '#0b0b0c';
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
    <div class="chips" aria-label="Entregables">
      ${t.entregables.map(e => `<span class="chip">${esc(e)}</span>`).join('')}
    </div>
    <div class="modal-obra-pie">
      <button type="button" class="btn btn-primario" data-proyecto-presupuesto="${esc(t.id)}">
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
    { tipo: 'Vista', titulo: 'Inicio', sub: 'Portada y visor 3D', acc: () => navegar('inicio') },
    { tipo: 'Vista', titulo: 'Servicios', sub: 'Qué hacemos y FAQs', acc: () => navegar('servicios') },
    { tipo: 'Vista', titulo: 'Trabajos', sub: 'Portfolio filtrable', acc: () => navegar('trabajos') },
    { tipo: 'Vista', titulo: 'Estudio', sub: 'Dos hermanos en Madrid', acc: () => navegar('estudio') },
    { tipo: 'Vista', titulo: 'Contacto', sub: 'Briefing y presupuesto', acc: () => navegar('contacto') },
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

/* ==================== ACTUALIZACIÓN PARCIAL DE BRIEF ==================== */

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

    const btnIr = t.closest('[data-ir]');
    if (btnIr) {
      e.preventDefault();
      navegar(btnIr.dataset.ir);
      return;
    }

    const btnServ = t.closest('[data-ir-servicio]');
    if (btnServ) {
      e.preventDefault();
      navegar('servicios', { extra: { servTab: btnServ.dataset.irServicio } });
      return;
    }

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

    if (t.closest('[data-limpiar-filtros]')) {
      ui.trabCat = 'todas';
      ui.trabBusca = '';
      pintarVistaActual();
      return;
    }

    const btnAbrirObra = t.closest('[data-abrir-proyecto]');
    if (btnAbrirObra) {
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
    if (btnIrLegal) {
      navegar('legal', { extra: { legalTab: btnIrLegal.dataset.irLegal } });
      return;
    }

    const btnCopiar = t.closest('[data-copiar]');
    if (btnCopiar) {
      copiarTexto(btnCopiar.dataset.copiar, btnCopiar.dataset.copiarMsg || 'Copiado.');
      return;
    }

    const btnCerrarModal = t.closest('[data-cerrar-modal]');
    if (btnCerrarModal) {
      document.getElementById(btnCerrarModal.dataset.cerrarModal)?.close();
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
      if (ta) {
        ta.value = ori.resumenTexto;
        ta.focus();
      }
      mostrarToast('Briefing volcado al formulario.');
      return;
    }

    if (t.closest('#btnTema')) {
      alternarTema();
      return;
    }

    if (t.closest('[data-toggle-3d]')) {
      const activo = await alternarFondo3D();
      actualizarBoton3D();
      mostrarToast(activo ? 'Escena 3D activada.' : 'Escena 3D desactivada.');
      return;
    }

    if (t.closest('[data-abrir-paleta]')) {
      abrirPaleta();
      return;
    }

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

    if (t.closest('#cerrarDock')) {
      cerrarMenuDock();
      return;
    }

    // Cerrar diálogo al pulsar en el fondo
    if (t.tagName === 'DIALOG') {
      t.close();
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'inputBuscaTrabajo') {
      ui.trabBusca = e.target.value;
      const grid = $('#gridTrabajos');
      if (grid) {
        const lista = filtrarTrabajos(datos.TRABAJOS, { categoria: ui.trabCat, busqueda: ui.trabBusca });
        grid.innerHTML = pintarGrid(lista, { esc, formatoDuracion });
        animaciones.enlazarTarjetas3D(grid);
      }
      return;
    }
    if (e.target.id === 'paletaInput') {
      pintarPaleta(e.target.value);
      return;
    }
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
        ui.contactoOk = `Listo, ${ui.contacto.nombre.trim()}. Tu mensaje está preparado: elige si prefieres enviarlo por correo o WhatsApp.`;
        mostrarToast('Mensaje preparado.');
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
        ui.newsOk = `Gracias, ${nombre.trim()}. Para confirmar el alta real en este entorno estático, escríbenos a ${datos.ESTUDIO.email}.`;
        mostrarToast('Solicitud registrada.');
      }
      pintarVistaActual();
    }
  });

  window.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      abrirPaleta();
    }
    if (e.key === 'Escape') cerrarMenuDock();
  });

  window.addEventListener('hashchange', () => {
    const h = (location.hash || '').replace(/^#/, '').toLowerCase() || 'inicio';
    navegar(h, { empujarHash: false });
  });
}

/* ==================== ARRANQUE ==================== */

function iniciar() {
  aplicarHashInicial();
  document.documentElement.dataset.vista = ui.vista;
  actualizarBotonTema();
  actualizarNavActiva();
  enlazarEventos();
  pintarVistaActual();

  // El motor 3D arranca después del primer pintado para no bloquear la carga inicial.
  requestAnimationFrame(() => {
    iniciarFondo3D().finally(actualizarBoton3D);
  });
}

iniciar();
