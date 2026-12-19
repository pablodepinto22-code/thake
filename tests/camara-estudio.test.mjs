import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  anguloCercano,
  ESTACIONES_CAMARA,
  obtenerEstacionCamara,
  calcularTrayectoriaCamara,
  calcularProgresoPortada
} from '../web/js/fondo-3d.js';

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

test('las estaciones de la cámara avanzan en profundidad desde el exterior hasta el sensor', () => {
  const orden = ['inicio', 'trabajos', 'servicios', 'estudio', 'contacto'];
  for (let i = 0; i < orden.length; i++) {
    assert.ok(ESTACIONES_CAMARA[orden[i]], `falta estación ${orden[i]}`);
    if (i > 0) {
      const prev = obtenerEstacionCamara(orden[i - 1], 0);
      const curr = obtenerEstacionCamara(orden[i], 0);
      assert.ok(curr.profundidad > prev.profundidad, `${orden[i]} debe ser más profundo que ${orden[i - 1]}`);
      assert.ok(curr.pos[2] < prev.pos[2], `${orden[i]} debe avanzar hacia -Z respecto a ${orden[i - 1]}`);
    }
  }
});

test('la trayectoria de exterior a interior entra centrada por la boca óptica y abre el iris', () => {
  const origen = obtenerEstacionCamara('inicio', 0);
  const destino = obtenerEstacionCamara('contacto', 0);

  const ini = calcularTrayectoriaCamara(origen, destino, 0);
  assert.deepEqual(ini.pos, origen.pos);
  assert.deepEqual(ini.look, origen.look);
  assert.equal(ini.impulso, 0);

  const fin = calcularTrayectoriaCamara(origen, destino, 1);
  assert.deepEqual(fin.pos, destino.pos);
  assert.deepEqual(fin.look, destino.look);

  const medio = calcularTrayectoriaCamara(origen, destino, 0.5);
  assert.ok(Math.abs(medio.pos[0]) < 5, `x medio fuera del eje óptico: ${medio.pos[0]}`);
  assert.ok(medio.pos[2] < origen.pos[2] && medio.pos[2] > destino.pos[2], 'z medio debe atravesar el túnel óptico');
  assert.ok(medio.iris > Math.min(origen.iris, destino.iris), 'el diafragma debe abrirse durante la entrada');
  assert.ok(medio.fov > Math.max(origen.fov, destino.fov), 'el FOV debe respirar durante el vuelo');
});

test('calcularProgresoPortada acota el avance de la portada sticky y abre el iris con el scroll', () => {
  assert.equal(calcularProgresoPortada(-40, 2000, 900), 0);
  assert.equal(calcularProgresoPortada(0, 2000, 900), 0);
  assert.equal(calcularProgresoPortada(550, 2000, 900), 0.5);
  assert.equal(calcularProgresoPortada(1500, 2000, 900), 1);
  assert.equal(calcularProgresoPortada(100, 800, 900), 1);

  const ini = obtenerEstacionCamara('inicio', 0);
  const fin = obtenerEstacionCamara('inicio', 1);
  assert.ok(fin.pos[2] < ini.pos[2], 'hacer scroll en portada debe acercar la cámara al objetivo');
  assert.ok(fin.iris > ini.iris, 'hacer scroll en portada debe abrir el diafragma');
});
