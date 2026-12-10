/* Login com Microsoft (conta pessoal, escolar ou do trabalho): a agenda fica na pasta do app no OneDrive,
   "Aplicativos/Léo". O escopo Files.ReadWrite.AppFolder só deixa o Léo abrir essa pasta, nada fora dela.
   Site: login por janela (OAuth com PKCE, sem segredo); a volta passa por ms.html. App: plugin SocialLogin (oauth2).
   MS_ID é o "ID do aplicativo (cliente)" registrado no Microsoft Entra: preencha com npm run microsoft -- <id>.
   Vazio = o botão "Continuar com Microsoft" fica escondido. */
const MS_ID='';
const MS_AUT='https://login.microsoftonline.com/common/oauth2/v2.0/',MS_SC='openid profile email offline_access User.Read Files.ReadWrite.AppFolder',MS_API='https://graph.microsoft.com/v1.0/',MS_NAT='com.dhiogotomaz.leo://auth';
var msNat=null,msCb=null;
function msRed(){return location.origin+location.pathname.replace(/[^/]*$/,'')+'ms.html'}
function msB64(b){let t='';new Uint8Array(b).forEach(x=>t+=String.fromCharCode(x));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function msRnd(n){return msB64(crypto.getRandomValues(new Uint8Array(n)))}
/* O token de renovação fica no aparelho para o Léo sincronizar sozinho. Ele só serve para a pasta do Léo. */
function msR(v){if(v===undefined)return ggGet('leo-ms-r');ggSet('leo-ms-r',v||null)}
function msTokOk(j){if(!j||typeof j.access_token!=='string'||!j.access_token)throw new Error((j&&j.error)||'sem token');G.tok=j.access_token;G.exp=Date.now()+(+j.expires_in||3600)*1000;if(typeof j.refresh_token==='string')msR(j.refresh_token);ggSave();return j}
async function msTok(campos){const r=await fetch(MS_AUT+'token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:MS_ID,scope:MS_SC,...campos})});
 let j={};try{j=await r.json()}catch{}if(!r.ok)throw new Error(j.error||('http '+r.status));return msTokOk(j)}
function msNatIni(){if(msNat!==null)return msNat;msNat=false;const SL=leoPlugin('SocialLogin');if(!SL||!MS_ID)return msNat;
 const pronto=SL.initialize({oauth2:{microsoft:{appId:MS_ID,authorizationBaseUrl:MS_AUT+'authorize',accessTokenEndpoint:MS_AUT+'token',redirectUrl:MS_NAT,scope:MS_SC,pkceEnabled:true,responseType:'code'}}});pronto.catch(()=>{});return msNat={SL,pronto}}
function msNatTok(r){const g=r&&(r.result||r)||{},a=g.accessToken;const tok=typeof a==='string'?a:a&&typeof a.token==='string'?a.token:'';if(!tok)throw new Error('sem token');
 return msTokOk({access_token:tok,expires_in:g.expiresIn||3600,refresh_token:g.refreshToken||undefined})}
/* full: escolher a conta. Sem full: renovar com a conta de antes. */
async function msAuth(full,done){if(!MS_ID){toast('O login com Microsoft ainda não está ativado.');return done(false,{type:'popup_closed'})}
 if(!full&&msR()){try{await msRenova1();return done(true,{})}catch{}}
 if(LEO_NATIVO){const n=msNatIni();if(!n)return done(false,{erro:'plugin'});
  try{await n.pronto;msNatTok(await n.SL.login({provider:'oauth2',options:{providerId:'microsoft',prompt:full?'select_account':undefined,loginHint:!full&&G.email||undefined}}));done(true,{})}
  catch(e){const c=String(e&&(e.code||e.message)||e);done(false,/cancel/i.test(c)?{type:'popup_closed'}:{erro:c})}return}
 /* a janela precisa abrir já no toque; o endereço entra depois de calcular o PKCE */
 const w=window.open('','leo-ms','width=500,height=680'),ver=msRnd(48),st=msRnd(16);
 const dg=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ver));
 const q=new URLSearchParams({client_id:MS_ID,response_type:'code',redirect_uri:msRed(),scope:MS_SC,state:st,code_challenge:msB64(dg),code_challenge_method:'S256',response_mode:'query',prompt:full?'select_account':''});
 if(!full&&G.email)q.set('login_hint',G.email);if(!q.get('prompt'))q.delete('prompt');
 ggSet('leo-ms-pk',{ver,st,jan:!!w,t:Date.now()});ggSet('leo-ms-cb',null);msCb=done;
 const u=MS_AUT+'authorize?'+q;if(w)w.location.href=u;else location.href=u}
/* ms.html grava a resposta em localStorage (funciona com janela ou com a página inteira) */
async function msVolta(){const pk=ggGet('leo-ms-pk'),cb=ggGet('leo-ms-cb');if(!pk||!cb)return;ggSet('leo-ms-pk',null);ggSet('leo-ms-cb',null);
 const done=msCb||((ok,r)=>ggFim('microsoft',ok,r));msCb=null;
 try{const p=new URLSearchParams(cb.q||'');if(p.get('error'))return done(false,/cancel|access_denied/.test(p.get('error'))?{type:'popup_closed'}:{erro:p.get('error')});
  if(!p.get('code')||p.get('state')!==pk.st||Date.now()-pk.t>15*60000)return done(false,{erro:'estado'});
  await msTok({grant_type:'authorization_code',code:p.get('code'),redirect_uri:msRed(),code_verifier:pk.ver});done(true,{})}
 catch(e){done(false,{erro:String(e&&e.message||e)})}}
async function msRenova1(){const rt=msR();if(!rt)throw new Error('sem renovação');
 if(LEO_NATIVO){const n=msNatIni();if(!n)throw new Error('plugin');await n.pronto;return msNatTok(await n.SL.refreshToken({provider:'oauth2',providerId:'microsoft',refreshToken:rt}))}
 try{return await msTok({grant_type:'refresh_token',refresh_token:rt})}catch(e){if(/invalid_grant/.test(e.message))msR(null);throw e}}
function msRenova(done){msRenova1().then(()=>done(true),()=>done(false))}
async function msFetch(path,o){o=o||{};const r=await fetch(MS_API+path,{...o,headers:{Authorization:'Bearer '+G.tok,...(o.headers||{})}});
 if(r.status===401){G.exp=0;ggSave();throw new Error('401')}if(r.status===404)return null;
 if(!r.ok){let m='';try{const j=await r.json();m=j.error&&(j.error.code||j.error.message)||''}catch{}throw new Error('http '+r.status+(m?' '+m:''))}return r}
async function msPerfil(){const u=await (await msFetch('me?$select=displayName,mail,userPrincipalName')).json();return {email:u.mail||u.userPrincipalName||'',name:u.displayName||''}}
const MS_ARQ='me/drive/special/approot:/leo.json:/content';
NV.microsoft={nome:'Microsoft',nuvem:'OneDrive',async ler(){const r=await msFetch(MS_ARQ);return r?r.json():null},
 async gravar(d){await msFetch(MS_ARQ,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({app:'leo',v:1,t:Date.now(),...d})})}};
function msSair(){msR(null);try{if(LEO_NATIVO){const n=msNatIni();if(n)n.pronto.then(()=>n.SL.logout({provider:'oauth2',providerId:'microsoft'})).catch(()=>{})}}catch{}}
if(typeof claude==='undefined'){
 $('#ms-login').hidden=!MS_ID;
 addEventListener('storage',e=>{if(e.key==='leo-ms-cb'&&e.newValue)msVolta()});
 msVolta();}
