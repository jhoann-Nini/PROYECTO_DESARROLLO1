exec(open(sys.argv[1]+'/comun.py').read())
SP='Technical Specifications'
BO='https://www.bose.com/p/'
NPB=NP+' La página de Bose no lo indica.'

# ---------------- QuietComfort Ultra Headphones (1.ª gen., 2023) ----------------
dl('bose-quietcomfort-ultra-headphones',67,'Bose QuietComfort Ultra Headphones (1.ª generación, 2023)',[('estandar',{'generacion':'1.ª (2023)'})],
 [('om','aur/bose/qcuh','Bose — QuietComfort Ultra Headphones, página de producto (especificaciones, características y preguntas frecuentes)',BO+'headphones/bose-quietcomfort-ultra-headphones/QCUH-HEADPHONEARN.html',None,None)],[
 ('t','audio.type',['Headphone Fit Around Ear Circumaural','Headband On Head Adjustable'],'Circumaurales de diadema'),
 ('np','audio.driver',NPB),
 ('np','audio.frequency_response',NPB),
 ('t','audio.anc',['Noise Control Type Active Noise Cancelling, Echo Reduction, Adjustable Noise Cancelling','Aware Mode'],'Cancelación activa de ruido ajustable y modo Aware'),
 ('np','audio.codecs',NPB),
 ('t','audio.spatial','Bose Immersive Audio','Sí (Bose Immersive Audio)',{'loc':'Características'}),
 ('t','audio.microphones','Comprehensive system featuring 8 microphones for advanced feedback and adaptive feed-forward noise reduction','8 micrófonos para la cancelación de ruido',{'loc':'Características'}),
 ('n','battery.playback_anc_on','Características y nota de la prueba (Quiet Mode, cancelación máxima)','The headphones play up to 24 hours on Quiet or Aware Mode','h',M(24,'h'),ANC),
 ('np','battery.playback_anc_off',NP+' Bose solo publica la autonomía en los modos Quiet o Aware.'),
 ('na','battery.total_with_case','Son de diadema: el estuche es de transporte, no de carga.'),
 ('t','battery.charging',['Battery Charge Time 3 hours','Allow up to 2 hours for the headphones to fully charge'],'La ficha dice 3 h de carga y las preguntas frecuentes, hasta 2 h',{'conf':True}),
 ('np','battery.wireless_charging',NPB),
 ('t','connectivity.bluetooth','Bluetooth Version 5.3','Bluetooth 5.3'),
 ('t','connectivity.multipoint','With multipoint connectivity, you can seamlessly connect to two devices simultaneously via Bluetooth','Sí, con 2 dispositivos',{'loc':'Características'}),
 ('t','connectivity.port',['Charging Interface(s) USB C PORT','Audio cable included Yes'],'USB-C (carga); incluye cable de audio'),
 ('np','protection.rating',NPB),
 ('t','weight','7.7" H x 5.5" W x 2.0" D (0.560 lb)','0,560 lb (unos 254 g; no se compara)'),
 ('na','weight.case','Son de diadema: no tienen estuche de carga (el que incluyen es de transporte).'),
])

