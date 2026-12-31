/* ===== Metas: você diz o que quer conquistar, o Léo acha o tempo na sua agenda ===== */
const PER={manha:[360,720,'De manhã'],tarde:[720,1080,'À tarde'],noite:[1080,1410,'À noite'],qualquer:[300,1410,'Qualquer hora']};
const GEM=['📚','🏃','💪','🎸','🌎','💻','🧘','✍️','🎨','💰','🎯'];
const GPH=['Passar no ENEM em novembro','Correr 5 km até março','Aprender violão','Ler 12 livros este ano','Ficar fluente em inglês','Tirar meu projeto do papel'];
let gd=null,gphi=0;
const gOf=id=>(meta.goals||[]).find(g=>g.id===id),gSess=id=>ev.filter(e=>e.g===id),gLen=e=>e.h?((e.f?mm(e.f):mm(e.h)+60)-mm(e.h)):0;
function gBusy(k){return dayItems(k).filter(e=>e.h).map(e=>{const s=mm(e.h);let f=e.f?mm(e.f):s+60;if(f<=s)f=1440;return[s,f]})}
function gSlot(k,len,per,from){const wake=night(addD(k,-1)).w,bed=night(k).s,B=gBusy(k);
 const tryW=(a,b)=>{let s=Math.ceil(Math.max(a,wake+30,from||0)/15)*15;const end=Math.min(b,bed-30);for(;s+len<=end;s+=15){const f=s+len;if(B.every(([x,y])=>f+10<=x||s>=y+10))return s}return null};
 const [a,b]=PER[per]||PER.qualquer;let s=tryW(a,b);if(s==null&&per!=='qualquer')s=tryW(300,1410);return s}
function gDay(k){const t0=ymd(new Date());return k===t0?'hoje':k===addD(t0,1)?'amanhã':new Date(k+'T12:00').toLocaleDateString('pt-BR',{weekday:'long'})}
const wdOf=k=>new Date(k+'T12:00').getDay();
function gWin(){const t0=ymd(new Date());return[...Array(7)].map((_,i)=>addD(t0,i))}
function gNowM(){const n=new Date();return n.getHours()*60+n.getMinutes()}
function gPick(g,ks,used,len){const t0=ymd(new Date());let best=null,bd=-1,bs=0;
 for(const k of ks){if(used.has(k)||(g.ate&&k>g.ate)||(g.de&&k<g.de)||(g.dias&&!g.dias.includes(wdOf(k))))continue;
  /* hora dita pela pessoa: vale como está, mesmo com outra coisa no mesmo horário */
  const s=g.hora?(k===t0&&mm(g.hora)<gNowM()?null:mm(g.hora)):gSlot(k,len,g.per,k===t0?gNowM()+30:0);if(s==null)continue;
  const i=ks.indexOf(k),u=[...used].map(x=>ks.indexOf(x)).filter(x=>x>=0),d=u.length?Math.min(...u.map(x=>Math.abs(x-i))):9;if(d>bd){bd=d;best=k;bs=s}}
 return best?{k:best,s:bs}:null}
async function gNew(g,k,s,title){const len=+g.min||45,e={id:uid(),t:g.em+' '+title,d:k,h:fm(s),f:fm(Math.min(s+len,1440)),ok:false,g:g.id};if(!cvTrava())ev.push(e);await put(e);return e}
function gNext(g){const st=g.steps||[];const x=st.length?st[(g.si||0)%st.length]:'';g.si=(g.si||0)+1;return g.t+(x?' · '+x:'')}
/* de hoje a 6 dias; com dia fixo, olha 1 dia a mais, para "toda segunda" dito na segunda à tarde já marcar a próxima */
async function gPlan(g){if(g.pz)return 0;const ks=gWin(),t0=ks[0];if(g.dias&&g.dias.includes(wdOf(t0))&&!gSess(g.id).some(e=>e.d===t0)&&!gPick(g,[t0],new Set(),+g.min||45))ks.push(addD(t0,7));if(g.ate&&g.ate<t0)return 0;
 const have=gSess(g.id).filter(e=>e.d>=t0&&e.d<=ks[ks.length-1]&&e.gs!=='skip'),used=new Set(have.map(e=>e.d));let need=Math.max(0,(+g.n||3)-have.length),n=0;
 const ps=[];while(need-->0){const p=gPick(g,ks,used,+g.min||45);if(!p)break;used.add(p.k);ps.push(p)}ps.sort((a,b)=>a.k.localeCompare(b.k));for(const p of ps){await gNew(g,p.k,p.s,gNext(g));n++}
 if(n)saveMeta();return n}
