/* ==========================================================================
   VISTA ESTUDIO (web/js/vista-estudio.js)
   Historia de Thake Studio, enfoque, sectores y suscripción a recursos.
   ========================================================================== */

export function renderEstudio(raiz, ctx) {
  const { ui, datos, esc, ico } = ctx;
  const { ESTUDIO } = datos;

  raiz.innerHTML = `
    <div class="contenedor">
      <div class="pagina-cab">
        <div class="titulo-seccion">
          <span class="etiqueta">Quiénes somos</span>
          <h1>Dos hermanos contando historias con imagen</h1>
          <p>Desde Madrid transformamos ideas en piezas audiovisuales frescas, directas y pensadas para conectar con audiencias reales.</p>
        </div>
      </div>

      <div class="estudio-split">
        <div class="estudio-relato">
          <span class="etiqueta">Nuestra base</span>
          <h2>Un buen vídeo no solo se mira: se siente</h2>
          <p>Lo que empezó como una inquietud personal se ha convertido en un estudio creativo con sede en Madrid. Hemos creado campañas publicitarias para marcas de pádel, grabado graduaciones para universidad, producido contenido para restaurantes y colaborado con youtubers e influencers logrando viralizar sus vídeos.</p>
          <p>También hemos estado presentes en uno de los mayores eventos digitales de habla hispana, La Velada del Año, creando material exclusivo para uno de los participantes.</p>
          <p>Nuestro estilo es versátil: pasamos de un spot publicitario a un reel gastronómico para redes, o de cubrir un evento multitudinario a editar una pieza con estética cinematográfica. Siempre con comunicación clara, decisiones ágiles y cero burocracia.</p>
          <div class="chips" style="margin-top:24px" aria-label="Sectores con los que trabajamos">
            ${ESTUDIO.sectores.map(sec => `<span class="chip">${esc(sec)}</span>`).join('')}
          </div>
          <div class="serv-ctas" style="margin-top:28px">
            <button type="button" class="btn btn-primario" data-ir="contacto">
              <span>Empezar un proyecto</span>${ico('flecha')}
            </button>
            <button type="button" class="btn btn-borde" data-ir="trabajos">
              <span>Ver archivo</span>
            </button>
          </div>
        </div>

        <figure class="estudio-foto">
          <img src="./img/redes-vertical.jpg" alt="Equipo de Thake Studio grabando en localización en Madrid" loading="lazy">
          <figcaption>Madrid · Rodaje ágil en localización · 24 FPS</figcaption>
        </figure>
      </div>

      <section class="bloque-sep" aria-labelledby="titPrincipios">
        <div class="bloque-cab">
          <div>
            <span class="etiqueta">Por qué Thake Studio</span>
            <h2 id="titPrincipios">Tres pilares en cada proyecto</h2>
          </div>
        </div>
        <div class="principios-grid">
          <article class="principio-card">
            <span class="etiqueta">01 · Cercanía</span>
            <h3>Comunicación directa</h3>
            <p>Hablas directamente con quienes piensan, graban y editan tu pieza. Sin teléfono roto ni capas intermedias.</p>
          </article>
          <article class="principio-card">
            <span class="etiqueta">02 · Método</span>
            <h3>Claridad antes de rodar</h3>
            <p>Definimos objetivo, guion, storyboard y calendario desde el principio para aprovechar cada minuto de producción.</p>
          </article>
          <article class="principio-card">
            <span class="etiqueta">03 · Impacto</span>
            <h3>Emoción y resultados</h3>
            <p>No buscamos solo estética bonita: cuidamos retención, ritmo y formatos para que tu contenido genere movimiento real.</p>
          </article>
        </div>
      </section>

      <section class="bloque-sep" aria-labelledby="titNews">
        <div class="newsletter-caja">
          <div>
            <span class="etiqueta">Recursos audiovisuales</span>
            <h2 id="titNews">Recibe herramientas prácticas para aplicar en tus vídeos</h2>
            <p>Guías breves sobre guion, ritmo de edición y producción real para marcas y creadores. Sin spam.</p>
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
