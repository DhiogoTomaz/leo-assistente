/* Léo: "Planejar meu dia". Encaixa as tarefas pendentes nos horários livres do dia,
   respeitando compromissos, rotina e sono, e mostra o plano antes de colocar na agenda. */
const PL_DUR=[25,45,60,90];
let plK='',plL=[];
function plDia(){const t=ymd(new Date());return sel>=t?sel:t}
/* Intervalos livres do dia (em minutos), com 10 min de folga perto de cada compromisso. */
function plLivres(k){const now=new Date(),t=ymd(now),nt=night(k),wk=night(addD(k,-1)).w;
 let a=k===t?Math.ceil((now.getHours()*60+now.getMinutes()+10)/15)*15:Math.max(wk+30,P.ini?P.ini*60:0);
 const z=Math.min(nt.s-30,1440);if(a>=z)return[];
 const B=dayItems(k).filter(e=>e.h&&e.id!=='sono').map(e=>{const s=mm(e.h);let f=e.f?mm(e.f):s+60;if(f<=s)f=1440;return[s-10,f+10]}).sort((x,y)=>x[0]-y[0]);
 const L=[];for(const[s,f]of B){if(s>a)L.push([a,Math.min(s,z)]);a=Math.max(a,f);if(a>=z)break}if(a<z)L.push([a,z]);
 return L.filter(([s,f])=>f-s>=20)}
/* Ordem: atrasadas, de hoje, com prazo mais perto, sem prazo. Tarefas já marcadas no dia ficam de fora. */
function plTarefas(k){const ja=new Set(evOn(k).filter(e=>e.tk).map(e=>e.tk));
 return(meta.tasks||[]).filter(x=>!x.ok&&!ja.has(x.id)).sort((a,b)=>(a.d?0:1)-(b.d?0:1)||(a.d||'').localeCompare(b.d||'')||(a.at||0)-(b.at||0))}
function plMontar(k,T){const G=plLivres(k).map(g=>g.slice()),o=[],fora=[];
 for(const x of T){const d=x.min||45;const g=G.find(([s,f])=>f-s>=d);if(!g||o.length>=6){fora.push(x);continue}o.push({x,s:g[0],f:g[0]+d,on:true});g[0]+=d+10}
 return{o:o.sort((a,b)=>a.s-b.s),fora,livre:plLivres(k).reduce((n,[s,f])=>n+f-s,0)}}
function plAbrir(){plK=plDia();const T=plTarefas(plK);$('#dw').classList.remove('on');plDesenha(T);$('#sh4').classList.add('on')}
function plFechar(){$('#sh4').classList.remove('on')}
function plDesenha(T){const k=plK,t=ymd(new Date()),b=$('#pl-b'),R=plMontar(k,T);plL=R.o;b.replaceChildren();
 const quando=k===t?'hoje':k===addD(t,1)?'amanhã':dName(k).toLowerCase();
 $('#pl-t').textContent=R.o.length?'Seu '+(k===t?'resto de dia':'dia')+' planejado':'Planejar '+quando;
 let s;if(!(meta.tasks||[]).some(x=>!x.ok))s='Você não tem tarefas pendentes. Anote o que precisa fazer em Tarefas e o Léo encaixa nos seus horários livres.';
 else if(!T.length)s='Suas tarefas pendentes já estão na agenda de '+quando+'.';
 else if(!R.o.length)s=R.livre<20?'Não sobrou horário livre '+quando+' antes do seu horário de sono. Tente planejar amanhã.':'As tarefas não cabem nos horários livres de '+quando+'. Diminua a duração delas.';
 else s='O Léo encaixou '+plural(R.o.length,'tarefa','tarefas')+' nos seus '+dur(R.livre)+' livres de '+quando+', com pausas de 10 min. Toque na duração para mudar.';
 $('#pl-s').textContent=s;
 R.o.forEach((p,i)=>{const r=h('div','pl-r');r.style.animationDelay=i*.05+'s';
  const c=h('button','tk-c');c.setAttribute('aria-pressed','true');c.setAttribute('aria-label','Incluir no plano');
  c.onclick=()=>{p.on=!p.on;c.setAttribute('aria-pressed',p.on);r.classList.toggle('off',!p.on);plBotao()};
  const hr=h('div','pl-h');hr.append(h('b',0,fm(p.s)),h('small',0,fm(p.f)));
  const tx=h('div','pl-x');tx.append(h('b',0,p.x.t),h('small',0,p.x.d?tdue(p.x.d,t):'Sem prazo'));
  if(p.x.d&&p.x.d<t)r.classList.add('late');
  const du=h('button','pl-d',(p.f-p.s)+' min');du.setAttribute('aria-label','Mudar duração');
  du.onclick=()=>{const m=p.f-p.s,n=PL_DUR[(PL_DUR.indexOf(m)+1)%PL_DUR.length];const o=(meta.tasks||[]).find(y=>y.id===p.x.id);if(o){o.min=n;saveMeta()}plDesenha(plTarefas(k))};
  r.append(c,hr,tx,du);b.append(r)});
 if(R.fora.length&&R.o.length)b.append(h('p','pl-f','Ficaram para depois: '+R.fora.slice(0,3).map(x=>x.t).join(', ')+(R.fora.length>3?' e mais '+(R.fora.length-3):'')+'.'));
 const ok=$('#pl-ok');ok.hidden=!R.o.length;$('#pl-tar').hidden=!!R.o.length;plBotao()}
function plBotao(){const n=plL.filter(p=>p.on).length,ok=$('#pl-ok');ok.disabled=!n;ok.textContent=n?'Colocar '+plural(n,'bloco','blocos')+' na agenda':'Escolha ao menos uma tarefa'}
async function plSalvar(){const L=plL.filter(p=>p.on);if(!L.length)return;plFechar();
 for(const p of L)await put({id:uid(),t:'🎯 '+p.x.t,d:plK,h:fm(p.s),f:fm(p.f),tk:p.x.id,src:'plano'});
 sel=plK;if(stack.length){stack=[];paint()}setView('dia');
 toast(plural(L.length,'tarefa','tarefas')+' na agenda. Arraste para ajustar.',4200)}
$('#pl-ok').onclick=plSalvar;$('#pl-no').onclick=plFechar;$('#pl-tar').onclick=()=>{plFechar();go('tar')};
$('#sh4').onclick=e=>{if(e.target.id==='sh4')plFechar()};
$$('[data-plan]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();plAbrir()}));
COL['🎯']='#ff6fa8';CAT['🎯']='Tarefas';CC['Tarefas']='#ff6fa8';
