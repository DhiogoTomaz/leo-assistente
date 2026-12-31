/* Léo: "Fechar o dia" (ritual de 2 minutos à noite).
   1. O que você fez hoje (compromissos que já passaram, tarefas concluídas, sessões de metas), com comemoração leve.
   2. O que ficou aberto: cada tarefa vai para amanhã, para outro dia ou é solta (perde o prazo, sem culpa). Tudo se desfaz com um toque.
   3. Como foi o dia (humor) e a energia prevista para amanhã (a mesma escala do Planejar meu dia, que já abre com ela).
   4. Prévia de amanhã: primeiro compromisso, quantos são, hora sugerida para deitar (Sono) e atalho para planejar amanhã.
   O registro fica em meta.fech[dia] = {h, e, f, a, ad, so, at} (validado em dados.js). Convite às P.fh horas (padrão 21h), desligável. */
I.fc=`<circle cx='12' cy='12' r='9'/><path d='M8 12.4l2.8 2.8 5.4-5.6'/>`;
$$("[data-i='fc']").forEach(e=>{e.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I.fc}</svg>`});
const FC_HU=[{e:'😀',t:'Ótimo'},{e:'🙂',t:'Bom'},{e:'😐',t:'Mais ou menos'},{e:'🙁',t:'Difícil'}],FC_COR=['#2fb884','#4aa3ff','#e0ad2e','#8a7cf5'];
let fcK='',fcStep=1,fcR=null,fcAc={},fcH=null,fcE=1;
/* até as 4h da manhã ainda vale fechar o dia anterior */
function fcDia(){const n=new Date();return n.getHours()<4?addD(ymd(n),-1):ymd(n)}
function fcRegs(){return leoLimpaFech(meta.fech)}
function fcReg(k){return fcRegs()[k]||null}
function fcEnergia(k){const r=fcReg(addD(k,-1));return r&&r.e!=null?r.e:null}
const fcFim=e=>e.f==='24:00'?1440:e.f?mm(e.f):mm(e.h)+60;
function fcFeitos(k){const ag=k<ymd(new Date())?1441:plNow(),L=dayItems(k).filter(e=>e.h&&e.id!=='sono'&&!e.tk&&fcFim(e)<=ag).sort(byH);
 return{comp:L.filter(e=>!e.g),met:L.filter(e=>e.g),tar:(meta.tasks||[]).filter(x=>x.ok&&x.okAt&&ymd(new Date(x.okAt))===k)}}
function fcAbertos(k){return(meta.tasks||[]).filter(x=>!x.ok&&x.d&&x.d<=k).sort((a,c)=>a.d.localeCompare(c.d)||(a.at||0)-(c.at||0))}
function fcAbrir(){fcK=fcDia();const r=fcReg(fcK);fcAc={};fcH=r&&r.h!=null?r.h:null;fcE=r&&r.e!=null?r.e:1;
 fcR={fz:fcFeitos(fcK),ab:fcAbertos(fcK).map(x=>x.id)};fcStep=1;$('#dw').classList.remove('on');fcDesenha();$('#sh6').classList.add('on');try{localStorage.setItem('leo-fech-av',fcK)}catch{}
 const al=$('#al');if(al.classList.contains('fc-al'))al.classList.remove('on','fc-al')}
function fcFechar(){$('#sh6').classList.remove('on');fcAtalho()}
function fcIr(s){fcStep=s;fcDesenha();$('#sh6 .pan-sc').scrollTop=0;const p=$('#sh6 .pan');try{p.focus({preventScroll:true})}catch{}}
function fcDesenha(){const b=$('#fc-b'),ok=$('#fc-ok'),vt=$('#fc-vt'),no=$('#fc-no');b.replaceChildren();vt.hidden=fcStep===1;no.hidden=fcStep===4;vt.textContent='Voltar';vt.onclick=()=>fcIr(fcStep-1);no.textContent='Agora não';
 $('#fc-pn').textContent='Passo '+fcStep+' de 4';$$('#fc-pp .fc-pt i').forEach((x,i)=>x.classList.toggle('on',i<fcStep));
 $('#sh6 .pan').dataset.passo=fcStep;[fcFeitosV,fcAbertosV,fcComoV,fcAmanhaV][fcStep-1](b,ok)}
/* Passo 1 */
function fcFeitosV(b,ok){const F=fcR.fz,n=F.comp.length+F.tar.length+F.met.length;
 $('#fc-t').textContent=n?'Olha o que você fez hoje':'Um dia mais calmo';
 $('#fc-s').textContent=n?(n>=5?'Que dia! ':'')+'Cada coisa feita conta. Vale parar um segundo e reconhecer.':'Nem todo dia precisa ser cheio. Descansar e dar conta do básico também conta.';
 if(n){const ti=tiles([[String(F.comp.length),plural(F.comp.length,'compromisso','compromissos').replace(/^\d+ /,'')],[String(F.tar.length),F.tar.length===1?'tarefa feita':'tarefas feitas'],[String(F.met.length),F.met.length===1?'sessão de meta':'sessões de metas']].filter(x=>x[0]!=='0'));ti.classList.add('fc-ti');ti.style.setProperty('--n',ti.children.length);b.append(ti);
  const L=[...F.tar.map(x=>({t:x.t,s:'Tarefa concluída'})),...F.met.map(e=>({t:clean(e.t),s:'Meta · '+e.h})),...F.comp.map(e=>({t:clean(e.t)||e.t,s:e.h+(e.f&&e.f!=='24:00'?' – '+e.f:'')}))],w=h('ul','fc-l');w.setAttribute('aria-label','Feitos hoje');
  L.slice(0,8).forEach((x,i)=>{const r=h('li','pl-r fc-r fc-ok');r.style.animationDelay=Math.min(i,8)*.05+'s';const c=h('span','fc-ck');c.setAttribute('aria-hidden','true');const tx=h('div','pl-x');tx.append(h('b',0,x.t),h('small',0,x.s));r.append(c,tx);w.append(r)});
  if(L.length>8)w.append(h('li','pl-f','E mais '+plural(L.length-8,'coisa','coisas')+'.'));b.append(w);fcConfete()}
 else{const v=h('div','fc-vz');v.append(h('span','pl-em','🌱'),h('p',0,'Se fez algo que não estava na agenda, conta também. Amanhã é outro dia, e o Léo está junto.'));b.append(v)}
 ok.textContent='Continuar';ok.onclick=()=>fcIr(2)}
/* Passo 2 */
function fcAbertosV(b,ok){const T=fcR.ab.map(id=>(meta.tasks||[]).find(x=>x.id===id)).filter(Boolean),n=T.filter(x=>!fcAc[x.id]&&!x.ok).length;
 $('#fc-t').textContent=T.length?'O que ficou aberto':'Nada ficou aberto';
 $('#fc-s').textContent=T.length?'Sem culpa: escolha para onde cada coisa vai. Um toque resolve, e outro desfaz.':'Tudo em dia. Pode descansar a cabeça.';
 if(T.length){const w=h('ul','fc-l');w.setAttribute('aria-label','Tarefas abertas');T.forEach((x,i)=>w.append(fcLinha(x,i)));b.append(w);b.append(h('p','pl-f',plural(n,'tarefa ainda sem destino','tarefas ainda sem destino')+(n?'. O que você não escolher continua onde está.':'. Tudo resolvido.')))}
 else{const v=h('div','fc-vz');v.append(h('span','pl-em','✨'),h('p',0,'Nenhuma tarefa atrasada ou para hoje ficou pendente.'));b.append(v)}
 ok.textContent='Continuar';ok.onclick=()=>fcIr(3)}
const fcAmanha=()=>addD(fcK,1);
function fcQuando(d){return!d?'Sem prazo, sem pressa':d===fcAmanha()?'Vai para amanhã':'Vai para '+new Date(d+'T12:00').toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'short'}).replace(/\./g,'')}
function fcLinha(x,i){const r=h('li','pl-r fc-r fc-ab'),a=fcAc[x.id],tx=h('div','pl-x');r.dataset.id=x.id;if(i!=null)r.style.animationDelay=Math.min(i,8)*.05+'s';
 if(x.ok){tx.append(h('b',0,x.t),h('small',0,'Concluída'));r.classList.add('feito');r.append(tx);return r}
 if(a){r.classList.add('feito',a.tipo);tx.append(h('b',0,x.t),h('small',0,fcQuando(a.tipo==='so'?'':x.d)));const u=h('button','pl-d fc-un','Desfazer');u.setAttribute('aria-label','Desfazer: '+x.t);u.onclick=()=>fcDesfaz(x.id);r.append(tx,u);return r}
 tx.append(h('b',0,x.t),h('small',0,tdue(x.d,fcK)));if(x.d<fcK)r.classList.add('late');
 const bt=h('div','fc-bt');bt.setAttribute('role','group');bt.setAttribute('aria-label','Para onde vai “'+x.t+'”');
 const am=h('button','pl-d','Amanhã');am.onclick=()=>fcMove(x.id,'ad',fcAmanha());
 const od=h('label','pl-d fc-od more2'),di=h('input');od.append(h('span',0,'Outro dia'),di);di.type='date';di.min=addD(fcK,2);di.setAttribute('aria-label','Outro dia para “'+x.t+'”');di.onchange=()=>{if(di.value&&LEO_DATA.test(di.value)&&di.value>fcK)fcMove(x.id,'od',di.value)};
 const so=h('button','pl-d fc-so','Soltar');so.setAttribute('aria-label','Soltar: tirar o prazo de “'+x.t+'”');so.onclick=()=>fcMove(x.id,'so','');
 bt.append(am,od,so);r.append(tx,bt);return r}
function fcTroca(id,foco){const L=$('#fc-b .fc-l');if(!L)return;const r=L.querySelector('[data-id="'+CSS.escape(id)+'"]'),x=(meta.tasks||[]).find(y=>y.id===id);if(!r||!x)return;const n=fcLinha(x);n.style.animation='none';r.replaceWith(n);
 const p=$('#fc-b>.pl-f');if(p){const k=fcR.ab.map(i=>(meta.tasks||[]).find(y=>y.id===i)).filter(y=>y&&!y.ok&&!fcAc[y.id]).length;p.textContent=plural(k,'tarefa ainda sem destino','tarefas ainda sem destino')+(k?'. O que você não escolher continua onde está.':'. Tudo resolvido.')}
 const f=n.querySelector(foco);if(f)try{f.focus({preventScroll:true})}catch{}}
function fcMove(id,tipo,d){const o=(meta.tasks||[]).find(y=>y.id===id);if(!o)return;fcAc[id]={tipo,old:o.d};o.d=d;saveMeta();fcTroca(id,'.fc-un');
 toast(tipo==='so'?'“'+o.t+'” ficou sem prazo. Tudo bem.':'“'+o.t+'” '+fcQuando(d).toLowerCase())}
function fcDesfaz(id){const o=(meta.tasks||[]).find(y=>y.id===id),a=fcAc[id];if(!o||!a)return;o.d=a.old;delete fcAc[id];saveMeta();fcTroca(id,'.pl-d');toast('Desfeito')}
/* Passo 3 */
function fcGrupo(L,on,cb,cls,rot){const w=h('div','pl-ch '+cls);w.setAttribute('role','group');w.setAttribute('aria-label',rot);
 L.forEach((x,i)=>{const b=h('button');b.append(h('span','pl-em',x.e),h('b',0,x.t));if(x.s)b.append(h('small',0,x.s));b.setAttribute('aria-pressed',i===on);b.onclick=()=>{cb(i);w.querySelectorAll('button').forEach((y,j)=>y.setAttribute('aria-pressed',j===i))};w.append(b)});return w}
function fcComoV(b,ok){const t5=x=>{const e=h('h5',0,x);e.setAttribute('aria-level','3');return e};$('#fc-t').textContent='Como foi o seu dia?';$('#fc-s').textContent='Só para você acompanhar. Não existe resposta errada.';
 b.append(t5('Seu dia'),fcGrupo(FC_HU,fcH,i=>{fcH=i},'fc-hu','Como foi o seu dia'));
 b.append(t5('Energia prevista para amanhã'),fcGrupo(PL_EN,fcE,i=>{fcE=i},'pl-en','Energia prevista para amanhã'));
 b.append(h('p','pl-f','O Planejar meu dia já abre amanhã com essa energia.'));
 ok.textContent='Salvar e ver amanhã';ok.onclick=()=>{fcSalvar();fcIr(4)}}
function fcSalvar(){const F=fcR.fz,T=fcR.ab.map(id=>(meta.tasks||[]).find(x=>x.id===id)).filter(Boolean),A=Object.values(fcAc);
 const r={e:fcE,f:F.comp.length+F.tar.length+F.met.length,a:T.filter(x=>!x.ok&&!fcAc[x.id]).length,ad:A.filter(a=>a.tipo!=='so').length,so:A.filter(a=>a.tipo==='so').length,at:Date.now()};if(fcH!=null)r.h=fcH;
 meta.fech={...fcRegs(),[fcK]:r};meta.fech=leoLimpaFech(meta.fech);saveMeta();if(stack.includes('dash'))dashView()}
/* Passo 4 */
function fcSono(k){const z=night(k),meta8=Math.round((+P.meta||8)*60),am=addD(k,1),L=dayItems(am).filter(e=>e.h&&e.id!=='sono').sort(byH);let w=z.w,cedo=false;
 if(L.length&&mm(L[0].h)-45<w){w=Math.max(0,mm(L[0].h)-45);cedo=true}let s=Math.min(z.s,w+1440-meta8),tarde=false;const en=lastEnd(k);if(en!=null&&en+30>s){s=en+30;tarde=true}return{s,w,len:w+1440-s,cedo,tarde,L}}
function fcAmanhaV(b,ok){const am=fcAmanha(),S=fcSono(fcK),L=S.L,todos=vis(dayItems(am)),T=(meta.tasks||[]).filter(x=>!x.ok&&x.d===am),dn=dName(am).toLowerCase();
 $('#fc-t').textContent='Amanhã, '+dn;$('#fc-s').textContent=todos.length?'Aqui vai um resumo para você dormir tranquilo.':'Amanhã está livre por enquanto. Que tal planejar com calma?';
 b.append(tiles([[L.length?L[0].h:'—',L.length?'primeiro horário':'sem horário marcado'],[String(todos.length),todos.length===1?'compromisso':'compromissos'],[String(T.length),T.length===1?'tarefa':'tarefas'],[fm(S.s%1440),'para deitar']]));
 const w=h('div','fc-l fc-am');
 if(L.length){const e=L[0],r=h('div','pl-r fc-r');const hr=h('div','pl-h');hr.append(h('b',0,e.h),h('small',0,e.f&&e.f!=='24:00'?e.f:''));const tx=h('div','pl-x');tx.style.setProperty('--c',cc(e));tx.append(h('b',0,clean(e.t)||e.t),h('small',0,'Primeiro compromisso'+(L.length>1?' · depois mais '+(L.length-1):'')));r.append(hr,tx);w.append(r)}
 const agora=new Date(),nm=(agora.getHours()<4?1440:0)+agora.getHours()*60+agora.getMinutes(),pass=fcK===ymd(new Date())||agora.getHours()<4?nm>S.s:false;
 const sn=h('div','pl-r fc-r fc-sn'),hr=h('div','pl-h');hr.append(h('b',0,fm(S.s%1440)),h('small',0,fm(S.w)));const tx=h('div','pl-x');
 tx.append(h('b',0,'🌙 Hora de deitar'),h('small',0,(pass?'Já passou um pouquinho: deite assim que puder. ':'')+dur(S.len)+' de sono, acordando às '+fm(S.w)+(S.cedo?', a tempo do primeiro compromisso':'')+'.'+(S.tarde?' Hoje o último compromisso acaba tarde, então vale desacelerar logo depois.':'')));sn.append(hr,tx);w.append(sn);b.append(w);
 const pl=h('button','btn pl-go fc-pl');pl.innerHTML=`<span class='ico'><svg viewBox='0 0 24 24' aria-hidden='true'>${I.spark}</svg></span>`;pl.append(h('span',0,'Planejar amanhã agora'));
 pl.onclick=()=>{fcFechar();plAbrir(am,true)};b.append(pl);
 ok.textContent='Concluir';ok.onclick=()=>{fcFechar();toast('Dia fechado. Bom descanso! 🌙',3200)}}
/* Comemoração leve: alguns confetes que caem uma vez (nada com "menos animações" ou movimento reduzido) */
function fcConfete(){if(P.calmo||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const p=$('#sh6 .pan');p.querySelectorAll('.fc-cf').forEach(x=>x.remove());
 const c=h('div','fc-cf');c.setAttribute('aria-hidden','true');const C=['#ffb36b','#ff6fa8','#9b7bff','#4aa3ff','#2fb884','#e0ad2e'];
 for(let i=0;i<26;i++){const x=h('i');x.style.left=(4+Math.random()*92)+'%';x.style.background=C[i%C.length];x.style.animationDelay=(Math.random()*.35).toFixed(2)+'s';x.style.setProperty('--r',(Math.random()*720-360).toFixed(0)+'deg');x.style.setProperty('--x',(Math.random()*60-30).toFixed(0)+'px');if(i%3===0)x.classList.add('o');c.append(x)}
 p.append(c);setTimeout(()=>c.remove(),2200)}
/* Atalho na tela inicial (a partir das 19h) */
function fcAtalho(){const q=$('#qk .qf');if(!q)return;const n=new Date(),hr=n.getHours(),k=fcDia(),on=P.fech!==false&&(hr>=19||hr<4);q.hidden=!on;if(!on)return;
 const r=fcReg(k);q.classList.toggle('ok',!!r);$('#qf').textContent=r?'Dia fechado':'Fechar o dia';$('#qfs').textContent=r?'Rever':'2 minutos';q.setAttribute('aria-label',r?'Dia fechado. Rever':'Fechar o dia, 2 minutos')}
{const _r=render;render=function(){_r();try{fcAtalho()}catch{}}}
/* Convite dentro do app, no estilo dos avisos */
function fcConvite(){if(cvTrava())return;if(typeof ptConvite==='function'&&!ptConvite('fech'))return;if(P.fech===false||!$('#home').classList.contains('on'))return;const n=new Date(),k=ymd(n);if(n.getHours()<(+P.fh||21))return;
 let vi='';try{vi=localStorage.getItem('leo-fech-av')||''}catch{}if(vi===k||fcReg(k))return;if($('.sh.on')||$('#dw.on')||$('#al.on')||stack.length)return;
 try{localStorage.setItem('leo-fech-av',k)}catch{}
 const T='Vamos fechar o dia?',B='Dois minutinhos para ver o que você fez e deixar amanhã pronto.',al=$('#al');
 try{if(window.Notification&&Notification.permission==='granted'){const x=new Notification('Léo: '+T,{body:B,tag:'leo-fech'});x.onclick=()=>{try{window.focus()}catch{}fcAbrir();x.close()}}}catch{}
 $('#alt').textContent=T;$('#als').textContent=B;al.classList.remove('nv-al');al.classList.add('on','fc-al');chime();
 $('#alv').textContent='Vamos';$('#alv').onclick=()=>fcAbrir();al.onclick=e=>{if(!e.target.closest('#alv'))fcAbrir()};
 clearTimeout(avisar.t);avisar.t=setTimeout(()=>{al.classList.remove('on','fc-al');al.onclick=null},20000)}
setInterval(()=>{fcConvite();fcAtalho()},60000);setTimeout(fcConvite,45000);
/* Configurações */
{const _a=applyPrefs;applyPrefs=function(){_a();const c=$('#s-fech'),s=$('#s-fh');if(c)c.checked=P.fech!==false;if(s){s.value=String(P.fh||21);s.disabled=P.fech===false;s.closest('.it').classList.toggle('off',P.fech===false)}try{fcAtalho()}catch{}}}
$('#s-fech').onchange=e=>{P.fech=e.target.checked;savePrefs(true)};$('#s-fh').onchange=e=>{P.fh=+e.target.value;try{localStorage.removeItem('leo-fech-av')}catch{}savePrefs(true)};
$('#fc-no').onclick=fcFechar;$('#sh6').onclick=e=>{if(e.target.id==='sh6')fcFechar()};
$$('[data-fech]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();fcAbrir()}));
/* Dashboard: "Dias fechados" (sequência sem punição e humor da semana) */
function fcSeq(R,hj){let k=R[hj]?hj:addD(hj,-1),n=0;while(R[k]){n++;k=addD(k,-1)}return n}
function fcMelhor(R){let b=0,n=0,ant='';Object.keys(R).sort().forEach(k=>{n=ant&&addD(ant,1)===k?n+1:1;ant=k;if(n>b)b=n});return b}
function fcCard(){const G=$('#dash-b .db-g');if(!G)return;const R=fcRegs(),hj=fcDia(),seq=fcSeq(R,hj),tot30=Object.keys(R).filter(k=>k>addD(hj,-30)&&k<=hj).length,mel=fcMelhor(R),w0=wkStart(hj);
 const c=h('div','fc-db');
 if(!Object.keys(R).length){const v=dbVazio('Feche o dia à noite em 2 minutos: veja o que fez, ajeite o que ficou aberto e deixe amanhã pronto. Sua sequência aparece aqui.','Fechar o dia agora');v.querySelector('button').onclick=fcAbrir;c.append(v)}
 else{const sq=h('div','fc-sq');sq.append(h('b',0,String(seq)),h('span',0,seq===1?'dia seguido':'dias seguidos'),h('small',0,seq?(R[hj]?'Hoje já está fechado.':'Feche hoje para somar mais um.'):'Recomeçar é fácil: é só fechar hoje.'));
  const wk=h('div','fc-wk'),txt=[];
  for(let i=0;i<7;i++){const k=addD(w0,i),r=R[k],d=h('div','fc-d'+(k===hj?' hj':'')),p=h('i');if(r){p.classList.add('on');if(r.h!=null){p.style.setProperty('--c',FC_COR[r.h]);p.textContent=FC_HU[r.h].e}else p.classList.add('sem')}
   const nm=DB_SEM[i],q=r?(r.h!=null?FC_HU[r.h].t:'fechado'):'sem registro';d.dataset.tip=nm+': '+q;txt.push(nm+' '+q);d.append(p,h('small',0,nm.slice(0,1)));wk.append(d)}
  wk.setAttribute('role','img');wk.setAttribute('aria-label','Humor da semana: '+txt.join(', '));
  const rs=h('div','fc-rs');rs.append(h('span',0,plural(tot30,'dia fechado','dias fechados')+' em 30'),h('span',0,'Melhor sequência: '+mel));
  const bt=h('button','cap fc-go',R[hj]?'Rever o dia':'Fechar o dia');bt.onclick=fcAbrir;
  const col=h('div','fc-dir');col.append(wk,rs);c.append(sq,col,bt)}
 G.append(dbCard('Dias fechados','Sua sequência, sem cobrança',c,'db-fc','fc'))}
{const _d=dashView;dashView=function(){_d();try{fcCard()}catch{}}}
