/* El índice comparte destinos y acciones con la navegación de escritorio. */
import { SHOWREEL } from './datos.js';
import { ico } from './iconos.js';
import { $, esc, formatoDuracion } from './sec-comun.js';

const secciones = [
  ['inicio', 'Inicio', './img/formatos/camara-432.webp', 432, 432],
  ['trabajos', 'Proyectos', './img/menu/proyectos.webp', 320, 160],
  ['servicios', 'Servicios', './img/menu/servicios.webp', 296, 197],
  ['estudio', 'Estudio', './img/menu/estudio.webp', 296, 197],
  ['contacto', 'Contacto', './img/menu/contacto.webp', 296, 444]
];

export function pintarMenuMovil(esMovil) {
  // En móvil las miniaturas se preparan mientras se ve la portada.
  const carga = esMovil ? 'eager' : 'lazy';

  return `
    <div class="menu-interior">
      <div class="menu-cab">
        <a class="marca" href="#inicio" data-ir="inicio" aria-label="Thake Studio · Inicio">
          <svg viewBox="0 0 40 40" class="marca-simbolo" fill="currentColor" aria-hidden="true">
            <use href="#irisMarca"/>
          </svg>
          <strong>THAKE<span class="marca-sup">®</span></strong>
        </a>
        <button type="button" class="btn-ctrl" data-tema aria-label="Cambiar tema"></button>
        <button type="button" class="menu-boton" id="cerrarMenu" autofocus>
          Cerrar <span class="menu-trazos" aria-hidden="true"></span>
        </button>
      </div>

      <nav class="menu-indice" aria-label="Secciones">
        ${secciones.map(([vista, nombre, imagen, ancho, alto], i) => `
          <a class="menu-plano" href="#${esc(vista)}" data-ir="${esc(vista)}" data-nav-vista="${esc(vista)}"
            style="--orden: ${esc(i)}">
            <span class="menu-num" aria-hidden="true">0${esc(i + 1)}</span>
            <span class="menu-nombre">${esc(nombre)}</span>
            <span class="menu-foto"><img src="${esc(imagen)}" width="${esc(ancho)}" height="${esc(alto)}" loading="${esc(carga)}" fetchpriority="low" decoding="async" alt=""></span>
            ${ico('diagonal')}
          </a>
        `).join('')}
      </nav>

      <button type="button" class="menu-reel" data-abrir-reel>
        <img src="./img/menu/showreel.webp" width="840" height="473" alt="" loading="${esc(carga)}" fetchpriority="low" decoding="async">
        <span class="menu-play">${ico('play', 'play-solido')}</span>
        <span>Ver showreel</span>
        <span class="menu-duracion">${esc(formatoDuracion(SHOWREEL.duracion))}</span>
      </button>

      <div class="menu-pie">
        <button type="button" data-abrir-paleta>${ico('buscar')} Buscar</button>
        <button type="button" data-toggle-3d aria-pressed="true" aria-label="Alternar escena 3D">${ico('cubo3d')} 3D</button>
        <a href="#legal" data-nav-vista="legal" data-ir="legal">Legal ${ico('diagonal')}</a>
      </div>
    </div>`;
}

export function cerrarMenuMovil() {
  const panel = $('#menuMovil');
  if (panel.open) panel.close();
  $('#abrirMenu').setAttribute('aria-expanded', 'false');
}

export function iniciarMenuMovil() {
  const panel = $('#menuMovil');
  const boton = $('#abrirMenu');
  const movil = matchMedia('(max-width: 1024px)');
  panel.innerHTML = pintarMenuMovil(movil.matches);

  boton.addEventListener('click', () => {
    panel.showModal();
    panel.scrollTop = 0;
    boton.setAttribute('aria-expanded', 'true');
  });
  $('#cerrarMenu').addEventListener('click', cerrarMenuMovil);
  panel.addEventListener('close', () => {
    // Escape y el gesto de volver también cierran el diálogo nativo.
    boton.setAttribute('aria-expanded', String(panel.open));
  });
  movil.addEventListener('change', () => {
    if (!movil.matches) cerrarMenuMovil();
  });
}
