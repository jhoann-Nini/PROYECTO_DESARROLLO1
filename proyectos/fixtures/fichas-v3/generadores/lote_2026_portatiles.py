exec(open(sys.argv[1]+'/comun.py').read())
class F(F):
    # Las fuentes cuya clave empieza por «ti» son fichas de tienda: tipo «comercio».
    def __init__(s,*a):
        super().__init__(*a)
        for k,(f,x) in s.f.items():
            if k.startswith('ti'): x['tipo']='comercio'
TI={'src':'ti','loc':'Especificaciones'}
PS='https://psref.lenovo.com/syspool/Sys/PDF/'

# ---------------- MacBook Neo ----------------
D='2026-12-16'; SP='Especificaciones técnicas'
dl('apple-macbook-neo','N12','MacBook Neo (A18 Pro)',[('a18pro',{'chip':'A18 Pro'})],
 [('om','alta/neo','Apple Soporte Colombia — MacBook Neo, especificaciones técnicas','https://support.apple.com/es-co/126322',None,'Colombia')],[
 ('n','display.diagonal','Pantalla','Pantalla de 13.0 pulgadas (diagonal)','pulgadas',M(13.0,'in'),OFF),
 ('t','display.technology','retroiluminada por LED con tecnología IPS','LCD IPS con retroiluminación LED'),
 ('n','display.resolution','Pantalla','resolución nativa de 2408 x 1506','px',RES(2408,1506),OFF),
 ('np','display.refresh_rate',NP),
 ('n','display.brightness_peak','Pantalla','Brillo de 500 nits','nits',M(500,'nits'),OFF),
 ('np','display.touch',NP),
 ('t','processor.model',['Chip A18 Pro de Apple','CPU de 6 núcleos con 2 núcleos de rendimiento y 4 de eficiencia'],'Apple A18 Pro (CPU de 6 núcleos)'),
 ('t','gpu.model','GPU de 5 núcleos','GPU de 5 núcleos'),
 ('t','processor.npu','Neural Engine de 16 núcleos','Neural Engine de 16 núcleos'),
 ('t','memory.ram','8 GB de memoria unificada','8 GB'),
 ('t','memory.type','memoria unificada','Memoria unificada'),
 ('np','memory.upgradeable',NP),
 ('t','storage.capacity',['SSD de 256 GB','SSD de 512 GB'],'SSD de 256 o 512 GB, según la versión'),
 ('n','battery.capacity','Batería y energía','Batería de iones de litio integrada de 36.5 Wh','Wh',M(36.5,'Wh'),BATW),
 ('t','battery.charging','Adaptador de corriente USB-C de 20 W','Adaptador de 20 W incluido'),
 ('t','battery.life',['Hasta 16 horas de reproducción de video en streaming','Hasta 11 horas de navegación web inalámbrica'],'Hasta 16 h de video en streaming; hasta 11 h de navegación web'),
 ('t','connectivity.wifi','Wi-Fi 6E (802.11ax)','Wi-Fi 6E'),
 ('t','connectivity.bluetooth','Bluetooth 6','Bluetooth 6'),
 ('t','connectivity.ports',['Un puerto USB 3 (USB-C) compatible con','Un puerto USB 2 (USB-C) compatible con','Entrada de 3.5 mm para audífonos'],'1 USB-C (USB 3, hasta 10 Gb/s), 1 USB-C (USB 2) y audífonos 3,5 mm'),
 ('t','camera.front','Cámara FaceTime HD de 1080p','FaceTime HD de 1080p'),
 ('t','audio.speakers','Sistema de sonido de dos bocinas','Dos altavoces'),
 ('n','dimensions.body','Tamaño y peso',['Grosor: 1.27 cm','Ancho: 29.75 cm','Profundidad: 20.64 cm'],'cm',DIML(297.5,206.4,12.7),OFF,{'conv':'cm-a-mm'}),
 ('n','weight','Tamaño y peso','Peso: 1.23 kg','kg',M(1230,'g'),PES,{'conv':'kg-a-g'}),
 ('t','software.os','macOS es el sistema operativo para computadoras','macOS'),
])

