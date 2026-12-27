import { MEDIA_ASSETS } from '../config/site';
import type { ForumPost, MarketplaceListing, RepairRecord, StoreProduct } from '../types/retro';

export const STORE_CATEGORIES = [
  'Consolas',
  'Restauradas',
  'Videojuegos',
  'Mandos',
  'Accesorios',
  'Repuestos',
  'Cables',
  'Componentes',
] as const;

export const MANUFACTURERS = [
  'Nintendo',
  'Sega',
  'Sony',
  'Atari',
  'SNK',
  'Microsoft',
  'NEC / Hudson',
  'Otros',
] as const;

export const FORUM_CATEGORIES = [
  'Consultas técnicas',
  'Reparaciones',
  'Electrónica',
  'Modificaciones',
  'Restauración',
  'Coleccionismo',
  'Tutoriales',
  'Compra/Venta',
] as const;

export const FORUM_TAGS = [
  'SOLUCIONADO',
  'SIN RESOLVER',
  'TUTORIAL',
  'DISCUSIÓN',
  'GUÍA',
] as const;

export const TECHNICAL_SERVICES = [
  {
    index: '01',
    title: 'Reparación de consolas',
    summary:
      'Intervención integral en consolas de sobremesa y portátiles de 8, 16, 32 y 128 bits, con pruebas prolongadas en monitor CRT.',
    scope: 'Fallas de encendido, lectoras ópticas, slots de cartucho y audio.',
    image: MEDIA_ASSETS.heroWorkbench,
  },
  {
    index: '02',
    title: 'Diagnóstico técnico',
    summary:
      'Medición de líneas de alimentación, continuidad, reloj y señal de video con instrumental de banco antes de presupuestar.',
    scope: 'Informe claro del origen de la falla y alternativas de reparación.',
    image: MEDIA_ASSETS.repairPcb,
  },
  {
    index: '03',
    title: 'Limpieza y mantenimiento preventivo',
    summary:
      'Desarme completo, ultrasonido en placas oxidadas, cambio de pasta térmica en sistemas ópticos y lubricación de mecanismos.',
    scope: 'Prolonga la vida útil y evita corrosión por humedad o pilas sulfatadas.',
    image: MEDIA_ASSETS.storeSnes,
  },
  {
    index: '04',
    title: 'Restauración estética y funcional',
    summary:
      'Tratamiento seguro para plásticos amarillentos, reemplazo de gomas conductivas en mandos y calibración integral de lectura.',
    scope: 'Recuperación fiel al acabado original de fábrica.',
    image: MEDIA_ASSETS.storeGameboy,
  },
  {
    index: '05',
    title: 'Reparación de placas electrónicas',
    summary:
      'Reconstrucción de pistas cortadas, remoción de óxido en vías pasantes, microsoldadura SMD y reemplazo de reguladores de voltaje.',
    scope: 'PCB de consolas, placas arcade y cartuchos con batería agotada.',
    image: MEDIA_ASSETS.repairPcb,
  },
  {
    index: '06',
    title: 'Sustitución de componentes (Recap)',
    summary:
      'Cambio completo de capacitores electrolíticos secos o filtrados por repuestos de baja ESR para estabilizar imagen y sonido.',
    scope: 'Imprescindible en Game Gear, PC Engine, Sega CD, Saturn y SNES.',
    image: MEDIA_ASSETS.repairPcb,
  },
  {
    index: '07',
    title: 'Reparación de conectores y puertos',
    summary:
      'Reflujo o sustitución de puertos de video AV/RGB, jacks de alimentación, ranuras de mandos y slots de cartucho con juego.',
    scope: 'Elimina falsos contactos, ruido de audio y cortes de imagen.',
    image: MEDIA_ASSETS.storePs1,
  },
  {
    index: '08',
    title: 'Problemas de imagen y alimentación',
    summary:
      'Corrección de pantalla negra, interferencias en barra vertical, sincronismo perdido en CRT y fuentes que no entregan tensión nominal.',
    scope: 'Diagnóstico en osciloscopio y ajuste de niveles RGB / S-Video.',
    image: MEDIA_ASSETS.marketSegaCrt,
  },
  {
    index: '09',
    title: 'Modificaciones y mejoras compatibles',
    summary:
      'Instalación de pantallas IPS en portátiles, salida RGB bypass, kits de región libre y baterías recargables reversibles.',
    scope: 'Siempre respetando la integridad del chasis cuando es posible.',
    image: MEDIA_ASSETS.storeGameboy,
  },
] as const;

