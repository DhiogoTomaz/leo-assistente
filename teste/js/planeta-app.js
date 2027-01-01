/* Meu planeta: o dia em 3D. Este arquivo lê a agenda e monta a tela (horas, nomes, botões); o desenho fica em planeta/planeta.js,
   que só é baixado quando a pessoa abre o planeta. O dia mostrado é sempre o mesmo da agenda (sel).
   Só em português por enquanto: scripts/ingles.mjs não leva este arquivo. */
(function(){
if(typeof claude!=='undefined')return;
const VER=(document.currentScript&&document.currentScript.src.split('?')[1])||'';
const IC={pla:`<circle cx='12' cy='12' r='5.6'/><path d='M6.6 13.8c-2.7 1.9-4.3 3.7-3.8 4.6.9 1.4 6-.5 11.2-4.1S23 6.7 22.1 5.3c-.6-.9-2.9-.4-5.8.9'/>`,bon:`<circle cx='12' cy='7.6' r='4.1'/><path d='M10 3.4V1.9h4v1.5M5 21.5l1.5-6a2.6 2.6 0 0 1 2.5-2h6a2.6 2.6 0 0 1 2.5 2l1.5 6'/>`,dado:`<rect x='3.5' y='3.5' width='17' height='17' rx='4.5'/><path d='M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01' stroke-width='2.6' stroke-linecap='round'/>`,rec:`<rect x='3' y='6' width='12' height='12' rx='3'/><path d='M15 11l6-3.5v9L15 13'/>`};
const svg=d=>{const s=h('span','ico');s.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${d}</svg>`;return s},bt=(c,t,i,f)=>{const b=h('button',c);b.type='button';if(i)b.append(svg(i));if(t)b.append(h('span',0,t));b.onclick=f;return b};
const nome=k=>{const t=ymd(new Date());return k===t?'Hoje':k===addD(t,1)?'Amanhã':k===addD(t,-1)?'Ontem':cap(new Date(k+'T12:00').toLocaleDateString('pt-BR',{weekday:'long'}))},noPl=()=>stack[stack.length-1]==='planeta'||stack.includes('planeta');

/* ===== tela ===== */
const pg=h('section','pg');pg.id='pg-planeta';const palco=h('div','plt'),rot=h('div','pla-rs'),sem=h('div','pla-rs'),topo=h('div','pla-topo'),base=h('div','pla-base'),carga=h('div','pla-carga');
const volta=bt('pla-b pla-v','',I.back,()=>modo==='semana'?troca('dia'):back());volta.setAttribute('aria-label','Voltar');const tit=h('h3','pla-tit'),rel=h('b','pla-h'),est=h('p','pla-est'),agora=bt('pla-ag','Voltar para agora',0,()=>{if(sel!==ymd(new Date())){sel=ymd(new Date());render()}P3&&P3.agora()});
const bb=bt('pla-b pla-bb','',IC.bon,()=>monta());bb.setAttribute('aria-label','Personalizar o boneco');topo.append(volta,tit,rel,est,agora);agora.hidden=true;
const ant=bt('pla-b','',I.back,()=>dia(-1)),prox=bt('pla-b','',I.chev,()=>dia(1)),mais=bt('pla-m','Marcar',I.plus,()=>openSheet(true)),bs=bt('pla-p','Semana',IC.pla,()=>troca(modo==='semana'?'dia':'semana')),bv=bt('pla-p','Vídeo',IC.rec,()=>filma()),dica=h('p','pla-dica','Arraste para viajar no tempo'),l1=h('div','pla-l');
ant.setAttribute('aria-label','Dia anterior');prox.setAttribute('aria-label','Próximo dia');l1.append(ant,bs,mais,bv,prox);base.append(dica,l1);
carga.append(h('i','pla-bola'),h('p',0,'Montando o seu planeta…'));palco.append(rot,sem,topo,bb,base,carga);pg.append(palco);$('#pg-tar').after(pg);sem.hidden=true;palco.tabIndex=-1;
const dicaFim=()=>{dica.classList.add('fim');try{localStorage.setItem('leo-planeta-dica','1')}catch{}};try{if(localStorage.getItem('leo-planeta-dica'))dica.hidden=true}catch{}

/* ===== agenda → planeta ===== */
const cor=e=>COL[[...e.t][0]]||'#ff7a2f';
function dados(k){const L=dayItems(k).filter(e=>e.id!=='sono'),n0=night(addD(k,-1)),n1=night(k),it=[],so=[];
 L.forEach(e=>{const o={id:e.id+(e.k||''),t:e.t,cor:cor(e),ref:e};if(!e.h)return void so.push({...o,s:0,f:0});const s=mm(e.h);let f=e.f?mm(e.f):s+60;if(f<=s)f=1440;it.push({...o,s,f})});
 (meta.tasks||[]).filter(x=>!x.ok&&x.d===k&&!L.some(e=>e.tk===x.id)).forEach(x=>so.push({id:'t'+x.id,t:x.t,cor:'#8f6bff',tarefa:1,s:0,f:0}));
 if(so.length>2)so.splice(1,so.length,{id:'mais',t:'Mais '+(so.length-1)+' sem hora',cor:'#3f8cff',mais:1,s:0,f:0});
 return{itens:it.sort((a,b)=>a.s-b.s),soltos:so,sono:{w:Math.max(1,Math.min(n0.w,1439)),s:Math.min(Math.max(n1.s,1),1439)},arvores:0}}
/* cada compromisso que já passou, nos últimos 90 dias, é uma árvore florida */
const arvores=()=>{const t=ymd(new Date());return Object.values(occ(addD(t,-90),addD(t,-1))).reduce((a,b)=>a+b,0)};
let P3=null,m3=null,bonV='',indo=null,modo='dia',visto='',D=null,ultH=-1,ultE='',arv=0;
const calmo=()=>!!P.calmo||matchMedia('(prefers-reduced-motion: reduce)').matches;
function assina(){return sel+JSON.stringify([D.itens.map(x=>[x.id,x.t,x.s,x.f]),D.soltos.map(x=>[x.id,x.t]),D.sono])}
function atual(novo){D=dados(sel);D.arvores=arv;const a=assina();tit.textContent=nome(sel)+', '+new Date(sel+'T12:00').getDate()+' de '+MES[new Date(sel+'T12:00').getMonth()];if(a===visto&&!novo)return;const outro=novo||visto.slice(0,10)!==sel;visto=a;ultE='';if(modo!=='boneco'){const b=JSON.stringify(m3.arrumaLeo(P.bon));if(b!==bonV){bonV=b;P3.veste(P.bon)}}P3.mostra(D,outro);
 if(modo==='semana')semana();else if(outro){const hj=sel===ymd(new Date());P3.entra(D.itens.length?Math.max(0,D.itens[0].s-12):D.sono.w+30,hj)}}
function semana(){const a=wkStart(sel);P3.mostraSemana([0,1,2,3,4,5,6].map(i=>dados(addD(a,i))));const A=new Date(a+'T12:00'),B=new Date(addD(a,6)+'T12:00');est.textContent=A.getDate()+(A.getMonth()===B.getMonth()?'':' de '+MES[A.getMonth()])+' a '+B.getDate()+' de '+MES[B.getMonth()];
 sem.replaceChildren();for(let i=0;i<7;i++){const k=addD(a,i),n=dayItems(k).filter(e=>e.id!=='sono').length,b=h('button','pla-d'+(k===ymd(new Date())?' t':''));b.type='button';b.append(h('b',0,k===ymd(new Date())?'Hoje':cap(new Date(k+'T12:00').toLocaleDateString('pt-BR',{weekday:'long'}).split('-')[0])+' '+new Date(k+'T12:00').getDate()),h('small',0,n?plural(n,'compromisso','compromissos'):'livre'));b.onclick=()=>abreDia(i);sem.append(b)}}
function abreDia(i){const k=addD(wkStart(sel),i);modo='dia';if(k!==sel){sel=k;visto='';render()}else atual(true);P3.modo('dia');pinta()}
function troca(m){if(!P3)return;modo=m;if(m==='semana')semana();P3.modo(m);ultE='';pinta();if(m==='dia')est.textContent=''}
function pinta(){palco.classList.toggle('sem',modo==='semana');sem.hidden=modo!=='semana';rot.hidden=modo!=='dia';palco.classList.toggle('bon',modo==='boneco');bs.lastChild.textContent=modo==='semana'?'Dia':'Semana';ant.setAttribute('aria-label',modo==='semana'?'Semana anterior':'Dia anterior');prox.setAttribute('aria-label',modo==='semana'?'Próxima semana':'Próximo dia');bb.hidden=modo==='semana';if(modo==='semana')tit.textContent='A sua semana';else if(D)atual()}
function dia(n){if(!P3)return;sel=addD(sel,modo==='semana'?7*n:n);if(modo==='semana')semana();render()}

/* ===== o que o desenho devolve a cada quadro ===== */
const pool=new Map();
function rotulos(L){const visto=new Set(),caixas=[],W=palco.clientWidth,TP=topo.offsetHeight+(agora.hidden?0:4),TD=topo.offsetLeft+topo.offsetWidth;let n=0;
 for(const q of L){const id=q.x.id+'|'+q.x.t+'|'+q.x.s;let b=pool.get(id);if(!b){b=h('button','pla-r'+(q.x.casa?' casa':''));b.type='button';const hr=q.x.casa?fm(q.x.s):q.x.solto?(q.x.tarefa?'Tarefa':q.x.mais?'Ver lista':'Dia todo'):fm(q.x.s);b.append(h('small',0,hr),h('b',0,clean(q.x.t)));b.onclick=()=>abre(q.x);rot.append(b);b._w=b.offsetWidth;b._h=b.offsetHeight;pool.set(id,b)}
  const w=b._w||110,a=b._h||42,x=Math.max(w/2+8,Math.min(W-w/2-8,q.px)),y=q.baixo?q.py+a+6:Math.max((x-w/2>TD?(x+w/2>W-72?62:0):TP)+a+4,q.py),cx=[x-w/2-3,y-a-3,x+w/2+3,y+3],fora=q.px<-10||q.px>W+10||n>4||caixas.some(c=>cx[0]<c[2]&&cx[2]>c[0]&&cx[1]<c[3]&&cx[3]>c[1]);
  visto.add(id);b.classList.toggle('on',!fora);b.tabIndex=fora?-1:0;if(!fora){caixas.push(cx);n++;b.style.transform=`translate(${(x-w/2).toFixed(1)}px,${(y-a).toFixed(1)}px)`}}
 pool.forEach((b,id)=>{if(!visto.has(id)){b.remove();pool.delete(id)}})}
/* a fonte chegou depois: mede os nomes de novo */
if(document.fonts)document.fonts.addEventListener('loadingdone',()=>pool.forEach(b=>{b._w=b.offsetWidth;b._h=b.offsetHeight}));
const semPos=L=>{L.forEach(q=>{const b=sem.children[q.i];if(b)b.style.transform=`translate(-50%,0) translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`});sem.classList.toggle('on',L.length>0)};
function estado(m){const a=D.itens.filter(x=>m>=x.s&&m<x.f).pop(),p=D.itens.find(x=>x.s>m),S=D.sono,dorme=m<S.w||m>=S.s;
 return a?clean(a.t)+', até '+fm(a.f):dorme?'Hora de dormir':p?'Livre até '+fm(p.s)+', depois '+clean(p.t):D.itens.length?'Nada mais marcado':'Dia livre. Marque algo e veja nascer.'}
function hora(m,vivo){if(modo!=='dia')return;const hj=sel===ymd(new Date()),x=Math.floor(m);if(x!==ultH){ultH=x;rel.textContent=fm(x)}const e=estado(m);if(e!==ultE){ultE=e;est.textContent=e}const fora=!(hj&&vivo);if(agora.hidden===fora)agora.hidden=!fora}
function abre(x){if(x.mais){stack=[];paint();return setView('dia')}if(x.casa)return go('sono');if(x.tarefa)return go('tar');if(x.ref)openSheet(true,x.ref)}

/* ===== abrir e fechar ===== */
async function carrega(){if(P3)return P3;if(indo)return indo;/* baixa enquanto a página desliza, e só monta depois, para o deslize não travar */
 indo=(async()=>{const[m]=await Promise.all([import('../planeta/planeta.js'+(VER?'?'+VER:'')),new Promise(r=>setTimeout(r,calmo()?0:520))]);if(!m.temWebGL())throw new Error('webgl');m3=m;bonV=JSON.stringify(m.arrumaLeo(P.bon));return P3=m.criarPlaneta(palco,{calmo,boneco:()=>P.bon,area,rotulos,semana:semPos,hora,abrir:abre,dia:abreDia})})();try{return await indo}finally{indo=null}}
async function entra(){fecha();modo='dia';pinta();carga.hidden=false;carga.classList.remove('erro');carga.lastChild.textContent='Montando o seu planeta…';
 try{await carrega()}catch(e){carga.classList.add('erro');carga.lastChild.textContent=e&&e.message==='webgl'?'Este aparelho não consegue mostrar o planeta. A sua agenda continua igual.':'Não consegui montar o planeta. Confira a internet e tente de novo.';return}
 if(!noPl())return;arv=arvores();visto='';P3.modo('dia');P3.liga();atual(true);carga.hidden=true}
{const g=go;go=function(p){const r=g(p);if(p==='planeta')entra();return r}}
/* a tela desliga sozinha quando sai de vista, para não gastar bateria */
{const p=paint;paint=function(){p();document.documentElement.classList.toggle('no-planeta',stack[stack.length-1]==='planeta');if(!P3)return;if(stack[stack.length-1]==='planeta')P3.liga();else{if(modo==='boneco')pronto();P3.desliga()}}}
{const r=render;render=function(){r();if(P3&&noPl()&&!P3.gravando())atual()}}
palco.addEventListener('pointerdown',e=>{if(e.target.tagName==='CANVAS'&&!dica.hidden)setTimeout(dicaFim,500)});
addEventListener('keydown',e=>{if(!P3||stack[stack.length-1]!=='planeta'||modo!=='dia'||palco.contains(e.target)&&e.target.closest('.pla-bon')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$$('.sh.on').length)return;const k={ArrowLeft:-20,ArrowRight:20}[e.key];if(k){e.preventDefault();P3.vaiPara(P3.hora()+k*1.6)}});

/* ===== personalizar o boneco ===== */
const ABAS=[['rosto','Rosto','pele','Pele'],['cabelo','Cabelo','corCabelo','Cor do cabelo'],['roupa','Roupa','corRoupa','Cor da roupa'],['perna','Calça','corPerna','Cor da calça'],['extra','Extra','corExtra','Cor do extra']];
const bon=h('div','pla-bon'),bc=h('div','pla-bc'),bab=h('div','pla-ab'),bco=h('div','pla-co'),bop=h('div','pla-op');let BV=null,aba='rosto',volH=null,gPref=0;
bon.hidden=true;bon.tabIndex=-1;bon.setAttribute('role','dialog');bon.setAttribute('aria-label','Personalizar o boneco');bc.append(h('b','','Seu boneco'),bt('pla-su','Surpresa',IC.dado,()=>{BV=m3.sorteia();usa(1)}),bt('pla-ok','Pronto',0,()=>pronto()));
bab.setAttribute('role','tablist');bco.setAttribute('role','radiogroup');bop.setAttribute('role','radiogroup');ABAS.forEach(([k,n])=>{const b=bt('',n,0,()=>{aba=k;lista(1)});b.dataset.k=k;b.setAttribute('role','tab');bab.append(b)});bon.append(bc,bab,bco,bop);palco.append(bon);
/* espaço que sobra para o boneco aparecer: acima do painel no celular, à esquerda dele nas telas largas */
function area(){const W=palco.clientWidth,H=palco.clientHeight,b=bon.offsetHeight?bon:null,t=14;if(!b)return{x:0,y:t,w:W,h:H-t};return b.offsetWidth<W*.8&&b.offsetLeft>W*.2?{x:0,y:t,w:b.offsetLeft,h:H-t*2}:{x:0,y:t,w:W,h:Math.max(120,b.offsetTop-t*2)}}
const guardaBon=()=>{clearTimeout(gPref);gPref=0;P.bon={...BV};savePrefs(true)};
function usa(festa){bonV=JSON.stringify(BV);P3.veste(BV,festa);clearTimeout(gPref);gPref=setTimeout(guardaBon,700);lista()}
function lista(nova){const[k,,kc,nc]=ABAS.find(a=>a[0]===aba),O=m3.OPCOES,sc=bop.scrollLeft;bab.childNodes.forEach(b=>{b.setAttribute('aria-selected',b.dataset.k===aba);b.tabIndex=0});
 const semCor=k==='extra'&&BV.extra==='nada'&&!/rabo|coque|trancas/.test(BV.cabelo)||k==='cabelo'&&BV.cabelo==='careca'&&BV.rosto!=='barba'&&BV.rosto!=='bigode';bco.setAttribute('aria-label',nc);bco.classList.toggle('nao',semCor);
 if(nova||!bco.children.length){bco.replaceChildren(...O[kc].map(([v,n])=>{const b=h('button');b.type='button';b.dataset.v=v;b.style.setProperty('--c',v);b.setAttribute('role','radio');b.setAttribute('aria-label',n);b.onclick=()=>{BV={...BV,[kc]:v};usa()};return b}));
  bop.replaceChildren(...O[k].map(([v,n])=>{const b=h('button'),c=h('canvas');c.width=c.height=184;b.type='button';b.dataset.v=v;b.setAttribute('role','radio');b.append(c,h('span',0,n));b.onclick=()=>{BV={...BV,[k]:v};usa(k==='roupa'||k==='extra')};return b}));bop.scrollLeft=bco.scrollLeft=0}else bop.scrollLeft=sc;
 bco.childNodes.forEach(b=>{b.setAttribute('aria-checked',b.dataset.v===BV[kc]);b.disabled=semCor});const L=[];bop.childNodes.forEach(b=>{b.setAttribute('aria-checked',b.dataset.v===BV[k]);const v={...BV,[k]:b.dataset.v},a=JSON.stringify(v)+k,c=b.firstChild;if(c._a!==a){c._a=a;L.push({v,foco:k,c})}});P3.retratos(L);
 if(nova)[bco,bop].forEach(x=>{const m=x.querySelector('[aria-checked=true]');if(m)x.scrollLeft=m.offsetLeft-x.clientWidth/2+m.offsetWidth/2})}
function monta(){if(!P3||P3.gravando())return;BV=m3.arrumaLeo(P.bon);const a=P3.hora();volH={h:a,v:agora.hidden};modo='boneco';bon.hidden=false;aba='rosto';pinta();P3.modo('boneco');if(a<420||a>1020)P3.vaiPara(a<420?480:960);dicaFim();lista(1);bon.focus({preventScroll:true})}
function fecha(){if(bon.hidden)return;bon.hidden=true;if(gPref)guardaBon()}
function pronto(){if(modo!=='boneco')return;fecha();modo='dia';ultE='';ultH=-1;P3.modo('dia');if(volH.v)P3.agora();else if(Math.abs(P3.hora()-volH.h)>1)P3.vaiPara(volH.h);pinta();P3.retratos([]);if(stack[stack.length-1]==='planeta')bb.focus({preventScroll:true})}
addEventListener('keydown',e=>{if(e.key==='Escape'&&modo==='boneco'&&!$$('.sh.on').length&&stack[stack.length-1]==='planeta'){e.stopPropagation();e.preventDefault();pronto()}},true);

/* ===== vídeo ===== */
const S=h('div','sh');S.id='sh14';const pan=h('div','pan gi'),pc=h('div','pan-sc'),vt=h('h2',0,'Seu dia em vídeo'),vp=h('p','gi-p'),vv=h('video','pla-vid'),vb=h('div','qb');let url='',arq=null;
vt.id='pla-vt';pan.setAttribute('role','dialog');pan.setAttribute('aria-labelledby','pla-vt');vv.muted=vv.loop=vv.playsInline=true;vv.setAttribute('playsinline','');const fechaV=()=>{S.classList.remove('on');vv.pause();if(P3&&stack[stack.length-1]==='planeta')P3.liga()};
const guarda=()=>{const a=h('a');a.href=url;a.download=arq.name;a.click()},manda=bt('btn pri','Mandar',0,async()=>{try{await navigator.share({files:[arq]})}catch(e){if(!e||e.name!=='AbortError')guarda()}}),salva=bt('btn ghost','Guardar no aparelho',0,guarda);
vb.append(manda,salva,bt('btn ghost','Fechar',0,fechaV));pc.append(h('div','grab'),vt,vp,vv,vb);pan.append(pc);S.append(pan);S.onclick=e=>{if(e.target===S)fechaV()};document.body.insertBefore(S,$('#toast').parentNode===document.body?$('#toast'):null);
addEventListener('keydown',e=>{if(e.key==='Escape'&&S.classList.contains('on')){e.stopPropagation();e.preventDefault();fechaV()}},true);
async function filma(){if(!P3||P3.gravando())return;if(modo!=='dia')troca('dia');palco.classList.add('grava');const t=h('p','pla-rec','Gravando o seu dia…');palco.append(t);
 try{arq=await P3.grava(k=>{t.textContent='Gravando o seu dia… '+Math.round(k*100)+'%'});if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(arq);vv.src=url;vp.textContent='O dia inteiro em 9 segundos. Os nomes dos compromissos não aparecem.';manda.hidden=!(navigator.canShare&&navigator.canShare({files:[arq]}));salva.className='btn '+(manda.hidden?'pri':'ghost');S.classList.add('on');P3.desliga()/* atrás do vídeo ninguém vê: descansa */;vv.play().catch(()=>{})}
 catch(e){toast('Este aparelho não consegue gravar o vídeo. Dá para usar a gravação de tela.',3800)}finally{t.remove();palco.classList.remove('grava')}}

/* ===== entradas ===== */
{const b=h('button');b.dataset.go='planeta';b.append(svg(IC.pla),document.createTextNode('Meu planeta'));b.onclick=()=>{stack=[];go('planeta')};$('#dw [data-go=hoje]').after(b)}
{const b=h('button','pla-at'),s=h('span');s.append(h('b',0,'Meu planeta'),h('small',0,'O seu dia em 3D'));b.append(svg(IC.pla),s);b.onclick=()=>go('planeta');$('#qk').prepend(b)}
const pelo=()=>{if(location.hash!=='#planeta')return;history.replaceState(null,'',location.pathname+location.search);if($('#home').classList.contains('on')){stack=[];go('planeta')}};addEventListener('hashchange',pelo);addEventListener('load',()=>setTimeout(pelo,900));
window.plDentro=()=>P3;
})();