# ---------------- Yoga Slim 7 14IMH9 (83CV002GLM) ----------------
SP='Especificaciones'
BRL=NP+' Lenovo da el brillo sin indicar que sea máximo.'
dl('lenovo-yoga-slim-7-14imh9','N13','Yoga Slim 7 14IMH9',[('83cv002glm',{'referencia':'83CV002GLM','ram':'16 GB','almacenamiento':'1 TB'})],
 [('om','alta/yoga','Lenovo PSREF — Yoga Slim 7 14IMH9, especificaciones (2026-01-13)',PS+'Yoga/Yoga_Slim_7_14IMH9/Yoga_Slim_7_14IMH9_Spec.PDF',None,None),
  ('ti','alta/alk_197530189111','Alkosto — Lenovo Yoga Slim 7 14" 83CV002GLM, ficha del producto','https://www.alkosto.com/computador-portatil-lenovo-14-pulgadas-yoga-slim-7-intel/p/197530189111',None,'Colombia')],[
 ('n','display.diagonal','Display','14" OLED 400nits','in',M(14.0,'in'),OFF),
 ('t','display.technology','14" OLED 400nits','OLED (400 nits)'),
 ('n','display.resolution','Display','(1920x1200)','px',RES(1920,1200),OFF),
 ('n','display.refresh_rate','Display','100,000:1 DCI- 60Hz','Hz',M(60,'Hz'),REF),
 ('np','display.brightness_peak',BRL),
 ('t','display.touch','Models with non-touch panel Starting at 1.39 kg','No táctil (la versión vendida pesa 1,39 kg, el peso de la pantalla no táctil)'),
 ('t','processor.model',['Modelo del Procesador 155H','Max Turbo up to 4.8GHz'],'Intel Core Ultra 7 155H',TI),
 ('t','gpu.model','Intel® Arc™ Graphics Integrated','Intel Arc (integrada)'),
 ('t','processor.npu','Integrated Intel® AI Boost, up to 11 TOPS','Intel AI Boost, hasta 11 TOPS'),
 ('t','memory.ram','Memoria RAM 16 GB','16 GB',TI),
 ('t','memory.type',['LPDDR5-6400','LPDDR5X-7467'],'LPDDR5-6400 o LPDDR5X-7467, según la versión'),
 ('t','memory.upgradeable','16GB soldered memory, not upgradable','No: memoria soldada'),
 ('t','storage.capacity','Capacidad de Disco Estado Solido SSD 1 TB','SSD de 1 TB',TI),
 ('n','battery.capacity','Battery','65Wh Rechargeable Li-ion Battery','Wh',M(65,'Wh'),BATW),
 ('t','battery.charging',['supports Rapid Charge Boost (get 2 hours of runtime with a 15-minute charge)','65W USB-C® (3-pin) AC adapter'],'Adaptador USB-C de 65 W; 15 min de carga dan 2 h de uso'),
 ('t','battery.life',['MobileMark® 25@250nits: 10.3 hr','Local video (1080p) playback@150nits: 20.8 hr'],'Hasta 20,8 h de video local; 10,3 h en MobileMark 25'),
 ('t','connectivity.wifi','Wi-Fi® 6E, 802.11ax 2x2 Wi-Fi® + Bluetooth® 5.3','Wi-Fi 6E'),
 ('t','connectivity.bluetooth','Wi-Fi® 6E, 802.11ax 2x2 Wi-Fi® + Bluetooth® 5.3','Bluetooth 5.3'),
 ('t','connectivity.ports',['1x USB-A (USB 5Gbps), Always On','2x Thunderbolt™ 4, with USB PD 45-65W and DisplayPort™ 1.4','1x HDMI® 2.1, up to 4K/60Hz','1x Headphone / microphone combo jack (3.5mm)'],'2 Thunderbolt 4, 1 USB-A, HDMI 2.1 y audífonos 3,5 mm'),
 ('t','camera.front','FHD 1080p + IR, with E-shutter','FHD 1080p + IR'),
 ('t','audio.speakers','Stereo speakers, 2W x4, optimized with Dolby Atmos®','Cuatro altavoces de 2 W, Dolby Atmos'),
 ('n','dimensions.body','Mechanical','312 x 221 x 14.9 mm','mm',DIML(312,221,14.9),OFF),
 ('t','weight','Models with non-touch panel Starting at 1.39 kg','Desde 1,39 kg (no se compara: es un mínimo)'),
 ('t','software.os',['Sistema Operativo Windows','Versión Sistema Operativo 11 home'],'Windows 11 Home',TI),
])
# ---------------- Legion 5 15IAX10 (83F00027LM) ----------------
dl('lenovo-legion-5-15iax10','N14','Legion 5 15IAX10',[('83f00027lm',{'referencia':'83F00027LM','ram':'32 GB','almacenamiento':'1 TB','grafica':'RTX 5060'})],
 [('om','alta/legionx','Lenovo PSREF — Legion 5 15IAX10, especificaciones (2026-11-06)',PS+'Legion/Legion_5_15IAX10/Legion_5_15IAX10_Spec.PDF',None,None),
  ('ti','alta/alk_198158424431','Alkosto — Lenovo Legion 5 15.1" 83F00027LM, ficha del producto','https://www.alkosto.com/computador-portatil-gamer-lenovo-legion-5-151-pulgadas/p/198158424431',None,'Colombia')],[
 ('n','display.diagonal','Display','15.1" OLED','in',M(15.1,'in'),OFF),
 ('t','display.technology','15.1" OLED','OLED'),
 ('n','display.resolution','Display','(2560x1600)','px',RES(2560,1600),OFF),
 ('n','display.refresh_rate','Display','1,000,000:1 DCI- 165Hz','Hz',M(165,'Hz'),REF),
 ('n','display.brightness_peak','Display',['1000nits','(HDR'],'nits',M(1000,'nits'),OFF,{'nombre':'pico en HDR; 500 nits típicos en SDR'}),
 ('t','display.touch','Touchscreen Non-touch','No táctil'),
 ('t','processor.model',['Modelo del Procesador 255HX, 20C','Hasta 5,2 GHz'],'Intel Core Ultra 7 255HX',TI),
 ('t','gpu.model','Modelo Tarjeta de Video/Grafica RTX 5060 8GB G7','NVIDIA GeForce RTX 5060 Laptop (8 GB GDDR7)',TI),
 ('t','processor.npu','Integrated Intel® AI Boost, up to 13 TOPS','Intel AI Boost, hasta 13 TOPS'),
 ('t','memory.ram','Memoria RAM 32 GB','32 GB',TI),
 ('t','memory.type',['DDR5-4800','DDR5-5600'],'DDR5-4800 o DDR5-5600, según la versión'),
 ('t','memory.upgradeable','Two DDR5 SODIMM slots','Sí: dos ranuras SO-DIMM'),
 ('t','storage.capacity','Capacidad de Disco Estado Solido SSD 1 TB','SSD de 1 TB',TI),
 ('n','battery.capacity','Battery','80Wh Rechargeable Li-ion Battery','Wh',M(80,'Wh'),BATW),
 ('t','battery.charging',['245W slim tip (3-pin) AC adapter','10min charge 0~30% capacity, 30min charge 0~70%'],'Adaptador de 245 W; carga rápida 0-70 % en 30 min'),
 ('t','battery.life',['MobileMark® 30@250nits: 4.4 hr','Local video (1080p) playback@150nits: 10.8 hr'],'Hasta 10,8 h de video local; 4,4 h en MobileMark 30'),
 ('t','connectivity.wifi','Wi-Fi7 y Bluetooth 5.4','Wi-Fi 7',TI),
 ('t','connectivity.bluetooth','Wi-Fi7 y Bluetooth 5.4','Bluetooth 5.4',TI),
 ('t','connectivity.ports',['2x USB-A (USB 5Gbps / USB 3.2 Gen 1)','1x USB-A (USB 5Gbps / USB 3.2 Gen 1), Always On','1x USB-C® (USB 10Gbps / USB 3.2 Gen 2)','1x USB-C® (Thunderbolt™ 4 / USB4® 40Gbps)','1x HDMI® 2.1, up to 8K/60Hz','1x Ethernet (RJ-45)'],'3 USB-A, 1 Thunderbolt 4, 1 USB-C (USB 3.2 Gen 2), HDMI 2.1, Ethernet y audífonos 3,5 mm'),
 ('t','camera.front','Resolucion Camara WEB 5MP','5 MP',TI),
 ('t','audio.speakers','Stereo speakers, 2W x2, audio by HARMAN, optimized with Nahimic Audio','Estéreo 2 x 2 W (HARMAN), Nahimic Audio'),
 ('t','dimensions.body','344.9 x 255.35 x 19.95-21.54 mm','344,9 x 255,35 x 19,95-21,54 mm (grosor variable; no se compara)'),
 ('t','weight','Starting at 1.9 kg','Desde 1,9 kg (no se compara: es un mínimo)'),
 ('t','software.os',['Sistema Operativo Windows','Versión Sistema Operativo 11 home'],'Windows 11 Home',TI),
])

