exec(open(sys.argv[1]+'/comun.py').read())
P='on/demandware.static/-/Sites-masterCatalog_Harman/default/'
def jb(f,nombre,url):
    return [('om','aur/jbl/'+f,nombre,url,None,None)]
NPJ=NP+' La ficha técnica de JBL no lo indica.'

# ---------------- Tune Buds (1.ª gen., 2023) ----------------
SP='Technical Specifications'
dl('jbl-tune-buds',37,'JBL Tune Buds (1.ª generación)',[('estandar',{'generacion':'1.ª'})],
 jb('tb','JBL — Tune Buds, ficha técnica (Specsheet EN, PDF)','https://id.jbl.com/'+P+'dw44c744a4/pdfs/JBL_Tune_BUDS_%20Specsheet_EN.pdf'),[
 ('t','audio.type',['True wireless Noise Cancelling earbuds','1 x 3 sizes of eartips'],'Intraurales inalámbricos independientes, con almohadillas'),
 ('t','audio.driver','Driver size: 10 mm/ 0.39” Dynamic Driver','Dinámico de 10 mm'),
 ('t','audio.frequency_response','Frequency response: 20 Hz – 20 kHz','20 Hz – 20 kHz'),
 ('t','audio.anc',['Active Noise Cancelling with Smart Ambient','With Ambient Aware, you can tune into your surroundings'],'Cancelación activa de ruido y modos de sonido ambiente (Ambient Aware y TalkThru)',{'loc':'Features'}),
 ('np','audio.codecs',NPJ),
 ('np','audio.spatial',NPJ),
 ('t','audio.microphones','The Tune Buds are equipped with 4 microphones','4 micrófonos',{'loc':'Features'}),
 ('n','battery.playback_anc_on',SP,'Music playtime with BT on and ANC on: Up to 10 hrs','h',M(10,'h'),ANC),
 ('n','battery.playback_anc_off',SP,'Music playtime with BT on and ANC off: Up to 12 hrs','h',M(12,'h'),SANC),
 ('t','battery.total_with_case','Never miss a beat with 48 (12+36) hours of battery life or 10 hours, plus 30 hours in the case when noise cancelling is engaged','Hasta 48 h (12 + 36) sin cancelación o 40 h (10 + 30) con ella, con el estuche',{'loc':'Features'}),
 ('t','battery.charging',['Charging time: 2 hrs from empty','Speed Charge for just 15 minutes to get 4 hours of playtime'],'Carga completa en 2 h; 15 min dan 4 h de reproducción'),
 ('np','battery.wireless_charging',NPJ),
 ('t','connectivity.bluetooth','Bluetooth version: 5.3','Bluetooth 5.3 (LE Audio por actualización posterior)'),
 ('np','connectivity.multipoint',NPJ),
 ('t','connectivity.port','1 x USB Type-C charging cable','USB-C (cable incluido)',{'loc':'What’s in the Box'}),
 ('t','protection.rating','IPX Rating: IP54 water and dust resistant','IP54'),
 ('n','weight',SP,'Earbud: 5.4 g per pc','g',M(5.4,'g'),OFF,{'nombre':'Peso de cada auricular'}),
 ('n','weight.case',SP,'Charging case: 42 g','g',M(42,'g'),OFF),
])

