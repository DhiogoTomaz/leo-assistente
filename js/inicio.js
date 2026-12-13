/* Carrega antes de tudo. Se algum arquivo do Léo for bloqueado (bloqueador de anúncios, extensão, rede ruim)
   ou der erro ao iniciar, a tela de entrada avisa em vez de ficar pela metade. main.js marca window.leoPronto no fim. */
(function(){
  var falhou=false;
  addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='SCRIPT'&&/\/js\//.test(t.src||''))falhou=true},true);
  addEventListener('load',function(){
    if(window.leoPronto&&!falhou)return;
    var a=document.getElementById('lg-blk');if(!a)return;a.hidden=false;
    var b=document.getElementById('lg-blk-r');if(b)b.addEventListener('click',function(){location.reload()});
  });
})();
