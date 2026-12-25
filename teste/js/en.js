/* Página de entrada em inglês (teste/en/): só a cor escolhida, que o app reaproveita depois do login (js/cores.js). O resto é do js/entrada.js. */
(function(){
 const bs=[...document.querySelectorAll('#lg-cor button')],marca=c=>{document.documentElement.dataset.acc=c;bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===c))};
 let c='';try{c=sessionStorage.getItem('leo-cor-lg')||''}catch{}
 marca(bs.some(b=>b.dataset.v===c)?c:'laranja');
 bs.forEach(b=>b.addEventListener('click',()=>{marca(b.dataset.v);try{sessionStorage.setItem('leo-cor-lg',b.dataset.v)}catch{}}));
})();
