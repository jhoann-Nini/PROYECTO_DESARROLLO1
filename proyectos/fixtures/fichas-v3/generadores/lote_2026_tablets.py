exec(open(sys.argv[1]+'/comun.py').read())
V=lambda v,**k:{'var':v,**k}
D='2026-12-16'
def ipad(slug,pid,modelo,f,num,caps,pw,pc,fijas,ram):
    vs=[(f'{k}-{c}',q,n,c) for k,q,n in caps for c in ('wifi','cellular')]
    e=list(fijas)
    for v,q,n,c in vs:
        tb='TB' in q
        e.append(('n','storage.capacity','Capacidad',q,'TB' if tb else 'GB',M(n,'GB'),STO,V(v,conv='tb-a-gb-decimal') if tb else V(v)))
        e.append(('n','memory.ram','Chip',ram[0],'GB',M(ram[1],'GB'),RAM,V(v)) if ram else ('np','memory.ram',NP,V(v)))
        w=pw if c=='wifi' else pc
        e.append(('n','weight','Tamaño y peso',f'Peso: {w} g','g',M(w,'g'),PES,V(v)))
        if c=='wifi':
            e+=[('na','connectivity.cellular',SINRED,V(v)),('na','connectivity.sim',SINRED,V(v)),('t','battery.life','Hasta 10 horas para navegar por internet a través de Wi-Fi o ver videos','Hasta 10 h por Wi-Fi o video',V(v,loc='Energía y batería'))]
        else:
            e+=[('t','connectivity.cellular','5G (sub-6 GHz) con MIMO 4x4','5G (sub-6 GHz)',V(v,loc='Conexión')),('t','connectivity.sim','no es compatible con tarjetas SIM físicas','eSIM (sin SIM física)',V(v,loc='Tarjeta SIM')),
                ('t','battery.life',['Hasta 10 horas para navegar por internet a través de Wi-Fi o ver videos','Hasta 9 horas para navegar por internet usando una red de datos celulares'],'Hasta 10 h por Wi-Fi o video; hasta 9 h por red celular',V(v,loc='Energía y batería'))]
    dl(slug,pid,modelo,[(v,{'almacenamiento':q,'conectividad':'Wi-Fi' if c=='wifi' else 'Wi-Fi + Cellular'}) for v,q,n,c in vs],
       [('om','alta/'+f,f'Apple Soporte Colombia — {modelo}, especificaciones técnicas',f'https://support.apple.com/es-co/{num}',None,'Colombia')],e)
G4=[('128gb','128 GB',128),('256gb','256 GB',256),('512gb','512 GB',512)]
COM=[('t','connectivity.wifi','Wi-Fi 7 (802.11be) con MIMO 2x2','Wi-Fi 7',{'loc':'Conexión'}),('t','connectivity.bluetooth','Bluetooth 6','Bluetooth 6',{'loc':'Conexión'}),
 ('t','connectivity.usb','USB 3 (hasta 10 Gb/s)','USB-C, USB 3 (hasta 10 Gb/s)',{'loc':'Carga y expansión'}),
 ('n','camera.rear','Cámara','Cámara gran angular de 12 MP, apertura de ƒ/1.8','MP',M(12,'mpx'),OFF),
 ('n','camera.front','Cámara frontal','Cámara Center Stage de 12 MP en horizontal','MP',M(12,'mpx'),OFF),
 ('np','display.refresh_rate',NP),('np','accessory.keyboard',NP),
 ('t','software.os','iPadOS','iPadOS',{'loc':'Sistema operativo'})]
ipad('apple-ipad-air-11-m4','N07','iPad Air 11 pulgadas (M4)','ipadair','126471',G4+[('1tb','1 TB',1000)],464,465,[
 ('n','display.diagonal','Pantalla','la pantalla del iPad Air de 11 pulgadas tiene 10.86 pulgadas','pulgadas',M(10.86,'in'),OFF),
 ('t','display.technology','retroiluminada por LED con tecnología IPS','LCD IPS con retroiluminación LED',{'loc':'Pantalla'}),
 ('n','display.resolution','Pantalla','Resolución de 2360 x 1640','px',RES(2360,1640),OFF),
 ('n','display.brightness_peak','Pantalla','Brillo de 500 nits','nits',M(500,'nits'),OFF),
 ('t','processor.model','Chip M4 de Apple','Apple M4',{'loc':'Chip'}),
 ('t','audio.speakers','Bocinas estéreo en horizontal','Estéreo en horizontal',{'loc':'Bocinas'}),
 ('n','battery.capacity','Energía y batería','Batería de polímero de litio recargable integrada de 28.93 Wh','Wh',M(28.93,'Wh'),BATW),
 ('t','battery.charging','Adaptador de corriente USB-C de 20 W','Adaptador USB-C de 20 W incluido',{'loc':'Contenido de la caja'}),
 ('n','dimensions.body','Tamaño y peso',['Alto: 247.6 mm','Ancho: 178.5 mm','Grosor: 6.1 mm'],'mm',DIM(247.6,178.5,6.1),OFF),
 ('t','accessory.stylus','Compatible con el Apple Pencil Pro, Apple Pencil (USB-C)','Apple Pencil Pro y Apple Pencil (USB-C)',{'loc':'Pantalla'}),
 ('np','protection.body',NP)]+COM,('12 GB de memoria unificada',12))
