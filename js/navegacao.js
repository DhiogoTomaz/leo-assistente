/* t3: texto do botão que fecha; leve: o segundo botão não apaga nada, então não fica vermelho */
function scope(q,t1,f1,t2,f2,t3,leve){const s=$('#sh2'),off=()=>s.classList.remove('on');$('#q').textContent=q;
 $('#q1').textContent=t1;$('#q1').onclick=()=>{off();f1()};$('#q2').hidden=!t2;$('#q2').className='btn '+(leve?'ghost':'del');if(t2){$('#q2').textContent=t2;$('#q2').onclick=()=>{off();f2()}}
 $('#q3').textContent=t3||'Cancelar';$('#q3').onclick=off;s.classList.add('on')}
function skip(e){(meta.skip[e.id]=meta.skip[e.id]||[]).push(e.d)}
function openSheet(v,e){if(v&&e&&e.g)return gAsk(e);cur=v&&e||null;$('#sh').classList.toggle('on',v);if(!v)return;
 $('#sht').textContent=e?'Editar compromisso':'O que vamos marcar?';$('#hint').hidden=!!e;
 $('#txt').value=e?e.t:'';$('#dt').value=e?e.d:sel;$('#tm').value=e&&e.h||'';$('#tf').value=e&&e.f&&e.f!=='24:00'?e.f:'';
 $('#dta').value=e&&e.ate||'';$('#av').value=e&&Number.isInteger(e.av)?e.av:'';$('#ok').textContent=e?'Salvar':'Adicionar';$('#ai').hidden=!!e;$('#dl').hidden=!e;$('#rp').value=e&&e.cd?'c':e&&e.dm?'m':e&&/^m12-/.test(e.mp||'')?'a':e&&e.mp?'k':e&&e.w?pat(e.w):'n';$('#rp').closest('.rpw').hidden=!!(e&&e.r);sheetInit(e)}
function paint(){$$('.pg').forEach(x=>{const i=stack.indexOf(x.id.slice(3));x.classList.toggle('on',i>=0);if(i>=0)x.style.zIndex=20+i});const t=stack[stack.length-1]||'hoje';$$('#dw .nav button[data-go]').forEach(b=>b.classList.toggle('on',b.dataset.go===t))}
function go(p){$('#dw').classList.remove('on');if(p==='hoje'){stack=[];paint();sel=ymd(new Date());setView('dia');return}stack=stack.filter(x=>x!==p);stack.push(p);if(p==='sono')sonoView();if(p==='otim')otimView();if(p==='tar')tarView();if(p==='metas')metasView();if(p==='dash')dashView();if(p==='novo'&&$('#nv-go'))$('#nv-go').textContent=(meta.goals||[]).length?'Ver minhas metas':'Criar minha primeira meta';paint()}
function back(){stack.pop();paint()}
function closeAll(){stack=[];paint();$('#dw').classList.remove('on');openSheet(false);$('#sh2').classList.remove('on')}
async function enter(local){P.modo=local?'local':'conta';savePrefs();document.documentElement.classList.add('dentro');paint();$('#login').classList.remove('on');$('#home').classList.add('on');ev=[];meta={gone:[],skip:{},done:{},ov:{}};
 if(!local){try{const u=await tm(claude.use('user'),8000),db=await tm(claude.use('db'),8000);if(u&&db){const id=await u.id();col=db.collection('data/users/'+id+'/lists/ev');mdoc=db.collection('data/users/'+id).doc('meta');
  unsub.push(mdoc.onSnapshot(s=>{window.MR=1;if(s.exists){const d=s.data();meta={gone:[],skip:{},done:{},ov:{},...d};if(d.prefs){P={...P,...d.prefs};savePrefs(false)}render()}else render()}));
  unsub.push(col.onSnapshot(s=>{ev=s.docs.map(d=>({...d.data(),id:d.id}));window.ER=1;render();if(stack.includes('metas'))metasView()}))}}catch{}}
 if(!col){try{ev=leoLimpaEventos(JSON.parse(localStorage.getItem(LS)||'[]'));meta={gone:[],skip:{},done:{},ov:{},...leoLimpaDados(JSON.parse(localStorage.getItem('leo-meta')||'{}'))}}catch{}if(!local)toast('Sem conta aqui: salvando só neste aparelho')}
 applyPrefs();anim=1;render();setTimeout(tryNovo,4500);setTimeout(()=>{if(!P.gimp&&!cvE()&&(!col||window.MR)&&$('#home').classList.contains('on')&&!stack.length&&!$('#sh.on'))openG()},2500);
 if(!dict){try{dict=await tm(claude.use('dictation'),6000);smp=await tm(claude.use('sample'),6000)}catch{}if(!dict&&typeof claude==='undefined')dict=leoNatDict()||leoWebDict();
  if(dict){$('#mic').hidden=false;dict.onFinal(({text})=>{$('#txt').value=($('#txt').value+' '+text).trim()});dict.onState(({state})=>$('#mic').classList.toggle('rec',state==='listening'))}}}
