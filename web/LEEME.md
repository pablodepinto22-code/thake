# Thake Studio · Carpeta `web/`

SPA estática sin build preparada para desplegar directamente en Cloudflare Pages.

## Vistas

1. **Inicio (`#inicio`)**: presentación del estudio con visor 3D interactivo, disciplinas, selección de trabajos y acceso rápido a presupuesto.
2. **Servicios (`#servicios`)**: pestañas para Producción audiovisual, Fotografía, Motion Graphics (2D/3D) y Piezas para redes, con entregables, proceso y preguntas frecuentes. Alias directos: `#produccion`, `#fotografia`, `#motion`, `#redes`.
3. **Trabajos (`#trabajos`)**: archivo filtrable por categoría y búsqueda en tiempo real, con fichas en ventana modal (`#modalProyecto`). Alias: `#portfolio`.
4. **Estudio (`#estudio`)**: historia de los dos hermanos en Madrid, enfoque, clientes y suscripción a recursos audiovisuales. Alias: `#quienes-somos`.
5. **Contacto (`#contacto`)**: configurador orientativo de proyecto (plazo y entregables) integrado con el formulario de contacto, teléfono, email y enlace directo a WhatsApp.
6. **Legal (`#legal`)**: Aviso legal, Política de privacidad, Política de cookies y Política de accesibilidad.

## Separación para futuros rediseños 3D

- Si cambias la **estética 2D**, toca `web/css/*.css` y `web/js/vista-*.js` sin tocar `datos.js`, `motor-estudio.js` ni `fondo-3d.js`.
- Si cambias o amplías la **escena 3D**, toca únicamente `web/js/escena-estudio.js` (geometría, shaders, luces) y los `PLANOS` / telemetría de `web/js/fondo-3d.js`.
- Si el dispositivo no soporta WebGL 2, tiene poca memoria, activa ahorro de datos o pide reducir movimiento, la web muestra automáticamente una versión estática de fondo sin errores ni bloqueos.
