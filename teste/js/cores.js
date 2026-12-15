/* Cor de destaque escolhida já na tela de entrada.
   Antes do login ela fica só neste aparelho; ao entrar, vale a escolha feita aqui, mesmo que a conta tenha outra cor guardada. */
(function(){
 const K='leo-cor-lg';
 $$('#lg-cor button').forEach(b=>b.addEventListener('click',()=>{
  P.cor=b.dataset.v;try{sessionStorage.setItem(K,P.cor)}catch{}savePrefs(!!mdoc);
 }));
 if(typeof ggApply==='function'){const ap=ggApply;ggApply=function(){const r=ap.apply(this,arguments);let c='';try{c=sessionStorage.getItem(K)||'';sessionStorage.removeItem(K)}catch{}
  if(c&&c!==P.cor&&['laranja','azul','verde','rosa'].includes(c)){P.cor=c;savePrefs(true)}return r}}
})();
