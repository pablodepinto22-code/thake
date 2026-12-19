/* ==========================================================================
   VISTA PROYECTOS · CINTA DE CÁMARA 35MM (web/js/vista-trabajos.js)
   Modo por defecto: cinta horizontal de película 35mm con perforaciones,
   códigos de borde, contador de fotogramas y arrastre físico.
   También permite alternar a Cuadrícula e Índice (filmografía).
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
          <span class="etiqueta">02 · Proyectos · ${TRABAJOS.length} piezas</span>
          <h1>Cinta de <span class="serif-it">proyectos</span></h1>
          <p>Campañas, fotografía, motion graphics y eventos. Explora las piezas en cinta, cuadrícula o índice.</p>
        </div>
      </div>

      <div class="archivo-barra">
        <div class="tabs-linea" role="tablist" aria-label="Filtrar proyectos por categoría">
          ${CATEGORIAS_TRABAJOS.map(c => `
            <button type="button" class="tab-btn${c.id === ui.trabCat ? ' activo' : ''}"
              role="tab" aria-selected="${c.id === ui.trabCat}"
              data-trab-cat="${esc(c.id)}">${esc(c.nombre)}</button>
          `).join('')}
        </div>

        <div class="archivo-ctrls">
          <div class="modo-switch" role="group" aria-label="Modo de visualización">
            <button type="button" class="modo-btn${ui.trabModo === 'cinta' ? ' activo' : ''}" data-trab-modo="cinta">Cinta 35mm</button>
            <button type="button" class="modo-btn${ui.trabModo === 'galeria' ? ' activo' : ''}" data-trab-modo="galeria">Cuadrícula</button>
            <button type="button" class="modo-btn${ui.trabModo === 'indice' ? ' activo' : ''}" data-trab-modo="indice">Índice</button>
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
        <button type="button" class="btn btn-borde btn-sm" style="margin-top:16px" data-limpiar-filtros>Mostrar todo el rollo</button>
      </div>
    `;
  }

  if (modo === 'cinta') {
    const total = String(lista.length).padStart(2, '0');
    const sprocketRow = '<span class="film-sprockets" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>';
    return `
      <div class="cinta-cab">
        <span class="mono cinta-rollo">ROLLO 01 · THAKE 35MM DOUBLE-X</span>
        <span class="mono cinta-contador" id="cintaContador">FOTOGRAMA 01 / ${total}</span>
        <div class="cinta-nav">
          <button type="button" class="btn btn-borde btn-sm" data-cinta-dir="-1" aria-label="Fotograma anterior">${ico("flecha")}</button>
          <button type="button" class="btn btn-borde btn-sm" data-cinta-dir="1" aria-label="Fotograma siguiente">${ico("flecha")}</button>
        </div>
      </div>

      <div class="cinta-gate">
        <div class="cinta-film-pista" id="cintaPistaFilm" role="region" aria-label="Cinta de proyectos 35mm">
          ${lista.map((t, i) => {
            const num = String(i + 1).padStart(2, '0');
            const metaDur = t.duracion ? formatoDuracion(t.duracion) : t.anio;
            return `
              <button type="button" class="film-celda"
                data-abrir-proyecto="${esc(t.id)}"
                data-foco-3d="${i}"
                data-film-idx="${i}">
                <div class="film-borde">
                  ${sprocketRow}
                  <div class="film-edge-txt mono">
                    <span>THAKE 5222</span>
                    <span>${num}A · ${esc(t.ratio)}</span>
                  </div>
                </div>
                <div class="film-frame">
                  <img src="${esc(t.imagen)}" alt="${esc(t.titulo)}" loading="lazy" draggable="false">
                  <span class="film-tag mono">${esc(metaDur)}</span>
                  <div class="film-info">
                    <div class="film-info-top">
                      <span class="mono">${num}</span>
                      <h3>${esc(t.titulo)}</h3>
                    </div>
                    <p>${esc(t.cliente)}</p>
                  </div>
                </div>
                <div class="film-borde">
                  <div class="film-edge-txt mono">
                    <span>▸ ${esc(t.anio)} · 24 FPS</span>
                    <span>VER FICHA ↗</span>
                  </div>
                  ${sprocketRow}
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="cinta-pie">
        <div class="cinta-prog"><i id="cintaProgFill"></i></div>
        <span class="mono meta-txt">Arrastra la cinta o usa las flechas</span>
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