// Catálogo base ilustrativo (usado como muestra editorial cuando la colección Firestore aún está vacía).
// El administrador puede cargar estos registros reales en Firestore desde el Panel de Administración.
export const REFERENCE_STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'ref-snes-restored',
    authorId: 'retro-state',
    slug: 'super-nintendo-1chip-restaurada',
    name: 'Super Nintendo NTSC-U Restaurada + Control Original',
    description:
      'Unidad revisada en banco de pruebas con limpieza integral de placa, cambio de capacitores electrolíticos de alimentación y audio, slot de cartuchos desoxidado y mando original con gomas nuevas. Lista para conectar en CRT o escalador.',
    priceArs: 185000,
    category: 'Restauradas',
    manufacturer: 'Nintendo',
    condition: 'Restaurado',
    availability: 'En stock',
    imageUrl: MEDIA_ASSETS.storeSnes,
    featured: true,
    isReference: true,
    createdAt: '2026-11-18T12:00:00Z',
    updatedAt: '2026-12-02T12:00:00Z',
  },
  {
    id: 'ref-ps1-bundle',
    authorId: 'retro-state',
    slug: 'playstation-1-scph-5501-calibrada',
    name: 'PlayStation 1 SCPH-5501 Calibrada + DualShock + Memory Card',
    description:
      'Consola clásica con unidad óptica calibrada para lectura limpia y silenciosa, fuente revisada, control DualShock con sticks firmes y tarjeta de memoria testeada. Incluye cable AV y alimentación.',
    priceArs: 145000,
    category: 'Consolas',
    manufacturer: 'Sony',
    condition: 'Restaurado',
    availability: 'Última unidad',
    imageUrl: MEDIA_ASSETS.storePs1,
    featured: true,
    isReference: true,
    createdAt: '2026-11-24T12:00:00Z',
    updatedAt: '2026-12-05T12:00:00Z',
  },
  {
    id: 'ref-gameboy-ips',
    authorId: 'retro-state',
    slug: 'game-boy-dmg-01-pantalla-ips',
    name: 'Game Boy DMG-01 Restaurada con Display IPS Retroiluminado',
    description:
      'Clásica portátil con carcasa original restaurada, capacitor de audio renovado, parlante nuevo y kit IPS con control de brillo y paletas seleccionables. Probada con cartuchos de época.',
    priceArs: 210000,
    category: 'Restauradas',
    manufacturer: 'Nintendo',
    condition: 'Restaurado',
    availability: 'Bajo pedido',
    imageUrl: MEDIA_ASSETS.storeGameboy,
    featured: true,
    isReference: true,
    createdAt: '2026-12-01T12:00:00Z',
    updatedAt: '2026-12-10T12:00:00Z',
  },
  {
    id: 'ref-recap-kit-snes',
    authorId: 'retro-state',
    slug: 'kit-recap-capacitores-baja-esr',
    name: 'Kit de Capacitores Baja ESR para Consolas 16-bit',
    description:
      'Selección de capacitores electrolíticos de temperatura extendida (105°C) para mantenimiento de placas principales y etapas de audio/video en consolas clásicas. Especificaciones identificadas por línea.',
    priceArs: 24500,
    category: 'Componentes',
    manufacturer: 'Nintendo',
    condition: 'Nuevo',
    availability: 'En stock',
    imageUrl: MEDIA_ASSETS.repairPcb,
    featured: false,
    isReference: true,
    createdAt: '2026-12-03T12:00:00Z',
    updatedAt: '2026-12-12T12:00:00Z',
  },
];

