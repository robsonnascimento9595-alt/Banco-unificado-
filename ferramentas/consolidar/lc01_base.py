import re,json,sys
T=open('./dados/fontes/estaduais/lc01/original.txt').read()
lines=[]
skip=re.compile(r'ASSEMBLEIA LEGISLATIVA|Mário Ypiranga|Parque Dez|Fone:|PODER LEGISLATIVO|CNPJ')
for l in T.split('\n'):
  if skip.search(l): continue
  l=l.replace('\f','')
  lines.append(re.sub(r'\s+',' ',l).strip())
# join paragraphs: blank line separates
txt='\n'.join(lines)
txt=txt.split('Texto:',1)[1]
paras=[p.replace('\n',' ').strip() for p in re.split(r'\n\s*\n',txt) if p.strip()]
# further split paras that contain multiple units? keep
json.dump(paras,open('/tmp/lc01/lc01_paras.json','w'),ensure_ascii=False,indent=0)
print(len(paras))
for p in paras: 
  if re.match(r'(T[íi]tulo|Cap[íi]tulo|Se[çc][ãa]o|DAS? |DOS? |ANEXO|Das Disp)',p,re.I) or len(p)<60: print('  H|',p[:110])
