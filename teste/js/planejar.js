/* Léo: "Planejar meu dia".
   1. Fechar o dia anterior: o que ficou do plano vira "feito" ou passa para o novo plano.
   2. Check-in: para qual dia, como está a energia, quais são as 3 coisas mais importantes.
   3. Plano: o Léo monta o dia inteiro em volta dos compromissos, rotina, metas e sono,
      com prioridades primeiro, pausas, folga antes de compromissos, refeição e hora de desacelerar,
      e explica cada decisão. Nada vai para a agenda sem a pessoa ver. */
const PL_DUR=[25,45,60,90];
const PL_EN=[{e:'😴',t:'Baixa',s:'Blocos curtos, começa pelo mais fácil',cap:120,max:30,gap:15},{e:'🙂',t:'Normal',s:'Ritmo equilibrado',cap:300,max:90,gap:10},{e:'⚡',t:'Alta',s:'Mais foco, tarefas grandes primeiro',cap:420,max:120,gap:10}];
let plK='',plE=1,plTop=[],plStep=1,plR=null,plMan={};
const plHoje=()=>ymd(new Date()),plNow=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
function plQuando(k){const t=plHoje();return k===t?'hoje':k===addD(t,1)?'amanhã':dName(k).toLowerCase()}
function plPend(){return(meta.tasks||[]).filter(x=>!x.ok)}
function plMin(x){return x.min||45}
/* Blocos do plano que já passaram e cuja tarefa não foi concluída. */
function plSobras(){const t=plHoje(),n=plNow(),T=meta.tasks||[],vis=new Set();
 return ev.filter(e=>e.tk&&e.d<=t&&e.d>=addD(t,-3)&&(e.d<t||mm(e.f||e.h)<=n)).map(e=>T.find(x=>x.id===e.tk&&!x.ok)).filter(x=>x&&!vis.has(x.id)&&vis.add(x.id))}
/* k0: abrir já num dia (o "Fechar o dia" abre em amanhã); energia: a que a pessoa disse ao fechar o dia anterior, senão a do último plano */
function plAbrir(k0,pular){const t=plHoje();plK=typeof k0==='string'&&LEO_DATA.test(k0)&&k0>=t?k0:plNow()>=20*60?addD(t,1):sel>t?sel:t;{const fe=typeof fcEnergia==='function'?fcEnergia(plK):null;plE=fe!=null?fe:meta.plano&&meta.plano.e!=null?Math.min(2,Math.max(0,Math.round(+meta.plano.e)||0)):1}
 const P0=plPend(),score=x=>(x.d?x.d<=addD(plK,1)?0:1:2);plTop=P0.slice().sort((a,b)=>score(a)-score(b)||(a.d||'9').localeCompare(b.d||'9')).slice(0,Math.min(3,P0.length)).map(x=>x.id);
 plMan={};plStep=pular===true||!plSobras().length?1:0;$('#dw').classList.remove('on');plDesenha();$('#sh5').classList.add('on')}
function plFechar(){$('#sh5').classList.remove('on')}
function plIr(s){plStep=s;plDesenha();$('#sh5 .pan-sc').scrollTop=0}
function plChips(L,on,cb,cls){const w=h('div','pl-ch'+(cls?' '+cls:''));L.forEach((x,i)=>{const b=h('button');if(x.e){b.append(h('span','pl-em',x.e),h('b',0,x.t));if(x.s)b.append(h('small',0,x.s))}else b.textContent=x.t;b.setAttribute('aria-pressed',i===on);b.onclick=()=>cb(i);w.append(b)});return w}
function plDesenha(){const b=$('#pl-b'),ok=$('#pl-ok'),vt=$('#pl-tar');b.replaceChildren();vt.hidden=true;ok.hidden=false;ok.disabled=false;
 if(plStep===0)return plFecharDia(b,ok);if(plStep===1)return plCheckin(b,ok,vt);plPlano(b,ok,vt)}
