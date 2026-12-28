/* Uso sem conta. Quem toca no link pelo Instagram (ou outro app com navegador próprio) já cai dentro do Léo, sem login:
   lá o Google não deixa entrar. No site, "Usar sem conta" faz o mesmo.
   Durante o uso, um convite por vez, no mesmo cartão da instalação (#app-dica):
   1. dentro de outro app: abrir no navegador do celular, levando o que já foi anotado;
   2. no navegador: guardar na conta Google (no iPhone isso vem antes da tela inicial, porque o ícone não enxerga
      o que ficou no Safari) e pôr na tela inicial.
   No app das lojas (LEO_NATIVO) só vale o "Usar sem conta" da entrada e o convite para guardar na conta.
   As anotações viajam no fim do endereço (depois do #), parte que o navegador não envia a servidor nenhum. */
const CV_K='leo-convidado',CV_MAX=14000,CV_IOS=!LEO_NATIVO&&(/iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent||'')));
let cvUrl='',cvCabe=true,cvVeio=0;
const cvSolo=()=>typeof claude==='undefined';
/* sem conta e já dentro do Léo */
function cvE(){return cvSolo()&&!G.email&&document.documentElement.classList.contains('dentro')}
function cvTem(){return ev.length>0||(meta.tasks||[]).length>0||(meta.goals||[]).length>0}
/* este aparelho já usa sem conta, ou chegou por outro app */
function cvDireto(){return cvSolo()&&!G.email&&(!!FORA_APP||ggGet(CV_K)===1||!!window.leoUsar)}
function cvEntra(){ggSet(CV_K,1);enter(true);cvInicio()}

/* ===== anotações dentro do endereço ===== */
async function cvPassa(b,F){return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new F('deflate-raw'))).arrayBuffer())}
async function cvAbre(b){const r=new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),L=[];let n=0;
 for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>3e6){r.cancel();throw new Error('grande')}L.push(value)}
 return new Uint8Array(await new Blob(L).arrayBuffer())}
const cvB64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const cvDe64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const cvPrefs=p=>{const o={};['nome','tema','cor','calmo','rot','fer','ini','lem','ant','meta','fech','fh'].forEach(k=>{if(p[k]!==undefined)o[k]=p[k]});return o};
async function cvEmpacota(){const b=new TextEncoder().encode(JSON.stringify({ev,meta,prefs:cvPrefs(P)}));
 try{return 'z'+cvB64(await cvPassa(b,CompressionStream))}catch{return 'j'+cvB64(b)}}
async function cvDesempacota(s){let b=cvDe64(s.slice(1));if(s[0]==='z')b=await cvAbre(b);return ggData(JSON.parse(new TextDecoder().decode(b)))}
function cvBase(){return location.origin+location.pathname}
/* o endereço fica pronto antes do toque: os apps só deixam sair se for na hora do toque */
async function cvPrepara(){let u=cvBase()+'?usar=1';cvCabe=true;if(cvTem()){const d=await cvEmpacota();cvCabe=d.length<=CV_MAX;u=cvBase()+(cvCabe?'?usar=1&veio=1#levar='+d:'?usar=1')}cvUrl=u;return u}

