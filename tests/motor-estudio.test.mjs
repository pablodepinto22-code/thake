import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  filtrarTrabajos,
  calcularOrientacionProyecto,
  validarContacto,
  validarSuscripcion,
  construirEnlaceWhatsApp,
  construirEnlaceMailto
} from '../web/js/motor-estudio.js';
import { TRABAJOS } from '../web/js/datos.js';

test('filtrarTrabajos filtra por categoría y búsqueda sin tildes ni mayúsculas', () => {
  const todos = filtrarTrabajos(TRABAJOS);
  assert.equal(todos.length, TRABAJOS.length);

  const motion = filtrarTrabajos(TRABAJOS, { categoria: 'motion' });
  assert.ok(motion.length >= 2);
  assert.ok(motion.every(t => t.categoria === 'motion'));

  const velada = filtrarTrabajos(TRABAJOS, { busqueda: 'velada ano' });
  assert.equal(velada.length, 1);
  assert.equal(velada[0].id, 'velada-del-ano');

  const padel = filtrarTrabajos(TRABAJOS, { busqueda: 'padel gastronomia' });
  assert.equal(padel.length, 1);
});

test('calcularOrientacionProyecto devuelve estimación y resumen coherentes', () => {
  const vacio = calcularOrientacionProyecto({ servicios: [] });
  assert.equal(vacio.nivelComplejidad, 'Por definir');

  const simple = calcularOrientacionProyecto({ servicios: ['fotografia'], formatos: ['1:1'], plazo: 'normal' });
  assert.equal(simple.nivelComplejidad, 'Ágil');
  assert.ok(simple.semanasMin >= 1 && simple.semanasMax >= simple.semanasMin);

  const integral = calcularOrientacionProyecto({
    servicios: ['produccion', 'motion', 'redes'],
    formatos: ['16:9', '9:16', '1:1'],
    extras: ['guion', 'subtitulos'],
    plazo: 'normal'
  });
  assert.equal(integral.nivelComplejidad, 'Campaña integral');
  assert.match(integral.resumenTexto, /Producción audiovisual/);
  assert.match(integral.resumenTexto, /Motion Graphics/);

  const urgente = calcularOrientacionProyecto({
    servicios: ['produccion', 'motion'],
    formatos: ['16:9'],
    plazo: 'urgente'
  });
  assert.ok(urgente.semanasMax <= integral.semanasMax);
});

test('validarContacto y validarSuscripcion detectan errores y aceptan datos válidos', () => {
  const mal = validarContacto({ nombre: 'A', email: 'no-valido', mensaje: 'corto', privacidad: false });
  assert.equal(mal.ok, false);
  assert.equal(mal.errores.length, 4);

  const ok = validarContacto({
    nombre: 'Lucía Martín',
    email: 'lucia@marca.es',
    mensaje: 'Necesitamos grabar un spot publicitario en Madrid el mes próximo.',
    privacidad: true
  });
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.errores, []);

  assert.equal(validarSuscripcion({ nombre: '', email: 'x@y.es' }).ok, false);
  assert.equal(validarSuscripcion({ nombre: 'Carlos', email: 'carlos@estudio.es' }).ok, true);
});

test('generadores de enlaces WhatsApp y mailto escapan correctamente', () => {
  const wa = construirEnlaceWhatsApp('+34 648 439 745', 'Hola Thake Studio');
  assert.equal(wa, 'https://wa.me/34648439745?text=Hola%20Thake%20Studio');

  const mail = construirEnlaceMailto('info@thakestudio.es', 'Nuevo proyecto', 'Hola equipo');
  assert.equal(mail, 'mailto:info%40thakestudio.es?subject=Nuevo%20proyecto&body=Hola%20equipo');
});
