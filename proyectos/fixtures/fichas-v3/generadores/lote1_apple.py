D='2026-12-04'
def tx(x,cl,q,v,var=None): x.add(cl,'ap','Especificaciones',' / '.join(q) if isinstance(q,list) else q,None,X(v),var=var,quote=q)
def mac(slug,pid,modelo,num,f,vars_,common,per,pesoq,peso,dimq,dim,wh,xdr):
    x=F(slug,pid,modelo,vars_,[('ap',f,f'Apple Soporte Colombia — {modelo}, especificaciones técnicas',f'https://support.apple.com/es-co/{num}',None,'Colombia')]); a=x.add
    for s in x.f.values(): s[1]['consultada_en']=D
    d,dq,res=common['diag']; a('display.diagonal','ap','Pantalla',dq,'pulgadas',M(d,'in'))
    a('display.resolution','ap','Pantalla',f'resolución nativa de {res[0]} x {res[1]}','px',RES(*res))
    if xdr:
        tx(x,'display.technology','Pantalla Liquid Retina XDR','Liquid Retina XDR')
        a('display.refresh_rate','ap','Pantalla','adaptativas de hasta 120 Hz','Hz',M(120,'Hz'),REF)
        a('display.brightness_peak','ap','Pantalla','pico de brillo de 1,600 nits','nits',M(1600,'nits'),nombre='Brillo máximo (solo contenido HDR)')
    else:
        tx(x,'display.technology',['Pantalla Liquid Retina','retroiluminada por LED con tecnología IPS'],'Liquid Retina (LCD IPS con retroiluminación LED)')
        a('display.refresh_rate',estado='no_publicado',just=NP)
        a('display.brightness_peak','ap','Pantalla','Brillo de 500 nits','nits',M(500,'nits'))
    tx(x,'processor.npu','Neural Engine de 16 núcleos','Neural Engine de 16 núcleos'); tx(x,'memory.type','de memoria unificada','Memoria unificada')
    a('battery.capacity','ap','Batería y energía',f'Batería de polímero de litio de {wh} Wh','Wh',M(wh,'Wh'),BATW)
    for cl,q,v in common['txt']: tx(x,cl,q,v)
    tx(x,'connectivity.wifi','Wi-Fi 6E (802.11ax)','Wi-Fi 6E'); tx(x,'connectivity.bluetooth','Bluetooth 5.3','Bluetooth 5.3'); tx(x,'camera.front','Cámara FaceTime HD de 1080p','FaceTime HD de 1080p'); tx(x,'software.os','macOS','macOS')
    a('dimensions.body','ap','Tamaño y peso',' / '.join(dimq),'cm',DIML(*dim),conv='cm-a-mm',quote=dimq)
    for var,cl,q,v in per: tx(x,cl,q,v,var)
    a('weight','ap','Tamaño y peso',pesoq,'kg',M(peso,'g'),PES,conv='kg-a-g')
    for c in ('display.touch','memory.upgradeable'): a(c,estado='no_publicado',just=NP)
    return x.save()
T14=[('battery.life','Hasta 22 horas de reproducción de video en la app Apple TV','Hasta 22 h de video'),('audio.speakers','Sistema de sonido de seis bocinas','Seis altavoces')]
mac('apple-macbook-pro-14-m3',62,'MacBook Pro 14 pulgadas (M3, 2023)','117735','a117735',[('m3',{'chip':'M3'})],
 {'diag':(14.2,'Liquid Retina XDR de 14.2 pulgadas',(3024,1964)),'txt':T14+[('battery.charging',['Adaptador de corriente USB-C de 70 W','Carga rápida con el adaptador de corriente USB-C de 96 W'],'Adaptador de 70 W incluido; carga rápida con 96 W'),('connectivity.ports',['Dos puertos Thunderbolt/USB 4','Puerto HDMI','Ranura para tarjeta SDXC','Puerto MagSafe 3','Entrada de 3.5 mm para audífonos'],'2 Thunderbolt/USB 4, HDMI, SDXC, MagSafe 3 y audífonos 3,5 mm')]},
 [(None,'processor.model',['Chip M3 de Apple','CPU de 8 núcleos'],'Apple M3 (CPU de 8 núcleos)'),(None,'gpu.model','GPU de 10 núcleos','GPU de 10 núcleos'),(None,'memory.ram',['8 GB o 16 GB de memoria unificada','16 GB o 24 GB'],'8 o 16 GB; configurable a 16 o 24 GB'),(None,'storage.capacity',['SSD de 512 GB o 1 TB','1 TB o 2 TB'],'512 GB o 1 TB; configurable a 1 o 2 TB')],
 'Peso: 1.55 kg',1550,['Grosor: 1.55 cm','Ancho: 31.26 cm','Profundidad: 22.12 cm'],(312.6,221.2,15.5),70,True)
