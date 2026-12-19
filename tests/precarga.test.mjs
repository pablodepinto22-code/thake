import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { modulosDeInicio } from '../scripts/grafo-modulos.mjs';

const html = fs.readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');

test('web/index.html precarga todos los módulos de inicio (sin cargas en cadena)', () => {
  const faltan = modulosDeInicio().filter(m => !html.includes(`<link rel="modulepreload" href="./${m}">`));
  assert.deepEqual(faltan, [], 'Añade a web/index.html la salida de: node scripts/grafo-modulos.mjs');
});
