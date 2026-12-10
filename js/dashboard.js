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
function dbTip(el,txt){el.dataset.tip=txt;el.setAttribute('aria-label',txt);el.tabIndex=0}
function dbBarras(D,o){o=o||{};const max=Math.max(o.meta||0,...D.map(d=>d.v),1),w=h('div','ch'+(o.cls?' '+o.cls:''));
 if(o.meta){const l=h('i','ch-meta');l.style.setProperty('--p',(o.meta/max*100).toFixed(2)+'%');l.append(h('span',0,o.metaTxt||''));w.append(l)}
 D.forEach(d=>{const c=h('div','ch-c'+(d.hj?' hj':'')),t=h('div','ch-t'),b=h('i','ch-b'+(d.fora?' fora':''));b.style.setProperty('--p',(d.v/max*100).toFixed(2)+'%');if(!d.v)b.classList.add('zero');
  t.append(b);c.append(t,h('small',0,d.n));dbTip(c,d.tip);w.append(c)});
 const tb=h('table','sr');const tr=h('tr');D.forEach(d=>tr.append(h('td',0,d.n+': '+d.tip)));tb.append(tr);w.append(tb);return w}
function dbLinhas(D,max){const w=h('div','hb');D.forEach(d=>{const r=h('div','hb-r'),t=h('div','hb-t'),b=h('i','hb-b');b.style.setProperty('--p',(d.v/(max||1)*100).toFixed(2)+'%');if(d.cor)b.style.setProperty('--cc',d.cor);
 t.append(b);r.append(h('span','hb-n',d.n),t,h('b','hb-v',d.txt));dbTip(r,d.n+': '+d.txt);w.append(r)});return w}
function dbCard(tit,sub,corpo,cls){const c=h('section','db-c'+(cls?' '+cls:''));c.append(h('h4',0,tit));if(sub)c.append(h('p','db-s',sub));c.append(corpo);return c}
function dbStat(v,l,s){const d=h('div','db-n');d.append(h('b',0,v),h('span',0,l));if(s)d.append(h('small',0,s));return d}
function dashView(){const B=$('#dash-b');if(!B)return;B.textContent='';const hj=ymd(new Date());
 const S=dbSemana(),minSem=S.reduce((a,d)=>a+d.min,0),qtSem=S.reduce((a,d)=>a+d.qt,0);
 const noites=[];for(let i=13;i>=0;i--){const k=addD(hj,-i);noites.push({k,m:dbSono((meta.sono||{})[k])})}
 const reg=noites.filter(n=>n.m),med=reg.length?reg.reduce((a,n)=>a+n.m,0)/reg.length:0,alvo=(+P.meta||8)*60;
 const T=meta.tasks||[],ok=T.filter(t=>t.ok).length;
 const GL=(meta.goals||[]).filter(g=>!g.pz);let gd=0,gt=0;GL.forEach(g=>{gd+=Math.min(gStats(g).wk,+g.n||3);gt+=+g.n||3});
 /* números do topo */
 const top=h('div','db-top');
 top.append(dbStat(String(qtSem),qtSem===1?'compromisso nesta semana':'compromissos nesta semana',minSem?dbHoras(minSem)+' marcadas':'Semana livre'),
  dbStat(med?dbHoras(med):'—','sono médio',reg.length?(med>=alvo?'Dentro da meta de ':'Abaixo da meta de ')+dbHoras(alvo):'Registre suas noites na página Sono'),
  dbStat(gt?gd+'/'+gt:'—','sessões de metas',gt?'nesta semana':'Crie uma meta para acompanhar'),
  dbStat(T.length?ok+'/'+T.length:'—','tarefas concluídas',T.length?plural(T.length-ok,'pendente','pendentes'):'Nenhuma tarefa ainda'));
 B.append(top);
 const gr=h('div','db-g');
 gr.append(dbCard('Horas marcadas por dia','Esta semana, sem contar o sono',dbBarras(S.map(d=>({n:d.n,v:d.min,hj:d.k===hj,tip:d.min?dbHoras(d.min)+' em '+plural(d.qt,'compromisso','compromissos'):'Dia livre'})))));
 gr.append(dbCard('Sono nas últimas 2 semanas','Horas por noite. A linha tracejada é a sua meta; as barras mais apagadas ficaram abaixo dela',reg.length?dbBarras(noites.map(n=>({n:String(+n.k.slice(8)),v:n.m,hj:n.k===hj,fora:n.m&&n.m<alvo,tip:n.m?dbHoras(n.m)+' de sono':'Sem registro'})),{meta:alvo,metaTxt:'Meta '+dbHoras(alvo),cls:'ch-sono'}):h('p','db-vz','Ainda não há noites registradas. Abra a página Sono e anote quando deitou e acordou.')));
 /* categorias nos últimos 30 dias */
 const cat={};for(let i=-7;i<30;i++){const k=addD(hj,-i);vis(evOn(k)).forEach(e=>{const c=dbCat(e);cat[c]=(cat[c]||0)+dbMin(e)})}
 const CL=Object.entries(cat).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,6),cmax=CL.length?CL[0][1]:1;
 gr.append(dbCard('Onde vai o seu tempo','Horas por categoria, dos últimos 30 dias até a próxima semana',CL.length?dbLinhas(CL.map(([n,v])=>({n,v,txt:dbHoras(v),cor:CC[n]||'var(--a2)'})),cmax):h('p','db-vz','Nenhum compromisso com horário nesse período.')));
 /* metas */
 gr.append(dbCard('Metas nesta semana','Sessões feitas de quantas planejadas',GL.length?dbLinhas(GL.map(g=>{const n=+g.n||3,f=Math.min(gStats(g).wk,n);return{n:(g.em?g.em+' ':'')+g.t,v:f/n,txt:f+'/'+n,cor:f>=n?'#34c759':'var(--a2)'}}),1):h('p','db-vz','Você ainda não tem metas. Crie uma em Metas e o Léo acha o tempo na sua semana.')));
 B.append(gr)}
/* tooltip único para os gráficos */
{const tip=h('div','db-tip');tip.setAttribute('role','tooltip');document.body.append(tip);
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
