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

## Idea visual

La web es el plató donde se fotografía la cámara: papel de fondo continuo, encendido (tema claro) o apagado (tema oscuro). El único acento es la cinta de marcas (`--cinta`): va siempre como relleno con texto oscuro encima, nunca como color de texto. Cada página lleva un solo trozo de cinta en el titular (`.titulo-seccion .enfasis`). Sin preferencia guardada, el tema sigue al sistema.

Una única familia, Archivo (`fonts/archivo.woff2`, variable, recortada a peso 400–800 y ancho 100–125): titulares en ancho expandido y texto en ancho normal.

Los proyectos se muestran en su formato real. `--r` es la proporción de la pieza y las filas (`.galeria-formatos`) reparten el ancho para que todas tengan la misma altura sin recortar.

## Cámara

- En Inicio, arrastra la cámara en horizontal o usa las flechas con el control de giro seleccionado. El scroll alinea el objetivo, lo atraviesa y abre el diafragma hasta llegar al papel de la página. Entre secciones, el diafragma se cierra y se abre.
- El modo estático se activa con movimiento reducido, ahorro de datos, falta de WebGL 2 o rendimiento insuficiente. El 3D se carga cuando la página ya está lista.
- `js/fondo-3d.js`: `ESTACIONES_CAMARA` define la posición de cada vista y `calcularTrayectoriaCamara` interpola los viajes.
- `js/escena-estudio.js`: lee el modelo y calcula los reflejos con los mismos paneles de luz que Blender.

### Coreografía

- **Portada:** un solo avance, suavizado con un muelle en `app.js` (`portada`), mueve cámara, rótulo y textos.
- **Entre secciones:** `transito.js`. El lienzo 3D pasa por encima de la página (`viajando-camara`) y el diafragma es un agujero transparente; el contenido se cambia con las palas cerradas. El reloj avanza por fotogramas, así que montar una página pesada no provoca saltos. Sin 3D, `corte2D` dibuja el mismo gesto con la misma curva (`calcularCorte`).
- **Móvil:** entre pestañas se sale por el objetivo, la cámara gira y se vuelve a entrar por él (`calcularPaseo`). En reposo gira sola y sigue la inclinación del teléfono. Sin 3D, `imagen-viva.js` hace el mismo viaje con la foto.
- **Caché:** el modelo, las texturas y las imágenes de la cámara llevan `?v=` con la versión publicada. Sin eso, el código nuevo podía recibir un modelo antiguo y el 3D no arrancaba.
- **Morphing:** filtros, disposiciones y ficha de proyecto usan View Transitions si el navegador las admite.
- **Luces:** al cambiar de tema en la portada, `avanzarLuces` apaga un plató y enciende el otro. Con el plató apagado, el puntero lleva una linterna.
- **Mecánica:** `giro` en el modelo separa anillo de foco, anillo de diafragma y piñón del motor, que engranan. La pantalla del operador se dibuja en directo y el botón REC abre el showreel.
- Fuera de la portada la escena no se dibuja. Todo se omite con `prefers-reduced-motion`.

### Rehacer la cámara

Todo sale de `scripts/camara/` con Blender como módulo de Python (`pip install bpy numpy pillow`, probado con 5.3):

- `modelo.py`: geometría. `escena.py`: materiales y luces de los dos platós.
- `exportar.py <fuente> <fuente-ancha> web/img/camara`: malla, luz horneada y sombra (unos 4 min).
- `fijas.py <fuente> <fuente-ancha> web/img/camara claro|oscuro`: imágenes de carga, con el encuadre de `ESTACIONES_CAMARA.inicio` (unos 4 min cada una).

Las fuentes son TTF estáticas de Archivo (peso 600 y ancho 100; peso 700 y ancho 115). Si cambia la geometría, los materiales, las luces o el encuadre, hay que rehacer ambas cosas para que la imagen de carga y el 3D coincidan. `three-camara.min.js` se genera con `esbuild scripts/camara/three-entrada.js --bundle --format=esm --minify` sobre three 0.170.

## Contenido de thakestudio.es

La portada, la biografía, las cuatro disciplinas, las preguntas frecuentes y el catálogo están en `js/datos.js`. Las fotos y las carátulas están en `img/thake/`. El reproductor de `js/medios.js` carga Vimeo al solicitar la reproducción. El vídeo de Pereira en La Velada y la ficha Master Horizon de la web de origen comparten el mismo enlace.

`js/documentos.js` contiene los textos de las cuatro páginas legales. La identificación fiscal, el domicilio y los datos de contacto particulares se consultan en las páginas originales enlazadas. La tabla de accesibilidad conserva sus cuatro columnas. Los documentos se descargan bajo demanda.

Las solicitudes de contacto se preparan en el navegador para enviarlas por correo o WhatsApp. La suscripción abre una solicitud por correo. El sitio estático no registra altas ni envía datos automáticamente a WordPress.
