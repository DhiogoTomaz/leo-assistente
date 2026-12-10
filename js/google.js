/* Login com Google: perfil e agenda numa pasta privada do app no Drive (escopo drive.appdata). Não toca na Agenda do Google.
   Sincronização: junta as mudanças deste aparelho com as do Drive comparando com a última versão sincronizada (base). */
/* No app (iPhone/Android) o login é nativo, pelo plugin SocialLogin: o Google não deixa entrar por popup dentro de um WebView.
   GG_ID é o cliente "Aplicativo da Web" (site e Android). GG_IOS é o cliente "iOS": preencha com npm run google:ios -- <id>. */
const GG_IOS='';
const GG_ID='714160559349-2oqbpit10ku8cllpl2akn3tvgd3kdc3q.apps.googleusercontent.com',GG_DA='https://www.googleapis.com/auth/drive.appdata',GG_SC='openid email profile '+GG_DA,GG_API='https://www.googleapis.com/';
var ggNat=null,ggNatT=0,ggArmado=0,ggAutoT=0,ggPill=0,ggTc=null,ggCb=null,ggApplying=0,ggTimer=0,ggBusy=0,ggFull=!G.email,ggLastP=JSON.stringify({...P,modo:0});
function ggSave(){const{tok,exp,...rest}=G;try{localStorage.setItem('leo-g',JSON.stringify(rest))}catch{}try{tok?sessionStorage.setItem('leo-g-tok',JSON.stringify({tok,exp})):sessionStorage.removeItem('leo-g-tok')}catch{}}
function ggGet(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
function ggSet(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}
function ggOk(){return !!(G.tok&&G.exp>Date.now()+60000)}
function ggLoad(){return new Promise((ok,no)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return ok();let s=document.querySelector('script[data-gsi]');if(!s){s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.dataset.gsi='1';document.head.appendChild(s)}s.addEventListener('load',()=>ok());s.addEventListener('error',()=>no(new Error('gsi')));setTimeout(()=>no(new Error('tempo')),20000)})}
function ggInit(){if(ggTc||!(window.google&&google.accounts&&google.accounts.oauth2))return ggTc;
 ggTc=google.accounts.oauth2.initTokenClient({client_id:GG_ID,scope:GG_SC,callback:r=>{const f=ggCb;ggCb=null;if(r&&r.access_token){G.tok=r.access_token;G.exp=Date.now()+(+r.expires_in||3600)*1000;ggSave();f&&f(true,r)}else f&&f(false,r)},error_callback:e=>{const f=ggCb;ggCb=null;f&&f(false,e)}});return ggTc}
function ggNatIni(){if(ggNat!==null)return ggNat;ggNat=false;const SL=leoPlugin('SocialLogin'),ios=leoPlataforma()==='ios';
 if(!SL||(ios&&!GG_IOS))return ggNat; /* sem o cliente iOS o SDK do Google fecharia o app */
 const pronto=SL.initialize({google:ios?{iOSClientId:GG_IOS,mode:'online'}:{webClientId:GG_ID,mode:'online'}});pronto.catch(()=>{});return ggNat={SL,pronto}}
/* full: escolher a conta de novo. so: só renovar sem mostrar nada (iPhone renova sozinho; no Android só se o token ainda vale). */
async function ggNatAuth(full,done,so){const n=ggNatIni();if(!n){if(!so)toast('O login com Google ainda não está ativado nesta versão do app.');return done(false,{type:'popup_closed'})}
 try{await n.pronto;let tok='',perfil=null;
  if(!full){try{const r=await n.SL.getAuthorizationCode({provider:'google'});tok=r&&typeof r.accessToken==='string'?r.accessToken:''}catch{}}
  if(!tok&&so&&leoPlataforma()!=='android')return done(false,{type:'popup_closed'});
  if(!tok){const and=leoPlataforma()==='android',r=await n.SL.login({provider:'google',options:{scopes:[GG_DA],forcePrompt:!!full,...(and&&(so||!full)?{style:'bottom',autoSelectEnabled:true,filterByAuthorizedAccounts:true}:{})}});
   const g=r&&r.result||{};tok=g.accessToken&&typeof g.accessToken.token==='string'?g.accessToken.token:'';perfil=g.profile||null}
  if(!tok)throw new Error('sem token');
  G.tok=tok;G.exp=Date.now()+50*60000;ggSave();done(true,{nativo:1,perfil})}
 catch(e){const c=String(e&&(e.code||e.message)||e);done(false,/cancel/i.test(c)?{type:'popup_closed'}:{erro:c})}}
