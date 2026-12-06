D='2026-12-04'
DL='https://dl.dell.com/content/'
TYPD=NP+' Dell solo publica brillo típico, no brillo máximo.'
NPU=NP+' El manual de Dell no menciona la NPU.'
LIFE=NP+' Dell solo dice que la autonomía varía según las condiciones de uso.'
J=lambda q:' / '.join(q) if isinstance(q,list) else q
SP='Specifications'
def fu(k,f,modelo,rev,man,vid=None):
    return (k,'dell/'+f,f"Dell — {modelo}, Owner's Manual ({rev})",DL+man+'?language=en-us',vid,None)
def dl(slug,pid,modelo,vars_,fuentes,entries):
    x=F(slug,pid,modelo,vars_,fuentes)
    for e in entries:
        o=e[-1] if isinstance(e[-1],dict) else {}
        k=e[0]; src=o.get('src','om'); var=o.get('var')
        if k=='t':
            _,c,q,v=e[:4]; x.add(c,src,o.get('loc',SP),J(q),None,X(v),var=var,quote=q,nombre=o.get('nombre'))
        elif k=='n':
            _,c,loc,q,unit,val,cmp=e[:7]; x.add(c,src,loc,J(q),unit,val,cmp,var=var,quote=q,conv=o.get('conv'),nombre=o.get('nombre'))
        elif k=='np':
            x.add(e[1],estado='no_publicado',just=e[2],var=var)
        if o.get('conf'): x.sp[-1]['revision_conflicto']['estado']='conflicto_pendiente'
    return x.save()

