/* Combinados: o Léo cobra os outros por você.
   "cobra o Pedro de me pagar 200 reais sexta" vira uma mensagem pronta para o WhatsApp, com um link. Pedro responde sem conta
   (combinado/index.html) e a resposta aparece aqui. Quando passa da hora, o Léo escreve a cobrança.
   Cada combinado fica em meta.combs (sincroniza com a conta); o servidor (combinados/combinados.mjs) só vê texto cifrado.
   Só em português por enquanto: scripts/ingles.mjs não leva este arquivo. */

/* "cobra o Pedro de me pagar sexta" → {p:'Pedro', r:'me pagar sexta'} ou null */
function leoCombina(text){text=String(text||'').trim().replace(/[.!]+$/,'').replace(/^l[ée]o\s*,?\s+/i,'').replace(/^(?:por favor|pode|preciso|quero)\s*,?\s+/i,'');if(/[;\n]/.test(text))return null;
 const n=leoNorm(text);if(n.length!==text.length)return null;
 const INF=/^(?:(?:me|nos|te|lhe|nao)\s+)?[a-z]{2,}(?:ar|er|ir|or)\b/,NAO=/^(?:de|do|da|dos|das|que|para|pra|pro|me|eu|o|a|todo|toda|aluguel|mensalidade|hoje|amanha|segunda|terca|quarta|quinta|sexta|sabado|domingo)\b/;
 const faz=(i,l,j)=>{const p=text.slice(i,i+l).trim(),r=text.slice(j).trim();return p&&r&&p.length<=40&&!NAO.test(leoNorm(p))?{p:p.replace(/^./,c=>c.toUpperCase()),r}:null};let m;
 /* cobra o Pedro de me pagar / lembra a Ana de trazer / pede pro João que mande */
 if(m=/^((?:cobr(?:a|ar|e)|lembr(?:a|ar|e)|avis(?:a|ar|e)|ped(?:e|ir)|peca)\s+(?:(?:para|pra)\s+[oa]\s+|(?:ao?|o|pr[ao]|para)\s+)?)([a-z][a-z ]{0,38}?)(\s*,?\s+(?:de|pra|para|que|a)\s+)(.+)$/.exec(n)){const r=faz(m[1].length,m[2].length,m[1].length+m[2].length+m[3].length);if(r&&r.p.split(/\s+/).length<4&&INF.test(m[4]))return r}
 /* pede pra Maria mandar o contrato */
 if(m=/^(ped(?:e|ir)\s+(?:(?:para|pra)\s+[oa]\s+|(?:ao?|pr[ao]|para)\s+))([a-z]+)(\s+)(.+)$/.exec(n)){if(INF.test(m[4]))return faz(m[1].length,m[2].length,m[1].length+m[2].length+1)}
 /* cobra o João 200 reais sexta */
 if(m=/^(cobr(?:a|ar|e)\s+(?:(?:do|da|o|a)\s+)?)([a-z]+)(\s+)((?:os?\s+|uns\s+)?(?:r\$\s?)?\d+(?:[.,]\d+)?(?:\s+(?:reais|conto|pila)s?)?\b.*)$/.exec(n)){const r=faz(m[1].length,m[2].length,m[1].length+m[2].length+m[3].length);if(r&&/r\$|reais|conto|pila/.test(m[4]))return{p:r.p,r:'me pagar '+r.r}}
 /* combina com a Ana jantar sábado às 20h */
 if(m=/^((?:combin(?:a|ar|e|ei)|fech(?:a|ar|ei))\s+com\s+(?:[oa]\s+|minha\s+|meu\s+)?)([a-z]+)(\s*[:,]?\s+(?:(?:de|que)\s+)?)(.+)$/.exec(n))return faz(m[1].length,m[2].length,m[1].length+m[2].length+m[3].length);
 return null}
/* texto inteiro → {p, t, d, h}; d vazio quando a pessoa não disse o dia */
function leoCombinado(text,now){const c=leoCombina(text);if(!c)return null;const L=leoParse(c.r,now);if(L.length!==1||!L[0].t||L[0].w||L[0].dm||L[0].mp||L[0].cd)return null;
 const tem=leoDates(leoNorm(leoExtenso(leoRelativo(c.r,now))),now).some(x=>x.date);return{p:c.p,t:L[0].t,d:tem||L[0].h?L[0].d:'',h:L[0].h||''}}

