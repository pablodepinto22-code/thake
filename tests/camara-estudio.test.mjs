import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  anguloCercano,
  ESTACIONES_CAMARA,
  obtenerEstacionCamara,
  calcularTrayectoriaCamara,
  calcularProgresoPortada,
  calcularCorte,
  calcularPaseo,
  distanciaPlena,
  sedoso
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

test('el encuadre lateral se centra antes de atravesar el cristal', () => {
  const portada = obtenerEstacionCamara('inicio');
  const eje = obtenerEstacionCamara('inicio', 0.75);
  const fondo = obtenerEstacionCamara('inicio', 1);
  assert.equal(portada.encuadre, 1);
  assert.ok(portada.pos[0] > 0);
  assert.equal(eje.encuadre, 0);
  assert.ok(Math.abs(eje.pos[0]) < 0.5);
  assert.ok(eje.pos[2] > 14);
  assert.ok(fondo.pos[2] < 14);
  assert.equal(fondo.pos[0], 0);
});

test('la transición de ida y vuelta conserva la posición y la apertura en cada sección', () => {
  const inicio = obtenerEstacionCamara('inicio');
  for (const vista of ['trabajos', 'servicios', 'estudio', 'contacto']) {
    const destino = obtenerEstacionCamara(vista);
    for (const u of [0, .25, .5, .75, 1]) {
      const ida = calcularTrayectoriaCamara(inicio, destino, u);
      const vuelta = calcularTrayectoriaCamara(destino, inicio, 1-u);
      assert.ok(ida.pos.every((v, i) => Math.abs(v - vuelta.pos[i]) < 1e-8));
      assert.ok(Math.abs(ida.encuadre - vuelta.encuadre) < 1e-8);
      assert.ok(Math.abs(ida.fov - vuelta.fov) < 1e-8);
      assert.ok(Math.abs(ida.iris - vuelta.iris) < 1e-8);
      assert.ok(ida.iris >= 0 && ida.iris <= 1);
      if (u === .5) assert.ok(ida.fov > Math.max(inicio.fov, destino.fov));
    }
  }
});

test('el corte entre secciones empieza y acaba con la página despejada y se cierra a mitad', () => {
  for (const aspecto of [.46, 1, 1.78, 2.4]) {
    const [a, m, b] = [0, .5, 1].map(u => calcularCorte(u, aspecto));
    assert.ok(Math.abs(a.apertura - b.apertura) < 1e-9 && Math.abs(a.z - b.z) < 1e-9);
    assert.ok(m.apertura < .001, 'las palas deben tapar el cambio de contenido');
    assert.ok(m.z > a.z && m.z < 13, 'retrocede sin salirse del barril');
    // Con el diafragma abierto, la esquina de la pantalla cae dentro del paso de luz.
    const esquina = distanciaPlena(aspecto) * Math.tan(25 * Math.PI / 180) * Math.hypot(1, aspecto);
    assert.ok(esquina < a.apertura, `se verían las palas con aspecto ${aspecto}`);
  }
  // Sin saltos: entre cuadros a 60 fps la apertura nunca cambia más de un 9 %.
  for (let i = 0; i < 75; i++) {
    assert.ok(Math.abs(calcularCorte((i + 1) / 75, 1.78).apertura - calcularCorte(i / 75, 1.78).apertura) < 3.07 * .09);
  }
  assert.equal(sedoso(0), 0);
  assert.equal(sedoso(1), 1);
});

test('en el móvil se sale y se entra en cada pestaña por el objetivo, sin rozar el barril', () => {
  for (const aspecto of [.42, .5, .75, 1.6]) for (const sentido of [1, -1]) {
    const ini = calcularPaseo(0, aspecto, sentido), fin = calcularPaseo(1, aspecto, sentido), medio = calcularPaseo(.5, aspecto, sentido);
    assert.ok(Math.abs(ini.pos[2] - fin.pos[2]) < 1e-9 && Math.abs(ini.pos[0]) < 1e-9);
    assert.ok(medio.pos[2] > 40, 'a mitad de camino la cámara se ve entera');
    for (let i = 0; i <= 200; i++) {
      const { pos } = calcularPaseo(i / 200, aspecto, sentido);
      if (pos[2] < 14.4) assert.ok(Math.hypot(pos[0], pos[1] - 11) < 3.4, `roza el barril en ${i / 200}`);
    }
  }
});
