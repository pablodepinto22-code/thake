import { piezasServicio, tiraFotos } from './medios.js';
/* ==========================================================================
   VISTA SERVICIOS (web/js/vista-servicios.js)
   Presentación editorial de las 4 disciplinas con imagen panorámica 21:9,
   lista técnica de entregables, proceso de rodaje y FAQs.
   ========================================================================== */

export function renderServicios(raiz, ctx) {
  const { ui, datos, esc, ico } = ctx;
  const { SERVICIOS, PROCESO_ESTUDIO } = datos;
  const actual = SERVICIOS.find(s => s.id === ui.servTab) || SERVICIOS[0];
  ui.servTab = actual.id;

  raiz.innerHTML = `
    <div class="contenedor">
      <div class="pagina-cab">
        <div class="titulo-seccion">
          <span class="etiqueta">03 · Servicios · Madrid</span>
          <h1>De la idea al <span class="enfasis">máster</span> final</h1>
          <p>Producción, fotografía, animación 2D/3D y contenido vertical integrados bajo la misma dirección creativa.</p>
        </div>
      </div>

      <div class="tabs-linea" role="tablist" aria-label="Disciplinas de Thake Studio">
        ${SERVICIOS.map(s => `
          <button type="button" class="tab-btn${s.id === actual.id ? ' activo' : ''}"
            role="tab" aria-selected="${s.id === actual.id}"
            data-serv-tab="${esc(s.id)}">
            <span>${esc(s.numero)}</span><span>${esc(s.nombre)}</span>
          </button>
        `).join('')}
      </div>

      <div id="servContenido">
        <div class="serv-ctas serv-ctas-inicio">
          <button type="button" class="btn btn-primario" data-presupuesto-serv="${esc(actual.id)}">
            Solicita tu presupuesto ${ico('diagonal')}
          </button>
          <button type="button" class="btn-texto" data-ver-trabajos-cat="${esc(actual.id)}">
            Ver piezas de esta disciplina ${ico('flecha')}
          </button>
        </div>
        ${actual.id === 'fotografia' ? tiraFotos([4, 1, 12, 9, 0, 13]) : piezasServicio(actual.id)}
        <div class="serv-intro-grid">
          <div>
            <span class="etiqueta">Capítulo ${esc(actual.numero)} · ${esc(actual.nombre)}</span>
            <h2>${esc(actual.titulo)}</h2>
            <p>${esc(actual.descripcion)}</p>
            ${(actual.parrafos || []).map(texto => `<p>${esc(texto)}</p>`).join('')}
          </div>

          <aside class="serv-specs" aria-label="Entregables habituales">
            <h3>Entregables / especificaciones</h3>
            <ul>
              ${actual.entregables.map(e => `<li>${esc(e)}</li>`).join('')}
            </ul>
          </aside>
        </div>

        <div class="serv-lista-grid">
          ${actual.subservicios.map((sub, i) => `
            <details class="detalle-item">
              <summary>
                <span class="mono" aria-hidden="true">${esc(String(i + 1).padStart(2, '0'))}</span>
                <span class="detalle-titulo">${esc(sub.titulo)}</span>
                <span class="detalle-resumen">${esc(sub.resumen)}</span>
                ${ico('mas')}
              </summary>
              <p>${esc(sub.texto)}</p>
            </details>
          `).join('')}
        </div>

        <section class="bloque-sep" aria-labelledby="titProceso">
          <div class="bloque-cab">
            <div>
              <span class="etiqueta">Metodología</span>
              <h2 id="titProceso">${actual.tituloProceso ? esc(actual.tituloProceso) : 'Cómo trabajamos'}</h2>
            </div>
          </div>
          ${actual.introProceso ? `<p class="proceso-intro">${esc(actual.introProceso)}</p>` : ''}
          <div class="proceso-grid">
            ${actual.proceso ? actual.proceso.map((texto, i) => `
              <article class="proceso-paso">
                <strong>0${i + 1}</strong>
                <p>${esc(texto)}</p>
              </article>
            `).join('') : PROCESO_ESTUDIO.map(p => `
              <article class="proceso-paso">
                <strong>${esc(p.numero)}</strong>
                <h3>${esc(p.titulo)}</h3>
                <p>${esc(p.texto)}</p>
              </article>
            `).join('')}
          </div>
        </section>

        <section class="bloque-sep" aria-labelledby="titFaqs">
          <div class="bloque-cab">
            <div>
              <span class="etiqueta">Preguntas frecuentes</span>
              <h2 id="titFaqs">Dudas <span class="enfasis">habituales</span></h2>
            </div>
          </div>
          <div class="faq-lista">
            ${actual.faqs.map(f => `
              <details class="faq-item">
                <summary>
                  <span>${esc(f.q)}</span>
                  ${ico('mas')}
                </summary>
                <p>${esc(f.a)}</p>
              </details>
            `).join('')}
          </div>
        </section>
        <div class="serv-ctas">
          <button type="button" class="btn btn-primario" data-presupuesto-serv="${esc(actual.id)}">
            Abrir hoja de producción ${ico('flecha')}
          </button>
        </div>
      </div>
    </div>
  `;
}
