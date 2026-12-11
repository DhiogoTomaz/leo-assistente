const GC='Google Calendar';
function openG(){const p=$('#gip');p.textContent='O Léo copia seus compromissos dos próximos 60 dias. Você também pode fazer isso depois em Configurações.';p.classList.remove('err');const b=$('#gi1');b.disabled=false;b.textContent='Importar do Google Agenda';b.hidden=typeof claude==='undefined';if(b.hidden)p.textContent='No computador, abra calendar.google.com → Configurações (engrenagem) → Importar e exportar → Exportar. Abra o .zip baixado e escolha aqui o arquivo .ics da sua agenda.';$('#dw').classList.remove('on');$('#sh3').classList.add('on')}
function closeG(){$('#sh3').classList.remove('on');if(!P.gimp){P.gimp=1;savePrefs(true)}}
function gErr(m){const p=$('#gip');p.textContent=m;p.classList.add('err');const b=$('#gi1');b.disabled=false;b.textContent='Tentar de novo'}
function hashS(s){let h=5381;for(const c of String(s))h=((h*33)^c.codePointAt(0))>>>0;return h.toString(36)}
function whenOf(v){v=String(v||'');if(/^\d{4}-\d\d-\d\d$/.test(v))return{d:v,h:''};const x=new Date(v);if(isNaN(x))return null;return{d:ymd(x),h:fm(x.getHours()*60+x.getMinutes())}}
function gEv(e){if(!e||typeof e!=='object')return null;const t=String(e.summary||e.title||e.name||e.subject||'').trim(),s=e.start||e.startTime||e.start_time||e.begin,en=e.end||e.endTime||e.end_time;
 const sv=s&&typeof s==='object'?(s.dateTime||s.date_time||s.date):s,nv=en&&typeof en==='object'?(en.dateTime||en.date_time||en.date):en,o=whenOf(sv);if(!t||!o)return null;const f=nv?whenOf(nv):null;
 return{gid:String(e.id||e.eventId||e.iCalUID||t+sv),t,d:o.d,h:o.h,f:o.h&&f&&f.d===o.d&&f.h>o.h?f.h:''}}
