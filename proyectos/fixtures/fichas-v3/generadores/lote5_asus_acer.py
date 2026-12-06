exec(open(sys.argv[1]+'/comun.py').read())
V=lambda v:{'var':v}
LIFEA=NP+' La página de especificaciones no da horas de autonomía.'
TOUCHA=NP+' La página de especificaciones no dice si la pantalla es táctil.'
BRA=NP+' La página de especificaciones no da el brillo máximo.'
def af(f,modelo,url):
    return [('om',f,modelo,url,None,None)]
AS='https://www.asus.com/laptops/for-home/'

# ---------------- Zenbook 14 OLED UX3405MA ----------------
SP='Tech Specs, columna UX3405MA'
DSPW='14.0-inch, WUXGA (1920 x 1200) OLED 16:10 aspect ratio, 0.2ms response time, Refresh Rate:60Hz, 400nits, 600nits HDR peak brightness'
DSPT='14.0-inch, 3K (2880 x 1800) OLED 16:10 aspect ratio, 0.2ms response time, Refresh Rate:120Hz, 400nits, 500nits HDR peak brightness'
DSP3='14.0-inch, 3K (2880 x 1800) OLED 16:10 aspect ratio, 0.2ms response time, Refresh Rate:120Hz, 400nits, 600nits HDR peak brightness'
dl('asus-zenbook-14-oled-ux3405ma',70,'ASUS Zenbook 14 OLED (UX3405MA)',
 [('wuxga-60hz',{'pantalla':'OLED WUXGA 60 Hz, no táctil'}),('3k-120hz-tactil',{'pantalla':'OLED 3K 120 Hz táctil'}),('3k-120hz',{'pantalla':'OLED 3K 120 Hz, no táctil'})],
 af('asus/zen1','ASUS — Zenbook 14 OLED (UX3405), Tech Specs (columna UX3405MA)',AS+'zenbook/asus-zenbook-14-oled-ux3405/techspec/'),[
 ('n','display.diagonal',SP,'14.0-inch','in',M(14.0,'in'),OFF),
 ('t','display.technology','OLED 16:10 aspect ratio','OLED'),
 ('n','display.resolution',SP,'WUXGA (1920 x 1200) OLED','px',RES(1920,1200),OFF,V('wuxga-60hz')),
 ('n','display.resolution',SP,'3K (2880 x 1800) OLED','px',RES(2880,1800),OFF,V('3k-120hz-tactil')),
 ('n','display.resolution',SP,'3K (2880 x 1800) OLED','px',RES(2880,1800),OFF,V('3k-120hz')),
 ('n','display.refresh_rate',SP,DSPW,'Hz',M(60,'Hz'),REF,V('wuxga-60hz')),
 ('n','display.refresh_rate',SP,DSPT,'Hz',M(120,'Hz'),REF,V('3k-120hz-tactil')),
 ('n','display.refresh_rate',SP,DSP3,'Hz',M(120,'Hz'),REF,V('3k-120hz')),
 ('t','display.touch','Non-touch screen','No táctil',V('wuxga-60hz')),
 ('t','display.touch','Touch screen, (Screen-to-body ratio)87%, With stylus support','Táctil, con soporte de lápiz',V('3k-120hz-tactil')),
 ('t','display.touch','Non-touch screen','No táctil',V('3k-120hz')),
 ('n','display.brightness_peak',SP,DSPW,'nits',M(600,'nits'),OFF,{'var':'wuxga-60hz','nombre':'Brillo máximo en HDR'}),
 ('n','display.brightness_peak',SP,DSPT,'nits',M(500,'nits'),OFF,{'var':'3k-120hz-tactil','nombre':'Brillo máximo en HDR'}),
 ('n','display.brightness_peak',SP,DSP3,'nits',M(600,'nits'),OFF,{'var':'3k-120hz','nombre':'Brillo máximo en HDR'}),
 ('t','processor.model',['Intel® Core™ Ultra 9 Processor 185H','Intel® Core™ Ultra 7 Processor 155H','Intel® Core™ Ultra 5 Processor 125H'],'Intel Core Ultra 9 185H, Ultra 7 155H o Ultra 5 125H, según la versión'),
 ('t','gpu.model',['Intel® Arc™ Graphics*Intel® Arc™ Graphics is only available in models with Intel® Core™ Ultra 9-185H/ Ultra 7-155H/ Ultra 5-125H processors and at least 16 GB of dual-channel memory.'],'Intel Arc (integrada) con 16 GB o más; si no, Intel Graphics'),
 ('t','processor.npu','Intel® AI Boost NPU up to 11TOPS','Intel AI Boost, hasta 11 TOPS'),
 ('t','memory.ram',['32GB LPDDR5X on board','16GB LPDDR5X on board','8GB LPDDR5 on board'],'8, 16 o 32 GB, según la versión'),
 ('t','memory.type',['32GB LPDDR5X on board','8GB LPDDR5 on board'],'LPDDR5X (LPDDR5 en la versión de 8 GB)'),
 ('t','memory.upgradeable','16GB LPDDR5X on boardMax Total system memory up to:16GB','No: memoria soldada a la placa'),
 ('t','storage.capacity',['1TB M.2 NVMe™ PCIe® 4.0 SSD','512GB M.2 NVMe™ PCIe® 4.0 SSD'],'SSD de 512 GB o 1 TB, según la versión'),
 ('n','battery.capacity',SP,'75WHrs, 2S2P, 4-cell Li-ion','Wh',M(75,'Wh'),BATW),
 ('t','battery.charging','TYPE-C, 65W AC Adapter','Adaptador USB-C de 65 W'),
 ('np','battery.life',LIFEA),
 ('t','connectivity.wifi','Wi-Fi 6E(802.11ax) (Triple band) 2*2 Wireless Card','Wi-Fi 6E'),
 ('t','connectivity.bluetooth','Bluetooth® 5.2','Bluetooth 5.2'),
 ('t','connectivity.ports',['2x Thunderbolt™ 4 with support for display / power delivery (data speed up to 40Gbps)','1x USB 3.2 Gen 1 Type-A (data speed up to 5Gbps), 1x 3.5mm Combo Audio Jack','1x HDMI 2.1 TMDS'],'2 Thunderbolt 4, 1 USB-A 3.2 Gen 1, HDMI 2.1 y audífonos 3,5 mm'),
 ('t','camera.front','FHD camera with IR function to support Windows Hello, With privacy shutter','FHD con IR y tapa de privacidad'),
 ('t','audio.speakers','Smart Amp Technology, harman/kardon (Premium)','Altavoces harman/kardon (Premium)'),
 ('n','dimensions.body',SP,'31.24 x 22.01 x 1.49 ~ 1.49 cm','cm',DIML(312.4,220.1,14.9),OFF,{'conv':'cm-a-mm'}),
 ('t','weight',['1.28 kg (2.82 lbs)','1.22 kg (2.69 lbs)','1.20 kg (2.65 lbs)'],'1,20, 1,22 o 1,28 kg, según la versión (no se compara)'),
 ('t','software.os',['Windows 11 Pro','Windows 11 Home - ASUS recommends Windows 11 Pro for business','No preinstalled OS'],'Windows 11 Pro o Home, o sin sistema operativo, según la versión'),
])

