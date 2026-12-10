/* Ditado pelo reconhecimento de voz do navegador (fora do Claude). Mesma interface do ditado do Claude. */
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
