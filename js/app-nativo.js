/* Léo como app (iPhone e Android): atalhos da tela de início, links leo://, toque nas notificações, volta ao app e botão Voltar do Android.
   Os atalhos (tocar e segurar o ícone do Léo) chegam como leo://novo, leo://falar e leo://hoje pelo evento appUrlOpen do plugin App:
   no iPhone quem cria o link é o ios/App/App/SceneDelegate.swift; no Android, o android/app/src/main/res/xml/shortcuts.xml.
   No site, ou se faltar um plugin, nada daqui roda. */
let leoRotaU='',leoRotaT=0;
function leoRota(r,n){if(!$('#home').classList.contains('on')){if((n||0)<40)setTimeout(()=>leoRota(r,(n||0)+1),500);return}
 const m=/^dia:(\d{4}-\d\d-\d\d)$/.exec(r);closeAll();$('#al').classList.remove('on','nv-al');dir=0;
 if(r==='sono')return go('sono');if(r==='fechar')return fcAbrir();sel=m?m[1]:ymd(new Date());setView('dia');
 if(r==='novo'||r==='falar'){openSheet(true);if(r==='falar')setTimeout(()=>{if(dict)dict.start().catch(()=>{});else toast('O ditado não está disponível aqui. Use o microfone do teclado.')},450)}}
function leoLink(u){const m=/^leo:\/\/(novo|falar|hoje|sono|dia)\/?(\d{4}-\d\d-\d\d)?\/?$/i.exec(String(u||''));if(!m)return false;
 if(u===leoRotaU&&Date.now()-leoRotaT<4000)return true;leoRotaU=u;leoRotaT=Date.now();const r=m[1].toLowerCase();leoRota(r==='dia'?(m[2]?'dia:'+m[2]:'hoje'):r);return true}
(function(){const A=leoPlugin('App'),N=typeof LN!=='undefined'?LN:null,ok=p=>{try{p&&p.catch&&p.catch(()=>{})}catch{}};
 if(N)ok(N.addListener('localNotificationActionPerformed',a=>{const x=a&&a.notification&&a.notification.extra||{};leoRota(x.fech&&typeof fcAbrir==='function'?'fechar':x.sono?'sono':/^\d{4}-\d\d-\d\d$/.test(x.d||'')?'dia:'+x.d:'hoje')}));
 if(!A)return;
 ok(A.addListener('appUrlOpen',e=>leoLink(e&&e.url)));
 ok(A.getLaunchUrl().then(r=>leoLink(r&&r.url)));
 /* Ao voltar para o Léo: confere a permissão (pode ter mudado nos Ajustes) e refaz os avisos do zero (o sistema pode tê-los apagado). */
 ok(A.addListener('appStateChange',e=>{if(!e||!e.isActive)return;lnAnt=null;lnPermLer();lembrar()}));
 /* Android: Voltar fecha o que está aberto, depois volta para hoje e, por fim, deixa o Léo em segundo plano (como os apps do sistema). */
 if(leoPlataforma()==='android')ok(A.addListener('backButton',()=>{if($('#sh4.on'))return $('#sh4').classList.remove('on');
  if($('.sh.on,#dw.on')||stack.length)return document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
  if($('#home').classList.contains('on')&&(view!=='dia'||sel!==ymd(new Date())))return go('hoje');ok(A.minimizeApp())}))})();