P16={'diag':(16.2,'Liquid Retina XDR de 16.2 pulgadas',(3456,2234)),'txt':T14+[('battery.charging',['Adaptador de corriente USB-C de 140 W','Carga rápida con el adaptador de corriente USB-C de 140 W incluido'],'Adaptador de 140 W incluido, con carga rápida'),('connectivity.ports',['Tres puertos Thunderbolt 4 (USB-C)','Puerto HDMI','Ranura para tarjeta SDXC','Puerto MagSafe 3','Entrada de 3.5 mm para audífonos'],'3 Thunderbolt 4, HDMI, SDXC, MagSafe 3 y audífonos 3,5 mm')]}
DQ=['Grosor: 1.68 cm','Ancho: 35.57 cm','Profundidad: 24.81 cm']; DV=(355.7,248.1,16.8)
mac('apple-macbook-pro-16-m3-pro',61,'MacBook Pro 16 pulgadas (M3 Pro, 2023)','117737','a117737',[('m3pro-12c-18g',{'chip':'M3 Pro','cpu':'12 núcleos','gpu':'18 núcleos'})],P16,
 [(None,'processor.model',['Chip M3 Pro de Apple','CPU de 12 núcleos'],'Apple M3 Pro (CPU de 12 núcleos)'),(None,'gpu.model','GPU de 18 núcleos','GPU de 18 núcleos'),(None,'memory.ram',['18 GB de memoria unificada','36 GB (M3 Pro o M3 Max con CPU de 14 núcleos)'],'18 GB; configurable a 36 GB'),(None,'storage.capacity',['SSD de 512 GB','1 TB, 2 TB o 4 TB'],'512 GB; configurable a 1, 2 o 4 TB')],
 'Peso (M3 Pro): 2.14 kg',2140,DQ,DV,100,True)
mac('apple-macbook-pro-16-m3-max',84,'MacBook Pro 16 pulgadas (M3 Max, 2023)','117737','a117737',[('m3max-14c-30g',{'chip':'M3 Max','cpu':'14 núcleos','gpu':'30 núcleos'}),('m3max-16c-40g',{'chip':'M3 Max','cpu':'16 núcleos','gpu':'40 núcleos'})],P16,
 [(None,'storage.capacity',['SSD de 1 TB','2 TB, 4 TB u 8 TB'],'1 TB; configurable a 2, 4 u 8 TB'),
  ('m3max-14c-30g','processor.model',['Chip M3 Max de Apple','CPU de 14 núcleos con 10 núcleos de rendimiento y 4 de eficiencia'],'Apple M3 Max (CPU de 14 núcleos)'),('m3max-14c-30g','gpu.model','GPU de 30 núcleos','GPU de 30 núcleos'),('m3max-14c-30g','memory.ram',['36 GB de memoria unificada','96 GB (M3 Max con CPU de 14 núcleos)'],'36 GB; configurable a 96 GB'),
  ('m3max-16c-40g','processor.model',['Chip M3 Max de Apple','CPU de 16 núcleos con 12 núcleos de rendimiento y 4 de eficiencia'],'Apple M3 Max (CPU de 16 núcleos)'),('m3max-16c-40g','gpu.model','GPU de 40 núcleos','GPU de 40 núcleos'),('m3max-16c-40g','memory.ram','48 GB, 64 GB o 128 GB (M3 Max con CPU de 16 núcleos)','48, 64 o 128 GB')],
 'Peso (M3 Max): 2.16 kg',2160,DQ,DV,100,True)
AIR=[('processor.model',['Chip M3 de Apple','CPU de 8 núcleos'],'Apple M3 (CPU de 8 núcleos)'),('memory.ram',['8 GB de memoria unificada','16 GB de memoria unificada','16 GB o 24 GB'],'8 o 16 GB de base, según la fecha de compra; configurable hasta 24 GB'),('storage.capacity',['SSD de 256 GB','512 GB, 1 TB o 2 TB'],'256 GB; configurable a 512 GB, 1 TB o 2 TB'),('battery.life','Hasta 18 horas de reproducción de video en la app Apple TV','Hasta 18 h de video')]
mac('apple-macbook-air-13-m3',64,'MacBook Air 13 pulgadas (M3, 2024)','118551','a118551',[('m3',{'chip':'M3'})],
 {'diag':(13.6,'Pantalla de 13.6 pulgadas',(2560,1664)),'txt':AIR+[('audio.speakers','Sistema de sonido de cuatro bocinas','Cuatro altavoces'),('battery.charging',['Adaptador de corriente USB-C de 30 W','Adaptador de corriente compacto de 35 W','Carga rápida con el adaptador de corriente USB-C de 70 W'],'Adaptador de 30 W o 35 W incluido, según la versión; carga rápida con 70 W'),('connectivity.ports',['Dos puertos Thunderbolt/USB 4','Puerto de carga MagSafe 3','Entrada de 3.5 mm para audífonos'],'2 Thunderbolt/USB 4, MagSafe 3 y audífonos 3,5 mm')]},
 [(None,'gpu.model','GPU de 8 núcleos, GPU de 10 núcleos','GPU de 8 o 10 núcleos, según la versión')],'Peso: 1.24 kg',1240,['Grosor: 1.13 cm','Ancho: 30.41 cm','Profundidad: 21.5 cm'],(304.1,215.0,11.3),52.6,False)
mac('apple-macbook-air-15-m3',65,'MacBook Air 15 pulgadas (M3, 2024)','118552','a118552',[('m3',{'chip':'M3'})],
 {'diag':(15.3,'Pantalla de 15.3 pulgadas',(2880,1864)),'txt':AIR+[('audio.speakers','Sistema de sonido de seis bocinas','Seis altavoces'),('battery.charging',['Adaptador de corriente compacto de 35 W','Carga rápida con el adaptador de corriente USB-C de 70 W'],'Adaptador de 35 W incluido; carga rápida con 70 W'),('connectivity.ports',['Dos puertos Thunderbolt/USB 4','Puerto MagSafe 3','Entrada de 3.5 mm para audífonos'],'2 Thunderbolt/USB 4, MagSafe 3 y audífonos 3,5 mm')]},
 [(None,'gpu.model','GPU de 10 núcleos','GPU de 10 núcleos')],'Peso: 1.51 kg',1510,['Grosor: 1.15 cm','Ancho: 34.04 cm','Profundidad: 23.76 cm'],(340.4,237.6,11.5),66.5,False)
