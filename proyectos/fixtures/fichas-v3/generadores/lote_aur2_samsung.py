exec(open(sys.argv[1]+'/comun.py').read())
SP='Specifications'
SM='https://www.samsung.com/'
def sg(f,nombre,url):
    return [('om','aur/samsung/'+f,nombre,SM+url,None,None)]
NPS=NP+' La página de Samsung no lo indica.'
MPS=NP+' Samsung solo publica Auto Switch entre dispositivos Galaxy, no multipunto Bluetooth.'
CHS=NP+' La página de Samsung no da tiempo de carga ni carga rápida.'
PRS=NP+' La página de Samsung no indica el tipo de conector del estuche.'

# ---------------- Galaxy Buds3 Pro ----------------
dl('samsung-galaxy-buds3-pro',21,'Samsung Galaxy Buds3 Pro (SM-R630)',[('estandar',{'modelo':'SM-R630'})],
 sg('b3p','Samsung Latinoamérica — Galaxy Buds3 Pro (SM-R630NZAALTA), especificaciones','latin_en/audio-sound/galaxy-buds/galaxy-buds3-pro-silver-sm-r630nzaalta/'),[
 ('t','audio.type','three sets of ear tips for the left and right ear (S, M(default), L)','Intraurales inalámbricos independientes, con almohadillas',{'loc':'Nota de contenido de la caja'}),
 ('t','audio.driver',['Enhanced 2-Way Speaker','planar tweeter'],'Altavoz de 2 vías (woofer y tweeter plano), con doble amplificador',{'loc':'Características de sonido'}),
 ('np','audio.frequency_response',NPS),
 ('t','audio.anc',['Active Noise Cancellation Yes','Ambient Sound Yes','Adaptive Noise Control automatically assesses and reduces unwanted external noise'],'Cancelación activa de ruido adaptativa y sonido ambiente'),
 ('t','audio.codecs','The Samsung Seamless Codec compresses and encodes up to 24bit/96kHz audio','Samsung Seamless Codec (hasta 24 bit/96 kHz); no publica otros códecs',{'loc':'Características de sonido'}),
 ('t','audio.spatial','360 Audio Yes','Sí (360 Audio)'),
 ('t','audio.microphones','Number of MIC 6','6 micrófonos'),
 ('n','battery.playback_anc_on',SP,'Music Play Time (Hours, ANC On) Up to 6','h',M(6,'h'),ANC),
 ('n','battery.playback_anc_off',SP,'Music Play Time (Hours, ANC Off) Up to 7','h',M(7,'h'),SANC),
 ('t','battery.total_with_case',['Total Music Play Time (Hours, ANC On) Up to 26','Total Music Play Time (Hours, ANC Off) Up to 30'],'Hasta 26 h con cancelación o 30 h sin ella, con el estuche'),
 ('np','battery.charging',CHS),
 ('t','battery.wireless_charging','*Wireless Charging Support','Sí',{'loc':'Características de batería'}),
 ('t','connectivity.bluetooth','Bluetooth Version Bluetooth v5.4','Bluetooth 5.4'),
 ('np','connectivity.multipoint',MPS),
 ('np','connectivity.port',PRS),
 ('t','protection.rating','Durability IP57','IP57'),
 ('n','weight',SP,'Earbud Weight (g) 5.4','g',M(5.4,'g'),OFF,{'nombre':'Peso de cada auricular'}),
 ('n','weight.case',SP,'Case Weight (g) 46.5','g',M(46.5,'g'),OFF),
])

