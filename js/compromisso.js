let catE='',smode='m',pdur=60,phi=0;
const CATS=[['','Geral'],['🏫','Escola'],['💼','Trabalho'],['🍽️','Refeição'],['⛪','Igreja'],['📚','Estudo'],['📝','Tarefa'],['❤️','Pessoal']];
const cp=s=>s?[...s][0]:'',lead=t=>{const m=t.match(/^(\p{Extended_Pictographic}️?)/u);return m?m[1]:''};
const PH={m:['Título','Dentista','Prova de matemática','Treino','Aniversário da vó','Cortar o cabelo'],ia:['amanhã 9h dentista e sexta pagar boleto','sábado 15h futebol com a galera','quinta 19h trabalho em grupo até 21h','desmarca o dentista de quinta','tô livre sábado?']};
function grow(){const x=$('#txt');x.classList.toggle('tlg',smode!=='ia'&&x.value.length>34);x.style.height='auto';x.style.height=Math.min(x.scrollHeight+2,smode==='ia'?240:150)+'px'}
function setMode(m){smode=m;$$('#mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));$('#mode').style.setProperty('--i',m==='ia'?0:1);
 $('#man').hidden=m==='ia';$('#hint').hidden=m!=='ia';$('#ok').hidden=m==='ia';$('#ai').hidden=m!=='ia';$('#txt').classList.toggle('ia',m==='ia');$('#txt').placeholder=PH[m][0];phi=0;grow();prim()}
function buildCats(){const w=$('#cats');w.replaceChildren();CATS.forEach(([em,nm])=>{const b=h('button','ck'),c=em?COL[cp(em)]||'var(--a2)':'var(--a2)';b.style.setProperty('--c',c);b.append(h('i'),document.createTextNode(nm));b.setAttribute('aria-pressed',cp(catE)===cp(em));b.onclick=()=>{catE=em;buildCats();upd();adv(1)};w.append(b)});
 $('#sh .pan').style.setProperty('--cc',catE?COL[cp(catE)]||'var(--a2)':'var(--a2)')}
function buildDays(){const w=$('#dchips'),cur0=$('#dt').value||sel,t0=ymd(new Date()),ks=[];for(let i=0;i<10;i++)ks.push(addD(t0,i));if(!ks.includes(cur0))ks.unshift(cur0);w.replaceChildren();
 ks.forEach(k=>{const d=new Date(k+'T12:00'),b=h('button','dc');b.setAttribute('aria-pressed',k===cur0);b.append(h('small',0,k===t0?'Hoje':k===addD(t0,1)?'Amanhã':DN[d.getDay()]),h('b',0,d.getDate()));b.onclick=()=>{$('#dt').value=k;buildDays();upd();adv(2)};w.append(b)});
 const a=w.querySelector('[aria-pressed=true]');if(a)requestAnimationFrame(()=>{w.scrollLeft=Math.max(0,a.offsetLeft-w.offsetLeft-60)})}
function syncRp(){const v=$('#rp').value;$$('#rps button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===v))}
/* a opção escolhida pode estar fora da vista na fileira */
function verRp(){const w=$('#rps'),a=w.querySelector('[aria-pressed=true]');if(a)w.scrollLeft=Math.max(0,a.offsetLeft-w.offsetLeft-60)}
function upd(){const t=$('#txt').value.trim(),hh=$('#tm').value,ff=$('#tf').value,d=$('#dt').value||sel,dd=new Date(d+'T12:00'),t0=ymd(new Date());if(hh&&ff&&mm(ff)>mm(hh))pdur=mm(ff)-mm(hh);
 $('#pvt').textContent=(catE?catE+' ':'')+(t||'Título do compromisso');$('#prev').classList.toggle('ph',!t);
 const when=d===t0?'Hoje':d===addD(t0,1)?'Amanhã':cap(dd.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})),at=$('#dta').value;$('#pvh').textContent=when+(at>d?' até '+dCurto(at):'')+(hh?', '+hh+(ff?' – '+ff:''):', sem horário');
 const r=$('#rp').value,wd=dd.getDay();$('#pvw').textContent=r==='d'?'Repete todo dia':r==='u'?'Repete de segunda a sexta':r==='s'?'Repete '+(wd===0||wd===6?'todo ':'toda ')+dName(d).toLowerCase():r==='c'?'Repete '+cdTx(cur&&cur.cd||14).toLowerCase():r==='m'?'Repete todo dia '+dd.getDate()+' do mês':r==='k'?cur&&cur.mp?'Repete '+mpTx(cur.mp):'Repete nos mesmos dias de antes':'';
 const cf=hh?clash({t,d,h:hh,f:ff},cur):'';$('#pvc').textContent=!cf?'':cf.includes('sono')?'Cai no seu horário de sono':'Choca com '+cf.split('choca com ')[1];
 $$('#durs button').forEach(b=>{const v=+b.dataset.d;b.setAttribute('aria-pressed',v?!!(hh&&ff&&mm(ff)-mm(hh)===v):!hh)});sums()}
function sheetInit(e){catE=e?lead(e.t):'';$('#txt').value=e?clean(e.t):'';$('#mode').hidden=!!e;$('#sht').textContent=e?(e.r?'Editar rotina':'Editar compromisso'):'Novo compromisso';
 editing=!!e;step=e?-1:0;setMode(e?'m':'ia');$('#rps [data-r=c]').textContent=cdTx(e&&e.cd||14);buildCats();buildDays();syncRp();upd();grow();setStep(step);const p=$('#sh .pan');$('#sh .pan-sc').scrollTop=0;p.style.transform='';if(!e&&matchMedia('(hover:hover)').matches)setTimeout(()=>$('#txt').focus({preventScroll:true}),420)}
$$('#mode button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$('#txt').addEventListener('input',()=>{grow();upd()});
$('#txt').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&smode==='m'){e.preventDefault();($('#go2').hidden?$('#ok'):$('#go2')).click()}});
$('#dt').addEventListener('change',()=>{buildDays();upd();adv(2)});
$('#tm').addEventListener('input',()=>{const s=$('#tm').value;if(s)$('#tf').value=fm(Math.min(mm(s)+(pdur||60),1439));upd()});
$('#tf').addEventListener('input',upd);
$$('#durs button').forEach(b=>b.onclick=()=>{const v=+b.dataset.d;if(!v){$('#tm').value='';$('#tf').value='';upd();adv(3);return}let s=$('#tm').value;if(!s){const n=new Date(),m=Math.ceil((n.getHours()*60+n.getMinutes()+1)/30)*30;s=fm(Math.min(m,1380));$('#tm').value=s}pdur=v;$('#tf').value=fm(Math.min(mm(s)+v,1439));upd();adv(3)});
$$('#rps button').forEach(b=>b.onclick=()=>{$('#rp').value=b.dataset.r;syncRp();upd();adv(4)});
$$('#avs button').forEach(b=>b.onclick=()=>{$('#av').value=b.dataset.a;upd()});
$('#dta').addEventListener('change',upd);
let step=0,editing=false;
function maxStep(){return $('#man .rpw').hidden?3:4}
function prim(){const ia=smode==='ia',fin=editing||step>=maxStep();$('#ai').hidden=!ia;$('#go2').hidden=ia||fin;$('#ok').hidden=ia||(!editing&&step<1);$('#ok').textContent=editing?'Salvar':fin?'Adicionar':'Adicionar já';$('#ok').classList.toggle('sec',!fin);$('#ok').classList.toggle('pri',fin)}
function sums(){const c=CATS.find(x=>cp(x[0])===cp(catE)),d=$('#dt').value||sel,t0=ymd(new Date()),hh=$('#tm').value,ff=$('#tf').value;$('#sv1').textContent=c?c[1]:'Personalizada';
 $('#sv2').textContent=d===t0?'Hoje':d===addD(t0,1)?'Amanhã':cap(new Date(d+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,''));{const at=$('#dta').value;if(at>d)$('#sv2').textContent+=' a '+dCurto(at)}{const a=$('#av').value;$$('#avs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===a))}
 $('#sv3').textContent=hh?hh+(ff?' – '+ff:''):'Sem horário';$('#sv4').textContent={n:'Não repete',d:'Todo dia',u:'Dias úteis',s:'Toda semana',m:'Todo mês',c:cdTx(cur&&cur.cd||14),k:cur&&cur.mp?cap(mpTx(cur.mp)):'Mesmos dias de antes'}[$('#rp').value]||''}
function setStep(n){step=n;$('#man').dataset.st=n;if(n===4)requestAnimationFrame(verRp);$$('#man .stp').forEach(s=>{const i=+s.dataset.s;s.classList.toggle('open',i===n);s.classList.toggle('done',editing?i!==n:i<n)});sums();prim();
 const o=$('#man .stp.open');if(o&&n>1)setTimeout(()=>o.scrollIntoView({block:'nearest',behavior:'smooth'}),90)}
function adv(n){sums();if(editing){if(step===n)setTimeout(()=>setStep(-1),300);return}if(step===n&&n<maxStep())setTimeout(()=>setStep(n+1),300)}
$$('#man .sth').forEach(b=>b.onclick=()=>{const n=+b.dataset.o;if(editing)setStep(step===n?-1:n);else if(n<step)setStep(n)});
$('#go2').onclick=()=>{if(step===0&&!$('#txt').value.trim()){$('#txt').focus();return toast('Dê um nome ao compromisso')}setStep(Math.min(step+1,maxStep()))};
setInterval(()=>{if(!$('#sh').classList.contains('on')||$('#txt').value)return;const L=PH[smode];phi=(phi+1)%L.length;$('#txt').placeholder=L[phi]},2600);
{let y0=null,dy=0;const pan=$('#sh .pan'),psc=$('#sh .pan-sc');pan.addEventListener('touchstart',e=>{if(psc.scrollTop>0||e.target.closest('input,textarea,select,.chips,.drow'))return;y0=e.touches[0].clientY;dy=0;pan.style.transition='none'},{passive:true});
 pan.addEventListener('touchmove',e=>{if(y0==null||innerWidth>=1024)return;dy=Math.max(0,e.touches[0].clientY-y0);pan.style.transform='translateY('+dy+'px)'},{passive:true});
 pan.addEventListener('touchend',()=>{if(y0==null)return;pan.style.transition='';pan.style.transform='';y0=null;if(dy>110)openSheet(false)},{passive:true})}
$('#ok').onclick=async()=>{const t0=$('#txt').value.trim();if(!t0){$('#txt').focus();return toast('Dê um nome ao compromisso')}const t=(catE?catE+' ':'')+t0;const e=cur,d=$('#dt').value||sel,hh=$('#tm').value,ff=$('#tf').value||(e&&e.f==='24:00'?'24:00':'');
 if(hh&&ff&&mm(ff)<=mm(hh))return toast('O fim precisa ser depois do início');
 const S0=e&&ev.find(x=>x.id===e.id);let at=$('#dta').value;if(e&&!e.rr&&e.ate&&at===e.ate&&d!==e.d)at=addD(at,nDias(e.d,d)-1);if(at&&at<d)return toast('O último dia precisa ser depois do primeiro');
 const n={t,d,h:hh,f:hh?ff:''},av=$('#av').value,mais=(o,s)=>{delete o.ate;delete o.av;if(at&&(at>d||o.w||o.dm||o.mp||o.cd))o.ate=at;if(hh&&av!=='')o.av=+av;return o},rp=$('#rp').value,W=rp==='d'?[0,1,2,3,4,5,6]:rp==='u'?[1,2,3,4,5]:rp==='s'?[new Date(d+'T12:00').getDay()]:rp==='k'&&e&&e.w?e.w:null,M=rp==='m'?(e&&e.dm&&e.d===d?e.dm:+d.slice(8)):0,C=rp==='c'?e&&e.cd||14:0,MP=rp==='k'&&e&&e.mp||'',cf=clash(n,e);
 if(!e){sel=d;const o={id:uid(),...n,ok:false};if(W)o.w=W;if(M)o.dm=M;if(C)o.cd=C;await put(mais(o));$('#txt').value='';openSheet(false);toast(cf||(W||M||C?'Compromisso repetido marcado':'Compromisso marcado'));return}
 openSheet(false);
 if(e.rr){const S=ev.find(x=>x.id===e.id);if(!S)return;scope('Alterar “'+e.t+'”?','Só neste dia',()=>{put({...S,x:[...(S.x||[]),e.d]});{const o=mais({id:uid(),...n,ok:false});if(S.ate&&o.ate===S.ate)delete o.ate;put(o)}sel=d;toast(cf||'Alterado só neste dia')},'Mudar toda a série',()=>{const o={...S,t:n.t,h:n.h,f:n.f};delete o.cd;if(!MP)delete o.mp;if(MP);else if(C){delete o.w;delete o.dm;if(C!==S.cd||!noCd(S,d)){delete o.x;o.d=d}o.cd=C}else if(M){delete o.w;if(M!==S.dm){delete o.x;o.d=d}o.dm=M}else if(W){o.w=W;delete o.dm}else{delete o.w;delete o.dm;delete o.x;o.d=d}put(mais(o));toast(cf||'Série atualizada')});return}
 if(!e.r){sel=d;const o={...e,...n};delete o.dm;delete o.mp;delete o.cd;if(C){o.cd=C;delete o.w}else if(M){o.dm=M;delete o.w}else if(W)o.w=W;else{delete o.w;delete o.x}await put(mais(o));toast(cf||'Compromisso atualizado');return}
 scope('Alterar “'+e.t+'”?','Só neste dia',()=>{skip(e);sel=d;put({id:uid(),...n,ok:false});saveMeta();toast('Alterado só neste dia')},'Mudar sempre',()=>{meta.ov=meta.ov||{};meta.ov[e.k]={t:n.t,h:n.h,f:n.f};saveMeta();toast('Rotina atualizada')})};
const lista=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L[L.length-1],dSem=k=>new Date(k+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'numeric'}).replace(/[.,]/g,''),dCurto=k=>new Date(k+'T12:00').toLocaleDateString('pt-BR',{day:'numeric',month:'numeric'});
async function organiza(so){const t=$('#txt').value.trim();if(!t)return toast('Escreva ou fale algo primeiro');if(so!==true&&(cmdFaz(t,()=>organiza(true))||(typeof pgFaz==='function'&&pgFaz(t,()=>organiza(true)))))return;if(!smp){let a=[];try{a=leoParse(t,new Date(),sel)}catch{}if(!a.length)return toast('Não entendi. Tente algo como “amanhã 9h dentista”');await putMany(a.map(x=>{const o={id:uid(),t:x.t,d:x.d,h:x.h,f:x.h?x.f:'',ok:false};if(x.w)o.w=x.w;if(x.dm)o.dm=x.dm;if(x.mp)o.mp=x.mp;if(x.cd)o.cd=x.cd;if(x.ate)o.ate=x.ate;if(Number.isInteger(x.av))o.av=x.av;return o}));sel=a[0].d;$('#txt').value='';openSheet(false);render();toast(a[0].ds?a[0].t+' às '+lista(a.map(x=>x.h).sort())+(a[0].ate?', até '+dCurto(a[a.length-1].ate):', todo dia'):a.length===1?'Marcado: '+a[0].t+(a[0].ate&&!a[0].w&&!a[0].dm&&!a[0].mp?', de '+dCurto(a[0].d)+' a '+dCurto(a[0].ate):(a[0].d===ymd(new Date())?', hoje':', '+dSem(a[0].d))+(a[0].h?' às '+a[0].h:'')+(a[0].cd?', '+cdTx(a[0].cd).toLowerCase():a[0].mp?', '+mpTx(a[0].mp):a[0].dm&&a[0].ate?', todo mês':'')+(a[0].ate&&(a[0].w||a[0].dm||a[0].mp||a[0].cd)?', até '+dCurto(a[0].ate):''))+(a[0].h&&a[0].av?', aviso '+falta(a[0].av)+' antes':''):a.length+' compromissos marcados');return}const b=$('#ait');b.textContent='Pensando…';
 try{const n=new Date(),r=await smp.json(`Hoje é ${ymd(n)} (${n.toLocaleDateString('pt-BR',{weekday:'long'})}). Extraia os compromissos do texto. Responda só um array JSON [{"t":"título","d":"AAAA-MM-DD","h":"HH:MM ou vazio","f":"HH:MM de término ou vazio"}].\nTexto: ${t}`);
  const a=Array.isArray(r)?r:[];for(const x of a){const hh=/^\d\d:\d\d$/.test(x.h)?x.h:'',ff=hh&&/^\d\d:\d\d$/.test(x.f)&&mm(x.f)>mm(hh)?x.f:'';await put({id:uid(),t:String(x.t||'').slice(0,120),d:/^\d{4}-\d\d-\d\d$/.test(x.d)?x.d:sel,h:hh,f:ff,ok:false})}
  $('#txt').value='';openSheet(false);toast(a.length+' compromisso(s) organizados')}catch{toast('Não consegui organizar agora')}b.textContent='Léo, organiza'}
$('#ai').onclick=()=>organiza();