# ---------------- XPS 16 9640 ----------------
V=lambda v:{'var':v}
dl('dell-xps-16-9640',29,'Dell XPS 16 9640',[('fhd-plus',{'pantalla':'WLED FHD+'}),('oled-uhd-plus',{'pantalla':'OLED UHD+'})],
 [fu('om','xps16','XPS 16 9640','Rev. A11, junio de 2026','manual84320372-xps-16-9640-owner-s-manual.pdf')],[
 ('n','display.diagonal','Table 18. Display specifications','(16.28 in.)','in',M(16.28,'in'),OFF),
 ('t','display.technology',['(WLED FHD+)','Wide Viewing Angle (WVA)'],'WLED FHD+ (WVA)',V('fhd-plus')),
 ('t','display.technology','(OLED UHD+)','OLED UHD+',V('oled-uhd-plus')),
 ('n','display.resolution','Table 18. Display specifications','1920 x 1200','px',RES(1920,1200),OFF,V('fhd-plus')),
 ('n','display.resolution','Table 18. Display specifications','3840 x 2400','px',RES(3840,2400),OFF,V('oled-uhd-plus')),
 ('n','display.refresh_rate','Table 18. Display specifications','Refresh rate 30 to 120 Hz','Hz',M(120,'Hz'),REF,V('fhd-plus')),
 ('n','display.refresh_rate','Table 18. Display specifications','48 to 90 Hz','Hz',M(90,'Hz'),REF,V('oled-uhd-plus')),
 ('t','display.touch','Touch options No','No táctil',V('fhd-plus')),
 ('t','display.touch','Pen support, Passive pen','Táctil, compatible con lápiz pasivo',V('oled-uhd-plus')),
 ('np','display.brightness_peak',TYPD),
 ('t','processor.model',['Intel Core Ultra 7 155H','Intel Core Ultra 7 165H','Intel Core Ultra 9 185H'],'Intel Core Ultra 7 155H, Ultra 7 165H o Ultra 9 185H, según la versión'),
 ('t','gpu.model',['Intel Arc Graphics','NVIDIA GeForce RTX 4050 6 GB GDDR6','NVIDIA GeForce RTX 4060 8 GB GDDR6','NVIDIA GeForce RTX 4070 8 GB GDDR6'],'Intel Arc (integrada) o NVIDIA GeForce RTX 4050 (6 GB), 4060 (8 GB) o 4070 (8 GB), según la versión'),
 ('np','processor.npu',NPU),
 ('t','memory.ram',['Maximum memory configuration 16 GB 64 GB 64 GB','Minimum memory configuration 16 GB 16 GB 32 GB'],'16, 32 o 64 GB, según la versión (16 GB con gráficos Intel Arc; 32 o 64 GB con RTX 4070)'),
 ('t','memory.type',['Memory type LPDDR5x LPDDR5x LPDDR5x','Memory speed 6400 MT/s 6400 MT/s 7467 MT/s'],'LPDDR5x (6400 MT/s; 7467 MT/s con RTX 4070)'),
 ('t','memory.upgradeable','Memory slots Onboard memory Onboard memory Onboard memory','No: memoria integrada en la placa'),
 ('t','storage.capacity',['PCIe NVMe Gen4 x4 512 GB','PCIe NVMe Gen4 x4 4 TB'],'SSD de 512 GB a 4 TB, según la versión'),
 ('n','battery.capacity','Table 17. Battery specifications','6-cell, 99.5 Wh lithium-ion, ExpressCharge','Wh',M(99.5,'Wh'),BATW),
 ('t','battery.charging','130W AC small form factor adapter, USB Type-C','Adaptador USB-C de 130 W; ExpressCharge'),
 ('np','battery.life',LIFE),
 ('t','connectivity.wifi',['Intel Wi-Fi 7 BE200','Wi-Fi 7 (WiFi 802.11be)'],'Wi-Fi 7 (Intel BE200)'),
 ('t','connectivity.bluetooth','Bluetooth wireless card Bluetooth 5.4','Bluetooth 5.4'),
 ('t','connectivity.ports',['Three Thunderbolt 4 Gen 2 Type-C ports with DisplayPort','Two Thunderbolt 4 Gen 2 Type-C ports with DisplayPort','One USB 3.2 Gen 2 Type-C port with Power Delivery and','One headphone/microphone combo jack (3.5mm)','One microSD card slot v6.0'],'3 Thunderbolt 4 (con RTX 4070: 2 Thunderbolt 4 y 1 USB-C 3.2 Gen 2), lector microSD y audífonos 3,5 mm'),
 ('t','camera.front',['FHD MIPI RGB and IR camera','1920 x 1080 (FHD) at 30 fps'],'FHD 1080p + IR'),
 ('t','audio.speakers',['2 x Woofers','2 x Tweeters'],'Cuatro altavoces (2 woofers y 2 tweeters)'),
 ('n','dimensions.body','Table 2. Dimensions and weight',['Height 18.70 mm','Width 358.18 mm','Depth 240.05 mm'],'mm',DIML(358.18,240.05,18.7),OFF),
 ('t','weight',['Minimum: 2.13 kg','Minimum: 2.18 kg','Maximum: 2.34 kg'],'Desde 2,13 kg (FHD+) o 2,18 kg (OLED) hasta 2,34 kg (no se compara: depende de la configuración)'),
 ('t','software.os',['Windows 11 Home, 64-bit','Windows 11 Pro, 64-bit'],'Windows 11 Home o Pro'),
])