# ---------------- Vivobook S 15 S5507QA ----------------
SP='Tech Specs, S5507QA'
DSV='15.6-inch, 3K (2880 x 1620) OLED 16:9 aspect ratio, 0.2ms response time, Refresh Rate:120Hz, 600nits HDR peak brightness'
dl('asus-vivobook-s-15-s5507qa',71,'ASUS Vivobook S 15 (S5507QA)',[('3k-120hz',{'pantalla':'OLED 3K 120 Hz'})],
 af('asus/viv1','ASUS — Vivobook S 15 (S5507); Copilot+ PC, Tech Specs (S5507QA)',AS+'vivobook/asus-vivobook-s-15-s5507/techspec/'),[
 ('n','display.diagonal',SP,'15.6-inch','in',M(15.6,'in'),OFF),
 ('t','display.technology','OLED 16:9 aspect ratio','OLED'),
 ('n','display.resolution',SP,'3K (2880 x 1620)','px',RES(2880,1620),OFF),
 ('n','display.refresh_rate',SP,'Refresh Rate:120Hz','Hz',M(120,'Hz'),REF),
 ('t','display.touch','Non-touch screen','No táctil'),
 ('n','display.brightness_peak',SP,'600nits HDR peak brightness','nits',M(600,'nits'),OFF,{'nombre':'Brillo máximo en HDR'}),
 ('t','processor.model',['Snapdragon® X Plus X1P 64 100 Processor','Snapdragon® X Plus X1P 42 100 Processor','Snapdragon® X Elite X1E 78 100 Processor'],'Snapdragon X Plus X1P-64-100, X1P-42-100 o X Elite X1E-78-100, según la versión'),
 ('t','gpu.model','Qualcomm® Adreno™ GPU','Qualcomm Adreno (integrada)'),
 ('t','processor.npu','Qualcomm® Hexagon™ NPU up to 45TOPS','Qualcomm Hexagon, hasta 45 TOPS'),
 ('t','memory.ram',['32GB LPDDR5X on board','16GB LPDDR5X on board'],'16 o 32 GB, según la versión'),
 ('t','memory.type','16GB LPDDR5X on board','LPDDR5X'),
 ('t','memory.upgradeable','16GB LPDDR5X on boardMax Total system memory up to:16GB','No: memoria soldada a la placa'),
 ('t','storage.capacity',['1TB M.2 NVMe™ PCIe® 4.0 SSD','512GB M.2 NVMe™ PCIe® 4.0 SSD'],'SSD de 512 GB o 1 TB, según la versión'),
 ('n','battery.capacity',SP,'70WHrs, 3S1P, 3-cell Li-ion','Wh',M(70,'Wh'),BATW),
 ('t','battery.charging',['TYPE-C, 90W AC Adapter','TYPE-C, 65W AC Adapter'],'Adaptador USB-C de 65 W o 90 W, según la versión'),
 ('np','battery.life',LIFEA),
 ('t','connectivity.wifi','Wi-Fi 7(802.11be) (Triple band)2*2 Wireless Card','Wi-Fi 7'),
 ('t','connectivity.bluetooth','Bluetooth® 5.4','Bluetooth 5.4'),
 ('t','connectivity.ports',['2x USB 4.0 Gen 3 Type-C with support for display / power delivery (data speed up to 40Gbps)','2x USB 3.2 Gen 1 Type-A (data speed up to 5Gbps), 1x 3.5mm Combo Audio Jack','1x HDMI 2.1 TMDS, Micro SD card reader'],'2 USB4 Type-C, 2 USB-A 3.2 Gen 1, HDMI 2.1, lector microSD y audífonos 3,5 mm'),
 ('t','camera.front','FHD camera with IR function to support Windows Hello, With privacy shutter','FHD con IR y tapa de privacidad'),
 ('t','audio.speakers','Smart Amp Technology, harman/kardon (Mainstream)','Altavoces harman/kardon (Mainstream)'),
 ('t','dimensions.body','35.26 x 22.69 x 1.47 ~ 1.59 cm','352,6 x 226,9 x 14,7-15,9 mm (grosor variable; no se compara)'),
 ('n','weight',SP,'1.42 kg (3.13 lbs)','kg',M(1420,'g'),PES,{'conv':'kg-a-g'}),
 ('t','software.os',['Windows 11 Pro','Windows 11 Home - ASUS recommends Windows 11 Pro for business'],'Windows 11 Pro o Home, según la versión'),
])

