const fired=new Set((()=>{try{const a=JSON.parse(localStorage.getItem('leo-avisos')||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'):[]}catch{return[]}})());
function lembrar(){if(P.lem===false||!$('#home').classList.contains('on'))return;const n=new Date(),k=ymd(n),nm=n.getHours()*60+n.getMinutes(),z=night(k);
 const L=[];for(let i=0;i<8;i++)for(const e of dayItems(addD(k,i)))if(e.h&&e.id!=='sono'){const a=avMin(e);if(!i||a>=1440*(i-1))L.push({k:addD(k,i),t:clean(e.t),s:mm(e.h)+1440*i,a,e})}L.push({t:'Hora de desacelerar',s:z.s-30,sleep:1});{const zy=night(addD(k,-1));if(zy.s-30>=1440)L.push({t:'Hora de desacelerar',s:zy.s-30-1440,sleep:1})}
 for(const o of L){const left=o.s-nm,key=(o.k||k)+'|'+o.t+'|'+o.s%1440;if(left>=0&&left<=(o.sleep?0:o.a)&&!fired.has(key)){fired.add(key);try{localStorage.setItem('leo-avisos',JSON.stringify([...fired].slice(-200)))}catch{}avisar(o,left);break}}}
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
function permTxt(){if(typeof avTxt==='function')avTxt()}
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
