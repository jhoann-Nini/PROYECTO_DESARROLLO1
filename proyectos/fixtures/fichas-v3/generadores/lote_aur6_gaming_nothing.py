exec(open(sys.argv[1]+'/comun.py').read())
SP='Technical Specifications'

# ---------------- Logitech G PRO X 2 LIGHTSPEED ----------------
NPL=NP+' La página de Logitech G no lo indica.'
dl('logitech-g-pro-x-2-lightspeed',41,'Logitech G PRO X 2 LIGHTSPEED (981-001262)',[('estandar',{'modelo':'981-001262'})],
 [('om','aur/l6/gpx2','Logitech G — PRO X 2 LIGHTSPEED, página de producto (características y Technical Specifications)','https://www.logitechg.com/en-us/shop/p/pro-x-2-wireless-headset.981-001262',None,None)],[
 ('t','audio.type',['Ear and head pads Memory Foam Leatherette','Headband Steel'],'Circumaurales de diadema, con almohadillas de espuma viscoelástica'),
 ('t','audio.driver','Driver Graphene 1.97 in (50 mm)','Grafeno de 50 mm'),
 ('t','audio.frequency_response','Frequency Response 20 Hz-20 KHz','20 Hz – 20 kHz'),
 ('np','audio.anc',NPL+' No anuncia cancelación activa de ruido.'),
 ('np','audio.codecs',NPL),
 ('np','audio.spatial',NPL),
 ('t','audio.microphones',['Microphone Pickup Pattern Cardioid (Unidirectional)','Size 0.24 in (6 mm)','a cardioid microphone on a detachable boom arm'],'Micrófono cardioide de 6 mm en brazo desmontable (Blue VO!CE)'),
 ('na','battery.playback_anc_on','No tienen cancelación activa de ruido.'),
 ('n','battery.playback_anc_off',SP+', Wireless','Battery Life (rechargeable) up to 50h','h',M(50,'h'),SANC,{'nombre':'Autonomía (no tienen cancelación de ruido)'}),
 ('na','battery.total_with_case','Son de diadema: no tienen estuche de carga.'),
 ('np','battery.charging',NPL),
 ('np','battery.wireless_charging',NPL),
 ('t','connectivity.bluetooth',['Connection Type 2.4 GHz LIGHTSPEED','LIGHTSPEED wireless, Bluetooth®, and 3.5mm wired connection options'],'LIGHTSPEED 2,4 GHz, Bluetooth (versión no publicada) y cable de 3,5 mm'),
 ('np','connectivity.multipoint',NPL),
 ('t','connectivity.port',['Charging cable','3.5mm wired connection'],'Cable de carga (tipo de conector no publicado) y entrada de 3,5 mm'),
 ('np','protection.rating',NPL),
 ('n','weight',SP+', Dimensions','Weight 12.17 oz (345 g)','g',M(345,'g'),OFF),
 ('na','weight.case','Son de diadema: no tienen estuche de carga.'),
])

