import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import * as datos from '../web/js/datos.js';
import { ico } from '../web/js/iconos.js';
import { esc, formatoDuracion } from '../web/js/sec-comun.js';
import { renderInicio } from '../web/js/vista-inicio.js';
import { renderServicios } from '../web/js/vista-servicios.js';
import { renderEstudio } from '../web/js/vista-estudio.js';
import { pintarGrid } from '../web/js/vista-trabajos.js';
import { pintarMenuMovil } from '../web/js/menu-movil.js';

const pagina = readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');
const ctx = { datos, ico, esc, formatoDuracion };
const cuerpo = {};
renderInicio({ querySelector: selector => selector === '.inicio-cuerpo' ? cuerpo : {} }, ctx);
const inicio = cuerpo.innerHTML;

test('el primer HTML ya contiene el encuadre, el título y las acciones de portada', () => {
  const portada = pagina.split('id="inicio"')[1].split('class="inicio-cuerpo"')[0];
  assert.match(portada, /<h1 [^>]*aria-label="Thake Studio"/);
  assert.match(portada, /data-abrir-reel/);
  assert.match(portada, /data-ir="trabajos"/);
  const camara = pagina.match(/<img class="encuadre-camara"[^>]+>/)[0];
  assert.match(camara, /fetchpriority="high"/);
  for (const attr of ['srcset', 'sizes']) {
    const valor = camara.match(new RegExp(attr + '="([^"]+)"'))[1];
    assert.ok(pagina.includes('image' + attr + '="' + valor + '"'));
  }
  assert.doesNotMatch(inicio, /heroScrollEscena/);
});

test('la selección y el índice reparten los proyectos sin repetirlos', () => {
  const ids = [...inicio.matchAll(/data-abrir-proyecto="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(ids.slice(0, 4), datos.TRABAJOS.filter(t => t.destacado).map(t => t.id));
  assert.deepEqual(ids.sort(), datos.TRABAJOS.map(t => t.id).sort());
  const fotos = [...inicio.matchAll(/<img src="([^"]+)"/g)].map(m => m[1]);
  assert.equal(fotos.length, new Set(fotos).size);
  for (const s of datos.SERVICIOS) assert.ok(inicio.includes(`href="#${s.id}"`));
});

test('cada disciplina conserva los artículos completos y ofrece contacto a ambos lados', () => {
  for (const servicio of datos.SERVICIOS) {
    const raiz = {};
    renderServicios(raiz, { ...ctx, ui: { servTab: servicio.id } });
    const html = raiz.innerHTML;
    const accion = `data-presupuesto-serv="${servicio.id}"`;
    assert.ok(html.indexOf(accion) > html.indexOf('role="tablist"'));
    assert.ok(html.indexOf(accion) < html.indexOf('class="serv-intro-grid"'));
    assert.ok(html.lastIndexOf(accion) > html.indexOf('id="titFaqs"'));
    const articulos = [...html.matchAll(/<details class="detalle-item">([\s\S]*?)<\/details>/g)];
    assert.equal(articulos.length, servicio.subservicios.length);
    servicio.subservicios.forEach(({ titulo, resumen, texto }, i) => {
      const [cab, detalle] = articulos[i][1].split('</summary>');
      assert.ok(resumen && cab.includes(esc(titulo)) && cab.includes(esc(resumen)));
      assert.ok(detalle.includes(esc(texto)));
    });
  }
});

test('todas las imágenes tienen dimensiones y las variantes locales existen', () => {
  const estudio = {};
  renderEstudio(estudio, ctx);
  const vistas = [pagina, inicio, estudio.innerHTML, pintarMenuMovil(true)];
  for (const modo of ['cinta', 'indice', 'galeria']) {
    vistas.push(pintarGrid(datos.TRABAJOS, { ...ctx, modo }));
  }
  for (const [, img] of vistas.join('').matchAll(/<img ([^>]+)>/g)) {
    assert.match(img, /width="[1-9]\d*"/);
    assert.match(img, /height="[1-9]\d*"/);
    for (const [ruta] of img.matchAll(/\.\/img\/[\w./-]+/g)) {
      assert.ok(statSync(new URL('../web/' + ruta, import.meta.url)).size > 0);
    }
  }
});

test('las tiras de fotos recortadas no usan fotos que cortan caras en origen', () => {
  const estudio = {};
  renderEstudio(estudio, ctx);
  const fotografia = {};
  renderServicios(fotografia, { ...ctx, ui: { servTab: 'fotografia' } });
  const tiras = [inicio, estudio.innerHTML, fotografia.innerHTML]
    .flatMap(html => [...html.matchAll(/<div class="tira-fotos">([\s\S]*?)<\/div>/g)].map(m => m[1]));
  assert.equal(tiras.length, 3);
  for (const tira of tiras) {
    const indices = [...tira.matchAll(/data-foto="(\d+)"/g)].map(m => Number(m[1]));
    assert.equal(indices.length, 6);
    for (const i of indices) assert.ok(!datos.FOTOS[i].soloGaleria, `${datos.FOTOS[i].imagen} no cabe en una tira`);
  }
  assert.match(inicio, /style="object-position:50% 0%"/);
});

test('los atributos ARIA siguen el patrón de cada control', () => {
  assert.doesNotMatch(inicio, /<div class="cinta-creditos"[^>]*aria-label/);
  assert.match(inicio, /<p class="sr-only">Clientes y proyectos seleccionados: /);
  const raiz = {};
  renderServicios(raiz, { ...ctx, ui: { servTab: 'motion' } });
  const tabs = [...raiz.innerHTML.matchAll(/<button [^>]*role="tab"[^>]*>/g)].map(m => m[0]);
  assert.equal(tabs.length, datos.SERVICIOS.length);
  for (const tab of tabs) {
    assert.match(tab, /aria-controls="servContenido"/);
    assert.match(tab, /aria-selected="true"/.test(tab) ? /tabindex="0"/ : /tabindex="-1"/);
  }
  assert.match(raiz.innerHTML, /id="servContenido" role="tabpanel" aria-labelledby="tab-motion"/);
});

test('las fotos de proyecto tienen un alt que describe la imagen', () => {
  const html = [inicio, ...['cinta', 'galeria'].map(modo => pintarGrid(datos.TRABAJOS, { ...ctx, modo }))].join('');
  for (const t of datos.TRABAJOS) {
    assert.ok(t.imagenAlt && t.imagenAlt !== t.titulo && t.imagenAlt.length > 30, t.id);
    assert.ok(html.includes(`alt="${esc(t.imagenAlt)}"`), t.id);
  }
});

test('la numeración queda reservada a proyectos e índice', () => {
  const estudio = {};
  renderEstudio(estudio, ctx);
  const servicios = {};
  renderServicios(servicios, { ...ctx, ui: { servTab: 'produccion' } });
  const cinta = pintarGrid(datos.TRABAJOS, { ...ctx, modo: 'cinta' });
  for (const html of [inicio, estudio.innerHTML, servicios.innerHTML, cinta, pintarMenuMovil(true)]) {
    assert.doesNotMatch(html, /class="etiqueta">0\d|Capítulo|ROLLO|FOTOGRAMA|menu-num|<strong>0\d<\/strong>/);
  }
  assert.match(cinta, /id="cintaContador">01 \/ 09</);
});
