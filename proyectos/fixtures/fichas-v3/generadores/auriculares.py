import sys,os
exec(open(sys.argv[1]+'/base.py').read())
NOM={'audio.type':'Tipo','audio.driver':'Controlador','audio.frequency_response':'Respuesta en frecuencia','audio.anc':'Cancelación de ruido','audio.codecs':'Códecs','audio.spatial':'Audio espacial','audio.microphones':'Micrófonos','battery.playback_anc_on':'Autonomía con cancelación de ruido','battery.playback_anc_off':'Autonomía sin cancelación de ruido','battery.total_with_case':'Autonomía total con estuche','battery.charging':'Carga','battery.wireless_charging':'Carga inalámbrica','connectivity.bluetooth':'Bluetooth','connectivity.multipoint':'Multipunto','connectivity.port':'Conector','protection.rating':'Resistencia al agua y al polvo','weight':'Peso','weight.case':'Peso del estuche'}
GR.update(audio='sonido')
ANC=rule('autonomia-anc-h','h'); SANC=rule('autonomia-sin-anc-h','h')
class F(F):
    def save(s):
        used={e['fuente_id'] for e in s.ev}; p=f'{OUT}/auriculares/{s.slug}.json'
        with open(p,'w') as o:
            json.dump({'version_esquema':3,'categoria':'auriculares','variantes':s.v,'especificaciones':s.sp,'fuentes':[x for k,(f,x) in s.f.items() if k in used],'evidencias':s.ev,'benchmarks':[]},o,ensure_ascii=False,indent=2); o.write('\n')
        print(s.slug,len(s.sp),'faltan:',set(NOM)-{x['clave'] for x in s.sp})
exec(open(sys.argv[1]+'/'+sys.argv[3]).read())
P=OUT+'/auriculares/auriculares.csv'
old=list(csv.reader(open(P))) if os.path.exists(P) else [['id_producto','producto','clave','variante','estado_dato','texto_fuente','valor_normalizado','compara','verificacion','fuente','url','fecha_consulta','nota']]
ids={str(r[0]) for r in rows}
merged=[r for r in old if r[0] not in ids]+[[str(c) for c in r] for r in rows]
csv.writer(open(P,'w',newline=''),lineterminator='\n').writerows(merged)
print('no literales',bad,'filas nuevas',len(rows),'total',len(merged)-1)
