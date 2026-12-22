import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { versionarJs, versionarHtml, versionarSw, versionarWeb } from '../scripts/versionar-web.mjs';

test('versionarJs añade ?v= a imports relativos estáticos y dinámicos', () => {
  const src = [
    "import { x } from './datos.js';",
    "import './relato.js';",
    "const m = import('../vendor/three/three-camara.min.js');"
  ].join('\n');
  const out = versionarJs(src, 'abc123');
  assert.ok(out.includes("'./datos.js?v=abc123'"));
  assert.ok(out.includes("'./relato.js?v=abc123'"));
  assert.ok(out.includes("'../vendor/three/three-camara.min.js?v=abc123'"));
});

test('versionarHtml y versionarSw actualizan rutas y caché', () => {
  const html = '<link rel="stylesheet" href="./css/base.css"><script type="module" src="./js/app.js"></script>';
  const outHtml = versionarHtml(html, 'v99');
  assert.ok(outHtml.includes('./css/base.css?v=v99'));
  assert.ok(outHtml.includes('./js/app.js?v=v99'));

  const sw = "const CACHE = 'thake-v1';";
  assert.equal(versionarSw(sw, 'v99'), "const CACHE = 'thake-v99';");
});

test('versionarWeb actualiza una copia temporal completa', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'thake-ver-'));
  try {
    fs.mkdirSync(path.join(tmp, 'js'));
    fs.writeFileSync(path.join(tmp, 'js', 'a.js'), "import { b } from './b.js';\n");
    fs.writeFileSync(path.join(tmp, 'js', 'b.js'), 'export const b = 1;\n');
    fs.writeFileSync(path.join(tmp, 'index.html'), '<script type="module" src="./js/a.js"></script>');
    fs.writeFileSync(path.join(tmp, 'sw.js'), "const CACHE = 'thake-v1';");
    versionarWeb(tmp, 'demo-42');
    assert.ok(fs.readFileSync(path.join(tmp, 'js', 'a.js'), 'utf8').includes('./b.js?v=demo-42'));
    assert.ok(fs.readFileSync(path.join(tmp, 'index.html'), 'utf8').includes('./js/a.js?v=demo-42'));
    assert.ok(fs.readFileSync(path.join(tmp, 'sw.js'), 'utf8').includes('thake-demo-42'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('las imágenes de la cámara llevan versión: nunca se mezclan dos publicaciones', () => {
  const out = versionarHtml('<source srcset="./img/camara/claro-640.webp 640w, ./img/camara/claro-1000.webp 1000w"><img src="./img/camara/claro-1000.webp">', 'x1');
  assert.equal(out.match(/\.webp\?v=x1/g).length, 3);
});