/* Renovação automática do acesso ao Google, sem a pessoa tocar em nada de propósito.
   App: renova em silêncio (iPhone pelo Google Sign-In; Android escolhendo sozinho a conta já autorizada).
   Site: o Google só abre a janela de renovação depois de um toque; então o próximo toque em qualquer lugar do Léo renova
   (a janela abre e fecha sozinha, porque a permissão já foi dada). O aviso "Toque para sincronizar" só aparece se isso falhar. */
function ggAuto(){if(!G.email||typeof claude!=='undefined'||ggOk())return;
 if(LEO_NATIVO){if(Date.now()-ggNatT<60000)return;ggNatT=Date.now();ggNatAuth(false,(ok)=>{if(ok){ggFull=false;ggPill=0;ggSync(false)}else{ggPill=1;ggUI()}},true);return}
 if(ggArmado||ggFull||Date.now()-ggAutoT<5*60000)return;ggArmado=1;
 const f=e=>{if(e.target&&e.target.closest&&e.target.closest('#gpill,#g-sync,#g-in,#g-login,#g-out'))return;document.removeEventListener('click',f,true);ggArmado=0;if(ggOk()||!ggInit())return;ggAutoT=Date.now();
  ggAuth(false,(ok,r)=>{if(ok){ggPill=0;ggSync(false)}else{ggPill=1;if(!(r&&r.type==='popup_closed'))ggFull=true;ggUI()}})};
 document.addEventListener('click',f,true)}
function ggAuth(full,done){if(LEO_NATIVO)return ggNatAuth(full,done);if(!ggInit()){toast('Carregando o Google… tente de novo em instantes');ggLoad().then(ggInit).catch(()=>toast('Sem conexão com o Google'));return}ggCb=done;ggTc.requestAccessToken(full?{prompt:'select_account'}:{prompt:'',login_hint:G.email||''})}
async function ggFetch(path,o){o=o||{};const r=await fetch(GG_API+path,{...o,headers:{Authorization:'Bearer '+G.tok,...(o.headers||{})}});if(r.status===401){G.exp=0;ggSave();throw new Error('401')}if(!r.ok){let m='';try{const j=await r.json(),e=j.error||{},d=(e.details||[]).find(x=>x.reason)||{};m=d.reason||(e.errors&&e.errors[0]&&e.errors[0].reason)||e.status||''}catch{}throw new Error('http '+r.status+(m?' '+m:''))}return r}
async function ggFind(){const j=await (await ggFetch('drive/v3/files?spaces=appDataFolder&fields=files(id)&q='+encodeURIComponent("name='leo.json'"))).json();return j.files&&j.files[0]}
async function ggRead(id){return (await ggFetch('drive/v3/files/'+id+'?alt=media')).json()}
async function ggWrite(id,data){const body=JSON.stringify({app:'leo',v:1,t:Date.now(),...data});if(id){await ggFetch('upload/drive/v3/files/'+id+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body});return id}
 const b='leo'+Math.random().toString(36).slice(2),m=JSON.stringify({name:'leo.json',parents:['appDataFolder'],mimeType:'application/json'});
 const r=await ggFetch('upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:'--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+m+'\r\n--'+b+'\r\nContent-Type: application/json\r\n\r\n'+body+'\r\n--'+b+'--'});return (await r.json()).id}
function ggSnap(){const p={...P};delete p.modo;return {ev,meta,prefs:p}}
function ggData(R){R=R&&typeof R==='object'?R:{};return {ev:leoLimpaEventos(R.ev),meta:leoLimpaDados(R.meta),prefs:leoLimpaPrefs(R.prefs)}}
function ggStr(x){return JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((o,q)=>(o[q]=v[q],o),{}):v)}
function ggEq(a,b){return ggStr(a)===ggStr(b)}
function ggObj(x){return x&&typeof x==='object'&&!Array.isArray(x)}
function ggKey(x){return ggObj(x)&&x.id!=null?'i'+x.id:typeof x!=='object'?'v'+String(x):null}
/* junta 3 versões: base (última sincronizada), deste aparelho e do Drive. Quem mudou ganha; se os dois mudaram a mesma coisa, ganha este aparelho. */
function ggM3(b,l,r){if(ggEq(l,r))return l;if(ggEq(l,b))return r;if(ggEq(r,b))return l;
 if(ggObj(l)&&ggObj(r)){const o={},B=ggObj(b)?b:{};for(const k of new Set([...Object.keys(l),...Object.keys(r)])){const v=ggM3(B[k],l[k],r[k]);if(v!==undefined)o[k]=v}return o}
 if(Array.isArray(l)&&Array.isArray(r)&&[...l,...r].every(x=>ggKey(x)!==null)){const mb=new Map((Array.isArray(b)?b:[]).filter(x=>ggKey(x)!==null).map(x=>[ggKey(x),x])),ml=new Map(l.map(x=>[ggKey(x),x])),mr=new Map(r.map(x=>[ggKey(x),x])),out=[];
  for(const k of new Set([...ml.keys(),...mr.keys()])){const v=ggM3(mb.get(k),ml.get(k),mr.get(k));if(v!==undefined)out.push(v)}return out}
 return l===undefined?r:l}
