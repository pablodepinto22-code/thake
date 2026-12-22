import { imagen } from './imagenes.js';
/* El reproductor se carga solo al pulsar reproducir. Las portadas son locales. */
import { FOTOS, SHOWREEL, TRABAJOS } from './datos.js';
import { esc, $, formatoDuracion } from './sec-comun.js';
import { ico } from './iconos.js';

const peliculas = [SHOWREEL, ...TRABAJOS.filter(t => t.vimeo)];

function reproductor(pieza) {
  const vertical = pieza.ratio === '9:16';
  return `
    <div class="video-marco${vertical ? ' video-vertical' : ''}">
      <iframe src="https://player.vimeo.com/video/${esc(pieza.vimeo)}?dnt=1&amp;transparent=0&amp;autoplay=1&amp;playsinline=1"
        title="${esc(pieza.titulo)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
    </div>
    <a class="enlace-vimeo" href="https://vimeo.com/${esc(pieza.vimeo)}" target="_blank" rel="noopener noreferrer">
      Abrir en Vimeo ${ico('diagonal')}
    </a>`;
}

// Se reserva una columna para la imagen. Nunca flota sobre otras filas.
export function pintarIndice(lista, inicio = 0) {
  return `<div class="indice-wrap">
    <div class="indice-cab" aria-hidden="true">
      <span>Nº</span><span>Proyecto</span><span>Cliente / contexto</span><span>Formato</span><span>Dur.</span>
    </div>
    ${lista.map((t, i) => `
      <button type="button" class="indice-fila" data-abrir-proyecto="${esc(t.id)}" data-foco-3d="${esc(i)}">
        <span class="indice-num">${esc(String(inicio + i + 1).padStart(2, '0'))}</span>
        <span class="indice-tit">${esc(t.titulo)}</span>
        <span class="indice-cli">${esc(t.cliente)}</span>
        <span class="indice-rat">${esc(t.ratio)}</span>
        <span class="indice-dur">${esc(t.duracion ? formatoDuracion(t.duracion) : t.anio)}</span>
        <span class="indice-preview">${imagen(t.imagen, t.imagenAlt, '88px')}</span>
        <span class="indice-flecha" aria-hidden="true">↗</span>
      </button>
    `).join('')}
  </div>`;
}

export function portadaVideo(t) {
  return `<div class="video-proyecto">
    <button type="button" class="video-portada" data-video="${esc(t.id)}" aria-label="Ver vídeo · ${esc(formatoDuracion(t.duracion))} · ${esc(t.titulo)} en Vimeo">
      ${imagen(t.imagen, t.imagenAlt, 'min(94vw, 940px)', { diferida: false })}
      <span>${ico('play', 'play-solido')} Ver vídeo · ${esc(formatoDuracion(t.duracion))}</span>
    </button>
  </div>`;
}

export function piezasServicio(categoria) {
  const piezas = peliculas.filter(t => t.categoria === categoria);
  if (!piezas.length) return '';
  return `<div class="serv-piezas">
    ${piezas.map(t => `<button class="serv-pieza" type="button" data-abrir-proyecto="${esc(t.id)}">
      ${imagen(t.imagen, t.imagenAlt, '(max-width: 800px) 90vw, 44vw')}
      <span>${ico('play', 'play-solido')} ${esc(t.titulo)} <small>${esc(formatoDuracion(t.duracion))}</small></span>
    </button>`).join('')}
  </div>`;
}

export function tiraFotos(indices) {
  return `<div class="tira-fotos">
    ${indices.map(i => `<button type="button" data-foto="${i}" aria-label="Ampliar foto · ${esc(FOTOS[i].alt)}">
      ${imagen(FOTOS[i].imagen, FOTOS[i].alt, '(max-width: 800px) 46vw, 23vw', { encuadre: FOTOS[i].encuadre })}
    </button>`).join('')}
  </div>
  <button type="button" class="btn-texto" data-foto="${indices[0]}">Ver las ${FOTOS.length} fotos ${ico('diagonal')}</button>`;
}

export function abrirReel(indice = 0) {
  const dlg = $('#modalReel');
  const actual = peliculas[indice];
  if (!actual) return;
  $('#modalReelTitulo').textContent = actual.titulo;
  $('#modalReelCuerpo').innerHTML = `
    ${reproductor(actual)}
    <div class="reel-controles">
      <div class="reel-caps" role="group" aria-label="Vídeos de Thake Studio">
        ${peliculas.map((p, i) => `
          <button type="button" class="reel-cap-btn${i === indice ? ' activo' : ''}" aria-pressed="${i === indice}" data-reel-cap="${i}">
            ${esc(i === 0 ? 'Showreel' : p.titulo)}
          </button>`).join('')}
      </div>
      ${actual.id ? `<button type="button" class="btn btn-borde btn-sm" data-reel-ficha="${esc(actual.id)}">Ver ficha ${ico('diagonal')}</button>` : ''}
    </div>`;
  if (!dlg.open) dlg.showModal();
  else $('.reel-cap-btn.activo', dlg).focus({ preventScroll: true });
  dlg.scrollTop = 0;
}

let indiceFoto = 0;
function verFoto(i) {
  const dlg = $('#modalFoto');
  indiceFoto = (i + FOTOS.length) % FOTOS.length;
  const foto = FOTOS[indiceFoto];
  const img = $('img', dlg);
  img.src = foto.imagen;
  img.alt = foto.alt;
  $('#fotoTitulo').textContent = foto.alt;
  $('#fotoNum').textContent = String(indiceFoto + 1).padStart(2, '0') + ' / ' + FOTOS.length;
  if (!dlg.open) dlg.showModal();
}

export function enlazarMedios() {
  const foto = $('#modalFoto');
  foto.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      verFoto(indiceFoto + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  const lienzo = $('img', foto);
  let origenX;
  lienzo.addEventListener('pointerdown', e => {
    origenX = e.clientX;
    lienzo.setPointerCapture(e.pointerId);
  });
  lienzo.addEventListener('pointerup', e => {
    if (lienzo.hasPointerCapture(e.pointerId) && Math.abs(e.clientX - origenX) > 42) {
      verFoto(indiceFoto + (e.clientX < origenX ? 1 : -1));
    }
  });
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-video],[data-foto],[data-foto-paso],[data-reel-cap]');
    if (!btn) return;
    if (btn.hasAttribute('data-foto')) verFoto(Number(btn.dataset.foto));
    if (btn.dataset.fotoPaso) verFoto(indiceFoto + Number(btn.dataset.fotoPaso));
    if (btn.dataset.reelCap) abrirReel(Number(btn.dataset.reelCap));
    if (btn.dataset.video) {
      const t = peliculas.find(p => p.id === btn.dataset.video);
      if (t) {
        const marco = btn.closest('.video-proyecto');
        marco.innerHTML = reproductor(t);
        $('iframe', marco).focus({ preventScroll: true });
      }
    }
  });
  // Al cerrar por teclado, botón o fondo se descarga el vídeo y se corta el audio.
  for (const id of ['modalReel', 'modalProyecto']) {
    const dlg = document.getElementById(id);
    dlg.addEventListener('close', () => {
      if (!dlg.open) document.getElementById(id + 'Cuerpo').replaceChildren();
    });
  }
}
