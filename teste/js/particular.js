/* Plano pago "Particular" (Stripe Billing).
   O app não guarda nada de cartão: ele só pede ao servidor do Léo (servidor/particular.mjs, Cloudflare Workers)
   uma página de pagamento da Stripe e, depois, o status da assinatura da conta Google que está entrando.
   PART_API vazio = tudo do Particular fica escondido (o servidor ainda não foi publicado). */
const PART_API='https://leo-particular.dhiogotomaz.workers.dev';
const PT_K='leo-part',PT_PRECO={mensal:'R$ 9,90 por mês',anual:'R$ 69,90 por ano'};
let PT=ptLer(),ptPlano='mensal',ptOcup=0;

function ptLer(){try{const x=JSON.parse(localStorage.getItem(PT_K)||'null');if(x&&typeof x==='object'&&typeof x.email==='string')return{particular:x.particular===true,status:leoTexto(x.status,20),plano:x.plano==='anual'?'anual':'mensal',fim:+x.fim||0,cancela:x.cancela===true,testeAte:+x.testeAte||0,jaTestou:x.jaTestou===true,email:x.email,t:+x.t||0}}catch{}return null}
function ptGrava(r){PT={particular:r.particular===true,status:String(r.status||''),plano:r.plano==='anual'?'anual':'mensal',fim:+r.fim||0,cancela:r.cancela===true,testeAte:+r.testeAte||0,jaTestou:r.jaTestou===true,email:G.email||'',t:Date.now()};try{localStorage.setItem(PT_K,JSON.stringify(PT))}catch{}ptUI()}
/* o status guardado só vale para a mesma conta */
function ptMeu(){return PT&&G.email&&PT.email===G.email?PT:null}
function ptTem(){const p=ptMeu();return !!(p&&p.particular)}
/* No app do iPhone e do Android as lojas exigem a cobrança delas: lá o Particular ainda não aparece. */
function ptAtivo(){return !!PART_API&&typeof claude==='undefined'&&!LEO_NATIVO&&!!G.email&&(G.prov||'google')==='google'}
function ptData(ms){return new Date(ms).toLocaleDateString('pt-BR',{day:'numeric',month:'long'})}

function ptToken(forca){return new Promise(ok=>{if(!forca&&ggOk())return ok(G.tok);ggAuth(false,v=>ok(v&&G.tok?G.tok:''))})}
async function ptApi(rota,corpo,de2){
 const tok=await ptToken(de2);if(!tok)throw new Error('login');
 const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),20000);
 try{const r=await fetch(PART_API.replace(/\/+$/,'')+rota,{method:corpo?'POST':'GET',signal:ac.signal,headers:{Authorization:'Bearer '+tok,...(corpo?{'Content-Type':'application/json'}:{})},body:corpo?JSON.stringify(corpo):undefined});
  if(r.status===401&&!de2){G.exp=0;ggSave();return ptApi(rota,corpo,true)}
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.erro||'http '+r.status);return j}
 finally{clearTimeout(tm)}}
function ptErro(e){const m=String(e&&e.message||e);toast(m==='login'?'Entre na sua conta Google para continuar':m==='preco_nao_configurado'||m==='servidor_sem_chave'?'O Particular ainda está sendo preparado. Tente mais tarde.':/abort|Failed to fetch|NetworkError|Load failed/i.test(m)?'Sem conexão com o servidor do Léo. Tente de novo.':'Não consegui falar com o pagamento ('+m+')',3600)}

async function ptStatus(sid){if(!ptAtivo())return null;const r=await ptApi('/status'+(sid?'?sid='+encodeURIComponent(sid):''));ptGrava(r);return r}

/* ===== O que é do Particular =====
   Sem o servidor, no app das lojas ou dentro do Claude não há como contratar: lá tudo continua liberado.
   Ninguém perde nada do que já tem: metas criadas continuam, a agenda e os registros ficam sempre visíveis. */