/* Passo 0: fechar o que ficou para trás. */
function plFecharDia(b,ok){const S=plSobras();if(!S.length)return plIr(1);
 $('#pl-t').textContent='Antes, como foi?';$('#pl-s').textContent='Do que você planejou, '+plural(S.length,'tarefa ainda está aberta','tarefas ainda estão abertas')+'. Marque o que fez; o resto o Léo leva para o novo plano.';
 S.forEach((x,i)=>{const r=h('div','pl-r pl-rv');r.style.animationDelay=i*.05+'s';const tx=h('div','pl-x');tx.append(h('b',0,x.t),h('small',0,x.d?tdue(x.d,plHoje()):'Sem prazo'));
  const f=h('button','pl-d','Fiz ✓');f.onclick=()=>{x.ok=true;x.okAt=Date.now();saveMeta();r.classList.add('feito');f.disabled=true;f.textContent='Feito 🎉'};r.append(tx,f);b.append(r)});
 ok.textContent='Continuar';ok.onclick=()=>plIr(1)}
/* Passo 1: check-in. */
function plCheckin(b,ok,vt){const t=plHoje(),P0=plPend();$('#pl-t').textContent='Vamos planejar '+plQuando(plK);
 $('#pl-s').textContent='Três perguntas rápidas e o Léo monta o seu dia em volta dos compromissos, das metas e do seu sono.';
 const D=[t,addD(t,1)];if(plNow()>=22*60)D.shift();
 b.append(h('h5',0,'Qual dia?'),plChips(D.map(k=>({t:cap(plQuando(k))})),D.indexOf(plK),i=>{plK=D[i];{const fe=typeof fcEnergia==='function'?fcEnergia(plK):null;if(fe!=null)plE=fe}plDesenha()},'pl-dia'));
 b.append(h('h5',0,'Como está sua energia?'),plChips(PL_EN,plE,i=>{plE=i;plDesenha()},'pl-en'));
 if(P0.length){b.append(h('h5',0,'O que é mais importante? (até 3)'));const w=h('div','pl-top');
  P0.slice().sort((a,c)=>(a.d||'9').localeCompare(c.d||'9')).forEach(x=>{const i=plTop.indexOf(x.id),bt=h('button','pl-st'+(i>=0?' on':''));
   bt.append(h('span','pl-n',i>=0?String(i+1):'☆'));const tx=h('span','pl-x');tx.append(h('b',0,x.t),h('small',0,tdue(x.d,t)+(x.min?' · '+x.min+' min':'')));bt.append(tx);
   bt.onclick=()=>{if(i>=0)plTop.splice(i,1);else{if(plTop.length>=3)return toast('Escolha no máximo 3. Foco é escolher.');plTop.push(x.id)}plDesenha()};w.append(bt)});b.append(w)}
 else b.append(h('p','pl-f','Você não tem tarefas pendentes. O Léo organiza o dia em volta dos compromissos e das metas; anote tarefas em Tarefas para ele encaixar também.'));
 ok.textContent='Montar meu dia';ok.onclick=()=>{plMan={};plIr(2)};if(plSobras().length){vt.hidden=false;vt.textContent='Voltar';vt.onclick=()=>plIr(0)}}
