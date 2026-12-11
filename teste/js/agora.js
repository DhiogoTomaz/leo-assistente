/* Léo: Modo foco (antes "Modo Agora"; o código interno continua AG, #ag e data-agora) e "Hoje está difícil".
   Modo foco: tela calma com uma coisa só, o "Seu foco agora": o compromisso em andamento ou, sem compromisso, a tarefa que a
   pessoa escolheu (lista para escolher, ou "5 minutos de algo"), um anel de tempo que esvazia com rótulo ("faltam 49 min para
   terminar"), o que vem em seguida e avisos suaves de transição (10 min, 5 min e hora de ir). Na 1ª vez, 3 cartões explicam
   (P.agTut guarda que já viu). O atalho do topo mostra o tempo que falta ("Foco · 49 min").
   "Começar com 5 minutos" destrava; "Dividir em passos" quebra a tarefa em passinhos (guardados nela, campo ps).
   Se o horário estoura, o Léo oferece empurrar o resto do dia, sem bronca e com prévia.
   Hoje está difícil: ficam os compromissos fixos e no máximo 1 prioridade (com o motor do Planejar em energia baixa);
   tarefas com prazo até hoje e blocos do plano vão para os próximos dias livres, com prévia, pausa sugerida e desfazer. */
I.agora=`<circle cx='12' cy='13' r='8'/><path d='M12 9v4l2.5 2.5M9.5 2.5h5'/>`;I.leve=`<path d='M12 21c-5-3-8-6.5-8-10.5A4.5 4.5 0 0 1 12 8a4.5 4.5 0 0 1 8 2.5C20 14.5 17 18 12 21z'/>`;
$$('[data-i=agora]').forEach(e=>{e.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I.agora}</svg>`});
const AG={modo:'foco',de:'foco',pick:null,todas:0,tut:0,c5:0,c5ok:0,av:new Set(),est:null,estV:new Set(),dl:15,leve:null,desf:null,nota:'',aviso:'',A:null,iv:0,lbl:'',avT:0};
const agMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()+d.getSeconds()/60};
const agT=m=>{m=Math.max(0,Math.ceil(m-1e-6));return m<60?m+' min':Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'')};
const agQd=(d,k)=>d===k?'hoje':d===addD(k,1)?'amanhã':new Date(d+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'');
const agMovel=e=>!e.w&&!e.r&&!e.rr&&(e.src==='plano'||e.src==='leve'||!!e.g);
const agTar=id=>(meta.tasks||[]).find(x=>x.id===id);
function agItens(k){return dayItems(k).filter(e=>e.h&&e.id!=='sono').map(e=>{const s=mm(e.h);let f=e.f?mm(e.f):s+60;if(f<=s)f=1440;return{e,s,f}}).sort((a,b)=>a.s-b.s||a.f-b.f)}
/* tarefas pendentes: as de hoje (ou que ficaram de antes) primeiro, depois as com prazo, depois as sem prazo */
function agFila(k){const g=x=>x.d&&x.d<=k?0:x.d?1:2;return(meta.tasks||[]).filter(x=>!x.ok).sort((a,c)=>g(a)-g(c)||(a.d||'9').localeCompare(c.d||'9')||(a.at||0)-(c.at||0))}
/* o que é "agora" */
function agAgora(){const k=ymd(new Date()),n=agMin(),L=agItens(k),z=night(k),calm=Math.min(z.s-30,1440);
 const cur=L.filter(o=>o.s<=n&&n<o.f).sort((a,b)=>b.s-a.s)[0]||null,A={k,n,cur,calm};
 if(cur){const e=cur.e;Object.assign(A,{tipo:e.tk?'bloco':e.g?'meta':'ev',t:clean(e.t),e,x:e.tk?agTar(e.tk)||null:null,ini:cur.s,fim:cur.f,id:'e:'+e.id+'@'+cur.s})}
 else{const F=agFila(k),prox=L.find(o=>o.s>n),g=L.find(o=>o.s>n&&o.e.g);
  Object.assign(A,{ini:L.filter(o=>o.f<=n).reduce((m,o)=>Math.max(m,o.f),-1),fim:prox?prox.s:calm>n?calm:null});
  const x=AG.pick&&F.find(q=>q.id===AG.pick);A.F=F;
  if(x)Object.assign(A,{tipo:'tar',t:x.t,x,id:'t:'+x.id});
  else if(!F.length&&g)Object.assign(A,{tipo:'prox',t:clean(g.e.t),e:g.e,fim:g.s,id:'g:'+g.e.id+'@'+g.s});
  else Object.assign(A,{tipo:'nada',t:AG.c5?'5 minutos de algo':'Nada marcado agora',id:'nada'})}
 const dp=L.find(o=>o.s>n&&o!==cur&&(!A.e||o.e!==A.e));A.dep=dp||null;return A}
/* tempo do anel: compromisso = quanto falta dele; tempo livre = até 60 min (como um timer visual de 1 hora) */
/* cada número do anel vem com o que ele quer dizer: pre (em cima), big e sm (embaixo) se leem como uma frase */
function agTempo(A){if(AG.c5){const r=Math.max(0,(AG.c5-Date.now())/1000),q=Math.ceil(r-1e-6);return{fr:r/300,pre:'contagem',big:Math.floor(q/60)+':'+String(q%60).padStart(2,'0'),sm:'de 5 minutos',lbl:'Contagem de 5 minutos: faltam '+Math.ceil(r/60)+' min'}}
 if(A.cur){const r=A.fim-A.n;return{fr:r/Math.max(1,A.fim-A.ini),pre:'faltam',big:agT(r),sm:'para terminar',lbl:'Faltam '+agT(r)+' para terminar, às '+fm(A.fim%1440)}}
 if(A.fim==null)return{fr:1,pre:'',big:'Sem pressa',sm:'nada marcado depois',lbl:'Sem pressa, nada marcado depois'};
 const r=A.fim-A.n;return A.tipo==='prox'?{fr:Math.min(r,60)/60,pre:'começa em',big:agT(r),sm:'às '+fm(A.fim%1440),lbl:'Começa em '+agT(r)+', às '+fm(A.fim%1440)}:{fr:Math.min(r,60)/60,pre:'você tem',big:agT(r),sm:'livres até '+fm(A.fim%1440),lbl:'Você tem '+agT(r)+' livres, até '+fm(A.fim%1440)}}
function agFala(t){const l=$('#ag-live');if(!l)return;l.textContent='';setTimeout(()=>{l.textContent=t},80)}
function agSom(v){if(P.lem===false||Date.now()-(agSom.t||0)<20000)return;agSom.t=Date.now();chime();try{navigator.vibrate&&navigator.vibrate(v||[90,60,90])}catch{}}
/* avisos de transição: 10 min, 5 min e hora de ir. Ao abrir, a janela de agora fica marcada sem tocar. */
function agAvisos(A,mudo){const p=A.dep;if(!p||P.lem===false&&!mudo)return;const left=p.s-A.n;if(left<-.5||left>10)return;
 const w=left<=1?'ir':left<=5?'5':'10',kk=A.k+'|'+p.e.id+'|'+p.s+'|'+w;if(AG.av.has(kk))return;AG.av.add(kk);if(mudo)return;
 const t=clean(p.e.t);AG.avT=Date.now();AG.aviso=w==='ir'?'Hora de ir: '+t+' às '+fm(p.s)+'.':w==='5'?'Faltam 5 min para '+t+'. Hora de se preparar.':'Daqui a 10 min: '+t+', às '+fm(p.s)+'. Vá fechando o que está fazendo.';
 agSom(w==='ir'?[120,60,120,60,120]:[90,60,90]);agFala(AG.aviso);agDesenha()}
/* horário livre num dia, de "de" em diante, longe dos ocupados (5 min de folga) e antes de desacelerar */
function agSlot(D,dur,de,busy){const lim=Math.min(night(D).s-60,1440);for(let s=Math.ceil(de/5)*5;s+dur<=lim;s+=5)if(!busy.some(([a,b])=>s<b+5&&a<s+dur+5))return s;return null}
const agCedo=D=>night(addD(D,-1)).w+60;
function agOutroDia(k,dur,fora,pos){for(let i=1;i<=14;i++){const D=addD(k,i),B=agItens(D).filter(o=>!fora.has(o.e.id)).map(o=>[o.s,o.f]).concat(pos[D]||[]),s=agSlot(D,dur,agCedo(D),B);if(s!=null){(pos[D]=pos[D]||[]).push([s,s+dur]);return{d:D,s,f:s+dur}}}return{d:null}}
/* próximo dia livre (até 6h de compromissos e menos de 3 tarefas com prazo) */
function agDiaLivre(k,carga){for(let i=1;i<=14;i++){const D=addD(k,i),oc=agItens(D).reduce((m,o)=>m+o.f-o.s,0),nt=(meta.tasks||[]).filter(x=>!x.ok&&x.d===D).length+(carga[D]||0);if(oc<=360&&nt<3)return D}return addD(k,1)}
/* Empurrar o resto do dia: só o que é flexível (blocos do plano, pausas e sessões de meta) que ainda não começou */
function agEmpurrar(dl){const k=ymd(new Date()),n=agMin(),L=agItens(k),mv=L.filter(o=>agMovel(o.e)&&o.s>=n-.01),ids=new Set(mv.map(o=>o.e.id));
 const fx=L.filter(o=>!ids.has(o.e.id)).map(o=>[o.s,o.f]),pos=[],outro={},out=[];let c=Math.ceil(n/5)*5;
 for(const o of mv){const d=o.f-o.s,s=agSlot(k,d,Math.max(o.s+dl,c),fx.concat(pos));if(s!=null){pos.push([s,s+d]);c=s+d;out.push({o,d:k,s,f:s+d})}else out.push({o,...agOutroDia(k,d,ids,outro)})}
 return out}
/* Hoje está difícil: o plano leve */
function agLeve(){const k=ymd(new Date()),n=agMin(),L=agItens(k),PE=PL_EN[0];
 const bl=L.filter(o=>o.e.tk&&o.e.src==='plano'&&!o.e.w&&o.f>n),tar=(meta.tasks||[]).filter(x=>!x.ok&&x.d&&x.d<=k);
 const b0=bl.find(o=>{const x=agTar(o.e.tk);return x&&!x.ok});let pri=b0?agTar(b0.e.tk):tar.length?tar.slice().sort((a,c)=>plMin(a)-plMin(c)||(a.d||'').localeCompare(c.d||''))[0]:null;
 const priB=pri?bl.find(o=>o.e.tk===pri.id):null;let priNovo=null,curto=null;
 if(priB&&priB.s>=n&&priB.f-priB.s>PE.max)curto={o:priB,f:priB.s+PE.max};
 if(pri&&!priB){const sv=[plK,plE,plTop,plMan];try{plK=k;plE=0;plTop=[pri.id];plMan={};const b=plMontar().bl.find(q=>q.x&&q.x.id===pri.id);if(b)priNovo={s:b.s,f:b.f}}catch{}finally{[plK,plE,plTop,plMan]=sv}}
 const carga={},mv=[],ids=new Set(bl.map(o=>o.e.id)),pos={};
 tar.filter(x=>x!==pri).forEach(x=>{const D=agDiaLivre(k,carga);carga[D]=(carga[D]||0)+1;mv.push({x,d:D,bl:[]})});
 bl.filter(o=>!(pri&&o.e.tk===pri.id)&&o.s>=n).forEach(o=>{const x=agTar(o.e.tk);let m=mv.find(q=>q.x===x);if(!m){m={x,d:null,bl:[]};mv.push(m)}
  const d=o.f-o.s,D=m.d||agDiaLivre(k,carga),B=agItens(D).filter(q=>!ids.has(q.e.id)).map(q=>[q.s,q.f]).concat(pos[D]||[]),s=agSlot(D,d,agCedo(D),B);
  if(s!=null)(pos[D]=pos[D]||[]).push([s,s+d]);m.bl.push({o,d:s!=null?D:null,s,f:s!=null?s+d:null})});
 const fica=L.filter(o=>o.f>n&&!ids.has(o.e.id)),busy=fica.map(o=>[o.s,o.f]).concat(priB?[[priB.s,curto?curto.f:priB.f]]:[]).concat(priNovo?[[priNovo.s,priNovo.f]]:[]);
 const ps=agSlot(k,15,n,busy);return{k,pri,priB,priNovo,curto,mv,fica,pausa:ps!=null?{s:ps,f:ps+15,on:true}:null}}
async function agAplicaLeve(){const R=AG.leve;if(!R)return;const D={tk:new Map(),old:[],add:[]},put0=[],del0=[];
 const orig=id=>{const e=ev.find(x=>x.id===id);if(e&&!D.old.some(q=>q.id===id))D.old.push({...e});return e};
 R.mv.forEach(m=>{if(m.d&&m.x){const x=agTar(m.x.id);if(x){D.tk.set(x.id,x.d);x.d=m.d}}m.bl.forEach(b=>{const e=orig(b.o.e.id);if(!e)return;if(b.d)put0.push({...e,d:b.d,h:fm(b.s),f:fm(b.f)});else del0.push(e.id)})});
 if(R.curto){const e=orig(R.curto.o.e.id);if(e)put0.push({...e,f:fm(R.curto.f)})}
 if(R.priNovo){const e={id:uid(),t:'🎯 '+R.pri.t,d:R.k,h:fm(R.priNovo.s),f:fm(R.priNovo.f),tk:R.pri.id,src:'plano'};D.add.push(e.id);put0.push(e)}
 if(R.pausa&&R.pausa.on){const e={id:uid(),t:'☕ Pausa',d:R.k,h:fm(R.pausa.s),f:fm(R.pausa.f),src:'leve'};D.add.push(e.id);put0.push(e)}
 AG.desf=D;if(D.tk.size)saveMeta();if(put0.length)await putMany(put0);if(del0.length)await delMany(del0);if(stack.includes('tar'))tarView()}
async function agDesfazer(){const D=AG.desf;if(!D)return;AG.desf=null;let mt=0;(meta.tasks||[]).forEach(x=>{if(D.tk.has(x.id)){x.d=D.tk.get(x.id);mt=1}});if(mt)saveMeta();
 if(D.add.length)await delMany(D.add);if(D.old.length)await putMany(D.old);if(stack.includes('tar'))tarView();toast('Pronto, voltei como estava.');agFala('Desfeito. Voltei como estava.')}
/* Dividir em passos: sugestões locais por palavra-chave */
const AG_PS=[[/arrum|limp|faxin|louca|lavar roupa|organizar (a )?(casa|quarto|cozinha|sala|armario)|\bcasa\b/,['Pegar um saco e juntar o lixo','Guardar o que está fora do lugar','Lavar a louça','Passar um pano nas superfícies','Varrer o chão']],
 [/impost|\birpf\b|declarac|receita federal|\bleao\b/,['Juntar os informes de rendimento','Separar recibos de saúde e de escola','Abrir o programa da Receita','Preencher rendimentos e despesas','Conferir e enviar']],
 [/e-?mail|mensagem|responder|whats|escrever para/,['Abrir o e-mail','Escrever em uma frase o que precisa dizer','Completar a mensagem','Reler uma vez','Enviar']],
 [/mercad|supermerc|\bfeira\b|lista de compras|compras do mes/,['Ver o que falta na geladeira e no armário','Escrever a lista','Pegar sacolas e carteira','Comprar só o que está na lista','Guardar as compras']],
 [/mudanc|mudar de casa|encaixot|caixas/,['Separar caixas, fita e caneta','Escolher um cômodo só','Encher uma caixa','Escrever o que tem nela','Anotar o que falta']],
 [/estud|prova|\bler\b|leitura|capitulo|materia|revisar|licao|dever de|simulado|enem|concurso/,['Separar o material e um copo de água','Ler só os títulos e tópicos','Estudar um tópico por 20 min','Escrever 3 coisas que aprendeu','Anotar onde parou']]];
function agSugere(t){const s=String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''),r=AG_PS.find(([re])=>re.test(s));
 return(r?r[1]:['Separar o que precisa','Fazer a menor parte primeiro (5 min)','Seguir por mais 15 min','Ver o que falta','Terminar e marcar como feito']).map(t=>({t,ok:false}))}
function agAlvo(A){if(A.x){const x=agTar(A.x.id);return x?{tp:'t',o:x}:null}if((A.tipo==='meta'||A.tipo==='prox')&&A.e&&!A.e.rr&&!A.e.r){const e=ev.find(x=>x.id===A.e.id);return e?{tp:'e',o:e}:null}return null}
function agSalvaAlvo(a,ps){if(a.tp==='t'){if(ps)a.o.ps=ps;else delete a.o.ps;saveMeta()}else{const e={...a.o};if(ps)e.ps=ps;else delete e.ps;put(e)}}
/* ---------- tela ---------- */
function agBtn(c,t,fn,f){const b=h('button',c,t);if(f)b.dataset.f=f;b.onclick=fn;return b}
function agAnel(){const w=h('div','ag-ring');w.setAttribute('role','img');
 w.innerHTML=`<svg viewBox='0 0 220 220' aria-hidden='true'><defs><linearGradient id='ag-gr' x1='0' y1='0' x2='1' y2='1'><stop offset='0'/><stop offset='1'/></linearGradient></defs><circle class='ag-tr' cx='110' cy='110' r='96'/><circle class='ag-pr' cx='110' cy='110' r='96' pathLength='1000'/></svg>`;
 const c=h('div','ag-c');c.append(h('small','ag-pre'),h('b','ag-big'),h('small','ag-sm'));w.append(c);return w}
function agPinta(A){const T=agTempo(A),r=$('#ag .ag-ring');if(!r)return;r.style.setProperty('--fr',Math.max(0,Math.min(1,T.fr)).toFixed(4));
 r.querySelector('.ag-pre').textContent=T.pre;r.querySelector('.ag-big').textContent=T.big;r.querySelector('.ag-sm').textContent=T.sm;r.classList.toggle('c5',!!AG.c5);r.classList.toggle('long',T.big.length>7);
 if(AG.lbl!==T.lbl){AG.lbl=T.lbl;r.setAttribute('aria-label',T.lbl)}
 const dp=$('#ag .ag-dep small');if(dp&&A.dep)dp.textContent='em '+agT(A.dep.s-A.n);agChip(A)}
function agDesenha(){const b=$('#ag-b');if(!b)return;const fo=document.activeElement&&$('#ag').contains(document.activeElement)?document.activeElement.dataset.f:'';b.replaceChildren();AG.lbl='';
 const M=AG.modo;$('#ag').dataset.m=M;
 if(M==='tut')agTelaTut(b);else if(M==='leve')agTelaLeve(b);else if(M==='leveok')agTelaLeveOk(b);else if(M==='empurrar')agTelaEmpurrar(b);else agTelaFoco(b);
 if(fo){const x=b.querySelector('[data-f="'+fo+'"]');if(x)try{x.focus({preventScroll:true})}catch{}}}
function agTitulo(t,sub){const t1=h('h2',0,t);t1.id='ag-t';t1.tabIndex=-1;const s=h('p','ag-s',sub||'');s.id='ag-s';return[t1,s]}
/* botão com uma linha curta de ajuda embaixo (lida também pelo leitor de tela) */
function agAj(bt,tx){const w=h('div','ag-ac'),s=h('small','ag-aj',tx);s.id='ag-aj-'+bt.dataset.f;bt.setAttribute('aria-describedby',s.id);w.append(bt,s);return w}
function agQuando(x,k){return x.d?x.d<k?'Ficou de outro dia':tdue(x.d,k):'Sem prazo'}
function agEscolhe(x){AG.pick=x.id;AG.todas=0;AG.nota='';agFala('Seu foco agora: '+x.t+'.');agDesenha();agFocaT()}
function agTelaFoco(b){const A=agAgora();AG.A=A;const w=h('div','ag-in ag-'+A.tipo),info=h('div','ag-info'),al=agAlvo(A);
 const TP={ev:A.e&&A.e.r?'Rotina':'Compromisso',bloco:'Tarefa planejada',meta:'Sessão da meta',tar:'Tarefa',prox:'Próxima sessão da meta'};
 const sub=A.cur?TP[A.tipo]+' · '+fm(A.ini)+' – '+fm(A.fim%1440):A.tipo==='tar'?'Tarefa · '+(A.x.d&&A.x.d<A.k?'Ficou de outro dia. Sem problema.':agQuando(A.x,A.k))+(A.x.min?' · '+A.x.min+' min':''):A.tipo==='prox'?TP.prox+' · começa às '+fm(A.fim)
  :AG.c5?'Faça qualquer coisa pequena até o anel esvaziar.':A.F.length?'Escolha uma tarefa para focar. O anel mostra o tempo livre que você tem.':'Escreva o que quer fazer agora, ou comece 5 minutos de algo.';
 const[t1,s1]=agTitulo(A.t,sub);info.append(h('p','ag-ey','Seu foco agora'),t1,s1);
 if(AG.est){const c=h('div','ag-card ag-est');c.setAttribute('role','group');c.setAttribute('aria-label','Passou do horário');const p=h('p');p.append(h('b',0,'“'+AG.est.t+'” passou do horário.'),' Tudo bem, acontece.');const r=h('div','ag-row');
  if(agEmpurrar(15).length)r.append(agAj(agBtn('btn pri sm','Empurrar o resto do dia',()=>agIr('empurrar'),'emp'),'Passa os blocos flexíveis de hoje para mais tarde. Você vê antes de mudar.'));
  const x=AG.est.x&&agTar(AG.est.x.id);if(x&&!x.ok)r.append(agBtn('btn sec sm','Já terminei',()=>{x.ok=true;x.okAt=Date.now();saveMeta();AG.est=null;AG.nota='Boa! Uma a menos.';agFala(AG.nota);agDesenha()},'term'));
  r.append(agBtn('btn ghost sm','Deixar como está',()=>{AG.est=null;agDesenha();agFocaT()},'seg'));c.append(p,r);info.append(c)}
 if(AG.nota){const c=h('div','ag-card ag-nota');c.append(h('p',0,AG.nota));if(AG.desf)c.append(agBtn('cap','Desfazer',async()=>{AG.nota='';await agDesfazer();agDesenha();agFocaT()},'desf'));info.append(c)}
 if(AG.aviso){const c=h('div','ag-card ag-av');const ic=h('span','ico');ic.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I.bell}</svg>`;c.append(ic,h('p',0,AG.aviso),agBtn('cap','Ok',()=>{AG.aviso='';agDesenha();agFocaT()},'avok'));info.append(c)}
 if(AG.c5ok){const c=h('div','ag-card ag-nota');c.append(h('p',0,'5 minutos feitos. Começar era a parte difícil!'));const r=h('div','ag-row');r.append(agBtn('btn pri sm','Mais 5 minutos',()=>agC5(),'c5m'),agBtn('btn ghost sm','Pronto por agora',()=>{AG.c5ok=0;agDesenha();agFocaT()},'c5p'));c.append(r);info.append(c)}
 if(A.tipo==='nada'&&!AG.c5){
  if(A.F.length){const ul=h('ul','ag-esc'),N=AG.todas?A.F.length:Math.min(A.F.length,4);ul.setAttribute('aria-label','Tarefas para escolher');
   A.F.slice(0,N).forEach((x,i)=>{const li=h('li'),bt=h('button','ag-et');bt.dataset.f='esc'+i;const tx=h('span','ag-ett');tx.append(h('b',0,x.t),h('small',0,agQuando(x,A.k)+(i===0?' · sugestão do Léo':'')));
    const go=h('span','ag-etg','Focar');go.setAttribute('aria-hidden','true');bt.append(tx,go);bt.onclick=()=>agEscolhe(x);li.append(bt);ul.append(li)});
   info.append(ul);if(A.F.length>N)info.append(agBtn('cap ag-mais','Ver todas as '+A.F.length+' tarefas',()=>{AG.todas=1;agDesenha();const e=$('#ag [data-f=esc'+N+']');if(e)e.focus()},'mais'))}
  const fm0=h('form','ag-nv'),inp=h('input');inp.type='text';inp.maxLength=120;inp.dataset.f='nv';inp.placeholder=A.F.length?'Ou escreva outra coisa…':'O que você quer fazer agora?';inp.setAttribute('aria-label','Nova tarefa para focar');inp.autocomplete='off';
  fm0.append(inp,agBtn('btn sec sm','Focar',null,'nvok'));fm0.onsubmit=e=>{e.preventDefault();const t=inp.value.trim().slice(0,120);if(!t){inp.focus();return}const x={id:uid(),t,d:A.k,ok:false,at:Date.now()};meta.tasks=[...(meta.tasks||[]),x];saveMeta();agEscolhe(x)};info.append(fm0)}
 if(A.tipo!=='ev'){const r=h('div','ag-act');
  r.append(AG.c5?agAj(agBtn('btn sec','Parar a contagem',()=>{AG.c5=0;agFala('Contagem parada.');agDesenha()},'c5'),'O anel volta a mostrar o seu tempo.')
   :agAj(agBtn('btn pri',A.tipo==='nada'?'Começar 5 minutos de algo':'Começar 5 minutos',()=>agC5(),'c5'),A.tipo==='nada'?'Sem escolher nada: um cronômetro curto para sair do lugar.':'Um cronômetro curto só para destravar. Depois você decide se continua.'));
  if(al&&!(al.o.ps||[]).length)r.append(agAj(agBtn('btn sec','Dividir em passos',()=>{const ps=agSugere(al.o.t);agSalvaAlvo(al,ps);agFala('Dividi em '+ps.length+' passos. Comece pelo primeiro.');agDesenha();const p=$('#ag .ag-pp');if(p)p.focus()},'qb'),'O Léo sugere passos pequenos. Marque cada um ao terminar.'));
  info.append(r)}
 if(al&&(al.o.ps||[]).length){const ps=al.o.ps,feitos=ps.filter(p=>p.ok).length,box=h('div','ag-card ag-pss'),hd=h('div','ag-psh');hd.append(h('b',0,'Passos'),h('small',0,feitos+' de '+ps.length));const ul=h('ul','ag-ps');
  ps.forEach((p,i)=>{const li=h('li'),bt=h('button','ag-pp'+(p.ok?' ok':''));bt.dataset.f='p'+i;bt.setAttribute('aria-pressed',!!p.ok);bt.append(h('span','tk-c'),h('span','ag-pt',p.t));
   bt.onclick=()=>{const L=ps.map((q,j)=>j===i?{...q,ok:!q.ok}:q);agSalvaAlvo(al,L);if(!p.ok)try{navigator.vibrate&&navigator.vibrate(18)}catch{}agDesenha()};li.append(bt);ul.append(li)});
  box.append(hd,ul);const r=h('div','ag-row');
  if(feitos===ps.length&&al.tp==='t'&&!al.o.ok)r.append(agBtn('btn pri sm','Concluir a tarefa',()=>{al.o.ok=true;al.o.okAt=Date.now();saveMeta();AG.pick=null;AG.nota='Tarefa feita. Boa!';agFala(AG.nota);agDesenha();agFocaT()},'conc'));
  r.append(agBtn('btn ghost sm','Tirar os passos',()=>{agSalvaAlvo(al,null);agDesenha();agFocaT()},'tira'));box.append(r);info.append(box)}
 if(A.tipo==='tar'){const r=h('div','ag-row ag-mini');r.append(agBtn('cap','Marcar como feita ✓',()=>{const x=agTar(A.x.id);if(x){x.ok=true;x.okAt=Date.now();saveMeta()}AG.pick=null;AG.nota='Boa! Uma a menos. Escolha a próxima quando quiser.';agFala(AG.nota);agDesenha();agFocaT()},'feito'));
  r.append(agBtn('cap','Trocar de tarefa',()=>{AG.pick=null;agDesenha();agFocaT()},'outra'));info.append(r)}
 const dp=h('div','ag-dep');if(A.dep){const tx=h('span');tx.append(h('span','ag-dl','Em seguida'),h('b',0,clean(A.dep.e.t)+' às '+fm(A.dep.s)));dp.append(tx,h('small'))}
 else{const tx=h('span');tx.append(h('span','ag-dl','Em seguida'),h('b',0,A.calm<1440&&A.calm>A.n?'Hora de desacelerar às '+fm(A.calm):'Nada mais marcado hoje'));dp.append(tx)}info.append(dp);
 const df=agAj(agBtn('btn ghost ag-dif','Hoje está difícil',()=>agIr('leve'),'dif'),'Fica só o essencial; o resto vai para outros dias, com desfazer.');df.classList.add('ag-dfw');info.append(df);
 w.append(agAnel(),info);b.append(w);agPinta(A)}
