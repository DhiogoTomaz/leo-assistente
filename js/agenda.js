function render(){if(typeof lnPedir==='function')lnPedir();if(typeof avPedir==='function')avPedir();if(!$('#home').classList.contains('on'))return;const n=new Date(),hr=n.getHours(),today=ymd(n),sd=new Date(sel+'T12:00'),y=sd.getFullYear(),m=sd.getMonth();
 $('#hi').textContent=(hr<5||hr>=18?'Boa noite':hr<12?'Bom dia':'Boa tarde')+',';
 const V=['dia','semana','mes','ano'];$('#vw').style.setProperty('--i',V.indexOf(view));$$('#vw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view));
 let t='',s='',cur=false;const cnt=(a,b)=>Object.values(occ(a,b)).reduce((x,y)=>x+y,0);
 if(view==='dia'){const L=vis(dayItems(sel));t=sel===today?'Hoje':cap(sd.toLocaleDateString('pt-BR',{weekday:'long'}));s=sd.getDate()+' de '+MES[m]+', '+(ferDia(sel).length?ferDia(sel)[0].t:L.length?plural(L.length,'compromisso','compromissos'):'dia livre');cur=sel===today}
 else if(view==='semana'){const a=wkStart(sel),A=new Date(a+'T12:00'),B=new Date(addD(a,6)+'T12:00');t=A.getMonth()===B.getMonth()?A.getDate()+' a '+B.getDate()+' de '+MES[B.getMonth()]:A.getDate()+' '+MES[A.getMonth()].slice(0,3)+' a '+B.getDate()+' '+MES[B.getMonth()].slice(0,3);const c=cnt(a,addD(a,6));s=B.getFullYear()+', '+(c?plural(c,'compromisso marcado','compromissos marcados'):'só a rotina');cur=wkStart(today)===a}
 else if(view==='mes'){const p=y+'-'+String(m+1).padStart(2,'0'),c=cnt(p+'-01',ymd(new Date(y,m+1,0)));t=cap(MES[m]);s=y+', '+(c?plural(c,'compromisso marcado','compromissos marcados'):'só a rotina');cur=today.startsWith(p)}
 else{const c=cnt(y+'-01-01',y+'-12-31');t=String(y);s=c?plural(c,'compromisso marcado','compromissos marcados'):'Nenhum compromisso marcado ainda';cur=today.startsWith(y+'-')}
 $('#ptl').textContent=t;$('#hdc').textContent=t;$('#pts').textContent=s;$('#hj').hidden=cur;$('#qk').hidden=view!=='dia';$('#qs').textContent=dur(night(sel).len);{const tp=(meta.tasks||[]).filter(x=>!x.ok).length;$('#qt').textContent=tp?plural(tp,'pendente','pendentes'):'Em dia'}{const w=gWeekTxt();$('#qm').textContent=w?'Metas '+w:'Criar meta'}
 let nx='';if(view==='dia'&&sel===today){const nm=hr*60+n.getMinutes(),up=dayItems(sel).filter(e=>e.h&&mm(e.h)>nm).sort((a,b)=>mm(a.h)-mm(b.h))[0];if(up)nx='Próximo '+up.h+' · '+clean(up.t)}$('#nx').textContent=nx;
 const ds=$('#days');ds.hidden=view!=='dia';ds.classList.toggle('still',!anim);
 if(view==='dia'){ds.replaceChildren();const a=wkStart(sel);for(let i=0;i<7;i++){const k=addD(a,i),d=new Date(k+'T12:00'),b=h('button','d'+(k===sel?' a':'')+(k===today?' t':''));b.style.animationDelay=i*.035+'s';
  b.append(h('small',0,d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')),h('b',0,d.getDate()));if(evOn(k).length)b.append(h('i'));b.onclick=()=>{if(k===sel)return;dir=k>sel?1:-1;sel=k;anim=1;grid.last=null;render()};ds.append(b)}}
 const l=$('#list'),st=l.scrollTop;l.replaceChildren();l.classList.toggle('still',!anim);
 if(anim){$('#home').classList.remove('mn');l.classList.remove('in','l','r');void l.offsetWidth;l.classList.add('in');if(dir)l.classList.add(dir>0?'r':'l')}
 if(view==='dia'){const L=dayItems(sel),t0=ymd(new Date()),PT=new Set(evOn(sel).filter(e=>e.tk).map(e=>e.tk)),TK=(meta.tasks||[]).filter(x=>!x.ok&&!PT.has(x.id)&&x.d&&(x.d===sel||(sel===t0&&x.d<t0)));ferDia(sel).forEach(x=>l.append(ferTag(x)));TK.forEach(x=>{const c=h('button','chip tkc',(x.d<sel?'⏰ ':'📋 ')+x.t);c.onclick=()=>go('tar');l.append(c)});grid(L,l,st,!L.some(e=>!e.r)&&!TK.length)}
 else{if(view==='semana')weekView(l);else if(view==='mes')monthView(l);else yearView(l);l.scrollTop=anim?0:st}
 anim=0;dir=0;setTimeout(gKeep,0)}
function rowOf(e,btn,k){const r=h(btn?'button':'div','row'),dt=h('i');dt.style.setProperty('--c',cc(e));r.append(h('time',0,e.h||'—'),dt,h('span',0,clean(e.t)));if(varios(e))r.append(h('small','rdias',diaDe(e,k||sel)));if(btn)r.onclick=()=>openSheet(true,e);return r}
function weekView(l){const a=wkStart(sel),n=new Date(),today=ymd(n),nm=n.getHours()*60+n.getMinutes(),w=h('div','wk');
 for(let i=0;i<7;i++){const k=addD(a,i),d=new Date(k+'T12:00'),L=dayItems(k),c=h('button','wd'+(k===today?' t':''));c.style.animationDelay=i*.05+'s';
  const hd=h('div','wd-h');hd.append(h('b',0,k===today?'Hoje':cap(d.toLocaleDateString('pt-BR',{weekday:'long'}))),h('span',0,d.getDate()+' de '+MES[d.getMonth()].slice(0,3)));
  const fr=h('div','fers');ferDia(k).forEach(x=>fr.append(ferTag(x)));if(fr.firstChild)c.classList.add('ferd');
  const bar=h('div','bar');L.filter(e=>e.h).forEach(e=>{const s=mm(e.h),f=Math.min(e.f?mm(e.f):s+60,1440),x=h('i');x.style.left=s/14.4+'%';x.style.width=Math.max((f-s)/14.4,.8)+'%';x.style.setProperty('--c',cc(e));bar.append(x)});
  if(k===today){const x=h('i','nw');x.style.left=nm/14.4+'%';bar.append(x)}
  const V=vis(L).sort(byH),ls=h('div','wd-l');V.slice(0,4).forEach(e=>ls.append(rowOf(e,0,k)));if(V.length>4)ls.append(h('span','more','+ '+(V.length-4)+' mais'));if(!V.length)ls.append(h('span','more','Dia livre'));
  c.append(hd);if(fr.firstChild)c.append(fr);c.append(bar,ls);c.onclick=()=>{sel=k;setView('dia')};w.append(c)}
 l.append(w)}
function monthView(l){const sd=new Date(sel+'T12:00'),y=sd.getFullYear(),m=sd.getMonth(),f=new Date(y,m,1).getDay(),dim=new Date(y,m+1,0).getDate(),cells=Math.ceil((f+dim)/7)*7,today=ymd(new Date());
 const box=h('div','mo'),wh=h('div','mo-w');['D','S','T','Q','Q','S','S'].forEach(x=>wh.append(h('span',0,x)));const g=h('div','mo-g');
 for(let i=0;i<cells;i++){const d=new Date(y,m,1-f+i),k=ymd(d),out=d.getMonth()!==m,FR=out?[]:ferDia(k),b=h('button','mc'+(out?' o':'')+(FR.some(x=>x.k==='n')?' fn':FR.some(x=>x.k==='p')?' fp':'')+(k===today?' t':'')+(k===sel?' a':''));b.style.animationDelay=i*.008+'s';b.setAttribute('aria-label',[d.toLocaleDateString('pt-BR',{day:'numeric',month:'long'}),...FR.map(x=>x.t)].join(', '));
  const DE=evOn(k),dots=h('span','dots');b.style.gridArea=(i/7|0)+1+'/'+(i%7+1);[...new Set(DE.filter(e=>!varios(e)).map(cc))].slice(0,3).forEach(c=>{const x=h('i');x.style.setProperty('--c',c);dots.append(x)});b.append(h('b',0,d.getDate()),dots);
  b.onclick=()=>{if(k===sel){setView('dia');return}if(out){dir=k>sel?1:-1;anim=1}sel=k;render()};g.append(b)}
 const K0=ymd(new Date(y,m,1-f)),KF=addD(K0,cells-1);ev.filter(e=>varios(e)&&e.d<=KF&&e.ate>=K0).forEach(e=>{const A=e.d<K0?0:nDias(K0,e.d)-1,B=e.ate>KF?cells-1:nDias(K0,e.ate)-1;
  for(let r=A/7|0;r<=(B/7|0);r++){const x=h('i','fx'+(r===(A/7|0)&&e.d>=K0?' i':'')+(r===(B/7|0)&&e.ate<=KF?' f':''));x.style.setProperty('--c',cc(e));x.style.gridArea=r+1+'/'+((r===(A/7|0)?A%7:0)+1)+'/'+(r+2)+'/'+((r===(B/7|0)?B%7:6)+2);g.prepend(x)}});
 box.append(wh,g);
 const L=vis(dayItems(sel)).sort(byH),ag=h('div','agl'),hd=h('div','agl-h'),ab=h('button','cap','Abrir dia');ab.onclick=()=>setView('dia');
 hd.append(h('b',0,cap(sd.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))),ab);ag.append(hd);
 if(!L.length)ag.append(h('p','more','Dia livre.'));L.forEach(e=>ag.append(rowOf(e,1)));l.append(box,...diasMes(y,m),...ferMes(y,m),ag)}
/* viagens, férias e outros compromissos de vários dias que passam pelo mês */
function diasMes(y,m){const p=y+'-'+String(m+1).padStart(2,'0'),V=ev.filter(e=>varios(e)&&e.d<=p+'-31'&&e.ate>=p+'-01').sort((a,b)=>a.d<b.d?-1:1);if(!V.length)return[];const c=h('div','agl ferm');
 V.forEach(e=>{const r=h('button','row'),A=new Date(e.d+'T12:00'),B=new Date(e.ate+'T12:00'),x=h('i','fi v'),M=d=>MES[d.getMonth()].slice(0,3);x.style.setProperty('--c',cc(e));r.append(x,h('span',0,clean(e.t)),h('small',0,A.getDate()+(A.getMonth()!==B.getMonth()?' '+M(A):'')+' a '+B.getDate()+' '+M(B)+' · '+nDias(e.d,e.ate)+' dias'));r.onclick=()=>openSheet(true,e);c.append(r)});return[c]}
/* lista dos feriados do mês, para planejar os dias de folga */
function ferMes(y,m){const p=y+'-'+String(m+1).padStart(2,'0'),F=leoFeriados(y),K=P.fer===false?[]:Object.keys(F).filter(k=>k.startsWith(p)).sort();if(!K.length)return[];const c=h('div','agl ferm');K.forEach(k=>F[k].forEach(x=>{const d=new Date(k+'T12:00'),r=h('button','row');r.append(h('time',0,d.getDate()+' '+DN[d.getDay()]),h('i','fi '+x.k),h('span',0,x.t),h('small',0,x.k==='n'?'feriado':x.k==='p'?'facultativo':''));r.onclick=()=>{sel=k;render()};c.append(r)}));return[c]}
/* quantos compromissos (contando as repetições) caem em cada dia de a até b: {AAAA-MM-DD: n} */
function occ(a,b){const E={},K=[];for(let k=a;k<=b;k=addD(k,1))K.push([k,new Date(k+'T12:00').getDay()]);
 for(const e of ev){if(varios(e)){if(e.d<=b&&e.ate>=a){const k=e.d<a?a:e.d;E[k]=(E[k]||0)+1}continue}if(mensal(e)||e.cd){for(const[k]of K)if(k>=e.d&&(!e.ate||k<=e.ate)&&(mensal(e)?noMes(e,k):noCd(e,k))&&!(e.x||[]).includes(k))E[k]=(E[k]||0)+1;continue}if(!e.w){if(e.d>=a&&e.d<=b)E[e.d]=(E[e.d]||0)+1;continue}if(e.d>b)continue;const X=e.x&&e.x.length?new Set(e.x):null;for(const[k,wd]of K)if(k>=e.d&&(!e.ate||k<=e.ate)&&e.w.includes(wd)&&!(X&&X.has(k)))E[k]=(E[k]||0)+1}return E}
function yearView(l){const y=new Date(sel+'T12:00').getFullYear(),n=new Date(),today=ymd(n),E=occ(y+'-01-01',y+'-12-31'),VD=ev.filter(varios);const g=h('div','yr');
 for(let m=0;m<12;m++){const cur=y===n.getFullYear()&&m===n.getMonth(),c=h('button','ym'+(cur?' cur':''));c.style.animationDelay=m*.035+'s';
  const mg=h('div','ym-g'),f=new Date(y,m,1).getDay(),dim=new Date(y,m+1,0).getDate();let k2=0;for(let i=0;i<f;i++)mg.append(h('span','x'));
  for(let d=1;d<=dim;d++){const k=ymd(new Date(y,m,d));k2+=E[k]||0;mg.append(h('span',(E[k]||VD.some(e=>noDia(e,k))?'e':'')+(ferDia(k).some(x=>x.k==='n')?' f':'')+(k===today?' t':'')))}
  c.append(h('b',0,cap(MES[m])),mg,h('small',0,k2?plural(k2,'compromisso','compromissos'):'Livre'));c.onclick=()=>{sel=cur?today:ymd(new Date(y,m,1));setView('mes')};g.append(c)}
 l.append(g)}
function setView(v){view=v;anim=1;grid.last=null;render()}
function shift(k){const sd=new Date(sel+'T12:00'),y=sd.getFullYear(),m=sd.getMonth(),n=new Date(),today=ymd(n);dir=k;anim=1;grid.last=null;
 if(view==='dia')sel=addD(sel,k);else if(view==='semana')sel=addD(sel,7*k);
 else if(view==='mes'){const d=new Date(y,m+k,1);sel=d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()?today:ymd(d)}
 else{const yy=y+k;sel=yy===n.getFullYear()?today:yy+'-01-01'}
 render()}
function grid(L,l,st,vz){L.filter(e=>!e.h).forEach(e=>{const c=h('button','chip','📌 '+e.t+(varios(e)?' · '+diaDe(e,sel):''));c.onclick=()=>openSheet(true,e);l.append(c)});
 const g=h('div','grid');g.style.height=24*HH+'px';for(let i=0;i<24;i++){const r=h('div','hr');r.style.top=i*HH+'px';r.append(h('span',0,String(i).padStart(2,'0')+':00'));g.append(r)}
 const Z=L.filter(e=>e.h&&e.id==='sono');Z.forEach(e=>{const s0=mm(e.h);let f=e.f?mm(e.f):s0+60;if(f<=s0)f=1440;const am=s0<720,b=h('button','blk nt'+(am?' am':'')+(f-s0<75?' ntc':''));b.style.cssText='top:'+s0/60*HH+'px;height:'+Math.max((f-s0)/60*HH-2,26)+'px';
  const z=am?night(addD(sel,-1)):night(sel),lb=h('span','nt-l');lb.append(h('i',0,am?'☀️':'🌙'),h('b',0,am?'Acordar às '+fm(f):'Hora de dormir · '+fm(s0)),h('small',0,dur(z.len)+' de sono'));b.append(lb);b.setAttribute('aria-description','Toque para mudar o horário de sono');b.onclick=()=>{go('sono');setTimeout(()=>{const x=$('#sl-hr');if(x)x.scrollIntoView({behavior:'smooth',block:'center'})},350)};g.append(b)});
 const A=L.filter(e=>e.h&&e.id!=='sono').map(e=>{const s=mm(e.h);let f=e.f?mm(e.f):s+60;if(f<=s)f=s+60;return{e,s,f}}).sort((a,b)=>a.s-b.s||b.f-a.f);
 let cl=[],ln=[];const fin=()=>cl.forEach(o=>o.n=ln.length);
 A.forEach(o=>{if(ln.length&&ln.every(x=>x<=o.s)){fin();cl=[];ln=[]}let k=ln.findIndex(x=>x<=o.s);if(k<0){k=ln.length;ln.push(0)}ln[k]=o.f;o.k=k;cl.push(o)});fin();
 A.forEach((o,i)=>{const e=o.e,b=h('button','blk');b.style.cssText='top:'+o.s/60*HH+'px;height:'+Math.max((o.f-o.s)/60*HH-2,22)+'px;left:calc(52px + (100% - 56px) * '+o.k/o.n+');width:calc((100% - 56px) / '+o.n+' - 3px);animation-delay:'+i*.03+'s';
  b.style.setProperty('--c',COL[[...e.t][0]]||'var(--a2)');b.append(h('b',0,e.t),h('small',0,e.h+' – '+(e.f||fm(o.f))+(e.av&&!e.ds?' · aviso '+falta(e.av)+' antes':'')));if(e.n&&o.f-o.s>=90)b.append(h('em',0,e.n));b._o=o;{const z=h('i','rz');z.setAttribute('aria-hidden','true');b.append(z);if(o.f-o.s<45)b.classList.add('curto');if(o.f-o.s<=75)b.classList.add('b1')}b.onclick=()=>{if(Date.now()-(window.arFim||0)<450)return;openSheet(true,e)};g.append(b)});
 const n=new Date(),m=n.getHours()*60+n.getMinutes(),today=sel===ymd(n);if(today){const x=h('div','now');x.style.top=m/60*HH+'px';g.append(x)}
 if(vz){const v=h('button','vz-dia');v.style.top=(today?m/60*HH+14:(+P.ini||7)*HH+HH/3)+'px';v.innerHTML=`<span class='ico'><svg viewBox='0 0 24 24' aria-hidden='true'>${I.plus}</svg></span>`;const tx=h('span');tx.append(h('b',0,today?'Seu dia está livre':'Dia livre'),h('small',0,'Toque para marcar um compromisso'));v.append(tx);v.onclick=()=>openSheet(true);g.append(v)}
 l.append(g);l.scrollTop=grid.last===sel?st:(today?Math.max(0,(m/60-1)*HH):(+P.ini||7)*HH);grid.last=sel}
{const L=$('#list'),H=$('#home'),T=$('#hud'),B=$('#hudbg'),V=$('#vw');let last=L.scrollTop,acc=0,uf=0,q=0,th=0;
 ['wheel','touchmove'].forEach(t=>L.addEventListener(t,()=>{uf=Date.now()},{passive:true}));
 const meas=()=>{const nt=T.offsetHeight;if(!nt)return;const ch=V.offsetTop+V.offsetHeight+10,bh=B.offsetHeight||nt;if(th&&nt!==th&&L.scrollTop>4){L.scrollTop+=nt-th;last=L.scrollTop}th=nt;H.style.setProperty('--th',nt+'px');H.style.setProperty('--ch',ch+'px');H.style.setProperty('--k',Math.min(1,(ch+bh-nt)/bh).toFixed(4))};
 try{new ResizeObserver(meas).observe(T)}catch{addEventListener('resize',meas)}meas();
 const tick=()=>{q=0;const y=L.scrollTop,dy=y-last;last=y;H.classList.toggle('sc',y>4);
  if(y<40){H.classList.remove('mn');acc=0;return}
  if(Date.now()-uf>1000){acc=0;return}
  if(dy&&(dy>0)!==(acc>0))acc=0;acc+=dy;
  if(acc>90&&y>120)H.classList.add('mn');else if(acc<-50)H.classList.remove('mn')};
 L.addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(tick)},{passive:true});
 $('#hdc').onclick=()=>H.classList.remove('mn')}
$$('#vw button').forEach(b=>b.onclick=()=>{if(b.dataset.v!==view)setView(b.dataset.v)});
$('#pv').onclick=()=>shift(-1);$('#nxp').onclick=()=>shift(1);
$('#hj').onclick=()=>{const t=ymd(new Date());dir=t>sel?1:-1;sel=t;anim=1;grid.last=null;render()};
{let sx=0,sy=0,s0=0;const L=$('#list');L.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;s0=Date.now()},{passive:true});
 L.addEventListener('touchend',e=>{if(document.documentElement.classList.contains('arrastando'))return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>70&&Math.abs(dy)<50&&Date.now()-s0<700)shift(dx<0?1:-1)},{passive:true})}
{const GL='.ib,.feats,.dock,.grp,.d,.vseg,.cap,.chip,.mic,.sec,.ghost,.wd,.mo,.ym,.agl,.pan,.drawer',sp=$('#spot');let q=0,px=0,py=0,tg=null,lit=[];
 /* brilho do mouse: acende o vidro sob o ponteiro e os vidros que o contêm (a janela continua acesa por baixo dos botões); ao rolar, recalcula pelo ponto do mouse, já que o conteúdo andou por baixo dele */
 const luz=()=>{q=0;sp.style.transform='translate('+px+'px,'+py+'px)';sp.classList.add('on');const L=[];let g=tg&&tg.closest?tg.closest(GL):null;while(g){L.push(g);g=g.parentElement?g.parentElement.closest(GL):null}
  lit.forEach(x=>{if(!L.includes(x))x.style.setProperty('--lx','-400px')});L.forEach(x=>{const r=x.getBoundingClientRect();x.style.setProperty('--lx',px-r.left+'px');x.style.setProperty('--ly',py-r.top+'px')});lit=L};
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;px=e.clientX;py=e.clientY;tg=e.target;if(!q)q=requestAnimationFrame(luz)},{passive:true});
 addEventListener('scroll',()=>{if(!tg||q)return;q=requestAnimationFrame(()=>{tg=document.elementFromPoint(px,py);luz()})},{passive:true,capture:true});
 addEventListener('pointerout',e=>{if(e.pointerType!=='mouse'||e.relatedTarget)return;sp.classList.remove('on');lit.forEach(x=>x.style.setProperty('--lx','-400px'));lit=[];tg=null},{passive:true})}
{let c=0;setInterval(()=>{c++;const n=new Date(),x=document.querySelector('#list .now');if(c%5&&x&&view==='dia'&&sel===ymd(n)){x.style.top=(n.getHours()*60+n.getMinutes())/60*HH+'px';return}if(c%5===0&&!document.documentElement.classList.contains('arrastando'))render()},60000)}