if(typeof module!=='undefined'&&typeof document==='undefined')module.exports={leoCombina,leoCombinado};
else(function(){
if(typeof claude!=='undefined'||LEO_NATIVO)return;/* no app das lojas ainda não: o link, o WhatsApp e os avisos dependem do site */
const AV_K='leo-cb-av',BALAO=`<path d='M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z'/><path d='M8.5 11.2l2.4 2.4 4.6-4.8'/>`;
const svg=d=>{const s=h('span','ico');s.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${d}</svg>`;return s},bt=(c,t,f)=>{const b=h('button','btn '+c,t);b.type='button';b.onclick=f;return b};
const todos=()=>Array.isArray(meta.combs)?meta.combs:[],acha=id=>todos().find(c=>c.id===id),aberto=c=>!['feito','nao','sumiu'].includes(c.st),passou=c=>cbQuando(c.d,c.h||'18:00')<Date.now();
const eu=()=>{const n=(P.nome||G.name||'').trim();return n?n.split(/\s+/)[0]:''},pasta=()=>new URL('combinado/',location.href.split(/[?#]/)[0]).href,link=c=>pasta()+'#'+c.id+'.'+c.k;
const pede=c=>c.st==='mudar'||(aberto(c)&&passou(c)),evId=c=>'cb'+c.id;
const grava=()=>{saveMeta();if(stack.includes('comb'))ver()};

/* ===== mensagens: quem fala é o Léo, para a pessoa não ter que cobrar ===== */
function msg(c,tom){const de=eu()?' de '+eu():'',q=cbDiz(c.d,c.h),t='“'+c.t+'”',l='\n\n'+link(c);
 if(!tom)return 'Oi, '+c.p+'! Aqui é o Léo, secretário digital'+de+'. Anotei um combinado de vocês:\n\n'+t+'\n'+cap(q)+'\n\nPosso confirmar? É só tocar no link, não precisa de conta:'+l;
 const era=passou(c)?'Era para '+q:cap(q);
 return tom==='firme'?c.p+', aqui é o Léo, secretário digital'+de+'. Este combinado ainda está em aberto: '+t+'. '+era+'. Consegue resolver hoje? Me responda por aqui:'+l
  :tom==='humor'?c.p+', é o Léo de novo. Eu até esqueceria, mas sou um aplicativo e não consigo. '+t+'. '+era+'. Me ajuda a descansar?'+l
  :'Oi, '+c.p+'! É o Léo, secretário digital'+de+'. Passando só para lembrar: '+t+'. '+era+'. Deu certo? Me conta por aqui:'+l}
const zap=t=>window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');
async function outroApp(t){if(navigator.share)try{await navigator.share({text:t});return true}catch(e){if(e&&e.name==='AbortError')return false}
 try{await navigator.clipboard.writeText(t);toast('Mensagem copiada. Agora é só colar na conversa.',3600);return true}catch{toast('Não consegui copiar a mensagem');return false}}

/* ===== servidor ===== */
const pacote=c=>cbFecha(c.k,{de:eu(),para:c.p,t:c.t,d:c.d,h:c.h});
async function cria(c){await cbPost('/criar',{id:c.id,dono:c.dn,c:await pacote(c),q:cbQuando(c.d,c.h),dia:!c.h});const x=acha(c.id);if(x&&!x.sv){x.sv=1;grava()}if(avEnd())await avisaDe(c,avEnd()).catch(()=>{})}
const avEnd=()=>{try{return Notification.permission==='granted'&&localStorage.getItem(AV_K)||''}catch{return''}};
async function avisaDe(c,endereco){await cbBancoPoe({id:c.id,k:c.k,papel:'dono',p:c.p,t:c.t});await cbPost('/avisar',{id:c.id,dono:c.dn,endereco})}
async function avisaLiga(){if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted')throw new Error('permissao');const e=await cbInscreve(pasta());localStorage.setItem(AV_K,e);await Promise.all(todos().filter(c=>c.sv&&aberto(c)).map(c=>avisaDe(c,e).catch(()=>{})))}
/* o compromisso da agenda acompanha o combinado */
function poeEv(c){const e=ev.find(x=>x.id===evId(c)),n={...(e||{f:''}),id:evId(c),t:c.p+': '+c.t,d:c.d,h:c.h,ok:c.st==='feito',src:'comb'};if(!c.h||(e&&e.h!==c.h))n.f='';if(!e||e.d!==n.d||e.h!==n.h||!!e.ok!==n.ok||e.t!==n.t)put(n)}
let indo=false;
async function sincroniza(){if(indo||cvTrava()||!navigator.onLine)return;const L=todos().filter(c=>aberto(c)&&c.st!=='sumiu'&&cbQuando(c.d,c.h)>Date.now()-30*CB_DIA).slice(0,25);if(!L.length)return;indo=true;let mudou=false;
 await Promise.all(L.map(async o=>{try{if(!o.sv)return void await cria(o);const r=await cbPost('/ver',{id:o.id}),c=acha(o.id);if(!c||!aberto(c))return;
   if(!!c.lb!==!!r.lemb){c.lb=r.lemb?1:0;mudou=true}
   if(r.st===c.st&&(r.st!=='mudar'||r.prop===c.pc))return;
   if(r.st==='mudar'){let p={};try{p=cbLimpa(await cbAbre(c.k,r.prop))}catch{}if(!p.d)return;c.pd=p.d;c.ph=p.h;c.pc=r.prop}else{delete c.pd;delete c.ph;delete c.pc}
   if(r.st!=='visto')c.nv=1;c.st=r.st;mudou=true;if(r.st==='feito')poeEv(c)}catch(e){const c=acha(o.id);if(c&&c.sv&&e.st===404){c.st='sumiu';mudou=true}}}));
 indo=false;if(mudou)grava()}
/* mudança feita por quem criou: só vale depois que o servidor confirma */
async function doDono(c,corpo,faz,diz){try{await cbPost('/dono',{id:c.id,dono:c.dn,...corpo})}catch(e){if(e.st!==404||corpo.acao==='trocar')return toast('Não consegui avisar o servidor. Confira a internet e tente de novo.',3600)}
 const x=acha(c.id);if(!x)return;faz(x);grava();if(diz)toast(diz)}
async function troca(c,d,hr,st){const n={...c,d,h:hr};doDono(c,{acao:'trocar',c:await pacote(n),q:cbQuando(d,hr),dia:!hr,st},x=>{x.d=d;x.h=hr;x.st=st;delete x.pd;delete x.ph;delete x.pc;delete x.nv;poeEv(x)},st==='fechado'?'Fechado: '+cbDiz(d,hr):'O dia continua '+cbDiz(d,hr))}
const cumpriu=c=>doDono(c,{acao:'feito'},x=>{x.st='feito';delete x.nv;poeEv(x)},'Marcado como cumprido');
function apaga(c){scope('Apagar o combinado com '+c.p+'? O link que você mandou para de funcionar.','Apagar',()=>doDono(c,{acao:'apagar'},()=>{meta.combs=todos().filter(x=>x.id!==c.id);del(evId(c));cbBancoTira(c.id).catch(()=>{})},'Combinado apagado'))}

/* ===== folhas ===== */
function folha(id,rot){const s=h('div','sh');s.id=id;const p=h('div','pan gi cb-f'),c=h('div','pan-sc');p.setAttribute('role','dialog');p.setAttribute('aria-labelledby',rot);p.append(c);s.append(p);c.append(h('div','grab'));
 s.onclick=e=>{if(e.target===s)fecha(s)};document.body.insertBefore(s,$('#toast').parentNode===document.body?$('#toast'):null);return[s,c]}
const fecha=s=>s.classList.remove('on');
const campo=(rot,inp)=>{const l=h('label','cb-c',rot);l.append(inp);return l},entrada=(tipo,ph,max)=>{const i=h('input');i.type=tipo;if(ph)i.placeholder=ph;if(max)i.maxLength=max;return i};
const [S1,C1]=folha('sh12','cb-t'),[S2,C2]=folha('sh13','cb-t2');
const T1=h('h2',0,'Deixa que eu cobro'),p1=entrada('text','Pedro',40),t1=entrada('text','me pagar 200 reais',140),d1=entrada('date'),h1=entrada('time'),bal=h('div','cb-zap'),er=h('p','gi-p err'),f1=h('div','cb-g');T1.id='cb-t';er.hidden=true;er.setAttribute('role','alert');
const env=bt('pri','Mandar no WhatsApp',()=>manda(zap)),sub=h('p','gi-p','Eu escrevo, você só escolhe a conversa. A pessoa responde pelo link, sem criar conta.'),an=bt('ghost','Só anotar a frase',()=>{fecha(S1);soAnota&&soAnota()}),q1=h('div','qb');
q1.append(env,bt('ghost','Mandar por outro app',()=>manda(outroApp)),an,bt('ghost','Agora não',()=>fecha(S1)));f1.append(campo('Com quem',p1),campo('O quê',t1),campo('Dia',d1),campo('Hora, se tiver',h1));
const A1=h('div'),B1=h('div','cb-ok');A1.append(T1,sub,f1,h('p','cb-r','A mensagem que vai chegar'),bal,er,q1);C1.append(A1,B1);B1.hidden=true;
let soAnota=null,nova=null;
const rascunho=()=>({...nova,p:p1.value.trim().replace(/\s+/g,' '),t:cap(t1.value.trim()),d:d1.value,h:h1.value});
function previa(){const c=rascunho();er.hidden=true;bal.textContent=msg({...c,p:c.p||'Pedro',t:c.t||'Me pagar 200 reais',d:c.d||ymd(new Date())}).replace(/\n\nhttps?:\S+$/,'\n'+pasta().replace(/^https?:\/\//,'')+'…')}
[p1,t1,d1,h1].forEach(i=>i.addEventListener('input',previa));
function novo(c,anota){if(cvTrava())return scope('Para eu cobrar alguém por você, entre com o Google. Assim a resposta chega na sua agenda.','Entrar com o Google',cvEntrar,anota?'Só anotar a frase':'',anota,'Agora não',1);
 soAnota=anota||null;nova={id:cbSorteia(),k:cbSorteia(),dn:cbSorteia()};c=c||{};p1.value=c.p||'';t1.value=c.t||'';d1.min=ymd(new Date());d1.value=c.d||addD(ymd(new Date()),1);h1.value=c.h||'';an.hidden=!anota;A1.hidden=false;B1.hidden=true;previa();C1.scrollTop=0;S1.classList.add('on')}
function recusa(t,i){er.textContent=t;er.hidden=false;i.focus()}
function manda(como){const c=rascunho();if(!c.p)return recusa('Com quem é o combinado?',p1);if(!c.t)return recusa('O que vocês combinaram?',t1);if(!c.d)return recusa('Escolha o dia.',d1);if(cbQuando(c.d,c.h||'23:59')<Date.now())return recusa('Esse horário já passou.',c.h?h1:d1);
 const x={id:c.id,k:c.k,dn:c.dn,p:c.p,t:c.t,d:c.d,h:c.h,st:'novo',at:Date.now()};
 /* o WhatsApp precisa abrir dentro do toque; o servidor recebe ao mesmo tempo e, sem internet, sincroniza() tenta de novo */
 const r=como(msg(x));meta.combs=[...todos(),x];poeEv(x);grava();cria(x).catch(()=>{});$('#txt').value='';openSheet(false);
 Promise.resolve(r).then(()=>pronto(x))}
function pronto(c){const jaAvisa=!!avEnd();B1.replaceChildren();const i=h('div','cb-sel');i.append(svg(I.chk));const q=h('div','qb'),t=h('h2',0,'Pronto. Agora é comigo.');
 const p=h('p','gi-p',jaAvisa?'Eu aviso você quando '+c.p+' responder e quando for hora de cobrar.':'A resposta de '+c.p+' aparece em Combinados, no menu.');
 if(!jaAvisa&&CB_PUSH&&Notification.permission!=='denied'){p.textContent='Quer que eu avise quando '+c.p+' responder e quando for hora de cobrar?';const b=bt('pri','Me avisar',async()=>{b.disabled=true;b.textContent='Ligando…';try{await avisaLiga();fecha(S1);toast('Combinado. Eu aviso você.')}catch(e){b.disabled=false;b.textContent='Me avisar';toast(e.message==='permissao'?'Sem a permissão, a resposta aparece só dentro do Léo.':'Não consegui ligar o aviso agora. Tente de novo.',3600)}});q.append(b)}
 q.append(bt(q.children.length?'ghost':'pri','Ver meus combinados',()=>{fecha(S1);stack=[];go('comb')}),bt('ghost','Fechar',()=>fecha(S1)));B1.append(i,t,p,q);A1.hidden=true;B1.hidden=false;C1.scrollTop=0}

/* cobrar */
const T2=h('h2'),seg=h('div','seg'),tx=h('textarea','cb-zap');T2.id='cb-t2';tx.rows=8;tx.setAttribute('aria-label','Mensagem');seg.setAttribute('role','group');seg.setAttribute('aria-label','Jeito de cobrar');let cob=null;
[['leve','Leve'],['firme','Firme'],['humor','Com humor']].forEach(([v,n])=>{const b=h('button',0,n);b.type='button';b.dataset.v=v;b.onclick=()=>tom(v);seg.append(b)});
function tom(v){[...seg.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));tx.value=msg(cob,v);tx.style.height='auto';tx.style.height=tx.scrollHeight+2+'px'}
function mandaCob(como){const c=acha(cob.id);if(!c)return;const r=como(tx.value);c.nc=(c.nc||0)+1;c.uc=Date.now();grava();Promise.resolve(r).then(()=>fecha(S2))}
{const q=h('div','qb');q.append(bt('pri','Mandar no WhatsApp',()=>mandaCob(zap)),bt('ghost','Mandar por outro app',()=>mandaCob(outroApp)),bt('ghost','Agora não',()=>fecha(S2)));C2.append(T2,h('p','gi-p','Quem cobra sou eu. Você só escolhe a conversa.'),seg,tx,q)}
function cobra(c){cob=c;T2.textContent='Cobrar '+c.p;tom(!c.nc?'leve':c.nc===1?'humor':'firme');C2.scrollTop=0;S2.classList.add('on')}
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const s=[S2,S1].find(x=>x.classList.contains('on'));if(!s||$('#sh2').classList.contains('on'))return;e.stopPropagation();e.preventDefault();fecha(s)},true);

/* ===== página ===== */
const pg=h('section','pg');pg.id='pg-comb';{const w=h('div','wrap pgw'),t=h('div','pg-h'),b=h('button','ib'),c=h('div','pg-b');b.setAttribute('aria-label','Voltar');b.append(svg(I.back));b.onclick=back;c.id='comb-b';t.append(b,h('h3',0,'Combinados'));w.append(t,c);pg.append(w);$('#pg-tar').after(pg)}
const PASSOS=['novo','visto','fechado','feito'];
function estado(c){const q=c.st==='mudar'?'':aberto(c)&&passou(c)?'Passou da hora, ':'';
 return c.st==='feito'?'Cumprido':c.st==='nao'?c.p+' disse que não vai conseguir':c.st==='sumiu'?'O link não vale mais':!c.sv?'Esperando internet para ativar o link':c.st==='mudar'?c.p+' propôs '+cbDiz(c.pd,c.ph):q?q+'e '+c.p+(c.st==='fechado'?' ainda não disse que fez':' ainda não respondeu'):(c.st==='fechado'?c.p+' fechou'+(c.lb?' e pediu para ser lembrado no dia':''):c.st==='visto'?c.p+' abriu e ainda não respondeu':'Mandado, ainda sem resposta')}
function cartao(c){const a=h('article','cb gx'+(pede(c)?' cb-ja':'')+(aberto(c)?'':' cb-fim')),t=h('div','cb-h'),i=h('i','cb-i',([...c.p][0]||'?').toUpperCase()),x=h('div','cb-x');i.setAttribute('aria-hidden','true');
 x.append(h('small',0,c.p),h('b',0,c.t),h('small',0,cap(cbDiz(c.d,c.h))));const dl=h('button','tk-x');dl.setAttribute('aria-label','Apagar combinado com '+c.p);dl.append(svg(I.x));dl.onclick=()=>apaga(c);t.append(i,x,dl);a.append(t);
 if(c.st!=='nao'&&c.st!=='sumiu'){const n=PASSOS.indexOf(c.st==='mudar'?'visto':c.st),p=h('div','cb-p');p.setAttribute('aria-hidden','true');PASSOS.forEach((s,j)=>p.append(h('i',j<=n?'on':'')));a.append(p)}
 a.append(h('p','cb-s',estado(c)+(c.nc&&aberto(c)?' · '+(c.nc>1?'cobrei '+c.nc+' vezes':'cobrei uma vez'):'')));
 const q=h('div','cb-a'),add=(k,n,f)=>{const b=bt(k,n,f);q.append(b)};
 if(c.st==='mudar'){add('pri','Aceitar',()=>troca(c,c.pd,c.ph,'fechado'));add('sec','Manter o dia',()=>troca(c,c.d,c.h,'novo'))}
 else if(aberto(c)){add(passou(c)?'pri':'sec','Cobrar',()=>cobra(c));add('sec','Já foi cumprido',()=>cumpriu(c))}
 if(q.children.length)a.append(q);return a}
function ver(){const b=$('#comb-b'),L=todos().slice().sort((a,c)=>pede(c)-pede(a)||cbQuando(a.d,a.h)-cbQuando(c.d,c.h)),A=L.filter(aberto),F=L.filter(c=>!aberto(c)).reverse();b.replaceChildren();
 const nv=bt('pri cb-n',' Novo combinado',()=>novo());nv.prepend(svg(I.plus));
 if(!L.length){const v=h('div','cb-v');v.append(h('h2',0,'Você combina. Eu cobro.'),h('p',0,'Escreva do seu jeito. Eu preparo a mensagem, a pessoa responde por um link e, se ela esquecer, eu cobro. Você não precisa ser o chato.'));const e=h('div','cb-e');
  ['cobra o Pedro de me pagar 200 reais sexta','pede pra Ana mandar o contrato até segunda','combina com a Bia jantar sábado às 20h'].forEach(s=>{const x=h('button',0,'“'+s+'”');x.type='button';x.onclick=()=>novo(leoCombinado(s,new Date()));e.append(x)});v.append(e,nv);b.append(v);return}
 b.append(nv);[['Precisa de você',A.filter(pede)],['Em andamento',A.filter(c=>!pede(c))],['Encerrados',F.slice(0,20)]].forEach(([n,X])=>{if(!X.length)return;b.append(h('h4',0,n));const w=h('div','cb-l');X.forEach(c=>w.append(cartao(c)));b.append(w)})}
{const g=go;go=function(p){if(p==='comb'){ver();let v=false;todos().forEach(c=>{if(c.nv){delete c.nv;v=true}});if(v)saveMeta();sincroniza()}return g(p)}}
{const b=h('button');b.dataset.go='comb';b.append(svg(BALAO),document.createTextNode('Combinados'));b.onclick=()=>{stack=[];go('comb')};$('#dw [data-go=metas]').after(b)}

/* ===== faixa no Dia: uma só, e só quando algo espera pela pessoa ===== */
const fx=h('div','avc');fx.id='cb-fx';fx.hidden=true;{const s=h('span');s.append(h('b'),h('small'));s.setAttribute('aria-live','polite');const b=h('button','avc-go','Ver');b.type='button';fx.append(svg(BALAO),s,b);$('#av-conv').before(fx);b.onclick=()=>go('comb')}
function faixa(){const L=cvTrava()||view!=='dia'?[]:todos(),c=L.find(c=>c.st==='mudar')||L.find(c=>c.nv)||L.find(c=>aberto(c)&&passou(c)&&Date.now()-(c.uc||0)>CB_DIA);fx.hidden=!c;if(!c)return;
 fx.querySelector('b').textContent=c.st==='feito'?c.p+' cumpriu':c.st==='fechado'&&c.nv?c.p+' fechou com você':c.st==='nao'?c.p+' não vai conseguir':c.st==='mudar'?c.p+' propôs outro dia':'Hora de cobrar '+c.p;fx.querySelector('small').textContent=c.t;fx.dataset.st=c.st==='feito'?'ok':''}
{const r=render;render=function(){r();faixa()}}

/* ===== entradas ===== */
/* devolve true quando a frase era um pedido para outra pessoa e a folha já está na tela */
window.cbFaz=(t,anota)=>{let c=null;try{c=leoCombinado(t,new Date())}catch{}if(!c)return false;novo(c,anota);return true};
PH.ia.splice(1,0,'cobra o Pedro de me pagar sexta');
/* sair da conta: este aparelho deixa de receber avisos. Excluir a conta: os links param de funcionar. */
window.cbSair=()=>{const e=avEnd(),L=todos().slice();try{localStorage.removeItem(AV_K)}catch{}if(!e)return;L.forEach(c=>cbBancoTira(c.id).catch(()=>{}));return Promise.all(L.filter(aberto).map(c=>cbPost('/avisar',{id:c.id,dono:c.dn,endereco:null}).catch(()=>{})))};
window.cbApagaTudo=()=>{const L=todos().slice();return Promise.all(L.map(c=>{cbBancoTira(c.id).catch(()=>{});return c.st==='sumiu'?0:cbPost('/dono',{id:c.id,dono:c.dn,acao:'apagar'}).catch(()=>{})}))};
const pelo=()=>{if(location.hash!=='#combinados')return;history.replaceState(null,'',location.pathname+location.search);if($('#home').classList.contains('on')){stack=[];go('comb')}};
addEventListener('hashchange',pelo);if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&typeof e.data.abrir==='string'&&/#combinados$/.test(e.data.abrir)){stack=[];go('comb')}});
addEventListener('load',()=>setTimeout(()=>{pelo();sincroniza()},1200));addEventListener('online',sincroniza);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sincroniza()});
let volta=0;setInterval(()=>{if(!document.hidden&&(stack.includes('comb')||++volta%8===0))sincroniza()},20000);
})();
