/* Roda no <head>, antes de pintar. Quem já tem conta abre direto na agenda, no tema que escolheu: a página de entrada nem aparece.
   main.js tira a marca "abrindo" depois de entrar; se algum arquivo falhar, inicio.js tira e mostra o aviso. */
(function(){
  if(typeof claude!=='undefined')return;
  try{
    if(!/"email":"[^"]/.test(localStorage.getItem('leo-g')||''))return;
    var R=document.documentElement.classList,t='';
    try{t=JSON.parse(localStorage.getItem('leo-prefs')||'{}').tema}catch(e){}
    if(!t&&!window.Capacitor)t='claro';
    R.add('abrindo');if(t==='claro'||t==='escuro')R.add('t-'+t);
  }catch(e){}
})();
