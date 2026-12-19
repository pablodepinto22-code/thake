/* ==========================================================================
   DATOS DEL ESTUDIO · THAKE STUDIO (web/js/datos.js)
   Contenido real extraído de https://thakestudio.es/, estructurado para
   alimentar todas las vistas, el buscador ⌘K y futuros rediseños 3D.
   ========================================================================== */

export const ESTUDIO = {
  nombre: 'Thake Studio',
  subtitulo: 'Estudio audiovisual · Madrid',
  dominio: 'https://thakestudio.es',
  claim: 'Historias que se graban, se sienten y dejan marca.',
  bajada: 'Somos dos hermanos con base en Madrid. Transformamos ideas en campañas publicitarias, fotografía editorial, motion graphics y piezas para redes con ritmo, claridad y dirección cercana.',
  telefono: '+34 648 439 745',
  telefonoRaw: '34648439745',
  email: 'info@thakestudio.es',
  ciudad: 'Madrid, España',
  titularLegal: 'joshuakevinpillacacanchari',
  cifras: [
    { valor: '2', etiqueta: 'Hermanos al mando · trato directo' },
    { valor: '4', etiqueta: 'Disciplinas integradas en un estudio' },
    { valor: '4K', etiqueta: 'Entrega lista en 16:9, 9:16 y 1:1' },
    { valor: 'MAD', etiqueta: 'Base en Madrid y rodajes en exterior' }
  ],
  sectores: [
    'Marcas y publicidad',
    'Influencers y creadores',
    'Restauración y gastronomía',
    'Universidades y eventos',
    'Deporte y pádel',
    'Tecnología y retail'
  ]
};

export const PROCESO_ESTUDIO = [
  {
    numero: '01',
    titulo: 'Briefing vivo',
    texto: 'Preguntamos mucho para aterrizar objetivos, audiencias, canales y métricas clave antes de encender una cámara.'
  },
  {
    numero: '02',
    titulo: 'Guion y storyboard',
    texto: 'Cerramos concepto creativo, ritmo, referencias de luz, localizaciones y calendario para evitar cambios caros en set.'
  },
  {
    numero: '03',
    titulo: 'Rodaje o animación',
    texto: 'Equipos ágiles, dirección tranquila y precisión técnica en cámara, sonido, arte o diseño de movimiento 2D/3D.'
  },
  {
    numero: '04',
    titulo: 'Color y entrega',
    texto: 'Montaje iterativo con rondas claras de aprobación, etalonaje, mezcla y adaptaciones optimizadas para cada formato.'
  }
];

