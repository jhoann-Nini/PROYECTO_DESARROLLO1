"""Saca de una página de producto de logitechg.com (datos embebidos de Nuxt)
las características (title/description) y la tabla Technical Specifications
como texto plano: una línea "Facet Valor" por especificación."""
import re, sys
h = open(sys.argv[1], encoding='utf-8', errors='replace').read()
def un(s):
    return s.encode().decode('unicode_escape').encode('latin-1', 'replace').decode('utf-8', 'replace') if '\\u' in s else s
out = []
for t, d in re.findall(r'\{title:"([^"]*)",description:"([^"]*)"', h):
    out.append(un(t)); out.append(un(d))
i = h.find('techSpecs:{')
out.append('Technical Specifications')
for f, v in re.findall(r'facet:"([^"]*)",value:"([^"]*)"', h[i:]):
    out.append((un(f) + ' ' + un(v)).strip())
seen = set()
for l in out:
    if l and l not in seen:
        seen.add(l); print(l)