/* ===== sair do navegador de dentro do app ===== */
function cvEndereco(u){const F=FORA_APP;
 if(F.android)return 'intent://'+u.replace(/^https?:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(cvBase()+'?usar=1')+';end';
 /* no iPhone o Instagram e o Threads têm um endereço próprio que abre o navegador do celular; nos outros, o do Safari */
 return F.qual==='Instagram'?'instagram://extbrowser/?url='+encodeURIComponent(u):F.qual==='Threads'?'barcelona://extbrowser/?url='+encodeURIComponent(u):'x-safari-'+u}
function cvSair(){const u=cvUrl||cvBase()+'?usar=1';cvPrepara();
 if(!cvCabe)return cvMaos();
 let foi=false;const ja=()=>{foi=true};document.addEventListener('visibilitychange',ja,{once:true});addEventListener('pagehide',ja,{once:true});
 if(FORA_APP.android||FORA_APP.ios){const a=document.createElement('a');a.href=cvEndereco(u);a.className='sr';document.body.append(a);a.click();a.remove()}
 setTimeout(()=>{document.removeEventListener('visibilitychange',ja);removeEventListener('pagehide',ja);if(!foi&&!document.hidden)cvMaos()},FORA_APP.android||FORA_APP.ios?2600:0)}
/* se o app não deixar sair sozinho: o caminho com a mão */
function cvMaos(){const u=cvUrl;
 if(!cvCabe)return scope('Sua agenda já é grande e não cabe num link. Abra o Léo no navegador do celular para as próximas anotações; as de agora continuam só aqui.','Copiar o link do Léo',()=>cvCopia(cvBase()+'?usar=1'),'','', 'Continuar por aqui');
 scope(CV_IOS?'Não abriu? Copie o link e cole no Safari. Suas anotações vão junto com ele.':'Não abriu? Copie o link e cole no Chrome. Suas anotações vão junto com ele.','Copiar o link',()=>cvCopia(u),'','','Continuar por aqui')}
async function cvCopia(u){let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch{}
 if(!ok)try{const t=document.createElement('textarea');t.value=u;t.setAttribute('readonly','');t.className='sr';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}catch{}
 toast(ok?'Link copiado. Ele leva sua agenda: não mande para outras pessoas.':'Não consegui copiar o link',4200)}

/* ===== chegar com as anotações ===== */
/* quem já tem agenda aqui decide: um link recebido de alguém não pode mexer nela sozinho */
async function cvChega(){const s=window.leoLevar||'';window.leoLevar='';
 if(!s){if(window.leoVeio&&!cvTem())scope('Suas anotações não vieram junto. Elas continuam no app de onde você saiu: volte lá, toque em “Guardar minha agenda” e copie o link.','Entendi',()=>{},'','','Fechar');return}
 let D;try{D=await cvDesempacota(s)}catch{return toast('Não consegui ler as anotações deste link',3600)}
 const nov=D.ev.filter(e=>!ev.some(x=>x.id===e.id)).length+['tasks','goals'].reduce((n,k)=>n+(D.meta[k]||[]).filter(e=>!(meta[k]||[]).some(x=>x.id===e.id)).length,0);
 if(!nov)return;
 const junta=()=>{const vazio=!cvTem();ev=ggM3(undefined,ev,D.ev);meta=vazio?{...meta,...D.meta}:ggM3(undefined,meta,D.meta);
  if(cvE()&&vazio)P={...P,...cvPrefs(D.prefs)};saveMeta();saveEv();savePrefs();{const k=ymd(new Date()),f=ev.map(e=>e.d).filter(d=>d>=k).sort()[0];if(f&&!evOn(k).length)sel=f}anim=1;render();toast('Suas anotações vieram junto',3200);cvVeio=1;setTimeout(cvChecar,3600)};
 if(cvTem()||G.email)scope('Este link traz '+plural(nov,'anotação','anotações')+'. Juntar com a sua agenda?','Juntar',junta,'','','Agora não');else junta()}

/* ===== primeira vez: a caixa de escrever já aberta, com exemplos ===== */
function cvInicio(){cvUI();cvPrepara();
 if(window.leoLevar||window.leoVeio||cvTem()||ggGet('leo-cv-oi'))return;
 setTimeout(()=>{if(!cvE()||cvTem()||$('.sh.on')||stack.length)return;ggSet('leo-cv-oi',1);openSheet(true);$('#sht').textContent='O que você não pode esquecer?';$('#hint').textContent='Escreva do seu jeito ou toque num exemplo. O Léo coloca no dia certo.';$('#cv-ex').hidden=false},500)}

/* ===== convites ===== */
function cvEntrar(){if(FORA_APP)return cvSair();ggEntrar('google')}
function cvConvite(){
 if(FORA_APP)return adMostra('levar-cv','Leve o Léo para a tela inicial','Abra no navegador do celular. O que você anotou vai junto.','Levar','cel',cvSair);
 adMostra('conta-cv',CV_IOS&&!adInstalado()?'Falta um passo para a tela inicial':'Guarde a sua agenda',CV_IOS&&!adInstalado()?'Entre com o Google e suas anotações vão junto.':'Entre com o Google e ela aparece em todos os seus aparelhos.','Entrar','user',cvEntrar)}
/* true = quem cuida dos convites desta pessoa é este arquivo (aviso-app.js não mostra os dele) */
function cvChecar(){if(!cvE())return false;const d=$('#app-dica');if(!d||!d.hidden||!cvTem()||!adCalmo())return true;
 /* no Android o ícone abre a mesma agenda do Chrome: quem acabou de chegar já pode instalar */
 if(cvVeio&&!FORA_APP&&!LEO_NATIVO&&!CV_IOS&&adCel&&!adInstalado()){cvVeio=0;adMostra('inst','Ponha o Léo na tela inicial','Abre como um app, com tudo o que você anotou.','Instalar','cel',adInstalar);return true}
 const f=FORA_APP?'levar-cv':'conta-cv';if(cvVeio||adPode(f,1,5)){cvVeio=0;cvPrepara().then(()=>{if(d.hidden&&cvE())cvConvite()});return true}
 return !!FORA_APP||CV_IOS}

function cvUI(){const on=cvE();document.documentElement.classList.toggle('convidado',on);$$('.cv-so').forEach(e=>e.hidden=!on);
 const gi=$('#g-in');if(gi)gi.hidden=!on;
 if(on){$('#g-prov').firstChild.textContent='Sem conta';$('#g-st').textContent='Sua agenda está só neste aparelho';$('#g-foot').textContent='Sem conta, a agenda some se você limpar o navegador ou trocar de celular. Entre com o Google para guardar.'}}
(function(){
 if(!cvSolo()){$$('.cv-l').forEach(e=>e.remove());return}
 {const gu=ggUI;ggUI=function(){const r=gu.apply(this,arguments);try{cvUI()}catch{}return r}}
 $('#g-sem').addEventListener('click',cvEntra);
 $('#g-in').addEventListener('click',cvEntrar);$('#cv-gua').addEventListener('click',()=>{$('#dw').classList.remove('on');cvEntrar()});
 $$('#cv-ex button').forEach(b=>b.addEventListener('click',()=>{$('#txt').value=b.textContent;grow();organiza()}));
 $('#sh').addEventListener('transitionend',()=>{if(!$('#sh').classList.contains('on'))$('#cv-ex').hidden=true});
 /* anotou algo: o endereço de saída acompanha, e o convite aparece com calma, depois do resultado */
 let t=0,p=0;const sv=saveEv,sm=saveMeta;
 const mudou=()=>{if(!cvE())return;clearTimeout(p);p=setTimeout(cvPrepara,60);clearTimeout(t);t=setTimeout(cvChecar,7000)};
 saveEv=function(){const r=sv.apply(this,arguments);mudou();return r};saveMeta=function(){const r=sm.apply(this,arguments);mudou();return r};
 /* "Instalar no celular" sem conta: antes, garante que as anotações vão junto */
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-inst],#home a[href="instalar.html"]');if(!b||!cvE())return;
  if(FORA_APP){e.preventDefault();e.stopImmediatePropagation();$('#dw').classList.remove('on');return cvSair()}
  if(CV_IOS&&cvTem()){e.preventDefault();e.stopImmediatePropagation();$('#dw').classList.remove('on');scope('No iPhone, o ícone da tela inicial começa vazio. Entre com o Google antes e suas anotações aparecem nele.','Entrar com o Google',cvEntrar,'Instalar mesmo assim',()=>{location.href='instalar.html'},'',1)}},true);
})();
