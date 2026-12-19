/* ==========================================================================
   VISTA TRABAJOS (web/js/vista-trabajos.js)
   Archivo filtrable por categoría y búsqueda en tiempo real. Al pulsar un
   trabajo se abre su ficha detallada en #modalProyecto.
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
          <span class="etiqueta">Archivo · Portfolio</span>
          <h1>Piezas que han rodado y funcionado</h1>
          <p>Desde campañas publicitarias y motion graphics hasta colaboraciones virales y eventos digitales como La Velada del Año.</p>
        </div>
      </div>

      <div class="filtros-fila">
        <div class="seg-barra" role="tablist" aria-label="Filtrar trabajos por categoría">
          ${CATEGORIAS_TRABAJOS.map(c => `
            <button type="button" class="seg-btn${c.id === ui.trabCat ? ' activo' : ''}"
              role="tab" aria-selected="${c.id === ui.trabCat}"
              data-trab-cat="${esc(c.id)}">${esc(c.nombre)}</button>
          `).join('')}
        </div>

        <label class="busca-wrap">
          <span class="sr-only">Buscar trabajo</span>
          ${ico('buscar')}
          <input type="search" class="input" id="inputBuscaTrabajo"
            placeholder="Buscar cliente, formato o proyecto..."
            value="${esc(ui.trabBusca)}" autocomplete="off">
        </label>
      </div>

      <div id="gridTrabajos">
        ${pintarGrid(lista, { esc, formatoDuracion })}
      </div>
    </div>
  `;
}

export function pintarGrid(lista, { esc, formatoDuracion }) {
  if (!lista.length) {
    return `
      <div class="vacio-caja">
        <p>No hay proyectos que coincidan con ese filtro.</p>
        <button type="button" class="btn btn-borde btn-sm" style="margin-top:14px" data-limpiar-filtros>Mostrar todos</button>
      </div>
    `;
  }
  return `
    <div class="trabajos-grid">
      ${lista.map(t => `
        <button type="button" class="obra-card tarjeta-3d" data-abrir-proyecto="${esc(t.id)}">
          <div class="obra-foto">
            <img src="${esc(t.imagen)}" alt="${esc(t.titulo)}" loading="lazy">
            <span class="obra-ratio">${esc(t.ratio)}</span>
          </div>
          <div class="obra-cuerpo">
            <div class="obra-meta">
              <span>${esc(t.cliente)}</span>
              <span>${t.duracion ? esc(formatoDuracion(t.duracion)) : esc(t.anio)}</span>
            </div>
            <h3>${esc(t.titulo)}</h3>
            <p>${esc(t.resumen)}</p>
          </div>
        </button>
      `).join('')}
    </div>
  `;
}
