exec(open(sys.argv[1]+'/comun.py').read())
SP='Especificaciones'
HG='https://helpguide.sony.net/mdr/'
def sy(m,guia,modelo,pages):
    nombres={'om':'Especificaciones','ti':'Tiempo de funcionamiento disponible','ca':'Carga','mu':'Conexión multipunto','pa':'Ubicación y funciones de las partes','nc':'Utilización de la función de cancelación de ruido'}
    files={'om':'spec','ti':'tiempo','ca':'carga','mu':'multi','pa':'partes','nc':'nc'}
    return [(k,f'aur/sony/{m}_{files[k]}',f'Sony — {modelo}, Guía de ayuda: {nombres[k]}',f'{HG}{guia}/v1/es/contents/{tp}.html',None,None) for k,tp in pages.items()]
NPS=NP+' La Guía de ayuda de Sony no lo indica.'
SPA=NP+' La Guía de ayuda de Sony no lo indica (Sony lo anuncia en páginas de producto que no se pudieron descargar).'
TI={'src':'ti'}; CA={'src':'ca'}; MU={'src':'mu'}; PA={'src':'pa'}; NCS={'src':'nc'}

# ---------------- WH-1000XM5 (id 74, se rehace) ----------------
dl('sony-wh-1000xm5',74,'Sony WH-1000XM5',[('estandar',{'modelo':'WH-1000XM5'})],
 sy('wh1000xm5','wh1000xm5','WH-1000XM5 / WH-1000XM5SA',{'om':'TP1000541433','ti':'TP1000534039','ca':'TP1000534205','mu':'TP1000541831','pa':'TP1000534244','nc':'TP1000534245'}),[
 ('t','audio.type',['Auriculares estéreo inalámbricos con cancelación de ruido','al realizar la conexión con el cable de auriculares'],'Auriculares estéreo inalámbricos; también admiten cable de auriculares'),
 ('np','audio.driver',SPA),
 ('t','audio.frequency_response','4 Hz - 40 000 Hz (JEITA)','4 Hz a 40 kHz (JEITA, con cable y encendidos)'),
 ('t','audio.anc',['Utilización de la función de cancelación de ruido','Modo Sonido ambiente: ON'],'Cancelación activa de ruido y modo Sonido ambiente',{'src':'ti','loc':'Tiempo de funcionamiento disponible'}),
 ('t','audio.codecs',['SBC','AAC','LDAC'],'SBC, AAC y LDAC'),
 ('np','audio.spatial',SPA),
 ('t','audio.microphones',['Micrófonos con función de cancelación de ruido (externos) y micrófonos de captura de voz (izquierda, derecha)','Micrófonos con función de cancelación de ruido (internos) (izquierda, derecha)'],'Micrófonos externos e internos para cancelación de ruido y de captura de voz, en ambos lados (Sony no da el número)',PA|{'loc':'Ubicación y funciones de las partes'}),
 ('n','battery.playback_anc_on','Tiempo de funcionamiento disponible (códec AAC)','AAC Función de cancelación de ruido: ON Máx. 30 horas','h',M(30,'h'),ANC,TI|{'nombre':'Autonomía con cancelación de ruido (AAC)'}),
 ('n','battery.playback_anc_off','Tiempo de funcionamiento disponible (códec AAC)','AAC OFF Máx. 40 horas','h',M(40,'h'),SANC,TI|{'nombre':'Autonomía sin cancelación de ruido (AAC)'}),
 ('na','battery.total_with_case','Son de diadema: no tienen estuche de carga (el que incluyen es solo de transporte).'),
 ('t','battery.charging','Aprox. 3,5 horas','Carga completa en unos 3,5 h'),
 ('np','battery.wireless_charging',NPS),
 ('t','connectivity.bluetooth','Especificación Bluetooth versión 5.2','Bluetooth 5.2'),
 ('t','connectivity.multipoint','pueden conectarse a 2 dispositivos a la vez mediante conexiones Bluetooth','Sí, con 2 dispositivos (se activa en la app)',MU|{'loc':'Conexión multipunto'}),
 ('t','connectivity.port','Utilice el cable USB Type-C suministrado para cargar los auriculares','USB-C (carga); también cable de auriculares',CA|{'loc':'Carga de los auriculares'}),
 ('np','protection.rating',NPS),
 ('t','weight','Aprox. 250 g','250 g aproximados (no se compara)'),
 ('na','weight.case','Son de diadema: no tienen estuche de carga (el que incluyen es solo de transporte).'),
])

