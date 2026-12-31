const fired=new Set((()=>{try{const a=JSON.parse(localStorage.getItem('leo-avisos')||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'):[]}catch{return[]}})());
const guardaAvisos=()=>{try{localStorage.setItem('leo-avisos',JSON.stringify([...fired].slice(-200)))}catch{}};
/* No app (iPhone e Android) os lembretes viram notificações do sistema (plugin LocalNotifications), que chegam com o Léo fechado.
   Agenda os próximos 7 dias, no máximo 60 (o iPhone guarda só 64), e refaz só o que mudou quando a agenda, as preferências ou o dia mudam.
   Cada aviso agendado entra em `fired`: assim o aviso dentro do Léo (lembrar) não repete o que o sistema já mostra. No site nada disso roda. */
const LN=leoPlugin('LocalNotifications');let lnPerm='',lnT=0,lnQ=Promise.resolve(),lnAnt=null;
const lnAjustes=()=>leoPlataforma()==='ios'?'Ative em Ajustes > Léo > Notificações.':'Ative nas configurações do celular, em Notificações do Léo.';
function lnId(s){let x=5381;for(let i=0;i<s.length;i++)x=(x*33+s.charCodeAt(i))|0;return(x>>>0)%2147483000+1}
function lnLista(){if(P.lem===false||!$('#home').classList.contains('on'))return[];const n=Date.now(),t0=ymd(new Date()),L=[],vi=new Set(),
  at=(k,m)=>{const[y,mo,d]=k.split('-');return new Date(+y,mo-1,+d,0,m).getTime()},add=o=>{const key=o.k+'|'+o.t+'|'+o.s;if(o.at>n+5000&&o.at<=n+8*864e5&&!vi.has(key)){vi.add(key);L.push({...o,key,id:lnId(key)})}};
 /* aviso de até uma semana antes: olha também os compromissos da semana seguinte */
 for(let i=0;i<16;i++){const k=addD(t0,i);for(const e of dayItems(k))if(e.h&&e.id!=='sono'&&(i<8||e.av>=1440)){const s=mm(e.h),t=clean(e.t),a=avMin(e);add({k,t,s,at:at(k,s-a),b:a?'Começa em '+falta(a)+', às '+fm(s):'Começa agora'})}
  if(i>7)continue;
  const s=night(k).s-30;add({k:s>=1440?addD(k,1):k,t:'Hora de desacelerar',s:s%1440,at:at(k,s),b:'Você deita às '+fm(s+30)+'. Hora de largar o celular.',sono:1})
  /* convite para fechar o dia (fechar.js), se ligado e o dia ainda não foi fechado */
  if(P.fech!==false&&typeof fcReg==='function'&&!fcReg(k)){const f=(+P.fh||21)*60;add({k,t:'Vamos fechar o dia?',s:f,at:at(k,f),b:'Dois minutinhos para ver o que você fez e deixar amanhã pronto.',fech:1})}}
 return L.sort((a,b)=>a.at-b.at).slice(0,60)}
function lnPedir(ms){if(!LN)return;clearTimeout(lnT);lnT=setTimeout(()=>{lnQ=lnQ.then(lnAgendar,lnAgendar)},ms==null?1500:ms)}
async function lnAgendar(){if(!LN)return;if(lnPerm!=='granted'){lnAnt=null;return}const L=lnLista(),n=Date.now(),sig=o=>o.at+'|'+o.t+'|'+o.b,novo=new Map(L.map(o=>[o.id,sig(o)]));
 try{let tira;if(!lnAnt){const p=await LN.getPending().catch(()=>null);tira=(p&&p.notifications||[]).map(x=>+x.id).filter(x=>x>0)}
  else tira=[...lnAnt].filter(([id,v])=>novo.get(id)!==v&&+v.split('|')[0]>n).map(([id])=>id);
  if(tira.length)await LN.cancel({notifications:tira.map(id=>({id}))});const pede=L.filter(o=>!lnAnt||lnAnt.get(o.id)!==sig(o)||tira.includes(o.id));
  if(pede.length)await LN.schedule({notifications:pede.map(o=>({id:o.id,title:'Léo: '+o.t,body:o.b,schedule:{at:new Date(o.at),allowWhileIdle:true},isExactNotification:false,...(leoPlataforma()==='ios'?{sound:'default'}:{}),threadIdentifier:'leo-avisos',extra:{d:o.k,sono:o.sono||0,fech:o.fech||0}}))});
  lnAnt=novo;L.forEach(o=>fired.add(o.key));if(L.length)guardaAvisos()}catch{lnAnt=null}}
async function lnPermLer(){if(!LN)return;try{const r=await LN.checkPermissions();lnPerm=r&&r.display||'prompt'}catch{lnPerm='prompt'}permTxt();lnPedir(300)}
lnPermLer();
function lembrar(){if(P.lem===false||!$('#home').classList.contains('on'))return;const n=new Date(),k=ymd(n),nm=n.getHours()*60+n.getMinutes(),z=night(k);
 const L=[];for(let i=0;i<8;i++)for(const e of dayItems(addD(k,i)))if(e.h&&e.id!=='sono'){const a=avMin(e);if(!i||a>=1440*(i-1))L.push({k:addD(k,i),t:clean(e.t),s:mm(e.h)+1440*i,a,e})}L.push({t:'Hora de desacelerar',s:z.s-30,sleep:1});{const zy=night(addD(k,-1));if(zy.s-30>=1440)L.push({t:'Hora de desacelerar',s:zy.s-30-1440,sleep:1})}
 for(const o of L){const left=o.s-nm,key=(o.k||k)+'|'+o.t+'|'+o.s%1440;if(left>=0&&left<=(o.sleep?0:o.a)&&!fired.has(key)){fired.add(key);guardaAvisos();avisar(o,left);break}}}
const falta=m=>m<60||m%30?m+' min':m<1440?dur(m):m===1440?'1 dia':Math.round(m/1440)+' dias';
/* com uma folha aberta, o aviso espera ela fechar para não cobrir nada; o de um compromisso espera no máximo 1 minuto */
function avisar(o,left,t0=Date.now()){if(o.sleep&&cvTrava())return;
 if($('.sh.on')&&(o.sleep||Date.now()-t0<6e4))return void setTimeout(()=>avisar(o,left,t0),2000);
 left=Math.max(0,left-Math.floor((Date.now()-t0)/6e4));const sub=o.sleep?'Você deita às '+fm(o.s+30)+'. Hora de largar o celular.':left?'Começa em '+falta(left)+', às '+fm(o.s%1440):'Começa agora';
 /* com os avisos ligados (avisos-push.js) a notificação já vem por lá */
 try{if(!avLigado()&&window.Notification&&Notification.permission==='granted')new Notification('Léo: '+o.t,{body:sub})}catch{}
 $('#alt').textContent=o.t;$('#als').textContent=sub;const al=$('#al');al.onclick=null;al.classList.remove('nv-al');al.classList.add('on');chime();try{if(navigator.vibrate)navigator.vibrate([120,60,120])}catch{}
 clearTimeout(avisar.t);avisar.t=setTimeout(()=>al.classList.remove('on'),15000);$('#alv').textContent='Ver';$('#alv').onclick=()=>{al.classList.remove('on');if(o.sleep)go('sono');else{sel=ymd(new Date());setView('dia')}}}
function chime(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=chime.c||(chime.c=new C()),t=c.currentTime;[880,1320].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),t0=t+i*.18;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.16,t0+.02);g.gain.exponentialRampToValueAtTime(.001,t0+.5);o.connect(g);g.connect(c.destination);o.start(t0);o.stop(t0+.55)})}catch{}}
/* No site quem cuida é avisos-push.js; esta linha dos Ajustes é só do app. */
function permTxt(){if(typeof avTxt==='function')avTxt();const t=$('#s-permt');$('#s-perm').hidden=!LN;$('#s-push').closest('.it').hidden=!!LN;if(!t||!LN)return;
 t.textContent=lnPerm==='granted'?'Permitidas':lnPerm==='denied'?'Bloqueadas. '+lnAjustes():lnPerm?'Toque para permitir':'Verificando…'}