# ---------------- XPS 13 9340 ----------------
dl('dell-xps-13-9340',30,'Dell XPS 13 9340',[('fhd-plus',{'pantalla':'FHD+'}),('qhd-plus',{'pantalla':'QHD+ táctil'}),('oled-2-8k',{'pantalla':'OLED 2.8K táctil'})],
 [fu('om','xps13','XPS 13 9340','Rev. A05, mayo de 2026','manual19710215-xps-13-9340-owner-s-manual.pdf')],[
 ('n','display.diagonal','Table 18. Display specifications','339.60 mm (13.37 in.)','in',M(13.37,'in'),OFF),
 ('t','display.technology',['Full High Definition (FHD+),','Wide Viewing Angle (WVA)'],'FHD+ (WVA)',V('fhd-plus')),
 ('t','display.technology',['Quad High Definition (QHD+),','Wide Viewing Angle (WVA)'],'QHD+ (WVA)',V('qhd-plus')),
 ('t','display.technology','2.8K, OLED','OLED 2.8K',V('oled-2-8k')),
 ('n','display.resolution','Table 18. Display specifications','1920 x 1200','px',RES(1920,1200),OFF,V('fhd-plus')),
 ('n','display.resolution','Table 18. Display specifications','2560 x 1600','px',RES(2560,1600),OFF,V('qhd-plus')),
 ('n','display.resolution','Table 18. Display specifications','2880 x 1800','px',RES(2880,1800),OFF,V('oled-2-8k')),
 ('n','display.refresh_rate','Table 18. Display specifications','Refresh rate 120 Hz (maximum) 120 Hz (maximum) 60 Hz (maximum)','Hz',M(120,'Hz'),REF,V('fhd-plus')),
 ('n','display.refresh_rate','Table 18. Display specifications','Refresh rate 120 Hz (maximum) 120 Hz (maximum) 60 Hz (maximum)','Hz',M(120,'Hz'),REF,V('qhd-plus')),
 ('n','display.refresh_rate','Table 18. Display specifications','Refresh rate 120 Hz (maximum) 120 Hz (maximum) 60 Hz (maximum)','Hz',M(60,'Hz'),REF,V('oled-2-8k')),
 ('t','display.touch','Touch options Yes No Yes','No táctil',V('fhd-plus')),
 ('t','display.touch','Touch options Yes No Yes','Táctil',V('qhd-plus')),
 ('t','display.touch','Touch options Yes No Yes','Táctil',V('oled-2-8k')),
 ('np','display.brightness_peak',TYPD),
 ('t','processor.model',['Intel Core Ultra 5 125H','Intel Core Ultra 7 155H','Intel Core Ultra 7 165H'],'Intel Core Ultra 5 125H, Ultra 7 155H o Ultra 7 165H, según la versión'),
 ('t','gpu.model','Integrated graphics Intel Arc Graphics','Intel Arc (integrada)'),
 ('np','processor.npu',NPU),
 ('t','memory.ram',['8 GB: LPDDR5, 6400 MT/s','16 GB: LPDDR5x, 7467 MT/s','32 GB: LPDDR5x, 7467 MT/s','64 GB: LPDDR5x, 7467 MT/s'],'8, 16, 32 o 64 GB, según la versión'),
 ('t','memory.type','Memory type LPDDR5/LPDDR5x','LPDDR5 (8 GB, 6400 MT/s) o LPDDR5x (7467 MT/s)'),
 ('t','memory.upgradeable','Memory slots No memory slots','No: memoria integrada en la placa'),
 ('t','storage.capacity',['Gen 4 PCIe NVMe 512 GB','Gen 4 PCIe NVMe 1 TB/2 TB/4 TB'],'SSD de 512 GB, 1 TB, 2 TB o 4 TB, según la versión'),
 ('n','battery.capacity','Table 17. Battery specifications','3-cell, 55 Wh "smart" lithium-ion','Wh',M(55,'Wh'),BATW),
 ('t','battery.charging','60 W AC adapter, USB Type-C','Adaptador USB-C de 60 W'),
 ('np','battery.life',LIFE),
 ('t','connectivity.wifi',['Intel BE200','Wi-Fi 7 (WiFi 802.11be)'],'Wi-Fi 7 (Intel BE200)'),
 ('t','connectivity.bluetooth','Bluetooth 5.4 wireless card','Bluetooth 5.4'),
 ('t','connectivity.ports',['Two Thunderbolt 4 ports with Power Delivery (Type-C)','A USB-C to 3.5 mm AUX audio adapter can be','Media-card reader Not supported'],'2 Thunderbolt 4 (USB-C); sin conector de audífonos (adaptador USB-C aparte) ni lector de tarjetas'),
 ('t','camera.front',['FHD RGB + IR camera','1280 x 720 at 30 fps'],'RGB + IR. El manual la llama «FHD», pero da 1280 x 720 a 30 fps',{'conf':True}),
 ('t','audio.speakers',['Two tweeter speakers','Two woofer speakers'],'Cuatro altavoces (2 tweeters y 2 woofers)'),
 ('n','dimensions.body','Table 3. Dimensions and weight',['Width 295.3 mm','Depth 199.1 mm','15.3 mm (0.60 in.) with FHD+ and QHD+'],'mm',DIML(295.3,199.1,15.3),OFF,V('fhd-plus')),
 ('n','dimensions.body','Table 3. Dimensions and weight',['Width 295.3 mm','Depth 199.1 mm','15.3 mm (0.60 in.) with FHD+ and QHD+'],'mm',DIML(295.3,199.1,15.3),OFF,V('qhd-plus')),
 ('n','dimensions.body','Table 3. Dimensions and weight',['Width 295.3 mm','Depth 199.1 mm','14.8 mm (0.58 in.) with OLED'],'mm',DIML(295.3,199.1,14.8),OFF,V('oled-2-8k')),
 ('t','weight','1.22 kg (2.7 lbs) with FHD+ and QHD+','Desde 1,22 kg (no se compara: es un mínimo)',V('fhd-plus')),
 ('t','weight','1.22 kg (2.7 lbs) with FHD+ and QHD+','Desde 1,22 kg (no se compara: es un mínimo)',V('qhd-plus')),
 ('t','weight','1.19 kg (2.6 lbs) with OLED','Desde 1,19 kg (no se compara: es un mínimo)',V('oled-2-8k')),
 ('t','software.os',['Windows 11 Pro','Windows 11 Home','Ubuntu Linux 22.04 LTS'],'Windows 11 Pro o Home, o Ubuntu 22.04 LTS, según la versión'),
])

