let tdue0='';
function tdue(d,today){if(!d)return'Sem prazo';if(d===today)return'Para hoje';if(d===addD(today,1))return'Para amanhã';const s=new Date(d+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'');return d<today?'Atrasada, era para '+s:'Para '+s}
function tarView(){const b=$('#tar-b'),today=ymd(new Date()),T=meta.tasks||[];b.replaceChildren();
 const pend=T.filter(x=>!x.ok),dn=T.filter(x=>x.ok&&x.okAt&&ymd(new Date(x.okAt))===today).length;
 b.append(h('p','src',(pend.length?plural(pend.length,'tarefa pendente','tarefas pendentes'):'Tudo em dia')+(dn?', '+plural(dn,'concluída','concluídas')+' hoje':'')+'.'));
 const f=h('div','tk-new gx'),inp=h('input'),ch=h('div','chips'),O=[['','Sem prazo'],[today,'Hoje'],[addD(today,1),'Amanhã']],lb=h('label','dc tk-dl more2'),di=h('input'),add=h('button','btn pri','Adicionar tarefa');
 inp.type='text';inp.maxLength=120;inp.placeholder='Ex: trabalho de história';inp.setAttribute('aria-label','Nova tarefa');
 const paintC=()=>{ch.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.d===tdue0));const cus=!!tdue0&&!O.some(o=>o[0]===tdue0);lb.classList.toggle('on',cus);lb.querySelector('b').textContent=cus?cap(new Date(tdue0+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'numeric'}).replace(/\./g,'')):'…'};
 O.forEach(([d,l])=>{const x=h('button',0,l);x.dataset.d=d;x.onclick=()=>{tdue0=d;paintC()};ch.append(x)});
 di.type='date';di.min=today;di.setAttribute('aria-label','Escolher outra data');di.onchange=()=>{if(di.value){tdue0=di.value;paintC()}};lb.append(h('small',0,'Outra data'),h('b',0,'…'),di);ch.append(lb);
 const save=()=>{const t=inp.value.trim();if(!t){inp.focus();return toast('Escreva a tarefa primeiro')}meta.tasks=[...(meta.tasks||[]),{id:uid(),t,d:tdue0,ok:false,at:Date.now()}];saveMeta();toast('Tarefa adicionada');tarView();const ni=$('#tar-b input[type=text]');if(ni&&matchMedia('(hover:hover)').matches)ni.focus()};
 add.onclick=save;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save()}};f.append(inp,ch,add);b.append(f);paintC();
 if(pend.length){const pl=h('button','btn pl-go');pl.innerHTML=`<span class='ico'><svg viewBox='0 0 24 24' aria-hidden='true'>${I.spark}</svg></span>`;pl.append(h('span',0,'Planejar meu dia'));pl.onclick=plAbrir;b.append(pl)}
 let i=0;[['Atrasadas',pend.filter(x=>x.d&&x.d<today)],['Hoje',pend.filter(x=>x.d===today)],['Próximas',pend.filter(x=>x.d>today)],['Sem prazo',pend.filter(x=>!x.d)]].forEach(([n,L])=>{if(!L.length)return;L.sort((a,c)=>(a.d||'').localeCompare(c.d||'')||a.at-c.at);b.append(h('h4',0,n));const w=h('div','tk-l');L.forEach(x=>w.append(tkRow(x,today,i++)));b.append(w)});
 if(!T.length)b.append(h('p','src','Anote trabalhos, matéria para estudar e coisas para resolver. As tarefas com prazo aparecem na agenda do dia.'));
 const D=T.filter(x=>x.ok).sort((a,c)=>(c.okAt||0)-(a.okAt||0));
 if(D.length){b.append(h('h4',0,'Concluídas'));const w=h('div','tk-l');D.slice(0,15).forEach(x=>w.append(tkRow(x,today,i++)));b.append(w);const cl=h('button','btn ghost','Limpar concluídas');cl.onclick=()=>scope('Apagar '+plural(D.length,'tarefa concluída','tarefas concluídas')+'?','Apagar',()=>{meta.tasks=(meta.tasks||[]).filter(x=>!x.ok);saveMeta();tarView()});b.append(cl)}}
function tkRow(x,today,i){const r=h('div','tk gx'+(x.ok?' ok':'')+(!x.ok&&x.d&&x.d<today?' late':''));r.style.animationDelay=Math.min(i,12)*.03+'s';
 const c=h('button','tk-c');c.setAttribute('aria-label',x.ok?'Marcar como pendente':'Concluir tarefa');c.setAttribute('aria-pressed',!!x.ok);
 c.onclick=()=>{const o=(meta.tasks||[]).find(y=>y.id===x.id);if(!o)return;o.ok=!o.ok;o.okAt=o.ok?Date.now():0;r.classList.toggle('ok',o.ok);if(o.ok)try{navigator.vibrate&&navigator.vibrate(18)}catch{}saveMeta();setTimeout(tarView,420)};
 const t=h('div','tk-t');t.append(h('b',0,x.t),h('small',0,x.ok?'Concluída':tdue(x.d,today)));
 const dl=h('button','tk-x');dl.setAttribute('aria-label','Apagar tarefa');dl.innerHTML=`<span class='ico'><svg viewBox='0 0 24 24' aria-hidden='true'>${I.x}</svg></span>`;dl.onclick=()=>scope('Apagar “'+x.t+'”?','Apagar',()=>{meta.tasks=(meta.tasks||[]).filter(y=>y.id!==x.id);saveMeta();tarView()});
 r.append(c,t,dl);return r}