function ggHas(){if(ev.length)return true;return Object.values(meta||{}).some(v=>v&&(Array.isArray(v)?v.length:typeof v==='object'?Object.keys(v).length:true))}
function ggApply(D){ggApplying=1;try{ev=D.ev;meta={gone:[],skip:{},done:{},ov:{},...D.meta};localStorage.setItem(LS,JSON.stringify(ev));localStorage.setItem('leo-meta',JSON.stringify(meta));P={...P,...D.prefs,modo:P.modo};savePrefs();ggLastP=JSON.stringify({...P,modo:0})}catch{}ggApplying=0;
 render();try{if(stack.includes('metas'))metasView();if(stack.includes('tar'))tarView();if(stack.includes('sono'))sonoView()}catch{}}
function ggDirty(){if(ggApplying||!G.email||typeof claude!=='undefined')return;ggSet('leo-g-pend',1);clearTimeout(ggTimer);ggTimer=setTimeout(()=>ggSync(),2500);ggUI()}
function ggDirtyP(){if(ggApplying)return;const s=JSON.stringify({...P,modo:0});if(s!==ggLastP){ggLastP=s;ggDirty()}}
async function ggSync(manual){if(!G.email||typeof claude!=='undefined')return;
 if(!ggOk()){ggUI();if(!manual)ggAuto();if(manual)ggAuth(ggFull,(ok,r)=>{if(ok){ggFull=false;ggSync(true)}else{ggFull=true;if(!(r&&r.type==='popup_closed'))toast('Toque de novo para entrar no Google')}});return}
 if(ggBusy){ggBusy=2;return}ggBusy=1;ggUI();
 try{const f=await ggFind(),L=ggSnap(),B=ggGet('leo-g-base');
  if(!f){await ggWrite(null,L);ggSet('leo-g-base',L)}
  else{const R=ggData(await ggRead(f.id));
   if(!B){const M=ggHas()?ggM3(undefined,R,L):R;if(!ggEq(M,R))await ggWrite(f.id,M);if(!ggEq(M,L))ggApply(M);ggSet('leo-g-base',M);if(ggHas()&&M!==R&&manual!==false)toast('Juntei a agenda deste aparelho com a do Google')}
   else{const M=ggM3(B,L,R);if(!ggEq(M,R))await ggWrite(f.id,M);if(!ggEq(M,L))ggApply(M);ggSet('leo-g-base',M)}}
  ggSet('leo-g-pend',null);G.last=Date.now();delete G.err;ggSave();if(manual)toast('Tudo sincronizado')}
 catch(e){const m=String(e&&e.message||e);G.err=m;ggSave();if(/storageQuotaExceeded|quotaExceeded/.test(m))ggFullWarn(manual);if(manual)toast(m==='401'?'Toque de novo para entrar no Google':/accessNotConfigured|SERVICE_DISABLED/.test(m)?'A Google Drive API não está ativada no projeto do Google Cloud':/storageQuotaExceeded|quotaExceeded/.test(m)?'Seu armazenamento do Google está cheio. Libere espaço em one.google.com/storage':/insufficient|SCOPE|PERMISSION/i.test(m)?'Falta a permissão do Drive: saia do Google e entre de novo':'Não consegui sincronizar ('+m+')')}
 const again=ggBusy===2;ggBusy=0;ggUI();if(again)ggSync()}
function ggAsk(id,R){const n=R.ev.length;
 scope('Sua conta Google já tem uma agenda do Léo'+(n?' ('+n+' compromisso'+(n>1?'s':'')+')':'')+'. Qual você quer manter?','Usar a do Google',()=>{ggApply(R);ggSet('leo-g-base',R);ggSet('leo-g-pend',null);G.last=Date.now();ggSave();ggUI();toast('Agenda do Google carregada')},
  'Usar a deste aparelho',async()=>{const L=ggSnap();try{await ggWrite(id,L);ggSet('leo-g-base',L);ggSet('leo-g-pend',null);G.last=Date.now();ggSave();toast('Agenda deste aparelho salva no Google')}catch{toast('Não consegui sincronizar agora')}ggUI()})}