# ---------------- Inspiron 16 Plus 7640 ----------------
I={'var':'graficos-integrados','src':'om'}; G={'var':'nvidia-rtx','src':'omg'}
def both(*entries_i_g):
    out=[]
    for e,o in entries_i_g: out.append(e+(o,))
    return out
DT='Table 22. Display specifications'; DG='Table 21. Display specifications'
dl('dell-inspiron-16-plus-7640',31,'Dell Inspiron 16 Plus 7640',[('graficos-integrados',{'graficos':'Intel integrados','modelo_regulatorio':'P132F001/P132F003'}),('nvidia-rtx',{'graficos':'NVIDIA GeForce RTX 4050/4060','modelo_regulatorio':'P132F002'})],
 [fu('om','insp','Inspiron 16 Plus 7640','Rev. A08, marzo de 2026','manual21448455-inspiron-16-plus-7640-owner-s-manual.pdf','graficos-integrados'),
  fu('omg','inspg','Inspiron 16 Plus 7640 con NVIDIA GeForce RTX 4050/4060','Rev. A06, mayo de 2026','manual39996048-inspiron-16-plus-7640-owner-s-manual-nvidia-geforce-rtx-4050-4060-and-intel-graphics.pdf','nvidia-rtx')],
 both(
 (('n','display.diagonal',DT,'406.46 mm (16','in',M(16.0,'in'),OFF),I),
 (('n','display.diagonal',DG,'406.46 mm (16 in.)','in',M(16.0,'in'),OFF),G),
 (('t','display.technology',['16-inch, Full High','16-inch, 2.5K','Wide-viewing'],'WVA: FHD+ o 2.5K con Dolby Vision, según la versión'),I),
 (('t','display.technology',['16-inch, 2.5K with Dolby Vision','Wide-viewing angle (WVA)'],'WVA 2.5K con Dolby Vision'),G),
 (('t','display.resolution',['1920 x 1200','2560 x 1600'],'1920 x 1200 (FHD+) o 2560 x 1600 (2.5K), según la versión'),I),
 (('n','display.resolution',DG,'Display-panel native resolution 2560 x 1600','px',RES(2560,1600),OFF),G),
 (('t','display.refresh_rate','Refresh rate 60 Hz 60 Hz 60 Hz 120 Hz 60 Hz 120 Hz','60 Hz (FHD+) o 120 Hz (2.5K), según la versión (no se compara: depende de la pantalla)'),I),
 (('n','display.refresh_rate',DG,'Refresh rate 120 Hz','Hz',M(120,'Hz'),REF),G),
 (('t','display.touch',['Touch options Not supported Not supported Supported Not supported','Anti-glare Anti-glare Glossy'],'No táctil, salvo una versión FHD+ táctil con acabado brillante'),I),
 (('t','display.touch','Touch options Not supported','No táctil'),G),
 (('np','display.brightness_peak',TYPD),I),(('np','display.brightness_peak',TYPD),G),
 (('t','processor.model',['Intel Core Ultra 5 125H','Intel Core Ultra 7 155H','Intel Core Ultra 9 185H','Core i5-12450H','Core i5-13420H','Core i7-13620H','Intel Core 5 210H','Intel Core 7 240H'],'Intel Core Ultra 5 125H, Ultra 7 155H o Ultra 9 185H; también Core i5-12450H, i5-13420H, i7-13620H, Core 5 210H o Core 7 240H, según la versión'),I),
 (('t','processor.model','14th Generation Intel Ultra 7 155H','Intel Core Ultra 7 155H (el manual lo escribe «Intel Ultra 7 155H»)'),G),
 (('t','gpu.model',['Intel Arc Graphics','Intel UHD Graphics','Intel Graphics'],'Integrada: Intel Arc (Core Ultra), Intel UHD (Core i5/i7) o Intel Graphics (Core 5/7)'),I),
 (('t','gpu.model',['NVIDIA GeForce RTX 4050 6 GB GDDR6','NVIDIA GeForce RTX 4060 8 GB GDDR6','Intel Arc Graphics'],'NVIDIA GeForce RTX 4050 (6 GB) o RTX 4060 (8 GB), además de Intel Arc integrada'),G),
 (('np','processor.npu',NPU),I),(('np','processor.npu',NPU),G),
 (('t','memory.ram',['16 GB: 2 x 8 GB','32 GB: 2 x 16 GB,'],'16 GB; 32 GB solo con Intel Core Ultra'),I),
 (('t','memory.ram',['16 GB, 2 x 8 GB, DDR5','32 GB, 2 x 16 GB, DDR5','64 GB, 2 x 32 GB, DDR5'],'16, 32 o 64 GB, según la versión'),G),
 (('t','memory.type','Dual-channel LPDDR5x','LPDDR5x (4800 a 6400 MT/s, según el procesador)'),I),
 (('t','memory.type',['Memory type DDR5','Memory speed 5600 MT/s'],'DDR5-5600'),G),
 (('t','memory.upgradeable','Onboard memory (no slots)','No: memoria integrada en la placa'),I),
 (('t','memory.upgradeable','Memory slots Two DIMM slots','Sí: dos ranuras DIMM'),G),
 (('t','storage.capacity',['M.2 2230 solid-state drive PCIe NVMe Gen4 x4, up to 64 Gbps Up to 1 TB','M.2 2280 solid-state drive PCIe NVMe Gen4 x4, up to 64 Gbps Up to 2 TB'],'SSD de hasta 2 TB (M.2 2280) o 1 TB (M.2 2230)'),I),
 (('t','storage.capacity',['M.2 2230 solid-state drive PCIe NVMe Gen4 x4, up to 64 Gbps Up to 1 TB','M.2 2280 solid-state drive PCIe NVMe Gen4 x4, up to 64 Gbps Up to 2 TB','One M.2 slot for a M.2 2230 solid-state drive'],'SSD de hasta 2 TB (M.2 2280) o 1 TB (M.2 2230); ranura adicional para un SSD M.2 2230'),G),
 (('t','battery.capacity',['4-cell, 54 Wh "smart"','4-cell, 64 Wh "smart"','6-cell, 90 Wh "smart"'],'54, 64 o 90 Wh, según la versión (no se compara: depende del procesador)'),I),
 (('n','battery.capacity','Table 20. Battery specifications','6-cell, 90 Wh "smart" lithium-ion','Wh',M(90,'Wh'),BATW),G),
 (('t','battery.charging',['65 W AC, 4.50 mm barrel','90 W AC, 4.50 mm barrel','100 W, USB Type-C','(ExpressCharge)'],'Adaptador de 65 W o 90 W (conector redondo de 4,5 mm) o de 100 W USB-C, según la versión; ExpressCharge'),I),
 (('t','battery.charging',['130 W AC, 4.50 mm barrel','130 W USB Type-C','(ExpressCharge)'],'Adaptador de 130 W (conector redondo de 4,5 mm o USB-C, según la versión); ExpressCharge'),G),
 (('np','battery.life',LIFE),I),(('np','battery.life',LIFE),G),
 (('t','connectivity.wifi',['Realtek RTL8852BE','Intel AX211','Intel BE200','Wi-Fi 6 (WiFi 802.11ax)','Wi-Fi 6E (WiFi 802.11ax)','Wi-Fi 7 (WiFi 802.11be)'],'Wi-Fi 6 (Realtek RTL8852BE), Wi-Fi 6E (Intel AX211) o Wi-Fi 7 (Intel BE200), según la versión'),I),
 (('t','connectivity.wifi',['Intel AX211','Intel BE200','Wi-Fi 6E (WiFi 802.11ax)','Wi-Fi 7 (WiFi 802.11be)'],'Wi-Fi 6E (Intel AX211) o Wi-Fi 7 (Intel BE200), según la versión'),G),
 (('t','connectivity.bluetooth',['Bluetooth 5.3 wireless card','Bluetooth 5.4 wireless card'],'Bluetooth 5.3 o 5.4, según el módulo Wi-Fi'),I),
 (('t','connectivity.bluetooth',['Bluetooth 5.3','Bluetooth 5.4'],'Bluetooth 5.3 o 5.4, según el módulo Wi-Fi'),G),
 (('t','connectivity.ports',['Two USB 3.2 Gen 1 (5 Gbps) ports','One Thunderbolt 4 port with DisplayPort Alt Mode and','One HDMI 1.4 port','One SD-card slot','One universal audio jack'],'1 Thunderbolt 4, 2 USB 3.2 Gen 1, HDMI 1.4, lector SD y audífonos 3,5 mm'),I),
 (('t','connectivity.ports',['Two USB 3.2 Gen 1 (5 Gbps) ports','One Thunderbolt 4 (40 Gbps) port with DisplayPort Alt','One HDMI 2.1 port','One microSD-card slot','One universal audio jack'],'1 Thunderbolt 4, 2 USB 3.2 Gen 1, HDMI 2.1, lector microSD y audífonos 3,5 mm'),G),
 (('t','camera.front',['FHD camera','1920 x 1080 (FHD) at 30 fps'],'FHD 1080p'),I),
 (('t','camera.front',['FHD camera','1920 x 1080 (FHD) at 30 fps'],'FHD 1080p'),G),
 (('t','audio.speakers',['Number of speakers 2','2Wx2=4W'],'Dos altavoces (2 x 2 W)'),I),
 (('t','audio.speakers',['Number of speakers 4','2Wx4=8W'],'Cuatro altavoces (4 x 2 W)'),G),
 (('t','dimensions.body',['Front height 16.70 mm','Rear height 18.20 mm','Width 356.78 mm','Depth 250.60 mm'],'356,78 x 250,6 x 16,7-18,2 mm (grosor variable; no se compara)'),I),
 (('t','dimensions.body',['Front height 17.40 mm','Rear height 18.30 mm','Width 356.78 mm','Depth 250.60 mm'],'356,78 x 250,6 x 17,4-18,3 mm (grosor variable; no se compara)'),G),
 (('t','weight','2.16 kg (4.76 lb), maximum','Hasta 2,16 kg (no se compara: es un máximo)'),I),
 (('t','weight','5.07 lb (2.30 kg), maximum','Hasta 2,30 kg (no se compara: es un máximo)'),G),
 (('t','software.os',['Windows 11 Pro, 64-bit','Windows 11 Home, 64-bit'],'Windows 11 Pro o Home'),I),
 (('t','software.os',['Windows 11 Pro, 64-bit','Windows 11 Home, 64-bit'],'Windows 11 Pro o Home'),G),
 ))

