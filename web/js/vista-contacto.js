/* ==========================================================================
   VISTA CONTACTO · HOJA DE PRODUCCIÓN (web/js/vista-contacto.js)
   Estética de Call Sheet cinematográfico con orientador de alcance,
   formulario limpio y canales directos.
   ========================================================================== */
import {
  calcularOrientacionProyecto,
  construirEnlaceWhatsApp,
  construirEnlaceMailto
} from './motor-estudio.js';

const OPC_FORMATOS = ['16:9', '9:16', '1:1'];
const OPC_PLAZO = [
  { id: 'normal', nombre: 'Estándar' },
  { id: 'urgente', nombre: 'Urgente' },
  { id: 'flexible', nombre: 'Flexible' }
];
const OPC_EXTRAS = [
  { id: 'guion', nombre: 'Guion y storyboard' },
  { id: 'subtitulos', nombre: 'Subtitulado y versiones' },
  { id: 'prores', nombre: 'Entrega ProRes' },
  { id: 'locucion', nombre: 'Locución y música' }
];

export function renderContacto(raiz, ctx) {
  const { ui, datos, esc, ico } = ctx;
  const { ESTUDIO, SERVICIOS } = datos;
  const ori = calcularOrientacionProyecto(ui.brief);
  const waHref = construirEnlaceWhatsApp(ESTUDIO.telefonoRaw, ori.resumenTexto);
  const { mensaje, nombre, email, telefono } = ui.contacto;
  const propuesta = [mensaje || ori.resumenTexto, nombre, email, telefono].filter(Boolean).join('\n');
  const waContacto = construirEnlaceWhatsApp(ESTUDIO.telefonoRaw, propuesta);
  const mailHref = construirEnlaceMailto(ESTUDIO.email, 'Nuevo proyecto · Thake Studio', propuesta);

  raiz.innerHTML = `
    <div class="contenedor">
      <div class="pagina-cab">
        <div class="titulo-seccion">
          <span class="etiqueta">Contacto · Madrid</span>
          <h1>Hablemos de tu <span class="enfasis">próximo</span> proyecto</h1>
          <p>Elige qué necesitas y consulta los plazos. Puedes enviarnos tu propuesta por correo o WhatsApp.</p>
        </div>
      </div>

      <div class="contacto-grid">
        <section class="callsheet" aria-labelledby="titBrief">
          <div class="callsheet-cab">
            <span>Hoja de producción</span>
            <span>MAD · 40.4°N</span>
          </div>
          <h2 id="titBrief">Briefing orientativo</h2>
          <p>Selecciona disciplinas y formatos para estimar ritmo y entregables.</p>

          <div class="opciones-grupo">
            <span class="titulo-opc">Disciplinas</span>
            <div class="opciones-pills">
              ${SERVICIOS.map(s => `
                <button type="button" class="opc-pill${ui.brief.servicios.includes(s.id) ? ' activo' : ''}"
                  data-brief-serv="${esc(s.id)}" aria-pressed="${ui.brief.servicios.includes(s.id)}">
                  ${esc(s.nombre)}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="opciones-grupo">
            <span class="titulo-opc">Formatos</span>
            <div class="opciones-pills">
              ${OPC_FORMATOS.map(f => `
                <button type="button" class="opc-pill${ui.brief.formatos.includes(f) ? ' activo' : ''}"
                  data-brief-fmt="${esc(f)}" aria-pressed="${ui.brief.formatos.includes(f)}">
                  ${esc(f)}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="opciones-grupo">
            <span class="titulo-opc">Ritmo</span>
            <div class="opciones-pills">
              ${OPC_PLAZO.map(p => `
                <button type="button" class="opc-pill${ui.brief.plazo === p.id ? ' activo' : ''}"
                  data-brief-plazo="${esc(p.id)}" aria-pressed="${ui.brief.plazo === p.id}">
                  ${esc(p.nombre)}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="opciones-grupo">
            <span class="titulo-opc">Extras</span>
            <div class="opciones-pills">
              ${OPC_EXTRAS.map(e => `
                <button type="button" class="opc-pill${ui.brief.extras.includes(e.id) ? ' activo' : ''}"
                  data-brief-extra="${esc(e.id)}" aria-pressed="${ui.brief.extras.includes(e.id)}">
                  ${esc(e.nombre)}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="orientacion-res" id="orientacionRes" aria-live="polite">
            ${pintarResumenOrientacion(ori, { esc })}
          </div>

          <div class="serv-ctas" style="margin-top:18px">
            <button type="button" class="btn btn-primario btn-sm" id="btnVolcarBrief">
              ${ico('flecha')}<span>Pasar al formulario</span>
            </button>
            <a class="btn btn-borde btn-sm" id="linkWaBrief" href="${esc(waHref)}" target="_blank" rel="noopener noreferrer">
              ${ico('whatsapp')}<span>WhatsApp</span>
            </a>
          </div>
        </section>

        <div>
          <section class="callsheet" aria-labelledby="titFormContacto">
            <div class="callsheet-cab">
              <span>Envío directo</span>
              <span>Correo · WhatsApp</span>
            </div>
            <h2 id="titFormContacto">Cuéntanos la idea</h2>
            <p>Te respondemos directamente los dos hermanos con preguntas concretas o calendario.</p>

            <form class="form-stack" id="formContacto" novalidate>
              <div class="campo">
                <label for="cNombre">Nombre</label>
                <input id="cNombre" name="nombre" type="text" class="input" placeholder="Tu nombre o marca"
                  value="${esc(ui.contacto.nombre)}" autocomplete="name">
              </div>
              <div class="campo">
                <label for="cEmail">Correo electrónico</label>
                <input id="cEmail" name="email" type="email" class="input" placeholder="nombre@empresa.es"
                  value="${esc(ui.contacto.email)}" autocomplete="email">
              </div>
              <div class="campo">
                <label for="cTelefono">Teléfono (opcional)</label>
                <input id="cTelefono" name="telefono" type="tel" class="input" placeholder="+34" value="${esc(telefono)}" autocomplete="tel">
              </div>
              <div class="campo">
                <label for="cMensaje">Mensaje</label>
                <textarea id="cMensaje" name="mensaje" class="textarea"
                  placeholder="Objetivo, fechas estimadas, localizaciones y formatos...">${esc(ui.contacto.mensaje)}</textarea>
              </div>
              <label class="check-linea">
                <input type="checkbox" id="cPrivacidad" name="privacidad"${ui.contacto.privacidad ? ' checked' : ''}>
                <span>He leído y acepto la <button type="button" class="link-inline" data-ir-legal="privacidad">política de privacidad</button>.</span>
              </label>

              ${ui.contactoError ? `<p class="form-error" role="alert" tabindex="-1">${esc(ui.contactoError)}</p>` : ''}
              ${ui.contactoOk ? `
                <div class="form-ok" role="status" tabindex="-1">
                  <p>${esc(ui.contactoOk)}</p>
                  <div class="serv-ctas" style="margin-top:12px">
                    <a class="btn btn-primario btn-sm" href="${esc(mailHref)}">${ico('correo')}<span>Abrir en correo</span></a>
                    <a class="btn btn-borde btn-sm" href="${esc(waContacto)}" target="_blank" rel="noopener noreferrer">${ico('whatsapp')}<span>Abrir WhatsApp</span></a>
                  </div>
                </div>
              ` : ''}

              <button type="submit" class="btn btn-acento">
                ${ico('correo')}<span>Preparar envío</span>
              </button>
            </form>
          </section>

          <div class="canales-directos">
            <div class="canal-card">
              <span class="meta-txt">Teléfono</span>
              <strong>${esc(ESTUDIO.telefono)}</strong>
              <div class="canal-acc">
                <a class="btn btn-borde btn-sm" href="tel:+${esc(ESTUDIO.telefonoRaw)}">${ico('telefono')}<span>Llamar</span></a>
                <button type="button" class="btn btn-borde btn-sm" data-copiar="${esc(ESTUDIO.telefono)}" data-copiar-msg="Teléfono copiado.">${ico('copiar')}<span>Copiar</span></button>
              </div>
            </div>
            <div class="canal-card">
              <span class="meta-txt">Correo</span>
              <strong>${esc(ESTUDIO.email)}</strong>
              <div class="canal-acc">
                <a class="btn btn-borde btn-sm" href="mailto:${esc(ESTUDIO.email)}">${ico('correo')}<span>Escribir</span></a>
                <button type="button" class="btn btn-borde btn-sm" data-copiar="${esc(ESTUDIO.email)}" data-copiar-msg="Correo copiado.">${ico('copiar')}<span>Copiar</span></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function pintarResumenOrientacion(ori, { esc }) {
  const rango = ori.semanasMin === ori.semanasMax
    ? `${ori.semanasMin} semana${ori.semanasMin === 1 ? '' : 's'}`
    : `${ori.semanasMin}–${ori.semanasMax} semanas`;
  return `
    <div class="orientacion-fila">
      <span class="etiqueta">${esc(ori.nivelComplejidad)}</span>
      <strong>${esc(rango)}</strong>
    </div>
    <p>${esc(ori.entregablesResumen.join(' · '))}</p>
  `;
}
