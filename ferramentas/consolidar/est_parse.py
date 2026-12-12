"""Parse de texto de lei estadual com linhas quebradas (PDF do SAPL) em artigos e dispositivos.
Uso: python3 est_parse.py <original.txt> <saida.json> [marcador_inicio] [marcador_fim]
Saída: lista de {n, dft:false, heads:[...], u:[[chave, texto], ...]} no mesmo formato do lc01_parse.py."""
import re,json,sys
src,dst=sys.argv[1],sys.argv[2]
ini=sys.argv[3] if len(sys.argv)>3 else None
fim=sys.argv[4] if len(sys.argv)>4 else None
T=open(src).read().replace('\f','\n')
if ini: T=T[T.index(ini):]
if fim and fim in T: T=T[:T.index(fim)]
skip=re.compile(r'ASSEMBLEIA LEGISLATIVA DO ESTADO|Mário Ypiranga|Parque Dez|Fone:|PODER LEGISLATIVO|CNPJ|^\s*\d+\s*$')
ROM=r'(?:XL|L?X{0,3})(?:IX|IV|V?I{0,3})'
HEAD=r'(CAP[ÍI]TULO|T[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O|LIVRO)\b|(Cap[íi]tulo|T[íi]tulo|Se[çc][ãa]o|Subse[çc][ãa]o)\s+([IVXL]+|[ÚU]nic)'
START=re.compile(r'^(Art\.?\s*\d|§\s*\d|Par[áa]grafo [úu]nico|PAR[ÁA]GRAFO [ÚU]NICO|[a-z]\)\s|(?=[IVXL])'+ROM+r'\s*[-–—]|'+HEAD+')')
def is_head(l): return bool(re.match('^(?:'+HEAD+')',l)) or (not re.match(r'^(§|Art|\d|\()',l) and l.upper()==l and re.search('[A-Z]{3}',l) and len(l)<140 and not re.match(r'^(?=[IVXL])'+ROM+r'\s*[-–—]',l))
paras=[]
for raw in T.split('\n'):
  if skip.search(raw): continue
  l=re.sub(r'\s+',' ',raw).strip()
  if not l: continue
  if not paras or START.match(l) or is_head(l) or is_head(paras[-1]): paras.append(l)
  else: paras[-1]+=' '+l
def clean(s):
  s=re.sub(r'\s*www\.ale\.am\.gov\.br','',s)
  s=re.sub(r'\s*\(Obs\. Lei[^)]*\)','',s)
  return re.sub(r'\s+',' ',s).strip()
arts=[];cur=None;heads=[]
for p in paras:
  p=clean(p)
  m=re.match(r'^Art\.?\s*(\d+)\s*[\.º°o]*(?:-([A-Z])(?=[\s.]))?\s*[-–.]?\s*(.*)$',p)
  if m:
    n=m.group(1)+('-'+m.group(2) if m.group(2) else '')
    cur={'n':n,'dft':False,'heads':heads,'u':[['caput',m.group(3)]]}; heads=[]; arts.append(cur); continue
  if is_head(p): heads.append(p); continue
  if cur is None: continue
  u=cur['u']
  m=re.match(r'^§\s*(\d+)\s*[\.º°o]*\s*[-–]?\s*(.*)$',p)
  if m: u.append(['§'+m.group(1),m.group(2)]); continue
  m=re.match(r'^Par[áa]grafo [úu]nico\s*[\.\-–:]*\s*(.*)$',p,re.I)
  if m: u.append(['pu',m.group(1)]); continue
  m=re.match(r'^([a-z])\)\s*(.*)$',p)
  if m:
    par=u[-1][0].split('.')
    base='.'.join(par[:-1]) if re.fullmatch(r'[a-z]',par[-1]) else '.'.join(par)
    u.append([base+'.'+m.group(1),m.group(2)]); continue
  m=re.match(r'^('+ROM+r')\s*[-–—]+\s*(.*)$',p)
  if m and m.group(1):
    last=u[-1][0].split('.')[0]
    pre=last+'.' if last.startswith('§') or last=='pu' else ''
    u.append([pre+m.group(1),m.group(2)]); continue
  u[-1][1]+=' '+p
if heads and arts: arts[-1]['tail']=heads
json.dump(arts,open(dst,'w'),ensure_ascii=False,indent=0)
print(len(arts),[a['n'] for a in arts])
