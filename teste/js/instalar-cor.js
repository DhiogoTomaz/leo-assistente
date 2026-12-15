/* Instalar o Léo: usa a mesma cor de destaque do app. Roda no <head> para a página já abrir na cor certa.
   A cor vem do endereço (?cor=, quando a pessoa lê o QR code no computador) ou das preferências deste aparelho.
   Vinda pelo QR, ela também fica guardada: o Léo instalado neste celular já abre nessa cor. */
(function(){
 var CORES=['laranja','azul','verde','rosa','ouro'],cor='',p={};
 try{p=JSON.parse(localStorage.getItem('leo-prefs')||'{}')||{}}catch(e){p={}}
 try{var q=new URLSearchParams(location.search).get('cor');if(CORES.indexOf(q)>=0){cor=q;if(p.cor!==q){p.cor=q;localStorage.setItem('leo-prefs',JSON.stringify(p))}}}catch(e){}
 if(!cor&&CORES.indexOf(p.cor)>=0)cor=p.cor;
 if(!cor)cor='laranja';
 document.documentElement.setAttribute('data-acc',cor);
 window.LEO_COR=cor;
 /* ícone do iPhone na cor escolhida (o Safari usa o ícone da página na hora de "Adicionar à Tela de Início") */
 if(cor!=='laranja'){var l=document.querySelector('link[rel=apple-touch-icon]');if(l)l.setAttribute('href','icons/apple-touch-icon-'+cor+'.png')}
})();
