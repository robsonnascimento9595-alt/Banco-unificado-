/* Gera MATRIZ-COBERTURA.md: node ferramentas/matriz-cobertura.cjs <arquivo com "bloco|questões reais" lido da tela do app>.
   Reais: questões FCC que o app vincula e libera por tópico. Inéditas: contadas nos arquivos do repositório. */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),ler=p=>fs.readFileSync(path.join(root,p),'utf8');
global.window={};const html=ler('index.html'),corte=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const TR=new Function(corte('const BU_TRILHA=[','/* Prioridade DPE-AM:')+';return BU_TRILHA')();
const AULAS=new Function(corte('const BU_CICLO_AULAS=','\nconst BU_CICLO_AULA_NOME')+';return BU_CICLO_AULAS')();
const reais=Object.fromEntries(fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(l=>l.split('|')));
const ia={},lote={};for(const f of fs.readdirSync(path.join(root,'dados/simulados')))if(!/^dpe/.test(f))eval(ler('dados/simulados/'+f));
for(const k in window)for(const q of window[k].questoes)lote[q.bloco]=(lote[q.bloco]||0)+1;
eval(ler('dados/cf-autoral.js'));const c=window.BU_CF_AUTORAL_DATA;for(const q of c.questions){const b=c.blocks[q.b].id;ia[b]=(ia[b]||0)+1}
const cat=JSON.parse(ler('dados/aulas-escritas/catalogo.json')).aulas,seca=JSON.parse(ler('dados/lei-seca.json')).normas,P={'Muito alta':'P1','Alta':'P2','Média':'P3'};
let md='# Matriz de cobertura do edital — DPE-AM 2027\n\nGerada por `ferramentas/matriz-cobertura.cjs`. A prioridade é a que o app já usava (`BU_TRILHA`), apoiada nas provas DPE-AM anteriores e no edital; é orientação de estudo, não previsão garantida. Direito Administrativo, Constitucional e Administração não têm divisão oficial de questões.\n\n**Reais FCC**: liberadas pelo app no tópico. **Treinos**: inéditas em bateria comentada. **Avulsas**: inéditas antigas, só com comentário curto. Os 8 simulados (480 questões) ficam de fora. O desempenho individual fica só no aparelho e não é lido aqui.\n\nSituação: 🟢 20 ou mais questões e material · 🟡 de 10 a 19 · 🔴 menos de 10.\n';
const falta=[];
for(const g of TR){md+='\n## '+g.nome+'\n\n| Tópico | Prior. | Reais FCC | Treinos | Avulsas | Teoria escrita | Aula na trilha | Lei seca | Situação |\n|---|---|---:|---:|---:|---|---|---|---|\n';
 for(const b of g.blocos){const r=+reais[b[0]]||0,l=lote[b[0]]||0,a=ia[b[0]]||0,t=r+l+a,te=cat.some(x=>x.bloco===b[0]||AULAS[b[0]]?.includes(x.id)),s=t>=20?'🟢':t>=10?'🟡':'🔴';if(s==='🔴')falta.push(b[1]+' ('+t+')');
  md+='| '+[b[1],P[b[2]],r,l,a,te?'sim':'—',AULAS[b[0]]?.length?'sim':'—',b[3]&&seca.some(n=>n.id===b[3])?'sim':'—',s+' '+t].join(' | ')+' |\n';}}
md+='\n## Reforçar primeiro\n\n'+falta.map(x=>'- '+x).join('\n')+'\n';fs.writeFileSync(path.join(root,'MATRIZ-COBERTURA.md'),md);console.log(falta.join('; '));
