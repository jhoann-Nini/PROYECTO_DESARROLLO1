exec(open(sys.argv[1]+'/comun.py').read())
D='2026-12-16'; SP='Especificaciones técnicas'
NPA=NP+' La ficha técnica de Apple no lo indica.'
def ap(f,modelo,num): return [('om','alta/'+f,f'Apple Soporte Colombia — {modelo}, especificaciones técnicas',f'https://support.apple.com/es-co/{num}',None,'Colombia')]
def apple(slug,pid,modelo,var,f,num,tipo,anc,sinanc,total,wl,puerto,ip,peso,caja):
    dl(slug,pid,modelo,var,ap(f,modelo,num),[
     tipo,
     ('t','audio.driver','Controlador de alta excursión diseñado por Apple','Controlador de alta excursión diseñado por Apple (tamaño no publicado)'),
     ('np','audio.frequency_response',NPA),
     ('t','audio.anc',['Cancelación Activa de Ruido','Modo Ambiente'],'Cancelación activa de ruido y modo Ambiente'),
     ('np','audio.codecs',NPA),
     ('t','audio.spatial','Audio Espacial personalizado con seguimiento dinámico de la cabeza','Sí, personalizado y con seguimiento de la cabeza'),
     ('t','audio.microphones',['Dos micrófonos con tecnología beamforming','Micrófono orientado hacia adentro'],'Dos micrófonos beamforming y uno interno en cada auricular'),
     anc,sinanc,total,
     ('t','battery.charging','5 minutos en el estuche te dan aproximadamente 1 hora de audio','5 min en el estuche dan cerca de 1 h de audio'),
     wl,('t','connectivity.bluetooth','Tecnología inalámbrica Bluetooth 5.3','Bluetooth 5.3'),
     ('np','connectivity.multipoint',NPA),puerto,ip,
     ('n','weight',SP+', Tamaño y peso',f'Peso: {peso} g','g',M(peso,'g'),OFF,{'nombre':'Peso de cada auricular'}),
     ('n','weight.case',SP+', Tamaño y peso',f'Peso: {caja} g','g',M(caja,'g'),OFF)])
apple('apple-airpods-5-estuche-inalambrico','N17','AirPods 5 con Estuche de Carga Inalámbrica',[('estandar',{'estuche':'Carga inalámbrica (USB-C)'})],'airpods5','148760',
 ('t','audio.type','AirPods 5 con Estuche de Carga Inalámbrica (cada uno)','Inalámbricos independientes (un auricular por oído)'),
 ('n','battery.playback_anc_on',SP+', Batería','Hasta 5 horas de batería con una sola carga y con la Cancelación Activa de Ruido activada','h',M(5,'h'),ANC),
 ('n','battery.playback_anc_off',SP+', Batería','Hasta 7 horas de batería con una sola carga con Control de Ruido desactivado','h',M(7,'h'),SANC),
 ('t','battery.total_with_case','Hasta 22 horas de batería con la Cancelación Activa de Ruido activada','Hasta 22 h con el estuche (con cancelación activada)'),
 ('t','battery.wireless_charging','Funciona con el conector USB-C, el cargador del Apple Watch o cargadores con certificación Qi','Sí: cargador del Apple Watch o Qi'),
 ('t','connectivity.port','Funciona con el conector USB-C','USB-C (en el estuche)'),
 ('t','protection.rating','Resistentes al polvo, al agua y al sudor (IP57)','IP57'),4.3,34.7)
apple('apple-airpods-pro-3','N18','AirPods Pro 3',[('estandar',{'estuche':'MagSafe (USB-C)'})],'airpodspro3','125135',
 ('t','audio.type',['AirPods Pro 3 (cada uno)','Almohadillas de silicón (cinco tamaños: XXS, XS, S, M, L)'],'Intraurales inalámbricos independientes, con almohadillas de silicona'),
 ('n','battery.playback_anc_on',SP+', Batería','Hasta 8 horas de audio con una sola carga con la Cancelación Activa de Ruido activada','h',M(8,'h'),ANC),
 ('np','battery.playback_anc_off',NP+' Apple solo publica la autonomía con la cancelación de ruido activada.'),
 ('t','battery.total_with_case','Hasta 24 horas de audio con la Cancelación Activa de Ruido activada','Hasta 24 h con el estuche (con cancelación activada)'),
 ('t','battery.wireless_charging','Funciona con el cargador MagSafe, el cargador del Apple Watch, cargadores con certificación Qi o con un conector USB-C','Sí: MagSafe, cargador del Apple Watch o Qi'),
 ('t','connectivity.port','o con un conector USB-C','USB-C (en el estuche)'),
 ('t','protection.rating','Resistentes al polvo, al agua y al sudor (IP57): AirPods Pro y estuche de carga','IP57 (auriculares y estuche)'),5.55,43.99)

