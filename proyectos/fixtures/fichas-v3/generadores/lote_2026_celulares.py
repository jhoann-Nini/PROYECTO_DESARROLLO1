exec(open(sys.argv[1]+'/comun.py').read())
V=lambda v,**k:{'var':v,**k}
D='2026-12-16'
SA='https://www.samsung.com/'
NFP=NP+' Apple publica horas de uso, no mAh.'
def gb(vs):
    r=[]
    for v,q,n in vs: r.append(('n','storage.capacity','Capacidad',q,'TB' if 'TB' in q else 'GB',M(n,'GB'),STO,V(v,conv='tb-a-gb-decimal') if 'TB' in q else V(v)))
    return r
def iphone(slug,pid,modelo,f,num,vs,dim,dimq,peso,chip,cam,tele,wired,usb,usbv,sim):
    dl(slug,pid,modelo,[(v,{'almacenamiento':q}) for v,q,n in vs],[('om','alta/'+f,f'Apple Soporte Colombia — {modelo}, especificaciones técnicas',f'https://support.apple.com/es-co/{num}',None,'Colombia')],[
     ('n','display.diagonal','Pantalla','Pantalla OLED de 6.3 pulgadas (diagonal)','pulgadas',M(6.3,'in'),OFF),
     ('t','display.technology','Pantalla OLED de 6.3 pulgadas','OLED',{'loc':'Pantalla'}),
     ('n','display.resolution','Pantalla','Resolución de 2622 x 1206 pixeles','px',RES(2622,1206),OFF),
     ('n','display.refresh_rate','Pantalla','Tecnología ProMotion con frecuencias de actualización adaptativas de hasta 120 Hz','Hz',M(120,'Hz'),REF),
     ('n','display.brightness_peak','Pantalla','pico de brillo de 3,000 nits (en exteriores)','nits',M(3000,'nits'),BRI),
     ('t','processor.model',f'Chip {chip}',f'Apple {chip}',{'loc':'Chip'}),
     ('np','memory.ram',NP)]+gb(vs)+[
     ('t','camera.main',cam[0],cam[1],{'loc':'Cámara'}),
     ('t','camera.ultrawide','Fusion ultra gran angular de 48 MP: 13 mm, apertura de ƒ/2.2 con ángulo de visión de 120°','48 MP, f/2.2, 120°',{'loc':'Cámara'}),
     tele,
     ('n','camera.front','Cámara frontal','Cámara Center Stage de 18 MP','MP',M(18,'mpx'),OFF),
     ('np','battery.capacity',NFP),
     ('t','battery.charging_wired',wired[0],wired[1],{'loc':'Energía y batería'}),
     ('t','battery.charging_wireless',['Carga inalámbrica de hasta 25 W con cargadores MagSafe','Carga inalámbrica de hasta 25 W con cargadores Qi2'],'Hasta 25 W con MagSafe o Qi2',{'loc':'Carga inalámbrica y MagSafe'}),
     ('t','connectivity.cellular','5G (sub-6 GHz) con MIMO 4x4','5G (sub-6 GHz) con MIMO 4x4',{'loc':'Conexión celular e inalámbrica'}),
     ('t','connectivity.sim',['Doble eSIM (dos eSIM activas; almacena ocho eSIM o más)',sim],'Doble eSIM; no admite tarjetas SIM físicas',{'loc':'Tarjeta SIM'}),
     ('t','connectivity.wifi','Wi-Fi 7 (802.11be) con MIMO 2x2','Wi-Fi 7 (802.11be) con MIMO 2x2',{'loc':'Conexión celular e inalámbrica'}),
     ('t','connectivity.bluetooth','Bluetooth 6','Bluetooth 6',{'loc':'Conexión celular e inalámbrica'}),
     ('t','connectivity.nfc','NFC con modo de lectura','Sí',{'loc':'Conexión celular e inalámbrica'}),
     ('t','connectivity.usb',usb,usbv,{'loc':'Carga y expansión'}),
     ('n','dimensions.body','Tamaño y peso',dimq,'mm',DIM(*dim),OFF),
     ('n','weight','Tamaño y peso',f'Peso: {peso} g','g',M(peso,'g'),PES),
     ('t','protection.body','Clasificación IP68 (hasta 30 minutos a una profundidad máxima de 6 metros)','IP68 (hasta 6 m durante 30 min)',{'loc':'Resistencia'}),
     ('t','software.os','iOS es el sistema operativo móvil más personal y seguro del mundo','iOS (versión de fábrica no indicada)',{'loc':'Sistema operativo'}),
    ])
