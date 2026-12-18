import sys,os
exec(open(sys.argv[1]+'/base.py').read())
CAT='tablets'
NOM={k:NOM[k] for k in ('display.diagonal','display.technology','display.resolution','display.refresh_rate','display.brightness_peak','processor.model','memory.ram','storage.capacity','camera.front','battery.capacity','connectivity.cellular','connectivity.sim','connectivity.wifi','connectivity.bluetooth','connectivity.usb','dimensions.body','weight','protection.body','software.os')}
NOM.update({'camera.rear':'Cámara trasera','battery.charging':'Carga','battery.life':'Autonomía declarada','audio.speakers':'Altavoces','accessory.keyboard':'Teclado compatible','accessory.stylus':'Lápiz compatible'})
GR.update(audio='sonido',accessory='accesorios'); BATW=rule('bateria-wh','Wh')
SINRED='La versión Wi-Fi no incluye red móvil.'
class F(F):
    def save(s):
        used={e['fuente_id'] for e in s.ev}; p=f'{OUT}/{CAT}/{s.slug}.json'
        with open(p,'w') as o:
            json.dump({'version_esquema':3,'categoria':CAT,'variantes':s.v,'especificaciones':s.sp,'fuentes':[x for k,(f,x) in s.f.items() if k in used],'evidencias':s.ev,'benchmarks':[]},o,ensure_ascii=False,indent=2); o.write('\n')
        print(s.slug,len(s.sp),'faltan:',set(NOM)-{x['clave'] for x in s.sp})
exec(open(sys.argv[1]+'/'+sys.argv[3]).read())
P=f'{OUT}/{CAT}/{CAT}.csv'
old=list(csv.reader(open(P)))
ids={str(r[0]) for r in rows}
merged=[r for r in old if r[0] not in ids]+[[str(c) for c in r] for r in rows]
csv.writer(open(P,'w',newline=''),lineterminator='\n').writerows(merged)
print('no literales',bad,'filas nuevas',len(rows),'total',len(merged)-1)