# ---------------- Sony ----------------
SP='Especificaciones'
NPS=NP+' La Guía de ayuda de Sony no lo indica.'
SPA=NP+' La Guía de ayuda de Sony no lo indica (las páginas de producto de Sony no se pudieron descargar).'
L=lambda l:{'loc':l}
DIA='Son de diadema: no tienen estuche de carga (el que incluyen es solo de transporte).'
dl('sony-wh-1000xm6','N19','Sony WH-1000XM6',[('estandar',{'modelo':'WH-1000XM6'})],
 [('om','alta/xm6','Sony — WH-1000XM6, Guía de ayuda (PDF)','https://helpguide.sony.net/mdr/2984/v1/es/print.pdf',None,None)],[
 ('t','audio.type',['Auriculares estéreo inalámbricos con cancelación de ruido','al realizar la conexión con el cable de auriculares'],'Auriculares estéreo inalámbricos; también admiten cable de auriculares'),
 ('np','audio.driver',SPA),
 ('t','audio.frequency_response','4 Hz - 40 000 Hz (IEC)','4 Hz a 40 kHz (IEC, con cable y encendidos)'),
 ('t','audio.anc',['Función de cancelación de ruido: ON','Modo sonido ambiente: ON'],'Cancelación activa de ruido y modo Sonido ambiente',L('Tiempo de funcionamiento disponible')),
 ('t','audio.codecs','SBC AAC LDAC LC3','SBC, AAC, LDAC y LC3 (LE Audio)'),
 ('t','audio.spatial','Uso de 360 Upmix for Cinema','Sí (360 Reality Audio y 360 Upmix for Cinema)',L('Índice')),
 ('t','audio.microphones',['Micrófonos con función de cancelación de ruido (internos) (izquierda, derecha)','Micrófonos con función de cancelación de ruido (externos) y micrófonos de captura de voz (izquierda, derecha)'],'Micrófonos externos e internos para cancelación de ruido y de captura de voz, en ambos lados (Sony no da el número en la guía)',L('Ubicación y funciones de las partes')),
 ('n','battery.playback_anc_on','Tiempo de funcionamiento disponible (códec AAC)','AAC Función de cancelación de ruido: ON Máx. 30 horas','h',M(30,'h'),ANC,{'nombre':'Autonomía con cancelación de ruido (AAC)'}),
 ('n','battery.playback_anc_off','Tiempo de funcionamiento disponible (códec AAC)','AAC OFF Máx. 40 horas','h',M(40,'h'),SANC,{'nombre':'Autonomía sin cancelación de ruido (AAC)'}),
 ('na','battery.total_with_case',DIA),
 ('t','battery.charging',['Tiempo de carga: Aprox. 3,5 horas','Después de 3 minutos de carga es posible reproducir aproximadamente 3 horas'],'Carga completa en unos 3,5 h; 3 min dan cerca de 3 h con cargador USB PD'),
 ('np','battery.wireless_charging',NPS),
 ('t','connectivity.bluetooth','Especificación Bluetooth versión 5.3','Bluetooth 5.3'),
 ('t','connectivity.multipoint','Conexión de los auriculares con 2 dispositivos a la vez (conexión multipunto)','Sí, con 2 dispositivos',L('Conexión multipunto')),
 ('t','connectivity.port','con el cable USB Type-C suministrado para cargar los auriculares','USB-C (carga); también cable de auriculares',L('Ubicación y funciones de las partes')),
 ('np','protection.rating',NPS),
 ('t','weight','Aprox. 254 g','254 g aproximados (no se compara)'),
 ('na','weight.case',DIA),
])
dl('sony-wf-1000xm6','N20','Sony WF-1000XM6',[('estandar',{'modelo':'WF-1000XM6'})],
 [('om','alta/wf6','Sony — WF-1000XM6, Guía de ayuda (PDF, traducción automática de Sony)','https://helpguide.sony.net/mdr/2985/v1/es/print.pdf',None,None)],[
 ('t','audio.type',['Auriculares estéreo inalámbricos con cancelación de ruido','Almohadillas de aislamiento acústico para auriculares (XS (2), S (2), M (2), L (2))'],'Intraurales inalámbricos independientes, con almohadillas',L('Contenido de la caja')),
 ('np','audio.driver',SPA),('np','audio.frequency_response',NPS),
 ('t','audio.anc',['Función de cancelación de ruido: Activa','Modo de sonido ambiente: Activo'],'Cancelación activa de ruido y modo Sonido ambiente',L('Tiempo de funcionamiento disponible')),
 ('t','audio.codecs',['SBC, AAC, LDAC','Cuando se conectan los auriculares mediante LE Audio, es compatible con LC3'],'SBC, AAC, LDAC y LC3 (LE Audio)',L('Códecs compatibles')),
 ('t','audio.spatial','Sonido espacial y seguimiento de la cabeza','Sí (360 Reality Audio, con seguimiento de la cabeza)',L('Funciones de la aplicación')),
 ('t','audio.microphones','Micrófonos (izquierdo, derecho)','Micrófonos en ambos lados (Sony no da el número en la guía)',L('Ubicación y funciones de las partes')),
 ('n','battery.playback_anc_on','Tiempo de funcionamiento disponible (códec AAC)','AAC Función de cancelación de ruido: Activa Máximo 8 horas','h',M(8,'h'),ANC,{'nombre':'Autonomía con cancelación de ruido (AAC)'}),
 ('n','battery.playback_anc_off','Tiempo de funcionamiento disponible (códec AAC)','AAC Inactivo Máximo 12 horas','h',M(12,'h'),SANC,{'nombre':'Autonomía sin cancelación de ruido (AAC)'}),
 ('np','battery.total_with_case',NPS),
 ('t','battery.charging',['Aprox. 1,5 horas (auriculares)','Aprox. 2 horas (estuche de carga)','Tras 5 minutos de carga, se puede reproducir música durante aproximadamente 1 hora'],'Auriculares en 1,5 h y estuche en 2 h; 5 min dan cerca de 1 h'),
 ('t','battery.wireless_charging','compatible con los cargadores inalámbricos que cumplen la Qi estándar','Sí: Qi',L('Carga')),
 ('np','connectivity.bluetooth',NP+' La guía de Sony indica Bluetooth sin dar la versión.'),
 ('t','connectivity.multipoint','Conexión de los auriculares con 2 dispositivos a la vez (conexión multipunto)','Sí, con 2 dispositivos',L('Conexión multipunto')),
 ('t','connectivity.port','Puerto USB Type-C','USB-C (en el estuche)',L('Ubicación y funciones de las partes')),
 ('t','protection.rating',['Los auriculares cumplen IPX4 en IEC 60529','El estuche de carga no es resistente al agua'],'IPX4 (solo los auriculares)',L('Resistencia al agua')),
 ('t','weight','Aprox. 6,5 g × 2','6,5 g aproximados cada auricular (no se compara)'),
 ('t','weight.case','Aprox. 47 g (estuche de carga)','47 g aproximados'),
])

