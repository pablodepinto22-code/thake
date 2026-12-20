/* ==========================================================================
   DATOS DEL ESTUDIO · THAKE STUDIO (web/js/datos.js)
   Contenido real extraído de https://thakestudio.es/, estructurado para
   alimentar todas las vistas, el buscador ⌘K y futuros rediseños 3D.
   ========================================================================== */

export const ESTUDIO = {
  nombre: 'Thake Studio',
  subtitulo: 'Estudio audiovisual · Madrid',
  dominio: 'https://thakestudio.es',
  claim: 'Desde Madrid, producimos campañas, videoclips y contenido para creadores. También hacemos fotografía y animación 2D y 3D.',
  bajada:
    'Somos dos hermanos con base en Madrid. Transformamos ideas en campañas publicitarias, fotografía editorial, motion graphics y piezas para redes con ritmo, claridad y dirección cercana.',
  telefono: '+34 648 439 745',
  telefonoRaw: '34648439745',
  email: 'info@thakestudio.es',
  ciudad: 'Madrid, España',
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
    texto:
      'Preguntamos mucho para aterrizar objetivos, audiencias, canales y métricas clave antes de encender una cámara.'
  },
  {
    numero: '02',
    titulo: 'Guion y storyboard',
    texto:
      'Cerramos concepto creativo, ritmo, referencias de luz, localizaciones y calendario para evitar cambios caros en set.'
  },
  {
    numero: '03',
    titulo: 'Rodaje o animación',
    texto:
      'Equipos ágiles, dirección tranquila y precisión técnica en cámara, sonido, arte o diseño de movimiento 2D/3D.'
  },
  {
    numero: '04',
    titulo: 'Color y entrega',
    texto:
      'Montaje iterativo con rondas claras de aprobación, etalonaje, mezcla y adaptaciones optimizadas para cada formato.'
  }
];

export const PRESENTACION = [
  'Trabajamos desde Madrid. En Thake, los dos hermanos que preparan el guion contigo también están en el rodaje y en la sala de montaje.',
  'Hemos trabajado con creadores como Flavia en la campaña de Casa del Libro y con artistas como Jenn Ríos en el videoclip de «Mujer cansada».',
  'Hay proyectos que empiezan en una mesa de dibujo. En la pieza de Spotahome usamos animación para explicar cómo funciona el producto.',
  'En estas fotos puedes ver qué ocurre entre tomas, desde la primera claqueta hasta la revisión del encuadre en el monitor.'
];

export const BIOGRAFIA = [
  'Empezamos grabando juntos y hoy dirigimos Thake Studio en Madrid. En la primera conversación acordamos qué tiene que contar la pieza y dónde se va a ver.',
  'Para La Velada del Año V documentamos la preparación de Pereira. En su colaboración con LG, el reto era integrar un producto en una pieza de humor para redes.',
  'Un rodaje de producto pide otro ritmo. En los vídeos para restaurantes trabajamos la luz, la textura y el movimiento de cada plato. También cubrimos graduaciones universitarias y campañas de pádel.',
  'En montaje adaptamos el material a su destino. Trabajamos con vídeo horizontal para YouTube, cortes verticales para redes y versiones cuadradas para campañas.'
];

