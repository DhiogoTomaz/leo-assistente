/* Plano pago "Particular" (Stripe Billing).
   O app não guarda nada de cartão: ele só pede ao servidor do Léo (servidor/particular.mjs, Cloudflare Workers)
   uma página de pagamento da Stripe e, depois, o status da assinatura da conta Google que está entrando.
   PART_API vazio = tudo do Particular fica escondido (o servidor ainda não foi publicado). */
const PART_API='https://leo-particular.dhiogotomaz.workers.dev';
const PT_K='leo-part',PT_PRECO={mensal:'R$ 9,90 por mês',anual:'R$ 69,90 por ano'};
let PT=ptLer(),ptPlano='anual',ptOcup=0;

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

function ptUI(){
 const on=ptAtivo(),p=ptMeu(),tem=ptTem();
 $$('.pt-c').forEach(e=>e.hidden=!on);
 document.documentElement.classList.toggle('particular',on&&tem);
 if(!on)return;
 $('#pt-cs').textContent=!tem?'Conheça o seu secretário particular':p.testeAte?'Experiência até '+ptData(p.testeAte):p.status==='past_due'?'Pagamento pendente: confira o cartão':p.cancela&&p.fim?'Ativo até '+ptData(p.fim):p.fim?'Ativo · renova em '+ptData(p.fim):'Ativo';
 $('#pt-venda').hidden=tem;$('#pt-st').hidden=!tem;
 $('#pt-h').textContent=tem?'Seu secretário particular está trabalhando.':'Todo mundo merece um secretário particular.';
 $('#pt-p').textContent=tem?'Obrigado por contratar o Léo. É isto que ele faz por você todos os dias:':'No grátis, o Léo é seu assistente: anota e lembra. No Particular, ele vira seu secretário e cuida do seu dia junto com você.';
 if(tem){$('#pt-sp').textContent=p.plano==='anual'?'Anual':'Mensal';$('#pt-sd').textContent=$('#pt-cs').textContent}
 $$('#pt-pl button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===ptPlano));
 const teste=!(p&&p.jaTestou);
 $('#pt-mi').textContent=(teste?'7 dias de experiência grátis. Depois, ':'')+PT_PRECO[ptPlano]+'. Cancele quando quiser.';
 const b=$('#pt-ok');if(!ptOcup)b.textContent=teste?'Começar 7 dias de experiência':'Contratar o Particular';
}

async function ptVai(rota,corpo,btn,txt){if(ptOcup)return;ptOcup=1;const t0=btn.textContent;btn.disabled=true;if(txt)btn.textContent=txt;
 try{const r=await ptApi(rota,{...corpo,volta:location.origin+location.pathname});if(r&&typeof r.url==='string'&&/^https:\/\/(checkout|billing)\.stripe\.com\//.test(r.url)){location.href=r.url;return}throw new Error('resposta')}
 catch(e){ptErro(e)}ptOcup=0;btn.disabled=false;btn.textContent=t0;ptUI()}

function ptCarta(){const n=(P.nome||G.name||'').trim().split(/\s+/)[0]||'';const c=$('#bv-p');c.textContent='';
 ['Oi'+(n?', '+n:'')+'. A partir de hoje eu sou o seu secretário particular.','Toda manhã eu monto o seu dia com você. Quando precisar, eu guardo o seu foco. E no fim do expediente a gente fecha o dia junto, para você descansar sem levar nada na cabeça.','Quando o dia estiver pesado, é só me dizer. Eu cuido do resto.'].forEach(t=>{const e=document.createElement('p');e.textContent=t;c.append(e)});
 const a=document.createElement('p');a.className='pt-ass';a.textContent='Léo';c.append(a);
 $('#toast').classList.remove('on');$('#sh7').classList.add('on');setTimeout(()=>$('#bv-ok').focus(),60)}

(function(){
 if(typeof ggUI==='function'){const gu=ggUI;ggUI=function(){const r=gu.apply(this,arguments);try{ptUI()}catch{}return r}}
 $$('#pt-pl button').forEach(b=>b.addEventListener('click',()=>{ptPlano=b.dataset.p==='mensal'?'mensal':'anual';ptUI()}));
 $('#pt-ok').addEventListener('click',e=>ptVai('/assinar',{plano:ptPlano},e.currentTarget,'Abrindo o pagamento…'));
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
