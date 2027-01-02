/* Entrar no Léo sem login. Quem toca no link pelo Instagram (ou outro app com navegador próprio) já cai dentro do Léo;
   no site, "Experimentar sem entrar" faz o mesmo. A pessoa olha e escreve à vontade, mas para colocar na agenda precisa entrar:
   1. o Léo mostra o que entendeu (#sh10) e guarda numa lista de espera (cvPend), fora da agenda;
   2. dentro de outro app o Google não deixa entrar: o botão abre o navegador do celular e leva a lista junto;
   3. depois do login (ggFim), a lista entra na agenda sozinha.
   No app das lojas (LEO_NATIVO) nada disso vale: lá "Usar sem conta" guarda a agenda no próprio aparelho.
   A lista viaja no fim do endereço (depois do #), parte que o navegador não envia a servidor nenhum. */
const CV_K='leo-convidado',CV_MAX=14000,CV_IOS=!LEO_NATIVO&&(/iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent||'')));
let cvUrl='',cvCabe=true,cvEdita=false,cvMudo=0,cvT=0;
const cvSolo=()=>typeof claude==='undefined';
/* sem conta e já dentro do Léo */
function cvE(){return cvSolo()&&!G.email&&document.documentElement.classList.contains('dentro')}
/* sem conta no site: escreve, mas só coloca na agenda depois de entrar */
const cvTrava=()=>!LEO_NATIVO&&cvE();
function cvTemAg(){return ev.length>0||(meta.tasks||[]).length>0||(meta.goals||[]).length>0}
function cvTem(){return cvTemAg()||cvConta()>0}

/* ===== lista de espera: o que a pessoa escreveu e ainda não está na agenda ===== */
const CV_P='leo-cv-pend',CV_L=['ev','tasks','goals'];
let cvPend={ev:[],tasks:[],goals:[],foi:0};
{const x=ggGet(CV_P);if(x&&typeof x==='object'){const D=ggData({ev:x.ev,meta:{tasks:x.tasks,goals:x.goals}});cvPend={ev:D.ev||[],tasks:D.meta.tasks||[],goals:D.meta.goals||[],foi:x.foi?1:0}}}
function cvGrava(){ggSet(CV_P,cvPend.ev.length+cvPend.tasks.length+cvPend.goals.length?cvPend:null);cvEspera()}
/* fechou a folha sem entrar: uma faixa parada no topo da agenda lembra, sem nada flutuando por cima da tela */
function cvEspera(){const b=$('#cv-esp');if(!b)return;const n=cvTrava()&&!cvPend.foi?cvConta():0;b.hidden=!n;if(!n)return;
 if(typeof adEsconde==='function'&&$('#app-dica')&&!$('#app-dica').hidden)adEsconde();
 $('#cv-et').textContent='Falta entrar para marcar';$('#cv-es').textContent=[...cvSoltos(),...cvPend.tasks,...cvPend.goals].map(x=>x.t).join(', ')}
/* sessões de uma meta contam junto com a meta */
const cvSoltos=()=>cvPend.ev.filter(e=>!e.g||!cvPend.goals.some(g=>g.id===e.g));
function cvConta(){return cvSoltos().length+cvPend.tasks.length+cvPend.goals.length}
const cvJunta=(A,B)=>{const M=new Map(A.map(x=>[x.id,x]));B.forEach(x=>M.set(x.id,x));return[...M.values()]};
function cvGuarda(k,L){if(cvPend.foi)cvPend={ev:[],tasks:[],goals:[],foi:0};/* o que já foi levado para o navegador não vai de novo */
 cvPend[k]=cvJunta(cvPend[k],JSON.parse(JSON.stringify(L)));cvGrava();cvMudo=Date.now()+900;clearTimeout(cvT);cvT=setTimeout(cvMostra,380)}
function cvTira(k,id){cvPend[k]=cvPend[k].filter(x=>x.id!==id);if(k==='goals')cvPend.ev=cvPend.ev.filter(e=>e.g!==id);cvGrava();cvConta()?cvMostra():cvFecha()}
/* depois do login: tudo entra na agenda de uma vez */
async function cvMarca(){if(!cvConta()||cvTrava())return;const p=cvPend,n=cvConta(),s=cvSoltos();cvPend={ev:[],tasks:[],goals:[],foi:0};cvGrava();clearTimeout(cvT);cvFecha();
 if(p.tasks.length||p.goals.length){['tasks','goals'].forEach(k=>{if(p[k].length)meta[k]=cvJunta(meta[k]||[],p[k])});saveMeta()}
 if(p.ev.length)await putMany(p.ev);
 closeAll();const t0=ymd(new Date()),d=p.ev.map(e=>e.d).filter(k=>k>=t0).sort()[0];if(d)sel=d;anim=1;render();
 toast(n>1?'Pronto! '+n+' anotações na sua agenda':s.length?'Marcado: '+s[0].t:p.tasks.length?'Tarefa adicionada':'Meta criada',4200)}

