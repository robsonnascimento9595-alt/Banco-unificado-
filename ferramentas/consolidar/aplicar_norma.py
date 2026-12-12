"""Grava a consolidação de uma norma em dados/lei-seca.json sem mexer nas outras.
Uso: python3 aplicar_norma.py <id> <prova.json> <meta.json>   (meta: nota, originais, conferida)"""
import json,sys,re
nid,provaf,metaf=sys.argv[1:4]
P='dados/lei-seca.json'
d=json.load(open(P)); prova=json.load(open(provaf)); meta=json.load(open(metaf))
ids=[x['id'] for x in prova]
assert len(ids)==len(set(ids)),'ids repetidos'
assert all(re.fullmatch(r'[a-z0-9-]+',i) for i in ids)
assert all(isinstance(t,str) for x in prova for t in x['texto'])
n=next(n for n in d['normas'] if n['id']==nid)
n['prova']=prova; n['integral']=True
for k in ('nota','originais','conferida'): n[k]=meta[k]
s=json.dumps(d,ensure_ascii=False,indent=2)
open(P,'w').write(s+'\n')
print(nid,len(prova),'itens')
