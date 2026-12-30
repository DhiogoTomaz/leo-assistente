/* Acessibilidade: folhas (.sh), menu lateral (#dw, no celular) e páginas (.pg) funcionam como janelas.
   Ao abrir, o foco entra nelas e o resto da tela fica inerte (Tab não escapa); ao fechar, o foco volta para onde estava.
   Esc fecha também as folhas que não tinham atalho. Nada muda no visual. */
(function(){
 const R=document.documentElement,B=document.body,dw=$('#dw'),al=$('#al'),LIVRES=['toast','al','gpill'];
 $$('.sh .pan[role=dialog]').forEach(p=>{p.setAttribute('aria-modal','true');p.tabIndex=-1});
 $$('.pg').forEach(p=>{const t=p.querySelector('.pg-h h3');if(!t)return;t.id=t.id||p.id+'-t';t.tabIndex=-1;p.setAttribute('role','main');p.setAttribute('aria-labelledby',t.id)});
 $('.drawer').tabIndex=-1;
 /* níveis de título coerentes para leitor de tela (o visual continua o mesmo): o título de cada tela é o nível 1 */
 const niveis=()=>[['#nm',1],['.pg-h h3',1],['.pg .pg-b h4',2],['.doc h5',2],['.painel h4',2],['#pl-b h5',3]].forEach(([q,n])=>$$(q).forEach(e=>e.setAttribute('aria-level',n)));niveis();
 const lateral=()=>R.classList.contains('dentro')&&matchMedia('(min-width:1024px)').matches;
 const aberto=x=>!!x&&x.classList.contains('on')&&(x!==dw||!lateral());
 function topo(){const s=$$('.sh.on');if(s.length)return s[s.length-1];if(aberto(dw))return dw;
  let p=null;$$('.pg.on').forEach(x=>{if(!p||(+x.style.zIndex||0)>=(+p.style.zIndex||0))p=x});return p}
 const visivel=e=>!!e&&e.isConnected&&!e.closest('[inert]')&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const focaveis=L=>[...L.querySelectorAll('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e=>!e.disabled&&visivel(e));
 /* a janela acabou de aparecer (visibility ainda em transição): tenta de novo por alguns quadros */
 function foca(L,n=0){if(L!==topo()||L.contains(document.activeElement))return;const p=L.classList.contains('pg')?L.querySelector('.pg-h h3'):L.classList.contains('sh')?L.querySelector('.pan'):focaveis(L)[0];
  if(p)try{p.focus({preventScroll:true})}catch{}if(document.activeElement!==p&&n<20)requestAnimationFrame(()=>foca(L,n+1))}
 let ant=null;const volta=new Map();
 function atualiza(){const L=topo();niveis();
  [...B.children].forEach(e=>{if(e.tagName==='SCRIPT')return;const livre=!L||e===L||LIVRES.includes(e.id)||(e===dw&&L.classList.contains('pg')&&lateral());e.inert=!livre});
  al.inert=!al.classList.contains('on');
  if(L===ant)return;
  if(L&&!volta.has(L))volta.set(L,ant&&!aberto(ant)?volta.get(ant):document.activeElement);
  if(ant&&!aberto(ant)){const r=volta.get(ant);volta.delete(ant);if(r&&(!L||L.contains(r))&&visivel(r))try{r.focus({preventScroll:true})}catch{}}
  if(L&&!L.contains(document.activeElement))foca(L);
  ant=L}
 const mo=new MutationObserver(atualiza),cfg={attributes:true,attributeFilter:['class']};
 [R,dw,al,...$$('.sh'),...$$('.pg')].forEach(e=>mo.observe(e,cfg));atualiza();
 /* Tab circula dentro da janela (no computador, a página divide o foco com o menu lateral) */
 addEventListener('keydown',e=>{if(e.key!=='Tab'||e.altKey||e.ctrlKey||e.metaKey)return;const L=topo();if(!L||(L.classList.contains('pg')&&lateral()))return;
  const F=focaveis(L);if(!F.length)return;const a=document.activeElement,i=F.indexOf(a);
  if(!L.contains(a)||(e.shiftKey&&i<=0)||(!e.shiftKey&&i===F.length-1)){e.preventDefault();(e.shiftKey?F[F.length-1]:F[0]).focus()}});
 /* Esc nas folhas que não tinham atalho; chega antes dos outros atalhos para não fechar também a página de baixo */
 const CANC={sh3:'#gi3',sh4:'#pc-no',sh5:'#pl-no',sh6:'#fc-no',sh7:'#bv-ok',sh8:'#pw-no',sh10:'#cv-no',sh11:'#pg-no'};
 addEventListener('keydown',e=>{if(e.key!=='Escape')return;const L=topo();if(L&&CANC[L.id]){e.stopPropagation();e.preventDefault();$(CANC[L.id]).click()}},true);
 /* topo da agenda recolhido: ao receber o foco pelo teclado, abre de novo para mostrar os controles escondidos */
 $('#hud').addEventListener('focusin',()=>$('#home').classList.remove('mn'));
 /* foto de perfil no topo também abre as configurações pelo teclado */
 const av=$('.av');if(av){av.setAttribute('role','button');av.tabIndex=0;av.alt='Configurações';av.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();av.click()}})}
 /* passos do compromisso detalhado: diz qual está aberto; menu: diz qual página está aberta */
 if(typeof setStep==='function'){const ss=setStep;setStep=function(n){ss(n);$$('#man .stp').forEach(s=>{const b=s.querySelector('.sth');if(b)b.setAttribute('aria-expanded',s.classList.contains('open'))})}}
 const pt=paint;paint=function(){pt();$$('#dw .nav button[data-go]').forEach(b=>b.classList.contains('on')?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))};paint();
})();