ipad('apple-ipad-mini-a20-pro','N08','iPad mini (A20 Pro)','ipadmini','149482',G4,255,263,[
 ('n','display.diagonal','Pantalla','la pantalla tiene 8.5 pulgadas','pulgadas',M(8.5,'in'),OFF),
 ('t','display.technology','OLED','OLED',{'loc':'Pantalla'}),
 ('n','display.resolution','Pantalla','Resolución de 2316 x 1512','px',RES(2316,1512),OFF),
 ('n','display.brightness_peak','Pantalla','pico de brillo de 1,200 nits (sólo contenido HDR)','nits',M(1200,'nits'),OFF,{'nombre':'Brillo pico (solo contenido HDR)'}),
 ('t','processor.model',['Chip A20 Pro','CPU de 5 núcleos con 2 supernúcleos y 3 núcleos de eficiencia','CPU de 6 núcleos con 2 supernúcleos y 4 núcleos de eficiencia'],'Apple A20 Pro (CPU de 5 núcleos en 128 y 256 GB; de 6 núcleos en 512 GB)',{'loc':'Chip'}),
 ('t','audio.speakers','Audio estéreo mediante Acoustic Display','Audio estéreo (Acoustic Display)',{'loc':'Bocinas'}),
 ('n','battery.capacity','Energía y batería','Batería de polímero de litio recargable integrada de 18.9 Wh','Wh',M(18.9,'Wh'),BATW),
 ('t','battery.charging',['Adaptador de corriente USB-C de 20 W','hasta un 50% de carga en aproximadamente 30 minutos con adaptadores de corriente USB-C de 35 W o más'],'Adaptador USB-C de 20 W incluido; hasta 50 % en unos 30 min con uno de 35 W o más',{'loc':'Energía y batería'}),
 ('n','dimensions.body','Tamaño y peso',['Grosor: 195.3 mm','Ancho: 132.6 mm','Profundidad: 5.4 mm'],'mm',DIM(195.3,132.6,5.4),OFF,{'nombre':'Apple rotula los 195,3 mm como «Grosor» y los 5,4 mm como «Profundidad»; se registran como alto y grosor'}),
 ('t','accessory.stylus',['Compatible con el Apple Pencil Pro','Compatible con el Apple Pencil (USB-C)'],'Apple Pencil Pro y Apple Pencil (USB-C)',{'loc':'Pantalla'}),
 ('t','protection.body','Clasificación IP67 (hasta 30 minutos a una profundidad máxima de 1 metro)','IP67 (hasta 1 m durante 30 min)',{'loc':'Resistencia'})]+COM,None)

