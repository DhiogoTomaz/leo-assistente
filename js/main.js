try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyPrefs)}catch{}
new MutationObserver(applyPrefs).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
applyPrefs();if(P.modo||typeof claude!=='undefined')enter(typeof claude==='undefined'||P.modo==='local');
(function(){
  var solo=typeof claude==='undefined',$=function(q){return document.querySelector(q)};
  document.documentElement.classList.toggle('solo',solo);
  if(solo){
    var g=$('#go'),l=$('#loc'),m=$('#mode');
    if(g)g.hidden=true;
    if(l){l.className='btn pri';l.textContent='Começar'}
    if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))
      navigator.serviceWorker.register('sw.js').catch(function(){});
  }
})();