/* primeira vez: 3 cartões curtos. Pular ou terminar guarda em P.agTut e não volta mais (dá para rever no "?" do topo). */
const AG_TUT=[['Uma coisa por vez','O Modo foco esconde o resto da agenda e mostra só o que importa agora: o compromisso que está acontecendo ou uma tarefa que você escolhe.','agora'],
 ['O anel é o seu tempo','Ele esvazia conforme o tempo passa. No meio, quanto falta para terminar e até que horas. Antes do próximo compromisso, o Léo avisa aos 10 e aos 5 minutos.','anel'],
 ['Atrasou? Tudo bem','Se passar do horário, dá para empurrar o resto do dia ou deixar o dia mais leve. Você vê antes de mudar, nada se perde e dá para desfazer.','leve']];
function agTutFim(){if(!P.agTut){P.agTut=1;savePrefs()}AG.modo='foco';agDesenha();agFocaT()}
function agTelaTut(b){const i=Math.min(AG.tut,2),[t,tx,ic]=AG_TUT[i],w=h('div','ag-in ag-lv ag-tut'),fig=h('div','ag-tf');fig.setAttribute('aria-hidden','true');
 if(ic==='anel'){fig.classList.add('ag-tr2');fig.innerHTML=`<svg viewBox='0 0 120 120'><circle class='ag-tr' cx='60' cy='60' r='50'/><circle class='ag-pr' cx='60' cy='60' r='50' pathLength='1000'/></svg><span><small>faltam</small><b>49 min</b><small>para terminar</small></span>`}
 else{fig.classList.add('ag-ic');fig.innerHTML=`<svg viewBox='0 0 24 24'>${I[ic]}</svg>`}
 const pp=h('p','ag-tp');pp.append(h('span','ag-tpd'),'Como funciona · '+(i+1)+' de 3');pp.firstChild.setAttribute('aria-hidden','true');for(let j=0;j<3;j++){const d=h('i',j===i?'on':'');pp.firstChild.append(d)}
 const[t1,s1]=agTitulo(t,tx);w.append(pp,fig,t1,s1);const q=h('div','qb');q.append(agBtn('btn pri',i<2?'Próximo':'Começar a focar',()=>{if(i<2){AG.tut=i+1;agDesenha();agFocaT()}else agTutFim()},'tutp'));
 if(i<2)q.append(agBtn('btn ghost','Pular explicação',agTutFim,'tutx'));else if(i)q.append(agBtn('btn ghost','Voltar',()=>{AG.tut=i-1;agDesenha();agFocaT()},'tutv'));w.append(q);b.append(w)}