iphone('apple-iphone-17','N01','iPhone 17','iphone17','125089',[('256gb','256 GB',256),('512gb','512 GB',512)],(149.6,71.5,7.95),['Ancho: 71.5 mm','Alto: 149.6 mm','Grosor: 7.95 mm'],177,'A19',
 ('Fusion principal de 48 MP: 26 mm, apertura de ƒ/1.6, estabilización óptica de imagen por desplazamiento de sensor','48 MP, f/1.6, estabilización óptica por desplazamiento de sensor'),
 ('na','camera.telephoto','Apple lista dos cámaras traseras (principal y ultra gran angular); el «teleobjetivo 2x» es un recorte de la cámara principal.'),
 ('Hasta 50% de carga en 20 minutos','Hasta 50 % en 20 min con adaptador de 40 W o más (se vende por separado)'),'USB 2 (hasta 480 Mb/s)','USB-C, USB 2 (hasta 480 Mb/s)','no es compatible con tarjetas SIM físicas')
iphone('apple-iphone-18-pro','N02','iPhone 18 Pro','iphone18pro','148590',[('256gb','256 GB',256),('512gb','512 GB',512),('1tb','1 TB',1000),('2tb','2 TB',2000)],(150,71.9,8.75),['Ancho: 71.9 mm','Alto: 150 mm','Grosor: 8.75 mm'],211,'A20 Pro',
 ('Fusion principal de 48 MP con apertura variable (ƒ/1.48, ƒ/1.8, ƒ/2.8, ƒ/4.0): 24mm, estabilización óptica de imagen por desplazamiento de sensor de segunda generación','48 MP, apertura variable (f/1.48 a f/4.0), estabilización óptica por desplazamiento de sensor'),
 ('t','camera.telephoto','Fusion teleobjetivo de 48 MP: 100 mm (4x), apertura de ƒ/2.8','48 MP, 4x, f/2.8',{'loc':'Cámara'}),
 (['Hasta 50% de carga en aproximadamente 15 minutos','con un adaptador de 60 W o más con fuente de voltaje ajustable (disponible por separado)'],'Hasta 50 % en unos 15 min con adaptador de 60 W o más (se vende por separado)'),'USB 3 (hasta 10 Gb/s)','USB-C, USB 3 (hasta 10 Gb/s)','no son compatibles con tarjetas SIM físicas')

# Samsung: las páginas de producto por versión se consultaron el 17 de diciembre.
D='2026-12-17'
def sam(slug,pid,modelo,var,ident,fuentes,diag,res,tec,br,proc,ram,sto,cams,front,bat,wired,wless,wifi,bt,usb,dim,dimq,peso,ip,osq,osv):
    P='Specifications (página de producto)'
    dl(slug,pid,modelo,[(var,ident)],fuentes,[
     ('n','display.diagonal','Size (Main Display)',diag[1],'in',M(diag[0],'in'),OFF),
     ('t','display.technology',tec[0],tec[1],{'loc':'Technology (Main Display)'}),
     ('n','display.resolution','Resolution (Main Display)',res[2],'px',RES(res[0],res[1]),OFF),
     ('n','display.refresh_rate','Max Refresh Rate (Main Display)','Max Refresh Rate (Main Display) 120 Hz','Hz',M(120,'Hz'),REF),
     br,proc,
     ('n','memory.ram','Storage/Memory',f'Memory_(GB) {ram}','GB',M(ram,'GB'),RAM),
     ('n','storage.capacity','Storage/Memory',f'Storage (GB) {sto}','GB',M(sto,'GB'),STO)]+cams+[
     ('n','camera.front','Camera','Front Camera - Resolution 12.0 MP','MP',M(12,'mpx'),OFF),
     ('n','battery.capacity','Battery',f'Battery Capacity (mAh, Typical) {bat}','mAh',M(bat,'mAh'),BAT),
     wired,wless,
     ('t','connectivity.cellular','5G Sub6 FDD, 5G Sub6 TDD','5G (sub-6 GHz)',{'loc':'Network/Bearer'}),
     ('t','connectivity.sim',['SIM size Nano-SIM (4FF), Embedded-SIM','SIM 1 + SIM 2 / SIM 1 + eSIM / Dual eSIM'],'Doble SIM (nano-SIM y eSIM); compatible con doble eSIM',{'loc':'Network/Bearer'}),
     ('t','connectivity.wifi',wifi[0],wifi[1],{'loc':'Connectivity'}),
     ('t','connectivity.bluetooth',f'Bluetooth Version Bluetooth v{bt}',f'Bluetooth {bt}',{'loc':'Connectivity'}),
     ('t','connectivity.nfc','NFC Yes','Sí',{'loc':'Connectivity'}),
     ('t','connectivity.usb',['USB Interface USB Type-C',f'USB Version {usb}'],f'USB-C, {usb}',{'loc':'Connectivity'}),
     ('n','dimensions.body','Physical specification',dimq,'mm',DIM(*dim),OFF),
     ('n','weight','Physical specification',f'Weight (g) {peso}','g',M(peso,'g'),PES),
     ip,('t','software.os',osq,osv[0],osv[1])])
