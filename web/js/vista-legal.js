/* ==========================================================================
   VISTA LEGAL (web/js/vista-legal.js)
   Aviso legal, Política de privacidad, Cookies y Accesibilidad.
   ========================================================================== */

export function renderLegal(raiz, ctx) {
  const { ui, datos, esc } = ctx;
  const { LEGAL_SECCIONES } = datos;
  const actual = LEGAL_SECCIONES.find(s => s.id === ui.legalTab) || LEGAL_SECCIONES[0];
  ui.legalTab = actual.id;

  raiz.innerHTML = `
    <div class="contenedor">
      <div class="pagina-cab">
        <div class="titulo-seccion">
          <span class="etiqueta">Información legal</span>
          <h1>Transparencia y <span class="serif-it">accesibilidad</span></h1>
          <p>Condiciones de uso, privacidad, almacenamiento técnico y compromiso de accesibilidad de Thake Studio.</p>
        </div>
      </div>

      <div class="tabs-linea" role="tablist" aria-label="Documentos legales">
        ${LEGAL_SECCIONES.map(s => `
          <button type="button" class="tab-btn${s.id === actual.id ? ' activo' : ''}"
            role="tab" aria-selected="${s.id === actual.id}"
            data-legal-tab="${esc(s.id)}">${esc(s.nombre)}</button>
        `).join('')}
      </div>

      <article class="legal-doc" id="legalContenido">
        ${actual.html}
      </article>
    </div>
  `;
}