/* O motor do plano. */
function plMontar(){const k=plK,t=plHoje(),E=PL_EN[plE],nt=night(k),wk=night(addD(k,-1)).w,meta8=(P.meta||8)*60;
 const ins=[],bl=[],fixo=dayItems(k).filter(e=>e.h&&e.id!=='sono').map(e=>{const s=mm(e.h);let f=e.f?mm(e.f):s+60;if(f<=s)f=1440;return{e,s,f}}).sort((a,c)=>a.s-c.s);
 const a=k===t?Math.max(Math.ceil((plNow()+10)/15)*15,wk):wk+30,calm=Math.min(nt.s-60,1440),z=calm;
 /* horários livres, com 15 min de folga antes de cada compromisso e 10 min depois */
 let L=[],c=a;for(const o of fixo){if(o.s-15>c)L.push([c,Math.min(o.s-15,z)]);c=Math.max(c,o.f+10);if(c>=z)break}if(c<z)L.push([c,z]);L=L.filter(([s,f])=>f-s>=20);
 const livre0=L.reduce((n,[s,f])=>n+f-s,0),ocup=fixo.reduce((n,o)=>n+Math.max(0,Math.min(o.f,1440)-Math.max(o.s,k===t?plNow():0)),0);
 /* refeição: se o dia passa pelo almoço ou jantar e não tem refeição marcada */
 const tem=re=>fixo.some(o=>re.test(o.e.t)),ref=[];
 if(!tem(/🍽️|almo[cç]/i)&&a<=12*60&&z>=14*60)ref.push(['🍽️ Almoço',12*60,13*60]);
 if(!tem(/🍽️|jant/i)&&a<=19*60&&z>=20*60+30)ref.push(['🍽️ Jantar',19*60,19*60+45]);
 for(const[n,s,f]of ref){const g=L.find(([x,y])=>x<=s&&y>=f)||L.find(([x,y])=>y-x>=f-s&&x>=s-60&&x<=s+90);if(!g)continue;const ss=Math.max(g[0],s),ff=ss+(f-s);if(ff>g[1])continue;
  bl.push({tipo:'ref',t:n,s:ss,f:ff,on:true});L.splice(L.indexOf(g),1,...[[g[0],ss],[ff+5,g[1]]].filter(([x,y])=>y-x>=20));L.sort((x,y)=>x[0]-y[0])}
 /* ordem: prioridades escolhidas, depois prazos mais perto */
 const ja=new Set(evOn(k).filter(e=>e.tk).map(e=>e.tk)),urg=x=>x.d&&x.d<=addD(k,1),T=plPend().filter(x=>!ja.has(x.id));
 const top=plTop.map(id=>T.find(x=>x.id===id)).filter(Boolean),resto=T.filter(x=>!plTop.includes(x.id)).sort((a,c)=>(urg(a)?0:1)-(urg(c)?0:1)||(a.d||'9').localeCompare(c.d||'9')||(a.at||0)-(c.at||0));
 if(plE===2&&top.length>1)top.sort((a,c)=>plMin(c)-plMin(a));
 const fila=[...top,...resto];
 if(plE===0&&fila.length>1){const i=fila.reduce((m,x,j)=>(plMin(x)<plMin(fila[m])?j:m),0);if(i>0){const[f]=fila.splice(i,1);fila.unshift(f);ins.push(['🔋','Energia baixa: começa por “'+f.t+'”, a mais rápida, para pegar embalo.'])}}
 /* encaixe com teto de foco do dia e pausa de 15 min depois de 90 min seguidos */
 let foco=0,seg=0,ult=-1;const fora=[];
 for(const x of fila){const d=Math.min(plMan[x.id]||plMin(x),E.max);if(foco+d>E.cap){fora.push(x);continue}
  let g=null,ini=0;for(const G of L){let s=G[0];const cola=ult>=0&&s===ult;if(cola&&seg+d>90)s+=15;if(G[1]-s>=d){g=G;ini=s;break}}
  if(!g){fora.push(x);continue}
  const cola=ult>=0&&g[0]===ult;if(ini>g[0])bl.push({tipo:'pausa',t:'☕ Pausa',s:g[0],f:ini});
  seg=cola&&ini===g[0]?seg+d:d;
  bl.push({tipo:'tar',x,t:x.t,s:ini,f:ini+d,on:true,top:plTop.includes(x.id),cort:d<plMin(x)});foco+=d;g[0]=ini+d+E.gap;ult=g[0];if(g[1]-g[0]<20)L.splice(L.indexOf(g),1)}
 /* explicações de cada decisão */
 const top1=top.find(x=>bl.some(b=>b.x===x));if(top1){const b1=bl.find(b=>b.x===top1);ins.unshift(['⭐','Se fizer só uma coisa '+plQuando(k)+', faça “'+top1.t+'”. '+(bl.filter(b=>b.tipo==='tar')[0]===b1?'Ela vem antes das outras, às '+fm(b1.s)+'.':'Ela vai às '+fm(b1.s)+'.')])}
 const nextP=fixo.find(o=>o.s>=a);if(nextP&&bl.some(b=>b.tipo==='tar'))ins.push(['⏱️','Deixei 15 min livres antes de '+clean(nextP.e.t)+' ('+fm(nextP.s)+') para você se preparar sem correria.']);
 if(ocup>=8*60)ins.push(['🔥','Dia cheio: '+dur(ocup)+' de compromissos. O Léo colocou só o essencial para você não se sobrecarregar.']);
 const R0=bl.filter(b=>b.tipo==='ref');if(R0.length)ins.push(['🍽️','Você não tinha refeição marcada, então o Léo reservou '+R0.map(b=>b.t.replace('🍽️ ','').toLowerCase()+' às '+fm(b.s)).join(' e ')+'.']);
 if(bl.some(b=>b.tipo==='pausa'))ins.push(['☕','Depois de 90 min de foco seguido entra uma pausa de 15 min. Levante e beba água.']);
 if(nt.len<meta8-30)ins.push(['😴','Esta noite você dorme '+dur(nt.len)+', abaixo da sua meta de '+dur(meta8)+'. Nada de tarefa depois das '+fm(calm)+'.']);
 else if(calm<1440)ins.push(['🌙','A partir das '+fm(calm)+' é hora de desacelerar: sem tarefas, para dormir bem às '+fm(nt.s%1440)+'.']);
 if(fora.length)ins.push(['📦',plural(fora.length,'tarefa ficou','tarefas ficaram')+' para outro dia: '+fora.slice(0,3).map(x=>'“'+x.t+'”').join(', ')+(fora.length>3?' e mais '+(fora.length-3):'')+(foco+15>E.cap?'. Com energia '+E.t.toLowerCase()+', o limite é '+dur(E.cap)+' de foco.':'. Não coube nos horários livres.')]);
 const MG=fixo.filter(o=>o.e.g);if(MG.length)ins.push(['🎯','Suas metas já estão no dia: '+MG.map(o=>clean(o.e.t)+' às '+fm(o.s)).join(', ')+'.']);
 return{bl:bl.sort((a,c)=>a.s-c.s),fixo:fixo.filter(o=>o.f>a-60),ins,foco,ocup,livre:Math.max(0,livre0-foco-R0.reduce((n,b)=>n+b.f-b.s,0)),sono:nt.len,calm}}
