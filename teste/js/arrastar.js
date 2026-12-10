/* Agenda interativa (visão do dia):
   - arrastar um compromisso muda o horário (mouse: arrasta direto; toque: segure meio segundo e arraste);
   - puxar a alça de baixo muda a duração;
   - dois cliques (ou segurar o dedo) num horário vazio cria um compromisso ali;
   - teclado: Alt+↑/↓ move 15 min, Alt+Shift+↑/↓ muda o fim.
   Tudo anda de 15 em 15 minutos. Rotina fixa e compromissos que se repetem perguntam se é só neste dia ou sempre. */
const AR_PASSO=15;
function arSalvar(e,s,f){const n={t:e.t,d:e.d,h:fm(s),f:f>=1440?'24:00':fm(f)};if(n.h===e.h&&n.f===(e.f||''))return render();
 const cf=clash(n,e),nome=clean(e.t)||e.t,msg='“'+nome+'” agora '+n.h+' – '+(f>=1440?'24:00':n.f);render();
 if(e.rr){const S=ev.find(x=>x.id===e.id);if(!S)return;scope('Mudar o horário de “'+nome+'”?','Só neste dia',()=>{put({...S,x:[...(S.x||[]),e.d]});put({id:uid(),...n,ok:false});toast(cf||msg)},'Toda a série',()=>{put({...S,h:n.h,f:n.f});toast(cf||msg)});return}
 if(e.r){scope('Mudar o horário de “'+nome+'”?','Só neste dia',()=>{skip(e);put({id:uid(),...n,ok:false});saveMeta();toast(cf||msg)},'Sempre',()=>{meta.ov=meta.ov||{};meta.ov[e.k]={t:e.t,h:n.h,f:n.f};saveMeta();toast(cf||msg)});return}
 const S=ev.find(x=>x.id===e.id)||e;put({...S,h:n.h,f:n.f});toast(cf||msg)}