/* atalho do topo: "Foco · 49 min" quando há algo com hora acabando; embaixo, o que está em foco */
function agChip(A){const q=$('#qk .qa');if(!q)return;const B=q.querySelector('b'),S=q.querySelector('small');if(!B)return;try{A=A||agAgora()}catch{return}
 let b='Foco',s='Uma coisa por vez';if(AG.c5&&AG.c5>Date.now()){const r=Math.ceil((AG.c5-Date.now())/60000);b='Foco · '+r+' min';s='Contagem de 5 minutos'}
 else if(A.cur){b='Foco · '+agT(A.fim-A.n);s=A.t}else if(A.tipo==='tar')s=A.t;
 if(B.textContent!==b)B.textContent=b;if(S&&S.textContent!==s)S.textContent=s}
setInterval(()=>agChip(),20000);{const _r=render;render=function(){_r();try{agChip()}catch{}}}
function agFocaT(){const t=$('#ag-t');if(t)try{t.focus({preventScroll:true})}catch{}}
function agC5(){AG.c5=Date.now()+300000;AG.c5ok=0;agFala('Contando 5 minutos. Só comece.');agDesenha()}
function agLinha(hr,t,sm,cls){const r=h('li','ag-l'+(cls?' '+cls:''));r.append(h('b','ag-lh',hr),h('span','ag-lt',t));if(sm)r.append(h('small','ag-lx',sm));return r}
function agTelaLeve(b){const R=AG.leve||(AG.leve=agLeve()),k=R.k,w=h('div','ag-in ag-lv'),ic=h('div','ag-ic');ic.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I.leve}</svg>`;
 const nMv=R.mv.length,[t1,s1]=agTitulo('Vamos deixar hoje mais leve',nMv?'Os compromissos fixos ficam. Eu guardo o resto para os próximos dias livres. Nada se perde.':'Hoje já está leve: só os compromissos fixos'+(R.pri?' e uma prioridade':'')+'. Que tal uma pausa?');w.append(ic,t1,s1);
 const fica=h('ul','ag-ls'),FL=R.fica.filter(o=>!(R.priB&&o===R.priB)).map(o=>({s:o.s,li:agLinha(fm(o.s),clean(o.e.t),o.e.g?'Sessão da meta':o.e.r?'Rotina':o.e.src==='plano'?'Do seu plano':'')}));
 if(R.pri){const s=R.priB?R.priB.s:R.priNovo?R.priNovo.s:null,d=R.curto?R.curto.f-R.curto.o.s:R.priB?R.priB.f-R.priB.s:R.priNovo?R.priNovo.f-R.priNovo.s:0;
  FL.push({s:s==null?1e4:s,li:agLinha(s==null?'—':fm(s),'⭐ '+R.pri.t,'Sua única prioridade'+(d?' · '+d+' min':'')+(R.curto||R.priNovo?', bloco curto pela energia baixa':''),'ag-pri')})}
 FL.sort((a,c)=>a.s-c.s).slice(0,8).forEach(x=>fica.append(x.li));if(FL.length>8)fica.append(agLinha('','e mais '+(FL.length-8),''));
 const cA=h('div','ag-col'),cB=h('div','ag-col'),cs=h('div','ag-cols');cs.append(cA,cB);w.append(cs);
 if(fica.children.length){cA.append(h('h3',0,'Fica hoje'),fica)}
 if(nMv){const L=h('ul','ag-ls');R.mv.forEach(m=>{const b0=m.bl[0],para=b0&&b0.d?cap(agQd(b0.d,k))+' às '+fm(b0.s):m.d?cap(agQd(m.d,k)):'Sem horário, fica na lista';L.append(agLinha('→',m.x?m.x.t:'Bloco',para,'mv'))});(fica.children.length?cB:cA).append(h('h3',0,'Vai para depois'),L)}
 if(R.pausa){cB.append(h('h3',0,'Uma pausa'));const p=h('button','ag-pz');p.dataset.f='pz';p.setAttribute('aria-pressed',R.pausa.on);p.append(h('span','tk-c'),h('span','ag-pt','☕ Pausa de 15 min às '+fm(R.pausa.s)),h('small',0,'Água, ar fresco, sem tela.'));p.onclick=()=>{R.pausa.on=!R.pausa.on;p.setAttribute('aria-pressed',R.pausa.on)};cB.append(p)}
 const q=h('div','qb');q.append(agBtn('btn pri','Deixar o dia mais leve',async()=>{await agAplicaLeve();AG.modo='leveok';agDesenha();agFocaT();agFala('Fiz um dia mais leve. O resto eu guardei.')},'okl'),agBtn('btn ghost','Agora não',()=>agVoltar(),'nol'));cB.append(q);b.append(w)}
function agTelaLeveOk(b){const R=AG.leve,w=h('div','ag-in ag-lv ag-ok'),ic=h('div','ag-ic');ic.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M5 12.5l4.5 4.5L19 7.5'/></svg>`;
 const nf=R.fica.filter(o=>!o.e.tk&&o.e.src!=='leve').length,[t1,s1]=agTitulo('Fiz um dia mais leve. O resto eu guardei.',(nf?nf===1?'Hoje fica 1 compromisso':'Hoje ficam '+nf+' compromissos':'Hoje não fica nenhum compromisso')+(R.pri?' e uma prioridade: “'+R.pri.t+'”.':'.'));w.append(ic,t1,s1);
 const c=h('div','ag-card ag-nota');c.append(h('p',0,R.pausa&&R.pausa.on?'☕ Comece com uma pausa às '+fm(R.pausa.s)+'. Levante, beba água e respire.':'☕ Que tal uma pausa de 15 min agora? Água, ar fresco, sem tela.'));w.append(c);
 const q=h('div','qb');q.append(agBtn('btn pri',AG.de==='foco'?'Voltar para o foco':'Abrir o Modo foco',()=>{AG.modo='foco';AG.de='foco';agDesenha();agFocaT()},'vf'));
 if(AG.desf)q.append(agBtn('btn sec','Desfazer',async()=>{await agDesfazer();AG.leve=null;AG.modo='leve';agDesenha();agFocaT()},'desf'));q.append(agBtn('btn ghost','Fechar',agFechar,'fch'));w.append(q);b.append(w)}
