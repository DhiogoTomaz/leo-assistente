/* Avisos com o Léo fechado, no site (Web Push). O servidor (avisos/avisos.mjs) recebe só os horários e o endereço de aviso deste aparelho;
   o que está escrito em cada compromisso fica aqui (js/avisos-banco.js) e quem mostra é avisos-sw.js.
   Os próximos 14 dias ficam agendados e são refeitos quando a agenda ou as preferências mudam e a cada vez que o Léo abre. */
const AV_API='https://leo-avisos.dhiogotomaz.workers.dev',AV_K='leo-av-teste',AV_DIAS=14;
const AV_PODE=typeof claude==='undefined'&&!LEO_NATIVO&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&'indexedDB' in window;
const AV_IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
let avT=0,avQ=Promise.resolve(),avOcup=false;
function avLer(){try{const x=JSON.parse(localStorage.getItem(AV_K)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return{}}}
function avGrava(x){try{x?localStorage.setItem(AV_K,JSON.stringify(x)):localStorage.removeItem(AV_K)}catch{}}
const avLigado=()=>AV_PODE&&Notification.permission==='granted'&&!!avLer().id;
const avPost=(rota,d)=>fetch(AV_API+rota,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d),keepalive:true}).then(r=>{if(!r.ok)throw new Error('avisos '+r.status);return r.json()});
function avLista(){const n=Date.now(),L=[],vi=new Set(),te=avLer().teste;if(te&&te>n)L.push({key:'teste',at:te,t:'Funcionou!',b:'É assim que o Léo avisa você, mesmo fechado.'});if(P.lem===false)return L;
 const t0=ymd(new Date()),em=(k,m)=>{const[y,mo,d]=k.split('-');return new Date(+y,mo-1,+d,0,m).getTime()},add=o=>{if(o.at>n&&!vi.has(o.key)){vi.add(o.key);L.push(o)}};
 for(let i=0;i<AV_DIAS;i++){const k=addD(t0,i);for(const e of dayItems(k))if(e.h&&e.id!=='sono'&&!e.ok){const s=mm(e.h),t=clean(e.t);add({key:k+'|'+t+'|'+s,at:em(k,s-avMin(e)),c:em(k,s),t})}
  const s=night(k).s-30;add({key:k+'|sono',at:em(k,s),t:'Hora de desacelerar',b:'Você deita às '+fm(s+30)+'. Hora de largar o celular.'});
  if(P.fech!==false&&!fcReg(k))add({key:k+'|fechar',at:em(k,(+P.fh||21)*60),t:'Vamos fechar o dia?',b:'Dois minutinhos para ver o que você fez e deixar amanhã pronto.'})}
 return L.sort((a,b)=>a.at-b.at).slice(0,200)}
/* Manda ao servidor só quando algum horário mudou. Sem internet, tenta de novo na próxima mudança, ao voltar a conexão ou ao abrir. */
async function avEnviar(){if(!avLigado()||!G.email||!$('#home').classList.contains('on'))return false;const x=avLer(),L=avLista(),horas=[...new Set(L.map(o=>o.at))],sig=x.end+'|'+horas.join();
 await Promise.all([avBancoTroca(L),sig===x.sig?0:avPost('/agendar',{id:x.id,endereco:x.end,horas}).then(()=>{const y=avLer();if(y.id===x.id)avGrava({...y,sig})})]);return true}
function avPedir(ms){if(!AV_PODE||!avLer().id)return;clearTimeout(avT);avT=setTimeout(()=>{avQ=avQ.then(avEnviar).catch(()=>{})},ms==null?1200:ms)}
async function avInscrever(){const reg=await navigator.serviceWorker.register('avisos-sw.js',{scope:'./'});await avPronto(reg);let s=await reg.pushManager.getSubscription();
 if(!s){const r=await fetch(AV_API+'/chave');if(!r.ok)throw new Error('chave');const{chave}=await r.json(),b=atob(chave.replace(/-/g,'+').replace(/_/g,'/'));s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(b,c=>c.charCodeAt(0))})}
 return s.endpoint}
/* ready pode devolver o service worker da versão oficial, que cobre o site todo: espera o nosso. */
function avPronto(reg){return new Promise(ok=>{const w=reg.active||reg.waiting||reg.installing;if(!w||w.state==='activated')return ok();w.addEventListener('statechange',()=>{if(w.state==='activated')ok()})})}
async function avLigar(){if(avOcup)return;avOcup=true;avTxt();try{
  if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted'){toast(Notification.permission==='denied'?'O navegador bloqueou os avisos. Libere as notificações deste site nas configurações dele.':'Sem a permissão, os avisos só aparecem com o Léo aberto.');return}
  const end=await avInscrever();avGrava({id:[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join(''),end});if(!await avEnviar())throw new Error('envio');toast('Pronto! Agora o Léo avisa você mesmo fechado.')
 }catch{await avDesligar();toast('Não consegui ligar os avisos agora. Confira a internet e tente de novo.')}finally{avOcup=false;avTxt()}}
/* Apaga tudo: no servidor, neste aparelho e no navegador. */
async function avDesligar(){const x=avLer();avGrava(null);clearTimeout(avT);if(!AV_PODE)return;
 await Promise.all([x.id?avPost('/apagar',{id:x.id}).catch(()=>{}):0,avBancoTroca([]).catch(()=>{}),navigator.serviceWorker.getRegistration('./').then(r=>r&&/avisos-sw\.js$/.test((r.active||{}).scriptURL||'')&&r.pushManager.getSubscription()).then(s=>s&&s.unsubscribe()).catch(()=>{})])}
async function avTestar(){const x=avLer();if(!x.id)return;avGrava({...x,teste:Date.now()+6e4});try{await avEnviar();toast('Agora feche o Léo e bloqueie a tela. O aviso chega em 1 minuto.')}catch{toast('Sem conexão com o servidor de avisos. Tente de novo em instantes.')}}
function avTxt(){if(typeof avConv==='function')avConv();const t=$('#s-pusht'),c=$('#s-push');if(!t||!c)return;const lig=avLigado();c.checked=lig||avOcup;c.disabled=avOcup;$('#s-ptest').hidden=!lig;
 t.textContent=avOcup?'Ligando…':lig?'Ligados neste aparelho':!AV_PODE?(AV_IOS?'No iPhone, coloque o Léo na tela de início e abra por lá':'Este navegador não recebe avisos'):Notification.permission==='denied'?'Bloqueados. Libere as notificações nas configurações do navegador':'O lembrete chega na tela bloqueada'}
$('#s-push').onchange=async e=>{if(!AV_PODE){e.target.checked=false;return toast(AV_IOS?'No Safari, toque em Compartilhar e em Adicionar à Tela de Início. Depois abra o Léo por lá.':'Este navegador não recebe avisos. No celular, use o Chrome ou o Safari.')}
 if(e.target.checked)return avLigar();await avDesligar();avTxt();toast('Avisos com o Léo fechado desligados')};
$('#s-ptest').onclick=avTestar;
addEventListener('online',()=>avPedir(0));
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(avT);avEnviar().catch(()=>{})}else{avTxt();avPedir(0)}});
/* O navegador pode trocar o endereço de aviso sozinho: confere ao abrir. */
if(avLigado())avInscrever().then(end=>{const x=avLer();if(x.id&&x.end!==end)avGrava({...x,end,sig:''});avPedir(0)}).catch(()=>{});
else if(AV_PODE&&avLer().id&&Notification.permission==='denied')avDesligar();
avTxt();
