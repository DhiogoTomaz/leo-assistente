/* Roda no <head>, antes de pintar. Quem já tem conta abre direto na agenda, no tema que escolheu: a página de entrada nem aparece.
   main.js tira a marca "abrindo" depois de entrar; se algum arquivo falhar, inicio.js tira e mostra o aviso. */
(function(){
  if(typeof claude!=='undefined')return;
  try{
    var R=document.documentElement.classList,t='';
    if(!/"email":"[^"]/.test(localStorage.getItem('leo-g')||'')){
      /* quem chega por outro app (Instagram etc.) ou já escreveu sem entrar também abre direto (convidado.js) */
      if(!window.Capacitor&&(localStorage.getItem('leo-convidado')==='1'||/[?&]usar=/.test(location.search)||/Instagram|Barcelona|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat|Twitter|LinkedInApp|Pinterest|KAKAOTALK|GSA\//.test(navigator.userAgent)))R.add('abrindo');
      return;
    }
    try{t=JSON.parse(localStorage.getItem('leo-prefs')||'{}').tema}catch(e){}
    if(!t&&!window.Capacitor)t='claro';
    R.add('abrindo');if(t==='claro'||t==='escuro')R.add('t-'+t);
  }catch(e){}
})();
