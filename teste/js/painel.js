/* Painel lateral no computador (telas a partir de 1440 px): mini calendário do mês e os próximos compromissos.
   Ocupa o espaço que sobraria vazio ao lado da agenda. No celular e em telas menores ele fica escondido pelo CSS. */
let pnMes=null,pnSel='';
function painel(){const P0=$('#painel');if(!P0||!$('#home').classList.contains('on')||!matchMedia('(min-width:1440px)').matches)return;
 const today=ymd(new Date());if(!pnMes)pnMes=sel.slice(0,8)+'01';
 const d0=new Date(pnMes+'T12:00'),y=d0.getFullYear(),m=d0.getMonth();
 const cal=$('#pn-cal');cal.textContent='';
 const top=h('div','pn-top');const tt=h('b',0,cap(MES[m])+' '+y);
 const pv=h('button','ib sm');pv.setAttribute('aria-label','Mês anterior');pv.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I.back}</svg>`;pv.classList.add('ico');
 const nx=h('button','ib sm');nx.setAttribute('aria-label','Próximo mês');nx.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I.chev}</svg>`;nx.classList.add('ico');
 pv.onclick=()=>{pnMes=ymd(new Date(y,m-1,1));painel()};nx.onclick=()=>{pnMes=ymd(new Date(y,m+1,1));painel()};
 const nav=h('span','pn-nav');nav.append(pv,nx);top.append(tt,nav);cal.append(top);
 const g=h('div','pn-g');['D','S','T','Q','Q','S','S'].forEach(x=>g.append(h('small',0,x)));
 const first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate();
 for(let i=0;i<first;i++)g.append(h('i'));
 for(let i=1;i<=n;i++){const k=ymd(new Date(y,m,i)),b=h('button','pn-d'+(k===today?' hj':'')+(k===sel?' sel':''),String(i));
  if(vis(evOn(k)).length)b.classList.add('tem');b.setAttribute('aria-label',new Date(k+'T12:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long'}));
  b.onclick=()=>{dir=k===sel?0:k>sel?1:-1;sel=k;if(view!=='dia')view='dia';anim=1;grid.last=null;render()};g.append(b)}
 cal.append(g);
 const L=$('#pn-prox');L.textContent='';const it=[];
 for(let i=0;i<21&&it.length<8;i++){const k=addD(today,i);vis(evOn(k)).sort(byH).forEach(e=>{if(it.length<8&&!it.includes(e)&&!(k===today&&e.f&&mm(e.f)<new Date().getHours()*60+new Date().getMinutes()))it.push(e)})}
 if(!it.length)L.append(h('p','pn-vz','Nada marcado nas próximas semanas.'));
 it.forEach(e=>{const b=h('button','pn-it');b.style.setProperty('--cc',cc(e));
  const dd=e.d===today?'Hoje':e.d===addD(today,1)?'Amanhã':cap(new Date(e.d+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,''));
  b.append(h('span','pn-q',dd+(e.h?' · '+e.h:'')),h('b',0,clean(e.t)||e.t));b.onclick=()=>{dir=e.d===sel?0:e.d>sel?1:-1;sel=e.d;view='dia';anim=1;grid.last=null;render()};L.append(b)});
 const pend=(meta.tasks||[]).filter(t=>!t.ok);$('#pn-tar').textContent=pend.length?plural(pend.length,'tarefa pendente','tarefas pendentes'):'Nenhuma tarefa pendente'}
{const _render=render;render=function(){_render();try{if(sel!==pnSel){pnSel=sel;pnMes=sel.slice(0,8)+'01'}painel()}catch{}}}
try{matchMedia('(min-width:1440px)').addEventListener('change',()=>painel())}catch{}
