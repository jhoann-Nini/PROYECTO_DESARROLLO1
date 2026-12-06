"""Fase 3: deja un nombre fijo por clave en las fichas V3 ya generadas.

Si una especificación tiene un nombre matizado (por ejemplo "Peso de cada
auricular"), el nombre pasa a ser el estándar de la clave y el matiz se añade
al localizador de sus evidencias como "· Aclaración: <nombre original>". Es la
misma regla que aplica base.py al generar. Idempotente.

Uso: python3 -I unificar_nombres.py <carpeta fichas-v3>
"""
import json, glob, sys, os
ESTANDAR = {
    'celulares': {'dimensions.body': 'Dimensiones'},
    'portatiles': {'display.brightness_peak': 'Brillo máximo'},
    'auriculares': {
        'battery.playback_anc_on': 'Autonomía con cancelación de ruido',
        'battery.playback_anc_off': 'Autonomía sin cancelación de ruido',
        'weight': 'Peso',
        'weight.case': 'Peso del estuche',
    },
}
def aclarar(loc, nota): return f'{loc} · Aclaración: {nota}' if loc else f'Aclaración: {nota}'
raiz = sys.argv[1]; cambios = 0
for cat, mapa in ESTANDAR.items():
    for f in sorted(glob.glob(os.path.join(raiz, cat, '*.json'))):
        d = json.load(open(f, encoding='utf-8')); tocado = False
        evs = {e['id']: e for e in d['evidencias']}
        for s in d['especificaciones']:
            std = mapa.get(s['clave'])
            if std and s['nombre'] != std:
                for eid in s['evidencia_ids']:
                    evs[eid]['localizador'] = aclarar(evs[eid]['localizador'], s['nombre'])
                print(f"{os.path.basename(f)}: {s['clave']}: {s['nombre']!r} -> {std!r}")
                s['nombre'] = std; tocado = True; cambios += 1
        if tocado:
            with open(f, 'w', encoding='utf-8') as o:
                json.dump(d, o, ensure_ascii=False, indent=2); o.write('\n')
print('cambios', cambios)