sam('samsung-galaxy-s26-ultra','N03','Galaxy S26 Ultra','12gb-512gb',{'ram':'12 GB','almacenamiento':'512 GB'},
 [('om','alta/s26u','Samsung Latinoamérica (empresas) — Galaxy S26 Ultra 512 GB',SA+'latin_en/business/smartphones/galaxy-s/galaxy-s26-ultra-black-512gb-sm-s948bzkkgto/',None,None),
  ('feat','alta/s26u_feat','Samsung Latinoamérica — Galaxy S26 Ultra, página de características',SA+'latin_en/smartphones/galaxy-s26-ultra/',None,None)],
 (6.9,'174.9mm (6.9" full rectangle)'),(3120,1440,'3120 x 1440 (Quad HD+)'),('Technology (Main Display) Dynamic AMOLED 2X','Dynamic AMOLED 2X'),
 ('n','display.brightness_peak','Preguntas frecuentes','provides a peak brightness of 2600 nits','nits',M(2600,'nits'),OFF,{'src':'feat'}),
 ('t','processor.model','Powered by Snapdragon® 8 Elite Gen 5 for Galaxy','Snapdragon 8 Elite Gen 5 for Galaxy',{'src':'feat','loc':'Performance'}),12,512,
 [('t','camera.main','200 MP F1.4 Wide','200 MP, f/1.4',{'src':'feat','loc':'Rear camera'}),('t','camera.ultrawide','50 MP F1.9 Ultra Wide','50 MP, f/1.9',{'src':'feat','loc':'Rear camera'}),
  ('t','camera.telephoto',['50 MP F2.9 Telephoto 5x Optical Zoom','10 MP F2.4 Telephoto 3x Optical Zoom'],'50 MP, 5x, f/2.9; 10 MP, 3x, f/2.4',{'src':'feat','loc':'Rear camera'})],
 None,5000,('t','battery.charging_wired','the increased power from 45 W to 60 W allows you to charge your device up to 75% in around 30 minutes','Hasta 75 % en unos 30 min (carga de 60 W)',{'src':'feat','loc':'Preguntas frecuentes'}),
 ('t','battery.charging_wireless','Fast wireless charging made easy','Sí, carga inalámbrica rápida (potencia no indicada)',{'src':'feat','loc':'Accesorios'}),
 ('802.11a/b/g/n/ac/ax/be 2.4GHz+5GHz+6GHz','Wi-Fi 7 (802.11be)'),'6.0','USB 3.2 Gen 1',(163.6,78.1,7.9),'163.6 x 78.1 x 7.9',214,
 ('t','protection.body',['The IP68 rating provides enough water and dust resistance','submersion in up to 1.5 meters of freshwater for up to 30 minutes'],'IP68 (hasta 1,5 m durante 30 min)',{'loc':'Preguntas frecuentes'}),
 'One UI 8.5 personalizes your Galaxy',('Android con One UI 8.5',{'src':'feat','loc':'One UI 8.5'}))
