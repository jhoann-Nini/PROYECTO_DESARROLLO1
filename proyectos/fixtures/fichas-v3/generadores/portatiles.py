import sys,os
exec(open(sys.argv[1]+'/base.py').read())
NOM={'display.diagonal':'Diagonal','display.technology':'Tecnología de pantalla','display.resolution':'Resolución','display.refresh_rate':'Tasa de refresco máxima','display.brightness_peak':'Brillo máximo','display.touch':'Pantalla táctil','processor.model':'Procesador','gpu.model':'Gráfica','processor.npu':'Unidad de IA (NPU)','memory.ram':'Memoria RAM','memory.type':'Tipo de memoria','memory.upgradeable':'Memoria ampliable','storage.capacity':'Almacenamiento','battery.capacity':'Capacidad de batería','battery.charging':'Carga','battery.life':'Autonomía declarada','connectivity.wifi':'Wi-Fi','connectivity.bluetooth':'Bluetooth','connectivity.ports':'Puertos','camera.front':'Cámara web','audio.speakers':'Altavoces','dimensions.body':'Dimensiones','weight':'Peso','software.os':'Sistema operativo'}
GR.update(gpu='rendimiento',audio='sonido'); BATW=rule('bateria-wh','Wh')
DIML=lambda a,p,g:{'tipo':'dimensiones','ejes':[{'eje':e,'magnitud':M(v,'mm')} for e,v in (('ancho',a),('profundidad',p),('grosor',g))]}
class F(F):
    def save(s):
        used={e['fuente_id'] for e in s.ev}; p=f'{OUT}/portatiles/{s.slug}.json'
        with open(p,'w') as o:
            json.dump({'version_esquema':3,'categoria':'portatiles','variantes':s.v,'especificaciones':s.sp,'fuentes':[x for k,(f,x) in s.f.items() if k in used],'evidencias':s.ev,'benchmarks':[]},o,ensure_ascii=False,indent=2); o.write('\n')
        print(s.slug,len(s.sp),'faltan:',set(NOM)-{x['clave'] for x in s.sp})
exec(open(sys.argv[1]+'/'+sys.argv[3]).read())
P=OUT+'/portatiles/portatiles.csv'
old=list(csv.reader(open(P)))
ids={str(r[0]) for r in rows}
merged=[r for r in old if r[0] not in ids]+[[str(c) for c in r] for r in rows]
csv.writer(open(P,'w',newline=''),lineterminator='\n').writerows(merged)
print('no literales',bad,'filas nuevas',len(rows),'total',len(merged)-1)
