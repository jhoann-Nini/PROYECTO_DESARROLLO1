exec(open(sys.argv[1]+'/comun.py').read())
SP='Especificaciones técnicas'
def ap(f,modelo,num):
    return [('om','aur/apple/'+f,f'Apple Soporte Colombia — {modelo}, especificaciones técnicas',f'https://support.apple.com/es-co/{num}',None,'Colombia')]
NPA=NP+' La ficha técnica de Apple no lo indica.'
CODA=NPA; FRA=NPA; MPA=NPA

# ---------------- AirPods Pro 2 (USB-C) ----------------
dl('apple-airpods-pro-2-usb-c',58,'AirPods Pro 2 con estuche de carga MagSafe (USB-C)',[('estandar',{'estuche':'MagSafe (USB-C)'})],
 ap('111834','AirPods Pro 2 con estuche de carga MagSafe (USB-C)','111834'),[
 ('t','audio.type',['AirPods Pro 2 (cada uno)','Almohadillas de silicón (cuatro tamaños: XS, S, M, L)'],'Intraurales inalámbricos independientes, con almohadillas de silicona'),
 ('t','audio.driver','Controlador de alta excursión diseñado por Apple','Controlador de alta excursión diseñado por Apple (tamaño no publicado)'),
 ('np','audio.frequency_response',FRA),
 ('t','audio.anc',['Cancelación Activa de Ruido nivel pro','Modo Ambiente'],'Cancelación activa de ruido y modo Ambiente'),
 ('np','audio.codecs',CODA),
 ('t','audio.spatial','Audio Espacial personalizado con seguimiento dinámico de la cabeza','Sí, personalizado y con seguimiento de la cabeza'),
 ('t','audio.microphones',['Dos micrófonos con tecnología beamforming','Micrófono orientado hacia adentro'],'Dos micrófonos beamforming y uno interno en cada auricular'),
 ('n','battery.playback_anc_on',SP+', Batería (nota: «la Cancelación Activa de Ruido estaba activada»)','Hasta 6 horas de audio con una sola carga','h',M(6,'h'),ANC),
 ('np','battery.playback_anc_off',NP+' Apple solo publica la autonomía con la cancelación de ruido activada.'),
 ('t','battery.total_with_case','Hasta 30 horas de audio','Hasta 30 h con el estuche (con cancelación activada)'),
 ('t','battery.charging','5 minutos en el estuche equivalen a aproximadamente 1 hora de audio','5 min en el estuche dan cerca de 1 h de audio'),
 ('t','battery.wireless_charging','Funciona con el cargador MagSafe, el cargador del Apple Watch, cargadores con certificación Qi o con un conector USB‑C','Sí: MagSafe, cargador del Apple Watch o Qi'),
 ('t','connectivity.bluetooth','Tecnología inalámbrica Bluetooth 5.3','Bluetooth 5.3'),
 ('np','connectivity.multipoint',MPA),
 ('t','connectivity.port','o con un conector USB‑C','USB-C (en el estuche)'),
 ('t','protection.rating','Resistentes al polvo, al agua y al sudor (IP54): AirPods Pro y estuche de carga','IP54 (auriculares y estuche)'),
 ('n','weight',SP+', Tamaño y peso','Peso: 5.3 g','g',M(5.3,'g'),OFF,{'nombre':'Peso de cada auricular'}),
 ('n','weight.case',SP+', Tamaño y peso','Peso: 50.8 g','g',M(50.8,'g'),OFF),
])