function arrOf(p){if(Array.isArray(p))return p;if(p&&typeof p==='object'){for(const k of['events','items','data','results','value'])if(Array.isArray(p[k]))return p[k];for(const v of Object.values(p))if(Array.isArray(v)&&v.length&&typeof v[0]==='object')return v}return null}
async function gSave(L){let n=0;const seen=new Set(),O=[],E=new Map(ev.map(e=>[e.id,e]));for(const x of L){if(!x||!x.t||!x.d)continue;const id='g'+hashS(x.gid||x.t+x.d+x.h);if(seen.has(id))continue;seen.add(id);const old=E.get(id);const o={...(old||{}),id,t:'📅 '+leoTexto(x.t,120),d:x.d,h:x.h||'',f:x.h?x.f||'':'',ok:old?!!old.ok:false,src:'g'};if(Array.isArray(x.w)&&x.w.length){o.w=x.w;o.x=x.x||[]}else{delete o.w;delete o.x}O.push(o);n++}if(O.length)await putMany(O);return n}
async function gImport(){const b=$('#gi1');b.disabled=true;b.textContent='Conectando ao Google…';
 try{const m=await tm(claude.use('mcp'),10000);if(!m)return gErr('A importação do Google só funciona com o Léo aberto no Claude. Aqui, use um arquivo .ics.');
  try{await m.callTool(GC,'list_calendars',{})}catch(e){if(!e||!['tool_error','bad_request'].includes(e.code))throw e}
  b.textContent='Lendo sua agenda…';const now=new Date(),end=new Date(now.getTime()+60*864e5);let sc=null;try{sc=(await m.describeTool(GC,'list_events')).inputSchema}catch{}
  const pr=(sc&&sc.properties)||{},req=(sc&&sc.required)||[],inp={};
  for(const k of Object.keys(pr)){const n=k.toLowerCase().replace(/[_-]/g,''),ty=pr[k]&&pr[k].type;
   if(/^(timemin|starttime|start|from|mintime|timestart|startdate|after)$/.test(n))inp[k]=now.toISOString();
   else if(/^(timemax|endtime|end|to|maxtime|timeend|enddate|before)$/.test(n))inp[k]=end.toISOString();
   else if(/^(calendarid|calendar)$/.test(n))inp[k]='primary';
   else if(/^(maxresults|pagesize|limit|max)$/.test(n))inp[k]=ty==='string'?'250':250;
   else if(/^(singleevents|expandrecurring|expand)$/.test(n))inp[k]=ty==='string'?'true':true}
  if(req.some(k=>!(k in inp)))return gErr('Não consegui pedir os eventos ao Google Agenda. Use um arquivo .ics por enquanto.');
  const r=await m.callTool(GC,'list_events',inp,{cache:false});let A=arrOf(r.payload),L=A?A.map(gEv).filter(Boolean):[];
  if(!A&&smp){b.textContent='Organizando…';const txt=(typeof r.payload==='string'?r.payload:JSON.stringify(r.payload||r.content)).slice(0,30000);const x=await smp.json(`Extraia os eventos deste resultado do Google Agenda. Responda só um array JSON [{"gid":"id do evento","t":"título","d":"AAAA-MM-DD","h":"HH:MM ou vazio","f":"HH:MM de término ou vazio"}] no fuso de quem usa.\nResultado: ${txt}`);L=(Array.isArray(x)?x:[]).filter(o=>o&&/^\d{4}-\d\d-\d\d$/.test(o.d)).map(o=>({gid:o.gid,t:String(o.t||''),d:o.d,h:/^\d\d:\d\d$/.test(o.h)?o.h:'',f:/^\d\d:\d\d$/.test(o.f)?o.f:''}))}
  b.textContent='Salvando…';const n=await gSave(L);P.gimp=1;savePrefs(true);$('#sh3').classList.remove('on');grid.last=null;anim=1;render();toast(n?plural(n,'compromisso importado','compromissos importados')+' do Google':'Nenhum compromisso nos próximos 60 dias')}
 catch(e){const c=e&&e.code;
  if(c==='server_not_connected'||c==='server_not_found'||c==='selection_required')gErr('Conecte o Google Agenda no Claude primeiro: Configurações, Conectores, Google Calendar. Depois toque em Tentar de novo.');
  else if(c==='needs_reauth')gErr('Sua conexão com o Google expirou. Reconecte o Google Calendar em Configurações, Conectores do Claude.');
  else if(c==='not_in_manifest'||c==='approval_required'||c==='consent_required')gErr('O Léo precisa da sua permissão para ler o Google Agenda. Toque em Tentar de novo e permita.');
  else if(c==='not_granted'||c==='capability_disabled'||c==='capability_removed'||c==='held_export')gErr((c==='held_export'&&e.message)||'A importação do Google não está disponível aqui. Use um arquivo .ics.');
  else if(c==='blocked_by_policy')gErr('O Google Agenda não está disponível para o Léo. Use um arquivo .ics.');
  else gErr('Não consegui ler sua agenda do Google agora. Tente de novo em instantes ou use um arquivo .ics.')}}
function icsD(v){const m=String(v).match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/);if(!m)return null;if(!m[4])return{d:m[1]+'-'+m[2]+'-'+m[3],h:''};const x=m[7]?new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5])):new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]);return{d:ymd(x),h:fm(x.getHours()*60+x.getMinutes())}}
/* .ics: eventos simples e repetidos (RRULE). Diário/semanal sem fim vira compromisso que se repete;
   o resto (com fim, a cada 2 semanas, mensal, anual) vira as ocorrências do próximo ano. EXDATE e RECURRENCE-ID também contam. */
const ICS_WD={SU:0,MO:1,TU:2,WE:3,TH:4,FR:5,SA:6};
function icsOcc(o,R,lim,ex){const out=[],fq=R.FREQ,iv=Math.max(1,+R.INTERVAL||1),cnt=+R.COUNT||0,un=R.UNTIL?(icsD(R.UNTIL)||{}).d:'',fim=addD(ymd(new Date()),365),d0=new Date(o.d+'T12:00');
 const by=(R.BYDAY||'').split(',').filter(Boolean),wd=by.filter(x=>/^[A-Z]{2}$/.test(x)).map(x=>ICS_WD[x]).filter(x=>x!=null);if(by.length&&wd.length!==by.length)return null;
 let n=0;const tem=k=>{if(un&&k>un||k>fim)return false;if(cnt&&n>=cnt)return false;n++;if(k>=lim&&!ex.has(k))out.push(k);return out.length<200};
 for(let i=0;i<5000;i++){if(fq==='DAILY'){if(!tem(addD(o.d,i*iv)))break}
  else if(fq==='WEEKLY'){const a=addD(o.d,i*7*iv-d0.getDay()),W=wd.length?wd:[d0.getDay()];let ok=true;for(const w of W.slice().sort()){const k=addD(a,w);if(k<o.d)continue;if(!tem(k)){ok=false;break}}if(!ok)break}
  else if(fq==='MONTHLY'||fq==='YEARLY'){if(wd.length)return null;const x=fq==='MONTHLY'?new Date(d0.getFullYear(),d0.getMonth()+i*iv,d0.getDate(),12):new Date(d0.getFullYear()+i*iv,d0.getMonth(),d0.getDate(),12);if(x.getDate()!==d0.getDate())continue;if(!tem(ymd(x)))break}
  else return null}
 return out}