export const SERVICIOS = [
  {
    id: 'produccion',
    numero: '01',
    icono: 'camara',
    nombre: 'Producción audiovisual',
    corto: 'Spots, vídeo corporativo, branded content y eventos con dirección completa.',
    titulo: 'Producción audiovisual para marcas que buscan resultados',
    descripcion: 'Cuando buscas producción audiovisual en Madrid no necesitas un catálogo infinito: necesitas piezas con intención. Unimos creatividad y método para que cada plano conecte, convenza y convierta.',
    imagen: './img/produccion-set.jpg',
    imagenAlt: 'Rodaje publicitario con cámara de cine sobre travelling en plató oscuro',
    entregables: ['16:9 · Máster', '9:16 · Social', 'Color grading', 'Mezcla de audio', 'Guion y storyboard'],
    subservicios: [
      {
        titulo: 'Grabación de vídeo publicitario',
        texto: 'Spots y anuncios optimizados para retención desde los primeros segundos, con narrativa clara y llamada a la acción.'
      },
      {
        titulo: 'Concepto, guion y storyboard',
        texto: 'Workshops breves para afinar la propuesta de valor y dejar toda la pieza dibujada antes de entrar en set.'
      },
      {
        titulo: 'Rodaje, edición y postproducción',
        texto: 'Iluminación, sonido y arte alineados en rodaje, cerrados con montaje rítmico, color grading y versiones para pauta.'
      },
      {
        titulo: 'Vídeo corporativo e institucional',
        texto: 'Presentación de empresa, cultura y marca empleadora mostrando personas y contextos reales con estética cuidada.'
      },
      {
        titulo: 'Testimoniales y eventos',
        texto: 'Entrevistas ágiles, b-roll significativo y cobertura de eventos con narrativa propia en lugar de simples resúmenes.'
      },
      {
        titulo: 'Branded content',
        texto: 'Series y mini documentales de marca diseñados para entretener, aportar valor y sostener conversación real.'
      }
    ],
    faqs: [
      {
        q: '¿Qué incluye un proyecto estándar de publicidad?',
        a: 'Preproducción (idea, guion y storyboard), rodaje con equipo reducido, edición, color y sonido, además de versiones adaptadas para redes. Si necesitas locución o motion graphics, lo integramos.'
      },
      {
        q: '¿En cuánto tiempo se entrega un vídeo?',
        a: 'Depende de la complejidad y de las rondas de revisión. Trabajamos con un calendario acordado desde el primer día para llegar a tu lanzamiento sin sobresaltos.'
      },
      {
        q: '¿Podéis trabajar con material que ya tengo?',
        a: 'Sí. Auditamos tus grabaciones existentes y proponemos mejoras: re-edición, subtítulos, miniaturas y versiones verticales para exprimir su rendimiento.'
      },
      {
        q: '¿Cómo medimos resultados?',
        a: 'Definimos métricas desde el inicio (retención, clics o leads) y entregamos las piezas listas para testar en los distintos canales.'
      }
    ]
  },
  {
    id: 'fotografia',
    numero: '02',
    icono: 'foto',
    nombre: 'Fotografía',
    corto: 'Eventos, campañas publicitarias, graduaciones y producto con mirada editorial.',
    titulo: 'Fotografía editorial que capta cómo se siente el momento',
    descripcion: 'Transformamos tus visiones en imágenes sólidas que cuentan historias. Nos sumergimos en cada evento o campaña para captar no solo lo que ocurre, sino la atmósfera y el carácter de la marca.',
    imagen: './img/fotografia-editorial.jpg',
    imagenAlt: 'Objetivo fotográfico de formato medio iluminado con luz cálida de estudio',
    entregables: ['Alta resolución', 'Selección curada', 'Color editorial', 'Web y prensa', 'Licencia comercial'],
    subservicios: [
      {
        titulo: 'Campañas publicitarias',
        texto: 'Sesiones concebidas para transmitir los valores de tu marca con dirección de luz, estilismo limpio y coherencia visual.'
      },
      {
        titulo: 'Eventos corporativos y grandes citas',
        texto: 'Cobertura discreta y atenta para capturar ponencias, ambiente y detalles clave de la jornada.'
      },
      {
        titulo: 'Graduaciones y ámbito universitario',
        texto: 'Retratos y reportajes con energía cercana que conservan el recuerdo real del cierre de etapa.'
      },
      {
        titulo: 'Producto y gastronomía',
        texto: 'Composición precisa y textura realista para restaurantes, lanzamientos e e-commerce.'
      }
    ],
    faqs: [
      {
        q: '¿Qué tipo de sesiones cubrís en Madrid?',
        a: 'Desde campañas publicitarias y fotografía de producto hasta eventos corporativos, graduaciones y celebraciones especiales, tanto en estudio como en localización.'
      },
      {
        q: '¿Entregáis las fotos listas para web y redes?',
        a: 'Sí. Entregamos una galería seleccionada y revelada con color consistente en alta resolución y versiones ligeras listas para publicar.'
      }
    ]
  },
  {
    id: 'motion',
    numero: '03',
    icono: 'motion',
    nombre: 'Motion Graphics',
    corto: 'Animación 2D/3D, vídeos explicativos y spots con dirección de arte propia.',
    titulo: 'Motion Graphics (2D/3D) que no solo mueven el cursor: mueven decisiones',
    descripcion: 'Combinamos diseño, tipografía, iconografía y ritmo para explicar ideas complejas en segundos. Comunicación directa entre dos hermanos: decisiones ágiles, feedback honesto y cero burocracia.',
    imagen: './img/motion-escultura.jpg',
    imagenAlt: 'Escultura cinética 3D de cintas metálicas oscuras con aristas iluminadas en ámbar',
    entregables: ['1:1 · 9:16 · 16:9', 'Subtitulado', 'MP4 / H.264', 'ProRes opcional', 'Miniaturas y cortes'],
    subservicios: [
      {
        titulo: 'Animación 2D y 3D para campañas',
        texto: 'Vídeos explicativos y spots animados para publicidad digital diseñados para recordar el mensaje desde el primer frame.'
      },
      {
        titulo: 'Vídeos corporativos y de producto',
        texto: 'Piezas para presentaciones, onboarding, lanzamientos de producto y comunicación interna con total claridad.'
      },
      {
        titulo: 'Dirección de arte y narrativa visual',
        texto: 'Definición de estilo, paleta cromática y ritmo adaptados a sectores como tecnología, retail o educación.'
      },
      {
        titulo: 'Actualizaciones y versiones multipieza',
        texto: 'Reutilizamos la base animada para cambiar textos, idiomas o formatos sin rehacer el proyecto desde cero.'
      }
    ],
    faqs: [
      {
        q: '¿Cuáles son los tiempos de entrega en animación?',
        a: 'Para piezas de 30 a 60 segundos solemos movernos entre 2 y 4 semanas, según complejidad y revisiones. Si hay urgencia, planteamos un plan ajustado.'
      },
      {
        q: '¿Qué derechos de uso y formatos entregáis?',
        a: 'Entregamos archivos listos para web, redes y TV (1:1, 9:16 y 16:9), con licencias para los canales acordados y exportación en MP4/H.264 o ProRes si lo pides.'
      },
      {
        q: '¿Cómo funciona el proceso de feedback?',
        a: 'Incluimos rondas de comentarios en guion y storyboard, y una o dos rondas en animación para pulir con precisión sin eternizar el proyecto.'
      },
      {
        q: '¿Podéis adaptar piezas existentes?',
        a: 'Sí. Actualizamos gráficas, textos, idioma o proporciones para alargar el ciclo de vida de cada campaña.'
      }
    ]
  },
  {
    id: 'redes',
    numero: '04',
    icono: 'redes',
    nombre: 'Piezas para redes',
    corto: 'Reels, TikToks y colaboraciones con creadores pensados para retener y viralizar.',
    titulo: 'Contenido vertical con estética de cine y ritmo nativo de red',
    descripcion: 'Producimos y editamos piezas para Instagram, TikTok y YouTube en colaboración con marcas y creadores de contenido. El algoritmo premia lo humano y lo ágil; nosotros lo rodamos con criterio visual.',
    imagen: './img/redes-vertical.jpg',
    imagenAlt: 'Grabación de contenido vertical con estabilizador y monitor de campo en cafetería de Madrid',
    entregables: ['9:16 nativo', 'Ganchos de 3 s', 'Subtítulos dinámicos', 'Versiones A/B', 'Edición viral'],
    subservicios: [
      {
        titulo: 'Colaboraciones con influencers y marcas',
        texto: 'Piezas pensadas para encajar con la voz del creador y el objetivo comercial de la marca, como Pereira x LG o Casa del Libro.'
      },
      {
        titulo: 'Reels gastronómicos y lifestyle',
        texto: 'Rodajes ágiles en localización con luz cuidada, sonido envolvente y planos pensados para abrir apetito y generar guardados.'
      },
      {
        titulo: 'Edición para YouTube y clips cortos',
        texto: 'Ritmo de corte, diseño sonoro, subtítulos y adaptaciones verticales para multiplicar el alcance de cada vídeo largo.'
      },
      {
        titulo: 'Cobertura exclusiva de eventos digitales',
        texto: 'Producción rápida in situ lista para publicar mientras el evento sigue vivo en conversación.'
      }
    ],
    faqs: [
      {
        q: '¿Grabáis y editáis vosotros o solo editáis?',
        a: 'Hacemos tanto producción integral (guion, rodaje y montaje) como paquetes de postproducción y edición para creadores que ya graban su material.'
      },
      {
        q: '¿Qué proporciones y versiones entregáis?',
        a: 'Preparamos el máster vertical 9:16, versiones cortas para anuncios o stories y adaptaciones 1:1 o 16:9 cuando la campaña lo requiere.'
      }
    ]
  }
];

