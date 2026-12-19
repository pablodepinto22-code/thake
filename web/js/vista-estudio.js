/* ==========================================================================
   VISTA ESTUDIO (web/js/vista-estudio.js)
   Manifiesto editorial de los dos hermanos en Madrid, sectores y boletín.
   ========================================================================== */

export function renderEstudio(raiz, ctx) {
  const { ui, datos, esc, ico } = ctx;
  const { ESTUDIO } = datos;

  raiz.innerHTML = `
    <div class="contenedor">
      <div class="pagina-cab">
        <div class="titulo-seccion">
          <span class="etiqueta">04 · Quiénes somos</span>
          <h1>Dos hermanos <span class="serif-it">detrás</span> de cámara</h1>
          <p>Desde Madrid transformamos ideas en piezas audiovisuales frescas, honestas y con dirección cercana.</p>
        </div>
      </div>

      <p class="estudio-quote">«Un buen vídeo o una buena foto no solo se miran: se sienten.»</p>

      <div class="estudio-split">
        <div class="estudio-relato">
          <p>Lo que empezó como una inquietud personal se ha convertido en un estudio creativo con sede en Madrid. Hemos creado campañas publicitarias para marcas de pádel, grabado graduaciones para universidad, producido contenido para restaurantes y colaborado con youtubers e influencers logrando viralizar sus vídeos.</p>
          <p>También hemos estado presentes en uno de los mayores eventos digitales de habla hispana, La Velada del Año, creando material exclusivo para uno de los participantes.</p>
          <p>Nuestro estilo es versátil: pasamos de un spot publicitario a un reel gastronómico para redes, o de cubrir un evento multitudinario a editar una pieza con estética cinematográfica. Sin ego y sin capas intermedias.</p>

          <div class="tags-plano" style="margin-top:26px" aria-label="Sectores">
            ${ESTUDIO.sectores.map(sec => `<span class="tag-plano">${esc(sec)}</span>`).join('')}
          </div>

          <div class="serv-ctas" style="margin-top:28px">
            <button type="button" class="btn btn-primario" data-ir="contacto">Empezar un proyecto →</button>
            <button type="button" class="btn btn-borde" data-ir="trabajos">Ver archivo</button>
          </div>
        </div>

        <figure class="estudio-foto">
          <img src="./img/redes-vertical.jpg" alt="Equipo de Thake Studio grabando en localización en Madrid" loading="lazy">
          <figcaption>Madrid · Rodaje en localización · 24 FPS</figcaption>
        </figure>
      </div>

      <section class="bloque-sep" aria-labelledby="titPrincipios">
        <div class="bloque-cab">
          <div>
            <span class="etiqueta">Criterio</span>
            <h2 id="titPrincipios">Tres <span class="serif-it">reglas</span> de casa</h2>
          </div>
        </div>
        <div class="principios-grid">
          <article class="principio-card">
            <span class="etiqueta">01</span>
            <h3>Comunicación directa</h3>
            <p>Hablas directamente con quienes piensan, graban y editan tu pieza. Decisiones rápidas y cero burocracia.</p>
          </article>
          <article class="principio-card">
            <span class="etiqueta">02</span>
            <h3>Idea antes de cámara</h3>
            <p>Guion, storyboard y calendario claros antes de rodar para invertir el presupuesto donde de verdad luce.</p>
          </article>
          <article class="principio-card">
            <span class="etiqueta">03</span>
            <h3>Emoción y resultados</h3>
            <p>Ritmo, retención y formatos adaptados para que el contenido no pase desapercibido y mueva decisiones.</p>
          </article>
        </div>
      </section>

      <section class="bloque-sep" aria-labelledby="titNews">
        <div class="newsletter-caja">
          <div>
            <span class="etiqueta">Recursos</span>
            <h2 id="titNews">Herramientas <span class="serif-it">prácticas</span> del audiovisual</h2>
            <p>Guías breves sobre guion, ritmo de edición y producción real para marcas y creadores.</p>
          </div>
          <form class="newsletter-form" id="formNewsletter" novalidate>
            <div class="campo">
              <label for="newsNombre">Nombre</label>
              <input id="newsNombre" name="nombre" type="text" class="input" placeholder="Tu nombre" autocomplete="name">
            </div>
            <div class="campo">
              <label for="newsEmail">Correo electrónico</label>
              <input id="newsEmail" name="email" type="email" class="input" placeholder="hola@marca.es" autocomplete="email">
            </div>
            ${ui.newsError ? `<p class="form-error" role="alert">${esc(ui.newsError)}</p>` : ''}
            ${ui.newsOk ? `<p class="form-ok" role="status">${esc(ui.newsOk)}</p>` : ''}
            <button type="submit" class="btn btn-primario">
              ${ico('check')}<span>Suscribirme</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  `;
}