/* Fora do Claude, sair desconecta a conta e limpa este aparelho: a agenda continua guardada na conta.
   Antes, tenta enviar o que ainda não foi salvo na conta. */
async function sairConta(){if(cvE()){const fim=()=>{ggSet(CV_K,null);ggSet('leo-cv-oi',null);ggDisc(true)};if(!cvTem())return fim();return scope('Você está usando sem conta. Se sair, o que você anotou neste aparelho será apagado.',FORA_APP?'Abrir no navegador e levar tudo':'Entrar com o Google e guardar',cvEntrar,'Sair e apagar',fim)}
 if(ggGet('leo-g-pend')&&ggOk()){toast('Salvando sua agenda…');clearTimeout(ggTimer);await ggSync();for(let i=0;i<40&&ggBusy;i++)await new Promise(r=>setTimeout(r,150))}
 if(ggGet('leo-g-pend'))return scope('Algumas mudanças ainda não foram salvas na sua conta. Se sair agora, elas se perdem.','Sair mesmo assim',()=>ggDisc(true),'Tentar salvar de novo',()=>ggSync(true));ggDisc(true)}
function sair(){if(typeof claude==='undefined')return sairConta();unsub.forEach(f=>{try{if(typeof f==='function')f()}catch{}});unsub=[];col=null;mdoc=null;ev=[];meta={gone:[],skip:{},done:{},ov:{}};P.modo='';savePrefs();closeAll();document.documentElement.classList.remove('dentro');$('#home').classList.remove('on');$('#login').classList.add('on');toast('Você saiu')}
async function wipe(){await delMany(ev.map(e=>e.id));meta.gone=[];meta.skip={};meta.done={};meta.ov={};saveMeta();toast('Compromissos apagados')}
$('#go').onclick=()=>enter(false);
$('#menu').onclick=()=>$('#dw').classList.add('on');$('#dw').onclick=e=>{if(e.target.id==='dw')$('#dw').classList.remove('on')};
/* no menu lateral cada item abre a página do zero (sem empilhar páginas umas sobre as outras) */
$$('[data-go]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();if(b.closest('#dw'))stack=[];go(b.dataset.go)}));$$('[data-back]').forEach(b=>b.onclick=back);$$('[data-sair]').forEach(b=>b.onclick=()=>cvE()?sairConta():scope(typeof claude==='undefined'?'Sair do Léo? Sua agenda continua guardada na sua conta e volta quando você entrar de novo.':'Sair do Léo?','Sair',sair));
$('#add').onclick=()=>openSheet(true);$('#dw-add').onclick=()=>{$('#dw').classList.remove('on');openSheet(true)};$('#bs').onclick=()=>go('cfg');$('#bt').onclick=()=>{const t=ymd(new Date());dir=t===sel?0:t>sel?1:-1;sel=t;setView('dia')};
$('#sh').onclick=e=>{if(e.target.id==='sh')openSheet(false)};$('#sh2').onclick=e=>{if(e.target.id==='sh2')$('#sh2').classList.remove('on')};$('#cl').onclick=()=>openSheet(false);
$('#mic').onclick=()=>{if(dict)dict.start().catch(()=>{})};
$('#dl').onclick=()=>{const e=cur;openSheet(false);if(e)ask(e)};
$$('#s-tema button').forEach(b=>b.onclick=()=>{P.tema=b.dataset.v;savePrefs(true)});
$$('#s-cor button').forEach(b=>b.onclick=()=>{P.cor=b.dataset.v;savePrefs(true)});
$('#s-anim').onchange=e=>{P.calmo=e.target.checked;savePrefs(true)};
$('#s-rot').onchange=e=>{P.rot=e.target.checked;savePrefs(true);render()};$('#s-fer').onchange=e=>{P.fer=e.target.checked;savePrefs(true);render()};
$('#s-ini').onchange=e=>{P.ini=+e.target.value;grid.last=null;savePrefs(true);render()};
$('#s-nome').oninput=e=>{P.nome=e.target.value;$('#nm').textContent=P.nome.trim()?P.nome.trim().split(/\s+/)[0]:'você'};
$('#s-nome').onchange=()=>{P.nome=P.nome.trim();savePrefs(true)};
$('#s-rest').onclick=()=>scope('Restaurar a rotina original?','Restaurar',()=>{meta.gone=[];meta.skip={};meta.ov={};saveMeta();toast('Rotina restaurada')});
$('#s-wipe').onclick=()=>scope('Apagar todos os seus compromissos? Isso não pode ser desfeito.','Apagar tudo',wipe);
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('#sh2').classList.contains('on'))$('#sh2').classList.remove('on');else if($('#sh').classList.contains('on'))openSheet(false);else if($('#dw').classList.contains('on'))$('#dw').classList.remove('on');else if(stack.length)back()});
