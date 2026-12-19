/* ==========================================================================
   VISTA INICIO (web/js/vista-inicio.js)
   Portada editorial con hueco de encuadre 3D, cifras clave, las 4
   disciplinas del estudio, selección de trabajos y cierre de contacto.
   ========================================================================== */

export function renderInicio(raiz, ctx) {
  const { datos, esc, ico, formatoDuracion } = ctx;
  const { ESTUDIO, SERVICIOS, TRABAJOS } = datos;
  const destacados = TRABAJOS.filter(t => t.destacado).slice(0, 3);

  raiz.innerHTML = `
    <div class="contenedor">
      <div class="hero-plato">
        <div class="hero-texto">
          <div class="hero-kicker">
            <span class="hero-kicker-barra" aria-hidden="true"></span>
            <span>${esc(ESTUDIO.subtitulo)}</span>
          </div>
          <h1>${esc(ESTUDIO.claim)}</h1>
          <p class="hero-bajada">${esc(ESTUDIO.bajada)}</p>
          <div class="hero-ctas">
            <button type="button" class="btn btn-primario" data-ir="contacto">
              ${ico('flecha')}<span>Cuéntanos tu proyecto</span>
            </button>
            <button type="button" class="btn btn-borde" data-ir="trabajos">
              ${ico('play')}<span>Ver trabajos</span>
            </button>
          </div>
          <div class="hero-meta">
            <span><strong>Base:</strong> Madrid</span>
            <span><strong>Formatos:</strong> 16:9 · 9:16 · 1:1</span>
            <span><strong>Equipo:</strong> Dirección directa</span>
          </div>
        </div>

        <div id="visorEstudio" aria-hidden="true">
          <figure class="visor-respaldo">
            <img src="./img/produccion-set.jpg" alt="Rodaje de Thake Studio en plató" width="1280" height="720" fetchpriority="high">
          </figure>
        </div>
      </div>

      <div class="cifras-franja" aria-label="Datos del estudio">
        ${ESTUDIO.cifras.map(c => `
          <div class="cifra-item">
            <strong>${esc(c.valor)}</strong>
            <span>${esc(c.etiqueta)}</span>
          </div>
        `).join('')}
      </div>

      <section class="bloque-sep" aria-labelledby="titDisciplinas">
        <div class="bloque-cab">
          <div>
            <span class="etiqueta">Qué hacemos</span>
            <h2 id="titDisciplinas">Cuatro disciplinas bajo una misma mirada</h2>
          </div>
          <button type="button" class="btn-texto ic-txt" data-ir="servicios">
            <span>Explorar servicios</span>${ico('flecha')}
          </button>
        </div>
        <div class="disciplinas-grid">
          ${SERVICIOS.map(s => `
            <button type="button" class="disc-card tarjeta-3d" data-ir-servicio="${esc(s.id)}">
              <div class="disc-media">
                <img src="${esc(s.imagen)}" alt="${esc(s.imagenAlt)}" loading="lazy">
              </div>
              <div class="disc-cuerpo">
                <div>
                  <span class="disc-num">${esc(s.numero)} · ${esc(s.id.toUpperCase())}</span>
                  <h3>${esc(s.nombre)}</h3>
                  <p>${esc(s.corto)}</p>
                </div>
                <div class="disc-pie">
                  <span>Ver detalle y FAQs</span>
                  ${ico('flecha')}
                </div>
              </div>
            </button>
          `).join('')}
        </div>
      </section>

      <section class="bloque-sep" aria-labelledby="titDestacados">
        <div class="bloque-cab">
          <div>
            <span class="etiqueta">Selección</span>
            <h2 id="titDestacados">Proyectos que nos definen</h2>
          </div>
          <button type="button" class="btn-texto ic-txt" data-ir="trabajos">
            <span>Ver los ${TRABAJOS.length} trabajos</span>${ico('flecha')}
          </button>
        </div>
        <div class="destacados-grid">
          ${destacados.map(t => `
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
      </section>

      <section class="bloque-sep" aria-label="Llamada a la acción">
        <div class="banda-cta">
          <div>
            <span class="etiqueta">¿Hablamos?</span>
            <h2>Menos ego, más historias que funcionan.</h2>
            <p>Prepara en un minuto un briefing rápido con las disciplinas y formatos que necesitas, o escríbenos directamente por correo o WhatsApp.</p>
          </div>
          <div class="banda-cta-acc">
            <button type="button" class="btn btn-primario" data-ir="contacto">Solicitar presupuesto</button>
            <a class="btn btn-borde" href="mailto:${esc(ESTUDIO.email)}">${ico('correo')}<span>${esc(ESTUDIO.email)}</span></a>
          </div>
        </div>
      </section>
    </div>
  `;
}
