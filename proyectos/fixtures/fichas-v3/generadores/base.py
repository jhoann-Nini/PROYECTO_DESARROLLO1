import json,re,csv,sys,os
W=sys.argv[1]+'/web/'; OUT=sys.argv[2]; D='2026-12-02'
norm=lambda s: re.sub(r'\s+',' ',s.replace('‑','-').replace('​',''))
T={}
def page(f):
    if f not in T: T[f]=norm(open(W+f+'.txt',errors='ignore').read())
    return T[f]
NOM={'display.diagonal':'Diagonal','display.technology':'Tecnología de pantalla','display.resolution':'Resolución','display.refresh_rate':'Tasa de refresco máxima','display.brightness_peak':'Brillo pico','processor.model':'Procesador','memory.ram':'Memoria RAM','storage.capacity':'Almacenamiento','camera.main':'Cámara principal','camera.ultrawide':'Cámara ultra gran angular','camera.telephoto':'Teleobjetivo','camera.front':'Cámara frontal','battery.capacity':'Capacidad de batería','battery.charging_wired':'Carga por cable','battery.charging_wireless':'Carga inalámbrica','connectivity.cellular':'Red móvil','connectivity.sim':'SIM','connectivity.wifi':'Wi-Fi','connectivity.bluetooth':'Bluetooth','connectivity.nfc':'NFC','connectivity.usb':'USB','dimensions.body':'Dimensiones','weight':'Peso','protection.body':'Resistencia al agua y al polvo','software.os':'Sistema operativo de fábrica'}
GR={'display':'pantalla','processor':'rendimiento','memory':'memoria','storage':'memoria','camera':'cámaras','battery':'batería','connectivity':'conectividad','dimensions':'diseño','weight':'diseño','protection':'diseño','software':'software'}
M=lambda v,u:{'tipo':'magnitud','valor':v,'unidad':u}
X=lambda t:{'tipo':'texto','valor':t}
RES=lambda a,b:{'tipo':'resolucion','ancho':a,'alto':b,'unidad':'px'}
DIM=lambda a,b,c:{'tipo':'dimensiones','ejes':[{'eje':e,'magnitud':M(v,'mm')} for e,v in zip(('alto','ancho','grosor'),(a,b,c))]}
rule=lambda i,u,d='mayor_es_mejor':{'habilitada':True,'id':i,'modo':'orden_numerico','unidad':u,'direccion':d,'objetivo':None,'tolerancia':None}
RAM=rule('ram-gb','GB');STO=rule('almacenamiento-gb','GB');REF=rule('refresco-max-hz','Hz');BAT=rule('bateria-tipica-mah','mAh');PES=rule('peso-g','g','menor_es_mejor');BRI=rule('brillo-pico-exterior-nits','nits')
OFF={'habilitada':False}
rows=[];bad=0
class F:
    def __init__(s,slug,pid,modelo,variants,fuentes):
        s.slug,s.pid,s.modelo=slug,pid,modelo
        s.v=[{'id':i,'modelo':modelo,'sku':None,'mercado':None,'identificadores':d} for i,d in variants]
        s.f={k:(f,{'id':k,'tipo':'fabricante','nombre':n,'url':u,'localizador':None,'consultada_en':D,'variante_id':vid,'mercado':m}) for k,f,n,u,vid,m in fuentes}
        s.ev=[];s.sp=[]
    def add(s,clave,src=None,loc=None,txt=None,unit=None,val=None,cmp=OFF,var=None,conv=None,quote=None,estado='conocido',just=None,nombre=None):
        global bad
        n=len(s.sp)+1; ids=[]; url=''
        if nombre and nombre!=NOM[clave] and src:
            # Fase 3: el nombre de la fila es fijo por clave; la aclaración va al localizador de la evidencia.
            loc=aclarar(loc,nombre); nombre=None
        if src:
            f,fu=s.f[src]; q=quote or txt
            for part in (q if isinstance(q,list) else [q]):
                if norm(part).lower() not in page(f).lower(): print('NO LITERAL',s.slug,clave,part); bad+=1
            q=' / '.join(q) if isinstance(q,list) else q
            eid=f'ev-{s.slug}-{n:02d}'; ids=[eid]; url=fu['url']
            alc={'tipo':'variante','variante_id':var} if var else {'tipo':'todas_las_variantes','variante_ids':[v['id'] for v in s.v]}
            s.ev.append({'id':eid,'fuente_id':src,'alcance':alc,'localizador':loc,'extracto':q,'postura':'respalda','registrada_en':D,'registrada_por':None})
        k=estado=='conocido'
        s.sp.append({'id':f'spec-{s.slug}-{n:02d}-{clave}','clave':clave,'nombre':nombre or NOM[clave],'grupo':GR[clave.split('.')[0]],'variante_id':var,'estado_dato':estado,'justificacion_estado':just,
         'valor_original':{'texto':txt,'unidad':unit} if k else None,
         'normalizacion':{'estado':'normalizada','valor':val,'regla_conversion_id':conv,'precision':None} if k else {'estado':'no_procesada','valor':None,'regla_conversion_id':None,'precision':None},
         'evidencia_ids':ids,'revision_conflicto':{'estado':'sin_conflicto','resuelto_en':None,'resuelto_por':None,'resolucion':None},
         'verificacion':{'estado':'con_fuente' if ids else 'pendiente','verificado_en':None,'verificado_por':None,'evento_auditoria_id':None,'motivo_revision':None},'comparacion':cmp})
        vt='' if not k else (f"{val['valor']} {val['unidad']}" if val['tipo']=='magnitud' else val['valor'] if val['tipo']=='texto' else f"{val['ancho']}x{val['alto']} px" if val['tipo']=='resolucion' else ' x '.join(str(e['magnitud']['valor']) for e in val['ejes'])+' mm')
        rows.append([s.pid,s.modelo,clave,var or 'todas',estado,txt or '',vt,'sí' if cmp['habilitada'] else 'no',s.sp[-1]['verificacion']['estado'],self_name(s,src),url,D,just or ''])
    def save(s):
        used={e['fuente_id'] for e in s.ev}
        json.dump({'version_esquema':3,'categoria':'celulares','variantes':s.v,'especificaciones':s.sp,'fuentes':[x for k,(f,x) in s.f.items() if k in used],'evidencias':s.ev,'benchmarks':[]},open(f'{OUT}/celulares/{s.slug}.json','w'),ensure_ascii=False,indent=2); open(f'{OUT}/celulares/{s.slug}.json','a').write('\n')
        miss=set(NOM)-{x['clave'] for x in s.sp}; print(s.slug,len(s.sp),'faltan de la plantilla:',miss)
def aclarar(loc,nota): return f'{loc} · Aclaración: {nota}' if loc else f'Aclaración: {nota}'
def self_name(s,src): return s.f[src][1]['nombre'] if src else ''
NP='La fuente oficial consultada no publica este dato.'