async function gMove(e){const g=gOf(e.g);if(!g)return toast('Essa meta não existe mais'),0;const t0=ymd(new Date()),fut=e.d>=t0,base=fut?e.d:t0,ks=[...Array(7)].map((_,i)=>addD(base,i+(fut?1:0))),len=gLen(e)||+g.min||45;
 const used=new Set(gSess(g.id).filter(x=>x.id!==e.id&&x.gs!=='skip'&&x.d>=t0).map(x=>x.d));let p=null;
 for(const U of[used,new Set()]){for(const k of ks){if(U.has(k)||(g.ate&&k>g.ate))continue;const s0=gSlot(k,len,g.per,k===t0?gNowM()+30:0);if(s0!=null){p={k,s:s0};break}}if(p)break}
 if(!p)return toast('Não achei um horário livre nos próximos dias'),0;
 await del(e.id);await gNew(g,p.k,p.s,clean(e.t));return p}
async function gDone(e,v=true){const em=v?'✅':(gOf(e.g)||{}).em||'🎯';await put({...e,gd:v?1:0,t:em+' '+clean(e.t)});if(v){try{navigator.vibrate&&navigator.vibrate([18,40,18])}catch{}chime()}}
function gAsk(e){const t=clean(e.t);if(e.gd)return scope('“'+t+'” já foi concluída','Desfazer conclusão',()=>gDone(e,false).then(()=>toast('Marcada como não feita')));
 scope(t,'Concluí ✓',()=>gDone(e).then(()=>toast(gCheer(e.g))),'Remarcar',async()=>{const p=await gMove(e);if(p)toast('Remarquei para '+gDay(p.k)+', '+fm(p.s))})}
function gCheer(id){const g=gOf(id),c=gSess(id).filter(e=>e.gd).length,L=['Mandou bem! 🦁','Mais uma! Constância é tudo.','Isso aí. Um passo mais perto.','Sessão feita. O Léo está orgulhoso.'];return(g&&c&&c%10===0)?c+' sessões de '+g.t+'! 🔥':L[c%L.length]}
function gStats(g){const S=gSess(g.id),D=S.filter(e=>e.gd),t0=ymd(new Date()),w0=wkStart(t0),wk=D.filter(e=>e.d>=w0&&e.d<=addD(w0,6)).length;let st=0;
 const c0=ymd(new Date(g.at||Date.now()));for(let i=wk>=(+g.n||3)?0:1;i<104;i++){const a=addD(w0,-7*i),b=addD(a,6);if(b<c0)break;if(D.filter(e=>e.d>=a&&e.d<=b).length>=(+g.n||3))st++;else break}
 return{done:D.length,min:D.reduce((s,e)=>s+gLen(e),0),wk,st,miss:S.filter(e=>!e.gd&&e.gs!=='skip'&&(e.d<t0||(e.d===t0&&e.f&&mm(e.f)<gNowM()))),next:S.filter(e=>!e.gd&&e.gs!=='skip'&&(e.d>t0||(e.d===t0&&!(e.f&&mm(e.f)<gNowM())))).sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h))}}
function gKeep(){if(!(meta.goals||[]).length)return;const t0=ymd(new Date());if(meta.gday===t0)return;if(col&&!(window.MR&&window.ER))return;meta.gday=t0;
 (async()=>{let n=0;for(const g of meta.goals)n+=await gPlan(g);saveMeta();if(n)toast('O Léo encaixou '+plural(n,'sessão','sessões')+' das suas metas nesta semana')})()}