// encuadre: punto de recorte en las tiras 3:4. soloGaleria: la foto ya corta
// una cara en origen, así que solo aparece completa en la galería ampliada.
export const FOTOS = [
  {
    imagen: './img/thake/adr06909.jpg',
    alt: 'Comprobación de imagen en el monitor de cámara',
    encuadre: '100% 50%'
  },
  {
    imagen: './img/thake/adr03214.jpg',
    alt: 'Operadora con el equipo de cámara en una terraza'
  },
  {
    imagen: './img/thake/adr03164.jpg',
    alt: 'Rodaje en un plató con público',
    encuadre: '50% 100%'
  },
  {
    imagen: './img/thake/adr06788.jpg',
    alt: 'Plano de un actor desde el monitor de la cámara'
  },
  {
    imagen: './img/thake/adr06814.jpg',
    alt: 'Actriz en un restaurante, bajo la luz del decorado'
  },
  {
    imagen: './img/thake/adr05237.jpg',
    alt: 'Claqueta frente al objetivo en un rodaje de interior',
    soloGaleria: true
  },
  {
    imagen: './img/thake/adr03245.jpg',
    alt: 'Preparación de una escena en una azotea'
  },
  {
    imagen: './img/thake/adr05090.jpg',
    alt: 'Preparación de sonido en el set',
    soloGaleria: true
  },
  {
    imagen: './img/thake/adr06656.jpg',
    alt: 'Seguimiento del rodaje en el monitor',
    encuadre: '50% 0%'
  },
  {
    imagen: './img/thake/adr06666.jpg',
    alt: 'Ajuste de la cámara en un interior'
  },
  {
    imagen: './img/thake/adr06681.jpg',
    alt: 'Maquillaje antes de entrar en escena'
  },
  {
    imagen: './img/thake/adr06741.jpg',
    alt: 'El equipo de cámara revisa el encuadre',
    soloGaleria: true
  },
  {
    imagen: './img/thake/adr06847.jpg',
    alt: 'Operador con una cámara de cine en el restaurante'
  },
  {
    imagen: './img/thake/adr09053.jpg',
    alt: 'Detalle de una pantalla de cámara en la oscuridad'
  },
  {
    imagen: './img/thake/adr09177.jpg',
    alt: 'Preparación de la iluminación de una entrevista'
  },
  {
    imagen: './img/thake/img_1872.jpeg',
    alt: 'Primer plano de un rodaje en un comercio',
    soloGaleria: true
  },
  {
    imagen: './img/thake/img_1874.jpeg',
    alt: 'Equipo de producción en un establecimiento de telefonía',
    encuadre: '30% 50%'
  },
  {
    imagen: './img/thake/img_4437.jpeg',
    alt: 'El equipo en el decorado del videoclip de Jenn Ríos',
    soloGaleria: true
  },
  {
    imagen: './img/thake/img_4438.jpeg',
    alt: 'Rodaje del videoclip de Mujer cansada',
    encuadre: '25% 50%'
  },
  {
    imagen: './img/thake/img_7480.jpeg',
    alt: 'El equipo reunido después del rodaje'
  },
  {
    imagen: './img/thake/adr09058.jpg',
    alt: 'Claqueta iluminada sobre fondo oscuro'
  },
  {
    imagen: './img/thake/videographer.jpg',
    alt: 'Operador de cámara en exteriores'
  }
];

export const SHOWREEL = {
  titulo: 'Thake Studio · Showreel',
  vimeo: 1126764368,
  imagen: './img/thake/1126764368.jpg',
  duracion: 26,
  ratio: '16:9'
};

