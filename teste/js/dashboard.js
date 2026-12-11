/* Dashboard: números e gráficos de tudo que o Léo guarda (agenda, sono, metas, tarefas).
   Tudo calculado aqui no aparelho, a partir dos mesmos dados da agenda. Gráficos em HTML simples (barras),
   com dica ao passar o mouse ou tocar, e uma tabela escondida para leitores de tela. */
const DB_SEM=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
function dbMin(e){if(!e.h)return 0;const s0=mm(e.h),f=e.f==='24:00'?1440:e.f?mm(e.f):s0+60;return f>=s0?f-s0:f+1440-s0}
function dbHoras(m){m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?(h+'h'+(r?String(r).padStart(2,'0'):'')):r+' min'}
function dbSono(n){if(!n)return 0;return (mm(n.b)-mm(n.a)+1440)%1440}
function dbCat(e){const c=[...(e.t||'')][0];return CAT[c]||(e.g?'Metas':'Outros')}
/* semana atual: minutos marcados por dia (sem o bloco de sono) */
function dbSemana(){const w0=wkStart(ymd(new Date()));return DB_SEM.map((n,i)=>{const k=addD(w0,i),L=vis(evOn(k));return{k,n,min:L.reduce((a,e)=>a+dbMin(e),0),qt:L.length}})}
function dbTip(el,txt){el.dataset.tip=txt;el.setAttribute('aria-label',txt);if(el.tagName==='DIV')el.setAttribute('role','img');el.tabIndex=0}
/* barras verticais com eixo (0, metade, topo em horas), valor em cima das barras e linha de meta opcional */
function dbBarras(D,o){o=o||{};let max=Math.max(o.meta||0,...D.map(d=>d.v),1);if(!o.cru)max=Math.max(60,Math.ceil(max/60)*60);
 const w=h('div','ch'+(o.cls?' '+o.cls:'')),y=h('div','ch-y'),pl=h('div','ch-p');
 if(!o.cru)[max,max/2,0].forEach(v=>y.append(h('span',0,v?dbHoras(v):'0')));
 [0,50,100].forEach(p=>{const g=h('i','ch-gl');g.style.setProperty('--p',p+'%');pl.append(g)});
 if(o.meta){const l=h('i','ch-meta');l.style.setProperty('--p',(o.meta/max*100).toFixed(2)+'%');l.append(h('span',0,o.metaTxt||''));pl.append(l)}
 const cols=h('div','ch-cs');
 D.forEach(d=>{const c=h('div','ch-c'+(d.hj?' hj':'')),t=h('div','ch-t'),b=h('i','ch-b'+(d.fora?' fora':''));b.style.setProperty('--p',(d.v/max*100).toFixed(2)+'%');if(!d.v)b.classList.add('zero');
  if(d.v&&d.lb)b.append(h('em',0,d.lb));t.append(b);c.append(t,h('small',0,d.n));dbTip(c,d.tip);cols.append(c)});
 pl.append(cols);w.append(y,pl);
 const sw=h('div','sr'),tb=h('table'),tr=h('tr');D.forEach(d=>tr.append(h('td',0,d.n+': '+d.tip)));tb.append(tr);sw.append(tb);w.append(sw);return w}
function dbAnel(p,val,rot,sub,cor,ic){const r=h('div','rg');const a=h('div','rg-a');a.style.setProperty('--p',Math.max(0,Math.min(100,p||0)).toFixed(1));a.style.setProperty('--c',cor);
 const c=h('span','rg-c');if(ic){const i=h('i');i.dataset.i=ic;i.classList.add('ico');i.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I[ic]||''}</svg>`;c.append(i)}c.append(h('b',0,val));a.append(c);
 r.append(a,h('strong',0,rot),h('small',0,sub));dbTip(r,rot+': '+val+' ('+sub+')');return r}
function dbRosca(L){const w=h('div','dn'),tot=L.reduce((a,x)=>a+x.v,0)||1;let acc=0;const seg=L.map(x=>{const a0=acc/tot*360;acc+=x.v;return x.cor+' '+a0.toFixed(2)+'deg '+(acc/tot*360).toFixed(2)+'deg'});
 const r=h('div','dn-r');r.style.setProperty('--g','conic-gradient('+seg.join(',')+')');const c=h('span','dn-c');c.append(h('b',0,dbHoras(tot)),h('small',0,'no total'));r.append(c);
 const lg=h('ul','dn-l');L.forEach(x=>{const li=h('li');li.style.setProperty('--cc',x.cor);li.append(h('i'),h('span',0,x.n),h('b',0,dbHoras(x.v)),h('small',0,Math.round(x.v/tot*100)+'%'));dbTip(li,x.n+': '+dbHoras(x.v)+' ('+Math.round(x.v/tot*100)+'%)');lg.append(li)});
 w.append(r,lg);return w}
function dbCard(tit,sub,corpo,cls,ic){const c=h('section','db-c'+(cls?' '+cls:''));const hd=h('div','db-h');if(ic){const i=h('i','db-ic');i.dataset.i=ic;i.classList.add('ico');i.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I[ic]||''}</svg>`;hd.append(i)}
 const t=h('div');t.append(h('h4',0,tit));if(sub)t.append(h('p','db-s',sub));hd.append(t);c.append(hd,corpo);return c}