sam('samsung-galaxy-s26-fe','N04','Galaxy S26 FE','8gb-256gb',{'ram':'8 GB','almacenamiento':'256 GB'},
 [('om','alta/s26fe_lat','Samsung Latinoamérica (empresas) — Galaxy S26 FE 256 GB',SA+'latin_en/business/smartphones/galaxy-s/galaxy-s26-fe-pistachio-256gb-sm-s741blgkgto/',None,None),
  ('news','alta/s26fe','Samsung Newsroom Global — presentación y especificaciones del Galaxy S26 FE','https://news.samsung.com/global/samsung-galaxy-s26-fe-delivering-the-latest-flagship-experience-focused-on-what-matters-most',None,None)],
 (6.7,'171.1mm (6.7" full rectangle)'),(2340,1080,'1080 x 2340 (FHD+)'),('Technology (Main Display) Dynamic AMOLED 2X','Dynamic AMOLED 2X'),
 ('n','display.brightness_peak','Display','1,900 nits','nits',M(1900,'nits'),OFF,{'src':'news'}),
 ('t','processor.model','CPU Name Samsung Exynos 2500','Exynos 2500',{'loc':'Processor'}),8,256,
 [('t','camera.main','50 MP Wide Camera • OIS F1.8, FOV 84˚','50 MP, f/1.8, OIS',{'src':'news','loc':'Camera'}),('t','camera.ultrawide','12 MP Ultra-Wide Camera • F2.2, FOV 123˚','12 MP, f/2.2, 123°',{'src':'news','loc':'Camera'}),
  ('t','camera.telephoto','8 MP Telephoto Camera • 3x Optical Zoom, Up to 30x Digital Zoom, OIS F2.4','8 MP, 3x, OIS, f/2.4',{'src':'news','loc':'Camera'})],
 None,4900,('t','battery.charging_wired','Up to 69% charge in around 30 mins with 45 W Adapter','Hasta 69 % en unos 30 min con adaptador de 45 W (se vende por separado)',{'src':'news','loc':'Charging'}),
 ('t','battery.charging_wireless','15 W Fast Wireless Charging','15 W',{'src':'news','loc':'Charging'}),
 ('802.11a/b/g/n/ac/ax 2.4GHz+5GHz+6GHz','Wi-Fi 6E (802.11ax)'),'5.4','USB 2.0',(161.6,76.9,7.4),'161.6 x 76.9 x 7.4',193,
 ('t','protection.body',['IP68','submersion in up to 1.5 meters of freshwater for up to 30 minutes'],'IP68 (hasta 1,5 m durante 30 min)',{'src':'news','loc':'Water Resistance'}),
 'Android 17 One UI 9',('Android 17, One UI 9',{'src':'news','loc':'OS'}))
sam('samsung-galaxy-a57-5g','N05','Galaxy A57 5G','8gb-256gb',{'ram':'8 GB','almacenamiento':'256 GB'},
 [('om','alta/a57ae','Samsung Emiratos Árabes Unidos — Galaxy A57 5G 256 GB, 8 GB de RAM',SA+'ae/smartphones/galaxy-a/galaxy-a57-5g-awesome-gray-256gb-sm-a576bzapmea/',None,'Emiratos Árabes Unidos'),
  ('uk','alta/a57uk','Samsung Reino Unido Soporte — diferencias entre el Galaxy A57 5G y el A37 5G',SA+'uk/support/mobile-devices/what-are-the-differences-between-the-galaxy-a57-5g-and-a37-5g/',None,'Reino Unido')],
 (6.7,'Size (Main_Display) 171.1mm (6.7")'),(2340,1080,'1080 x 2340 (FHD+)'),('Technology (Main Display) Super AMOLED Plus','Super AMOLED Plus'),
 ('np','display.brightness_peak',NP),
 ('t','processor.model','Exynos 1680','Exynos 1680',{'src':'uk','loc':'Performance'}),8,256,
 [('t','camera.main',['Wide: 50 MP F1.8'],'50 MP, f/1.8',{'src':'uk','loc':'Rear Camera & Zoom'}),('t','camera.ultrawide','Ultra Wide: 12 MP F2.2','12 MP, f/2.2',{'src':'uk','loc':'Rear Camera & Zoom'}),
  ('na','camera.telephoto','Samsung lista tres cámaras traseras (principal, ultra gran angular y macro de 5 MP), sin teleobjetivo.')],
 None,5000,('t','battery.charging_wired','plug in for Super Fast Charging 2.0 and get up to 60% charge in just 30 minutes','Hasta 60 % en 30 min (Super Fast Charging 2.0; potencia no indicada)',{'loc':'Batería'}),
 ('np','battery.charging_wireless',NP),
 ('802.11a/b/g/n/ac/ax 2.4GHz+5GHz+6GHz','Wi-Fi 6E (802.11ax)'),'6.0','USB 2.0',(161.5,76.8,6.9),'161.5 x 76.8 x 6.9',179,
 ('t','protection.body','IP Rating IP68','IP68',{'src':'uk','loc':'IP Rating'}),
 'One UI 8.5. Your Galaxy. Your way',('Android con One UI 8.5',{'loc':'One UI 8.5'}))

