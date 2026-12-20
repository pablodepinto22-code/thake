import { imagen } from './imagenes.js';
import { pintarIndice, tiraFotos } from './medios.js';
/* ==========================================================================
   VISTA INICIO · FILM HOUSE (web/js/vista-inicio.js)
   1. Escenario Hero full-bleed sobre el plató 3D + Showreel modal.
   2. Cinta horizontal continua de créditos y sectores.
   3. Galería asimétrica de 12 columnas (4 piezas clave).
   4. Índice interactivo de filmografía con vista previa por fila.
   5. Accesos a cada disciplina.
   6. Cierre monumental de rodaje.
   ========================================================================== */

const CREDITOS_CINTA = [
  'LA VELADA DEL AÑO',
  'SPOTAHOME',
  'PEREIRA × LG',
  'CASA DEL LIBRO',
  'FLAIROSOL BATLLE',
  'MASTER HORIZON',
  'PÁDELPROSHOP',
  'ABBY × HERETICS',
  'JENN RÍOS',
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

  const resto = TRABAJOS.filter(t => !destacados.includes(t));
  const cintaGrupo = () => `
    <div class="cinta-grupo" aria-hidden="true">
      ${CREDITOS_CINTA.map(c => `<span>${esc(c)}</span><span class="cinta-sep">/</span>`).join('')}
    </div>
  `;

  // La portada ya está en el HTML inicial. Solo se montan los bloques inferiores.
  raiz.querySelector('#heroBajada').textContent = ESTUDIO.bajada;
  raiz.querySelector('.inicio-cuerpo').innerHTML = `
      <div class="cinta-creditos">
        <p class="sr-only">Clientes y proyectos seleccionados: ${esc(CREDITOS_CINTA.slice(0, -1).join(', '))}.</p>
        <div class="cinta-pista" aria-hidden="true">
          ${cintaGrupo()}
          ${cintaGrupo()}
        </div>
      </div>

      <div class="contenedor">
        <section class="bloque-sep" aria-labelledby="titSeleccion">
          <div class="bloque-cab">
            <div>
              <span class="etiqueta">Selección de trabajos</span>
              <h2 id="titSeleccion" tabindex="-1">Proyectos <span class="enfasis">destacados</span></h2>
            </div>
            <button type="button" class="btn-texto" data-ir="trabajos">Ver todos (${TRABAJOS.length}) →</button>
          </div>

          <div class="galeria-asimetrica">
            ${destacados.map((t, i) => {
              const slot = POSTER_SLOTS[i] || POSTER_SLOTS[0];
              return `
                <button type="button" class="poster-item ${slot.span} ${slot.offset}" data-abrir-proyecto="${esc(t.id)}" data-foco-3d="${i}">
                  <div class="poster-marco ${slot.ratio}">
                    ${imagen(t.imagen, t.imagenAlt, '(max-width: 980px) 90vw, 55vw')}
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
              <span class="etiqueta">Filmografía</span>
              <h2 id="titIndice">Índice de <span class="enfasis">piezas</span></h2>
            </div>
            <button type="button" class="btn-texto" data-ir="trabajos">Ver cinta de 35 mm →</button>
          </div>

          ${pintarIndice(resto, destacados.length)}
        </section>

        <section class="bloque-sep" aria-labelledby="titThake">
          <div class="bloque-cab">
            <h2 id="titThake">Somos <span class="enfasis">Thake Studio</span></h2>
            <button type="button" class="btn-texto" data-ir="estudio">Conócenos ${ico('diagonal')}</button>
          </div>
          <div class="presentacion-estudio">
            ${datos.PRESENTACION.map(texto => `<p>${esc(texto)}</p>`).join('')}
          </div>
          ${tiraFotos([20, 9, 12, 16, 10, 8])}
        </section>

        <section class="bloque-sep" aria-labelledby="titCaps">
          <div class="bloque-cab">
            <div>
              <span class="etiqueta">Qué hacemos</span>
              <h2 id="titCaps">Cuatro <span class="enfasis">disciplinas</span></h2>
            </div>
            <button type="button" class="btn-texto" data-ir="servicios">Ver servicios →</button>
          </div>

          <div class="cap-lista">
            ${SERVICIOS.map(s => `
              <a class="cap-fila" href="#${esc(s.id)}" data-ir-servicio="${esc(s.id)}">
                <span class="cap-titulo">${esc(s.nombre)}</span>
                ${ico('diagonal')}
              </a>
            `).join('')}
          </div>
        </section>

        <section class="cierre-rodaje" aria-label="Contacto directo">
          <span class="etiqueta">Madrid · 40.4168° N</span>
          <h2 class="cierre-titulo">Hablemos de tu <span class="enfasis">próximo</span> rodaje</h2>
          <div class="cierre-fila">
            <div class="cierre-enlaces">
              <a class="cierre-link" href="mailto:${esc(ESTUDIO.email)}">${esc(ESTUDIO.email)}</a>
              <a class="cierre-link" href="tel:+${esc(ESTUDIO.telefonoRaw)}">${esc(ESTUDIO.telefono)}</a>
            </div>
            <button type="button" class="btn btn-primario" data-ir="contacto">Cuéntanos tu idea →</button>
          </div>
        </section>
      </div>
  `;
}
