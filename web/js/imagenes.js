/* Dimensiones del original y anchos disponibles en img/formatos. */
import { esc } from './sec-comun.js';

const formatos = {
  'adr09058': [1707, 2560, [400]],
  'videographer': [1200, 800, [400]],
  '1126124638': [1280, 640, [400, 800]],
  '1126127407': [1280, 720, [400, 800]],
  '1126127436': [1280, 2276, [400, 800]],
  '1126127460': [1280, 720, [400, 800]],
  '1126127490': [1280, 720, [400, 800]],
  '1126128377': [1280, 720, [400, 800]],
  '1126130504': [1280, 720, [400, 800]],
  '1128125527': [1280, 2272, [400, 800]],
  'adr03164': [1707, 2560, [400]],
  'adr03214': [2560, 1707, [400, 800]],
  'adr03245': [1707, 2560, [400]],
  'adr05090': [2560, 1707, [400]],
  'adr05237': [2560, 1707, [400]],
  'adr06656': [1707, 2560, [400]],
  'adr06666': [2560, 1707, [400]],
  'adr06681': [2560, 1707, [400]],
  'adr06741': [1707, 2560, [400]],
  'adr06788': [1707, 2560, [400]],
  'adr06814': [2560, 1707, [400]],
  'adr06847': [2560, 1707, [400]],
  'adr06909': [2560, 1707, [400]],
  'adr09053': [1707, 2560, [400]],
  'adr09177': [1707, 2560, [400]],
  'img_1872': [2560, 1707, [400]],
  'img_1874': [2560, 1707, [400]],
  'img_4437': [2560, 1707, [400]],
  'img_4438': [2560, 1707, [400]],
  'img_7480': [2560, 1707, [400, 800, 1280]]
};

// encuadre: object-position para que el recorte no corte caras.
export function imagen(ruta, alt, sizes, { diferida = true, encuadre = '' } = {}) {
  const clave = ruta.split('/').pop().split('.')[0];
  const [ancho, alto, variantes] = formatos[clave];
  const fuentes = variantes.map(w => `./img/formatos/${clave}-${w}.webp ${w}w`);
  fuentes.push(`${ruta} ${ancho}w`);
  return `<img src="${esc(ruta)}" width="${esc(ancho)}" height="${esc(alto)}"
    srcset="${esc(fuentes.join(', '))}" sizes="${esc(sizes)}" alt="${esc(alt)}"${encuadre ? ` style="object-position:${esc(encuadre)}"` : ''}
    ${diferida ? 'loading="lazy"' : ''} decoding="async" draggable="false">`;
}