function ggLogin(){ggAuth(true,async(ok,r)=>{if(!ok){if(!(r&&r.type==='popup_closed'))toast('Não consegui entrar com o Google');return}
 if(!(r&&r.nativo)&&!google.accounts.oauth2.hasGrantedAllScopes(r,GG_DA)){G.tok='';ggSave();toast('Para guardar sua agenda, deixe marcada a permissão do Drive');return}
 try{const u=await (await ggFetch('oauth2/v3/userinfo')).json();if(G.email&&u.email!==G.email)ggSet('leo-g-base',null);if(!u||typeof u.email!=='string'||!u.email)throw 0;G.email=leoTexto(u.email,254);G.name=leoTexto(u.name||'',80);G.pic=typeof u.picture==='string'&&LEO_FOTO.test(u.picture)?u.picture:'';ggFull=false;ggSave()}catch{toast('Não consegui entrar com o Google');return}
 if($('#login').classList.contains('on')){const q=$('#nmq'),v=q&&q.value.trim();P.nome=v||P.nome||(G.name||'').split(' ')[0];if(!P.foto&&G.pic)P.foto=G.pic;enter(true)}
 else if(!P.foto&&G.pic){P.foto=G.pic;savePrefs()}
 toast('Conectado como '+G.email);ggUI();ggSync()})}
function ggOut(){scope('Desconectar do Google? O que está no seu Drive continua lá.','Desconectar e apagar deste aparelho',()=>ggDisc(true),'Só desconectar',()=>ggDisc(false))}
function ggDisc(wipe){try{if(LEO_NATIVO){const n=ggNatIni();if(n)n.pronto.then(()=>n.SL.logout({provider:'google'})).catch(()=>{})}else if(G.tok&&window.google)google.accounts.oauth2.revoke(G.tok,()=>{})}catch{}G={};ggFull=true;ggSave();ggSet('leo-g-base',null);ggSet('leo-g-pend',null);
 if(wipe){try{[LS,'leo-meta',LP,'leo-avisos'].forEach(k=>localStorage.removeItem(k))}catch{}location.reload();return}applyPrefs();ggUI();toast('Google desconectado')}
function ggFullWarn(force){const k='leo-g-cheio',t=+ggGet(k)||0;if(!force&&Date.now()-t<12*36e5)return;ggSet(k,Date.now());
 const al=$('#al');$('#alt').textContent='Seu Google Drive está cheio';$('#als').textContent='Sua agenda continua salva neste aparelho, mas não vai para o Google. Libere espaço para voltar a sincronizar.';
 $('#alv').textContent='Liberar';al.onclick=null;al.classList.remove('nv-al');al.classList.add('on');
 $('#alv').onclick=()=>{al.classList.remove('on');window.open('https://one.google.com/storage','_blank','noopener')};clearTimeout(avisar.t);avisar.t=setTimeout(()=>al.classList.remove('on'),20000)}
function ggUI(){const st=$('#g-st');if(!st)return;const solo=typeof claude==='undefined',on=solo&&!!G.email,ok=ggOk();
 st.textContent=!solo?'Importação direta pelo Claude':on?G.email:'Guarde seu perfil e sua agenda';
 $('#g-in').hidden=!solo||on;$('#g-sync').hidden=!on;$('#g-out').hidden=!on;
 $('#g-last').textContent=ggBusy?'Sincronizando…':!ok?'Toque para conectar de novo':G.err?(/storageQuota/.test(G.err)?'Google Drive cheio: libere espaço para sincronizar':'Erro: '+G.err):ggGet('leo-g-pend')?'Alterações esperando envio':G.last?'Última vez às '+new Date(G.last).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'';
 $('#gpill').hidden=!(on&&!ok&&ggPill&&$('#home').classList.contains('on'))}
$('#g-in').onclick=ggLogin;$('#g-login').onclick=ggLogin;$('#g-sync').onclick=()=>ggSync(true);$('#g-out').onclick=ggOut;$('#gpill').onclick=()=>ggSync(true);
document.addEventListener('visibilitychange',()=>{if(!G.email||typeof claude!=='undefined'||!$('#home').classList.contains('on'))return;if(document.hidden){if(ggOk()&&ggGet('leo-g-pend')){clearTimeout(ggTimer);ggSync()}}else if(ggOk()&&Date.now()-(G.last||0)>30000)ggSync();else if(!ggOk())ggSync();else ggUI()});
if(typeof claude==='undefined'){if(!LEO_NATIVO)ggLoad().then(ggInit).catch(()=>{});setTimeout(()=>{if(G.email&&$('#home').classList.contains('on'))ggSync();ggUI()},800)}