/* Passo 2: o plano. */
function plPlano(b,ok,vt){const R=plMontar();plR=R;const k=plK;
 $('#pl-t').textContent='Seu plano para '+plQuando(k);$('#pl-s').textContent=PL_EN[plE].e+' Energia '+PL_EN[plE].t.toLowerCase()+(plTop.length?' · '+plural(plTop.length,'prioridade','prioridades'):'')+'. Toque nos blocos novos para tirar ou mudar a duração.';
 b.append(tiles([[dur(R.ocup),'compromissos'],[dur(R.foco),'de foco'],[dur(R.livre),'livres'],[dur(R.sono),'de sono']]));
 if(R.ins.length){const w=h('div','pl-ins');R.ins.forEach(([e,s],i)=>{const r=h('div','pl-in');r.style.animationDelay=.1+i*.05+'s';r.append(h('span','pl-em',e),h('p',0,s));w.append(r)});b.append(w)}
 b.append(h('h5',0,'Linha do dia'));const tl=h('div','pl-tl');
 const L=[...R.fixo.map(o=>({tipo:'fixo',t:o.e.t,s:o.s,f:o.f,e:o.e})),...R.bl].sort((a,c)=>a.s-c.s||(a.tipo==='fixo'?-1:1));
 L.forEach((p,i)=>{const r=h('div','pl-r pl-'+p.tipo+(p.top?' top':''));r.style.animationDelay=Math.min(i,14)*.04+'s';
  const hr=h('div','pl-h');hr.append(h('b',0,fm(p.s)),h('small',0,fm(p.f)));const tx=h('div','pl-x');
  if(p.tipo==='fixo'){tx.style.setProperty('--c',cc(p.e));tx.append(h('b',0,p.t),h('small',0,p.e.g?'Sessão da meta':p.e.r?'Rotina':'Compromisso'));r.append(hr,tx)}
  else if(p.tipo==='pausa'){tx.append(h('b',0,p.t),h('small',0,(p.f-p.s)+' min para respirar'));r.append(hr,tx)}
  else{const c=h('button','tk-c');c.setAttribute('aria-pressed',p.on);c.setAttribute('aria-label','Incluir no plano');c.onclick=()=>{p.on=!p.on;c.setAttribute('aria-pressed',p.on);r.classList.toggle('off',!p.on);plBotao()};
   if(p.tipo==='ref')tx.append(h('b',0,p.t),h('small',0,'Sugestão do Léo'));
   else tx.append(h('b',0,(p.top?'⭐ ':'')+p.t),h('small',0,(p.x.d?tdue(p.x.d,plHoje()):'Sem prazo')+(p.cort?' · bloco curto pela energia':'')));
   if(p.x&&p.x.d&&p.x.d<plHoje())r.classList.add('late');r.classList.toggle('off',!p.on);r.append(c,hr,tx);
   if(p.tipo==='tar'){const du=h('button','pl-d',(p.f-p.s)+' min');du.setAttribute('aria-label','Mudar duração');du.onclick=()=>{/* próxima duração que muda o bloco e ainda cabe no dia (senão a tarefa sumiria do plano) */
     const m=p.f-p.s,id=p.x.id,i0=PL_DUR.indexOf(m),old=plMan[id];let n=0;for(let j=1;j<=PL_DUR.length&&!n;j++){const c=PL_DUR[(i0+j)%PL_DUR.length];plMan[id]=c;if(plMontar().bl.some(q=>q.x&&q.x.id===id&&q.f-q.s!==m))n=c}
     if(!n){if(old==null)delete plMan[id];else plMan[id]=old;return toast('Não cabe outra duração nesse horário')}const o=(meta.tasks||[]).find(y=>y.id===id);if(o){o.min=n;saveMeta()}plDesenha()};r.append(du)}}
  tl.append(r)});
 if(R.calm<1440){const r=h('div','pl-r pl-calm');const hr=h('div','pl-h');hr.append(h('b',0,fm(R.calm)));const tx=h('div','pl-x');tx.append(h('b',0,'🌙 Desacelerar'),h('small',0,'Sem telas e sem tarefas. Separe o que precisa para amanhã.'));r.append(hr,tx);tl.append(r)}
 b.append(tl);vt.hidden=false;vt.textContent='Ajustar respostas';vt.onclick=()=>plIr(1);ok.onclick=plSalvar;plBotao()}