# ---------------- ROG Zephyrus G14 (2024) GA403 ----------------
SP='Spec, ROG Zephyrus G14 (2024) GA403'
dl('asus-rog-zephyrus-g14-ga403-2024',72,'ASUS ROG Zephyrus G14 (2024) GA403',[('3k-120hz',{'pantalla':'ROG Nebula OLED 3K 120 Hz'})],
 af('asus/g14b','ASUS ROG — ROG Zephyrus G14 (2024) GA403, Spec','https://rog.asus.com/laptops/rog-zephyrus/rog-zephyrus-g14-2024/spec/'),[
 ('n','display.diagonal',SP,'14-inch','in',M(14,'in'),OFF),
 ('t','display.technology',['ROG Nebula Display','Anti-glare and low-reflection(AGLR) display'],'OLED (ROG Nebula), antirreflejo'),
 ('n','display.resolution',SP,'3K (2880 x 1800) OLED 16:10 aspect ratio','px',RES(2880,1800),OFF),
 ('n','display.refresh_rate',SP,'Refresh Rate: 120Hz','Hz',M(120,'Hz'),REF),
 ('np','display.touch',TOUCHA),
 ('np','display.brightness_peak',BRA),
 ('t','processor.model','AMD Ryzen™ 9 8945HS Processor 4GHz (24MB Cache, up to 5.2 GHz, 8 cores, 16 Threads)','AMD Ryzen 9 8945HS'),
 ('t','gpu.model',['NVIDIA® GeForce RTX™ 4050 Laptop GPU','6GB GDDR6','NVIDIA® GeForce RTX™ 4060 Laptop GPU','NVIDIA® GeForce RTX™ 4070 Laptop GPU','8GB GDDR6'],'NVIDIA GeForce RTX 4050 (6 GB), 4060 (8 GB) o 4070 (8 GB), según la versión'),
 ('t','processor.npu','AMD XDNA™ NPU up to 16TOPS','AMD XDNA, hasta 16 TOPS'),
 ('t','memory.ram','32GB LPDDR5X 6400 on board','32 GB'),
 ('t','memory.type','32GB LPDDR5X 6400 on board','LPDDR5X-6400'),
 ('t','memory.upgradeable','Memory Slot: No expansion possible','No: memoria soldada a la placa'),
 ('t','storage.capacity','1TB PCIe® 4.0 NVMe™ M.2 SSD','SSD de 1 TB'),
 ('n','battery.capacity',SP,'73WHrs, 4S1P, 4-cell Li-ion','Wh',M(73,'Wh'),BATW),
 ('t','battery.charging',['Rectangle Conn, 180W AC Adapter','TYPE-C, 100W AC Adapter'],'Adaptador de 180 W (conector rectangular); también adaptador USB-C de 100 W'),
 ('np','battery.life',LIFEA),
 ('t','connectivity.wifi','Wi-Fi 6E(802.11ax) (Triple band) 2*2 Wireless Card','Wi-Fi 6E'),
 ('t','connectivity.bluetooth','Bluetooth® 5.2','Bluetooth 5.2'),
 ('t','connectivity.ports',['1x Type-C USB 4 with support for DisplayPort™ / power delivery (data speed up to 40Gbps)','1x USB 3.2 Gen 2 Type-C with support for DisplayPort™ (data speed up to 10Gbps)','2x USB 3.2 Gen 2 Type-A (data speed up to 10Gbps)','1x HDMI 2.1 FRL','1x card reader (microSD) (UHS-II)','1x 3.5mm Combo Audio Jack'],'1 USB4 Type-C, 1 USB-C 3.2 Gen 2, 2 USB-A 3.2 Gen 2, HDMI 2.1, lector microSD y audífonos 3,5 mm'),
 ('t','camera.front','1080P FHD IR Camera for Windows Hello','FHD 1080p con IR'),
 ('t','audio.speakers','4-speaker (dual force woofer) system with Smart Amplifier Technology, 2 Tweeters','Cuatro altavoces (dos woofers y dos tweeters)'),
 ('t','dimensions.body','31.1 x 22.0 x 1.59 ~ 1.63 cm','311 x 220 x 15,9-16,3 mm (grosor variable; no se compara)'),
 ('n','weight',SP,'1.50 Kg (3.31 lbs)','kg',M(1500,'g'),PES,{'conv':'kg-a-g'}),
 ('t','software.os','Windows 11 Pro','Windows 11 Pro'),
])