# ---------------- AirPods 4 con Cancelación Activa de Ruido ----------------
dl('apple-airpods-4-anc',63,'AirPods 4 con Cancelación Activa de Ruido',[('estandar',{'estuche':'USB-C con bocina'})],
 ap('121204','AirPods 4 con Cancelación Activa de Ruido','121204'),[
 ('t','audio.type','AirPods 4 con Cancelación Activa de Ruido (cada uno)','Inalámbricos independientes (un auricular por oído)'),
 ('t','audio.driver','Controlador de alta excursión diseñado por Apple','Controlador de alta excursión diseñado por Apple (tamaño no publicado)'),
 ('np','audio.frequency_response',FRA),
 ('t','audio.anc',['Cancelación Activa de Ruido','Modo Ambiente'],'Cancelación activa de ruido y modo Ambiente'),
 ('np','audio.codecs',CODA),
 ('t','audio.spatial','Audio Espacial personalizado con seguimiento dinámico de la cabeza','Sí, personalizado y con seguimiento de la cabeza'),
 ('t','audio.microphones',['Dos micrófonos con tecnología beamforming','Micrófono orientado hacia adentro'],'Dos micrófonos beamforming y uno interno en cada auricular'),
 ('n','battery.playback_anc_on',SP+', Batería','Hasta 4 horas de audio con una sola carga y con la Cancelación Activa de Ruido activada','h',M(4,'h'),ANC),
 ('n','battery.playback_anc_off',SP+', Batería','Hasta 5 horas de audio con una sola carga con el control de ruido desactivado','h',M(5,'h'),SANC),
 ('t','battery.total_with_case',['Hasta 20 horas de audio con la Cancelación Activa de Ruido activada','Hasta 30 horas de audio con el control de ruido desactivado'],'Hasta 20 h con el estuche con cancelación activada, o 30 h sin control de ruido'),
 ('t','battery.charging','5 minutos en el estuche te dan aproximadamente 1 hora de audio','5 min en el estuche dan cerca de 1 h de audio'),
 ('t','battery.wireless_charging','Funciona con el conector USB‑C, el cargador del Apple Watch o cargadores con certificación Qi','Sí: cargador del Apple Watch o Qi'),
 ('t','connectivity.bluetooth','Tecnología inalámbrica Bluetooth 5.3','Bluetooth 5.3'),
 ('np','connectivity.multipoint',MPA),
 ('t','connectivity.port','Funciona con el conector USB‑C','USB-C (en el estuche)'),
 ('t','protection.rating','Resistentes al polvo, al agua y al sudor (IP54)','IP54'),
 ('n','weight',SP+', Tamaño y peso','Peso: 4.3 g','g',M(4.3,'g'),OFF,{'nombre':'Peso de cada auricular'}),
 ('n','weight.case',SP+', Tamaño y peso','Peso: 34.7 g','g',M(34.7,'g'),OFF),
])

# ---------------- AirPods Max (USB-C) ----------------
dl('apple-airpods-max-usb-c',57,'AirPods Max 1 (USB-C)',[('estandar',{'conector':'USB-C'})],
 ap('121205','AirPods Max 1 (USB-C)','121205'),[
 ('t','audio.type',['AirPods Max 1 (USB-C), almohadillas incluidas','tejido de la diadema y de las almohadillas'],'De diadema, con almohadillas'),
 ('t','audio.driver','Controlador dinámico diseñado por Apple','Controlador dinámico diseñado por Apple (tamaño no publicado)'),
 ('np','audio.frequency_response',FRA),
 ('t','audio.anc',['Cancelación Activa de Ruido nivel pro','Modo Ambiente'],'Cancelación activa de ruido y modo Ambiente'),
 ('np','audio.codecs',NPA+' Solo indica audio Lossless por cable USB-C.'),
 ('t','audio.spatial','Audio Espacial personalizado con seguimiento dinámico de la cabeza','Sí, personalizado y con seguimiento de la cabeza'),
 ('t','audio.microphones',['Nueve micrófonos en total:','Ocho micrófonos para la Cancelación Activa de Ruido'],'Nueve micrófonos (ocho para la cancelación de ruido)'),
 ('n','battery.playback_anc_on',SP+', Batería','Hasta 20 horas de reproducción de audio con una sola carga y con la Cancelación Activa de Ruido o el modo Ambiente activados','h',M(20,'h'),ANC),
 ('np','battery.playback_anc_off',NP+' Apple solo publica la autonomía con la cancelación de ruido o el modo Ambiente activados.'),
 ('na','battery.total_with_case','Son de diadema: la funda Smart Case no carga la batería, solo la mantiene en bajo consumo.'),
 ('t','battery.charging',['5 minutos de carga equivalen a aproximadamente 1.5 horas de reproducción de audio','Carga mediante conector USB‑C'],'Por USB-C; 5 min de carga dan cerca de 1,5 h de audio'),
 ('np','battery.wireless_charging',NPA),
 ('t','connectivity.bluetooth','Tecnología inalámbrica Bluetooth 5.0','Bluetooth 5.0'),
 ('np','connectivity.multipoint',MPA),
 ('t','connectivity.port',['Carga mediante conector USB‑C','Audio Lossless mediante USB‑C'],'USB-C (carga y audio Lossless por cable)'),
 ('np','protection.rating',NPA),
 ('n','weight',SP+', Tamaño y peso','Peso: 384.8 g','g',M(384.8,'g'),OFF,{'nombre':'Peso (almohadillas incluidas)'}),
 ('n','weight.case',SP+', Tamaño y peso',['Smart Case','Peso: 134.5 g'],'g',M(134.5,'g'),OFF,{'nombre':'Peso de la funda Smart Case'}),
])