function plBotao(){const n=plR?plR.bl.filter(p=>p.on&&p.tipo!=='pausa').length:0,ok=$('#pl-ok');ok.disabled=!n;ok.textContent=n?'Colocar '+plural(n,'bloco','blocos')+' na agenda':'Nada novo para colocar'}
async function plSalvar(){const L=plR.bl.filter(p=>p.on&&p.tipo!=='pausa');if(!L.length)return;plFechar();
 await putMany(L.map(p=>p.tipo==='ref'?{id:uid(),t:p.t,d:plK,h:fm(p.s),f:fm(p.f),src:'plano'}:{id:uid(),t:'🎯 '+p.x.t,d:plK,h:fm(p.s),f:fm(p.f),tk:p.x.id,src:'plano'}));
 meta.plano={d:plK,e:plE,at:Date.now()};saveMeta();
 sel=plK;if(stack.length){stack=[];paint()}setView('dia');toast('Dia planejado. Arraste os blocos para ajustar.',4200)}
$('#pl-no').onclick=plFechar;$('#sh5').onclick=e=>{if(e.target.id==='sh5')plFechar()};
$$('[data-plan]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();plAbrir()}));
COL['🎯']='#ff6fa8';CAT['🎯']='Tarefas';CC['Tarefas']='#ff6fa8';