export const TRABAJOS = [
  {
    id: 'velada-del-ano',
    titulo: 'La Velada del Año',
    cliente: 'Evento digital · Participante',
    categoria: 'redes',
    anio: '2025',
    ratio: '9:16 · 16:9',
    duracion: 90,
    imagen: './img/produccion-set.jpg',
    resumen: 'Cobertura y creación de material audiovisual exclusivo en uno de los mayores eventos digitales de habla hispana.',
    detalle: 'Estuvimos presentes junto a uno de los participantes documentando la previa, el ritmo del backstage y las piezas exclusivas pensadas para publicación rápida en redes sociales.',
    entregables: ['Piezas exclusivas para redes', 'Cobertura in situ', 'Edición rápida', 'Fotografía de backstage'],
    destacado: true
  },
  {
    id: 'pereira-lg',
    titulo: 'Pereira × LG',
    cliente: 'LG · Creador',
    categoria: 'redes',
    anio: '2025',
    ratio: '9:16',
    duracion: 73,
    imagen: './img/redes-vertical.jpg',
    resumen: 'Pieza de marca para redes sociales que une humor, ritmo de creador e integración natural de producto.',
    detalle: 'Producción vertical orientada a retención y compartidos, cuidando el gancho de apertura, el audio limpio y la identidad visual de la campaña sin perder frescura.',
    entregables: ['Pieza vertical 01:13', 'Edición rítmica', 'Subtitulado nativo', 'Máster para pauta'],
    destacado: true
  },
  {
    id: 'flavia-casa-del-libro',
    titulo: 'Flavia Borjes × Casa del Libro',
    cliente: 'Casa del Libro',
    categoria: 'redes',
    anio: '2025',
    ratio: '9:16',
    duracion: 68,
    imagen: './img/fotografia-editorial.jpg',
    resumen: 'Branded content editorial en formato vertical con tono cercano y acabado cinematográfico.',
    detalle: 'Narrativa cálida centrada en la recomendación auténtica y la textura visual, diseñada para destacar en feed manteniendo coherencia con la voz de la marca.',
    entregables: ['Reel 01:08', 'Color editorial', 'Versión stories', 'Portada optimizada'],
    destacado: false
  },
  {
    id: 'spotahome',
    titulo: 'Spotahome',
    cliente: 'Spotahome',
    categoria: 'motion',
    anio: '2025',
    ratio: '16:9 · 1:1',
    duracion: 45,
    imagen: './img/motion-escultura.jpg',
    resumen: 'Pieza de motion graphics pensada para explicar valor de producto con síntesis y ritmo visual.',
    detalle: 'Dirección de arte, tipografía cinética y transiciones precisas para comunicar de un vistazo cómo funciona la plataforma en campañas digitales.',
    entregables: ['Animación 2D/3D', 'Guion visual', 'Adaptaciones 16:9 y 1:1', 'MP4/H.264'],
    destacado: true
  },
  {
    id: 'flairosol-batlle',
    titulo: 'Flairosol Batlle',
    cliente: 'Batlle',
    categoria: 'motion',
    anio: '2025',
    ratio: '16:9 · 9:16',
    duracion: 38,
    imagen: './img/motion-escultura.jpg',
    resumen: 'Spot animado de producto con foco en beneficios clave y consistencia de marca.',
    detalle: 'Construcción de gráficos en movimiento orientados a destacar las ventajas de uso en pocos segundos, preparados para reproducción con o sin sonido.',
    entregables: ['Spot animado', 'Storyboard', 'Versión subtitulada', 'Cortes para ads'],
    destacado: false
  },
  {
    id: 'master-horizon',
    titulo: 'Master Horizon',
    cliente: 'Producción publicitaria',
    categoria: 'produccion',
    anio: '2025',
    ratio: '16:9',
    duracion: 60,
    imagen: './img/produccion-set.jpg',
    resumen: 'Pieza principal de campaña con estética limpia, cámara controlada y etalonaje contrastado.',
    detalle: 'Desde la concepción y planificación del rodaje hasta la postproducción final de imagen y mezcla sonora, buscando una pieza atemporal.',
    entregables: ['Spot 16:9', 'Dirección de fotografía', 'Color grading', 'Mezcla estéreo'],
    destacado: false
  },
  {
    id: 'summer-sales',
    titulo: 'Summer Sales',
    cliente: 'Campaña digital',
    categoria: 'produccion',
    anio: '2025',
    ratio: '16:9 · 9:16',
    duracion: 30,
    imagen: './img/redes-vertical.jpg',
    resumen: 'Anuncio estacional ágil con enfoque directo en conversión y lectura rápida de oferta.',
    detalle: 'Montaje enérgico preparado para campañas pagadas con variaciones de inicio para optimizar el rendimiento en redes.',
    entregables: ['Anuncio 30 s', 'Variantes de hook', 'Subtítulos', 'Exportación social'],
    destacado: false
  },
  {
    id: 'abby4k-vertical',
    titulo: 'ABBY4K para Vertical',
    cliente: 'Adaptación multipantalla',
    categoria: 'produccion',
    anio: '2025',
    ratio: '9:16',
    duracion: 48,
    imagen: './img/produccion-set.jpg',
    resumen: 'Reencuadre y montaje cinematográfico nativo en vertical sin perder fuerza visual.',
    detalle: 'Adaptación de metraje 4K al lenguaje 9:16 preservando ritmo narrativo, detalle óptico y lectura limpia en pantalla de móvil.',
    entregables: ['Máster 9:16 4K', 'Diseño sonoro', 'Etalonaje'],
    destacado: false
  },
  {
    id: 'mujer-cansada',
    titulo: 'Mujer cansada',
    cliente: 'Pieza narrativa',
    categoria: 'produccion',
    anio: '2025',
    ratio: '16:9',
    duracion: 55,
    imagen: './img/fotografia-editorial.jpg',
    resumen: 'Historia corta centrada en la emoción real y la contención visual.',
    detalle: 'Trabajo de atmósfera, interpretación natural y luz contenida para conectar con el espectador desde el silencio y el ritmo.',
    entregables: ['Pieza narrativa', 'Sonido directo', 'Color cinematográfico'],
    destacado: false
  },
  {
    id: 'padel-restauracion-eventos',
    titulo: 'Pádel, gastronomía y graduaciones',
    cliente: 'Marcas y universidades en Madrid',
    categoria: 'fotografia',
    anio: '2025',
    ratio: '3:2 · 4:5',
    duracion: 0,
    imagen: './img/fotografia-editorial.jpg',
    resumen: 'Cobertura fotográfica transversal para marcas deportivas, restaurantes y eventos universitarios.',
    detalle: 'Nuestra versatilidad nos permite pasar de una campaña de pádel en exterior a una graduación universitaria o un reportaje gastronómico manteniendo coherencia de luz y color.',
    entregables: ['Galería curada', 'Retoque editorial', 'Formatos prensa y redes'],
    destacado: false
  }
];

