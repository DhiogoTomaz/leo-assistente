(function(){
  var solo=typeof claude==='undefined',$=function(q){return document.querySelector(q)};
  document.documentElement.classList.toggle('solo',solo);
  var so=document.querySelectorAll('.solo-only'),ic=document.querySelectorAll('.in-claude'),i;
  for(i=0;i<so.length;i++)so[i].hidden=!solo;for(i=0;i<ic.length;i++)ic[i].hidden=solo;
  var g=$('#go');if(g)g.hidden=solo;
  /* No app de iPhone/Android o Léo já está instalado: sem links para a página de instalação */
  if(typeof LEO_NATIVO!=='undefined'&&LEO_NATIVO){var ln=document.querySelectorAll('[data-inst],a[href="instalar.html"],.en-part');for(i=0;i<ln.length;i++)ln[i].remove()}
  if(solo){
    if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))
      navigator.serviceWorker.register('sw.js').catch(function(){});
  }
})();
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyPrefs)}catch{}
new MutationObserver(applyPrefs).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
applyPrefs();
/* Fora do Claude o Léo exige uma conta (Google ou Microsoft). Quem usava sem conta não perde nada: os dados continuam
   neste aparelho e, no primeiro login, a sincronização junta tudo com a agenda da conta (ggSync sem base). */
if(typeof claude!=='undefined')enter(P.modo==='local');
else if(G.email){enter(true);if(window.leoLevar)setTimeout(cvChega,600);else if(cvConta())setTimeout(cvMostra,900)}
else if(cvDireto()){cvEntra();cvChega()}
else{let tem=false;try{const L=JSON.parse(localStorage.getItem(LS)||'[]'),M=JSON.parse(localStorage.getItem('leo-meta')||'{}')||{};
 tem=(Array.isArray(L)&&L.length>0)||Object.values(M).some(v=>v&&(Array.isArray(v)?v.length:typeof v==='object'?Object.keys(v).length:true))}catch{}$('#lg-mig').hidden=!tem}


{const tira=()=>document.documentElement.classList.remove('abrindo');if($('#home').classList.contains('on'))setTimeout(tira,300);else tira()}
window.leoPronto=1;
