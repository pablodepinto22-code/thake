# Thake Studio · Carpeta `web/`

SPA estática sin build preparada para desplegar directamente en Cloudflare Pages.

## Vistas

1. **Inicio (`#inicio`)**: presentación del estudio con visor 3D interactivo, disciplinas, selección de trabajos y acceso rápido a presupuesto.
2. **Servicios (`#servicios`)**: pestañas para Producción audiovisual, Fotografía, Motion Graphics (2D/3D) y Piezas para redes, con entregables, proceso y preguntas frecuentes. Alias directos: `#produccion`, `#fotografia`, `#motion`, `#redes`.
3. **Trabajos (`#trabajos`)**: archivo filtrable por categoría y búsqueda en tiempo real, con fichas en ventana modal (`#modalProyecto`). Alias: `#portfolio`.
4. **Estudio (`#estudio`)**: historia de los dos hermanos en Madrid, enfoque, clientes y suscripción a recursos audiovisuales. Alias: `#quienes-somos`.
5. **Contacto (`#contacto`)**: configurador orientativo de proyecto (plazo y entregables) integrado con el formulario de contacto, teléfono, email y enlace directo a WhatsApp.
6. **Legal (`#legal`)**: Aviso legal, Política de privacidad, Política de cookies y Política de accesibilidad.

## Navegación móvil

Hasta 1024 px, el botón **Menú** de la cabecera abre un índice a pantalla completa con cinco secciones, el showreel, el buscador y accesos al modo 3D y al contenido legal. Al girar el móvil, el contenido se distribuye en dos columnas. El diálogo nativo se cierra con **Cerrar**, con Escape o al elegir un destino. Se genera en `js/menu-movil.js` y usa versiones ligeras de las fotos de Thake en `img/menu/`.

## Cámara, movimiento y tipografías

- En Inicio, arrastra la cámara en horizontal o usa las flechas del teclado con el control de giro seleccionado. Pulsa el icono de giro para volver al encuadre inicial. El desplazamiento vertical alinea el objetivo y abre el diafragma.
- El botón 3D alterna entre WebGL y la imagen del modelo en `img/camara-3d.webp`. El modo estático se activa también con movimiento reducido, ahorro de datos, falta de WebGL 2 o rendimiento insuficiente.
- `js/escena-estudio.js` construye la geometría, los materiales y las luces. El cuerpo y el objetivo comparten un único material físico (`material()`, presets en `MATERIALES`): reflejan un plató procedural (softbox, tiras de luz, techo y dos contraluces naranjas), con fresnel, rugosidad, microtextura de chorreado, cepillado circular en el objetivo y curva fílmica ACES. Para cambiar el aspecto se ajustan los presets o las luces de `entorno()` e `irradiancia()`.
- `img/camara-3d.webp` y sus variantes en `img/formatos/camara-*.webp` son un render de esa misma escena (tema oscuro, portada sin desplazar, giro 0) recortado al rectángulo de `.encuadre-camara` con fondo transparente. Si cambian los materiales o la geometría, hay que volver a generarlas para que la imagen de carga y el 3D coincidan. En `js/fondo-3d.js`, `ESTACIONES_CAMARA` define las posiciones de cada vista y `calcularTrayectoriaCamara` interpola los viajes. El encuadre inicial sigue las medidas de `.encuadre-camara` en `css/escena-3d.css`.
- Las fuentes WOFF2 y sus licencias están en `fonts/`. En `css/base.css` se asignan Big Shoulders Display a los titulares, Space Grotesk al texto y los controles, y JetBrains Mono a la numeración y los indicadores de cámara.

## Contenido de thakestudio.es

La portada, la biografía, las cuatro disciplinas, las preguntas frecuentes y el catálogo están en `js/datos.js`. Las fotos y las carátulas están en `img/thake/`. El reproductor de `js/medios.js` carga Vimeo al solicitar la reproducción. El vídeo de Pereira en La Velada y la ficha Master Horizon de la web de origen comparten el mismo enlace.

`js/documentos.js` contiene los textos de las cuatro páginas legales. La identificación fiscal, el domicilio y los datos de contacto particulares se consultan en las páginas originales enlazadas. La tabla de accesibilidad conserva sus cuatro columnas. Los documentos se descargan bajo demanda.

Las solicitudes de contacto se preparan en el navegador para enviarlas por correo o WhatsApp. La suscripción abre una solicitud por correo. El sitio estático no registra altas ni envía datos automáticamente a WordPress.