D='2026-12-16'
VN=[('6gb-128gb','6GB+128GB',6,128),('6gb-256gb','6GB+256GB',6,256),('8gb-256gb','8GB+256GB',8,256)]
dl('xiaomi-redmi-note-17-5g','N06','REDMI Note 17 5G',[(v,{'ram':f'{r} GB','almacenamiento':f'{s} GB'}) for v,q,r,s in VN],
 [('om','alta/note17','Xiaomi Colombia — REDMI Note 17 5G, especificaciones','https://www.mi.com/co/product/redmi-note-17-5g/specs/',None,'Colombia')],[
 ('n','display.diagonal','Pantalla','Pantalla AMOLED FHD+ de 6.99"','pulgadas',M(6.99,'in'),OFF),
 ('t','display.technology','Pantalla AMOLED FHD+','AMOLED',{'loc':'Pantalla'}),
 ('n','display.resolution','Pantalla','Resolución: 2396 × 1080','px',RES(2396,1080),OFF),
 ('n','display.refresh_rate','Pantalla','Frecuencia de actualización: hasta 120Hz','Hz',M(120,'Hz'),REF),
 ('n','display.brightness_peak','Pantalla','brillo máximo de 1800nits','nits',M(1800,'nits'),OFF),
 ('t','processor.model','Snapdragon® 4 Gen 4','Snapdragon 4 Gen 4',{'loc':'Procesador'})]
 +[e for v,q,r,s in VN for e in (('n','memory.ram','RAM y almacenamiento',q,'GB',M(r,'GB'),RAM,V(v)),('n','storage.capacity','RAM y almacenamiento',q,'GB',M(s,'GB'),STO,V(v)))]+[
 ('t','camera.main','Cámara principal de 50MPLente 5Pf/1.8','50 MP, f/1.8',{'loc':'Cámara trasera'}),
 ('np','camera.ultrawide',NP+' Xiaomi solo describe la cámara principal.'),
 ('np','camera.telephoto',NP+' Xiaomi solo describe la cámara principal.'),
 ('n','camera.front','Cámara frontal','Cámara frontal de 16MP','MP',M(16,'mpx'),OFF),
 ('n','battery.capacity','Batería y carga','Batería de 7700mAh (típ)','mAh',M(7700,'mAh'),BAT),
 ('t','battery.charging_wired',['Carga turbo de 45W','Cargador de 45W incluido en la caja'],'45 W; cargador de 45 W incluido, según el vendedor',{'loc':'Batería y carga'}),
 ('np','battery.charging_wireless',NP),
 ('t','connectivity.cellular','Compatible con 5G / 4G / 3G / 2G','5G',{'loc':'Red y conectividad'}),
 ('t','connectivity.sim','SIM 1 + híbrida (SIM o microSD), dual standby','Doble SIM; la segunda ranura es híbrida (SIM o microSD)',{'loc':'Red y conectividad'}),
 ('np','connectivity.wifi',NP),('np','connectivity.bluetooth',NP),
 ('t','connectivity.nfc',['NFC','Sí*La disponibilidad de NFC puede variar según el mercado'],'Sí, según el mercado',{'loc':'NFC'}),
 ('t','connectivity.usb','Cable USB tipo C','USB-C (versión no indicada)',{'loc':'Contenido del paquete'}),
 ('n','dimensions.body','Dimensiones',['Altura: 169.70mm','Ancho: 79.14mm','Grosor: 8.45mm'],'mm',DIM(169.7,79.14,8.45),OFF),
 ('n','weight','Dimensiones','Peso: 225g','g',M(225,'g'),PES),
 ('t','protection.body','IP65','IP65',{'loc':'Resistente a salpicaduras, agua y polvo'}),
 ('t','software.os','Xiaomi HyperOS 3','Xiaomi HyperOS 3',{'loc':'Sistema operativo'}),
])
