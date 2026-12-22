/* ==========================================================================
   VISTA LEGAL (web/js/vista-legal.js)
   Aviso legal, Política de privacidad, Cookies y Accesibilidad.
   ========================================================================== */

export function renderLegal(raiz, ctx) {
  const { ui, datos, esc, ico } = ctx;
  const { LEGAL_SECCIONES } = datos;
  const actual = LEGAL_SECCIONES.find(s => s.id === ui.legalTab) || LEGAL_SECCIONES[0];
  ui.legalTab = actual.id;
  const enlace = `${datos.ESTUDIO.dominio}/${actual.ruta}/`;
  const fuente = texto => `<a class="link-inline" href="${esc(enlace)}" target="_blank" rel="noopener noreferrer">${esc(texto)} ${ico('diagonal')}</a>`;

  raiz.innerHTML = `
    <div class="contenedor">
      <div class="pagina-cab">
        <div class="titulo-seccion">
          <span class="etiqueta">Información legal</span>
          <h1>Transparencia y <span class="enfasis">accesibilidad</span></h1>
          <p>Condiciones de uso, privacidad, almacenamiento técnico y compromiso de accesibilidad de Thake Studio.</p>
        </div>
      </div>

      <div class="tabs-linea" role="tablist" aria-label="Documentos legales">
        ${LEGAL_SECCIONES.map(s => `
          <button type="button" class="tab-btn${s.id === actual.id ? ' activo' : ''}"
            id="legalTab-${esc(s.id)}" role="tab" aria-controls="legalContenido"
            tabindex="${s.id === actual.id ? 0 : -1}" aria-selected="${s.id === actual.id}"
            data-legal-tab="${esc(s.id)}">${esc(s.nombre)}</button>
        `).join('')}
      </div>

      <div class="legal-doc" id="legalContenido" role="tabpanel" aria-labelledby="legalTab-${esc(actual.id)}">
        <p>${fuente('Documento original en thakestudio.es')}</p>
        ${actual.id === 'cookies' ? `<p>Esta versión guarda tus preferencias de tema, 3D e introducción en el navegador. Los reproductores de Vimeo se conectan al solicitar un vídeo y utilizan la opción de privacidad DNT.</p>` : ''}
        <div id="textoLegal" aria-busy="true"></div>
      </div>
    </div>
  `;
  const destino = raiz.querySelector('#textoLegal');
  import('./documentos.js').then(({ DOCUMENTOS }) => {
    destino.innerHTML = DOCUMENTOS[actual.ruta].map(([tipo, texto]) => {
      if (tipo === 'enlace') return `<p>${fuente(texto)}</p>`;
      if (tipo === 'tabla') {
        return `<div class="tabla-accesible" tabindex="0"><table>${texto.map((fila, i) =>
          `<tr>${fila.map(c => i ? `<td>${esc(c)}</td>` : `<th scope="col">${esc(c)}</th>`).join('')}</tr>`
        ).join('')}</table></div>`;
      }
      if (!['h2', 'h3', 'h4', 'p'].includes(tipo)) return '';
      return `<${tipo}>${esc(texto)}</${tipo}>`;
    }).join('');
  }).catch(() => {
    destino.textContent = 'Puedes consultar el documento en el enlace anterior.';
  }).finally(() => destino.removeAttribute('aria-busy'));
}