# ---------------- Logitech G FITS ----------------
NPF=NP+' Logitech no lo indica en la ficha de soporte ni en la nota de prensa.'
dl('logitech-g-fits',42,'Logitech G FITS True Wireless Gaming Earbuds (B00054)',[('estandar',{'modelo':'B00054'})],
 [('om','aur/l6/gfits_soporte','Logitech Soporte — Specification, Logitech G FITS','https://support.logi.com/hc/en-us/articles/7406032358039-Specification-Logitech-G-FITS',None,None),
  ('pr','aur/l6/gfpr','Logitech — nota de prensa de lanzamiento de Logitech G FITS (2022)','https://news.logitech.com/press-releases/news-details/2022/Logitech-G-Launches-the-First-Ever-Gaming-Grade-Earbud-Logitech-G-FITS/',None,None)],[
 ('t','audio.type',['Headphone type In-ear','LIGHTFORM Gel-Filled Tips'],'Intraurales inalámbricos independientes, con almohadillas moldeables LIGHTFORM',{'loc':'Headset Specifications'}),
 ('t','audio.driver','Driver Size 10 mm','10 mm',{'loc':'Headset Specifications'}),
 ('t','audio.frequency_response','Headphone Frequency Response 20~20kHz','20 Hz – 20 kHz',{'loc':'Headset Specifications'}),
 ('t','audio.anc','Microphone Noise Canceling PNC (Passive Noise Cancellation)','Sin cancelación activa; aislamiento pasivo',{'loc':'Headset Specifications'}),
 ('np','audio.codecs',NPF),
 ('np','audio.spatial',NPF),
 ('t','audio.microphones','each earbud contains two built-in beamforming microphones','2 micrófonos beamforming por auricular',{'src':'pr','loc':'Nota de prensa'}),
 ('na','battery.playback_anc_on','No tienen cancelación activa de ruido.'),
 ('n','battery.playback_anc_off','Nota de prensa (conexión Bluetooth)','When connected via Bluetooth, they can listen for 10 hours','h',M(10,'h'),SANC,{'src':'pr','nombre':'Autonomía por Bluetooth (no tienen cancelación de ruido; 7 h por LIGHTSPEED)'}),
 ('t','battery.total_with_case',['up to seven hours of listening time and an additional eight hours with the charging case on LIGHTSPEED','they can listen for 10 hours with an additional 12 hours with the charging case'],'Por LIGHTSPEED, 7 h + 8 h del estuche; por Bluetooth, 10 h + 12 h',{'src':'pr','loc':'Nota de prensa'}),
 ('np','battery.charging',NPF),
 ('np','battery.wireless_charging',NPF),
 ('t','connectivity.bluetooth',['Multifunction Controls BT/BT gaming mode/2.4G Dongle link','Wireless Protocols Proprietary 2.4GHz protocol'],'Bluetooth (versión no publicada en estas fuentes) y LIGHTSPEED 2,4 GHz con receptor USB-A'),
 ('np','connectivity.multipoint',NPF),
 ('t','connectivity.port','USB-A to USB-C charging cable','USB-C en el estuche (cable USB-A a USB-C incluido)',{'loc':'What\'s in the Box?'}),
 ('t','protection.rating','Water Repellent IPX4','IPX4',{'loc':'Headset Specifications'}),
 ('t','weight','Logitech G FITS True Wireless Gaming Earbuds 35 22.6 24.5 14.2 g (with eartips and battery)','14,2 g con almohadillas y batería (Logitech no aclara si es cada auricular o el par; no se compara)',{'loc':'Product Dimensions'}),
 ('n','weight.case','Product Dimensions','Logitech G FITS Charging Dock 71.32 51.87 26.37 52 g','g',M(52,'g'),OFF),
])

# ---------------- Razer Hammerhead Pro HyperSpeed ----------------
NPR=NP+' Razer no lo indica en su ficha de soporte, su guía ni su nota de prensa.'
dl('razer-hammerhead-pro-hyperspeed',80,'Razer Hammerhead Pro HyperSpeed (RZ12-0459)',[('estandar',{'modelo':'RZ12-0459'})],
 [('om','aur/l6/rz_soporte','Razer Soporte — Hammerhead Pro HyperSpeed (RZ12-0459), Full Technical Specifications','https://mysupport.razer.com/app/answers/detail/a_id/13068',None,None),
  ('pr','aur/l6/rzn','Razer Newsroom — presentación de los Hammerhead Pro HyperSpeed','https://www.razer.com/newsroom/product-news/introducing-the-thx-certified-razer-hammerhead-pro-hyperspeed-the-ultimate-cross-platform-true-wireless-gaming-earbuds',None,None),
  ('gu','aur/l6/rzge','Razer — Master Guide de los Hammerhead Pro HyperSpeed (PDF, inglés)','https://dl.razerzone.com/master-guides/HammerheadProHyperSpeed/HammerheadProHyperSpeed-en.pdf',None,None)],[
 ('t','audio.type','true wireless','Intraurales inalámbricos independientes',{'src':'pr','loc':'Nota de prensa'}),
 ('t','audio.driver','Drivers: 10 mm','10 mm',{'loc':'Headphones'}),
 ('t','audio.frequency_response','Frequency response: 20 Hz – 20 kHz','20 Hz – 20 kHz',{'loc':'Headphones'}),
 ('t','audio.anc','Noise cancelling: App adjustable hybrid ANC','Cancelación activa de ruido híbrida, ajustable desde la app',{'loc':'Microphone'}),
 ('t','audio.codecs','Supported codecs: SBC, AAC','SBC y AAC',{'loc':'Compatibility'}),
 ('np','audio.spatial',NPR),
 ('t','audio.microphones','Pick up pattern: Advanced ENC beamforming','Micrófonos beamforming con reducción de ruido ENC (número no publicado)',{'loc':'Microphone'}),
 ('np','battery.playback_anc_on',NPR),
 ('np','battery.playback_anc_off',NPR),
 ('t','battery.total_with_case','fast wireless charging case that holds an additional 24 hours of battery life','El estuche aporta 24 h adicionales',{'src':'pr','loc':'Nota de prensa'}),
 ('np','battery.charging',NPR),
 ('t','battery.wireless_charging','Qi-compatible, fast wireless charging case','Sí (Qi)',{'src':'pr','loc':'Nota de prensa'}),
 ('t','connectivity.bluetooth',['Wireless via USB-C dongle or Bluetooth 5.3','2.4 GHz wireless via USB-C dongle'],'Bluetooth 5.3 y HyperSpeed 2,4 GHz con receptor USB-C',{'loc':'Compatibility'}),
 ('t','connectivity.multipoint','With the Razer Hammerhead Pro HyperSpeed simultaneously connected to a PC or gaming console (via USB Type C wireless dongle) and a mobile device (via Bluetooth)','Conexión simultánea con el receptor de 2,4 GHz y un dispositivo Bluetooth (SmartSwitch); no publica multipunto entre dos dispositivos Bluetooth',{'src':'gu','loc':'Understanding Razer SmartSwitch'}),
 ('t','connectivity.port','USB Type C charing port','USB-C en el estuche',{'loc':'Device Layout'}),
 ('t','protection.rating','IPX Rating IPX4','IPX4'),
 ('n','weight','Weight','Per Earbud: 6 g','g',M(6,'g'),OFF,{'nombre':'Peso de cada auricular'}),
 ('n','weight.case','Weight','Charging Case: 46 g','g',M(46,'g'),OFF),
])