# ---------------- Live Beam 3 ----------------
SP='Especificaciones técnicas'
dl('jbl-live-beam-3',38,'JBL Live Beam 3',[('estandar',{})],
 jb('lb3','JBL — Live Beam 3, ficha técnica (Specsheet ES, PDF)','https://support.jbl.com/'+P+'dw90748d68/pdfs/JBL_Live_Beam_3_Specsheet_ES.pdf'),[
 ('t','audio.type',['1 x auriculares JBL Live Beam 3','4 tamaños de almohadilla'],'Intraurales inalámbricos independientes, con almohadillas',{'loc':'Contenido de la caja'}),
 ('t','audio.driver','Tamaño del driver: driver dinámico de 10 mm','Dinámico de 10 mm'),
 ('t','audio.frequency_response','Respuesta de frecuencia: 20 Hz - 40 kHz','20 Hz – 40 kHz'),
 ('t','audio.anc','True Adaptive Noise Cancelling con control personalizado','Cancelación de ruido adaptativa (True Adaptive) y sonido ambiente',{'loc':'Características'}),
 ('np','audio.codecs',NPJ),
 ('t','audio.spatial','JBL Spatial te hace sentir como si estuvieras en un concierto','Sí (JBL Spatial)',{'loc':'Características'}),
 ('t','audio.microphones','6 micrófonos para disfrutar de llamadas perfectas','6 micrófonos',{'loc':'Características'}),
 ('n','battery.playback_anc_on',SP,'Tiempo de reproducción de música con Bluetooth y ANC: hasta 10 horas','h',M(10,'h'),ANC),
 ('n','battery.playback_anc_off',SP,'Tiempo de reproducción de música con Bluetooth y sin ANC: hasta 12 horas','h',M(12,'h'),SANC),
 ('t','battery.total_with_case','Disfruta de 12 horas de reproducción, más otras 36 en el estuche de carga','Hasta 48 h (12 + 36) con el estuche, sin cancelación de ruido',{'loc':'Características'}),
 ('t','battery.charging',['Tiempo de carga: 2 horas si están totalmente descargados','10 minutos en un cable de carga USB tipo-C te proporcionarán otras cuatro horas de reproducción'],'Carga completa en 2 h; 10 min dan 4 h de reproducción'),
 ('t','battery.wireless_charging','También puedes recargarlos de forma inalámbrica','Sí',{'loc':'Características'}),
 ('t','connectivity.bluetooth',['Versión de Bluetooth (auricular): 5.3','Versión de Bluetooth (estuche de carga): 5.1'],'Bluetooth 5.3 (auriculares); 5.1 (estuche)'),
 ('t','connectivity.multipoint',['Conexión multipunto','Cambia sin esfuerzo de un dispositivo Bluetooth a otro'],'Sí (JBL no indica cuántos dispositivos)',{'loc':'Características'}),
 ('t','connectivity.port','1 cable de carga USB tipo C','USB-C (cable incluido)',{'loc':'Contenido de la caja'}),
 ('t','protection.rating',['IP: 55','IP55 resistente al agua y al polvo'],'IP55'),
 ('n','weight',SP,'Auriculares: 5 g por unidad','g',M(5,'g'),OFF,{'nombre':'Peso de cada auricular'}),
 ('n','weight.case',SP,'Estuche de carga: 72 g','g',M(72,'g'),OFF),
])

# ---------------- Tour Pro 3 ----------------
dl('jbl-tour-pro-3',39,'JBL Tour Pro 3',[('estandar',{})],
 jb('tp3','JBL — Tour Pro 3, ficha técnica (Specsheet ES, PDF)','https://support.jbl.com/'+P+'dwf139e58c/pdfs/JBL_Tour_Pro_3_Specsheet_ES.pdf'),[
 ('t','audio.type',['Auriculares True Wireless con cancelación de ruido','5 tamaños de almohadilla + 1 juego de gomas de espuma'],'Intraurales inalámbricos independientes, con almohadillas y gomas de espuma'),
 ('t','audio.driver','Tamaño del driver: tipo dinámico de 10,2 mm + bastidor equilibrado de 5,1 mm x 2.8 mm','Híbrido: dinámico de 10,2 mm y armadura balanceada de 5,1 × 2,8 mm'),
 ('t','audio.frequency_response','Respuesta de frecuencia: 20 Hz 44 kHz','20 Hz – 44 kHz (el guion no se conserva en el PDF)'),
 ('t','audio.anc','Cancelación de ruido True Adaptive 2.0, calibración en tiempo real y control personalizado','Cancelación de ruido adaptativa (True Adaptive 2.0) y Smart Ambient',{'loc':'Características y ventajas'}),
 ('t','audio.codecs','audio inalámbrico certificado de alta resolución con LDAC','LDAC; no publica la lista completa de códecs',{'loc':'Características y ventajas'}),
 ('t','audio.spatial','Sonido inmersivo JBL Spatial 360 con seguimiento de la cabeza','Sí (JBL Spatial 360, con seguimiento de la cabeza)',{'loc':'Características y ventajas'}),
 ('t','audio.microphones','6 micrófonos para disfrutar de llamadas perfectas con el algoritmo JBL Crystal AI','6 micrófonos',{'loc':'Características y ventajas'}),
 ('n','battery.playback_anc_on',SP,'Tiempo de reproducción de música con Bluetooth y ANC activados: hasta 8 horas','h',M(8,'h'),ANC,{'nombre':'Autonomía con cancelación de ruido (ANC normal; 7 h con True Adaptive)'}),
 ('n','battery.playback_anc_off',SP,'ANC desactivado: Hasta 11 horas','h',M(11,'h'),SANC),
 ('t','battery.total_with_case',['(11+33 h)','(8+24 h)'],'Hasta 44 h (11 + 33) sin cancelación o 32 h (8 + 24) con ella, con el estuche',{'loc':'Características y ventajas'}),
 ('t','battery.charging',['Tiempo de carga: 2 horas si están totalmente descargados','tres horas adicionales de escucha con una carga rápida de 11 minutos'],'Carga completa en 2 h; 11 min dan 3 h de reproducción'),
 ('t','battery.wireless_charging','Los JBL Tour Pro 3 se pueden recargar de forma inalámbrica','Sí',{'loc':'Características y ventajas'}),
 ('t','connectivity.bluetooth',['Versión de Bluetooth (auriculares): 5.3','Versión de Bluetooth (estuche de carga): 5.3'],'Bluetooth 5.3 (auriculares y estuche)'),
 ('np','connectivity.multipoint',NPJ),
 ('t','connectivity.port',['1 cable de carga USB tipo C','1 cable USB de tipo C a analógico de 3,5 mm'],'USB-C; el estuche transmite audio desde USB-C o una entrada de 3,5 mm',{'loc':'Contenido de la caja'}),
 ('np','protection.rating',NPJ),
 ('n','weight',SP,'Auriculares: 5,6 g por unidad','g',M(5.6,'g'),OFF,{'nombre':'Peso de cada auricular'}),
 ('n','weight.case',SP,'Estuche de carga: 71,8 g','g',M(71.8,'g'),OFF),
])