export const REFERENCE_REPAIRS: RepairRecord[] = [
  {
    id: 'ref-rep-n64-pcb',
    authorId: 'retro-state',
    slug: 'reconstruccion-pistas-nintendo-64-nus-cpu-04',
    title: 'Reconstrucción de pistas y recap en placa NUS-CPU-04',
    manufacturer: 'Nintendo',
    consoleModel: 'Nintendo 64',
    repairType: 'Placas y recap',
    initialProblem:
      'La consola encendía pero no entregaba señal de video ni audio. Presencia de humedad residual en la zona de regulación de 3.3V.',
    diagnosis:
      'Dos capacitores con pérdida de electrolito habían oxidado la pista de reloj y el regulador entregaba tensión inestable bajo carga.',
    workPerformed:
      'Limpieza química localizada, reemplazo de capacitores afectados, reconstrucción de pista con alambre esmaltado fino, sellado con máscara UV y prueba continua en monitor CRT.',
    status: 'Completada',
    beforeImageUrl: MEDIA_ASSETS.repairPcb,
    afterImageUrl: MEDIA_ASSETS.heroWorkbench,
    publishedDate: '2026-12-14',
    featured: true,
    isReference: true,
    createdAt: '2026-12-14T12:00:00Z',
    updatedAt: '2026-12-14T12:00:00Z',
  },
  {
    id: 'ref-rep-snes-video',
    authorId: 'retro-state',
    slug: 'restauracion-alimentacion-video-snes',
    title: 'Restauración completa de alimentación y video compuesto',
    manufacturer: 'Nintendo',
    consoleModel: 'Super Nintendo',
    repairType: 'Imagen y alimentación',
    initialProblem:
      'Barras horizontales de interferencia al conectar juegos con alto consumo y corte intermitente al mover el conector de energía.',
    diagnosis:
      'Fusible térmico fatigado, soldaduras frías en jack de 10V y capacitor de filtro principal fuera de tolerancia.',
    workPerformed:
      'Reemplazo de jack trasero, cambio de fusible por repuesto equivalente, sustitución de capacitores de fuente interna y desoxidado completo del peine de cartuchos.',
    status: 'Entregada',
    beforeImageUrl: MEDIA_ASSETS.repairPcb,
    afterImageUrl: MEDIA_ASSETS.storeSnes,
    publishedDate: '2026-12-08',
    featured: true,
    isReference: true,
    createdAt: '2026-12-08T12:00:00Z',
    updatedAt: '2026-12-08T12:00:00Z',
  },
  {
    id: 'ref-rep-ps1-laser',
    authorId: 'retro-state',
    slug: 'calibracion-optica-mantenimiento-ps1',
    title: 'Calibración óptica y mantenimiento mecánico SCPH-5501',
    manufacturer: 'Sony',
    consoleModel: 'PlayStation 1',
    repairType: 'Lectoras ópticas',
    initialProblem:
      'Saltos constantes en escenas cinemáticas y dificultad para reconocer discos originales de primera tirada.',
    diagnosis:
      'Desgaste del riel guía de plástico, grasa seca en engranajes del motor sled y ganancia de lectura desviada.',
    workPerformed:
      'Limpieza integral del conjunto óptico, lubricación con grasa sintética compatible con plásticos, alineación del riel y prueba de lectura sostenida.',
    status: 'Completada',
    beforeImageUrl: MEDIA_ASSETS.heroWorkbench,
    afterImageUrl: MEDIA_ASSETS.storePs1,
    publishedDate: '2026-11-30',
    featured: true,
    isReference: true,
    createdAt: '2026-11-30T12:00:00Z',
    updatedAt: '2026-11-30T12:00:00Z',
  },
];