function dbVazio(txt,bt,pg){const d=h('div','db-vz');d.append(h('p',0,txt));if(bt){const b=h('button','cap',bt);b.onclick=()=>go(pg);d.append(b)}return d}
function dashView(){const B=$('#dash-b');if(!B)return;B.textContent='';const hj=ymd(new Date());
 const S=dbSemana(),minSem=S.reduce((a,d)=>a+d.min,0),qtSem=S.reduce((a,d)=>a+d.qt,0),pico=S.reduce((a,d)=>d.min>a.min?d:a,S[0]);
 const noites=[];for(let i=13;i>=0;i--){const k=addD(hj,-i);noites.push({k,m:dbSono((meta.sono||{})[k])})}
 const reg=noites.filter(n=>n.m),med=reg.length?reg.reduce((a,n)=>a+n.m,0)/reg.length:0,alvo=(+P.meta||8)*60;
 const T=meta.tasks||[],ok=T.filter(t=>t.ok).length;
 const GL=(meta.goals||[]).filter(g=>!g.pz);let gd=0,gt=0;GL.forEach(g=>{gd+=Math.min(gStats(g).wk,+g.n||3);gt+=+g.n||3});
 const w0=S[0].k,w6=S[6].k,f=k=>new Date(k+'T12:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long'});
 /* destaque da semana */
 const hero=h('section','db-hero'),ht=h('div','db-ht');
 ht.append(h('span','db-k','Semana de '+f(w0).replace(/ de .*/,'')+' a '+f(w6)),h('b','db-big',minSem?dbHoras(minSem):'Semana livre'),
  h('p','db-hs',minSem?plural(qtSem,'compromisso marcado','compromissos marcados')+' · dia mais cheio: '+DB_SEM[S.indexOf(pico)].toLowerCase()+' ('+dbHoras(pico.min)+')':'Nada marcado ainda. Que tal planejar a semana?'));
 const rs=h('div','db-rgs');
 rs.append(dbAnel(med?med/alvo*100:0,med?dbHoras(med):'—','Sono',med?'média de '+plural(reg.length,'noite','noites')+' · meta '+dbHoras(alvo):'sem registros','#8a7cf5','moon'),
  dbAnel(gt?gd/gt*100:0,gt?gd+'/'+gt:'—','Metas',gt?'sessões nesta semana':'nenhuma meta','#2fb884','target'),
  dbAnel(T.length?ok/T.length*100:0,T.length?ok+'/'+T.length:'—','Tarefas',T.length?plural(T.length-ok,'pendente','pendentes'):'nenhuma tarefa','var(--a2)','tasks'));
 hero.append(ht,rs);B.append(hero);
 const gr=h('div','db-g');
 gr.append(dbCard('Horas marcadas por dia','Esta semana, sem contar o sono',dbBarras(S.map(d=>({n:d.n,v:d.min,hj:d.k===hj,lb:d.min?dbHoras(d.min):'',tip:d.min?dbHoras(d.min)+' em '+plural(d.qt,'compromisso','compromissos'):'Dia livre'}))),'db-hd','cal'));
 gr.append(dbCard('Sono','Últimas 2 semanas · a linha tracejada é a sua meta',reg.length?dbBarras(noites.map(n=>({n:String(+n.k.slice(8)),v:n.m,hj:n.k===hj,fora:n.m&&n.m<alvo,tip:n.m?dbHoras(n.m)+' de sono'+(n.m<alvo?' (abaixo da meta)':''):'Sem registro'})),{meta:alvo,metaTxt:'meta '+dbHoras(alvo),cls:'ch-sono'}):dbVazio('Ainda não há noites registradas. Anote quando deitou e acordou para ver seu sono aqui.','Registrar sono','sono'),'db-so','moon'));
 const cat={};for(let i=-7;i<30;i++){const k=addD(hj,-i);vis(evOn(k)).forEach(e=>{const c=dbCat(e);cat[c]=(cat[c]||0)+dbMin(e)})}
 const CL=Object.entries(cat).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),top5=CL.slice(0,5),resto=CL.slice(5).reduce((a,x)=>a+x[1],0);if(resto)top5.push(['Outros',resto]);
 gr.append(dbCard('Onde vai o seu tempo','Dos últimos 30 dias até a próxima semana',top5.length?dbRosca(top5.map(([n,v])=>({n,v,cor:CC[n]||(n==='Metas'?'#2fb884':'#8b93a7')}))):dbVazio('Nenhum compromisso com horário nesse período.','Novo compromisso','hoje'),'db-ca','spark'));
 let mt;if(GL.length){mt=h('div','gl');GL.forEach(g=>{const n=+g.n||3,fz=Math.min(gStats(g).wk,n),r=h('div','gl-r'+(fz>=n?' ok':''));const bx=h('span','gl-e',g.em||'🎯'),tx=h('div','gl-x'),tr=h('div','hb-t'),bb=h('i','hb-b');bb.style.setProperty('--p',(fz/n*100).toFixed(1)+'%');tr.append(bb);tx.append(h('b',0,g.t),tr);{const nx=gStats(g).next[0],t0=ymd(new Date());if(nx)tx.append(h('small','gl-n','Próxima: '+(nx.d===t0?'hoje':nx.d===addD(t0,1)?'amanhã':new Date(nx.d+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'numeric'}).replace('.',''))+(nx.h?' às '+nx.h:'')))}r.append(bx,tx,h('strong',0,fz+'/'+n));dbTip(r,g.t+': '+fz+' de '+n+' sessões nesta semana');mt.append(r)});const lk=h('button','pn-lk db-lk','Ver minhas metas');lk.onclick=()=>go('metas');mt.append(lk)}
 else mt=dbVazio('Você ainda não tem metas. Diga o que quer conquistar e o Léo acha o tempo na sua semana.','Criar meta','metas');
 gr.append(dbCard('Metas nesta semana','Sessões feitas de quantas planejadas',mt,'db-me','target'));
 B.append(gr)}
