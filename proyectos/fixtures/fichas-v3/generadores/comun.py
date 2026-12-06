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
        elif k=='na':
            x.add(e[1],estado='no_aplica',just=e[2],var=var)
        if o.get('conf'): x.sp[-1]['revision_conflicto']['estado']='conflicto_pendiente'
    return x.save()