D='2026-12-17'
SA='https://www.samsung.com/'
dl('samsung-galaxy-tab-s12-plus','N09','Galaxy Tab S12+',[('12gb-256gb-wifi',{'ram':'12 GB','almacenamiento':'256 GB','conectividad':'Wi-Fi'})],
 [('om','alta/tabs12_uk','Samsung Reino Unido — Galaxy Tab S12+ Wi-Fi 256 GB',SA+'uk/tablets/galaxy-tab-s/galaxy-tab-s12-plus-grey-256gb-sm-x840nzareub/',None,'Reino Unido')],[
 ('n','display.diagonal','Display','320.4mm (12.6" full rectangle)','in',M(12.6,'in'),OFF),
 ('t','display.technology','Technology (Main Display) Dynamic AMOLED 2X','Dynamic AMOLED 2X',{'loc':'Display'}),
 ('n','display.resolution','Display','2800 x 1752 (WQXGA+)','px',RES(2800,1752),OFF),
 ('np','display.refresh_rate',NP),
 ('n','display.brightness_peak','Notas al pie','maximum brightness of 1600 nits','nits',M(1600,'nits'),OFF),
 ('t','processor.model','powered by the same MediaTek Dimensity 9500 processor','MediaTek Dimensity 9500',{'loc':'Preguntas frecuentes'}),
 ('n','memory.ram','Storage/Memory','Memory_(GB) 12','GB',M(12,'GB'),RAM),
 ('n','storage.capacity','Storage/Memory','Storage (GB) 256','GB',M(256,'GB'),STO),
 ('n','camera.rear','Camera','Rear Camera - Resolution 13.0 MP','MP',M(13,'mpx'),OFF),
 ('n','camera.front','Camera','Front Camera - Resolution 12.0 MP','MP',M(12,'mpx'),OFF),
 ('t','audio.speakers','The powerful 4-speaker system','Cuatro altavoces',{'loc':'Sonido'}),
 ('n','battery.capacity','Battery','Battery Capacity (mAh, Typical) 10600','mAh',M(10600,'mAh'),BAT),
 ('t','battery.charging','Power Required for Charging (Min / Max, W) 20 | 45','Hasta 45 W (USB PD)',{'loc':'Power'}),
 ('t','battery.life','Video Playback Time (Hours, Wireless) Up to 21','Hasta 21 h de video',{'loc':'Battery'}),
 ('t','connectivity.wifi','802.11a/b/g/n/ac/ax 2.4GHz+5GHz+6GHz','Wi-Fi 6E (802.11ax)',{'loc':'Connectivity'}),
 ('t','connectivity.bluetooth','Bluetooth Version Bluetooth v6.0','Bluetooth 6.0',{'loc':'Connectivity'}),
 ('na','connectivity.cellular',SINRED),('na','connectivity.sim',SINRED),
 ('t','connectivity.usb',['USB Version USB 3.2 Gen 1','Earjack USB Type-C'],'USB-C, USB 3.2 Gen 1',{'loc':'Connectivity'}),
 ('n','dimensions.body','Physical specification','187.8 x 289.5 x 5.3','mm',DIM(187.8,289.5,5.3),OFF),
 ('n','weight','Physical specification','Weight (g) 553','g',M(553,'g'),PES),
 ('t','protection.body','IP68-rated protection','IP68',{'loc':'Características'}),
 ('t','accessory.keyboard',['Book Cover Keyboard Slim','Pro Keyboard'],'Book Cover Keyboard Slim y Pro Keyboard',{'loc':'Accesorios'}),
 ('t','accessory.stylus','S Pen in the box','S Pen incluido',{'loc':'Características'}),
 ('t','software.os','Optimised especially for Galaxy Tab S12+, One UI 9','Android con One UI 9',{'loc':'One UI'}),
])
dl('samsung-galaxy-tab-s10-fe','N10','Galaxy Tab S10 FE',[('8gb-128gb-wifi',{'ram':'8 GB','almacenamiento':'128 GB','conectividad':'Wi-Fi'})],
 [('om','alta/s10fe','Samsung Latinoamérica — Galaxy Tab S10 FE Wi-Fi 128 GB',SA+'latin_en/tablets/galaxy-tab-s/galaxy-tab-s10-fe-gray-128gb-sm-x520nzadgto/',None,None)],[
 ('n','display.diagonal','Display','277.0mm (10.9" full rectangle)','in',M(10.9,'in'),OFF),
 ('t','display.technology','Technology (Main Display) TFT','LCD TFT',{'loc':'Display'}),
 ('n','display.resolution','Display','2304 x 1440 (WUXGA+)','px',RES(2304,1440),OFF),
 ('n','display.refresh_rate','Características','fluid 90Hz visuals','Hz',M(90,'Hz'),REF),
 ('n','display.brightness_peak','Notas al pie','outdoor brightness of 800 nits in High Brightness Mode','nits',M(800,'nits'),OFF,{'nombre':'En exteriores, modo de alto brillo'}),
 ('t','processor.model','Exynos 1580 processor','Exynos 1580',{'loc':'Características'}),
 ('n','memory.ram','Storage/Memory','Memory_(GB) 8','GB',M(8,'GB'),RAM),
 ('n','storage.capacity','Storage/Memory','Storage (GB) 128','GB',M(128,'GB'),STO),
 ('n','camera.rear','Camera','Main Camera - Resolution 13.0 MP','MP',M(13,'mpx'),OFF),
 ('n','camera.front','Camera','Front Camera - Resolution 12.0 MP','MP',M(12,'mpx'),OFF),
 ('np','audio.speakers',NP),
 ('n','battery.capacity','Battery','Battery Capacity (mAh, Typical) 8000','mAh',M(8000,'mAh'),BAT),
 ('np','battery.charging',NP),
 ('t','battery.life','Video Playback Time (Hours, Wireless) Up to 20','Hasta 20 h de video',{'loc':'Battery'}),
 ('t','connectivity.wifi','802.11a/b/g/n/ac/ax 2.4GHz+5GHz','Wi-Fi 6 (802.11ax)',{'loc':'Connectivity'}),
 ('t','connectivity.bluetooth','Bluetooth Version Bluetooth v5.3','Bluetooth 5.3',{'loc':'Connectivity'}),
 ('na','connectivity.cellular',SINRED),('na','connectivity.sim',SINRED),
 ('t','connectivity.usb',['USB Version USB 2.0','Earjack USB Type-C'],'USB-C, USB 2.0',{'loc':'Connectivity'}),
 ('n','dimensions.body','Physical specification','165.8 x 254.3 x 6.0','mm',DIM(165.8,254.3,6.0),OFF),
 ('n','weight','Physical specification','Weight (g) 497','g',M(497,'g'),PES),
 ('t','protection.body',['rated IP68 under IEC standard 60529','submersion in up to 1.5 meters of freshwater for up to 30 minutes'],'IP68 (hasta 1,5 m durante 30 min)',{'loc':'Notas al pie'}),
 ('t','accessory.keyboard','Book Cover Keyboard and Book Cover Keyboard Slim sold separately','Book Cover Keyboard y Book Cover Keyboard Slim (se venden por separado)',{'loc':'Notas al pie'}),
 ('t','accessory.stylus','the included S Pen','S Pen incluido',{'loc':'Notas al pie'}),
 ('t','software.os','OS Android','Android (versión de fábrica no indicada)',{'loc':'Connectivity'}),
])
dl('samsung-galaxy-tab-a11','N11','Galaxy Tab A11',[('8gb-128gb-wifi',{'ram':'8 GB','almacenamiento':'128 GB','conectividad':'Wi-Fi'})],
 [('om','alta/a11','Samsung España — Galaxy Tab A11 Wi-Fi 128 GB',SA+'es/tablets/galaxy-tab-a/galaxy-tab-a11-gray-128gb-sm-x130nzaeeub/',None,'España')],[
 ('n','display.diagonal','Pantalla','220.5mm (8.7" rectángulo completo)','in',M(8.7,'in'),OFF),
 ('t','display.technology','Tecnología (Pantalla principal) TFT','LCD TFT',{'loc':'Pantalla'}),
 ('n','display.resolution','Pantalla','1340 x 800 (WXGA+)','px',RES(1340,800),OFF),
 ('n','display.refresh_rate','Características','Su alta tasa de refresco de 90 Hz','Hz',M(90,'Hz'),REF),
 ('np','display.brightness_peak',NP),
 ('t','processor.model',['Velocidad CPU 2.2GHz, 2GHz','Tipo CPU Octa-Core'],'Ocho núcleos a 2,2 y 2 GHz (modelo no indicado)',{'loc':'Procesador'}),
 ('n','memory.ram','Almacenamiento/Memoria','Memoria_(GB) 8','GB',M(8,'GB'),RAM),
 ('n','storage.capacity','Almacenamiento/Memoria','Almacenamiento (GB) 128','GB',M(128,'GB'),STO),
 ('n','camera.rear','Cámara','Cámara principal - Resolución 8.0 MP','MP',M(8,'mpx'),OFF),
 ('n','camera.front','Cámara','Cámara frontal - Resolución 5.0 MP','MP',M(5,'mpx'),OFF),
 ('t','audio.speakers','altavoces duales Dolby','Dos altavoces (Dolby)',{'loc':'Características'}),
 ('n','battery.capacity','Batería','Capacidad de batería (mAh, típico) 5100','mAh',M(5100,'mAh'),BAT),
 ('np','battery.charging',NP),('np','battery.life',NP),
 ('t','connectivity.wifi','802.11a/b/g/n/ac 2.4GHz+5GHz','Wi-Fi 5 (802.11ac)',{'loc':'Conectividad'}),
 ('t','connectivity.bluetooth','Versión Bluetooth Bluetooth v5.3','Bluetooth 5.3',{'loc':'Conectividad'}),
 ('na','connectivity.cellular',SINRED),('na','connectivity.sim',SINRED),
 ('t','connectivity.usb','Versión USB USB 2.0','USB 2.0',{'loc':'Conectividad'}),
 ('n','dimensions.body','Especificaciones físicas','211.0 x 124.7 x 8.0','mm',DIM(211.0,124.7,8.0),OFF),
 ('n','weight','Especificaciones físicas','Peso (g) 335','g',M(335,'g'),PES),
 ('np','protection.body',NP),('np','accessory.keyboard',NP),('np','accessory.stylus',NP),
 ('t','software.os','Sistema Operativo Android','Android (versión de fábrica no indicada)',{'loc':'Conectividad'}),
])