# ---------------- WH-CH720N ----------------
dl('sony-wh-ch720n',76,'Sony WH-CH720N',[('estandar',{'modelo':'WH-CH720N'})],
 sy('whch720n','2966','WH-CH720N',{'om':'TP1000783789','ti':'TP1000776350','ca':'TP1000776515','mu':'TP1000784139','pa':'TP1000776554','nc':'TP1000776555'}),[
 ('t','audio.type',['Auriculares estéreo inalámbricos con cancelación de ruido','al realizar la conexión con el cable de auriculares'],'Auriculares estéreo inalámbricos; también admiten cable de auriculares'),
 ('np','audio.driver',SPA),
 ('t','audio.frequency_response','7 Hz - 20 000 Hz (JEITA)','7 Hz a 20 kHz (JEITA, con cable y encendidos)'),
 ('t','audio.anc',['Función de cancelación de ruido: ON','Modo Sonido ambiente: ON'],'Cancelación activa de ruido y modo Sonido ambiente',{'src':'ti','loc':'Tiempo de funcionamiento disponible'}),
 ('t','audio.codecs',['SBC','AAC'],'SBC y AAC'),
 ('np','audio.spatial',SPA),
 ('t','audio.microphones','Micrófonos con función de cancelación de ruido (izquierda, derecha)','Micrófonos de cancelación de ruido en ambos lados (Sony no da el número)',PA|{'loc':'Ubicación y funciones de las partes'}),
 ('n','battery.playback_anc_on','Tiempo de funcionamiento disponible (AAC y SBC)','AAC Función de cancelación de ruido: ON Máx. 35 horas','h',M(35,'h'),ANC,TI),
 ('n','battery.playback_anc_off','Tiempo de funcionamiento disponible (AAC y SBC)','AAC OFF Máx. 50 horas','h',M(50,'h'),SANC,TI),
 ('na','battery.total_with_case','Son de diadema: no tienen estuche de carga.'),
 ('t','battery.charging',['Aprox. 3,5 horas','Después de 3 minutos de carga es posible reproducir aproximadamente 60 minutos de música'],'Carga completa en unos 3,5 h; 3 min dan cerca de 1 h'),
 ('np','battery.wireless_charging',NPS),
 ('t','connectivity.bluetooth','Especificación Bluetooth versión 5.2','Bluetooth 5.2'),
 ('t','connectivity.multipoint','pueden conectarse a 2 dispositivos a la vez mediante conexiones Bluetooth','Sí, con 2 dispositivos',MU|{'loc':'Conexión multipunto'}),
 ('t','connectivity.port','Utilice el cable USB Type-C suministrado para cargar los auriculares','USB-C (carga); también cable de auriculares',CA|{'loc':'Carga de los auriculares'}),
 ('np','protection.rating',NPS),
 ('t','weight','Aprox. 192 g','192 g aproximados (no se compara)'),
 ('na','weight.case','Son de diadema: no tienen estuche de carga.'),
])

# ---------------- WF-1000XM5 ----------------
dl('sony-wf-1000xm5',73,'Sony WF-1000XM5',[('estandar',{'modelo':'WF-1000XM5'})],
 sy('wf1000xm5','2963','WF-1000XM5',{'om':'TP1000783700','ti':'TP1000781859','ca':'TP1000781858','mu':'TP1001273409','pa':'TP1000781851','nc':'TP1000782897'}),[
 ('t','audio.type',['Aprox. 5,9 g × 2 (auriculares (incluidas las almohadillas para auriculares (M)))','Aprox. 39 g (estuche de carga)'],'Intraurales inalámbricos independientes, con almohadillas y estuche de carga'),
 ('np','audio.driver',SPA),
 ('np','audio.frequency_response',NPS+' Solo da el intervalo de transmisión Bluetooth (A2DP).'),
 ('t','audio.anc',['Función de cancelación de ruido: ON','Modo sonido ambiente: ON'],'Cancelación activa de ruido y modo Sonido ambiente',{'src':'ti','loc':'Tiempo de funcionamiento disponible'}),
 ('t','audio.codecs',['SBC','AAC','LDAC','LC3'],'SBC, AAC, LDAC y LC3'),
 ('np','audio.spatial',SPA),
 ('t','audio.microphones','Micrófonos (izquierdo, derecho)','Micrófonos en ambos auriculares (Sony no da el número)',PA|{'loc':'Ubicación y funciones de las partes'}),
 ('n','battery.playback_anc_on','Tiempo de funcionamiento disponible (AAC y SBC)','AAC Función de cancelación de ruido: ON Máx. 8 horas','h',M(8,'h'),ANC,TI),
 ('n','battery.playback_anc_off','Tiempo de funcionamiento disponible (AAC y SBC)','AAC OFF Máx. 12 horas','h',M(12,'h'),SANC,TI),
 ('np','battery.total_with_case',NPS),
 ('t','battery.charging',['Aprox. 1,5 horas (auriculares)','Aprox. 2 horas (estuche de carga)'],'Auriculares en unos 1,5 h y estuche en unos 2 h'),
 ('t','battery.wireless_charging','Estos auriculares son compatibles con los cargadores inalámbricos que cumplen con el estándar Qi','Sí (Qi)',CA|{'loc':'Carga'}),
 ('t','connectivity.bluetooth','Especificación Bluetooth, versión 5.3','Bluetooth 5.3'),
 ('t','connectivity.multipoint','Los auriculares se pueden conectar simultáneamente a 2 dispositivos a través de conexiones Bluetooth','Sí, con 2 dispositivos',MU|{'loc':'Conexión multipunto'}),
 ('t','connectivity.port','cable USB Type-C suministrado','USB-C (en el estuche)',CA|{'loc':'Carga'}),
 ('np','protection.rating',SPA),
 ('n','weight',SP,'Aprox. 5,9 g × 2 (auriculares (incluidas las almohadillas para auriculares (M)))','g',M(5.9,'g'),OFF,{'nombre':'Peso de cada auricular (aprox.)'}),
 ('n','weight.case',SP,'Aprox. 39 g (estuche de carga)','g',M(39,'g'),OFF,{'nombre':'Peso del estuche (aprox.)'}),
])

