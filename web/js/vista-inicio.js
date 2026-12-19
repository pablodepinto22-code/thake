/* ==========================================================================
   VISTA INICIO · FILM HOUSE (web/js/vista-inicio.js)
   1. Escenario Hero full-bleed sobre el plató 3D + Showreel modal.
   2. Cinta horizontal continua de créditos y sectores.
   3. Galería asimétrica de 12 columnas (4 piezas clave).
   4. Índice interactivo de filmografía (10 piezas) con preview flotante.
   5. Capítulos editoriales de disciplinas (01–04).
   6. Cierre monumental de rodaje.
   ========================================================================== */

const CREDITOS_CINTA = [
  'LA VELADA DEL AÑO',
  'SPOTAHOME',
  'PEREIRA × LG',
  'CASA DEL LIBRO',
  'FLAIROSOL BATLLE',
  'MASTER HORIZON',
  'PÁDEL & RESTAURACIÓN',
  'MADRID · 24 FPS'
];

const POSTER_SLOTS = [
  { span: 'poster-span-8', ratio: 'poster-ratio-scope', offset: '' },
  { span: 'poster-span-4', ratio: 'poster-ratio-tall', offset: 'poster-offset' },
  { span: 'poster-span-5', ratio: 'poster-ratio-tall', offset: '' },
  { span: 'poster-span-7', ratio: 'poster-ratio-cine', offset: 'poster-offset' }
];