# ---------------- G16 7630 ----------------
dl('dell-g16-7630',32,'Dell G16 7630',[('qhd-plus-165hz',{'pantalla':'QHD+ 165 Hz'}),('qhd-plus-240hz',{'pantalla':'QHD+ 240 Hz'})],
 [fu('om','g16','Dell G16 7630','Rev. A09, agosto de 2026','manual14440052-dell-g16-7630-owner-s-manual.pdf')],[
 ('n','display.diagonal','Table 20. Display specifications','406.46 mm (16 in.)','in',M(16.0,'in'),OFF),
 ('t','display.technology',['Quad High Definition Plus (QHD+),','ComfortView Plus','Wide-Viewing Angle (WVA)'],'QHD+ (WVA) con ComfortView Plus'),
 ('n','display.resolution','Table 20. Display specifications','Display-panel native resolution 2560 x 1600 2560 x 1600','px',RES(2560,1600),OFF),
 ('n','display.refresh_rate','Table 20. Display specifications','Refresh rate 165 Hz 240 Hz','Hz',M(165,'Hz'),REF,V('qhd-plus-165hz')),
 ('n','display.refresh_rate','Table 20. Display specifications','Refresh rate 165 Hz 240 Hz','Hz',M(240,'Hz'),REF,V('qhd-plus-240hz')),
 ('t','display.touch','Touch options No No','No táctil'),
 ('np','display.brightness_peak',TYPD),
 ('t','processor.model',['Core i5-13450HX','Core i7-13650HX','Core i7-13700HX','Core i9-13900HX'],'Intel Core i5-13450HX, i7-13650HX, i7-13700HX o i9-13900HX (13.ª generación), según la versión'),
 ('t','gpu.model',['NVIDIA GeForce RTX 3050 6 GB GDDR6','NVIDIA GeForce RTX 4050 6 GB GDDR6','NVIDIA GeForce RTX 4060 8 GB GDDR6','NVIDIA GeForce RTX 4070 8 GB GDDR6','Intel UHD Graphics'],'NVIDIA GeForce RTX 3050 (6 GB), 4050 (6 GB), 4060 (8 GB) o 4070 (8 GB), según la versión; además Intel UHD integrada'),
 ('np','processor.npu',NPU),
 ('t','memory.ram',['8 GB, 1 x 8 GB, DDR5','16 GB, 1 x 16 GB, DDR5','16 GB, 2 x 8 GB, DDR5','32 GB, 2 x 16 GB, DDR5'],'8, 16 o 32 GB, según la versión'),
 ('t','memory.type',['Dual-channel DDR5','Memory speed 4800 MT/s'],'DDR5-4800'),
 ('t','memory.upgradeable','Memory slots Two SODIMM slots','Sí: dos ranuras SO-DIMM'),
 ('t','storage.capacity',['M.2 2230 solid-state drive PCIe NVMe Gen4 x4 Up to 1 TB','M.2 2280 solid-state drive PCIe NVMe Gen4 x4 Up to 2 TB','Two M.2 2230/2280 slots for solid-state drives'],'SSD de hasta 2 TB (M.2 2280) o 1 TB (M.2 2230); admite dos SSD'),
 ('t','battery.capacity',['6-cell, 56 WHr','6-cell, 86 WHr'],'56 o 86 Wh, según la versión (no se compara: depende de la configuración)'),
 ('t','battery.charging',['Type 240 W 330 W','One 7.4 mm x 5.1 mm power-adapter port','ExpressCharge Boost'],'Adaptador de 240 W o 330 W (conector redondo de 7,4 mm); ExpressCharge Boost'),
 ('np','battery.life',LIFE),
 ('t','connectivity.wifi',['Intel AX201','Killer 1650i','Intel AX211','Wi-Fi 6 (WiFi 802.11ax)','Wi-Fi 6E (WiFi 802.11ax)'],'Wi-Fi 6 (Intel AX201 o Killer 1650i) o Wi-Fi 6E (Intel AX211), según la versión'),
 ('t','connectivity.bluetooth',['Bluetooth 5.2','Bluetooth 5.3'],'Bluetooth 5.2 o 5.3, según el módulo Wi-Fi'),
 ('t','connectivity.ports',['One RJ45 port','Three USB 3.2 Gen 1 ports','One Thunderbolt 4 port with DisplayPort, for computers','One USB-C 3.2 Gen 2 port with DisplayPort, for','One HDMI 2.1 port','One universal audio jack'],'Ethernet RJ45, 3 USB 3.2 Gen 1, HDMI 2.1, audífonos 3,5 mm y 1 USB-C (Thunderbolt 4 con RTX 4070; USB-C 3.2 Gen 2 con RTX 3050, 4050 o 4060)'),
 ('t','camera.front',['HD RGB camera','1280 x 720 (HD) at 30 fps'],'HD 720p'),
 ('t','audio.speakers',['Number of speakers Two','Average 2W'],'Dos altavoces (2 W de promedio)'),
 ('t','dimensions.body',['Front height 20.20 mm','Rear height 24.90 mm','Width 356.98 mm','Depth 288.73 mm'],'356,98 x 288,73 x 20,2-24,9 mm (grosor variable; no se compara)'),
 ('t','weight','Weight 2.87 kg (6.32 lb)','2,87 kg (no se compara: Dell aclara que depende de la configuración)'),
 ('t','software.os',['Windows 11 Professional, 64-bit','Windows 11 Home, 64-bit','Ubuntu 20.04 LTS, 64-bit'],'Windows 11 Pro o Home, o Ubuntu 20.04 LTS, según la versión'),
])
