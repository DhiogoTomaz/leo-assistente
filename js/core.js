/* Contra clickjacking: o GitHub Pages não deixa mandar frame-ancestors (no <meta> ele não vale). No endereço público,
   dentro de moldura de outro site, o Léo não aparece. No Claude, no app e no computador local nada muda. */
if(/\.github\.io$/.test(location.hostname)&&window.top!==window.self){document.documentElement.style.display='none';try{window.top.location.href=location.href}catch{}}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const uid=()=>{let r='';try{r=crypto.getRandomValues(new Uint32Array(1))[0].toString(36).padStart(4,'0').slice(-4)}catch{r=Math.random().toString(36).slice(2,6)}return Date.now().toString(36)+r},tm=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const I={link:`<path d='M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1'/><path d='M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'/>`,gift:`<rect x='4' y='9' width='16' height='11' rx='2'/><path d='M3 9h18M12 9v11M12 9c-1.5-3-5-4-5-1.5S10 9 12 9zM12 9c1.5-3 5-4 5-1.5S14 9 12 9z'/>`,bars:`<path d='M5 20V11M12 20V5M19 20v-6'/>`,wand:`<path d='M5 19L15 9M13 7l4 4'/><path d='M18 3v3M16.5 4.5h3M7 4v2M6 5h2M20 13v2M19 14h2'/>`,chk:`<path d='M5 12.5l4.5 4.5L19 7.5'/>`,cel:`<rect x='7' y='3' width='10' height='18' rx='2.5'/><path d='M11 18h2'/>`,user:`<circle cx='12' cy='8' r='4'/><path d='M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5'/>`,menu:`<path d='M4 7h16M4 12h16M4 17h16'/>`,cal:`<rect x='4' y='5' width='16' height='15' rx='3'/><path d='M4 10h16M9 3v4M15 3v4'/>`,spark:`<path d='M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z'/>`,lock:`<rect x='5' y='11' width='14' height='9' rx='2.5'/><path d='M8 11V8a4 4 0 0 1 8 0v3'/>`,set:`<path d='M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1'/><circle cx='15' cy='7' r='2'/><circle cx='9' cy='12' r='2'/><circle cx='17' cy='17' r='2'/>`,plus:`<path d='M12 5v14M5 12h14'/>`,doc:`<path d='M7 3h7l5 5v13H7z'/><path d='M14 3v5h5M10 13h6M10 17h6'/>`,shield:`<path d='M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'/><path d='M9 12l2 2 4-4'/>`,info:`<circle cx='12' cy='12' r='9'/><path d='M12 11v6M12 7.5v.5'/>`,out:`<path d='M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10'/>`,back:`<path d='M15 5l-7 7 7 7'/>`,x:`<path d='M6 6l12 12M18 6L6 18'/>`,mic:`<rect x='9' y='3' width='6' height='11' rx='3'/><path d='M5 11a7 7 0 0 0 14 0M12 18v3'/>`,chev:`<path d='M9 5l7 7-7 7'/>`,moon:`<path d='M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'/>`,trend:`<path d='M4 17l5-5 4 4 7-8'/><path d='M15 8h5v5'/>`,bell:`<path d='M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z'/><path d='M10 20a2 2 0 0 0 4 0'/>`,target:`<circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='5'/><circle cx='12' cy='12' r='1.3'/>`,tasks:`<path d='M10 6h10M10 12h10M10 18h10'/><path d='M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17'/>`};
$$('[data-i]').forEach(e=>{e.classList.add('ico');e.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>`+(I[e.dataset.i]||'')+'</svg>'});
let OLDLOGO='';try{OLDLOGO=document.getElementById('old').content.querySelector('img').src}catch{}
const LOGO='icons/leo-marca.svg',LOGO_B='icons/leo-marca-branca.svg';
$$('img.logo').forEach(i=>{i.onerror=()=>{i.onerror=null;if(OLDLOGO)i.src=OLDLOGO};i.src=i.classList.contains('av')?LOGO_B:LOGO});
let ev=[],sel=ymd(new Date()),col=null,mdoc=null,dict=null,smp=null,cur=null,unsub=[],stack=[],meta={gone:[],skip:{},done:{},ov:{}};
const LS='leo-eventos',LP='leo-prefs',DEF={nome:'',tema:typeof LEO_NATIVO!=='undefined'&&LEO_NATIVO?'auto':'claro',cor:'laranja',calmo:false,rot:true,fer:true,ini:7,modo:'',lem:true,ant:15,meta:8,fech:true,fh:21};
let P={...DEF};try{P={...DEF,...leoLimpaPrefs(JSON.parse(localStorage.getItem(LP)||'{}'))}}catch{}
/* Conta Google: e-mail, nome e foto ficam no aparelho; o token de acesso fica só na memória e na sessão (sessionStorage). */
var G={};try{const g=JSON.parse(localStorage.getItem('leo-g')||'{}');G=g&&typeof g==='object'&&!Array.isArray(g)?g:{}}catch{}
try{const{tok,exp,...g}=G;if(tok){localStorage.setItem('leo-g',JSON.stringify(g));sessionStorage.setItem('leo-g-tok',JSON.stringify({tok,exp}))}else{const s=JSON.parse(sessionStorage.getItem('leo-g-tok')||'null');if(s&&typeof s.tok==='string'){G.tok=s.tok;G.exp=+s.exp||0}}}catch{}
const BASE=[{id:'sono',t:'😴 Sono',h:'00:00',f:'07:00',w:[0,1,2,3,4,5,6]},{id:'sono',t:'😴 Sono',h:'23:00',f:'24:00',w:[0,1,2,3,4,5,6]}];
const COL={'😴':'#8a7cf5','🏫':'#4aa3ff','🍽':'#2fb884','💼':'#ff8a3a','⛪':'#e0ad2e'};
const HH=56,mm=x=>{const a=x.split(':');return +a[0]*60+ +a[1]},fm=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
let tt;function toast(m,ms){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms||2600)}
function acct(){return col?'Conta Claude, sincronizada':G.email?((typeof nv==='function'?nv().nuvem:'Google Drive')+', sincronizada'):'Só neste aparelho'}
/* Cor em uso: o dourado é do plano Particular; sem ele, o app volta para o laranja (a escolha fica guardada). */
function corEf(){const c=P.cor||'laranja';return c==='ouro'&&!(typeof ptTem==='function'&&ptTem())?'laranja':c}
/* No site, quem ainda não entrou vê sempre a versão clara; o tema escolhido vale depois do login. */
function temaEf(){return typeof claude==='undefined'&&!(typeof LEO_NATIVO!=='undefined'&&LEO_NATIVO)&&!G.email&&!document.documentElement.classList.contains('dentro')?'claro':P.tema}
function applyPrefs(){const r=document.documentElement,tema=temaEf();r.classList.toggle('t-claro',tema==='claro');r.classList.toggle('t-escuro',tema==='escuro');r.classList.toggle('calmo',!!P.calmo);r.dataset.acc=corEf();{const l=document.querySelector('link[rel=apple-touch-icon]'),c=corEf();if(l)l.setAttribute('href','icons/apple-touch-icon'+(c==='laranja'?'':'-'+c)+'.png')}
 const dark=tema==='escuro'||(tema==='auto'&&(r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches));
 const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.setAttribute('content',dark?'#05070d':'#eceff5');
 const nome=(P.nome||'').trim();$('#nm').textContent=nome?nome.split(/\s+/)[0]:'você';$('#dwn').textContent=nome||'Você';$('#dwm').textContent=acct();$('#s-onde').textContent=acct();ggUI();
 $$('#s-tema button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===P.tema));$$('#s-cor button,#lg-cor button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===corEf()));
 $('#s-anim').checked=!!P.calmo;$('#s-rot').checked=P.rot!==false;$('#s-fer').checked=P.fer!==false;$('#s-ini').value=String(P.ini);$('#s-lem').checked=P.lem!==false;$('#s-ant').value=String(P.ant);$('#s-meta').value=String(P.meta);permTxt();applyFoto();if(document.activeElement!==$('#s-nome'))$('#s-nome').value=P.nome||''}
function savePrefs(sync){try{localStorage.setItem(LP,JSON.stringify(P))}catch{}if(typeof lnPedir==='function')lnPedir();if(typeof avPedir==='function')avPedir();if(!mdoc)ggDirtyP();applyPrefs();if(sync&&mdoc){meta.prefs={nome:P.nome,tema:P.tema,cor:P.cor,calmo:P.calmo,rot:P.rot,fer:P.fer,ini:P.ini,lem:P.lem,ant:P.ant,meta:P.meta,foto:P.foto||'',gimp:P.gimp||0,fech:P.fech!==false,fh:P.fh||21};mdoc.set(meta).catch(()=>toast('Não consegui salvar'))}}
function saveEv(){try{localStorage.setItem(LS,JSON.stringify(ev))}catch{toast('Sem espaço no aparelho: não consegui salvar')}ggDirty();render()}
async function put(e){if(col){try{await col.doc(e.id).set(e)}catch{toast('Não consegui salvar')}return}const i=ev.findIndex(x=>x.id===e.id);i<0?ev.push(e):ev[i]=e;saveEv()}
async function del(id){if(col){try{await col.doc(id).delete()}catch{}return}ev=ev.filter(x=>x.id!==id);saveEv()}
/* vários de uma vez: salva e redesenha uma vez só (importar, apagar tudo, planejar o dia) */
async function putMany(L){if(col){for(const e of L)await put(e);return}const ix=new Map(ev.map((x,i)=>[x.id,i]));for(const e of L){const i=ix.get(e.id);if(i==null){ix.set(e.id,ev.length);ev.push(e)}else ev[i]=e}saveEv()}
async function delMany(ids){if(col){for(const id of ids)await del(id);return}const S=new Set(ids);ev=ev.filter(x=>!S.has(x.id));saveEv()}
function saveMeta(){if(mdoc){mdoc.set(meta).catch(()=>toast('Não consegui salvar'))}else{try{localStorage.setItem('leo-meta',JSON.stringify(meta))}catch{}ggDirty()}render()}
/* quanto antes avisar: o tempo do próprio compromisso (e.av, em minutos) ou o geral das Configurações */
const avMin=e=>Number.isInteger(e.av)?e.av:+P.ant||15;
function dayItems(k){const wd=new Date(k+'T12:00').getDay();const R=P.rot===false?[]:(meta.rot||BASE).filter(r=>r.w.includes(wd)&&!meta.gone.includes(r.id)&&!(meta.skip[r.id]||[]).includes(k)).map(r=>{const q=r.id+'@'+r.h;return{id:r.id,k:q,t:r.t,h:r.h,f:r.f,n:r.n,...(meta.ov||{})[q],d:k,r:1}});return evOn(k).concat(R)}
let view='dia',dir=0,anim=0;
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const addD=(k,x)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+x);return ymd(d)};
const wkStart=k=>addD(k,-new Date(k+'T12:00').getDay());
const cc=e=>COL[[...e.t][0]]||'var(--a2)',clean=t=>t.replace(/^[\p{Extended_Pictographic}️‍\s]+/u,''),vis=L=>L.filter(e=>e.id!=='sono'),plural=(x,s,p)=>x+' '+(x===1?s:p);
const byH=(a,b)=>(a.h?mm(a.h):-1)-(b.h?mm(b.h):-1);
COL['📚']='#9b7bff';COL['📝']='#ff6fa8';
const DN=['dom','seg','ter','qua','qui','sex','sáb'],CAT={'🏫':'Escola','💼':'Trabalho e curso','🍽':'Refeições','⛪':'Igreja','📚':'Estudo','📝':'Organização'},CC={'Escola':'#4aa3ff','Trabalho e curso':'#ff8a3a','Refeições':'#2fb884','Igreja':'#e0ad2e','Estudo':'#9b7bff','Organização':'#ff6fa8'};
function dur(m){m=Math.max(0,Math.round(m));return Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'')}
function span(a,b){return(mm(b)-mm(a)+1440)%1440}
function dName(k){return cap(new Date(k+'T12:00').toLocaleDateString('pt-BR',{weekday:'long'}))}
function pat(w){return w.length===7?'d':w.length===5&&w.every(x=>x>=1&&x<=5)?'u':w.length===1?'s':'k'}
/* e.dm: repete todo mês nesse dia; em mês mais curto, cai no último dia. e.mp: dia sem número fixo, como o quinto dia útil (leoMp) */
const mensal=e=>!!(e.dm||e.mp),noMes=(e,k)=>/^m/.test(e.mp||'')?noCm(e,k):e.mp?leoYmd(leoMp(e.mp,+k.slice(0,4),+k.slice(5,7)-1))===k:+k.slice(8)===Math.min(e.dm,new Date(+k.slice(0,4),+k.slice(5,7),0).getDate());
/* mp 'm6-12': a cada 6 meses, no dia 12, contando a partir de e.d; 'm12-3' é todo ano */
const noCm=(e,k)=>{const a=/^m(\d+)-(\d+)$/.exec(e.mp),y=+k.slice(0,4),m=+k.slice(5,7);return !!a&&(y*12+m-e.d.slice(0,4)*12-e.d.slice(5,7))%a[1]===0&&+k.slice(8)===Math.min(+a[2],new Date(y,m,0).getDate())},cmTx=n=>n===12?'todo ano':n%12?'a cada '+n+' meses':'a cada '+n/12+' anos';
/* e.cd: repete de cd em cd dias, contando a partir de e.d (14 = a cada 2 semanas) */
const noCd=(e,k)=>k>=e.d&&(nDias(e.d,k)-1)%e.cd===0,cdTx=n=>n===2?'Dia sim, dia não':n%7?'A cada '+n+' dias':'A cada '+n/7+' semanas';
/* e.ate: último dia. Sem repetição, o compromisso ocupa do dia e.d até e.ate (viagem); com repetição, ela para em e.ate */
const varios=e=>!!e.ate&&!e.w&&!mensal(e)&&!e.cd&&e.ate>e.d,noDia=(e,k)=>k>=e.d&&k<=(e.ate||e.d),nDias=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5)+1;
const ORDS=['','primeiro','segundo','terceiro','quarto','quinto','sexto','sétimo','oitavo','nono','décimo'];
/* "todo quinto dia útil", "toda última sexta do mês" */
function mpTx(mp){if(/^m/.test(mp))return cmTx(parseInt(mp.slice(1),10));const a=/^([us])(-?\d+)(?:-(\d))?$/.exec(mp),wd=+a[3],fem=a[1]==='s'&&wd>0&&wd<6,o=+a[2]<0?'último':ORDS[+a[2]]||a[2]+'º';return(fem?'toda ':'todo ')+(fem?o.replace(/o$/,'a'):o)+(a[1]==='u'?' dia útil':' '+['domingo','segunda','terça','quarta','quinta','sexta','sábado'][wd]+' do mês')}
const diaDe=(e,k)=>varios(e)?'dia '+nDias(e.d,k)+' de '+nDias(e.d,e.ate):'';
function evOn(k){const wd=new Date(k+'T12:00').getDay(),o=[];for(const e of ev){if(varios(e)){if(noDia(e,k))o.push(e)}else if(e.ate&&k>e.ate)continue;else if(mensal(e)||e.cd){if(k>=e.d&&(mensal(e)?noMes(e,k):noCd(e,k))&&!(e.x||[]).includes(k))o.push({...e,d:k,rr:1})}else if(e.w){if(k>=e.d&&e.w.includes(wd)&&!(e.x||[]).includes(k))o.push({...e,d:k,rr:1})}else if(e.d===k)o.push(e)}return o}
function night(k){const A=dayItems(k).filter(e=>e.id==='sono'&&e.h&&mm(e.h)>=720),B=dayItems(addD(k,1)).filter(e=>e.id==='sono'&&e.h&&mm(e.h)<720);const s=A.length?mm(A[0].h):B.length?mm(B[0].h)+1440:1410,w=B.length&&B[0].f?mm(B[0].f):420;return{s,w,len:1440-s+w}}
function lastEnd(k){let m=null;dayItems(k).forEach(e=>{if(e.id==='sono'||!e.h||mm(e.h)<720)return;const f=e.f?mm(e.f):mm(e.h)+60;if(m==null||f>m)m=f});return m}
function clash(n,e){if(!n.h)return'';const s=mm(n.h),f=n.f?mm(n.f):s+60;for(const x of dayItems(n.d)){if(!x.h||(e&&x.id===e.id&&(x.k||'')===(e.k||'')))continue;const xs=mm(x.h),xf=x.f?mm(x.f):xs+60;if(s<xf&&xs<f)return x.id==='sono'?'Marcado, mas cai no seu horário de sono':'Marcado, mas choca com '+clean(x.t)}return''}
function ask(e){if(e.rr){const S=ev.find(x=>x.id===e.id);return scope('Apagar “'+e.t+'”?','Só neste dia',()=>{if(S)put({...S,x:[...(S.x||[]),e.d]})},'Apagar toda a série',()=>del(e.id))}
 scope('Apagar “'+e.t+'”?',e.r?'Só neste dia':'Apagar',()=>{if(e.r){skip(e);saveMeta()}else del(e.id)},e.r&&'Apagar sempre',()=>{meta.gone.push(e.id);saveMeta()})}
function tiles(L){const st=h('div','stt');L.forEach(([v,l],i)=>{const d=h('div','gx');d.style.animationDelay=i*.06+'s';d.append(h('b',0,v),h('small',0,l));st.append(d)});return st}
COL['❤']='#ff4d6d';
COL['📅']='#4285f4';COL['✅']='#34c759';
