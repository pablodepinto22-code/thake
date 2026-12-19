/* ==========================================================================
   VISTA TRABAJOS · ARCHIVO (web/js/vista-trabajos.js)
   Permite alternar entre Galería (frames amplios) e Índice (filmografía).
   ========================================================================== */
import { filtrarTrabajos } from './motor-estudio.js';

export function renderTrabajos(raiz, ctx) {
  const { ui, datos, esc, ico, formatoDuracion } = ctx;
  const { CATEGORIAS_TRABAJOS, TRABAJOS } = datos;
  const lista = filtrarTrabajos(TRABAJOS, { categoria: ui.trabCat, busqueda: ui.trabBusca });

  raiz.innerHTML = `
    <div class="contenedor">
      <div class="pagina-cab">
        <div class="titulo-seccion">
          <span class="etiqueta">02 · Archivo · ${TRABAJOS.length} piezas</span>
          <h1>Frames que han <span class="serif-it">rodado</span></h1>
          <p>Campañas publicitarias, motion graphics 2D/3D, colaboraciones con creadores y eventos como La Velada del Año.</p>
        </div>
      </div>

      <div class="archivo-barra">
        <div class="tabs-linea" role="tablist" aria-label="Filtrar trabajos por categoría">
          ${CATEGORIAS_TRABAJOS.map(c => `
            <button type="button" class="tab-btn${c.id === ui.trabCat ? ' activo' : ''}"
              role="tab" aria-selected="${c.id === ui.trabCat}"
              data-trab-cat="${esc(c.id)}">${esc(c.nombre)}</button>
          `).join('')}
        </div>

        <div class="archivo-ctrls">
          <div class="modo-switch" role="group" aria-label="Modo de visualización">
            <button type="button" class="modo-btn${ui.trabModo === 'galeria' ? ' activo' : ''}" data-trab-modo="galeria">Galería</button>
            <button type="button" class="modo-btn${ui.trabModo === 'indice' ? ' activo' : ''}" data-trab-modo="indice">Índice</button>
          </div>

          <label class="busca-wrap">
            <span class="sr-only">Buscar trabajo</span>
            ${ico('buscar')}
            <input type="search" class="input" id="inputBuscaTrabajo"
              placeholder="Buscar cliente o formato..."
              value="${esc(ui.trabBusca)}" autocomplete="off">
          </label>
        </div>
      </div>

      <div id="gridTrabajos">
        ${pintarGrid(lista, { esc, formatoDuracion, modo: ui.trabModo })}
      </div>
    </div>
  `;
}

export function pintarGrid(lista, { esc, formatoDuracion, modo = 'galeria' }) {
  if (!lista.length) {
    return `
      <div class="vacio-caja">
        <p>No hay piezas que coincidan con ese filtro.</p>
        <button type="button" class="btn btn-borde btn-sm" style="margin-top:16px" data-limpiar-filtros>Mostrar todo el archivo</button>
      </div>
    `;
  }

  if (modo === 'indice') {
    return `
      <div class="indice-wrap">
        <div class="indice-cab" aria-hidden="true">
          <span>Nº</span><span>Proyecto</span><span>Cliente / contexto</span><span>Formato</span><span>Dur.</span><span></span>
        </div>
        ${lista.map((t, i) => `
          <button type="button" class="indice-fila"
            data-abrir-proyecto="${esc(t.id)}"
            data-preview-img="${esc(t.imagen)}"
            data-preview-txt="${esc(t.titulo)} · ${esc(t.ratio)}"
            data-foco-3d="${i}">
            <span class="indice-num">${String(i + 1).padStart(2, '0')}</span>
            <span class="indice-tit">${esc(t.titulo)}</span>
            <span class="indice-cli">${esc(t.cliente)}</span>
            <span class="indice-rat">${esc(t.ratio)}</span>
            <span class="indice-dur">${t.duracion ? esc(formatoDuracion(t.duracion)) : esc(t.anio)}</span>
            <span class="indice-flecha" aria-hidden="true">↗</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  return `
    <div class="trabajos-grid">
      ${lista.map((t, i) => `
        <button type="button" class="poster-item" data-abrir-proyecto="${esc(t.id)}" data-foco-3d="${i}">
          <div class="poster-marco poster-ratio-cine">
            <img src="${esc(t.imagen)}" alt="${esc(t.titulo)}" loading="lazy">
            <span class="poster-tag">${esc(t.ratio)}</span>
          </div>
          <div class="poster-pie">
            <div class="poster-titulo">
              <span class="mono">${String(i + 1).padStart(2, '0')}</span>
              <h3>${esc(t.titulo)}</h3>
            </div>
            <span class="poster-meta">${esc(t.cliente)} · ${t.duracion ? esc(formatoDuracion(t.duracion)) : esc(t.anio)}</span>
          </div>
        </button>
      `).join('')}
    </div>
  `;
}