/* tooltip único para os gráficos */
{const tip=h('div','db-tip');tip.setAttribute('aria-hidden','true');document.body.append(tip);
 const show=el=>{const r=el.getBoundingClientRect();tip.textContent=el.dataset.tip;tip.classList.add('on');const tw=tip.offsetWidth;tip.style.setProperty('--x',Math.max(8,Math.min(innerWidth-tw-8,r.left+r.width/2-tw/2))+'px');tip.style.setProperty('--y',Math.max(8,r.top-tip.offsetHeight-8)+'px')};
 const hide=()=>tip.classList.remove('on');
 document.addEventListener('pointerover',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');el?show(el):hide()});
 document.addEventListener('focusin',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');el?show(el):hide()});
 document.addEventListener('scroll',hide,true)}
/* resumo da semana no painel lateral (computador) */
function dbMini(){const W=$('#pn-sem');if(!W)return;W.textContent='';const S=dbSemana(),hj=ymd(new Date()),tot=S.reduce((a,d)=>a+d.min,0);
 const t=h('div','pn-top');t.append(h('b',0,'Sua semana'),h('span','pn-q',tot?dbHoras(tot)+' marcadas':'Semana livre'));W.append(t);
 W.append(dbBarras(S.map(d=>({n:d.n.slice(0,1),v:d.min,hj:d.k===hj,tip:d.n+': '+(d.min?dbHoras(d.min):'livre')})),{cls:'ch-mini'}));
 const a=h('button','pn-lk','Abrir dashboard');a.onclick=()=>go('dash');W.append(a)}
{const _p=painel;painel=function(){_p();try{if(matchMedia('(min-width:1440px)').matches&&$('#home').classList.contains('on'))dbMini()}catch{}}}
