/* Página "Instalar o Léo": escolhe a aba do aparelho, mostra avisos (navegador errado, já instalado)
   e, onde o navegador deixa (Chrome/Edge no Android e no computador), oferece o botão "Instalar agora". */
(function(){
 const ua=navigator.userAgent||'',$=id=>document.getElementById(id);
 const ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
 const android=/Android/i.test(ua);
 const dentroDeApp=/Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|Snapchat|Twitter|LinkedInApp|GSA\//.test(ua);
 const naoSafari=ios&&/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
 const instalado=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 /* Se a pessoa adicionou esta página (e não o Léo) à tela inicial, o ícone abre aqui: manda direto para o app. */
 if(instalado){location.replace('./');return}

 /* abas */
 const abas=[$('t-ios'),$('t-and')],paineis=[$('p-ios'),$('p-and')];
 function mostra(i,foco){abas.forEach((b,j)=>{const on=i===j;b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;paineis[j].hidden=!on});if(foco)abas[i].focus()}
 abas.forEach((b,i)=>{b.addEventListener('click',()=>mostra(i));b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'||e.key==='Home'||e.key==='End'){e.preventDefault();mostra(e.key==='Home'?0:e.key==='End'?1:1-i,true)}})});
 mostra(android?1:0);

 /* cor de destaque (instalar-cor.js): QR code com a cor e ícone do iPhone na cor. No Android o ícone vem do manifesto (laranja). */
 const cor=window.LEO_COR||'laranja';
 const qi=$('qr-img');if(qi)qi.src='icons/qr-instalar-'+cor+'.svg?v=3.16.0-i5';
 if(cor!=='laranja'){const ic='icons/apple-touch-icon-'+cor+'.png';document.querySelectorAll('.ic-ios').forEach(i=>i.src=ic);if(!android)document.querySelectorAll('#ic-app,.tela .app img').forEach(i=>i.src=ic)}

 /* avisos */
 const av=$('aviso');
 function aviso(html){av.innerHTML=html;av.hidden=false}
 if(instalado)$('ja').hidden=false;
 else if(dentroDeApp)aviso(ios?'<b>Você está dentro de outro app.</b> Aqui não dá para instalar. Toque em ••• (ou no ícone de bússola) e escolha <b>Abrir no Safari</b>. Depois siga os passos abaixo.':'<b>Você está dentro de outro app.</b> Toque em ⋮ e escolha <b>Abrir no Chrome</b>. Depois siga os passos abaixo.');
 else if(naoSafari)aviso('<b>Dica:</b> no iPhone, a instalação funciona melhor pelo <b>Safari</b>. Copie o endereço e abra no Safari.');
 else if(!ios&&!android){aviso('<b>Você está no computador.</b> Abra esta página no celular pelo código abaixo ou pelo endereço <b>dhiogotomaz.github.io/leo-assistente/instalar.html</b>. No Chrome ou no Edge do computador, o botão Instalar também coloca o Léo como app.');$('qr').hidden=false}

 /* botão nativo (Chrome/Edge/Samsung Internet) */
 let pedido=null;const bt=$('instalar');
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pedido=e;if(!instalado)bt.hidden=false});
 bt.addEventListener('click',async()=>{if(!pedido)return;pedido.prompt();try{const r=await pedido.userChoice;if(r&&r.outcome==='accepted'){bt.hidden=true;$('ja').hidden=false;$('ja').innerHTML='<b>Instalado!</b> O Léo já está na sua tela inicial.'}}catch{}pedido=null});
 window.addEventListener('appinstalled',()=>{bt.hidden=true});
})();
