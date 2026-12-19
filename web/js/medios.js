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

export function portadaVideo(t) {
  return `<div class="video-proyecto">
    <button type="button" class="video-portada" data-video="${esc(t.id)}" aria-label="Reproducir ${esc(t.titulo)} en Vimeo">
      <img src="${esc(t.imagen)}" alt="">
      <span>${ico('play', 'play-solido')} Ver vídeo · ${esc(formatoDuracion(t.duracion))}</span>
    </button>
  </div>`;
}

export function piezasServicio(categoria) {
  const piezas = peliculas.filter(t => t.categoria === categoria);
  if (!piezas.length) return '';
  return `<div class="serv-piezas">
    ${piezas.map(t => `<button class="serv-pieza" type="button" data-abrir-proyecto="${esc(t.id)}">
      <img src="${esc(t.imagen)}" loading="lazy" alt="">
      <span>${ico('play', 'play-solido')} ${esc(t.titulo)} <small>${esc(formatoDuracion(t.duracion))}</small></span>
    </button>`).join('')}
  </div>`;
}

export function tiraFotos(indices) {
  return `<div class="tira-fotos">
    ${indices.map(i => `<button type="button" data-foto="${i}" aria-label="Ampliar foto · ${esc(FOTOS[i].alt)}">
      <img loading="lazy" src="${esc(FOTOS[i].imagen)}" alt="${esc(FOTOS[i].alt)}">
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
