import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import * as datos from '../web/js/datos.js';
import { ico } from '../web/js/iconos.js';
import { esc, formatoDuracion } from '../web/js/sec-comun.js';
import { renderInicio } from '../web/js/vista-inicio.js';
import { renderServicios } from '../web/js/vista-servicios.js';
import { renderEstudio } from '../web/js/vista-estudio.js';
import { pintarGrid, renderTrabajos } from '../web/js/vista-trabajos.js';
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

test('los clientes se anuncian una sola vez y el eslogan solo aparece en la portada', () => {
  assert.equal(inicio.match(/Clientes y proyectos seleccionados/g).length, 1);
  const contenido = (pagina.split('<main')[1] + inicio).replace(/<[^>]+>/g, '');
  assert.equal(contenido.match(/historias que se quedan/gi).length, 1);
});

test('cada proyecto se muestra en su formato real y sin recortes por ratio fijo', () => {
  const esperado = { '16:9': 16 / 9, '9:16': 9 / 16, '2:1': 2 };
  for (const modo of ['cinta', 'galeria']) {
    const html = pintarGrid(datos.TRABAJOS, { ...ctx, modo });
    for (const t of datos.TRABAJOS) {
      const r = Number(html.match(new RegExp(`--r:([\\d.]+)"\\s+data-abrir-proyecto="${t.id}"`))[1]);
      assert.ok(Math.abs(r - (esperado[t.ratio] || 1.5)) < .001, t.id);
    }
  }
});

test('la imagen fija de la cámara sigue el tema y coincide con la precarga', () => {
  for (const tema of ['claro', 'oscuro']) {
    assert.equal(pagina.split(`./img/camara/${tema}-1000.webp 1000w`).length - 1, 2, tema);
  }
  assert.match(pagina, /id="camaraOscura" media="\(prefers-color-scheme: dark\)"/);
});

test('la pestaña activa es la única tabulable y da nombre al panel de su disciplina', () => {
  for (const { id } of datos.SERVICIOS) {
    const raiz = {};
    renderServicios(raiz, { ...ctx, ui: { servTab: id } });
    const html = raiz.innerHTML;
    const tabs = [...html.matchAll(/<button[^>]+role="tab"[^>]+>/g)].map(m => m[0]);
    assert.equal(tabs.length, datos.SERVICIOS.length);
    for (const tab of tabs) {
      const activa = tab.includes(`data-serv-tab="${id}"`);
      assert.ok(tab.includes(`aria-selected="${activa}"`));
      assert.ok(tab.includes(`tabindex="${activa ? 0 : -1}"`));
      assert.ok(tab.includes('aria-controls="servContenido"'));
    }
    assert.ok(html.includes(`role="tabpanel" aria-labelledby="tab-${id}"`));
    assert.doesNotMatch(html, /Capítulo \d|<strong>0\d<\/strong>/);
  }
});

test('los filtros indican la categoría y el modo actuales sin duplicar la numeración', () => {
  for (const modo of ['cinta', 'galeria', 'indice']) {
    const raiz = {};
    renderTrabajos(raiz, { ...ctx, ui: { trabCat: 'motion', trabModo: modo, trabBusca: '' } });
    const controles = [...raiz.innerHTML.matchAll(/<button[^>]+aria-pressed="true"[^>]*>/g)].map(m => m[0]);
    assert.equal(controles.length, 2);
    assert.ok(controles.some(b => b.includes('data-trab-cat="motion"')));
    assert.ok(controles.some(b => b.includes(`data-trab-modo="${modo}"`)));
    assert.doesNotMatch(raiz.innerHTML, /ROLLO 01|FOTOGRAMA 01|Capítulo 0/);
  }
});

test('las tres vistas de proyectos usan descripciones de las imágenes distintas del título', () => {
  for (const modo of ['cinta', 'galeria', 'indice']) {
    const html = pintarGrid(datos.TRABAJOS, { ...ctx, modo });
    for (const t of datos.TRABAJOS) {
      assert.ok(t.imagenAlt && t.imagenAlt !== t.titulo);
      assert.ok(html.includes(`alt="${esc(t.imagenAlt)}"`));
    }
  }
});

test('la portada conserva el recorrido de cámara original y respeta el movimiento reducido', () => {
  const portada = readFileSync(new URL('../web/css/relato.css', import.meta.url), 'utf8');
  assert.match(portada, /\.hero-scroll-escena\s*\{[^}]*height:\s*calc\(206svh - var\(--h-cab\)\)/);
  const reducido = portada.split('@media (prefers-reduced-motion: reduce)')[1];
  assert.match(reducido, /\.hero-scroll-escena\s*\{\s*height: auto/);
  assert.match(reducido, /\.hero-sticky\s*\{\s*position: relative/);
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