export const SERVICIOS = [
  {
    id: 'produccion',
    numero: '01',
    icono: 'camara',
    nombre: 'Producción audiovisual',
    corto: 'Spots, vídeo corporativo, branded content y eventos con dirección completa.',
    titulo: 'Producción audiovisual en Madrid',
    descripcion:
      'Cuando buscas producción audiovisual en Madrid no necesitas un catálogo infinito: necesitas resultados. En Thake Studio, dos hermanos al mando, vivimos la imagen desde dentro. Unimos creatividad y método para que tu marca conecte, convenza y convierta. Somos productora audiovisual y agencia de vídeo especializada en marketing de contenidos con una idea sencilla: cada plano debe mover a la acción. Si quieres realización de vídeos que generen negocio, estás en casa.',
    imagen: './img/thake/adr05237.jpg',
    imagenAlt: 'Claqueta frente al objetivo en un rodaje de interior',
    entregables: ['16:9 · Máster', '9:16 · Social', 'Color grading', 'Mezcla de audio', 'Guion y storyboard'],
    subservicios: [
      {
        titulo: 'Servicios de producción audiovisual para marcas y empresas',
        resumen: 'Vídeos para lanzamientos y campañas de empresa.',
        texto:
          'Diseñamos servicios de producción audiovisual para empresas que aterrizan objetivos de negocio en piezas concretas: desde paquetes de vídeo para lanzamientos de producto hasta contenidos para embudos de venta. Trabajamos con una estrategia audiovisual que ordena mensajes, tono y audiencias; así, cada clip tiene un porqué y cada entrega un impacto medible.'
      },
      {
        titulo: 'Grabación de vídeo publicitario',
        resumen: 'Spots y anuncios adaptados al canal de publicación.',
        texto:
          'La publicidad exige ritmo y claridad. Aquí cruzamos narrativa y performance para producción de spot publicitario y anuncios en vídeo optimizados para redes sociales. Medimos retención, los primeros segundos y el call to action para que tus anuncios de vídeo destaquen en el scroll. En Madrid o en localizaciones cercanas lo resolvemos con equipos ágiles y un plan de rodaje realista. Resultado: piezas que se ven, se entienden y se recuerdan.'
      },
      {
        titulo: 'Concepto creativo, guion y storyboard',
        resumen: 'Del primer guion al dibujo de cada plano.',
        texto:
          'Nada se graba sin una idea sólida. Empezamos con workshops breves para afinar propuesta de valor y tono; de ahí pasamos al desarrollo de guion para anuncio de producto y al storyboard para campaña de video marketing. Este paso acelera decisiones, reduce cambios y enfoca lo importante. Aquí vive la creatividad publicitaria que diferencia a tu marca: pocas palabras, imágenes nítidas y un mensaje sin dudas. Todo queda claro antes de encender la cámara; eso ahorra tiempo y presupuesto.'
      },
      {
        titulo: 'Rodaje, edición y postproducción',
        resumen: 'Imagen, sonido y montaje hasta la copia final.',
        texto:
          'En set dirigimos con calma y precisión. Iluminación, sonido y arte reman en la misma dirección para que el montaje fluya. Cerramos con edición profesional para spot publicitario, color grading y mezcla de audio para anuncios y, cuando suma, motion graphics y postproducción de detalle. Entregamos versiones adaptadas a formatos y duraciones, listas para pauta y redes, sin fricciones técnicas. Lo complejo, en simple.'
      },
      {
        titulo: 'Grabación de vídeo corporativo',
        resumen: 'Vídeos para presentar equipos y explicar procesos.',
        texto:
          'Si tu reto es presentar la empresa, humanizar procesos o explicar un servicio, apostamos por vídeo corporativo para presentación de empresa y vídeo para comunicación interna. Cuidamos identidad de marca y tono institucional para que la pieza informe, inspire y alinee equipos. Objetivo: que el vídeo trabaje por ti durante meses, no días.'
      },
      {
        titulo: 'Vídeo institucional y de marca empleadora',
        resumen: 'La cultura de la empresa contada desde dentro.',
        texto:
          'Convertimos tus valores en relato visual: vídeo institucional para presentación de empresa con foco en cultura, impacto y propósito. Para marca empleadora, mostramos personas reales, contextos reales y expectativas claras: el talento detecta rápido lo auténtico. Así se construye reputación corporativa de dentro hacia fuera.'
      },
      {
        titulo: 'Testimoniales, casos de éxito y eventos',
        resumen: 'Entrevistas y planos de apoyo para dar contexto.',
        texto:
          'Nada vende mejor que un cliente satisfecho. Diseñamos video testimonial con entrevistas ágiles y b-roll significativo; además, realizamos cobertura audiovisual de eventos de empresa con narrativa clara, no solo resúmenes. Preparamos guías de preguntas que evitan respuestas vacías y elevan la credibilidad.'
      },
      {
        titulo: 'Branded content / contenido de marca que conecta',
        resumen: 'Series para redes a partir de una idea de marca.',
        texto:
          'El algoritmo premia lo útil y lo humano. Creamos series de contenido de marca para redes sociales que sostienen conversación y autoridad; si la historia lo pide, producimos mini documental de marca para profundizar. Es contenido que entretiene, enseña y, de paso, vende sin forzar. Aquí muchas marcas tropiezan: invierten en piezas bonitas que no generan interacción. Nuestra respuesta: valor primero, formato después.'
      },
      {
        titulo: '¿Por qué Thake Studio?',
        resumen: 'Localizaciones y permisos para rodar en Madrid.',
        texto:
          'Somos de Madrid y conocemos sus ritmos, permisos y espacios. Pero lo que más valoran nuestros clientes es la escucha: traducimos metas de negocio en decisiones creativas. Hemos trabajado con marcas, universidades e influencers; esa mezcla nos permite adaptar lenguaje y formato a cada sector. Nuestro sello: historias que emocionan, procesos claros y entregas a tiempo. Menos ego, más resultados.'
      }
    ],
    faqs: [
      {
        q: '¿Qué incluye un proyecto estándar de publicidad?',
        a: 'Preproducción (idea, guion y storyboard), rodaje con equipo reducido, edición, color y sonido, además de versiones para redes. Si necesitas locución o motion graphics, lo añadimos.'
      },
      {
        q: '¿En cuánto tiempo se entrega un vídeo?',
        a: 'Depende de la complejidad y de las rondas de revisión. Con un calendario acordado, priorizamos timings realistas para que llegues al lanzamiento sin sobresaltos.'
      },
      {
        q: '¿Podéis trabajar con material que ya tengo?',
        a: 'Sí. Auditamos lo existente y proponemos mejoras: re-edición, subtítulos, thumbnails y versiones verticales para optimizar rendimiento.'
      },
      {
        q: '¿Cómo medimos resultados?',
        a: 'Definimos métricas desde el inicio (retención, clics, leads). Entregamos piezas y una guía de video marketing para exprimirlas.'
      }
    ],
    proceso: [
      'Briefing claro (objetivos, audiencias, KPIs)',
      'Preproducción con calendario, localizaciones y casting',
      'Rodaje con plan realista y margen para imprevistos.',
      'Montaje iterativo con flujo de aprobación y revisiones de vídeo en plazos cerrados.'
    ],
    introProceso: 'Trabajamos con una metodología de proyectos audiovisuales pensada para no perderte:',
    tituloProceso: 'Nuestro proceso: briefing, preproducción, rodaje y entrega'
  },
  {
    id: 'fotografia',
    numero: '02',
    icono: 'foto',
    nombre: 'Fotografía',
    corto: 'Eventos, campañas publicitarias, graduaciones y producto con mirada editorial.',
    titulo: 'Fotografía editorial que capta cómo se siente el momento',
    descripcion:
      'En Thake Studio, transformamos tus visiones en imágenes cautivadoras que narran historias imborrables. Desde eventos hasta campañas publicitarias, nuestro objetivo es que cada fotografía transmita la emoción y el mensaje que deseas compartir.',
    imagen: './img/thake/adr06814.jpg',
    imagenAlt: 'Actriz en un restaurante, bajo la luz del decorado',
    entregables: ['Alta resolución', 'Selección curada', 'Color editorial', 'Web y prensa', 'Licencia comercial'],
    subservicios: [
      {
        titulo: 'Campañas publicitarias',
        resumen: 'Luz y estilismo al servicio de la campaña.',
        texto:
          'Sesiones concebidas para transmitir los valores de tu marca con dirección de luz, estilismo limpio y coherencia visual.'
      },
      {
        titulo: 'Eventos corporativos y grandes citas',
        resumen: 'Ponentes, público y detalles de la jornada.',
        texto: 'Cobertura discreta y atenta para capturar ponencias, ambiente y detalles clave de la jornada.'
      },
      {
        titulo: 'Graduaciones y ámbito universitario',
        resumen: 'Retratos y reportajes de fin de curso.',
        texto: 'Retratos y reportajes con energía cercana que conservan el recuerdo real del cierre de etapa.'
      },
      {
        titulo: 'Producto y gastronomía',
        resumen: 'Texturas y composición para carta y tienda online.',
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
    ],
    parrafos: [
      'Nos apasiona buscar la mejor forma de representar visualmente los valores y productos de nuestros clientes. Trabajamos con marcas de diferentes sectores, adaptándonos a las necesidades específicas de cada proyecto y asegurando que cada imagen tenga un impacto indeleble en su audiencia.',
      'En Thake Studio, entendemos la importancia de cada ocasión, ya sea una graduación, una boda, o un evento corporativo a gran escala. Por eso, nos enfocamos en captar no solo lo que sucede, sino cómo se siente.',
      'Nuestro equipo se sumerge completamente en el entorno, interactuando con los asistentes y observando atentamente para identificar esos instantes mágicos que cuentan la historia de la jornada. Te invitamos a descubrir cómo nuestras imágenes pueden convertir cada evento en una memoria imborrable, llena de vida y emoción.'
    ]
  },
  {
    id: 'motion',
    numero: '03',
    icono: 'motion',
    nombre: 'Motion Graphics',
    corto: 'Animación 2D/3D, vídeos explicativos y spots con dirección de arte propia.',
    titulo: 'Motion Graphics',
    descripcion:
      'En Thake Studio convertimos ideas en piezas de motion graphics que no solo mueven el cursor: mueven decisiones. Somos dos hermanos con base en Madrid y una sana obsesión por contar historias que dejan huella. Si buscas un estudio de motion graphics para marcas o servicios de animación para empresas, aquí vas a encontrar proceso claro, comunicación cercana y resultados que se quedan en la memoria —y se notan en la conversión.',
    imagen: './img/thake/1126127460.jpg',
    imagenAlt: 'Animación de flores y cactus de Flairosol Batlle',
    entregables: ['1:1 · 9:16 · 16:9', 'Subtitulado', 'MP4 / H.264', 'ProRes opcional', 'Miniaturas y cortes'],
    subservicios: [
      {
        titulo: 'Servicios de Motion Graphics (2D/3D), vídeos explicativos y spots animados',
        resumen: 'Animación para campañas y vídeos explicativos.',
        texto:
          'Damos forma a campañas con animación 2D y 3D, vídeos explicativos y spots animados para publicidad digital. Imaginamos, diseñamos y animamos con un objetivo: que tu mensaje se entienda y se recuerde. Nuestro enfoque va más allá de lo estético; buscamos emociones reales que encajen con tu audiencia y con los objetivos del proyecto, desde awareness hasta performance.'
      },
      {
        titulo: 'Creamos vídeos animados corporativos, sociales y para producto',
        resumen: 'Piezas para presentar productos y formar equipos.',
        texto:
          'Desarrollamos vídeos animados corporativos para presentaciones, onboarding o comunicación interna; piezas ágiles para redes sociales y contenidos de branded content que aportan coherencia a tu marca. Si vas a un lanzamiento de producto, construimos el guion visual que despeja dudas y acelera la decisión. La idea: menos ruido, más claridad y una narrativa que no se olvida.'
      },
      {
        titulo: 'Dirección de arte para animaciones: estilo, color y narrativa',
        resumen: 'Color, formas y ritmo para cada secuencia.',
        texto:
          'La diferencia entre un vídeo bonito y uno que conecta está en la dirección de arte. Definimos estilo visual, paletas de color y ritmo narrativo para que cada segundo sume. Nuestro trabajo en identidad visual y storytelling se adapta a tu sector —educación, retail, tecnología— y se nota en la consistencia de la campaña, del primer frame al último.'
      },
      {
        titulo: '¿Qué es Motion Graphics y cuándo usarlo?',
        resumen: 'Recursos gráficos para explicar ideas complejas.',
        texto:
          'Los gráficos en movimiento combinan diseño, tipografía, iconografía y ritmo para explicar ideas complejas sin perder atención. Úsalo cuando necesites comunicación visual clara: explicar un servicio, resumir un informe, presentar una app o formar a equipos. ¿La diferencia entre motion graphics y animación tradicional? Aquí prima la síntesis y la información; es el formato ideal para marketing y formación donde cada mensaje debe caer de pie.'
      },
      {
        titulo: 'Beneficios para tu marca · más recuerdo, más conversión, menos coste de producción',
        resumen: 'Cómo asociar el mensaje a una imagen de marca.',
        texto:
          'Un buen vídeo animado puede mejorar el recall porque asocia concepto y emoción en segundos. También impulsa la tasa de conversión al reducir fricción: cuando la gente entiende, decide. Y, frente a grandes rodajes, el motion graphics aporta flexibilidad y control de costes: puedes actualizar textos, iconos o idiomas sin rehacerlo todo. Resultado: más impacto, menos dolor de cabeza.'
      },
      {
        titulo: 'Entregables y formatos listos para web, redes y TV',
        resumen: 'Formatos de pantalla, subtítulos y exportación.',
        texto:
          'Te damos archivos listos para web, redes y TV: 1:1, 9:16, 16:9; subtitulado para reproducción sin sonido; y formatos de exportación optimizados (MP4/H.264, ProRes si lo pides). También preparamos versiones cortas para ads y stories, miniaturas que invitan al clic y guías de uso para que tu equipo lo integre sin fricción.'
      },
      {
        titulo: 'Packs y presupuestos a medida',
        resumen: 'Qué define el alcance y el coste de la animación.',
        texto:
          'Trabajamos con tarifas claras y escalables: desde piezas cortas para social hasta campañas multipieza. Si necesitas un presupuesto para vídeo animado corporativo, te lo detallamos por fases (guion, diseño, animación, audio) para que veas dónde inviertes. ¿Cuánto cuesta un motion graphics profesional? Depende de duración, complejidad y plazos, pero siempre te daremos opciones reales para tu objetivo y tu timeline.'
      }
    ],
    faqs: [
      {
        q: '¿Cuáles son los tiempos de entrega en proyectos de animación?',
        a: 'Para piezas de 30–60 segundos solemos movernos entre 2 y 4 semanas, según complejidad y revisiones. Si hay urgencia, buscamos un plan ajustado sin sacrificar calidad.'
      },
      {
        q: '¿Qué derechos de uso incluye?',
        a: 'Entregamos con licencias para los canales acordados (web, RR. SS., TV). Si necesitas ampliación o versiones por mercado/idioma, lo dejamos claro desde el principio.'
      },
      {
        q: '¿Cómo es el proceso de feedback?',
        a: 'Incluimos rondas de comentarios en guion y storyboard, y una o dos rondas en animación. Nuestro objetivo: pulir sin eternizar, con una comunicación efectiva.'
      },
      {
        q: '¿Podéis adaptar piezas existentes?',
        a: 'Sí. Actualizamos gráficas, textos, idioma o formatos. Ideal para exprimir campañas y reducir coste de producción sin perder consistencia.'
      }
    ],
    proceso: ['Guión', 'Storyboard', 'Animación', 'Entrega'],
    introProceso:
      'Nuestra comunicación es directa. Empezamos con un briefing vivo (preguntamos mucho), pasamos a guion audiovisual y cerramos el concepto con storyboard. Después llega la animación: timing, transiciones, tipografías, música y locución. Al final, entrega con formatos optimizados. Ser dos hermanos ayuda: decisiones ágiles, feedback honesto y cero burocracia. Aquí no hay teléfono roto: hay claridad.',
    tituloProceso: 'Proceso de Trabajo Claro'
  },
  {
    id: 'redes',
    numero: '04',
    icono: 'redes',
    nombre: 'Piezas para redes',
    corto: 'Reels, TikToks y colaboraciones con creadores pensados para retener y viralizar.',
    titulo: 'Contenido vertical con estética de cine y ritmo nativo de red',
    descripcion:
      'Producimos y editamos piezas para Instagram, TikTok y YouTube en colaboración con marcas y creadores de contenido. El algoritmo premia lo humano y lo ágil; nosotros lo rodamos con criterio visual.',
    imagen: './img/thake/img_1874.jpeg',
    imagenAlt: 'Equipo de producción en un establecimiento de telefonía',
    entregables: ['9:16 nativo', 'Ganchos de 3 s', 'Subtítulos dinámicos', 'Versiones A/B', 'Edición viral'],
    subservicios: [
      {
        titulo: 'Colaboraciones con influencers y marcas',
        resumen: 'Integración de producto en la voz del creador.',
        texto:
          'Piezas pensadas para encajar con la voz del creador y el objetivo comercial de la marca, como Pereira x LG o Casa del Libro.'
      },
      {
        titulo: 'Reels gastronómicos y lifestyle',
        resumen: 'Rodajes en localización para vídeo vertical.',
        texto:
          'Rodajes ágiles en localización con luz cuidada, sonido envolvente y planos pensados para abrir apetito y generar guardados.'
      },
      {
        titulo: 'Edición para YouTube y clips cortos',
        resumen: 'Cortes y subtítulos para reutilizar vídeos largos.',
        texto:
          'Ritmo de corte, diseño sonoro, subtítulos y adaptaciones verticales para multiplicar el alcance de cada vídeo largo.'
      },
      {
        titulo: 'Cobertura exclusiva de eventos digitales',
        resumen: 'Edición en el recinto para publicar en el momento.',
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
    titulo: 'Pereira × La Velada del Año V',
    cliente: 'Master Horizon · Pereira',
    categoria: 'produccion',
    anio: '2025',
    ratio: '16:9',
    duracion: 49,
    imagen: './img/thake/1126130504.jpg',
    imagenAlt: 'Boxeador en penumbra, con guantes, durante la preparación de La Velada del Año V',
    resumen:
      'Cobertura y creación de material audiovisual exclusivo en uno de los mayores eventos digitales de habla hispana.',
    detalle:
      'Junto a Pereira documentamos la preparación de La Velada del Año V. En la web del estudio esta pieza aparece también bajo el título Master Horizon.',
    entregables: ['Cobertura audiovisual', 'Montaje', 'Contenido para redes'],
    destacado: true,
    vimeo: 1126130504
  },
  {
    id: 'pereira-lg',
    titulo: 'Pereira × LG',
    cliente: 'LG · Pereira',
    categoria: 'redes',
    anio: '2025',
    ratio: '9:16',
    duracion: 73,
    imagen: './img/thake/1126127436.jpg',
    imagenAlt: 'Creador con gorra verde que habla a cámara en un salón, en la pieza para LG UltraGear',
    resumen: 'Pieza de marca para redes sociales que une humor, ritmo de creador e integración natural de producto.',
    detalle:
      'Producción vertical orientada a retención y compartidos, cuidando el gancho de apertura, el audio limpio y la identidad visual de la campaña sin perder frescura.',
    entregables: ['Pieza vertical 01:13', 'Edición rítmica', 'Subtitulado nativo', 'Máster para pauta'],
    destacado: true,
    vimeo: 1126127436
  },
  {
    id: 'flavia-casa-del-libro',
    titulo: 'Flavia Borjes × Casa del Libro',
    cliente: 'Casa del Libro',
    categoria: 'redes',
    anio: '2025',
    ratio: '9:16',
    duracion: 68,
    imagen: './img/thake/1128125527.jpg',
    imagenAlt: 'Flavia Borjes sonríe con su libro «Emigrar con éxito» en una librería Casa del Libro',
    resumen: 'Branded content editorial en formato vertical con tono cercano y acabado cinematográfico.',
    detalle:
      'Narrativa cálida centrada en la recomendación auténtica y la textura visual, diseñada para destacar en feed manteniendo coherencia con la voz de la marca.',
    entregables: ['Reel 01:08', 'Color editorial', 'Versión stories', 'Portada optimizada'],
    destacado: true,
    vimeo: 1128125527
  },
  {
    id: 'spotahome',
    titulo: 'Spotahome',
    cliente: 'Spotahome',
    categoria: 'motion',
    anio: '2025',
    ratio: '16:9',
    duracion: 61,
    imagen: './img/thake/1126127407.jpg',
    imagenAlt: 'Cuatro amigos ríen en un selfi bajo el rótulo «so confident» de Spotahome',
    resumen: 'Pieza de motion graphics pensada para explicar valor de producto con síntesis y ritmo visual.',
    detalle:
      'Motion graphics y postproducción para spot publicitario de marca lifestyle.\nJoshua Pillaca — Motion designer y editor de vídeo freelance en Madrid. Especializado en motion graphics, postproducción audiovisual, vídeo publicitario y contenido para marcas.\nStack: Adobe After Effects · Premiere Pro · Photoshop.\nContacto: joshua@thakestudio.es',
    entregables: ['Animación 2D/3D', 'Guion visual', 'Adaptaciones 16:9 y 1:1', 'MP4/H.264'],
    destacado: true,
    vimeo: 1126127407
  },
  {
    id: 'flairosol-batlle',
    titulo: 'Flairosol Batlle',
    cliente: 'Batlle',
    categoria: 'motion',
    anio: '2025',
    ratio: '16:9',
    duracion: 64,
    imagen: './img/thake/1126127460.jpg',
    imagenAlt: 'Ilustración animada de plantas en macetas con el título de Flairosol Batlle',
    resumen: 'Spot animado de producto con foco en beneficios clave y consistencia de marca.',
    detalle:
      'Vídeo explainer animado para producto de gran consumo. Concepto visual, ilustración y animación motion graphics.\nJoshua Pillaca — Motion designer y editor de vídeo freelance en Madrid. Especializado en motion graphics, animación 2D, vídeo explainer y contenido audiovisual para marcas.\nStack: Adobe After Effects · Illustrator · Premiere Pro.\nContacto: joshua@thakestudio.es',
    entregables: ['Spot animado', 'Storyboard', 'Versión subtitulada', 'Cortes para ads'],
    destacado: false,
    vimeo: 1126127460
  },
  {
    id: 'summer-sales',
    titulo: 'Summer Sales',
    cliente: 'PádelProShop',
    categoria: 'produccion',
    anio: '2025',
    ratio: '16:9',
    duracion: 31,
    imagen: './img/thake/1126128377.jpg',
    imagenAlt: 'Rodaje en una pista de pádel: un modelo en tumbona ante el cartel «Best Deals»',
    resumen: 'Anuncio estacional ágil con enfoque directo en conversión y lectura rápida de oferta.',
    detalle:
      'Montaje enérgico preparado para campañas pagadas con variaciones de inicio para optimizar el rendimiento en redes.',
    entregables: ['Spot de 31 segundos', 'Variantes de hook', 'Subtítulos', 'Exportación social'],
    destacado: false,
    vimeo: 1126128377
  },
  {
    id: 'abby4k-vertical',
    titulo: 'ABBY4K para Vertical',
    cliente: 'ABBY × Heretics',
    categoria: 'produccion',
    anio: '2025',
    ratio: '16:9',
    duracion: 119,
    imagen: './img/thake/1126127490.jpg',
    imagenAlt: 'Abby, con trenzas y camiseta de Heretics, sobre una postal con su nombre',
    resumen: 'ABBY y Heretics en una pieza audiovisual para Vertical.',
    detalle: 'Una producción en la que se combinan la imagen de Abby y el universo visual de Heretics.',
    entregables: ['Producción audiovisual', 'Montaje', 'Postproducción'],
    destacado: false,
    vimeo: 1126127490
  },
  {
    id: 'mujer-cansada',
    titulo: 'Mujer cansada',
    cliente: 'Jenn Ríos · Videoclip',
    categoria: 'produccion',
    anio: '2025',
    ratio: '2:1',
    duracion: 246,
    imagen: './img/thake/1126124638.jpg',
    imagenAlt: 'Mujer con vestido rojo de lentejuelas en un plano oscuro del videoclip Mujer cansada',
    resumen: 'Videoclip de Mujer cansada, de Jenn Ríos.',
    detalle:
      'Trabajo de atmósfera, interpretación natural y luz contenida para conectar con el espectador desde el silencio y el ritmo.',
    entregables: ['Videoclip musical', 'Dirección de fotografía', 'Montaje y color'],
    destacado: false,
    vimeo: 1126124638
  },
  {
    id: 'entre-bastidores',
    titulo: 'Entre bastidores',
    cliente: 'Thake Studio · Madrid',
    categoria: 'fotografia',
    anio: '2025',
    ratio: 'Fotografía',
    duracion: 0,
    imagen: './img/thake/adr03214.jpg',
    imagenAlt: 'Operadora con gafas de sol y cámara al hombro en una terraza de Madrid',
    resumen: 'El rodaje visto desde el otro lado de la cámara.',
    detalle:
      'Una selección de fotografías de los preparativos, los equipos y las personas que hacen posible cada plano. En Madrid hemos trabajado en proyectos de pádel, gastronomía, graduaciones y campañas de marca.',
    entregables: ['Fotografía de rodaje', 'Retratos de equipo', 'Making of'],
    destacado: false,
    galeria: true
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
    ruta: 'aviso-legal'
  },
  {
    id: 'privacidad',
    nombre: 'Privacidad',
    ruta: 'politica-de-privacidad'
  },
  {
    id: 'cookies',
    nombre: 'Cookies',
    ruta: 'politica-de-cookies'
  },
  {
    id: 'accesibilidad',
    nombre: 'Accesibilidad',
    ruta: 'politica-de-accesibilidad'
  }
];
