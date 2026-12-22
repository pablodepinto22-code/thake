# Thake Studio · Guía para agentes

Resumen de la arquitectura del proyecto para trabajar rápido y mantener el código limpio.

## Arquitectura (sin build)

- `web/`: SPA con HTML, CSS y ES Modules nativos lista para Cloudflare Pages.
  Ver detalle completo en [`web/LEEME.md`](./web/LEEME.md).
- **Datos y lógica** (no mezclar con DOM ni estilos):
  - `web/js/datos.js`: servicios, trabajos, proceso, FAQs, contacto y textos legales de Thake Studio.
  - `web/js/motor-estudio.js`: filtrado de portfolio, orientador de proyecto, validación de contacto, enlaces WhatsApp/mailto y preferencias.
  - `web/js/sec-comun.js`: `esc()`, `$()`, `$$()` y utilidades puras.
- **Motor 3D y movimiento**:
  - `scripts/camara/`: la cámara se modela, ilumina y hornea en Blender (Python). Ver `web/LEEME.md`.
  - `web/js/escena-estudio.js`: carga ese modelo (`img/camara/camara.bin`), reflejos, diafragma y tránsito por el objetivo con Three.js (`three-camara.min.js`).
  - `web/js/fondo-3d.js`: cámara orbital amortiguada por vista, parallax de ratón, vigilancia de rendimiento, ahorro de batería y respaldo estático.
  - `web/js/animaciones.js`: entradas por CSS, inercia de la cinta y fotograma flotante del índice. Sin librerías.
  - `web/js/imagen-viva.js`: el viaje por el objetivo con la imagen fija, cuando no hay 3D.
  - `web/js/transito.js`: cambio de sección a través del diafragma (3D o 2D) y morphing con View Transitions.
  - `web/js/relato.js`: cortinilla de entrada breve (< 0,9 s, una vez por sesión).
- **Presentación**:
  - `web/js/app.js`: navegación SPA con hash y alias, tema claro/oscuro, buscador `⌘K`, modal de proyecto, dock móvil y arranque 3D.
  - `web/js/vista-*.js`: pantallas (`inicio`, `servicios`, `trabajos`, `estudio`, `contacto`, `legal`). Todas reciben `ctx`.
  - `web/css/*.css`: tokens en `base.css` (`:root` oscuro, `html[data-theme="light"]` claro), `relato.css`, `secciones.css`, `escena-3d.css` y `pulido.css`.
- **Utilidades**:
  - `web/sw.js` y `web/js/instalar.js`: caché red-primero y detección de nueva versión.
  - `scripts/grafo-modulos.mjs`: si cambias imports estáticos de inicio, regenera `<link rel="modulepreload">` en `web/index.html`. Un test lo comprueba.

## Reglas de trabajo

1. Todo dato que vaya a `innerHTML` pasa por `esc()` (`sec-comun.js`).
2. Iconos propios inline mediante `ico()` o `icoTxt()` (`iconos.js`), sin emojis en la interfaz.
3. Colores siempre con variables CSS y con valores coherentes en tema oscuro y claro.
4. Respetar `prefers-reduced-motion` tanto en CSS como en JS/3D.
5. Antes de entregar, ejecuta siempre `npm run lint && npm test`.