/* ===== a folha "o Léo entendeu" ===== */
const CV_WD=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
function cvQuando(e){const t0=ymd(new Date()),d=e.d===t0?'Hoje':e.d===addD(t0,1)?'Amanhã':cap(new Date(e.d+'T12:00').toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}).replace('-feira',''));
 const w=e.w,r=w?w.length===7?'todo dia':w.length===5&&!w.includes(0)&&!w.includes(6)?'de segunda a sexta':w.length===1?'toda semana':lista(w.map(x=>CV_WD[x])):e.dm?'todo mês':e.mp?mpTx(e.mp):e.cd?cdTx(e.cd).toLowerCase():e.ate&&e.ate>e.d?'até '+dCurto(e.ate):'';
 return d+(e.h?', '+e.h:'')+(r?', '+r:'')}
function cvLinha(d,t,q,b,f){const l=h('li'),x=h('button');x.type='button';const c=h('i','cv-d');if(d){const D=new Date(d+'T12:00');c.append(h('small',0,DN[D.getDay()]),h('b',0,D.getDate()))}else c.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I.chk}</svg>`;
 const s=h('span');s.append(h('b',0,t),h('small',0,q));x.append(c,s,h('em',0,b));x.onclick=f;l.append(x);return l}
function cvFecha(){$('#sh10').classList.remove('on')}
async function cvMostra(){clearTimeout(cvT);const n=cvConta();if(!n)return;await cvPrepara();
 const L=$('#cv-l'),S=cvSoltos().sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h)),dentro=!!G.email,rows=[];
 S.forEach(e=>rows.push(cvLinha(e.d,e.t,cvQuando(e),dentro?'Tirar':'Mudar',()=>{if(dentro)return cvTira('ev',e.id);cvEdita=true;cvFecha();openSheet(true,e)})));
 cvPend.tasks.forEach(x=>rows.push(cvLinha(x.d,x.t,x.d?tdue(x.d,ymd(new Date())):'Tarefa, sem prazo','Tirar',()=>cvTira('tasks',x.id))));
 cvPend.goals.forEach(g=>rows.push(cvLinha('',(g.em?g.em+' ':'')+g.t,'Meta, '+plural(cvPend.ev.filter(e=>e.g===g.id).length,'sessão encaixada','sessões encaixadas'),'Tirar',()=>cvTira('goals',g.id))));
 L.replaceChildren(...rows.slice(0,30));if(rows.length>30)L.append(h('li','cv-m','E mais '+(rows.length-30)));
 $('#cv-t').textContent=n>1?'Pronto para a sua agenda':'O Léo entendeu assim';
 $('#cv-p').textContent=dentro?'Isto veio do link que você abriu. Colocar na sua agenda?':FORA_APP?'Para colocar na agenda, entre com o Google. O Léo abre no navegador do celular e o que você escreveu vai junto.':'Para colocar na agenda, entre com o Google. Você não precisa escrever de novo.';
 $('#cv-ok').textContent=dentro?'Colocar na agenda':'Entrar e colocar na agenda';$('#cv-mais').hidden=dentro;$('#toast').classList.remove('on');$('#sh10').classList.add('on')}
function cvSim(){cvFecha();if(G.email)return cvMarca();cvEntrar()}
/* fechou sem entrar: continua na espera. Se já tem conta, recusar é jogar fora o que veio no link */
function cvNao(){cvFecha();if(G.email){cvPend={ev:[],tasks:[],goals:[],foi:0};cvGrava()}}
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
async function cvEmpacota(){const b=new TextEncoder().encode(JSON.stringify({ev:cvJunta(ev,cvPend.ev),meta:{...meta,tasks:cvJunta(meta.tasks||[],cvPend.tasks),goals:cvJunta(meta.goals||[],cvPend.goals)},prefs:cvPrefs(P)}));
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
 let foi=false;const ja=()=>{foi=true;if(cvConta()){cvPend.foi=1;cvGrava()}};document.addEventListener('visibilitychange',ja,{once:true});addEventListener('pagehide',ja,{once:true});
 if(FORA_APP.android||FORA_APP.ios){const a=document.createElement('a');a.href=cvEndereco(u);a.className='sr';document.body.append(a);a.click();a.remove()}
 setTimeout(()=>{document.removeEventListener('visibilitychange',ja);removeEventListener('pagehide',ja);if(!foi&&!document.hidden)cvMaos()},FORA_APP.android||FORA_APP.ios?2600:0)}
/* se o app não deixar sair sozinho: o caminho com a mão */
function cvMaos(){const u=cvUrl;
 if(!cvCabe)return scope('É muita coisa para caber num link. Copie o endereço do Léo, abra no navegador do celular e entre com o Google por lá.','Copiar o link do Léo',()=>cvCopia(cvBase()+'?usar=1'),'','', 'Continuar por aqui');
 scope(CV_IOS?'Não abriu? Copie o link e cole no Safari. O que você escreveu vai junto.':'Não abriu? Copie o link e cole no Chrome. O que você escreveu vai junto.','Copiar o link',()=>cvCopia(u),'','','Continuar por aqui')}
async function cvCopia(u){let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch{}
 if(!ok)try{const t=document.createElement('textarea');t.value=u;t.setAttribute('readonly','');t.className='sr';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}catch{}
 toast(ok?'Link copiado. Ele leva o que você escreveu: não mande para outras pessoas.':'Não consegui copiar o link',4200)}

/* ===== chegar com as anotações ===== */
/* nada entra na agenda sem a pessoa ver a lista e confirmar: o link pode ter vindo de outra pessoa */
async function cvChega(){const s=window.leoLevar||'';window.leoLevar='';
 if(!s){if(window.leoVeio&&!cvTem())scope('O que você escreveu não veio junto. Escreva de novo por aqui: é só entrar com o Google e o Léo coloca na agenda.','Escrever de novo',()=>openSheet(true),'','','Fechar');return}
 let D;try{D=await cvDesempacota(s)}catch{return toast('Não consegui ler as anotações deste link',3600)}
 const N={ev:D.ev,tasks:D.meta.tasks||[],goals:D.meta.goals||[]},tem={ev,tasks:meta.tasks||[],goals:meta.goals||[]};
 CV_L.forEach(k=>{N[k]=N[k].filter(e=>!tem[k].some(x=>x.id===e.id))});
 if(cvE()&&!cvTemAg()){P={...P,...cvPrefs(D.prefs)};savePrefs()}
 if(!CV_L.some(k=>N[k].length))return;
 cvPend.foi=0;CV_L.forEach(k=>{cvPend[k]=cvJunta(cvPend[k],N[k])});cvGrava();cvMostra()}

/* ===== primeira vez: a caixa de escrever já aberta, com exemplos ===== */
function cvInicio(){cvUI();cvPrepara();
 if(window.leoLevar||window.leoVeio||cvTem()||ggGet('leo-cv-oi'))return;
 setTimeout(()=>{if(!cvE()||cvTem()||$('.sh.on')||stack.length)return;ggSet('leo-cv-oi',1);openSheet(true);$('#sht').textContent='O que você não pode esquecer?';$('#hint').textContent='Escreva do seu jeito ou toque num exemplo. O Léo acha o dia e a hora.';$('#cv-ex').hidden=false;$('#sh').classList.add('cv-1')},300)}

/* ===== convites ===== */
function cvEntrar(){if(FORA_APP)return cvSair();ggEntrar('google')}
/* true = quem cuida dos convites desta pessoa é este arquivo (aviso-app.js não mostra os dele) */
function cvChecar(){if(!cvE())return false;const d=$('#app-dica');if(!d||!d.hidden||!adCalmo())return true;
 if(LEO_NATIVO){if(cvTem()&&adPode('conta-cv',1,5))adMostra('conta-cv','Guarde a sua agenda','Entre com o Google e ela aparece em todos os seus aparelhos.','Entrar','user',cvEntrar);return true}
 /* com algo esperando, a faixa já é o convite: um por vez */
 return !!FORA_APP||CV_IOS||!!(cvConta()&&!cvPend.foi)}

function cvUI(){const on=cvE();document.documentElement.classList.toggle('convidado',on);document.documentElement.classList.toggle('cv-leve',cvTrava());cvEspera();$$('.cv-so').forEach(e=>e.hidden=!on);
 const gi=$('#g-in');if(gi)gi.hidden=!on;
 if(on&&!LEO_NATIVO){$('#g-prov').firstChild.textContent='Você ainda não entrou';$('#g-st').textContent='Escreva à vontade';$('#g-foot').textContent='Para colocar na agenda, entre com o Google. Ela fica guardada na sua conta e aparece em todos os seus aparelhos.'}
 else if(on){$('#g-prov').firstChild.textContent='Sem conta';$('#g-st').textContent='Sua agenda está só neste aparelho';$('#g-foot').textContent='Sem conta, a agenda some se você limpar o navegador ou trocar de celular. Entre com o Google para guardar.'}}
(function(){
 if(!cvSolo()){$$('.cv-l').forEach(e=>e.remove());return}
 {const gu=ggUI;ggUI=function(){const r=gu.apply(this,arguments);try{cvUI()}catch{}return r}}
 if(LEO_NATIVO)$('#g-sem').textContent='Usar sem conta';
 $('#g-sem').addEventListener('click',cvEntra);
 $('#cv-esp').addEventListener('click',cvMostra);$('#cv-ok').addEventListener('click',cvSim);$('#cv-no').addEventListener('click',cvNao);$('#sh10').addEventListener('click',e=>{if(e.target.id==='sh10')cvNao()});
 $('#cv-mais').addEventListener('click',()=>{cvFecha();openSheet(true)});
 $('#g-in').addEventListener('click',cvEntrar);$('#cv-gua').addEventListener('click',()=>{$('#dw').classList.remove('on');cvConta()?cvMostra():cvEntrar()});
 $$('#cv-ex button').forEach(b=>b.addEventListener('click',()=>{$('#txt').value=b.textContent;grow();organiza()}));
 $('#sh').addEventListener('transitionend',e=>{if(e.target.id!=='sh'||$('#sh').classList.contains('on'))return;$('#cv-ex').hidden=true;$('#sh').classList.remove('cv-1');if(cvEdita){cvEdita=false;cvMostra()}});
 /* tudo o que grava passa por aqui: sem conta no site, o que é novo vai para a lista de espera e a folha abre */
 const p0=put,m0=putMany,d0=del,s0=saveMeta,e0=saveEv,t0=toast;
 const antigos=L=>{const S=new Set(ev.map(x=>x.id));return L.filter(e=>S.has(e.id))};
 put=async function(e){if(!cvTrava()||antigos([e]).length)return p0(e);cvGuarda('ev',[e])};
 putMany=async function(L){if(!cvTrava())return m0(L);const A=antigos(L),n=L.filter(e=>!A.includes(e));if(A.length)await m0(A);if(n.length)cvGuarda('ev',n)};
 del=async function(id){if(cvTrava()&&cvPend.ev.some(e=>e.id===id)){cvPend.ev=cvPend.ev.filter(e=>e.id!==id);cvGrava();cvMudo=Date.now()+900;return}return d0(id)};
 saveMeta=function(){if(cvTrava()){const M=ggGet('leo-meta')||{};['tasks','goals'].forEach(k=>{const S=new Set((M[k]||[]).map(x=>x.id)),n=(meta[k]||[]).filter(x=>!S.has(x.id));if(n.length){meta[k]=meta[k].filter(x=>S.has(x.id));cvGuarda(k,n)}})}
  const r=s0.apply(this,arguments);mudou();return r};
 saveEv=function(){const r=e0.apply(this,arguments);mudou();return r};
 /* quem chamou acha que marcou ("Marcado: ..."): sem conta esse recado seria mentira */
 toast=function(){if(Date.now()<cvMudo&&cvTrava())return;return t0.apply(this,arguments)};
 let t=0,p=0;const mudou=()=>{if(!cvE())return;clearTimeout(p);p=setTimeout(cvPrepara,60);if(LEO_NATIVO){clearTimeout(t);t=setTimeout(cvChecar,7000)}};
 /* "Instalar no celular" sem conta: antes, garante que as anotações vão junto */
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-inst],#home a[href="instalar.html"]');if(!b||!cvE())return;
  if(FORA_APP){e.preventDefault();e.stopImmediatePropagation();$('#dw').classList.remove('on');return cvSair()}
  if(CV_IOS&&cvTem()){e.preventDefault();e.stopImmediatePropagation();$('#dw').classList.remove('on');scope('No iPhone, o ícone da tela inicial começa vazio. Entre com o Google antes e suas anotações aparecem nele.','Entrar com o Google',cvEntrar,'Instalar mesmo assim',()=>{location.href='instalar.html'},'',1)}},true);
})();