# ---------------- Bose ----------------
SP='Technical Specifications'
NPB=NP+' La página de Bose no lo indica.'
dl('bose-quietcomfort-ultra-headphones-2','N21','Bose QuietComfort Ultra Headphones (2.ª generación)',[('estandar',{'generacion':'2.ª (2025)'})],
 [('om','alta/bose','Bose — QuietComfort Ultra Headphones (2nd Gen), página de producto','https://www.bose.com/p/headphones/bose-quietcomfort-ultra-headphones-2nd-gen/QCUH2-HEADPHONEARN.html',None,'Estados Unidos')],[
 ('t','audio.type',['Headphone Fit Around Ear Circumaural','Headband On Head Adjustable'],'Circumaurales de diadema'),
 ('np','audio.driver',NPB),('np','audio.frequency_response',NPB),
 ('t','audio.anc',['Noise Control Type Adjustable Noise Cancelling, Active Noise Cancelling, Echo Reduction','Aware Mode'],'Cancelación activa de ruido ajustable y modo Aware'),
 ('t','audio.codecs','Snapdragon Sound’s apt-X Adaptive codec','aptX Adaptive (Snapdragon Sound); no publica la lista completa de códecs',L('Preguntas frecuentes')),
 ('t','audio.spatial','Bose Immersive Audio Yes','Sí (Bose Immersive Audio)',L('Tabla comparativa')),
 ('t','audio.microphones','Microphones Built-in Microphone','Micrófonos integrados (Bose no da el número)'),
 ('n','battery.playback_anc_on','Características','Play for up to 30 hours in Quiet and Aware Mode (23 with Immersive Audio)','h',M(30,'h'),ANC),
 ('np','battery.playback_anc_off',NP+' Bose solo publica la autonomía en los modos Quiet o Aware.'),
 ('na','battery.total_with_case','Son de diadema: el estuche es de transporte, no de carga.'),
 ('t','battery.charging',['Battery Charge Time 3 hours','Quick Charge 15 min = 3 hrs'],'Carga completa en 3 h; 15 min dan 3 h'),
 ('np','battery.wireless_charging',NPB),
 ('t','connectivity.bluetooth','Bluetooth Version 5.4','Bluetooth 5.4'),
 ('np','connectivity.multipoint',NPB),
 ('t','connectivity.port',['Charging Interface(s) USB C PORT','USB audio allows you to listen to your audio source through a USB-C wired connection','3.5 mm to 2.5 mm audio cable'],'USB-C (carga y audio por cable); incluye cable de audio de 3,5 mm'),
 ('t','protection.rating','Do they have an IP rating? No. Avoid using QuietComfort Ultra Headphones (2nd Gen) in situations where they may get wet','Sin clasificación IP',L('Preguntas frecuentes')),
 ('t','weight','1.772" H x 6.299" W x 8.071" D (0.583 lb)','0,583 lb (unos 264 g; no se compara)'),
 ('na','weight.case',DIA),
])