$('#s-perm').onclick=async()=>{if(!LN)return;if(lnPerm!=='granted'&&lnPerm!=='denied'){try{const r=await LN.requestPermissions();lnPerm=r&&r.display||lnPerm}catch{}}permTxt();lnPedir(0);
 toast(lnPerm==='granted'?'Notificações permitidas':lnPerm==='denied'?'Para receber os avisos com o Léo fechado, '+lnAjustes().charAt(0).toLowerCase()+lnAjustes().slice(1):'Os avisos vão aparecer dentro do Léo')};
$('#s-lem').onchange=e=>{P.lem=e.target.checked;savePrefs(true)};$('#s-ant').onchange=e=>{P.ant=+e.target.value;savePrefs(true)};$('#s-meta').onchange=e=>{P.meta=+e.target.value;savePrefs(true);render()};
$('#al').addEventListener('click',e=>{if(e.target.id!=='alv')$('#al').classList.remove('on')});
/* Aviso da atualização 3.6: aparece uma vez e abre a página Novidades */
function tryNovo(){if(P.novo==='3.7'||cvE()||(G&&G.email)||!$('#home').classList.contains('on'))return;if($('#sh3.on,#sh.on,#sh2.on,#dw.on')||stack.length||$('#al.on'))return void setTimeout(tryNovo,4000);
 P.novo='3.7';savePrefs(false);const T='Novidade: entre com o Google',B='Seu perfil e sua agenda em todos os aparelhos, guardados no seu Google Drive.',ver=()=>{$('#al').classList.remove('on');go('conta')};
 try{if(window.Notification&&Notification.permission==='granted'){const n=new Notification(T,{body:B,tag:'leo-3.7'});n.onclick=()=>{try{window.focus()}catch{}ver();n.close()}}}catch{}
 $('#alt').textContent=T;$('#als').textContent=B;const al=$('#al');al.classList.add('on','nv-al');chime();try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch{}
 $('#alv').textContent='Ver';$('#alv').onclick=ver;al.onclick=e=>{if(!e.target.closest('#alv'))ver()};clearTimeout(avisar.t);avisar.t=setTimeout(()=>{al.classList.remove('on','nv-al');al.onclick=null},20000)}