# ---------------- Acer Swift Go 14 SFG14-73-79PW ----------------
SP='Tech Specs, SFG14-73-79PW (NX.KSGEK.00R)'
dl('acer-swift-go-14-sfg14-73',79,'Acer Swift Go 14 (SFG14-73-79PW)',[('oled-2-8k-90hz',{'pantalla':'OLED 2880 x 1800 a 90 Hz','modelo_exacto':'SFG14-73-79PW','numero_de_parte':'NX.KSGEK.00R'})],
 af('acer/79pw','Acer Reino Unido — Swift Go 14 SFG14-73-79PW (NX.KSGEK.00R), Tech Specs','https://www.acer.com/gb-en/laptops/swift/swift-go/pdp/NX.KSGEK.00R'),[
 ('n','display.diagonal',SP,'35.6 cm (14")','in',M(14,'in'),OFF),
 ('t','display.technology','Display Screen Type OLED','OLED'),
 ('n','display.resolution',SP,'Screen Resolution 2880 x 1800','px',RES(2880,1800),OFF),
 ('n','display.refresh_rate',SP,'Standard Refresh Rate 90 Hz','Hz',M(90,'Hz'),REF),
 ('t','display.touch','Touchscreen No','No táctil'),
 ('np','display.brightness_peak',BRA),
 ('t','processor.model',['Processor Type Core™ Ultra 7','Processor Model 155H'],'Intel Core Ultra 7 155H'),
 ('t','gpu.model','Graphics Controller Model Arc™ Graphics','Intel Arc (integrada)'),
 ('t','processor.npu',['NPU Name AI Boost','NPU Performance 11 TOPS'],'Intel AI Boost, 11 TOPS'),
 ('t','memory.ram','Standard Memory 32 GB','32 GB'),
 ('t','memory.type',['System Memory Technology LPDDR5X','System Memory Speed (MT/s) 6.40 GT/s'],'LPDDR5X a 6400 MT/s'),
 ('np','memory.upgradeable',NP+' La página de Acer no dice si la memoria se puede ampliar.'),
 ('t','storage.capacity','Total Solid State Drive Capacity 1 TB','SSD de 1 TB'),
 ('n','battery.capacity',SP,'Battery Energy 65 Wh','Wh',M(65,'Wh'),BATW),
 ('t','battery.charging','Maximum Power Supply Wattage 100 W','Adaptador de hasta 100 W'),
 ('t','battery.life','Maximum Battery Run Time 10 Hours','Hasta 10 h (Acer no dice con qué prueba)'),
 ('t','connectivity.wifi','Wireless LAN Model Killer Wi-Fi 6E AX1675i','Wi-Fi 6E (Killer AX1675i)'),
 ('t','connectivity.bluetooth','Bluetooth Standard Bluetooth 5.3 or above','Bluetooth 5.3 o superior'),
 ('t','connectivity.ports',['Number of USB4 Ports 2','Number of Thunderbolt Ports 2','Number of USB 3.2 Gen 1 Type-A Ports 2','Number of HDMI Outputs 1','Memory Card Supported microSD'],'2 USB4/Thunderbolt, 2 USB-A 3.2 Gen 1, HDMI y lector microSD'),
 ('np','camera.front',NP+' La página de Acer de este modelo no describe la cámara.'),
 ('t','audio.speakers','Number of Speakers 2','Dos altavoces'),
 ('n','dimensions.body',SP,['Width 312.9 mm','Depth 217.9 mm','Height 14.90 mm'],'mm',DIML(312.9,217.9,14.9),OFF),
 ('t','weight','Weight (Approximate) 1.32 kg','1,32 kg aproximados (no se compara)'),
 ('t','software.os','Operating System Windows 11 Home','Windows 11 Home'),
])