export function renderInicio(raiz, ctx) {
  const { datos, esc, ico, formatoDuracion } = ctx;
  const { ESTUDIO, SERVICIOS, TRABAJOS } = datos;
  const destacados = TRABAJOS.filter(t => t.destacado).slice(0, 4);

  const cintaGrupo = () => `
    <div class="cinta-grupo" aria-hidden="true">
      ${CREDITOS_CINTA.map(c => `<span>${esc(c)}</span><span class="cinta-sep">/</span>`).join('')}
    </div>
  `;

  raiz.innerHTML = `
    <section class="hero-scroll-escena" id="heroScrollEscena" aria-label="Portada 3D interactiva">
      <div class="hero-sticky">
        <div class="contenedor hero-sticky-inner">
          <div class="hero-slate">
            <span class="slate-rec"><i class="slate-dot" aria-hidden="true"></i><span>Plató Madrid · Cam-A · Dos hermanos</span></span>
            <span>Producción · Fotografía · Motion · Redes</span>
            <span class="mono" id="heroTimecode">TC 00:00:00:00 · 24FPS</span>
          </div>

          <div class="hero-aire" aria-hidden="true">
            <figure class="visor-respaldo-cine">
              <img src="./img/camara-plato.jpg" alt="" width="1408" height="768" fetchpriority="high">
            </figure>
          </div>

          <div class="hero-fases">
            <div class="hero-fase-1" id="heroFase1">
              <div class="hero-scroll-guia">
                <span class="hero-scroll-flecha" aria-hidden="true">↓</span>
                <span>Desliza para entrar en cámara</span>
              </div>
              <div class="hero-prog-wrap" aria-hidden="true">
                <div class="hero-prog-barra"><i id="heroProgBar"></i></div>
                <span class="mono" id="heroProgTxt">00%</span>
              </div>
              <div class="hero-acciones">
                <button type="button" class="btn btn-acento btn-sm" data-abrir-reel>
                  ${ico('play')}<span>Showreel</span>
                </button>
                <button type="button" class="btn btn-borde btn-sm" data-ir="trabajos">
                  <span>Proyectos</span>
                </button>
              </div>
            </div>

            <div class="hero-fase-2" id="heroFase2">
              <h1 class="hero-titulo">
                Historias<br>
                que <span class="serif-it">se sienten</span><br>
                en pantalla
              </h1>

              <div class="hero-lado">
                <p>${esc(ESTUDIO.bajada)}</p>
                <div class="hero-acciones">
                  <button type="button" class="btn btn-acento" data-abrir-reel>
                    ${ico('play')}<span>Play Showreel</span>
                  </button>
                  <button type="button" class="btn btn-borde" data-ir="trabajos">
                    <span>Ver cinta de proyectos</span>
                  </button>
                </div>
                <a class="hero-mail" href="mailto:${esc(ESTUDIO.email)}">${esc(ESTUDIO.email)} ↗</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="inicio-cuerpo">
      <div class="cinta-creditos" aria-label="Clientes y proyectos seleccionados">
        <div class="cinta-pista">
          ${cintaGrupo()}
          ${cintaGrupo()}
        </div>
      </div>

      <div class="contenedor">
        <section class="bloque-sep" aria-labelledby="titSeleccion">
          <div class="bloque-cab">
            <div>
              <span class="etiqueta">01 · Selección curada</span>
              <h2 id="titSeleccion">Frames <span class="serif-it">destacados</span></h2>
            </div>
            <button type="button" class="btn-texto" data-ir="trabajos">Abrir cinta de proyectos (${TRABAJOS.length}) →</button>
          </div>

          <div class="galeria-asimetrica">
            ${destacados.map((t, i) => {
              const slot = POSTER_SLOTS[i] || POSTER_SLOTS[0];
              return `
                <button type="button" class="poster-item ${slot.span} ${slot.offset}" data-abrir-proyecto="${esc(t.id)}" data-foco-3d="${i}">
                  <div class="poster-marco ${slot.ratio}">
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
              `;
            }).join('')}
          </div>
        </section>

        <section class="bloque-sep" aria-labelledby="titIndice">
          <div class="bloque-cab">
            <div>
              <span class="etiqueta">02 · Filmografía</span>
              <h2 id="titIndice">Índice de <span class="serif-it">piezas</span></h2>
            </div>
            <button type="button" class="btn-texto" data-ir="trabajos">Ver en cinta 35mm →</button>
          </div>

          <div class="indice-wrap">
            <div class="indice-cab" aria-hidden="true">
              <span>Nº</span><span>Proyecto</span><span>Cliente / contexto</span><span>Formato</span><span>Dur.</span><span></span>
            </div>
            ${TRABAJOS.map((t, i) => `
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
        </section>

        <section class="bloque-sep" aria-labelledby="titCaps">
          <div class="bloque-cab">
            <div>
              <span class="etiqueta">03 · Qué hacemos</span>
              <h2 id="titCaps">Cuatro <span class="serif-it">disciplinas</span></h2>
            </div>
            <button type="button" class="btn-texto" data-ir="servicios">Detalle y FAQs →</button>
          </div>

          <div class="cap-lista">
            ${SERVICIOS.map((s, i) => `
              <button type="button" class="cap-fila" data-ir-servicio="${esc(s.id)}" data-foco-3d="${i}">
                <span class="cap-num">${esc(s.numero)}</span>
                <span class="cap-titulo">${esc(s.nombre)}</span>
                <span class="cap-desc">${esc(s.corto)}</span>
                <div class="cap-thumb">
                  <img src="${esc(s.imagen)}" alt="${esc(s.imagenAlt)}" loading="lazy">
                </div>
              </button>
            `).join('')}
          </div>
        </section>

        <section class="cierre-rodaje" aria-label="Contacto directo">
          <span class="etiqueta">04 · Madrid · 40.4168° N</span>
          <h2 class="cierre-titulo">Hablemos de tu <span class="serif-it">próximo</span> rodaje</h2>
          <div class="cierre-fila">
            <div class="cierre-enlaces">
              <a class="cierre-link" href="mailto:${esc(ESTUDIO.email)}">${esc(ESTUDIO.email)}</a>
              <a class="cierre-link" href="tel:+${esc(ESTUDIO.telefonoRaw)}">${esc(ESTUDIO.telefono)}</a>
            </div>
            <button type="button" class="btn btn-primario" data-ir="contacto">Abrir hoja de producción →</button>
          </div>
        </section>
      </div>
    </div>
  `;
}
