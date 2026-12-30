/* Leva cada pessoa para o jeito certo de usar o Léo:
   1. Quem ainda entra pelo endereço antigo (github.io) vê que o Léo mudou para leoassistente.com.
      Os dados ficam na conta Google, então entrar lá com a mesma conta traz tudo.
   2. Quem usa pelo navegador do celular é convidado a instalar o app (tela inicial).
      No computador, o convite é para instalar no celular (página com QR) ou no próprio PC, se o navegador deixar.
   Mesmo cuidado dos outros avisos: só na tela inicial, nada aberto, some sozinho, e o X faz o aviso não voltar.
   No app das lojas, dentro do Claude e com o Léo já instalado, nada disso aparece. */
const AD_K='leo-aviso-app',AD_DIA=864e5,AD_NOVO='https://leoassistente.com';
const adVelho=location.hostname==='dhiogotomaz.github.io';
const adInstalado=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const adCel=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent||''));
let adPedido=null,adT=0,adF='';
addEventListener('beforeinstallprompt',e=>{e.preventDefault();adPedido=e});
addEventListener('appinstalled',()=>{adPedido=null;adGrava({...adLer(),feito:Date.now()});adEsconde()});
function adLer(){try{const x=JSON.parse(localStorage.getItem(AD_K)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return{}}}
function adGrava(x){try{localStorage.setItem(AD_K,JSON.stringify(x))}catch{}}
function adFora(){return typeof claude!=='undefined'||(typeof LEO_NATIVO!=='undefined'&&LEO_NATIVO)||(typeof FORA_APP!=='undefined'&&FORA_APP)}
function adCalmo(){return !$('.sh.on')&&!$('#dw.on')&&!$('#al.on')&&!$('#ag.on')&&!(typeof stack!=='undefined'&&stack.length)&&!document.hidden&&$('#pt-dica').hidden}
function adMostra(f,t,s,c,ic,acao){const d=$('#app-dica');adF=f;$('#ad-t').textContent=t;$('#ad-s').textContent=s;$('#ad-go').textContent=c;
 const i=d.querySelector('.ad-ic [data-i]');if(i&&I[ic]){i.dataset.i=ic;i.innerHTML=`<svg viewBox='0 0 24 24' aria-hidden='true'>${I[ic]}</svg>`}
 $('#ad-go').onclick=()=>{adEsconde();acao()};d.hidden=false;requestAnimationFrame(()=>d.classList.add('on'));
 const x=adLer(),v=x[f]||{};x[f]={n:(+v.n||0)+1,t:Date.now(),x:!!v.x};adGrava(x);clearTimeout(adT);adT=setTimeout(adEsconde,30000)}
function adEsconde(){const d=$('#app-dica');if(!d)return;d.classList.remove('on');clearTimeout(adT);setTimeout(()=>{if(!d.classList.contains('on'))d.hidden=true},400)}
function adPode(f,cd,max){const v=adLer()[f]||{};return !v.x&&(+v.n||0)<max&&Date.now()-(+v.t||0)>=cd*AD_DIA}
function adInstalar(){if(adPedido){const e=adPedido;adPedido=null;e.prompt();e.userChoice&&e.userChoice.then(r=>{if(r&&r.outcome==='accepted')toast('Pronto! O Léo está na sua tela inicial.')}).catch(()=>{});return}
 location.href='instalar.html?cor='+encodeURIComponent(typeof corEf==='function'?corEf():'laranja')}
function adChecar(){try{if(typeof cvChecar==='function'&&cvChecar())return;const d=$('#app-dica');if(!d||!d.hidden||adFora())return;
 const login=!$('#home').classList.contains('on');
 /* endereço antigo: vale até na tela de entrada, uma vez por dia */
 if(adVelho){if(adCalmo()&&adPode('velho',1,99))adMostra('velho','O Léo mudou de endereço','Agora é leoassistente.com. Entre lá com a mesma conta: sua agenda vai junto.','Ir agora','link',()=>{location.href=AD_NOVO+location.pathname.replace(/^\/leo-assistente/,'')+location.search});return}
 if(login||!adCalmo()||adInstalado()||adLer().feito)return;
 /* um convite por vez: o dos avisos já está na tela */
 if(!$('#av-conv').hidden)return;
 if(adCel){/* o convite dos avisos já pede para instalar */if($('#av-conv').dataset.st==='ios')return;if(adPode('inst',3,4))adMostra('inst','Instale o Léo no seu celular','Abre como um app, direto da tela inicial.','Instalar','cel',adInstalar);return}
 if(adPedido&&adPode('pc',7,2)){adMostra('pc','Instale o Léo no computador','Ele abre numa janela própria, sem se perder entre as abas.','Instalar','cel',adInstalar);return}
 if(adPode('levar',10,2))adMostra('levar','Leve o Léo no seu celular','Aponte a câmera para o código e instale em 1 minuto.','Ver como','cel',adInstalar)}catch{}}
(function(){const d=$('#app-dica');if(!d)return;
 $('#ad-x').addEventListener('click',()=>{const x=adLer(),v=x[adF]||{};if(adF){x[adF]={n:+v.n||1,t:+v.t||Date.now(),x:adF!=='velho'};adGrava(x)}adEsconde()});
 typeof swipeAway==='function'&&swipeAway(d,()=>adEsconde());
 addEventListener('load',()=>setTimeout(adChecar,adVelho?2500:15000));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(adChecar,5000)});
})();