# ---------------- JBL ----------------
SP='Specs'
NPJ=NP+' La página de JBL no lo indica.'
dl('jbl-tune-780nc','N22','JBL Tune 780NC',[('estandar',{})],
 [('om','alta/jbl_id','JBL Indonesia — Tune 780NC, página de producto','https://id.jbl.com/en/over-ear-headphones/TUNE780NC.html',None,'Indonesia')],[
 ('t','audio.type','Wireless over-ear Noise Cancelling headphones','Circumaurales de diadema, inalámbricos'),
 ('t','audio.driver','Driver size (mm) 40','40 mm'),
 ('t','audio.frequency_response','10Hz - 20kHz (wireless), 10Hz - 40kHz (wired)','10 Hz – 20 kHz (inalámbrico); 10 Hz – 40 kHz (con cable)'),
 ('t','audio.anc',['Noise Cancelling Type Adaptive Noise Canceling','Use Ambient Aware and TalkThru'],'Cancelación de ruido adaptativa y modos de sonido ambiente (Ambient Aware y TalkThru)'),
 ('np','audio.codecs',NPJ),
 ('t','audio.spatial','Spatial Sound Yes','Sí (JBL Spatial Sound)'),
 ('t','audio.microphones',['Number of Microphones 4','With 2 mics that accurately pick-up your voice'],'4 micrófonos (2 para llamadas)'),
 ('n','battery.playback_anc_on',SP,'Maximum music play time with ANC on (hours) 50','h',M(50,'h'),ANC),
 ('n','battery.playback_anc_off',SP,'Maximum music play time with ANC off (hours) 76','h',M(76,'h'),SANC),
 ('na','battery.total_with_case','Son de diadema: no tienen estuche de carga.'),
 ('t','battery.charging',['Charging time (hours from empty) 2','A 5-minute speed charge gives you another 5 hours of playtime'],'Carga completa en 2 h; 5 min dan 5 h de reproducción'),
 ('np','battery.wireless_charging',NPJ),
 ('t','connectivity.bluetooth','Bluetooth version 6.0','Bluetooth 6.0'),
 ('t','connectivity.multipoint',['Multi-Point Connection Yes','Pair your headphones with two Bluetooth® devices'],'Sí, con 2 dispositivos'),
 ('t','connectivity.port','1x USB Type-C to analog 3.5mm cable','USB-C; incluye cable de USB-C a 3,5 mm',L('Contenido de la caja')),
 ('np','protection.rating',NPJ),
 ('n','weight',SP,'Weight (g) 225.2','g',M(225.2,'g'),OFF),
 ('na','weight.case','Son de diadema: no tienen estuche de carga.'),
])