# ---------------- QuietComfort Ultra Earbuds (1.ª gen., 2023) ----------------
dl('bose-quietcomfort-ultra-earbuds',66,'Bose QuietComfort Ultra Earbuds (1.ª generación, 2023)',[('estandar',{'generacion':'1.ª (2023)'})],
 [('om','aur/bose/qcue_soporte','Bose Soporte — Product Specifications, QuietComfort Ultra Earbuds (vendidos desde 2023)','https://support.bose.com/article/quietcomfort-ultra-earbuds-specifications',None,None),
  ('set','aur/bose/set_qcuh_qcue','Bose — Set QuietComfort Ultra Headphones + Earbuds, página de producto',BO+'sets/SET-QCUH-QCUE.html',None,None),
  ('wcc','aur/bose/qcuewcc','Bose — QuietComfort Ultra Earbuds con Wireless Charging Case Cover, página de producto',BO+'earbuds/SET-QCUE-WCC.html',None,None)],[
 ('t','audio.type',['Style / Fit In Ear','3 pairs of eartips (S, M, L) 3 pairs of stability bands (1, 2, 3)'],'Intraurales inalámbricos independientes, con almohadillas y bandas de sujeción',{'loc':'General Information'}),
 ('np','audio.driver',NPB),
 ('np','audio.frequency_response',NPB),
 ('t','audio.anc','Quiet Mode engages full noise cancellation so you can focus. Aware Mode feels as if you aren’t wearing headphones at all.','Cancelación activa de ruido (modo Quiet) y modo Aware',{'src':'set','loc':'Características de los Earbuds'}),
 ('t','audio.codecs','leveraging the aptX Adaptive codec','aptX Adaptive (Snapdragon Sound); no publica la lista completa de códecs',{'src':'wcc','loc':'Preguntas frecuentes'}),
 ('t','audio.spatial','The earbuds play for up to 6 hours (up to 4 hours with Immersive Audio)','Sí (Bose Immersive Audio)',{'src':'set','loc':'Características de los Earbuds'}),
 ('t','audio.microphones','Microphone Built-in Microphone','Micrófonos integrados (Bose no da el número)',{'loc':'Features'}),
 ('np','battery.playback_anc_on',NP+' Bose da hasta 6 h sin indicar si la cancelación de ruido está activada.'),
 ('np','battery.playback_anc_off',NP+' Bose da hasta 6 h sin indicar si la cancelación de ruido está activada.'),
 ('t','battery.total_with_case','The earbuds play for up to 6 hours (up to 4 hours with Immersive Audio)¹ and the case holds up to 3 additional full charges.','Hasta 6 h por carga (4 h con Immersive Audio); el estuche da 3 cargas completas más',{'src':'set','loc':'Características de los Earbuds'}),
 ('np','battery.charging',NPB),
 ('t','battery.wireless_charging','Will the Bose Wireless Charging Case Cover work with any wireless charger?','Solo con la funda Bose Wireless Charging Case Cover (accesorio)',{'src':'wcc','loc':'Preguntas frecuentes'}),
 ('t','connectivity.bluetooth','Bluetooth Version 5.3','Bluetooth 5.3',{'loc':'Bluetooth Specifications'}),
 ('t','connectivity.multipoint','The Ultra Earbuds have the Bluetooth multipoint feature allowing them to connect to two source devices at the same time','Sí, con 2 dispositivos (desde la actualización de julio de 2024)',{'src':'wcc','loc':'Preguntas frecuentes'}),
 ('t','connectivity.port','12” USB-C® (A to C) cable','USB-C (cable incluido)',{'loc':'Box Contents'}),
 ('t','protection.rating','The Bose QuietComfort Ultra Earbuds have passed IPX4 testing','IPX4 (auriculares)',{'src':'set','loc':'Preguntas frecuentes'}),
 ('np','weight',NPB),
 ('np','weight.case',NPB),
])

# ---------------- Ultra Open Earbuds (1.ª gen.) ----------------
dl('bose-ultra-open-earbuds',68,'Bose Ultra Open Earbuds (1.ª generación)',[('estandar',{'generacion':'1.ª'})],
 [('om','aur/bose/uoe','Bose — Ultra Open Earbuds, página de producto (especificaciones, características y preguntas frecuentes)',BO+'earbuds/bose-ultra-open-earbuds/ULT-HEADPHONEOPN.html',None,None)],[
 ('t','audio.type','Headphone Fit Open Ear','Abiertos (no tapan el oído)'),
 ('np','audio.driver',NPB),
 ('np','audio.frequency_response',NPB),
 ('t','audio.anc','Noise Cancelling No','Sin cancelación de ruido'),
 ('t','audio.codecs','AAC Bluetooth, SBC Bluetooth','AAC y SBC'),
 ('t','audio.spatial','Up to 7 hours of play time (up to 4 hours with Immersive Audio or Auto Volume)','Sí (Bose Immersive Audio)',{'loc':'Características'}),
 ('t','audio.microphones','Microphones Built-in Microphone','Micrófonos integrados (Bose no da el número)'),
 ('na','battery.playback_anc_on','No tienen cancelación de ruido.'),
 ('n','battery.playback_anc_off','Características y nota de la prueba (Immersive Audio desactivado)','Up to 7 hours of play time (up to 4 hours with Immersive Audio or Auto Volume)','h',M(7,'h'),SANC,{'nombre':'Autonomía (no tienen cancelación de ruido)'}),
 ('t','battery.total_with_case','up to an extra 19.5 hours of battery life in the charging case','Hasta 19,5 h adicionales en el estuche',{'loc':'Características'}),
 ('t','battery.charging','Battery Charge Time 1 hour','Carga completa en 1 h'),
 ('t','battery.wireless_charging','Bose Ultra Open Earbuds Wireless Charging Case Cover','Solo con la funda Wireless Charging Case Cover (accesorio)',{'loc':'Accesorios'}),
 ('np','connectivity.bluetooth',NPB),
 ('t','connectivity.multipoint','The Ultra Open Earbuds have the Bluetooth multipoint feature allowing them to connect to two source devices at the same time','Sí, con 2 dispositivos (desde la actualización de julio de 2024)',{'loc':'Preguntas frecuentes'}),
 ('t','connectivity.port','Charging Interface(s) USB C PORT','USB-C'),
 ('t','protection.rating','Water Resistant IPX4','IPX4'),
 ('t','weight','Bud Single 0.73" H x 0.67" W x 1.07" D (0.014 lb)','0,014 lb cada auricular (unos 6,4 g; no se compara)'),
 ('t','weight.case','Case 1.65" H x 2.56" W x 1.04" D (0.097 lb)','0,097 lb (unos 44 g; no se compara)'),
])
