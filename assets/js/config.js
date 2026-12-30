// Datos editables de Mudara. Cambia un valor, guarda y el sitio se actualiza.
window.MUDARA_CONFIG = {
  whatsapp: "3312999320",       // 10 dígitos, sin +52
  correo: "alejandro.m@mudara.com.mx", // correo de contacto
  horario: "",                  // ej: "Lunes a sábado, 8:00 a 19:00"
  tiempoRespuesta: "",          // ej: "15 minutos"
  anticipoPorcentaje: 20,       // número: anticipo para apartar la fecha
  mudanzasRealizadas: null,     // con un número, ej: 500, aparece "500+"; con null se oculta
  ciudadesFrecuentes: [],       // ej: ["Guadalajara", "Zapopan"]
  mostrarResenas: false,        // false: la sección no aparece
  resenas: [],                  // [{ texto, nombre, colonia }]
  urlResenasGoogle: "",         // enlace "Ver reseñas en Google"
  mensajeWhatsApp: "Hola, ya llené el cotizador de Mudara.",   // botón después de enviar el cotizador
  mensajeWhatsAppGeneral: "Hola, quiero información sobre una mudanza.", // botón flotante
  mensajeWhatsAppAnuncio: "Hola, vi su anuncio y quiero cotizar una mudanza. Tipo de vivienda: ___. De (colonia): ___. A (colonia): ___. Fecha: ___.", // botones de WhatsApp (flotante y portada) si la visita llegó por un anuncio de Google

  // Dirección que recibe el formulario.
  formularioEndpoint: "https://n8n.reservalia.mx/webhook/mudara-cotizacion",

  // ID de medición de Google Analytics 4 (empieza con "G-"). Vacío: no se mide nada.
  ga4Id: "G-ZY5CPJJ12L",

  // Dirección final del sitio.
  urlSitio: "https://mudara.com.mx",

  // false: oculta los datos que sigan vacíos.
  modoRevision: false,

  // true: el cotizador muestra la estimación en pantalla.
  mostrarEstimacionAlCliente: true,

  // Tarifas del cotizador.
  tarifas: {
    precioCamioneta: 4500,
    gasolinaPorCamioneta: 200,  // cuota fija por camioneta necesaria
    accesoSinEstacionar: 500,   // por camioneta necesaria, en cada punto sin estacionamiento en la entrada
    accesoPorPiso: 200,         // por camioneta necesaria, por cada piso que se sube o baja sin elevador, en cada punto
    cajasPorCamioneta: 1000,    // renta de 10 cajas por camioneta
    cajasDiasAntes: 3,          // las cajas se entregan estos días antes de la mudanza
    cajasDiasDespues: 3,        // y se recogen estos días después
    vigenciaDias: 30,           // días naturales que dura una cotización
    cargadoresPorCamionetas: { 1: 2, 2: 3, 3: 4 }, // personal según camionetas necesarias
    visitaPrevia: 600,
    // Carga mínima y máxima, en camionetas, según el tipo de vivienda.
    rangosCamionetas: {
      "depto-soltero": [1, 1.5],
      "depto-pareja": [1, 2],
      "depto-familiar": [1.5, 2.5],
      "casa-soltero": [1, 1.5],
      "casa-pareja": [1.5, 2.5],
      "casa-hijos": [2, 3],
      "casa-extendida": [2.5, 3]
    },
    horasIncluidas: 4,          // sin embalado
    precioHoraExtra: null,      // null: se cotiza aparte
    precioEmbalado: null,       // null: se cotiza aparte
    elevadorEvitaCargo: true,   // true: con elevador no se cobran los pisos
    maxCamionetas: 3,
    factorLunesAJueves: 0.85,
    factorNoche: 1.4,
    horariosNoche: ["18:00", "20:00"]
  },

  // Opciones de los interiores según el tipo de vivienda.
  interiores: {
    tamanos: {
      "depto-soltero": "chico", "depto-pareja": "chico", "casa-soltero": "chico", "casa-pareja": "chico",
      "depto-familiar": "grande", "casa-hijos": "grande", "casa-extendida": "grande"
    },
    recamaras: {
      "depto-soltero": ["1 recámara", "1 recámara y cuarto de visitas", "Loft o estudio, sin recámara separada"],
      "depto-pareja": ["1 recámara", "1 recámara y cuarto de visitas", "2 recámaras"],
      "depto-familiar": ["2 recámaras", "3 recámaras", "4 recámaras o más"],
      "casa-soltero": ["1 recámara", "2 recámaras", "3 recámaras"],
      "casa-pareja": ["1 recámara", "2 recámaras", "3 recámaras"],
      "casa-hijos": ["2 recámaras", "3 recámaras", "4 recámaras o más"],
      "casa-extendida": ["3 recámaras", "4 recámaras", "5 recámaras o más"]
    },
    sala: {
      chico: ["Sin sala", "Sala pequeña (un sillón o love seat)", "Sala completa (2 o 3 piezas)"],
      grande: ["Sala pequeña (2 piezas)", "Sala completa (3 piezas)", "Sala grande, modular o dos salas"]
    },
    comedor: {
      chico: ["Sin comedor", "Barra o mesa para 2", "Comedor de 4 sillas"],
      grande: ["Comedor de 4 sillas", "Comedor de 6 sillas", "Comedor de 8 sillas o más"]
    },
    cocina: {
      chico: ["Básica (trastes y despensa esenciales)", "Equipada (más microondas y electrodomésticos chicos)", "Completa (más vajilla, alacena y despensa abundante)"],
      grande: ["Básica (trastes y despensa esenciales)", "Equipada (más microondas y electrodomésticos chicos)", "Completa (más vajilla, alacena y despensa abundante)"]
    },
    estudio: {
      chico: ["Sin estudio", "Escritorio y silla", "Estudio completo (escritorio, libreros, archivero)"],
      grande: ["Sin estudio", "Escritorio y silla", "Estudio completo (escritorio, libreros, archivero)"]
    },
    bodega: {
      chico: ["Sin bodega ni patio", "Algunas cosas (herramienta, bicicletas)", "Bodega llena o muebles de jardín"],
      grande: ["Sin bodega ni patio", "Algunas cosas (herramienta, bicicletas)", "Bodega llena o muebles de jardín"]
    }
  }
};
