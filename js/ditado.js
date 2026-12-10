/* Ditado: no app (iPhone/Android) usa o reconhecimento de fala do sistema; no site, o do navegador. Mesma interface do ditado do Claude. */
function leoWebDict(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;
 const d={f:null,s:null,rec:null,onFinal(fn){d.f=fn},onState(fn){d.s=fn},
  start(){return new Promise((ok,no)=>{if(d.rec){try{d.rec.stop()}catch{}return ok()}let r;try{r=new SR()}catch(e){return no(e)}
   r.lang='pt-BR';r.interimResults=false;r.continuous=false;r.maxAlternatives=1;d.rec=r;
   r.onstart=()=>d.s&&d.s({state:'listening'});
   r.onresult=e=>{let t='';for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)t+=e.results[i][0].transcript;t=t.trim();if(t&&d.f){d.f({text:t});$('#txt').dispatchEvent(new Event('input'))}};
   r.onend=()=>{d.rec=null;d.s&&d.s({state:'idle'})};
   r.onerror=e=>{d.rec=null;d.s&&d.s({state:'idle'});const m={'not-allowed':'Permita o microfone para ditar. No iPhone, você também pode usar o microfone do teclado.','service-not-allowed':'O ditado não está disponível aqui. Use o microfone do teclado.','no-speech':'Não ouvi nada. Tente de novo.','network':'O ditado precisa de internet.','audio-capture':'Não encontrei um microfone.'}[e.error];if(m)toast(m)};
   try{r.start();ok()}catch(err){d.rec=null;no(err)}})}};
 return d}
/* No app, o WebView não tem reconhecimento de voz: usa o plugin nativo (Speech no iPhone, SpeechRecognizer no Android).
   O texto chega aos poucos; o ditado termina quando a pessoa para de falar ou toca de novo no microfone. */
function leoNatDict(){const SR=leoPlugin('SpeechRecognition');if(!SR)return null;
 let st=0,txt='',t=0,ouvindo=null;const d={f:null,s:null,onFinal(fn){d.f=fn},onState(fn){d.s=fn}};
 const estado=s=>d.s&&d.s({state:s}),espera=ms=>{clearTimeout(t);t=setTimeout(()=>fim(false),ms)};
 function fim(parou){if(st!==1)return;st=2;clearTimeout(t);if(!parou)SR.stop().catch(()=>{});
  setTimeout(()=>{st=0;estado('idle');const x=txt.trim();txt='';if(x&&d.f){d.f({text:x});$('#txt').dispatchEvent(new Event('input'))}},600)}
 async function ouvir(){if(ouvindo)return ouvindo;return ouvindo=Promise.all([
  SR.addListener('partialResults',e=>{const m=e&&Array.isArray(e.matches)?e.matches[0]:'';if(st&&typeof m==='string'&&m){txt=m;if(st===1)espera(2000)}}),
  SR.addListener('listeningState',e=>{if(e&&e.status==='stopped')fim(true)})])}
 d.start=async()=>{if(st===1)return fim(false);if(st)return;st=3;
  try{let p=await SR.checkPermissions().catch(()=>null);if(!p||p.speechRecognition!=='granted')p=await SR.requestPermissions().catch(()=>null);
   if(!p||p.speechRecognition!=='granted'){st=0;return toast(leoPlataforma()==='ios'?'Para ditar, permita o Microfone e o Reconhecimento de Fala do Léo nos Ajustes do iPhone.':'Para ditar, permita o microfone do Léo nas configurações do celular.')}
   const a=await SR.available().catch(()=>null);if(!a||!a.available){st=0;return toast('O ditado não está disponível agora. Confira a internet ou use o microfone do teclado.')}
   await ouvir();txt='';st=1;estado('listening');espera(8000);
   await SR.start({language:'pt-BR',maxResults:1,partialResults:true,popup:false})}
  catch(e){clearTimeout(t);txt='';st=0;estado('idle');try{SR.stop()}catch{}toast(/denied|permission/i.test(String(e&&e.message||e))?'Permita o microfone para ditar.':'Não consegui ouvir agora. Tente de novo.')}};
 return d}