setInterval(lembrar,30000);setTimeout(lembrar,4000);
/* Avisos que chegam (#al) e mensagens rápidas (#toast): arraste para cima ou para o lado para tirar da tela. */
function swipeAway(el,close){let x0=0,y0=0,dx=0,dy=0,on=0,moved=0,id=null;
 el.addEventListener('pointerdown',e=>{if(!el.classList.contains('on'))return;on=1;moved=0;dx=dy=0;x0=e.clientX;y0=e.clientY;id=e.pointerId;el.style.transition='none'});
 el.addEventListener('pointermove',e=>{if(!on||e.pointerId!==id)return;dx=e.clientX-x0;dy=e.clientY-y0;if(!moved&&Math.hypot(dx,dy)>8){moved=1;try{el.setPointerCapture(id)}catch{}}if(!moved)return;
  const y=dy<0?dy:dy*.25;el.style.transform='translate(calc(-50% + '+dx+'px),'+y+'px)';el.style.opacity=String(Math.max(.25,1-Math.abs(dx)/260))});
 const end=()=>{if(!on)return;on=0;el.style.transition='';if(!moved){el.style.transform='';el.style.opacity='';return}
  if(dy<-35||Math.abs(dx)>90){if(Math.abs(dx)>90&&dy>-35){el.style.transform='translate(calc(-50% + '+(dx>0?1:-1)*innerWidth+'px),0)';el.style.opacity='0';setTimeout(()=>{el.style.transition='none';close();el.style.transform='';el.style.opacity='';requestAnimationFrame(()=>el.style.transition='')},300)}
   else{el.style.transform='';el.style.opacity='';close()}}else{el.style.transform='';el.style.opacity=''}
  setTimeout(()=>moved=0,50)};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
 el.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault()}},true)}
swipeAway($('#al'),()=>{const al=$('#al');al.classList.remove('on','nv-al');al.onclick=null});
swipeAway($('#toast'),()=>{clearTimeout(tt);$('#toast').classList.remove('on')});