# ---------------- HP ----------------
D='2026-12-17'
PCB='https://pcb.inc.hp.com/dc/api/productsheet/pe-mx/'
BRP=NP+' HP da el brillo sin indicar que sea máximo.'
dl('hp-omnibook-x-14-ka0071la','N15','HP OmniBook X 14-ka0071la',[('dg0d0la',{'referencia':'DG0D0LA'})],
 [('om','alta/DG0D0LA','HP — OmniBook X Laptop 14-ka0071la (DG0D0LA), ficha del producto (PDF)',PCB+'2103923107/pdf/DG0D0LA.pdf',None,None)],[
 ('n','display.diagonal','Pantalla','35,6 cm (14") en diagonal','in',M(14.0,'in'),OFF),
 ('t','display.technology',['OLED','300 nits'],'OLED (300 nits)'),
 ('t','display.resolution',['2K (1920 x 1200)','La resolución de 2880 x 1800'],'La tabla de HP dice 1920 x 1200 y la descripción del mismo documento, 2880 x 1800',{'conf':True}),
 ('np','display.refresh_rate',NP),('np','display.brightness_peak',BRP),('np','display.touch',NP),
 ('t','processor.model','Intel® Core™ Ultra 7 356H','Intel Core Ultra 7 356H'),
 ('t','gpu.model','Intel® integrados manejan el entretenimiento cotidiano','Intel Graphics (integrada)'),
 ('np','processor.npu',NP),
 ('t','memory.ram','LPDDR5x-8533 MT/s de 16 GB (integrada)','16 GB'),
 ('t','memory.type','LPDDR5x-8533','LPDDR5x-8533'),
 ('t','memory.upgradeable','de 16 GB (integrada)','No: memoria integrada'),
 ('t','storage.capacity','Unidad de estado sólido PCIe® Gen4 NVMe™ M.2 de 512 GB','SSD de 512 GB'),
 ('n','battery.capacity','Tipo de batería','Polímero de iones de litio de 3 celdas, 59 Wh','Wh',M(59,'Wh'),BATW),
 ('t','battery.charging',['Adaptador de alimentación USB Tipo-C® GaN de 65 W','aproximadamente un 50 % en 45 minutos'],'Adaptador USB-C de 65 W; cerca del 50 % en 45 min'),
 ('t','battery.life','Hasta 17 horas','Hasta 17 h (prueba no indicada)'),
 ('t','connectivity.wifi','MediaTek Wi-Fi 7 MT7925 (2x2) y Bluetooth® 6.0','Wi-Fi 7 (MediaTek MT7925)'),
 ('t','connectivity.bluetooth','MediaTek Wi-Fi 7 MT7925 (2x2) y Bluetooth® 6.0','Bluetooth 6.0'),
 ('t','connectivity.ports',['2 USB tipo A con velocidad de señalización de 10 Gbps','1 HDMI 2.1','1 combo de auriculares/micrófono','2 Thunderbolt™ 4'],'2 Thunderbolt 4, 2 USB-A de 10 Gbps, HDMI 2.1 y audífonos'),
 ('t','camera.front','Cámara de infrarrojos de 5 MP','5 MP con IR'),
 ('t','audio.speakers',['DTS:X® Ultra','Altavoces duales','Poly Studio'],'Dos altavoces (DTS:X Ultra, Poly Studio)'),
 ('n','dimensions.body','Dimensiones (Ancho x Fondo x Alto)','31.36 x 22,52 x 1,26 cm','cm',DIML(313.6,225.2,12.6),OFF,{'conv':'cm-a-mm'}),
 ('n','weight','Peso','Peso 1,3 kg','kg',M(1300,'g'),PES,{'conv':'kg-a-g'}),
 ('t','software.os','Windows 11 Home','Windows 11 Home'),
])
dl('hp-victus-15-fb3058la','N16','HP Victus 15-fb3058la',[('d57cnla',{'referencia':'D57CNLA'})],
 [('om','alta/D57CNLA','HP — Victus Gaming Laptop 15-fb3058la (D57CNLA), ficha del producto (PDF)',PCB+'2103734527/pdf/D57CNLA.pdf',None,None),
  ('co','alta/hpvictus','HP Colombia — Victus Gaming Laptop 15-fb3058la (D57CNLA), página de producto','https://www.hp.com/co-es/shop/victus-gaming-laptop-15-fb3058la-d57cnla.html',None,'Colombia')],[
 ('n','display.diagonal','Pantalla','39,6 cm (15.6") en diagonal','in',M(15.6,'in'),OFF),
 ('t','display.technology',['IPS','300 nits y 62.5 % de sRGB'],'IPS (300 nits, 62,5 % de sRGB)'),
 ('n','display.resolution','Pantalla','FHD (1920 x 1080)','px',RES(1920,1080),OFF),
 ('n','display.refresh_rate','Pantalla','FHD (1920 x 1080), 144 Hz','Hz',M(144,'Hz'),REF),
 ('np','display.brightness_peak',BRP),('np','display.touch',NP),
 ('t','processor.model','AMD Ryzen™ 5 7535HS','AMD Ryzen 5 7535HS'),
 ('t','gpu.model','GPU móvil NVIDIA® GeForce RTX™ 3050 (GDDR6 de 6 GB dedicada)','NVIDIA GeForce RTX 3050 Laptop (6 GB GDDR6)',{'src':'co','loc':'Gráficos'}),
 ('np','processor.npu',NP),
 ('t','memory.ram','12 GB DDR5-4800 MT/s (1 x 12 GB)','12 GB'),
 ('t','memory.type','12 GB DDR5-4800 MT/s (1 x 12 GB)','DDR5-4800'),
 ('np','memory.upgradeable',NP),
 ('t','storage.capacity','Unidad de estado sólido PCIe® Gen4 NVMe™ M.2 de 512 GB','SSD de 512 GB'),
 ('n','battery.capacity','Tipo de batería','de 3 celdas y 52,5 Wh','Wh',M(52.5,'Wh'),BATW),
 ('t','battery.charging',['Adaptador de alimentación de CA de 120 W','hasta 50 % en 30 minutos'],'Adaptador de 120 W; hasta 50 % en 30 min'),
 ('np','battery.life',NP),
 ('t','connectivity.wifi','Realtek Wi-Fi 6 (2x2) y Bluetooth® 5.4','Wi-Fi 6'),
 ('t','connectivity.bluetooth','Realtek Wi-Fi 6 (2x2) y Bluetooth® 5.4','Bluetooth 5.4'),
 ('t','connectivity.ports',['1 USB Type-A 5Gbps (HP Sleep and Charge)','1 HDMI 2.1','1 combo de micrófono/audífonos','1 RJ-45','1 USB Type-C® 5Gbps'],'2 USB-A de 5 Gbps, 1 USB-C de 5 Gbps (DisplayPort 1.4a), HDMI 2.1, Ethernet y audífonos'),
 ('t','camera.front','Cámara HD HP Wide Vision de 720p','HD 720p'),
 ('t','audio.speakers',['DTS: X® Ultra','altavoces duales'],'Dos altavoces (DTS:X Ultra)'),
 ('n','dimensions.body','Dimensiones (Ancho x Fondo x Alto)','35,79 x 25,5 x 2,35 cm','cm',DIML(357.9,255,23.5),OFF,{'conv':'cm-a-mm'}),
 ('n','weight','Peso','Peso 2,29 kg','kg',M(2290,'g'),PES,{'conv':'kg-a-g'}),
 ('t','software.os','Windows 11 Home Single Language','Windows 11 Home',{'src':'co','loc':'Sistema operativo'}),
])
