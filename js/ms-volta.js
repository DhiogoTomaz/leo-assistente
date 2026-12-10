/* Volta do login da Microsoft no site: entrega a resposta para o Léo (em localStorage) e fecha a janela. */
(function(){var pk=null;try{pk=JSON.parse(localStorage.getItem('leo-ms-pk')||'null')}catch(e){}
 try{localStorage.setItem('leo-ms-cb',JSON.stringify({q:location.search,t:Date.now()}))}catch(e){}
 history.replaceState(null,'',location.pathname);
 if(pk&&pk.jan){try{window.close()}catch(e){}setTimeout(function(){document.getElementById('m').textContent='Pronto! Pode fechar esta janela e voltar para o Léo.'},600)}
 else location.replace('./');})();
