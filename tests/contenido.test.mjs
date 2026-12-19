// Verificación del catálogo y los recursos que se publican junto con la SPA.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { BIOGRAFIA, FOTOS, LEGAL_SECCIONES, PRESENTACION, SERVICIOS, SHOWREEL, TRABAJOS } from '../web/js/datos.js';
import { DOCUMENTOS } from '../web/js/documentos.js';
import { pintarMenuMovil } from '../web/js/menu-movil.js';
import { piezasServicio, tiraFotos } from '../web/js/medios.js';

test('el reel y cada proyecto de vídeo tienen identificadores distintos y una portada local', () => {
  const videos = [SHOWREEL, ...TRABAJOS.filter(t => t.vimeo)];
  assert.equal(SHOWREEL.vimeo, 1126764368);
  assert.ok(videos.length >= 9);
  assert.equal(new Set(videos.map(t => t.vimeo)).size, videos.length);
  for (const pieza of videos) {
    assert.ok(Number.isInteger(pieza.vimeo) && pieza.vimeo > 0);
    assert.ok(pieza.duracion > 0);
    assert.equal(pieza.imagen, `./img/thake/${pieza.vimeo}.jpg`);
  }
  for (const entrada of [SHOWREEL, ...TRABAJOS, ...FOTOS, ...SERVICIOS]) {
    const archivo = new URL('../web/' + entrada.imagen, import.meta.url);
    assert.ok(statSync(archivo).size > 0);
  }
});

test('la galería, los servicios y la presentación están disponibles sin descargar vídeos', () => {
  assert.ok(PRESENTACION.length >= 4 && BIOGRAFIA.length >= 4);
  assert.ok(FOTOS.length >= 22);
  assert.equal(new Set(FOTOS.map(f => f.imagen)).size, FOTOS.length);
  assert.ok(FOTOS.every(f => f.alt.length > 0));
  const tira = tiraFotos(FOTOS.map((_, i) => i));
  assert.equal(tira.match(/<img /g).length, FOTOS.length);
  for (const servicio of SERVICIOS) {
    const contenido = piezasServicio(servicio.id);
    assert.doesNotMatch(contenido, /<iframe/);
    const videos = TRABAJOS.filter(t => t.categoria === servicio.id && t.vimeo);
    assert.ok(videos.every(t => contenido.includes(t.imagen)));
    assert.ok(servicio.faqs.every(f => f.q && f.a));
  }
});

test('los cuatro documentos tienen contenido estructurado y la tabla de accesibilidad', () => {
  assert.equal(LEGAL_SECCIONES.length, 4);
  for (const { ruta } of LEGAL_SECCIONES) {
    const doc = DOCUMENTOS[ruta];
    assert.equal(doc[0][0], 'h2');
    assert.ok(doc.filter(([tipo]) => tipo === 'p').length > 3);
    assert.ok(doc.every(([tipo]) => ['h2', 'h3', 'h4', 'p', 'enlace', 'tabla'].includes(tipo)));
  }
  assert.ok(DOCUMENTOS['politica-de-accesibilidad'].some(([tipo]) => tipo === 'tabla'));
});

test('el índice móvil cubre las seis vistas con fotos locales y las acciones del estudio', () => {
  const menu = pintarMenuMovil(true);
  const destinos = [...menu.matchAll(/data-nav-vista="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(destinos, ['inicio', 'trabajos', 'servicios', 'estudio', 'contacto', 'legal']);
  const fotos = [...menu.matchAll(/<img src="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(fotos).size, 6);
  for (const ruta of fotos) {
    assert.ok(statSync(new URL('../web/' + ruta, import.meta.url)).size > 0);
  }
  assert.match(menu, /data-abrir-reel/);
  assert.match(menu, /data-abrir-paleta/);
  assert.match(menu, /data-toggle-3d/);
  assert.match(pintarMenuMovil(false), /loading="lazy"/);
});
