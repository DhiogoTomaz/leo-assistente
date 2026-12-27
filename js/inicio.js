/* Carrega antes de tudo. Se algum arquivo do Léo for bloqueado (bloqueador de anúncios, extensão, rede ruim)
   ou der erro ao iniciar, a tela de entrada avisa em vez de ficar pela metade. main.js marca window.leoPronto no fim.
   O aviso mostra qual arquivo falhou, para a pessoa poder mandar um print. */
(function(){
  /* site sem login abre sempre claro: marca antes de pintar, para não piscar escuro */
  try{if(!/"email":"/.test(localStorage.getItem("leo-g")||"")&&!window.Capacitor)document.documentElement.classList.add('t-claro')}catch(e){}
  var falhas=[];
  function nome(u){return String(u||'').split('/').pop().split('?')[0]}
  addEventListener('error',function(e){
    var t=e.target;
    if(t&&t.tagName==='SCRIPT'){if(/\/js\//.test(t.src||''))falhas.push(nome(t.src)+': não carregou');return}
    if(e.filename&&/\/js\//.test(e.filename))falhas.push(nome(e.filename)+':'+(e.lineno||0)+' '+String(e.message||'erro').slice(0,140));
  },true);
  addEventListener('load',function(){
    if(window.leoPronto&&!falhas.length)return;
    if(!window.leoPronto)document.documentElement.classList.remove('abrindo');
    var a=document.getElementById('lg-blk');if(!a)return;a.hidden=false;
    var d=document.getElementById('lg-blk-d');if(d){d.textContent='Detalhe: '+(falhas.length?falhas.slice(0,3).join(' · '):'a inicialização não terminou');d.hidden=false}
    var b=document.getElementById('lg-blk-r');if(b)b.addEventListener('click',function(){location.reload()});
  });
})();