# ---------------- Galaxy Buds FE ----------------
dl('samsung-galaxy-buds-fe',24,'Samsung Galaxy Buds FE (SM-R400)',[('estandar',{'modelo':'SM-R400'})],
 sg('bfe','Samsung Latinoamérica — Galaxy Buds FE (SM-R400NZAALTA), especificaciones','latin_en/audio-sound/galaxy-buds/galaxy-buds-fe-graphite-sm-r400nzaalta/'),[
 ('t','audio.type','two sets of wing tips(S/M, M/L(default)), three sets of ear tips(S, M(default), L)','Intraurales inalámbricos independientes, con almohadillas y aletas',{'loc':'Nota de contenido de la caja'}),
 ('t','audio.driver','Speaker Custom 1-way','Altavoz de 1 vía'),
 ('np','audio.frequency_response',NPS),
 ('t','audio.anc',['Active Noise Cancellation Yes','Ambient Sound Yes'],'Cancelación activa de ruido y sonido ambiente'),
 ('t','audio.codecs','Audio Codec SSC (Samsung Scalable Codec),AAC,SBC','Samsung Scalable Codec, AAC y SBC'),
 ('np','audio.spatial',NPS),
 ('t','audio.microphones','Number of MIC 6','6 micrófonos'),
 ('n','battery.playback_anc_on',SP,'Audio Playback Time 8.5/30hr(ANC Off), 6/21hr(ANC On)','h',M(6,'h'),ANC),
 ('n','battery.playback_anc_off',SP,'Audio Playback Time 8.5/30hr(ANC Off), 6/21hr(ANC On)','h',M(8.5,'h'),SANC),
 ('t','battery.total_with_case','Audio Playback Time 8.5/30hr(ANC Off), 6/21hr(ANC On)','Hasta 21 h con cancelación o 30 h sin ella, con el estuche'),
 ('np','battery.charging',CHS),
 ('np','battery.wireless_charging',NPS),
 ('t','connectivity.bluetooth','Bluetooth Version Bluetooth v5.2','Bluetooth 5.2'),
 ('np','connectivity.multipoint',MPS),
 ('np','connectivity.port',PRS),
 ('np','protection.rating',NPS),
 ('n','weight',SP,'Earbud Weight (g) 5.6 g','g',M(5.6,'g'),OFF,{'nombre':'Peso de cada auricular'}),
 ('n','weight.case',SP,'Case Weight (g) 40 g','g',M(40,'g'),OFF),
])

# ---------------- Galaxy Buds2 Pro ----------------
dl('samsung-galaxy-buds2-pro',28,'Samsung Galaxy Buds2 Pro (SM-R510)',[('estandar',{'modelo':'SM-R510'})],
 sg('b2p','Samsung Singapur — Galaxy Buds2 Pro (SM-R510NZAAXSP), especificaciones','sg/audio-sound/galaxy-buds/galaxy-buds2-pro-graphite-sm-r510nzaaxsp/'),[
 ('t','audio.type',['Ear tips size can be adjusted to increase comfort','ergonomically designed earbuds'],'Intraurales inalámbricos independientes, con almohadillas',{'loc':'Notas y diseño'}),
 ('t','audio.driver','Speaker Custom Coaxial 2-way','Altavoz coaxial de 2 vías'),
 ('np','audio.frequency_response',NPS),
 ('t','audio.anc',['Active Noise Cancellation Yes','Ambient Sound Yes'],'Cancelación activa de ruido y sonido ambiente'),
 ('t','audio.codecs','Audio Codec SSC (Samsung Seamless Codec) HiFi,AAC,SBC','Samsung Seamless Codec HiFi, AAC y SBC'),
 ('t','audio.spatial','360 Audio Yes','Sí (360 Audio)'),
 ('t','audio.microphones','Number of MIC 6 High-SNR (Signal-to-Noise Ratio)','6 micrófonos de alta relación señal-ruido'),
 ('n','battery.playback_anc_on','Nota de autonomía','Earbuds provide up to 5hrs of play time with ANC on','h',M(5,'h'),ANC),
 ('n','battery.playback_anc_off','Comparador de la página, columna Galaxy Buds2 Pro','Up to 5hours (ANC on) Up to 8hours (ANC off)','h',M(8,'h'),SANC),
 ('t','battery.total_with_case',['Audio Playback Time up to 18 (Earbud 5)','the case provides up to 18 hours of battery life'],'Hasta 18 h con el estuche (con cancelación activada)'),
 ('np','battery.charging',CHS),
 ('np','battery.wireless_charging',NPS),
 ('t','connectivity.bluetooth','Bluetooth Version Bluetooth v5.3','Bluetooth 5.3'),
 ('np','connectivity.multipoint',MPS),
 ('np','connectivity.port',PRS),
 ('t','protection.rating','Durability IPX7 Water resistance (Earbuds)','IPX7 (solo los auriculares)'),
 ('n','weight',SP,'Earbud Weight (g) 5.5 g','g',M(5.5,'g'),OFF,{'nombre':'Peso de cada auricular'}),
 ('n','weight.case',SP,'Case Weight (g) 43.4 g','g',M(43.4,'g'),OFF),
])
