import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anguloCercano } from '../web/js/fondo-3d.js';

test('la cámara cruza el eje trasero por el arco corto en ambos sentidos', () => {
  assert.equal(anguloCercano(175, -170), 190);
  assert.equal(anguloCercano(-175, 170), -190);
  assert.equal(anguloCercano(540, -180), 540);
});

test('la cámara mantiene el encuadre final al encadenar cambios de vista', () => {
  let actual = 120;
  for (const destino of [-25, 85, -135, 150, -10, 0, 180, 0]) {
    const siguiente = anguloCercano(actual, destino);
    assert.ok(Math.abs(siguiente - actual) <= 180);
    assert.ok(Number.isInteger((siguiente - destino) / 360));
    actual = siguiente;
  }
});
