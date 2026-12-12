import re,json
P=json.load(open('/tmp/lc01/lc01_paras.json'))
P=P[:P.index(next(p for p in P if p.startswith('ANEXO')))] if any(p.startswith('ANEXO') for p in P) else P
# join lone roman numerals with next paragraph
Q=[];i=0
while i<len(P):
  p=P[i]
  if re.fullmatch(r'[IVXLC]+',p): i+=1; continue
  m=re.search(r'(?<=[.;:])\s+((?:T[íi]tulo|Cap[íi]tulo|Se[çc][ãa]o|Subse[çc][ãa]o)\b.*|(?:DAS?|DOS?)\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{3,}[^a-zà-ú]*)$',p)
  if m: Q.append(p[:m.start()]); Q.append(m.group(1)); i+=1; continue
  Q.append(p); i+=1
ROM=r'(?:XL|L?X{0,3})(?:IX|IV|V?I{0,3})'
def clean(s):
  s=re.sub(r'\s*\((?:[1-9]|[12]\d|30)\)(?=\s|$|[;.,:])','',s)
  return re.sub(r'\s+',' ',s).strip()
arts=[];cur=None;dft=False;heads=[]
for p in Q:
  p=clean(p)
  if not p: continue
  if re.match(r'^(DAS |Das )?DISPOSI[ÇC][ÕO]ES FINAIS E TRANSIT',p,re.I) or re.match(r'^Das Disposições Finais',p): dft=True; heads.append(p); continue
  m=re.match(r'^Art\.?\s*(\d+)\s*[\.º°o]*(?:-([A-Z])(?=[\s.]))?\s*[-–.]?\s*(.*)$',p)
  if m:
    n=m.group(1)+('-'+m.group(2) if m.group(2) else '')
    cur={'n':n,'dft':dft,'heads':heads,'u':[['caput',m.group(3)]]}; heads=[]; arts.append(cur); continue
  if re.match(r'^(T[íi]tulo|Cap[íi]tulo|Se[çc][ãa]o|Subse[çc][ãa]o)\b',p,re.I) or (p.upper()==p and len(p)<130 and not re.match(r'^(?=[IVXLC])'+ROM+r'\s',p)):
    heads.append(p); continue
  if cur is None: heads.append(p); continue
  u=cur['u']
  m=re.match(r'^(§\s*\d+)\s*[\.º°o]*\s*[-–]?\s*(.*)$',p)
  if m: u.append(['§'+re.sub(r'\D','',m.group(1)),m.group(2)]); continue
  m=re.match(r'^Par[áa]grafo [úu]nico\s*[-–.:]?\s*(.*)$',p,re.I)
  if m: u.append(['pu',m.group(1)]); continue
  m=re.match(r'^([a-z])\)\s*(.*)$',p)
  if m:
    par=u[-1][0].split('.')
    base='.'.join(par[:-1]) if re.fullmatch(r'[a-z]',par[-1]) else '.'.join(par)
    u.append([base+'.'+m.group(1),m.group(2)]); continue
  m=re.match(r'^('+ROM+r')\s*[-–]?\s+(.*)$',p)
  if m and m.group(1):
    last=u[-1][0].split('.')[0]
    pre=last+'.' if last.startswith('§') or last=='pu' else ''
    u.append([pre+m.group(1),m.group(2)]); continue
  u[-1][1]+=' '+p   # continuation
json.dump(arts,open('/tmp/lc01/lc01_arts.json','w'),ensure_ascii=False,indent=0)
body=[a['n'] for a in arts if not a['dft']]; d=[a['n'] for a in arts if a['dft']]
print(len(body),body[:5],body[-5:]); print(len(d),d)