# ---------------- Nothing Ear (2) (reconstruida) ----------------
SP='Technical details'
dl('nothing-ear-2',85,'Nothing Ear (2)',[('estandar',{})],
 [('om','aur/l6/ear2','Nothing Europa — Ear (2), página de producto (Technical details)','https://checkout-eu.nothing.tech/products/ear-2',None,None)],[
 ('t','audio.type',['Pair of earbuds','Ear tips in size S, M, L'],'Intraurales inalámbricos independientes, con almohadillas',{'loc':'In the box'}),
 ('t','audio.driver',['Driver: 11.6 mm dynamic','Diaphragm: Graphene + PU (Polyurethane)'],'Dinámico de 11,6 mm, diafragma de grafeno y poliuretano'),
 ('np','audio.frequency_response',NP+' Nothing solo indica "Frequency range: 5000 Hz" en la sección de cancelación de ruido, que no es una respuesta en frecuencia.'),
 ('t','audio.anc',['Up to 40 dB','Personalised ANC','Environment Adaptive ANC','Transparency Mode'],'Cancelación activa de hasta 40 dB, personalizada y adaptativa, y modo Transparencia'),
 ('t','audio.codecs','Bluetooth codec: AAC, SBC, LHDC','AAC, SBC y LHDC'),
 ('np','audio.spatial',NP+' La página de Nothing no lo indica.'),
 ('t','audio.microphones','Clear Voice Technology with 3 mics per bud','3 micrófonos por auricular'),
 ('n','battery.playback_anc_on',SP,'Playback with ANC on: Up to 22.5 hours with case and 4 hours with buds only','h',M(4,'h'),ANC),
 ('n','battery.playback_anc_off',SP,'Playback with ANC off: Up to 36 hours with case and 6.3 hours with buds only','h',M(6.3,'h'),SANC),
 ('t','battery.total_with_case',['Playback with ANC off: Up to 36 hours with case','Playback with ANC on: Up to 22.5 hours with case'],'Hasta 36 h sin cancelación o 22,5 h con ella, con el estuche'),
 ('t','battery.charging','Fast charging with ANC off: 10 mins for 8 hours','10 min dan 8 h (sin cancelación)'),
 ('t','battery.wireless_charging','Wireless charging: Qi Certified up to 2.5W','Sí, Qi hasta 2,5 W'),
 ('t','connectivity.bluetooth','Bluetooth version BT 5.3','Bluetooth 5.3'),
 ('t','connectivity.multipoint',['Dual Connection','Stay connected to multiple devices at the same time with Dual Connection'],'Sí (Dual Connection)'),
 ('t','connectivity.port','Wired charging: USB Type-C','USB-C'),
 ('t','protection.rating','IP54 buds / IP55 case water and dust resistance','IP54 (auriculares) e IP55 (estuche)'),
 ('n','weight',SP+', Ear bud','Weight: 4.5 g','g',M(4.5,'g'),OFF,{'nombre':'Peso de cada auricular'}),
 ('n','weight.case',SP+', Case','Weight: 51.9 g','g',M(51.9,'g'),OFF),
])