function agTelaEmpurrar(b){const k=ymd(new Date()),L=agEmpurrar(AG.dl),w=h('div','ag-in ag-lv'),ic=h('div','ag-ic');ic.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I.agora}</svg>`;
 const[t1,s1]=agTitulo('Empurrar o resto do dia','Sem problema. Escolha quanto tempo a mais você precisa. Eu mostro antes de mudar, e os compromissos fixos ficam onde estão.');w.append(ic,t1,s1);
 const ch=h('div','chips ag-ch');ch.setAttribute('role','group');ch.setAttribute('aria-label','Tempo a mais');[[15,'15 min'],[30,'30 min'],[60,'1 hora']].forEach(([v,t])=>{const x=agBtn(0,t,()=>{AG.dl=v;agDesenha()},'dl'+v);x.setAttribute('aria-pressed',AG.dl===v);ch.append(x)});w.append(ch);
 const ul=h('ul','ag-ls');L.forEach(m=>ul.append(agLinha(fm(m.o.s),clean(m.o.e.t),m.d===k?'Vai para '+fm(m.s):m.d?'Vai para '+agQd(m.d,k)+' às '+fm(m.s):'Fica onde está (não achei horário)','mv')));
 if(L.length)w.append(h('h3',0,'O que muda'),ul);else w.append(h('p','ag-s','Não tem nada flexível para mover hoje. Tudo bem: siga no seu ritmo.'));
 const q=h('div','qb');if(L.length)q.append(agBtn('btn pri','Ajustar meu dia',async()=>{const D={tk:new Map(),old:[],add:[]},P0=[];L.forEach(m=>{if(!m.d)return;const e=ev.find(x=>x.id===m.o.e.id);if(!e)return;D.old.push({...e});P0.push({...e,d:m.d,h:fm(m.s),f:fm(m.f)})});
  AG.desf=D;if(P0.length)await putMany(P0);AG.est=null;AG.modo='foco';AG.nota='Tudo bem, ajustei.';toast('Tudo bem, ajustei.');agFala('Tudo bem, ajustei.');agDesenha();agFocaT()},'okp'));
 q.append(agBtn('btn ghost','Voltar',()=>agVoltar(),'vp'));w.append(q);b.append(w)}
function agIr(m){AG.modo=m;if(m==='leve')AG.leve=agLeve();agDesenha();agFocaT();const sc=$('#ag .pan-sc');if(sc)sc.scrollTop=0}
function agVoltar(){if(AG.modo==='tut')return agTutFim();if(AG.modo==='foco'||(AG.de!=='foco'&&AG.modo!=='empurrar'))return agFechar();AG.modo='foco';agDesenha();agFocaT()}
/* ao abrir: bloco do plano que acabou há pouco sem a tarefa feita = horário estourado */
function agEstInicial(A){if(A.cur)return null;const o=agItens(A.k).filter(o=>o.e.tk&&o.f<=A.n&&o.f>A.n-60).pop();if(!o)return null;const x=agTar(o.e.tk);if(!x||x.ok)return null;const key=o.e.id+'@'+o.f;if(AG.estV.has(key))return null;AG.estV.add(key);return{t:clean(o.e.t),x,f:o.f}}
function agAbrir(m){$('#dw').classList.remove('on');AG.modo=m||'foco';AG.de=AG.modo==='foco'?'foco':'fora';if(AG.modo==='foco'&&!P.agTut){AG.modo='tut';AG.tut=0}AG.nota='';AG.aviso='';AG.c5ok=0;
 const A=agAgora();AG.A=A;agAvisos(A,true);AG.est=agEstInicial(A);if(AG.modo==='leve')AG.leve=agLeve();agDesenha();
 $('#ag').classList.add('on');clearInterval(AG.iv);AG.iv=setInterval(agTick,1000)}
function agFechar(){$('#ag').classList.remove('on');clearInterval(AG.iv);AG.iv=0;agChip()}
function agTick(){if(!$('#ag').classList.contains('on'))return agFechar();if(AG.modo!=='foco')return;const A=agAgora(),P0=AG.A;
 if(AG.c5&&Date.now()>=AG.c5){AG.c5=0;AG.c5ok=1;agSom([60,40,60]);agFala('5 minutos feitos. Começar era a parte difícil!');return agDesenha()}
 if(P0&&A.id!==P0.id){if(P0.cur&&A.n>=P0.fim&&P0.fim>A.n-90){const key=P0.e.id+'@'+P0.fim;if(!AG.estV.has(key)){AG.estV.add(key);const x=P0.x&&agTar(P0.x.id);if(agEmpurrar(15).length||(x&&!x.ok))AG.est={t:P0.t,x:P0.x,f:P0.fim}}}
  if(AG.aviso&&!(A.dep&&A.dep.s-A.n<=10))AG.aviso='';agAvisos(A,false);return agDesenha()}
 agAvisos(A,false);agPinta(A)}
/* com o Modo foco aberto, o lembrete geral do Léo aparece dentro dele (sem uma segunda faixa por cima) */
{const av0=avisar;avisar=function(o,left){if(!o.sleep&&$('#ag').classList.contains('on')){if(AG.aviso.includes(o.t)&&Date.now()-AG.avT<5*60000)return;AG.avT=Date.now();AG.aviso=left?'Daqui a '+left+' min: '+o.t+', às '+fm(o.s)+'.':'Hora de ir: '+o.t+'.';agSom();agFala(AG.aviso);if(AG.modo==='foco')agDesenha();return}av0(o,left)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AG.iv)agTick()});
$('#ag-x').onclick=agFechar;$('#ag-h').onclick=()=>{AG.tut=0;agIr('tut')};
$$('[data-agora]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();agAbrir('foco')}));
/* Esc: volta um passo (prévia → agora) ou fecha. Chega antes dos outros atalhos para não fechar a página de baixo. */
addEventListener('keydown',e=>{if(e.key!=='Escape'||!$('#ag').classList.contains('on')||$('#sh2.on'))return;e.stopPropagation();e.preventDefault();agVoltar()},true);
/* "Hoje está difícil" também no Planejar meu dia (check-in de hoje) */
{const ck=plCheckin;plCheckin=function(b,ok,vt){ck(b,ok,vt);if(plK!==plHoje())return;const d=h('button','btn ghost ag-pldif');d.innerHTML=`<span class='ico'><svg viewBox='0 0 24 24' aria-hidden='true'>${I.leve}</svg></span>`;d.append(h('span',0,'Hoje está difícil? Fazer um dia mais leve'));d.onclick=()=>{plFechar();agAbrir('leve')};b.append(d)}}
/* Atalhos do topo no computador (6 a 7 com Agora e Fechar o dia): o que não cabe numa linha sai inteiro, a partir do fim
   (tudo continua no menu à esquerda), em vez de ficar cortado no meio da palavra. No celular a faixa rola com degradê na borda. */
{const q=$('#qk'),mq=matchMedia('(min-width:1024px)');const aj=()=>{const B=[...q.children];B.forEach(b=>b.classList.remove('qk-x'));if(!mq.matches||q.hidden)return;const p=B.find(b=>!b.hidden);if(!p)return;const y0=p.offsetTop;B.forEach(b=>{if(!b.hidden&&b.offsetTop>y0+4)b.classList.add('qk-x')})};
 new ResizeObserver(aj).observe(q);new MutationObserver(aj).observe(q,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden']});mq.addEventListener('change',aj);aj()}