function gWeekTxt(){const G=(meta.goals||[]).filter(g=>!g.pz);if(!G.length)return'';let d=0,t=0;G.forEach(g=>{d+=Math.min(gStats(g).wk,+g.n||3);t+=+g.n||3});return d+'/'+t}
function gDiasOk(d){const L=(Array.isArray(d)?d:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<7);return L.length?[...new Set(L)].sort():null}
/* "toda segunda, às 7h"; sem dia escolhido, vazio */
function gQuando(g){return g.dias?leoDiasTx(g.dias)+(g.hora?', às '+gHoraTx(g.hora):''):''}
function gHoraTx(x){const[a,b]=x.split(':');return+a+'h'+(b==='00'?'':b)}
async function gAI(txt,btn){const t0=ymd(new Date());btn.disabled=true;const lb=btn.textContent;btn.textContent='Montando seu plano…';
 try{const r=!smp?leoPlan(txt,new Date()):await smp.json(`Você é o Léo, secretário pessoal brasileiro. A pessoa quer conquistar: "${txt}". Hoje é ${t0}. Monte um plano realista e motivador para encaixar na agenda dela. Responda só um objeto JSON {"t":"nome curto da meta, até 26 letras","em":"um emoji","n":sessões por semana de 1 a 7,"min":minutos por sessão entre 15 e 120 em múltiplos de 15,"per":"manha, tarde, noite ou qualquer","ate":"AAAA-MM-DD se o texto der um prazo, senão vazio","por":"uma frase curta dizendo por que este ritmo funciona","steps":["título curto de cada sessão, em ordem de estudo ou treino, de 8 a 16 itens"]}`);
  if(!r||typeof r!=='object')throw 0;const n=Math.min(7,Math.max(1,Math.round(+r.n)||3)),mn=Math.min(240,Math.max(5,Math.round((+r.min||45)/5)*5));
  gd={...gd,t:String(r.t||txt).slice(0,40),em:[...String(r.em||'🎯')][0]||'🎯',n,min:mn,per:(x=>PER[x]?x:'noite')(String(r.per||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()),ate:/^\d{4}-\d\d-\d\d$/.test(r.ate||'')&&r.ate>t0?r.ate:'',por:String(r.por||'').slice(0,240),steps:(Array.isArray(r.steps)?r.steps:[]).map(x=>String(x).slice(0,48)).filter(Boolean).slice(0,24),dias:gDiasOk(r.dias),hora:/^([01]\d|2[0-3]):[0-5]\d$/.test(r.hora||'')?r.hora:'',de:/^\d{4}-\d\d-\d\d$/.test(r.de||'')&&r.de>t0?r.de:'',step:2}}
 catch{toast('Não consegui montar o plano agora. Ajuste você mesmo.');gd={...gd,t:txt.slice(0,40),step:2}}
 btn.disabled=false;btn.textContent=lb;metasView()}
function gChips(L,cur,f){const c=h('div','chips');L.forEach(([v,l])=>{const b=h('button',0,l);b.setAttribute('aria-pressed',String(v)===String(cur));b.onclick=()=>{f(v);metasView()};c.append(b)});return c}
function gForm(b){const f=h('div','gm-new gx'),t0=ymd(new Date());
 if(!gd||gd.step===1){const ta=h('textarea');ta.rows=2;ta.maxLength=160;ta.placeholder='Ex: '+GPH[gphi%GPH.length];ta.value=gd&&gd.q||'';ta.setAttribute('aria-label','O que você quer conquistar?');ta.oninput=()=>{gd={...(gd||{}),q:ta.value,step:1}};
  f.append(h('b','gm-q','O que você quer conquistar?'),ta);
  {const ai=h('button','btn pri','✨ Léo, monta o plano');ai.onclick=()=>{const v=ta.value.trim();if(!v){ta.focus();return toast('Conte para o Léo qual é a sua meta')}gd={...(gd||{}),q:v};gAI(v,ai)};f.append(ai)}
  const mn=h('button','btn ghost','Prefiro montar eu mesmo');mn.onclick=()=>{const v=ta.value.trim();if(!v){ta.focus();return toast('Escreva sua meta primeiro')}gd={em:'🎯',n:3,min:45,per:'noite',ate:'',steps:[],...(gd||{}),t:v.slice(0,40),step:2};metasView()};f.append(mn);
  if(gd&&gd.step===1){const x=h('button','btn ghost','Cancelar');x.onclick=()=>{gd=null;metasView()};f.append(x)}
  b.append(f);return}
 f.append(h('b','gm-q',gd.em+' '+gd.t));if(gd.por)f.append(h('p','gm-por',gd.por));
 const N7=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],MN=[[15,'15 min'],[30,'30 min'],[45,'45 min'],[60,'1 hora'],[90,'1h30'],[120,'2 horas']];if(!MN.some(x=>x[0]===+gd.min))MN.unshift([+gd.min,+gd.min<60?gd.min+' min':dur(+gd.min)]);
 f.append(h('small','gm-l2','Ícone'),gChips(GEM.map(x=>[x,x]),gd.em,v=>gd.em=v));
 const dc=h('div','chips'),lv=h('button',0,'O Léo escolhe');lv.setAttribute('aria-pressed',!gd.dias);lv.onclick=()=>{gd.dias=null;metasView()};dc.append(lv);
 N7.forEach((l,i)=>{const x=h('button',0,l),on=!!gd.dias&&gd.dias.includes(i);x.setAttribute('aria-pressed',on);x.onclick=()=>{gd.dias=gDiasOk(on?gd.dias.filter(y=>y!==i):[...(gd.dias||[]),i]);if(gd.dias)gd.n=gd.dias.length;metasView()};dc.append(x)});
 f.append(h('small','gm-l2','Em que dias?'),dc);
 if(!gd.dias)f.append(h('small','gm-l2','Quantas vezes por semana?'),gChips([1,2,3,4,5,6,7].map(x=>[x,x+'×']),gd.n,v=>gd.n=v));
 const hc=gChips(Object.entries(PER).map(([k,v])=>[k,v[2]]),gd.hora?'':gd.per,v=>{gd.per=v;gd.hora=''}),hl=h('label','dc tk-dl more2'+(gd.hora?' on':'')),hi=h('input');hi.type='time';hi.value=gd.hora||'';hi.setAttribute('aria-label','Hora certa');hi.onchange=()=>{gd.hora=hi.value||'';metasView()};
 hl.append(h('small',0,'Hora certa'),h('b',0,gd.hora?gHoraTx(gd.hora):'…'),hi);gd.hora?hc.prepend(hl):hc.append(hl);
 f.append(h('small','gm-l2','Quanto tempo cada vez?'),gChips(MN,gd.min,v=>gd.min=v),h('small','gm-l2','Melhor horário'),hc);
 const lb=h('label','dc tk-dl more2'+(gd.ate?' on':'')),di=h('input');di.type='date';di.min=addD(t0,1);di.value=gd.ate||'';di.onchange=()=>{gd.ate=di.value||'';metasView()};
 lb.append(h('small',0,'Escolher'),h('b',0,gd.ate?new Date(gd.ate+'T12:00').toLocaleDateString('pt-BR',{day:'numeric',month:'short',year:'numeric'}).replace(/\./g,''):'…'),di);
 const pc=h('div','chips');const sp=h('button',0,'Sem prazo');sp.setAttribute('aria-pressed',!gd.ate);sp.onclick=()=>{gd.ate='';metasView()};pc.append(sp,lb);f.append(h('small','gm-l2','Prazo'),pc);
 const wk=gd.n*gd.min,days=gd.ate?Math.round((new Date(gd.ate+'T12:00')-new Date(t0+'T12:00'))/864e5):0;
 f.append(h('div','gm-sum',dur(wk)+' por semana'+(days?'. Até o prazo são '+plural(days,'dia','dias')+', cerca de '+dur(wk*days/7)+' de dedicação.':'. Em um mês, cerca de '+dur(wk*30/7)+' de dedicação.')+(gd.hora?gd.dias?' O Léo marca sempre no dia e na hora que você escolheu.':' O Léo marca sempre na hora que você escolheu.':' O Léo procura os horários livres na sua agenda, longe do seu sono.')));
 if(gd.steps&&gd.steps.length){const ol=h('ol','gm-steps');gd.steps.slice(0,6).forEach(s=>ol.append(h('li',0,s)));if(gd.steps.length>6)ol.append(h('li',0,'e mais '+(gd.steps.length-6)+'…'));f.append(h('small','gm-l2','Roteiro das sessões'),ol)}
 const ok=h('button','btn pri','Encaixar na minha agenda');ok.onclick=async()=>{ok.disabled=true;const g={id:uid(),t:gd.t,em:gd.em,n:+gd.n,min:+gd.min,per:gd.per,ate:gd.ate||'',steps:gd.steps||[],si:0,at:Date.now(),...(gd.dias?{dias:gd.dias}:{}),...(gd.hora?{hora:gd.hora}:{}),...(gd.de?{de:gd.de}:{})};meta.goals=[...(meta.goals||[]),g];
  const n=await gPlan(g);meta.gday=t0;saveMeta();gd=null;toast(n?'Pronto! '+plural(n,'sessão encaixada','sessões encaixadas')+' nos próximos 7 dias':g.de&&g.de>addD(t0,6)?'Meta criada. As sessões começam em '+new Date(g.de+'T12:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long'}):'Meta criada, mas sua semana está cheia. Tente outro horário.');metasView();if(n)pmAbre(g,n)};
 const bk=h('button','btn ghost','Voltar');bk.onclick=()=>{gd={...gd,step:1};metasView()};f.append(ok,bk);b.append(f)}
