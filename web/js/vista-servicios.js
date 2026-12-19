/* ==========================================================================
   VISTA SERVICIOS (web/js/vista-servicios.js)
   Pestañas por disciplina: Producción audiovisual, Fotografía, Motion
   Graphics (2D/3D) y Piezas para redes.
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
          <span class="etiqueta">Servicios · Madrid</span>
          <h1>De la idea al máster final</h1>
          <p>Trabajamos con marcas, universidades y creadores combinando producción, foto, animación y formatos nativos de redes sociales.</p>
        </div>
      </div>

      <div class="seg-barra" role="tablist" aria-label="Disciplinas de Thake Studio">
        ${SERVICIOS.map(s => `
          <button type="button" class="seg-btn${s.id === actual.id ? ' activo' : ''}"
            role="tab" aria-selected="${s.id === actual.id}"
            data-serv-tab="${esc(s.id)}">
            ${ico(s.icono)}<span>${esc(s.nombre)}</span>
          </button>
        `).join('')}
      </div>

      <div id="servContenido">
        <div class="serv-hero">
          <div class="serv-info">
            <span class="etiqueta">${esc(actual.numero)} · ${esc(actual.nombre)}</span>
            <h2>${esc(actual.titulo)}</h2>
            <p>${esc(actual.descripcion)}</p>
            <div class="chips" aria-label="Entregables habituales">
              ${actual.entregables.map(e => `<span class="chip">${esc(e)}</span>`).join('')}
            </div>
            <div class="serv-ctas">
              <button type="button" class="btn btn-primario" data-presupuesto-serv="${esc(actual.id)}">
                <span>Pedir presupuesto</span>${ico('flecha')}
              </button>
              <button type="button" class="btn btn-borde" data-ver-trabajos-cat="${esc(actual.id)}">
                <span>Ver trabajos relacionados</span>
              </button>
            </div>
          </div>
          <div class="serv-foto">
            <img src="${esc(actual.imagen)}" alt="${esc(actual.imagenAlt)}" loading="lazy">
          </div>
        </div>

        <div class="serv-lista-grid">
          ${actual.subservicios.map((sub, i) => `
            <article class="detalle-item">
              <span class="mono">${String(i + 1).padStart(2, '0')}</span>
              <h3>${esc(sub.titulo)}</h3>
              <p>${esc(sub.texto)}</p>
            </article>
          `).join('')}
        </div>

        <section class="bloque-sep" aria-labelledby="titProceso">
          <div class="bloque-cab">
            <div>
              <span class="etiqueta">Metodología</span>
              <h2 id="titProceso">Un proceso claro para no perderte</h2>
            </div>
          </div>
          <div class="proceso-grid">
            ${PROCESO_ESTUDIO.map(p => `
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
              <h2 id="titFaqs">Dudas habituales en ${esc(actual.nombre.toLowerCase())}</h2>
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
      </div>
    </div>
  `;
}
