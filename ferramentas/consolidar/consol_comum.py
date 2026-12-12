"""Funções comuns de consolidação (mesmo modelo de lc01_consol.py), para leis estaduais.
Uso: from consol_comum import C; c=C(arts_json, LEIS); c.S(...); ... ; c.render()"""
import json,re
ROMV={'I':1,'V':5,'X':10,'L':50,'C':100}
def rom(s):
  t=0
  for i,ch in enumerate(s):
    v=ROMV[ch]; t+= -v if i+1<len(s) and ROMV[s[i+1]]>v else v
  return t
def pk(part):
  if part=='caput': return (0,0,'')
  if part=='pu': return (2,0,'')
  m=re.fullmatch(r'§(\d+)([a-z]?)',part)
  if m: return (2,int(m.group(1)),m.group(2))
  if re.fullmatch(r'[a-z]',part): return (1,ord(part),'')
  m=re.fullmatch(r'([IVXLC]+)(?:-([A-Z]))?',part)
  return (1,rom(m.group(1)),m.group(2) or '')
def key(k): return tuple(pk(p) for p in k.split('.'))
def ordn(n):
  m=re.match(r'(\d+)(-[A-Z])?$',n); x=int(m.group(1)); suf=m.group(2) or ''
  return (f'{x}º' if x<10 else f'{x}')+suf
def label(k):
  p=k.split('.')[-1]
  if p=='caput': return None
  if p=='pu': return 'Parágrafo único.'
  m=re.fullmatch(r'§(\d+)[a-z]?',p)
  if m: x=int(m.group(1)); return f'§ {x}º' if x<10 else f'§ {x}.'
  if re.fullmatch(r'[a-z]',p): return p+')'
  return p+' -'
class C:
  def __init__(s,arts,leis):
    s.LEIS=leis; s.L={}; s.order=[]
    for a in arts:
      aid=a['n']
      s.L[aid]={'heads':a['heads'],'u':{k:[t,''] for k,t in a['u']},'status':'vigente'}
      s.order.append(aid)
  def S(s,art,k,t,lei,inc=False,obs=''):
    u=s.L[art]['u']; novo= k not in u
    u[k]=[t,f"({'Incluído' if (novo or inc) else 'Redação dada'} pela {s.LEIS[lei]}{obs})"]
  def R(s,art,k,lei,obs=''):
    s.L[art]['u'][k]=[None,f"(Revogado pela {s.LEIS[lei]}{obs})"]
    for kk in list(s.L[art]['u']):
      if kk.startswith(k+'.'): del s.L[art]['u'][kk]
  def NEW(s,art,after,units,lei,heads=None):
    s.L[art]={'heads':heads or [],'u':{},'status':'vigente'}
    for k,t in units: s.L[art]['u'][k]=[t,'']
    s.L[art]['u']['caput'][1]=f"(Incluído pela {s.LEIS[lei]})"
    s.order.insert(s.order.index(after)+1,art)
  def REPL(s,art,units,lei,obs=''):
    s.L[art]['u']={}
    for k,t in units: s.L[art]['u'][k]=[t,'']
    s.L[art]['u']['caput'][1]=f"(Redação dada pela {s.LEIS[lei]}{obs})"
  def REVART(s,art,lei,obs=''):
    s.L[art]['u']={'caput':[None,f"(Revogado pela {s.LEIS[lei]}{obs})"]}; s.L[art]['status']='vetado/revogado'
  def render(s,anexos=None,tail_heads=None):
    out=[]
    for aid in s.order:
      a=s.L[aid]; lines=[]
      for k in sorted(a['u'],key=key):
        t,nota=a['u'][k]
        if k=='caput':
          o=ordn(aid); head=f"Art. {o}"+('.' if not o.endswith('º') and '-' not in o else '')
          lines.append((head+' '+(t or '')+(' '+nota if nota else '')).strip())
        else:
          lines.append(f"{label(k)} {t if t is not None else ''}{(' ' if t is not None else '')+nota if nota else ''}".strip())
      if out and a['heads']: out[-1]['texto']+=a['heads']
      st=a['status']
      if len(lines)==1 and '(Revogado' in lines[0] and lines[0].endswith(')'): st='vetado/revogado'
      out.append({'id':('art-'+aid).lower(),'rotulo':'Art. '+ordn(aid),'texto':lines,'status':st})
    if tail_heads and out: out[-1]['texto']+=tail_heads
    for o in out: o['texto']=[re.sub(r'\s{2,}',' ',l) for l in o['texto']]
    if anexos: out.append({'id':'anexos','rotulo':'Anexos','texto':anexos,'status':'vigente'})
    return out
