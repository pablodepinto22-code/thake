import { pintarIndice, pintarPieza, tiraFotos } from './medios.js';
/* ==========================================================================
   VISTA INICIO (web/js/vista-inicio.js)
   La portada está en index.html. Aquí: proyectos destacados en su formato real,
   índice de piezas, presentación con fotos de rodaje, disciplinas y cierre.
   ========================================================================== */

const CLIENTES = [
  'La Velada del Año', 'Spotahome', 'Pereira × LG', 'Casa del Libro', 'Flairosol Batlle',
  'Master Horizon', 'PádelProShop', 'ABBY × Heretics', 'Jenn Ríos'
];

export function renderInicio(raiz, ctx) {
  const { datos, esc, ico } = ctx;
  const { ESTUDIO, SERVICIOS, TRABAJOS } = datos;
  const destacados = TRABAJOS.filter(t => t.destacado).slice(0, 4);

  const resto = TRABAJOS.filter(t => !destacados.includes(t));
  // La portada ya está en el HTML inicial. Solo se montan los bloques inferiores.
  raiz.querySelector('#heroBajada').textContent = ESTUDIO.bajada;
  raiz.querySelector('.inicio-cuerpo').innerHTML = `
      <div class="contenedor">
        <section class="bloque-sep" aria-labelledby="titSeleccion">
          <div class="bloque-cab">
            <h2 id="titSeleccion" tabindex="-1">Proyectos destacados</h2>
            <button type="button" class="btn-texto" data-ir="trabajos">Ver los ${TRABAJOS.length} proyectos ${ico('flecha')}</button>
          </div>

          <div class="galeria-formatos galeria-destacados">
            ${destacados.map((t, i) => pintarPieza(t, i, i ? '(max-width: 800px) 60vw, 55vw' : '94vw')).join('')}
          </div>
        </section>

        <section class="bloque-sep" aria-labelledby="titIndice">
          <div class="bloque-cab">
            <h2 id="titIndice">Índice de piezas</h2>
            <button type="button" class="btn-texto" data-ir="trabajos">Ver en cinta ${ico('flecha')}</button>
          </div>

          ${pintarIndice(resto, destacados.length)}
        </section>

        <section class="bloque-sep" aria-labelledby="titThake">
          <div class="bloque-cab">
            <h2 id="titThake">Somos Thake Studio</h2>
            <button type="button" class="btn-texto" data-ir="estudio">Conócenos ${ico('flecha')}</button>
          </div>
          <div class="presentacion-estudio">
            ${datos.PRESENTACION.map(texto => `<p>${esc(texto)}</p>`).join('')}
          </div>
          ${tiraFotos([20, 9, 12, 16, 10, 8])}
          <p class="clientes"><strong>Clientes y proyectos seleccionados</strong> ${esc(CLIENTES.join(', '))}.</p>
        </section>

        <section class="bloque-sep" aria-labelledby="titCaps">
          <div class="bloque-cab">
            <h2 id="titCaps">Cuatro disciplinas</h2>
            <button type="button" class="btn-texto" data-ir="servicios">Ver servicios ${ico('flecha')}</button>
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
          <h2 class="cierre-titulo">Hablemos de tu próximo rodaje</h2>
          <div class="cierre-fila">
            <div class="cierre-enlaces">
              <a class="cierre-link" href="mailto:${esc(ESTUDIO.email)}">${esc(ESTUDIO.email)}</a>
              <a class="cierre-link" href="tel:+${esc(ESTUDIO.telefonoRaw)}">${esc(ESTUDIO.telefono)}</a>
            </div>
            <button type="button" class="btn btn-primario" data-ir="contacto">Cuéntanos tu idea ${ico('flecha')}</button>
          </div>
        </section>
      </div>
  `;
}
