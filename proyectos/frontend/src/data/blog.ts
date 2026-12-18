import type { CategoriaSlug } from "@/lib/categorias";

export interface SeccionBlog {
  titulo: string;
  parrafos: string[];
}

export interface ArticuloBlog {
  slug: string;
  titulo: string;
  extracto: string;
  categoriaSlug: CategoriaSlug;
  categoriaEtiqueta: string;
  fecha: string;
  secciones: SeccionBlog[];
  puntosClave: string[];
  casoPractico: {
    titulo: string;
    descripcion: string;
  };
  erroresFrecuentes: string[];
  listaVerificacion: string[];
}

/**
 * Contenido editorial estático de TecReview.
 *
 * Las guías priorizan la interpretación práctica de las especificaciones:
 * explican qué significa cada dato, qué no permite concluir y cómo usarlo
 * para evaluar necesidades. No inventan pruebas, precios ni datos de productos.
 */
export const ARTICULOS_BLOG: ArticuloBlog[] = [
  {
    slug: "como-comparar-dos-moviles",
    titulo: "Cómo comparar dos móviles: qué mirar y qué puedes ignorar",
    extracto:
      "Aprende a comparar procesador, pantalla, cámaras, batería y soporte sin caer en cifras llamativas que no cuentan toda la historia.",
    categoriaSlug: "celulares",
    categoriaEtiqueta: "Móviles",
    fecha: "2026-10-26",
    puntosClave: [
      "Define primero qué tareas necesitas resolver y cuánto puedes gastar.",
      "Compara componentes equivalentes y revisa generación, tecnología y contexto.",
      "Distingue los datos medibles de las promesas que requieren pruebas reales.",
    ],
    secciones: [
      {
        titulo: "1. Convierte tus necesidades en criterios",
        parrafos: [
          "Antes de mirar procesadores o cámaras, escribe las tres tareas que más haces con el teléfono. Por ejemplo: estudiar y navegar, tomar fotos y grabar video, jugar durante sesiones largas o trabajar con varias aplicaciones abiertas. Después identifica qué te molesta de tu equipo actual: poca batería, falta de espacio, fotos nocturnas deficientes o lentitud al cambiar de aplicación.",
          "Ese diagnóstico evita pagar por características que no vas a aprovechar. Una persona que usa mensajería, mapas y plataformas de estudio puede priorizar autonomía, pantalla legible y soporte de software. Quien graba video con frecuencia tendrá otros criterios: estabilización, calidad de micrófonos, almacenamiento y límites de grabación.",
          "Define también un presupuesto máximo y una condición mínima que no estás dispuesto a negociar. Una comparación útil no busca el teléfono con la ficha más larga: busca el que resuelve mejor tus prioridades dentro de tus límites."
        ],
      },
      {
        titulo: "2. Procesador: el nombre no cuenta toda la historia",
        parrafos: [
          "No compares procesadores únicamente por la marca o por etiquetas como básico, medio o potente. Revisa el modelo exacto, la generación, la arquitectura, el proceso de fabricación cuando esté documentado y la configuración de CPU y GPU. Dos chips con nombres parecidos pueden pertenecer a generaciones distintas y ofrecer resultados diferentes.",
          "La CPU participa en tareas generales y la GPU interviene especialmente en gráficos, juegos y ciertas cargas de trabajo. Pero el rendimiento sostenido también depende de la refrigeración y de cómo el fabricante gestione temperatura y consumo. Un teléfono puede responder rápido durante unos minutos y reducir su rendimiento cuando se calienta.",
          "¿Qué buscar? Pruebas independientes del modelo exacto, no resultados de otro teléfono que use un chip parecido. Comprueba si la prueba mide apertura de aplicaciones, rendimiento gráfico o estabilidad bajo carga: cada una responde una pregunta distinta. Si no hay pruebas confiables, presenta la capacidad como una expectativa basada en el hardware, no como un resultado medido."
        ],
      },
      {
        titulo: "3. RAM y almacenamiento: no son lo mismo",
        parrafos: [
          "La RAM es memoria de trabajo: mantiene aplicaciones y procesos disponibles mientras usas el teléfono. Si es insuficiente para tus hábitos, el sistema puede cerrar aplicaciones en segundo plano y volver a cargarlas cuando regresas. La cantidad necesaria depende del sistema, las aplicaciones y la multitarea; no existe una cifra que garantice fluidez en todos los equipos.",
          "El almacenamiento guarda aplicaciones, fotos, videos y archivos. Revisa la capacidad disponible para el usuario, no solo la cifra comercial, porque el sistema y las aplicaciones ocupan parte del espacio. También verifica si admite microSD: una tarjeta puede servir para ciertos archivos, pero no siempre permite mover todas las aplicaciones ni sustituye la velocidad del almacenamiento interno.",
          "Algunos fabricantes anuncian RAM virtual que utiliza parte del almacenamiento como apoyo. No equivale a RAM física: es más lenta y no transforma un equipo de poca memoria en uno de gama superior. Tómala como una función complementaria, no como razón principal para elegir."
        ],
      },
      {
        titulo: "4. Pantalla: resolución, brillo y tecnología",
        parrafos: [
          "La resolución indica cuántos píxeles forman la imagen; el tamaño y la densidad determinan cómo se percibe el detalle a una distancia normal. Una resolución mayor no garantiza por sí sola una mejor pantalla si el brillo es bajo, los colores están mal calibrados o el panel tiene reflejos difíciles de controlar.",
          "Compara la tecnología del panel, el brillo máximo y, cuando exista una medición independiente, el brillo sostenido en condiciones reales. El brillo máximo anunciado puede corresponder a un modo automático o a una zona limitada de la pantalla. También revisa la tasa de refresco: una cifra alta puede hacer más suaves los desplazamientos, pero no significa que todas las aplicaciones funcionen a esa frecuencia ni que la batería dure igual.",
          "Si lees durante mucho tiempo, considera tamaño, legibilidad, regulación de brillo y comportamiento en exteriores. Si consumes video, observa contraste, compatibilidad HDR real y calidad de reproducción. La mejor pantalla depende del uso y de las mediciones disponibles, no de una sola sigla."
        ],
      },
      {
        titulo: "5. Cámara: mira resultados y versatilidad",
        parrafos: [
          "Los megapíxeles indican la resolución nominal de una cámara, no la calidad final de la fotografía. Importan el tamaño del sensor, la óptica, la apertura, la estabilización, el enfoque y el procesamiento de imagen. Un sensor de muchos megapíxeles puede producir resultados mediocres si el procesamiento elimina detalles o falla con poca luz.",
          "Revisa qué cámaras traseras incorpora realmente el equipo: principal, ultra gran angular, teleobjetivo o sensor macro. No cuentes sensores auxiliares como si todos ofrecieran la misma utilidad. Un teleobjetivo óptico permite acercar la imagen sin depender únicamente de recortes digitales; una cámara ultra gran angular sirve para escenas amplias, aunque puede distorsionar los bordes.",
          "Busca muestras comparables tomadas con el mismo escenario, iluminación y configuración. Evalúa fotografía diurna, interiores, noche, retrato y video por separado. Si no hay muestras verificables, evita afirmar que una cámara es superior solo por su resolución."
        ],
      },
      {
        titulo: "6. Batería, carga y conectividad",
        parrafos: [
          "Los mAh expresan capacidad eléctrica, no horas garantizadas. La autonomía depende de pantalla, procesador, señal móvil, software, temperatura y patrón de uso. Para comparar duración, prioriza pruebas independientes con metodología similar y revisa si el resultado corresponde a Wi-Fi, red móvil, video o uso mixto.",
          "Los vatios expresan potencia de carga, pero la cifra máxima no se mantiene durante todo el proceso. El teléfono, el cargador, el cable y el protocolo deben ser compatibles; además, la potencia suele disminuir cuando la batería se acerca a su carga completa. Comprueba si el cargador viene incluido y cuánto tarda una prueba medida, no solo la promesa de carga rápida.",
          "En conectividad, confirma las bandas móviles compatibles con tu operador y país, además de Wi-Fi, Bluetooth, NFC, eSIM o puerto USB según tus necesidades. Que una ficha diga 5G no garantiza compatibilidad con todas las bandas ni cobertura en tu zona."
        ],
      },
      {
        titulo: "7. Software, soporte y vida útil",
        parrafos: [
          "La experiencia no termina en el hardware. Revisa la versión de Android con la que salió, la política oficial de actualizaciones, la frecuencia de parches de seguridad y la fecha desde la que el fabricante cuenta el soporte. Una promesa de actualizaciones debe atribuirse al fabricante y conviene verificarla en su página oficial.",
          "También considera la política de garantía, disponibilidad de servicio técnico y facilidad para conseguir repuestos en tu región. Son factores menos llamativos que la cámara, pero pueden influir en cuánto tiempo puedes mantener el dispositivo en condiciones adecuadas.",
          "No confundas una interfaz con muchas funciones con una mejor experiencia para todos. Revisa aplicaciones preinstaladas, anuncios del sistema, permisos y posibilidad de desinstalar o desactivar lo que no necesitas."
        ],
      },
      {
        titulo: "8. Cierra la comparación con evidencia",
        parrafos: [
          "Haz una tabla con tus prioridades y asigna importancia antes de mirar qué teléfono gana. Por ejemplo, puedes dar prioridad alta a autonomía y soporte, media a cámara y baja a juegos si nunca juegas. Así evitas cambiar los criterios para justificar el modelo que más te gusta.",
          "En TecReview puedes comparar hasta cuatro productos de la misma categoría. Las filas técnicas se construyen con los datos registrados para esa categoría; si un valor falta, aparece «Sin dato». La ficha omite los campos para los que no existe información registrada: no completa valores por inferencia ni convierte una ausencia en una característica del producto. La sugerencia del comparador es informativa y no reemplaza el análisis de tus necesidades.",
          "El precio de referencia y la disponibilidad también deben revisarse con su contexto y fecha. Un precio registrado no garantiza que siga vigente en el comercio. Antes de decidir, contrasta el modelo exacto, la variante de memoria y las condiciones con el fabricante o el establecimiento correspondiente."
        ],
      },
    ],
    casoPractico: {
      titulo: "Ejemplo: dos teléfonos con la misma batería",
      descripcion:
        "Imagina dos modelos que anuncian 5.000 mAh. No concluyas que durarán lo mismo ni que uno gana por tener una pantalla de mayor resolución. Busca pruebas de autonomía realizadas con el mismo protocolo, revisa brillo y tasa de refresco usados, y comprueba si ambos tienen la misma conectividad activa. Si no existen pruebas comparables, registra la autonomía como desconocida y decide con los demás datos verificables."
    },
    erroresFrecuentes: [
      "Elegir por el número de megapíxeles o por la cantidad de cámaras sin revisar muestras.",
      "Suponer que más RAM virtual equivale a más memoria física.",
      "Comparar resultados de benchmark obtenidos con versiones o condiciones diferentes.",
      "Tomar los mAh o los vatios como garantía directa de autonomía o tiempo de carga.",
      "Ignorar la variante exacta, las bandas móviles y los años de soporte."
    ],
    listaVerificacion: [
      "Identifiqué mis tres usos principales y mi presupuesto máximo.",
      "Verifiqué el nombre completo y la variante de cada modelo.",
      "Comparé pruebas equivalentes y distinguí mediciones de datos del fabricante.",
      "Revisé soporte de software, garantía, conectividad y disponibilidad.",
      "Marqué como desconocido todo dato que no pude comprobar."
    ],
  },
  {
    slug: "bateria-y-carga-que-significan-los-numeros",
    titulo: "Batería de celular: cómo interpretar mAh, carga rápida y autonomía",
    extracto:
      "Aprende por qué dos baterías de igual capacidad pueden durar distinto, qué significan los vatios y cómo evaluar la carga sin dejarte llevar por el número más alto.",
    categoriaSlug: "celulares",
    categoriaEtiqueta: "Móviles",
    fecha: "2026-10-26",
    puntosClave: [
      "Los mAh describen capacidad eléctrica, no horas de pantalla.",
      "La potencia máxima de carga no se mantiene durante todo el proceso.",
      "Calor, hábitos y consumo del teléfono influyen en el envejecimiento.",
    ],
    secciones: [
      {
        titulo: "1. Qué mide realmente el valor en mAh",
        parrafos: [
          "mAh significa miliamperios-hora y expresa capacidad eléctrica. Es útil para conocer el tamaño nominal de la batería, pero no permite calcular por sí solo cuántas horas durará un celular. Para convertir capacidad en energía también importa el voltaje; y para estimar duración hace falta conocer el consumo del dispositivo.",
          "Piensa en dos teléfonos con una batería de 5.000 mAh. Uno puede durar más porque su pantalla consume menos, el procesador es más eficiente o el software gestiona mejor los procesos. El otro puede gastar más energía por brillo elevado, señal móvil débil, juegos exigentes o aplicaciones trabajando en segundo plano.",
          "Por eso no conviertas mAh en horas ni presentes una batería como «de todo el día» sin indicar condiciones. Para comparar autonomía, busca pruebas independientes que usen el mismo brillo, red, aplicaciones y duración de prueba. Si las metodologías son distintas, los resultados no son directamente comparables."
        ],
      },
      {
        titulo: "2. Capacidad, energía y consumo",
        parrafos: [
          "La capacidad en mAh no es exactamente lo mismo que la energía almacenada. La energía suele expresarse en vatios-hora (Wh), que considera capacidad y voltaje. En celulares, los fabricantes suelen destacar mAh porque es una cifra familiar, pero al comparar baterías de tecnologías o configuraciones distintas conviene no tratarla como una medida completa.",
          "El consumo se expresa en vatios (W) y cambia según lo que haga el equipo. Ver un video descargado puede consumir menos que transmitir video con señal móvil débil; jugar con brillo alto puede exigir más al procesador y a la pantalla. Incluso la temperatura ambiente puede alterar el comportamiento de la batería.",
          "La autonomía es el resultado de la energía disponible frente al consumo a lo largo del tiempo. No hay una fórmula sencilla que permita deducir horas de uso solo con la capacidad publicada."
        ],
      },
      {
        titulo: "3. Qué significan los vatios de carga",
        parrafos: [
          "La potencia de carga, expresada en vatios (W), indica la rapidez con la que puede transferirse energía en determinadas condiciones. La cifra anunciada suele ser un máximo, no una potencia constante desde 0 % hasta 100 %. El teléfono regula la carga según temperatura, nivel de batería y estado del sistema.",
          "Para alcanzar la potencia anunciada deben ser compatibles el teléfono, el cargador, el cable y el protocolo de carga. Si uno de esos elementos no es compatible, la carga puede realizarse a una potencia inferior. Comprueba también si el cargador viene incluido: en algunos productos se vende por separado.",
          "La carga suele ser más rápida en niveles bajos y se ralentiza al acercarse al 100 %. Por eso, una afirmación como «carga completa en X minutos» solo es útil si se conoce el punto de partida, el cargador utilizado, la temperatura y si el teléfono estaba encendido. Compara tiempos medidos bajo condiciones equivalentes."
        ],
      },
      {
        titulo: "4. Carga rápida, temperatura y degradación",
        parrafos: [
          "Las baterías de ion-litio envejecen con el tiempo y los ciclos de uso. La temperatura elevada acelera reacciones químicas que pueden reducir su capacidad con mayor rapidez. La carga rápida puede elevar la temperatura, pero el efecto depende del diseño térmico, la gestión de carga y las condiciones de uso; no es correcto afirmar que cualquier carga rápida daña inmediatamente la batería.",
          "Evita dejar el teléfono expuesto al sol, cargarlo bajo almohadas o mantas, o exigirle tareas intensivas mientras se calienta durante la carga. Si el dispositivo se calienta de forma inusual, desconecta accesorios no esenciales y consulta las indicaciones del fabricante. No lo enfríes de golpe ni lo metas en un refrigerador.",
          "Las funciones de carga optimizada o límite de carga, cuando existen, pueden reducir el tiempo que la batería permanece al 100 %. Sigue las recomendaciones específicas del fabricante: los nombres y opciones cambian entre marcas y versiones del sistema."
        ],
      },
      {
        titulo: "5. Ciclos y salud de batería",
        parrafos: [
          "Un ciclo equivalente representa haber consumido en total una cantidad equivalente al 100 % de la capacidad, aunque se haya usado en varias sesiones. Por ejemplo, gastar aproximadamente la mitad de la batería en dos días suma cerca de un ciclo equivalente. No significa que cada conexión al cargador sea un ciclo completo.",
          "La salud de batería es una estimación de la capacidad actual frente a la capacidad cuando era nueva. No todos los fabricantes la muestran, ni todos calculan el porcentaje de la misma manera. Si el sistema no ofrece ese dato, no lo deduzcas a partir de cuánto tarda en cargar o de una sola jornada de uso.",
          "Una reducción gradual de autonomía es esperable con el envejecimiento. Si notas apagados inesperados, hinchazón, calor anormal o cambios bruscos, deja de usar el dispositivo si hay señales físicas de daño y solicita revisión técnica. Una batería hinchada no debe perforarse ni presionarse."
        ],
      },
      {
        titulo: "6. Cómo leer una prueba de autonomía",
        parrafos: [
          "Antes de confiar en una cifra de horas, identifica qué se midió: reproducción continua de video, navegación web, llamadas, juego o uso mixto. Una prueba de video repetido no representa necesariamente una jornada con cámara, GPS, datos móviles y mensajería.",
          "Revisa el brillo, la frecuencia de actualización, el tipo de red, el volumen, las aplicaciones y la versión de software. También importa si la prueba empieza con batería nueva o con un equipo que ya ha tenido ciclos de uso. Los resultados son más útiles cuando el laboratorio explica el protocolo y lo aplica de manera consistente.",
          "Una experiencia personal puede servir como referencia anecdótica, pero no debe presentarse como medición universal. En TecReview diferenciamos pruebas documentadas, cifras del fabricante y datos que no están disponibles."
        ],
      },
      {
        titulo: "7. Qué revisar antes de elegir un celular",
        parrafos: [
          "No te quedes solo con la capacidad. Busca pruebas de autonomía del modelo exacto, tiempo medido de carga, compatibilidad del cargador, posibilidad de limitar la carga y disponibilidad de reemplazo de batería. Si el fabricante publica una política de ciclos o una garantía específica para la batería, revisa las condiciones y excepciones.",
          "Considera tu rutina: si pasas muchas horas fuera de casa, usas GPS o dependes de datos móviles, la autonomía sostenida puede importar más que una carga muy rápida. Si normalmente tienes acceso a un enchufe y haces recargas breves, la velocidad de carga puede ser más relevante.",
          "En la ficha de TecReview, compara los datos registrados y recuerda que un campo ausente no significa que el dispositivo tenga un valor malo: significa que no hay información registrada. El comparador lo señala como «Sin dato» y la ficha omite los campos sin información."
        ],
      },
    ],
    casoPractico: {
      titulo: "Ejemplo: ¿qué teléfono elegirías?",
      descripcion:
        "El modelo A anuncia 5.000 mAh y 33 W; el modelo B también anuncia 5.000 mAh y 67 W. Con esos datos solo sabes que B declara una potencia máxima superior. No sabes cuál dura más ni cuánto tarda en completar una carga real. Para resolverlo, busca una prueba de autonomía equivalente y una medición de carga con cargador compatible. Si no encuentras esos datos, no atribuyas una ventaja que la ficha no demuestra."
    },
    erroresFrecuentes: [
      "Traducir 5.000 mAh directamente a un número de horas.",
      "Suponer que el cargador de más vatios siempre carga más rápido cualquier teléfono.",
      "Comparar tiempos de carga sin comprobar el porcentaje inicial y el cargador utilizado.",
      "Creer que cada conexión al cargador equivale a un ciclo completo.",
      "Afirmar que la carga rápida destruye por sí sola la batería."
    ],
    listaVerificacion: [
      "Busqué pruebas de autonomía del modelo exacto y revisé su metodología.",
      "Comprobé potencia compatible, protocolo, cable y cargador incluido.",
      "Revisé si hay opciones de carga optimizada o límite de carga.",
      "Consideré mi rutina y las tareas que más consumen energía.",
      "No confundí cifras del fabricante con resultados de laboratorio."
    ],
  },
  {
    slug: "portatiles-para-estudiar",
    titulo: "Qué portátil elegir para estudiar: RAM, procesador y pantalla",
    extracto:
      "Una guía para elegir un portátil según tu carrera y tus programas: aprende a detectar cuellos de botella y a priorizar lo que sí podrás aprovechar.",
    categoriaSlug: "portatiles",
    categoriaEtiqueta: "Laptops / PCs",
    fecha: "2026-10-26",
    puntosClave: [
      "El programa que usarás determina qué componente debes priorizar.",
      "El nombre Core o Ryzen no basta: compara modelo, generación y consumo.",
      "RAM soldada, almacenamiento ampliable y pantalla cambian la vida útil.",
    ],
    secciones: [
      {
        titulo: "1. Empieza por los programas de tu carrera",
        parrafos: [
          "Antes de buscar marcas, haz una lista de los programas que necesitas hoy y los que probablemente usarás durante los próximos años. Navegador, videollamadas y documentos tienen exigencias distintas a máquinas virtuales, IDE, bases de datos locales, edición de video, modelado 3D o software de ingeniería.",
          "Comprueba los requisitos recomendados —no solo los mínimos— de las aplicaciones principales. Revisa también si tu universidad exige Windows, una versión concreta del sistema o compatibilidad con hardware especializado. Si una aplicación no funciona en tu sistema operativo, una ficha potente no resolverá ese problema.",
          "Define tres niveles: imprescindible, conveniente y prescindible. Así puedes priorizar memoria o procesador antes que una pantalla táctil o una tarjeta gráfica dedicada que quizá no usarás."
        ],
      },
      {
        titulo: "2. Procesador: compara el modelo completo",
        parrafos: [
          "Intel Core, Core Ultra y AMD Ryzen agrupan familias con modelos de distintas generaciones y segmentos. La etiqueta comercial por sí sola no permite concluir cuál es más rápido. Anota el nombre completo del procesador y busca su generación, cantidad de núcleos e hilos, límites de potencia y gráficos integrados.",
          "Los núcleos ayudan a ejecutar tareas en paralelo, pero el rendimiento depende también de la arquitectura, frecuencia, caché y consumo permitido por el portátil. Dos equipos con el mismo procesador pueden rendir distinto si uno tiene mejor refrigeración o permite sostener más potencia.",
          "Para tareas de programación, por ejemplo, compilar proyectos, ejecutar contenedores o levantar máquinas virtuales puede exigir CPU y memoria durante periodos largos. Para documentos y navegación, un procesador moderno de entrada puede ser suficiente. No pagues por una etiqueta de gama alta si tus programas no aprovechan esa capacidad."
        ],
      },
      {
        titulo: "3. RAM: capacidad, canales y posibilidad de ampliación",
        parrafos: [
          "La RAM mantiene activos el sistema, las aplicaciones y los datos que estás usando. Cuando falta memoria, el equipo puede recurrir al almacenamiento como memoria virtual, pero el SSD es mucho más lento que la RAM. Esto puede traducirse en pausas, recargas de pestañas o lentitud al alternar entre herramientas.",
          "No existe una cantidad universal para todos los estudiantes. Evalúa el uso simultáneo: navegador con muchas pestañas, IDE, emulador, videollamada, herramientas de diseño o máquinas virtuales. Consulta los requisitos recomendados de los programas que usarás y deja margen para el crecimiento.",
          "Antes de comprar, averigua si la memoria está soldada, si hay ranuras libres, cuál es el máximo admitido y qué configuración viene instalada. Dos portátiles anunciados con la misma capacidad pueden tener posibilidades de ampliación muy diferentes. No cuentes la RAM virtual del sistema como si fuera memoria física."
        ],
      },
      {
        titulo: "4. SSD: capacidad y posibilidad de reemplazo",
        parrafos: [
          "Un SSD reduce los tiempos de arranque y carga frente a un disco duro mecánico. Sin embargo, no todos los SSD ofrecen el mismo rendimiento: existen interfaces y generaciones distintas, y el comportamiento depende también del controlador y del diseño del equipo.",
          "La capacidad debe contemplar sistema operativo, aplicaciones, documentos, repositorios, archivos de clase y proyectos. Si trabajas con video, máquinas virtuales o datasets, el espacio se consume rápidamente. Revisa cuánto almacenamiento queda disponible después de instalar el sistema y si existe una segunda ranura o posibilidad de reemplazo.",
          "No confundas una ranura M.2 con garantía de compatibilidad universal: hay formatos y protocolos distintos. Antes de planear una ampliación, consulta el manual de servicio del modelo exacto."
        ],
      },
      {
        titulo: "5. Gráficos integrados o tarjeta dedicada",
        parrafos: [
          "Los gráficos integrados comparten recursos del sistema y suelen ser suficientes para ofimática, programación general, reproducción multimedia y tareas visuales moderadas. Una GPU dedicada puede ser necesaria para juegos exigentes, renderizado, edición avanzada o aplicaciones que aprovechen aceleración gráfica.",
          "No elijas una GPU solo por el nombre. Comprueba el modelo exacto, la memoria gráfica, el consumo configurado y las pruebas del portátil concreto. En equipos delgados, la refrigeración y los límites de potencia pueden reducir el rendimiento sostenido.",
          "También revisa los requisitos del software de tu carrera. Algunas aplicaciones dependen de compatibilidad específica con CUDA, DirectX, OpenGL u otras tecnologías. Una GPU más potente no ayuda si el programa que necesitas no la utiliza."
        ],
      },
      {
        titulo: "6. Pantalla, teclado y cámara: lo que usas todos los días",
        parrafos: [
          "La pantalla merece atención porque pasarás horas frente a ella. Revisa tamaño, resolución, tipo de panel, brillo medido cuando esté disponible, acabado mate o brillante y cobertura de color si haces diseño o fotografía. Una resolución alta no compensa un brillo insuficiente o colores poco precisos.",
          "El teclado influye en la escritura prolongada: comprueba distribución en español, recorrido, tamaño de teclas y presencia de teclado numérico si lo necesitas. El touchpad, la cámara y los micrófonos también importan para clases virtuales y reuniones.",
          "Si puedes, prueba el equipo físicamente. Una ficha no revela por completo la rigidez de la base, la comodidad del teclado, el ruido de ventiladores o la facilidad de abrir la tapa."
        ],
      },
      {
        titulo: "7. Batería, peso y conectividad",
        parrafos: [
          "La capacidad de batería no garantiza horas de uso. El procesador, la pantalla, el brillo, la red y la carga de trabajo cambian el consumo. Busca pruebas de autonomía del modelo exacto y confirma qué escenario se midió. Una prueba de reproducción de video no equivale a compilar código o hacer videollamadas.",
          "Revisa el peso del equipo y del cargador: ambos cuentan si lo transportarás todos los días. Un portátil liviano puede ser más cómodo, pero quizá tenga menos puertos o memoria soldada. Comprueba USB-A, USB-C, HDMI, lector de tarjetas, conector de audio y si USB-C admite carga o salida de video; la forma del puerto no garantiza todas esas funciones.",
          "Consulta Wi-Fi y Bluetooth, garantía local y disponibilidad de servicio técnico. La posibilidad de reparar o ampliar el equipo puede ser más valiosa que una mejora pequeña en el procesador."
        ],
      },
      {
        titulo: "8. Tres perfiles de estudiante, tres prioridades",
        parrafos: [
          "Para documentos, navegación y clases virtuales, prioriza una experiencia fluida, pantalla cómoda, cámara suficiente, teclado y autonomía. No necesitas pagar automáticamente por una GPU dedicada.",
          "Para programación, revisa RAM ampliable, procesador capaz de sostener cargas, SSD con espacio suficiente, teclado y compatibilidad con tus herramientas. Si usarás máquinas virtuales, emuladores o contenedores, consulta sus requisitos y deja margen de memoria.",
          "Para diseño, arquitectura, ingeniería o edición, identifica el software exacto y sus requisitos de GPU, RAM, pantalla y almacenamiento. No asumas que todos los programas profesionales necesitan tarjeta dedicada ni que cualquier GPU sirve: valida la compatibilidad y las recomendaciones del desarrollador."
        ],
      },
      {
        titulo: "9. Antes de decidir: identifica los costos ocultos",
        parrafos: [
          "Comprueba si incluye sistema operativo con licencia, cargador, garantía y teclado con la distribución que necesitas. Un precio inicial bajo puede requerir ampliación de RAM, almacenamiento o accesorios. Calcula el costo total con esas necesidades, no solo el valor publicado.",
          "Verifica el modelo exacto y su configuración: los fabricantes pueden vender el mismo nombre comercial con procesadores, pantallas y memorias diferentes. Pide el código de producto o SKU y contrástalo con la ficha oficial.",
          "En TecReview, utiliza el catálogo y el comparador para revisar los datos registrados. Si un campo no aparece o figura como «Sin dato», no asumas que el equipo incluye esa característica: confirma el detalle en la documentación del fabricante."
        ],
      },
    ],
    casoPractico: {
      titulo: "Ejemplo: portátil para desarrollo de software",
      descripcion:
        "Una estudiante necesita usar un IDE, navegador con varias pestañas, base de datos local y ocasionalmente contenedores. Antes de escoger por el nombre del procesador, debe revisar la RAM recomendada por sus herramientas, si puede ampliarla, cuánto espacio ocupa el SSD y si la refrigeración mantiene el rendimiento durante compilaciones. Una GPU dedicada puede no ser prioritaria si sus proyectos no usan aceleración gráfica."
    },
    erroresFrecuentes: [
      "Comprar por la etiqueta Core i5 o Ryzen 5 sin comprobar generación y modelo exacto.",
      "Suponer que la RAM se puede ampliar sin revisar si está soldada.",
      "Pensar que todos los puertos USB-C admiten carga y salida de video.",
      "Elegir una GPU dedicada sin que el software de estudio la necesite.",
      "Confundir autonomía anunciada con duración en programación o videollamadas."
    ],
    listaVerificacion: [
      "Consulté los requisitos recomendados de mis programas principales.",
      "Verifiqué el procesador completo, la RAM instalada y su ampliación.",
      "Revisé capacidad, tipo y posibilidad de reemplazo del SSD.",
      "Comprobé pantalla, teclado, peso, puertos y autonomía medida.",
      "Confirmé SKU, sistema operativo, garantía y costo de posibles ampliaciones."
    ],
  },
  {
    slug: "auriculares-anc-codecs-y-autonomia",
    titulo: "Auriculares Bluetooth: ANC, códecs y sonido sin mitos",
    extracto:
      "Entiende qué hacen la cancelación de ruido y los códecs, qué limita la calidad inalámbrica y qué revisar según escuches música, estudies o juegues.",
    categoriaSlug: "auriculares",
    categoriaEtiqueta: "Auriculares",
    fecha: "2026-10-26",
    puntosClave: [
      "ANC reduce ciertos ruidos; no crea silencio ni sustituye el ajuste físico.",
      "El códec debe ser compatible en ambos extremos y no define por sí solo el sonido.",
      "Micrófonos, latencia, comodidad y autonomía importan tanto como las siglas.",
    ],
    secciones: [
      {
        titulo: "1. ANC y aislamiento pasivo hacen trabajos distintos",
        parrafos: [
          "El aislamiento pasivo depende de la forma del auricular, las almohadillas y el sellado del oído. Un buen ajuste reduce físicamente parte del ruido exterior y también ayuda a que los graves se reproduzcan como fueron diseñados.",
          "La cancelación activa de ruido (ANC) utiliza micrófonos y procesamiento para generar una señal que reduce parte del sonido ambiental. Suele ser especialmente útil con ruidos constantes de baja frecuencia, como motores o ventilación. Los sonidos repentinos, voces cercanas y ruidos variables pueden ser más difíciles de cancelar.",
          "Una ficha que solo dice «incluye ANC» confirma la presencia de la función, no su eficacia. Busca pruebas independientes que midan reducción por frecuencia y evalúen el comportamiento en transporte, oficina o calle. También revisa si el ANC produce presión percibida, siseo o cambios en el sonido."
        ],
      },
      {
        titulo: "2. Ajuste, almohadillas y comodidad",
        parrafos: [
          "En auriculares intrauditivos, el tamaño de la almohadilla afecta comodidad, aislamiento y respuesta de graves. Si el sello no es adecuado, puede entrar ruido y el sonido perder cuerpo, incluso si el producto tiene ANC.",
          "En modelos de diadema, observa presión sobre la cabeza, fuerza de sujeción, peso, ventilación y material de las almohadillas. Un modelo puede sonar bien en una prueba breve y resultar incómodo después de una hora.",
          "Si es posible, pruébalos durante un tiempo razonable. Para uso prolongado, comodidad y ajuste pueden importar más que una lista extensa de códecs o modos de sonido."
        ],
      },
      {
        titulo: "3. Códecs Bluetooth: qué significan SBC, AAC, LDAC y aptX",
        parrafos: [
          "Un códec define cómo se codifica y transmite el audio por Bluetooth. SBC es el códec básico común en dispositivos Bluetooth; AAC es frecuente en determinados ecosistemas; LDAC y distintas variantes de aptX ofrecen otros perfiles de transmisión. Sus resultados dependen de la implementación, el dispositivo emisor, el receptor y las condiciones de conexión.",
          "Para usar un códec, tanto el teléfono o computador como los auriculares deben admitirlo. Si solo uno lo soporta, la conexión negociará otro formato compatible. Por eso, una lista de códecs en la caja no garantiza que tu teléfono utilice el que esperas.",
          "Un códec de mayor tasa de bits no garantiza automáticamente que escucharás mejor. Influyen la calidad de la grabación, el ajuste, los transductores, la afinación, el procesamiento y tu capacidad para distinguir cambios. No elijas unos auriculares únicamente porque su lista de códecs sea más larga."
        ],
      },
      {
        titulo: "4. Calidad de sonido: no se resume en una sigla",
        parrafos: [
          "Los transductores convierten la señal eléctrica en sonido, pero el resultado depende de su diseño, la acústica del auricular y la afinación. Dos modelos con el mismo tamaño de driver pueden sonar muy distintos.",
          "Busca mediciones de respuesta en frecuencia y revisiones que describan graves, medios, agudos, distorsión y consistencia entre unidades. Una curva no dicta por sí sola si el sonido te gustará, pero permite entender si hay realces o caídas importantes.",
          "Considera si puedes ajustar ecualización y si la aplicación permite guardar perfiles. La ecualización puede adaptar el sonido a tus preferencias, aunque no corrige todos los límites físicos ni reemplaza un buen diseño."
        ],
      },
      {
        titulo: "5. Micrófonos y llamadas",
        parrafos: [
          "La calidad de reproducción musical no predice la calidad del micrófono. Si haces reuniones o llamadas desde la calle, busca pruebas de voz con ruido de fondo, viento y ambientes interiores. La reducción de ruido del micrófono puede ayudar, pero a veces altera la voz.",
          "Comprueba cuántos micrófonos incorpora, si tiene modo de transparencia, cómo cambia la calidad al activar ANC y si admite conexión multipunto. Multipunto permite mantener conexión con más de un dispositivo compatible, pero el comportamiento concreto depende del modelo.",
          "Si el uso principal son clases virtuales o trabajo, prioriza inteligibilidad de voz, estabilidad de conexión y controles accesibles antes que funciones de audio espacial que quizá uses poco."
        ],
      },
      {
        titulo: "6. Latencia y videojuegos",
        parrafos: [
          "La latencia es el retraso entre la acción y el sonido que escuchas. Puede notarse en videojuegos, instrumentos, edición o video cuando imagen y audio dejan de coincidir. En películas y plataformas, el sistema puede compensar parte del retraso; en juegos competitivos, esa compensación no siempre existe.",
          "Los modos de baja latencia pueden reducir el retraso, a menudo con compromisos en calidad, estabilidad o consumo. No asumas que Bluetooth significa siempre la misma latencia: depende del códec, el dispositivo, el sistema y la implementación.",
          "Si el audio sincronizado es crítico, busca mediciones del conjunto teléfono o computador más auriculares. Para juegos competitivos, una conexión cableada o un sistema inalámbrico diseñado para baja latencia puede ser más adecuado."
        ],
      },
      {
        titulo: "7. Autonomía: auriculares y estuche por separado",
        parrafos: [
          "En modelos TWS, distingue las horas que duran los auriculares por carga de la energía adicional que aporta el estuche. La cifra combinada puede representar varias recargas y no significa que puedas escuchar continuamente durante todo ese tiempo sin guardar los auriculares.",
          "La autonomía cambia con volumen, ANC, llamadas, códec, temperatura y antigüedad de la batería. Compara cifras con ANC activado y desactivado si el fabricante las publica. Una prueba independiente del modelo exacto es más útil que una cifra aislada.",
          "Comprueba el tiempo de carga, si admite carga inalámbrica, el tipo de conector y si existe carga rápida. Estas funciones importan de manera distinta según tu rutina: alguien que viaja a diario puede valorar más la autonomía por sesión que la carga inalámbrica del estuche."
        ],
      },
      {
        titulo: "8. Resistencia, controles y conexión",
        parrafos: [
          "La clasificación IP indica resistencia bajo condiciones de ensayo específicas; no convierte automáticamente un producto en impermeable para cualquier situación. Revisa qué nivel declara el fabricante y qué cubre la garantía. Sudor, lluvia y agua salada no son escenarios equivalentes.",
          "Prueba controles físicos o táctiles, detección de uso, modo transparencia y aplicación. Verifica si los controles se pueden personalizar y si las funciones esenciales siguen disponibles sin instalar una aplicación.",
          "Si alternas entre computador y celular, revisa multipunto, estabilidad y facilidad para cambiar de fuente. Comprueba también el alcance real en tu entorno: paredes e interferencias pueden afectar la conexión."
        ],
      },
      {
        titulo: "9. Elige según el escenario",
        parrafos: [
          "Para estudiar o trabajar en espacios ruidosos, prioriza ajuste cómodo, ANC eficaz en ruido constante, modo transparencia y micrófonos claros. Para transporte, valora también estabilidad, controles sencillos y funda o estuche fácil de guardar.",
          "Para música, prioriza comodidad, afinación y calidad de sonido evaluada con pruebas o escucha propia. Un códec avanzado puede ser un extra si ambos dispositivos son compatibles, no una garantía de mejor experiencia.",
          "Para videojuegos, revisa latencia medida, compatibilidad con la plataforma y calidad del micrófono. Para ejercicio, presta atención a ajuste, resistencia al sudor y controles que puedas usar en movimiento."
        ],
      },
    ],
    casoPractico: {
      titulo: "Ejemplo: auriculares con LDAC frente a otros con AAC",
      descripcion:
        "No concluyas que el modelo LDAC suena mejor por tener una sigla más avanzada. Primero confirma que tu teléfono admite LDAC y que la conexión lo está utilizando. Después compara comodidad, afinación, micrófonos, ANC y autonomía con pruebas equivalentes. Si el ajuste del modelo AAC es mejor para tu oído, esa diferencia puede importar mucho más que el códec."
    },
    erroresFrecuentes: [
      "Creer que ANC elimina cualquier ruido, incluidas voces y sonidos repentinos.",
      "Elegir por LDAC o aptX sin comprobar compatibilidad con el teléfono.",
      "Suponer que más drivers o más milímetros garantizan mejor sonido.",
      "Confundir autonomía del estuche con horas continuas de reproducción.",
      "Comprar para videojuegos sin revisar latencia medida y compatibilidad."
    ],
    listaVerificacion: [
      "Identifiqué el uso principal: música, estudio, llamadas, transporte o juegos.",
      "Comprobé ajuste, comodidad y aislamiento pasivo.",
      "Verifiqué códecs compatibles en el teléfono y los auriculares.",
      "Busqué pruebas de ANC, micrófono, sonido y latencia según mi prioridad.",
      "Separé autonomía por carga de la autonomía total con el estuche."
    ],
  },
];

export function obtenerArticuloPorSlug(
  slug: string,
): ArticuloBlog | undefined {
  return ARTICULOS_BLOG.find((articulo) => articulo.slug === slug);
}

/**
 * Texto completo del artículo, usado para la estimación de lectura y para
 * verificar que el contenido editorial conserve sus contratos.
 */
export function textoArticulo(articulo: ArticuloBlog): string {
  return [
    articulo.titulo,
    articulo.extracto,
    ...articulo.puntosClave,
    ...articulo.secciones.flatMap((seccion) => [
      seccion.titulo,
      ...seccion.parrafos,
    ]),
    articulo.casoPractico.titulo,
    articulo.casoPractico.descripcion,
    ...articulo.erroresFrecuentes,
    ...articulo.listaVerificacion,
  ].join(" ");
}

/**
 * Calcula una estimación de lectura a partir del contenido real del artículo.
 * Es una referencia, no una métrica editorial inventada.
 */
export function calcularMinutosLectura(articulo: ArticuloBlog): number {
  const palabras = textoArticulo(articulo)
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(palabras / 200));
}