function gCard(g,i){const s=gStats(g),t0=ymd(new Date()),n=+g.n||3,c=h('div','gm gx');c.style.animationDelay=i*.05+'s';
 const hd=h('div','gm-h'),r=h('div','gm-r');r.style.setProperty('--p',Math.min(100,s.wk/n*100));r.append(h('span',0,g.em));const tx=h('div');
 const dl=g.ate?Math.round((new Date(g.ate+'T12:00')-new Date(t0+'T12:00'))/864e5):null;
 tx.append(h('b',0,g.t),h('small',0,(g.pz?'Pausada · ':'')+s.wk+' de '+n+' nesta semana'+(g.dias?' · '+gQuando(g):'')+(dl!=null?(dl>=0?' · faltam '+plural(dl,'dia','dias'):' · prazo encerrado'):'')));hd.append(r,tx);c.append(hd);
 const st=h('div','gm-st');[s.st?'🔥 '+plural(s.st,'semana seguida','semanas seguidas'):'',plural(s.done,'sessão feita','sessões feitas'),s.min?dur(s.min)+' investidas':''].filter(Boolean).forEach(x=>st.append(h('span',0,x)));c.append(st);
 if(s.miss.length){const m=h('div','gm-miss');m.append(h('span',0,plural(s.miss.length,'sessão ficou','sessões ficaram')+' para trás. Sem culpa: o Léo remarca.'));const rb=h('button','gm-mb','Remarcar');
  rb.onclick=async()=>{rb.disabled=true;let k=0,x=0,room=Math.max(0,n-s.next.filter(e=>e.d<=addD(t0,6)).length);for(const e of s.miss){if(room>0&&await gMove(e)){k++;room--}else{await del(e.id);x++}}toast(k?plural(k,'sessão remarcada','sessões remarcadas')+(x?'. As outras já estão cobertas na semana.':''):'Sua semana já tem as sessões da meta. Tirei as atrasadas da agenda.');metasView()};m.append(rb);c.append(m)}
 const l=h('div','gm-l');s.next.slice(0,3).forEach(e=>{const r=h('div','gs'),dd=new Date(e.d+'T12:00');r.append(h('time',0,(e.d===t0?'Hoje':e.d===addD(t0,1)?'Amanhã':cap(dd.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')))+' '+e.h),h('span',0,clean(e.t).startsWith(g.t+' · ')?clean(e.t).slice(g.t.length+3):'Sessão de '+dur(gLen(e))));
  if(e.d===t0){const y=h('button','y','Concluí');y.onclick=()=>gDone(e).then(()=>{toast(gCheer(g.id));metasView()});r.append(y)}
  const mv=h('button',0,'Remarcar');mv.onclick=async()=>{const p=await gMove(e);if(p){toast('Remarquei para '+gDay(p.k)+', '+fm(p.s));metasView()}};r.append(mv);l.append(r)});
 if(!s.next.length&&!g.pz)l.append(h('p','src','Nenhuma sessão marcada nos próximos dias.'));c.append(l);
 const a=h('div','gm-a'),pl=h('button','btn pri','Encaixar'),pz=h('button','btn ghost',g.pz?'Retomar':'Pausar'),rm=h('button','btn ghost','Apagar');
 pl.onclick=async()=>{const n2=await gPlan(g);toast(n2?plural(n2,'sessão encaixada','sessões encaixadas'):g.pz?'A meta está pausada':'Sua semana já está completa para esta meta');metasView()};
 pz.onclick=async()=>{g.pz=!g.pz;if(g.pz)await delMany(gSess(g.id).filter(e=>!e.gd&&e.d>=t0).map(e=>e.id));saveMeta();if(!g.pz)await gPlan(g);toast(g.pz?'Meta pausada. As próximas sessões saíram da agenda.':'Meta retomada');metasView()};
 rm.onclick=()=>scope('Apagar a meta “'+g.t+'”?','Apagar meta',async()=>{await delMany(gSess(g.id).filter(e=>!e.gd).map(e=>e.id));meta.goals=(meta.goals||[]).filter(x=>x.id!==g.id);saveMeta();metasView()});
 if(!g.pz)a.append(pl);a.append(pz,rm);c.append(a);if(!g.pz&&pmTem()){const pm=h('button','btn ghost gm-pm','Compartilhar em um cartão');pm.onclick=()=>pmAbre(g);c.append(pm)}return c}
function metasView(){const b=$('#metas-b');if(!b)return;b.replaceChildren();const G=meta.goals||[];
 if(!G.length&&!gd){const hr=h('div','gm-hero');hr.append(h('b',0,'Você diz o que quer conquistar. O Léo acha o tempo.'),h('p',0,'Conte sua meta, como passar numa prova ou começar a correr. O Léo monta o plano, encaixa as sessões nos seus horários livres, avisa na hora e remarca quando a vida acontece.'));b.append(hr)}
 if(gd||!G.length)gForm(b);else{const nb=h('button','btn pri gm-add','＋ Nova meta');nb.onclick=()=>{gphi++;gd={step:1};metasView();const t=$('#metas-b textarea');if(t)t.focus()};b.append(nb)}
 if(G.length){const tot=G.reduce((s,g)=>s+gStats(g).min,0),wk=gWeekTxt();b.append(h('h4',0,'Suas metas'));if(tot||wk)b.append(tiles([[wk||'—','Sessões da semana'],[dur(tot),'Investidas'],[(x=>x?x+(x===1?' sem.':' sem.'):'—')(Math.max(0,...G.map(g=>gStats(g).st))),'Sequência de semanas']]));G.forEach((g,i)=>b.append(gCard(g,i)))}
 b.append(h('p','src','As sessões aparecem na agenda com o ícone da meta. Toque nelas para concluir ou remarcar.'))}
{const nv=$('#nv-go');if(nv)nv.onclick=()=>{stack=[];go('metas')}}
