import { pintarIndice, pintarPieza, proporcion } from './medios.js';
import { imagen } from './imagenes.js';
/* ==========================================================================
   VISTA PROYECTOS (web/js/vista-trabajos.js)
   Cinta horizontal con cada pieza en su formato real, contador y arrastre.
   También permite alternar a Cuadrícula e Índice.
   ========================================================================== */
import { ico } from './iconos.js';
import { filtrarTrabajos } from './motor-estudio.js';

export function renderTrabajos(raiz, ctx) {
  const { ui, datos, esc, formatoDuracion } = ctx;
  const { CATEGORIAS_TRABAJOS, TRABAJOS } = datos;
  const lista = filtrarTrabajos(TRABAJOS, { categoria: ui.trabCat, busqueda: ui.trabBusca });

  raiz.innerHTML = `
    <div class="contenedor">
      <div class="pagina-cab">
        <div class="titulo-seccion">
          <h1>Cinta de <span class="enfasis">proyectos</span></h1>
          <p>Campañas, fotografía, motion graphics y eventos. Explora las piezas en cinta, cuadrícula o índice.</p>
        </div>
      </div>

      <div class="archivo-barra">
        <div class="tabs-linea" role="group" aria-label="Filtrar proyectos por categoría">
          ${CATEGORIAS_TRABAJOS.map(c => `
            <button type="button" class="tab-btn${c.id === ui.trabCat ? ' activo' : ''}"
              aria-pressed="${c.id === ui.trabCat}" aria-controls="gridTrabajos"
              data-trab-cat="${esc(c.id)}">${esc(c.nombre)}</button>
          `).join('')}
        </div>

        <div class="archivo-ctrls">
          <div class="modo-switch" role="group" aria-label="Modo de visualización">
            ${[['cinta', 'Cinta'], ['galeria', 'Cuadrícula'], ['indice', 'Índice']].map(([id, nombre]) => `
              <button type="button" class="modo-btn${ui.trabModo === id ? ' activo' : ''}" aria-pressed="${ui.trabModo === id}"
                aria-controls="gridTrabajos" data-trab-modo="${id}">${nombre}</button>`).join('')}
          </div>

          <label class="busca-wrap">
            <span class="sr-only">Buscar proyecto</span>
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

export function pintarGrid(lista, { esc, formatoDuracion, modo = 'cinta' }) {
  if (!lista.length) {
    return `
      <div class="vacio-caja">
        <p>No hay piezas que coincidan con ese filtro.</p>
        <button type="button" class="btn btn-borde btn-sm" data-limpiar-filtros>Mostrar todos los proyectos</button>
      </div>
    `;
  }

  if (modo === 'cinta') {
    const total = String(lista.length).padStart(2, '0');
    return `
      <div class="cinta-film-pista" id="cintaPistaFilm" role="region" aria-label="Cinta de proyectos">
        ${lista.map((t, i) => `
          <button type="button" class="film-celda" style="--r:${proporcion(t)}"
            data-abrir-proyecto="${esc(t.id)}" data-foco-3d="${i}" data-film-idx="${i}">
            <div class="film-frame">${imagen(t.imagen, t.imagenAlt, '(max-width: 700px) 86vw, 60vw')}</div>
            <div class="film-info">
              <h3><span class="mono">${String(i + 1).padStart(2, '0')}</span> ${esc(t.titulo)}</h3>
              <p>${esc(t.cliente)}, ${t.duracion ? esc(formatoDuracion(t.duracion)) : esc(t.anio)}</p>
            </div>
          </button>
        `).join('')}
      </div>

      <div class="cinta-pie">
        <span class="mono cinta-contador" id="cintaContador">01 / ${total}</span>
        <div class="cinta-prog"><i id="cintaProgFill"></i></div>
        <div class="cinta-nav">
          <button type="button" class="btn btn-borde btn-sm" data-cinta-dir="-1" aria-label="Fotograma anterior">${ico('flecha')}</button>
          <button type="button" class="btn btn-borde btn-sm" data-cinta-dir="1" aria-label="Fotograma siguiente">${ico('flecha')}</button>
        </div>
      </div>
    `;
  }

  if (modo === 'indice') return pintarIndice(lista);

  return `
    <div class="galeria-formatos trabajos-grid">
      ${lista.map((t, i) => pintarPieza(t, i, '(max-width: 700px) 90vw, 42vw')).join('')}
    </div>
  `;
}