function arNovo(min){const s=Math.max(0,Math.min(1410,Math.round(min/30)*30));openSheet(true);$('#tm').value=fm(s);$('#tf').value=s+60>=1440?'':fm(s+60);['#tm','#tf'].forEach(q=>$(q).dispatchEvent(new Event('input',{bubbles:true})))}
{const L=$('#list');let A=null,rola=0;
 const minDe=y=>{const g=L.querySelector('.grid');return g?(y-g.getBoundingClientRect().top)/HH*60:0};
 const ini=(b,rz,y)=>{const o=b._o,fa=b.cloneNode(true);fa.className='blk fant';fa.removeAttribute('aria-label');fa.tabIndex=-1;fa.setAttribute('aria-hidden','true');b.before(fa);A={b,o,rz,fa,y0:y,sc0:L.scrollTop,y,s:o.s,f:o.f,on:1};b.classList.add('arr');document.documentElement.classList.add('arrastando');try{navigator.vibrate&&navigator.vibrate(12)}catch{}
  if(!rola)rola=setInterval(()=>{if(!A)return;const r=L.getBoundingClientRect(),z=56;let v=0;if(A.y<r.top+z)v=-(r.top+z-A.y)/4;else if(A.y>r.bottom-z)v=(A.y-(r.bottom-z))/4;if(v){L.scrollTop+=Math.max(-18,Math.min(18,v));mov(A.y)}},16)};
 const mov=y=>{if(!A)return;A.y=y;const o=A.o,dm=Math.round(((y-A.y0)+(L.scrollTop-A.sc0))/HH*60/AR_PASSO)*AR_PASSO,len=o.f-o.s;
  if(A.rz){A.s=o.s;A.f=Math.max(o.s+AR_PASSO,Math.min(1440,o.f+dm))}else{A.s=Math.max(0,Math.min(1440-len,o.s+dm));A.f=A.s+len}
  const b=A.b;b.style.top=A.s/60*HH+'px';b.style.height=Math.max((A.f-A.s)/60*HH-2,22)+'px';const sm=b.querySelector('small');if(sm)sm.textContent=fm(A.s)+' – '+(A.f>=1440?'24:00':fm(A.f))};
 const fim=ok=>{if(!A)return;const a=A;A=null;a.fa.remove();clearInterval(rola);rola=0;a.b.classList.remove('arr');document.documentElement.classList.remove('arrastando');window.arFim=Date.now();
  if(ok&&(a.s!==a.o.s||a.f!==a.o.f))arSalvar(a.o.e,a.s,a.f);else render()};
 /* mouse e caneta: arrasta depois de mexer 4px; a alça também funciona no toque (ela não rola a tela) */
 let P0=null;
 L.addEventListener('pointerdown',e=>{if(e.button>0)return;const b=e.target.closest('.blk');if(!b||!b._o||b.classList.contains('nt'))return;const rz=!!e.target.closest('.rz');
  if(e.pointerType==='touch'&&!rz)return;P0={b,rz,x:e.clientX,y:e.clientY,id:e.pointerId};if(rz){e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}ini(b,1,e.clientY)}});
 L.addEventListener('pointermove',e=>{if(!P0||e.pointerId!==P0.id)return;if(!A){if(Math.hypot(e.clientX-P0.x,e.clientY-P0.y)<4)return;try{P0.b.setPointerCapture(e.pointerId)}catch{}ini(P0.b,P0.rz,P0.y)}mov(e.clientY)});
 const solta=e=>{if(!P0||e.pointerId!==P0.id)return;P0=null;fim(e.type==='pointerup')};
 L.addEventListener('pointerup',solta);L.addEventListener('pointercancel',solta);
 /* toque: segurar 400 ms sem mexer começa o arraste; mexer antes disso é só rolar a agenda */
 let T=null;
 L.addEventListener('touchstart',e=>{if(e.touches.length>1){if(T)clearTimeout(T.t);T=null;return}const t=e.touches[0],b=e.target.closest('.blk');if(e.target.closest('.rz'))return;
  const vazio=!b&&e.target.closest('.grid');if(!(b&&b._o&&!b.classList.contains('nt'))&&!vazio)return;
  T={b,x:t.clientX,y:t.clientY,t:setTimeout(()=>{if(!T)return;if(T.b)ini(T.b,0,T.y);else{window.arFim=Date.now();try{navigator.vibrate&&navigator.vibrate(12)}catch{}arNovo(minDe(T.y))}},400)}},{passive:true});
 L.addEventListener('touchmove',e=>{const t=e.touches[0];if(A){e.preventDefault();mov(t.clientY);return}if(T&&Math.hypot(t.clientX-T.x,t.clientY-T.y)>8){clearTimeout(T.t);T=null}},{passive:false});
 L.addEventListener('touchend',()=>{if(T){clearTimeout(T.t);T=null}if(A)fim(1)});
 L.addEventListener('touchcancel',()=>{if(T){clearTimeout(T.t);T=null}if(A)fim(0)});
 L.addEventListener('contextmenu',e=>{if(e.target.closest('.blk'))e.preventDefault()});
 /* dois cliques num horário vazio cria um compromisso ali */
 L.addEventListener('dblclick',e=>{if(e.target.closest('.blk,.chip')||!e.target.closest('.grid'))return;arNovo(minDe(e.clientY))});
 /* Esc cancela o arraste; Alt+setas move pelo teclado */
 addEventListener('keydown',e=>{if(e.key==='Escape'&&A){fim(0);return}
  const b=e.target.closest&&e.target.closest('#list .blk');if(!b||!b._o||!e.altKey||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;e.preventDefault();
  const o=b._o,d=e.key==='ArrowUp'?-AR_PASSO:AR_PASSO;if(e.shiftKey)arSalvar(o.e,o.s,Math.max(o.s+AR_PASSO,Math.min(1440,o.f+d)));else{const s=Math.max(0,Math.min(1440-(o.f-o.s),o.s+d));arSalvar(o.e,s,s+(o.f-o.s))}
  const id=o.e.id;setTimeout(()=>{const x=[...document.querySelectorAll('#list .blk')].find(x=>x._o&&x._o.e.id===id);if(x)x.focus()},60)});
}
/* dica única, na primeira vez que a agenda do dia tem compromissos para arrastar */
setTimeout(function dica(){try{if(localStorage.getItem('leo-dica-arr'))return;if(!$('#home').classList.contains('on')||!document.querySelector('#list .blk .rz')||$('#toast').classList.contains('on'))return setTimeout(dica,8000);
 localStorage.setItem('leo-dica-arr','1');toast(matchMedia('(hover:hover)').matches?'Dica: arraste um compromisso para mudar o horário':'Dica: segure um compromisso e arraste para mudar o horário')}catch{}},9000);