/* sem conta também é o plano grátis: experimenta uma vez e, para contratar, entra com o Google */
function ptPode(){return cvE()&&PART_API&&!LEO_NATIVO?false:!ptAtivo()||ptTem()}
/* status conhecido para esta conta (para não mostrar cadeados a quem assina enquanto o status ainda não chegou) */
function ptSabe(){return !!ptMeu()}
const PT_REC={
 plan:{ic:'spark',t:'Deixe o Léo montar o seu dia',p:'Ele olha a sua agenda e encaixa as tarefas nos horários livres, com pausas e refeições, do jeito que a sua energia aguenta.',l:['Leva menos de um minuto','Respeita os seus compromissos e o seu sono','Você ajusta tudo antes de confirmar'],prova:1},
 foco:{ic:'agora',t:'Uma coisa de cada vez',p:'No Modo foco o Léo esconde o resto da agenda, mostra só o que importa agora e cuida do tempo para você.',l:['Começa com só 5 minutos','Hoje está difícil: fica só o essencial','O resto espera sem você se preocupar'],prova:1},
 fech:{ic:'fc',t:'Feche o dia em 2 minutos',p:'O Léo mostra o que você fez, ajeita o que ficou aberto e deixa amanhã pronto. Você vai dormir sem levar nada na cabeça.',l:['Vê o que você conquistou hoje','Passa o que ficou para outro dia','Deixa a agenda de amanhã pronta'],prova:1},
 metas:{ic:'target',t:'Mais metas ao mesmo tempo',p:'No grátis o Léo acompanha uma meta. No Particular, quantas você quiser, todas encaixadas na sua semana.',l:['Sessões marcadas nos horários livres','Remarca sozinho o que ficou para trás','A meta que você já tem continua igual']},
 tour:{ic:'spark',t:'Você já tem um assistente. Que tal um secretário?',p:'Nestes dias o Léo anotou e lembrou para você. No Particular, ele cuida do seu dia junto com você.',l:['Planeja o seu dia nos horários livres','Protege o seu foco quando o dia aperta','Fecha o expediente com você à noite','Metas sem limite e a cor dourada']},
 ouro:{ic:'spark',t:'O dourado é do Particular',p:'A cor dourada no app inteiro e o check dourado no ícone do iPhone. Um detalhe para lembrar que você tem um secretário.',l:['Muda o app todo de cor','Ícone dourado ao instalar no iPhone','Troca de volta quando quiser']}
};
const PV_K='leo-prova';
function ptProvas(){try{const x=JSON.parse(localStorage.getItem(PV_K)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return{}}}
function ptProvou(f){const x=ptProvas()[G.email||''];return !!(x&&x[f])}
function ptMarcaProva(f){const x=ptProvas(),e=G.email||'';const m=x[e]&&typeof x[e]==='object'?x[e]:{};m[f]=Date.now();x[e]=m;try{localStorage.setItem(PV_K,JSON.stringify(x))}catch{}}
/* Convites automáticos (como o de fechar o dia) só para quem pode usar ou ainda tem a experiência grátis */
function ptConvite(f){return ptPode()||(!ptSabe()&&!cvE())||(PT_REC[f]&&PT_REC[f].prova&&!ptProvou(f))}
let pwSeguir=null,pwF='',pwVolta=null;
/* Porta de um recurso do Particular: true = pode seguir agora. Senão abre a janela do Particular e devolve false.
   Se não dá para confirmar o plano (sem internet, servidor fora do ar), o recurso abre: na dúvida, ninguém fica travado. */
function ptPorta(f,seguir){
 if(ptPode())return true;
 if(!ptSabe()&&ggOk()){toast('Conferindo o seu plano…');ptStatus().then(()=>{if(ptPode()||!ptSabe()){if(seguir)seguir()}else ptJanela(f,seguir)}).catch(()=>{if(seguir)seguir()});return false}
 ptJanela(f,seguir);return false}
function ptJanela(f,seguir){const R=PT_REC[f]||PT_REC.plan;pwF=f;pwSeguir=seguir||null;pwVolta=document.activeElement;
 $('#pw-ic').innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I[R.ic]||I.spark}</svg>`;
 $('#pw-t').textContent=R.t;$('#pw-p').textContent=R.p;
 const L=$('#pw-l');L.replaceChildren();R.l.forEach(t=>{const li=h('li');li.innerHTML=`<span class='ico'><svg viewBox='0 0 24 24' aria-hidden='true'>${I.chk}</svg></span>`;li.append(h('span',0,t));L.append(li)});
 const pr=$('#pw-pr'),pode=!!(R.prova&&!ptProvou(f)&&seguir);pr.hidden=!pode;
 $('#dw').classList.remove('on');$('#toast').classList.remove('on');ptUI();$('#sh8').classList.add('on');
 setTimeout(()=>{try{$('#pw-ok').focus({preventScroll:true})}catch{}},60)}
function ptFecha(){$('#sh8').classList.remove('on');pwSeguir=null;try{pwVolta&&pwVolta.focus&&pwVolta.focus()}catch{}}

function ptUI(){
 const on=ptAtivo(),p=ptMeu(),tem=ptTem(),R=document.documentElement;
 $$('.pt-c').forEach(e=>e.hidden=!on);
 R.classList.toggle('particular',on&&tem);
 R.classList.toggle('pt-livre',on&&!!p&&!tem);
 $$('.pt-promo').forEach(e=>e.hidden=!(on&&!!p&&!tem));$$('.pt-selo').forEach(e=>e.hidden=!(on&&tem));
 if(R.dataset.acc!==corEf())R.dataset.acc=corEf();
 $$('#s-cor button,#lg-cor button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===corEf()));
 {const l=document.querySelector('link[rel=apple-touch-icon]'),c=corEf();if(l)l.setAttribute('href','icons/apple-touch-icon'+(c==='laranja'?'':'-'+c)+'.png')}
 const semConta=cvE()&&!LEO_NATIVO;if(!on&&!semConta)return;
 $('#pt-cs').textContent=!tem?'Conheça o seu secretário particular':p.testeAte?'Experiência até '+ptData(p.testeAte):p.status==='past_due'?'Pagamento pendente: confira o cartão':p.cancela&&p.fim?'Ativo até '+ptData(p.fim):p.fim?'Ativo · renova em '+ptData(p.fim):'Ativo';
 $('#pt-venda').hidden=tem;$('#pt-st').hidden=!tem;$('#pt-preco').hidden=tem;
 $('#pt-h').textContent=tem?'Seu secretário particular está trabalhando.':'Todo mundo merece um secretário particular.';
 $('#pt-p').textContent=tem?'Obrigado por contratar o Léo. É isto que ele faz por você todos os dias:':'No grátis, o Léo é seu assistente: anota e lembra. No Particular, ele vira seu secretário e cuida do seu dia junto com você.';
 if(tem){$('#pt-sp').textContent=p.plano==='anual'?'Anual':'Mensal';$('#pt-sd').textContent=$('#pt-cs').textContent}
 $$('#pt-pl button,#pw-pl button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===ptPlano));
 const mi='R$ 9,90 por mês ou R$ 69,90 por ano (sai R$ 5,83 por mês). Você escolhe na hora de pagar e cancela quando quiser.';
 $('#pt-mi').textContent=mi;$('#pw-mi').textContent=mi;
 if(!ptOcup){$('#pt-ok').textContent='Contratar o Particular';$('#pw-ok').textContent='Contratar o Particular'}
 if(semConta)['#pt-ok','#pw-ok'].forEach(s=>{const b=$(s);if(!b.disabled)b.textContent='Entrar para contratar'})
}

async function ptVai(rota,corpo,btn,txt){corpo={...corpo,cor:corEf()};if(ptOcup)return;ptOcup=1;const t0=btn.textContent;btn.disabled=true;if(txt)btn.textContent=txt;
 try{const r=await ptApi(rota,{...corpo,volta:location.origin+location.pathname});if(r&&typeof r.url==='string'&&/^https:\/\/(checkout|billing)\.stripe\.com\//.test(r.url)){location.href=r.url;setTimeout(ptSolta,8000);return}throw new Error('resposta')}
 catch(e){ptErro(e)}ptOcup=0;btn.disabled=false;btn.textContent=t0;ptUI()}

/* Ao voltar da Stripe pelo botão Voltar, o navegador pode restaurar a página como estava (botão em "Abrindo o pagamento…" e travado).
   ptSolta destrava os botões; roda nessa volta e, por garantia, alguns segundos depois de mandar para a Stripe. */
function ptSolta(){ptOcup=0;['#pw-ok','#pt-ok','#pt-ger'].forEach(s=>{const b=$(s);if(b)b.disabled=false});ptUI()}
addEventListener('pageshow',e=>{if(e.persisted)ptSolta()});

function ptCarta(){const n=(P.nome||G.name||'').trim().split(/\s+/)[0]||'';const c=$('#bv-p');c.textContent='';
 ['Oi'+(n?', '+n:'')+'. A partir de hoje eu sou o seu secretário particular.','Toda manhã eu monto o seu dia com você. Quando precisar, eu guardo o seu foco. E no fim do expediente a gente fecha o dia junto, para você descansar sem levar nada na cabeça.','Quando o dia estiver pesado, é só me dizer. Eu cuido do resto.'].forEach(t=>{const e=document.createElement('p');e.textContent=t;c.append(e)});
 const a=document.createElement('p');a.className='pt-ass';a.textContent='Léo';c.append(a);
 $('#toast').classList.remove('on');$('#sh7').classList.add('on');setTimeout(()=>$('#bv-ok').focus(),60)}

(function(){
 if(typeof ggUI==='function'){const gu=ggUI;ggUI=function(){const r=gu.apply(this,arguments);try{ptUI()}catch{}return r}}
 $$('#pt-pl button,#pw-pl button').forEach(b=>b.addEventListener('click',()=>{ptPlano=b.dataset.p==='mensal'?'mensal':'anual';ptUI()}));
 /* janela do Particular */
 $('#pw-ok').addEventListener('click',e=>cvE()?(ptFecha(),cvEntrar()):ptVai('/assinar',{plano:ptPlano},e.currentTarget,'Abrindo o pagamento…'));
 $('#pw-no').addEventListener('click',ptFecha);
 $('#sh8').addEventListener('click',e=>{if(e.target.id==='sh8')ptFecha()});
 $('#pw-pr').addEventListener('click',()=>{const f=pwF,s=pwSeguir;$('#sh8').classList.remove('on');pwSeguir=null;if(!s)return;ptMarcaProva(f);toast('Esta é por conta da casa. Aproveite!',2600);setTimeout(s,180)});
 /* os recursos do Particular passam pela porta */
 const porta=(f,nome)=>{const o=window[nome];if(typeof o!=='function')return;window[nome]=function(...a){if(ptPorta(f,()=>o.apply(this,a)))return o.apply(this,a)}};
 porta('plan','plAbrir');porta('foco','agAbrir');porta('fech','fcAbrir');
 /* Metas: a primeira é de graça; para criar mais, Particular */
 if(typeof metasView==='function'){const mv=metasView;metasView=function(){const r=mv.apply(this,arguments);const nb=$('#metas-b .gm-add');if(nb){const f=nb.onclick;nb.classList.add('pt-trava');nb.onclick=e=>{if(ptPorta('metas',()=>f&&f(e)))f&&f(e)}}return r}}
 /* Dourado */
 {const o=$('#s-cor .sw-ouro');if(o){const usa=()=>{P.cor='ouro';savePrefs(true)};o.onclick=()=>{if(ptPorta('ouro',usa))usa()}}}
 $('#pt-ok').addEventListener('click',e=>cvE()?cvEntrar():ptVai('/assinar',{plano:ptPlano},e.currentTarget,'Abrindo o pagamento…'));
 $('#pt-ger').addEventListener('click',e=>ptVai('/gerenciar',{},e.currentTarget));
 $('#bv-ok').addEventListener('click',()=>{$('#sh7').classList.remove('on');go('hoje')});
 $('#sh7').addEventListener('click',e=>{if(e.target.id==='sh7')$('#bv-ok').click()});
 $$("[data-go='part']").forEach(b=>b.addEventListener('click',()=>{ptUI();if(ptAtivo()&&ggOk())ptStatus().catch(()=>{})}));
 /* volta da Stripe: ?particular=ok&sid=cs_... (pagou), voltou (desistiu) ou portal (gerenciou) */
 const q=new URLSearchParams(location.search),volta=q.get('particular'),sid=q.get('sid');
 if(volta){q.delete('particular');q.delete('sid');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash)}
 addEventListener('load',()=>setTimeout(async()=>{ptUI();if(!ptAtivo())return;
  if(volta==='ok'){toast('Confirmando com a Stripe…');for(let i=0;i<4;i++){try{const r=await ptStatus(sid&&/^cs_[A-Za-z0-9_]+$/.test(sid)?sid:'');if(r&&r.particular){ptCarta();return}}catch(e){if(i===3)ptErro(e)}await new Promise(r=>setTimeout(r,2500))}toast('O pagamento ainda está sendo confirmado. Em instantes o Particular aparece aqui.',4200);return}
  if(volta==='voltou'){toast('Tudo bem. O Particular fica aqui quando você quiser.');return}
  const p=ptMeu();if(volta==='portal'||!p||Date.now()-p.t>6*36e5){if(ggOk())ptStatus().catch(()=>{})}
 },400));
})();