# ---------------- WF-C700N ----------------
dl('sony-wf-c700n',75,'Sony WF-C700N',[('estandar',{'modelo':'WF-C700N'})],
 sy('wfc700n','2968','WF-C700N',{'om':'TP1000783700','ti':'TP1000781859','ca':'TP1000781858','mu':'TP1001273409','pa':'TP1000781851','nc':'TP1000782897'}),[
 ('t','audio.type',['Aprox. 4,6 g × 2 (auriculares (incluidas las almohadillas para auriculares (M)))','Aprox. 31 g (estuche de carga)'],'Intraurales inalámbricos independientes, con almohadillas y estuche de carga'),
 ('np','audio.driver',SPA),
 ('np','audio.frequency_response',NPS+' Solo da el intervalo de transmisión Bluetooth (A2DP).'),
 ('t','audio.anc',['Función de cancelación de ruido: ON','Modo sonido ambiente: ON'],'Cancelación activa de ruido y modo Sonido ambiente',{'src':'ti','loc':'Tiempo de funcionamiento disponible'}),
 ('t','audio.codecs',['SBC','AAC'],'SBC y AAC'),
 ('np','audio.spatial',SPA),
 ('t','audio.microphones','Micrófonos (izquierdo, derecho)','Micrófonos en ambos auriculares (Sony no da el número)',PA|{'loc':'Ubicación y funciones de las partes'}),
 ('n','battery.playback_anc_on','Tiempo de funcionamiento disponible (códec AAC)','AAC Función de cancelación de ruido: ON Máx. 7,5 horas','h',M(7.5,'h'),ANC,TI|{'nombre':'Autonomía con cancelación de ruido (AAC)'}),
 ('n','battery.playback_anc_off','Tiempo de funcionamiento disponible (códec AAC)','AAC OFF Máx. 10 horas','h',M(10,'h'),SANC,TI|{'nombre':'Autonomía sin cancelación de ruido (AAC)'}),
 ('np','battery.total_with_case',NPS),
 ('t','battery.charging',['Aprox. 1,5 horas (auriculares)','Aprox. 3 horas (estuche de carga)'],'Auriculares en unos 1,5 h y estuche en unos 3 h'),
 ('np','battery.wireless_charging',NPS),
 ('t','connectivity.bluetooth','Especificación Bluetooth versión 5.2','Bluetooth 5.2'),
 ('t','connectivity.multipoint','pueden conectarse a 2 dispositivos a la vez mediante conexiones Bluetooth','Sí, con 2 dispositivos',MU|{'loc':'Conexión multipunto'}),
 ('t','connectivity.port','cable USB Type-C suministrado','USB-C (en el estuche)',CA|{'loc':'Carga de los auriculares'}),
 ('np','protection.rating',SPA),
 ('n','weight',SP,'Aprox. 4,6 g × 2 (auriculares (incluidas las almohadillas para auriculares (M)))','g',M(4.6,'g'),OFF,{'nombre':'Peso de cada auricular (aprox.)'}),
 ('n','weight.case',SP,'Aprox. 31 g (estuche de carga)','g',M(31,'g'),OFF,{'nombre':'Peso del estuche (aprox.)'}),
])