export const REFERENCE_MARKETPLACE: MarketplaceListing[] = [
  {
    id: 'ref-mkt-genesis',
    sellerId: 'retro-state',
    sellerName: 'RETRO STATE Oficial',
    isOfficial: true,
    slug: 'sega-genesis-model-1-lote-coleccion',
    title: 'Sega Genesis Model 1 con dos mandos de 6 botones',
    description:
      'Publicación oficial de referencia. Consola revisada en taller, salida de audio estéreo frontal limpia y dos joysticks de 6 botones testeados en todas sus direcciones.',
    priceArs: 165000,
    manufacturer: 'Sega',
    consoleModel: 'Genesis / Mega Drive',
    generation: '4ta Generación (16-bit)',
    category: 'Consolas',
    condition: 'Muy bueno',
    location: 'Buenos Aires',
    contactInfo: 'Coordinar por consulta en la plataforma',
    imageUrls: [MEDIA_ASSETS.marketSegaCrt],
    status: 'Disponible',
    featured: true,
    isReference: true,
    createdAt: '2026-12-11T12:00:00Z',
    updatedAt: '2026-12-11T12:00:00Z',
  },
];

export const REFERENCE_FORUM_POSTS: ForumPost[] = [
  {
    id: 'ref-post-recap-guia',
    authorId: 'retro-state',
    authorName: 'Equipo Técnico RETRO STATE',
    authorPhotoURL: '',
    slug: 'como-identificar-capacitores-danados-consolas-noventa',
    title: 'Cómo identificar capacitores dañados en consolas de los 90 antes de encenderlas',
    content:
      'Muchas consolas de finales de los 80 y principios de los 90 llegan al banco con fallas de audio bajo, barras verticales o pantalla negra causadas por capacitores electrolíticos secos o con fuga.\n\nChecklist inicial de inspección visual (sin energizar la placa):\n1. Revisar alrededor de los capacitores buscando halos oscuros o residuos blanquecinos con olor ácido.\n2. Comprobar que el cabezal de aluminio no esté hinchado ni levantado respecto a la base.\n3. Medir continuidad en la línea principal de 5V y 3.3V para descartar cortocircuitos francos.\n4. Limpiar cualquier resto de electrolito con alcohol isopropílico antes de aplicar soldadura nueva.\n\nSi la placa ya presenta corrosión en vías cercanas, conviene detenerse y reconstruir la pista antes de energizar.',
    category: 'Tutoriales',
    manufacturer: 'Nintendo',
    consoleModel: 'Super Nintendo / Game Gear / PC Engine',
    tag: 'GUÍA',
    imageUrls: [MEDIA_ASSETS.repairPcb],
    likesCount: 0,
    commentsCount: 0,
    viewsCount: 0,
    solvedCommentId: '',
    featured: true,
    isReference: true,
    createdAt: '2026-12-10T12:00:00Z',
    updatedAt: '2026-12-10T12:00:00Z',
  },
  {
    id: 'ref-post-crt-rgb',
    authorId: 'retro-state',
    authorName: 'Equipo Técnico RETRO STATE',
    authorPhotoURL: '',
    slug: 'guia-basica-sincronismo-rgb-crt',
    title: 'Diferencias prácticas entre video compuesto, S-Video y RGB en monitores CRT',
    content:
      'Al conectar consolas de 16 y 32 bits en monitores CRT o televisores clásicos, el salto entre compuesto y S-Video o RGB cambia por completo la definición del pixel art.\n\nPuntos clave:\n- Video compuesto (amarillo): mezcla luminancia y crominancia en un único cable, generando sangrado en bordes contrastados.\n- S-Video: separa brillo (Y) y color (C), logrando una mejora notable en sistemas como N64, SNES y PlayStation.\n- RGB SCART / BNC: transmite rojo, verde, azul y sincronismo independientes, ofreciendo la imagen nativa más limpia posible sin procesado digital.',
    category: 'Electrónica',
    manufacturer: 'Sony',
    consoleModel: 'PVM / CRT / Consolas 16-32 bit',
    tag: 'TUTORIAL',
    imageUrls: [MEDIA_ASSETS.heroWorkbench],
    likesCount: 0,
    commentsCount: 0,
    viewsCount: 0,
    solvedCommentId: '',
    featured: true,
    isReference: true,
    createdAt: '2026-12-06T12:00:00Z',
    updatedAt: '2026-12-06T12:00:00Z',
  },
];
