/* Idioma do Léo. O português fica em teste/ e o inglês em teste/en/ (montado por scripts/ingles.mjs).
   Quem abre pela primeira vez vai para o idioma do aparelho. A escolha feita no botão vale sempre (localStorage leo-idioma).
   Quem já usava em português continua em português, mesmo com o celular em outro idioma. */
(function(){
 var EN=document.documentElement.lang==='en',K='leo-idioma';
 function ler(k){try{return localStorage.getItem(k)||''}catch(e){return''}}
 function gravar(v){try{localStorage.setItem(K,v)}catch(e){}}
 var pag=/instalar(?:\.html)?$/.test(location.pathname)?'instalar.html':'',resto=location.search+location.hash;
 /* No app das lojas, dentro do Claude e no endereço antigo não existe a pasta en/. */
 var fora=!/^https?:$/.test(location.protocol)||/\.github\.io$/.test(location.hostname)||!!window.Capacitor||typeof claude!=='undefined'||window.top!==window.self;
 function ir(v){location.replace((v==='en'?'en/':'../')+(pag||(v==='en'?'':'./'))+resto)}
 var esc=ler(K),conta=/"email":"/.test(ler('leo-g'));
 /* quem já tem conta abre direto na agenda: a página de entrada nem aparece (main.js tira a marca depois de entrar) */
 if(/"email":"[^"]/.test(ler('leo-g'))&&typeof claude==='undefined'){
  var R=document.documentElement.classList,t='claro';try{t=JSON.parse(ler('leo-prefs')||'{}').tema||t}catch(e){}
  R.add('abrindo');if(t==='claro'||t==='escuro')R.add('t-'+t);
 }
 /* quem chega por outro app (Instagram etc.) ou já usa sem conta também abre direto na agenda (convidado.js) */
 else if(!window.Capacitor&&typeof claude==='undefined'&&(ler('leo-convidado')==='1'||/[?&]usar=/.test(location.search)||/Instagram|Barcelona|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat|Twitter|LinkedInApp|Pinterest|KAKAOTALK|GSA\//.test(navigator.userAgent)))document.documentElement.classList.add('abrindo');
 if(!fora){
  if(!EN){var robo=/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview/i.test(navigator.userAgent),usa=conta||ler('leo-eventos').length>2,l=(navigator.languages&&navigator.languages[0])||navigator.language||'pt';
   if(esc==='en'||(!esc&&!robo&&!usa&&!/^pt/i.test(l)))ir('en')}
  else if(esc==='pt')ir('pt');
  else if(!esc&&conta)gravar('en');
 }
 document.addEventListener('DOMContentLoaded',function(){
  var s=document.getElementById('s-idi'),i,L=document.querySelectorAll('[data-idi]');
  if(s){if(fora)s.closest('.it').hidden=true;s.value=EN?'en':'pt';s.addEventListener('change',function(){gravar(s.value);if(s.value!==(EN?'en':'pt'))ir(s.value)})}
  for(i=0;i<L.length;i++){if(fora)L[i].hidden=true;L[i].addEventListener('click',function(){gravar(this.getAttribute('data-idi'))})}
 });
})();
