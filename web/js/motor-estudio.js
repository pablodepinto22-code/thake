/* ==========================================================================
   LÓGICA PURA DEL ESTUDIO (web/js/motor-estudio.js)
   Sin dependencias de DOM: filtrados, orientador de proyecto, validaciones
   y generadores de enlaces. Totalmente cubierto por tests unitarios.
   ========================================================================== */
import { normalizarTexto, telLimpio } from './sec-comun.js';

/** Filtra la lista de trabajos por categoría y texto libre (sin tildes ni mayúsculas). */
export function filtrarTrabajos(trabajos, { categoria = 'todas', busqueda = '' } = {}) {
  const cat = String(categoria || 'todas').toLowerCase();
  const terminos = normalizarTexto(busqueda).split(/\s+/).filter(Boolean);
  return (Array.isArray(trabajos) ? trabajos : []).filter(t => {
    if (cat !== 'todas' && t.categoria !== cat) return false;
    if (!terminos.length) return true;
    const texto = normalizarTexto([
      t.titulo,
      t.cliente,
      t.categoria,
      t.resumen,
      t.detalle,
      ...(Array.isArray(t.entregables) ? t.entregables : [])
    ].join(' '));
    return terminos.every(term => texto.includes(term));
  });
}

const PESO_SERVICIO = {
  produccion: { min: 2, max: 4, label: 'Producción audiovisual' },
  fotografia: { min: 1, max: 2, label: 'Fotografía' },
  motion: { min: 2, max: 4, label: 'Motion Graphics (2D/3D)' },
  redes: { min: 1, max: 2, label: 'Piezas para redes' }
};

const LABEL_FORMATO = {
  '16:9': '16:9 (web / TV / YouTube)',
  '9:16': '9:16 (Reels / TikTok / Stories)',
  '1:1': '1:1 (feed / campañas)'
};

const LABEL_EXTRA = {
  guion: 'Guion y storyboard',
  subtitulos: 'Subtitulado y versiones',
  prores: 'Entrega ProRes máster',
  locucion: 'Locución y música'
};

/**
 * Calcula una orientación de plazos y alcance para el briefing rápido de Contacto.
 */
export function calcularOrientacionProyecto(config = {}) {
  const servicios = [...new Set(Array.isArray(config.servicios) ? config.servicios : [])]
    .filter(s => PESO_SERVICIO[s]);
  const formatos = [...new Set(Array.isArray(config.formatos) ? config.formatos : [])]
    .filter(f => LABEL_FORMATO[f]);
  const extras = [...new Set(Array.isArray(config.extras) ? config.extras : [])]
    .filter(e => LABEL_EXTRA[e]);
  const plazo = ['normal', 'urgente', 'flexible'].includes(config.plazo) ? config.plazo : 'normal';

  if (!servicios.length) {
    return {
      semanasMin: 2,
      semanasMax: 4,
      nivelComplejidad: 'Por definir',
      entregablesResumen: ['Elige al menos una disciplina'],
      resumenTexto: 'Hola Thake Studio, quiero comentar un nuevo proyecto audiovisual en Madrid.'
    };
  }

  let min = 0;
  let max = 0;
  servicios.forEach((s, i) => {
    const p = PESO_SERVICIO[s];
    if (i === 0) {
      min += p.min;
      max += p.max;
    } else {
      min += Math.max(0.5, p.min * 0.5);
      max += Math.max(1, p.max * 0.5);
    }
  });

  if (formatos.length >= 3) max += 1;
  if (extras.length >= 2) { min += 0.5; max += 1; }

  if (plazo === 'urgente') {
    min = Math.max(1, min * 0.7);
    max = Math.max(min + 0.5, max * 0.75);
  } else if (plazo === 'flexible') {
    max += 1;
  }

  const semanasMin = Math.max(1, Math.round(min));
  const semanasMax = Math.max(semanasMin, Math.round(max));
  const puntuacion = servicios.length * 2 + (formatos.length >= 2 ? 1 : 0) + (extras.length >= 2 ? 1 : 0);
  const nivelComplejidad = puntuacion <= 2 ? 'Ágil' : puntuacion <= 4 ? 'Producción media' : 'Campaña integral';

  const nombresServicios = servicios.map(s => PESO_SERVICIO[s].label);
  const nombresFormatos = formatos.map(f => f);
  const nombresExtras = extras.map(e => LABEL_EXTRA[e]);
  const entregablesResumen = [
    ...nombresServicios,
    ...(nombresFormatos.length ? [`Formatos: ${nombresFormatos.join(', ')}`] : []),
    ...nombresExtras
  ];

  const lineas = [
    'Hola Thake Studio, quiero pedir orientación para un proyecto:',
    `- Disciplinas: ${nombresServicios.join(', ')}`,
    ...(nombresFormatos.length ? [`- Formatos: ${nombresFormatos.join(', ')}`] : []),
    ...(nombresExtras.length ? [`- Extras: ${nombresExtras.join(', ')}`] : []),
    `- Ritmo deseado: ${plazo === 'urgente' ? 'Urgente / plazo ajustado' : plazo === 'flexible' ? 'Flexible' : 'Estándar'}`,
    `- Estimación orientativa: ${semanasMin === semanasMax ? `${semanasMin} semana${semanasMin === 1 ? '' : 's'}` : `${semanasMin}-${semanasMax} semanas`}`
  ];

  return {
    semanasMin,
    semanasMax,
    nivelComplejidad,
    entregablesResumen,
    resumenTexto: lineas.join('\n')
  };
}

/** Valida los campos del formulario de contacto antes de preparar el envío. */
export function validarContacto({ nombre = '', email = '', mensaje = '', privacidad = false } = {}) {
  const errores = [];
  const nom = String(nombre).trim();
  const mail = String(email).trim();
  const msg = String(mensaje).trim();

  if (nom.length < 2) errores.push('Escribe tu nombre.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) errores.push('Introduce un correo electrónico válido.');
  if (msg.length < 10) errores.push('Cuéntanos brevemente qué necesitas (mínimo 10 caracteres).');
  if (!privacidad) errores.push('Acepta la política de privacidad para continuar.');

  return { ok: errores.length === 0, errores };
}

/** Valida el formulario de suscripción del estudio. */
export function validarSuscripcion({ nombre = '', email = '' } = {}) {
  const errores = [];
  if (String(nombre).trim().length < 2) errores.push('Escribe tu nombre.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim())) errores.push('Introduce un correo electrónico válido.');
  return { ok: errores.length === 0, errores };
}

export function construirEnlaceWhatsApp(telefono, texto = '') {
  const num = telLimpio(telefono);
  return `https://wa.me/${num}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
}

export function construirEnlaceMailto(email, asunto = '', cuerpo = '') {
  const params = [];
  if (asunto) params.push(`subject=${encodeURIComponent(asunto)}`);
  if (cuerpo) params.push(`body=${encodeURIComponent(cuerpo)}`);
  return `mailto:${encodeURIComponent(String(email || '').trim())}${params.length ? `?${params.join('&')}` : ''}`;
}
