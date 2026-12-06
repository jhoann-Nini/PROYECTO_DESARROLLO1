import json,re,sys,html
t=open(sys.argv[1],errors='ignore').read()
m=re.search(r'<script[^>]*id="__NUXT_DATA__"[^>]*>(.*?)</script>',t,re.S)
a=json.loads(m.group(1))
def R(v,d=0):
    if d>60: return None
    if isinstance(v,bool) or v is None: return v
    if isinstance(v,int): return R2(a[v],d+1)
    return v
def R2(x,d):
    if isinstance(x,dict): return {k:R(v,d) for k,v in x.items()}
    if isinstance(x,list):
        if x and isinstance(x[0],str) and x[0] in('Reactive','ShallowReactive','Ref','ShallowRef'): return R(x[1],d)
        return [R(i,d) for i in x]
    return x
root=R2(a[0],0)
out=[]
def walk(o):
    if isinstance(o,dict):
        if 'SpecList' in o and 'Name' in o and isinstance(o['SpecList'],dict): out.append(o)
        for v in o.values(): walk(v)
    elif isinstance(o,list):
        for v in o: walk(v)
walk(root)
for o in out:
    print('=== MODEL',o['Name'])
    for k,v in o['SpecList'].items():
        print('##',k)
        vals=v if isinstance(v,list) else [v]
        for x in vals:
            s=json.dumps(x,ensure_ascii=False) if not isinstance(x,str) else x
            s=html.unescape(re.sub(r'<br\s*/?>|</p>|</li>','\n',s)); s=re.sub(r'<[^>]+>','',s)
            print(s)