function parseICS(s){const ls=s.replace(/\r?\n[ \t]/g,'').split(/\r?\n/),out=[],lim=addD(ymd(new Date()),-1),V=[],RID=Object.create(null);let c=null;
 for(const ln of ls){if(ln==='BEGIN:VEVENT')c={ex:[]};else if(ln==='END:VEVENT'){if(c&&c.s)V.push(c);c=null}
  else if(c){const i=ln.indexOf(':');if(i<0)continue;const k=ln.slice(0,i).split(';')[0],v=ln.slice(i+1);if(k==='SUMMARY')c.t=v.replace(/\\([,;\\])/g,'$1').replace(/\\n/gi,' ').trim();else if(k==='DTSTART')c.s=v;else if(k==='DTEND')c.e=v;else if(k==='UID')c.uid=v;else if(k==='RRULE')c.rr=v;else if(k==='EXDATE')c.ex.push(...v.split(','));else if(k==='RECURRENCE-ID')c.rid=v;else if(k==='STATUS')c.st=v.trim().toUpperCase()}}
 V.forEach(c=>{if(c.rid&&c.uid){const r=icsD(c.rid);if(r)(RID[c.uid]=RID[c.uid]||new Set).add(r.d)}});
 for(const c of V){const o=icsD(c.s),f=c.e?icsD(c.e):null;if(!o)continue;const fh=o.h&&f&&f.d===o.d&&f.h>o.h?f.h:'',t=c.t||'Sem título',id=c.uid||t+c.s;
  if(c.st==='CANCELLED')continue;
  if(!c.rr||c.rid){if(o.d>=lim)out.push({gid:c.rid?id+'@'+o.d:id,t,d:o.d,h:o.h,f:fh});continue}
  const R={};c.rr.split(';').forEach(x=>{const[a,b]=x.split('=');if(a&&b)R[a.toUpperCase()]=b.toUpperCase()});
  const ex=new Set([...c.ex.map(x=>(icsD(x)||{}).d).filter(Boolean),...(RID[c.uid]||[])]),wd=(R.BYDAY||'').split(',').filter(Boolean);
  if((R.FREQ==='DAILY'||R.FREQ==='WEEKLY')&&!R.UNTIL&&!R.COUNT&&(+R.INTERVAL||1)===1&&wd.every(x=>ICS_WD[x]!=null)){
   out.push({gid:id,t,d:o.d,h:o.h,f:fh,w:R.FREQ==='DAILY'?[0,1,2,3,4,5,6]:wd.length?[...new Set(wd.map(x=>ICS_WD[x]))].sort():[new Date(o.d+'T12:00').getDay()],x:[...ex].sort()});continue}
  const K=icsOcc(o,R,lim,ex);if(K==null){if(o.d>=lim)out.push({gid:id,t,d:o.d,h:o.h,f:fh});continue}
  K.forEach(k=>out.push({gid:id+'@'+k,t,d:k,h:o.h,f:fh}))}
 return out.slice(0,500)}
$('#gi1').onclick=gImport;$('#gi2').onclick=()=>$('#icsf').click();$('#gi3').onclick=closeG;$('#s-gimp').onclick=openG;
$('#sh3').onclick=e=>{if(e.target.id==='sh3')closeG()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#sh3').classList.contains('on'))closeG()});
$('#icsf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>5e6)return gErr('Esse arquivo é grande demais. Escolha um .ics de até 5 MB.');try{const n=await gSave(parseICS(await f.text()));P.gimp=1;savePrefs();$('#sh3').classList.remove('on');grid.last=null;anim=1;render();toast(n?plural(n,'compromisso importado','compromissos importados'):'Nenhum compromisso futuro nesse arquivo')}catch{gErr('Não consegui ler esse arquivo. Escolha um arquivo .ics.')}};