# ---------------- Tune 770NC ----------------
SP='Technical Specifications'
dl('jbl-tune-770nc',40,'JBL Tune 770NC',[('estandar',{})],
 jb('t770','JBL — Tune 770NC, ficha técnica (Specsheet EN, PDF)','https://uy.jbl.com/'+P+'dwd14d26a3/pdfs/JBL%20Tune%20770NC_Specsheet_EN.pdf'),[
 ('t','audio.type',['Adaptive Noise Cancelling Wireless Over-Ear Headphones','Lightweight, comfortable and foldable design'],'Circumaurales plegables, de diadema'),
 ('t','audio.driver','Driver size: 40 mm/ 1.57” Dynamic Driver','Dinámico de 40 mm'),
 ('t','audio.frequency_response','Frequency response: 20 Hz – 20 kHz','20 Hz – 20 kHz'),
 ('t','audio.anc',['Adaptive Noise Cancelling with Smart Ambient','Ambient Aware and TalkThru'],'Cancelación de ruido adaptativa y modos de sonido ambiente (Ambient Aware y TalkThru)',{'loc':'Features and Benefits'}),
 ('np','audio.codecs',NPJ),
 ('np','audio.spatial',NPJ),
 ('t','audio.microphones','Microphone sensitivity: -40 dBV/Pa@1 kHz','Micrófono integrado (JBL no da el número)'),
 ('n','battery.playback_anc_on',SP,'Music playtime with BT on and ANC on: Up to 44 hrs','h',M(44,'h'),ANC),
 ('n','battery.playback_anc_off',SP,'Music playtime with BT on and ANC off: Up to 70 hrs','h',M(70,'h'),SANC),
 ('na','battery.total_with_case','Son de diadema: no tienen estuche de carga.'),
 ('t','battery.charging',['Charging time: 2 hrs','A quick 5-minute recharge gives you 3 additional hours of music'],'Carga completa en 2 h; 5 min dan 3 h de música'),
 ('np','battery.wireless_charging',NPJ),
 ('t','connectivity.bluetooth','Bluetooth version: 5.3','Bluetooth 5.3 (LE Audio por actualización posterior)'),
 ('t','connectivity.multipoint','can also connect with two Bluetooth® devices simultaneously','Sí, con 2 dispositivos',{'loc':'Features'}),
 ('t','connectivity.port',['1 x USB-C Charging Cable','1 x Detachable audio cable'],'USB-C (carga); incluye cable de audio desmontable',{'loc':'What’s in the box'}),
 ('np','protection.rating',NPJ),
 ('n','weight',SP,'Weight: 232 g','g',M(232,'g'),OFF),
 ('na','weight.case','Son de diadema: no incluyen estuche.'),
])