export const CATEGORIAS_TRABAJOS = [
  { id: 'todas', nombre: 'Todas' },
  { id: 'produccion', nombre: 'Producción' },
  { id: 'fotografia', nombre: 'Fotografía' },
  { id: 'motion', nombre: 'Motion 2D/3D' },
  { id: 'redes', nombre: 'Redes' }
];

export const LEGAL_SECCIONES = [
  {
    id: 'aviso-legal',
    nombre: 'Aviso legal',
    html: `
      <h2>Aviso legal</h2>
      <p>Este sitio web pertenece a <strong>Thake Studio</strong> (${ESTUDIO.titularLegal}), estudio audiovisual con base en Madrid, España.</p>
      <h3>Contacto general</h3>
      <ul>
        <li>Teléfono: ${ESTUDIO.telefono}</li>
        <li>Correo electrónico: ${ESTUDIO.email}</li>
        <li>Web oficial: ${ESTUDIO.dominio}</li>
      </ul>
      <h3>Propiedad intelectual</h3>
      <p>Quedan reservadas las imágenes, vídeos, diseños, textos y código del sitio. No se permite su reproducción o uso comercial sin autorización expresa de su titular.</p>
      <h3>Legislación aplicable</h3>
      <p>La relación entre el usuario y el titular se rige por la normativa vigente en territorio español.</p>
    `
  },
  {
    id: 'privacidad',
    nombre: 'Privacidad',
    html: `
      <h2>Política de privacidad</h2>
      <p>Tratamos los datos facilitados a través de nuestros canales de contacto conforme al Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).</p>
      <h3>Finalidad y base legal</h3>
      <p>Los datos del formulario de contacto y la suscripción a recursos audiovisuales se emplean únicamente para responder solicitudes de presupuesto, resolver dudas o enviar contenido solicitado de forma expresa.</p>
      <h3>Derechos del usuario</h3>
      <p>Puedes ejercer tus derechos de acceso, rectificación, supresión, limitación y oposición escribiendo a ${ESTUDIO.email}. La autoridad de control en España es la Agencia Española de Protección de Datos (aepd.es).</p>
    `
  },
  {
    id: 'cookies',
    nombre: 'Cookies',
    html: `
      <h2>Política de cookies</h2>
      <p>Esta nueva arquitectura prioriza la privacidad y funciona sin rastreadores publicitarios ni cookies de terceros por defecto.</p>
      <h3>Almacenamiento local técnico</h3>
      <ul>
        <li><strong>Preferencia de tema:</strong> recuerda si usas el modo oscuro o claro (<code>thake-tema</code>).</li>
        <li><strong>Preferencia 3D:</strong> recuerda si desactivas el fondo 3D (<code>thake-3d-off</code>) y controla el rendimiento gráfico en tu dispositivo.</li>
        <li><strong>Cortinilla de sesión:</strong> evita repetir la intro en la misma visita (<code>thake-intro</code>).</li>
      </ul>
      <p>Puedes borrar estos datos en cualquier momento desde la configuración de tu navegador.</p>
    `
  },
  {
    id: 'accesibilidad',
    nombre: 'Accesibilidad',
    html: `
      <h2>Política de accesibilidad</h2>
      <p>Trabajamos para que el contenido de Thake Studio sea accesible conforme a las pautas WCAG y la norma UNE-EN 301 549:2022.</p>
      <h3>Medidas incorporadas</h3>
      <ul>
        <li>Navegación completa por teclado, enlace «Saltar al contenido» y foco visible.</li>
        <li>Respeto automático a la preferencia del sistema de reducir movimiento (<code>prefers-reduced-motion</code>).</li>
        <li>Contraste cuidado tanto en modo oscuro como en modo claro, y opción de apagar la escena 3D en un clic.</li>
      </ul>
      <p>Si detectas cualquier barrera de acceso, escríbenos a ${ESTUDIO.email}.</p>
    `
  }
];
