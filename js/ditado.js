/* Ditado: no app (iPhone/Android) usa o reconhecimento de fala do sistema; no site, o do navegador. Mesma interface do ditado do Claude. */
/* Navegadores que têm o botão de voz mas não ouvem nada (Opera, Opera GX, Brave): o Léo avisa e ensina o ditado do sistema */
function leoSemDitado(){const u=navigator.userAgent||'',b=((navigator.userAgentData||{}).brands||[]).map(x=>x.brand).join(' ');return /OPR\/|Opera|OPX\//.test(u)||/Opera/.test(b)||!!navigator.brave}
function leoDitadoAlt(){const x=$('#txt');try{x.focus()}catch{}const u=navigator.userAgent||'',nav=/OPX\//.test(u)?'Opera GX':/OPR\/|Opera/.test(u)?'Opera':navigator.brave?'Brave':'Este navegador';
 const dica=/Windows/.test(u)?'aperte Windows + H para ditar pelo Windows (o texto cai aqui no campo)':/Mac/.test(u)&&!/iPhone|iPad/.test(u)?'aperte a tecla de microfone do Mac (ou Fn duas vezes) para ditar pelo sistema':'use o microfone do teclado do celular';
 toast(nav+' não tem ditado por voz. Para falar mesmo assim, '+dica+'. No Chrome e no Edge, o botão do Léo funciona.',9000)}
function leoWebDict(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;
 /* o texto aparece no campo enquanto a pessoa fala; para sozinho depois de 2,5 s de silêncio (ou tocando de novo no microfone) */
 const ERR={'not-allowed':'Permita o microfone para ditar: clique no cadeado ao lado do endereço e libere o Microfone.','service-not-allowed':'O ditado não está disponível neste navegador. Use o Chrome ou o Edge, ou o microfone do teclado.','no-speech':'Não ouvi nada. Toque no microfone e fale perto dele.','network':'O ditado deste navegador não respondeu. Ele funciona no Chrome e no Edge; no celular, use o microfone do teclado.','audio-capture':'Não encontrei um microfone neste aparelho.','language-not-supported':'Este navegador não entende português no ditado. Use o Chrome ou o Edge.'};
 const d={f:null,s:null,rec:null,onFinal(fn){d.f=fn},onState(fn){d.s=fn},
  start(){return new Promise((ok,no)=>{if(d.rec){try{d.rec.stop()}catch{}return ok()}if(leoSemDitado()){leoDitadoAlt();return ok()}let r;try{r=new SR()}catch(e){toast(ERR['service-not-allowed']);return no(e)}
   const x=$('#txt'),base=x.value.trim();let fin='',ouviu=false,erro=false,t=0;const para=ms=>{clearTimeout(t);t=setTimeout(()=>{try{r.stop()}catch{}},ms)};
   r.lang='pt-BR';r.interimResults=true;r.continuous=true;r.maxAlternatives=1;d.rec=r;
   let ligou=false;r.onstart=()=>{ligou=true;d.s&&d.s({state:'listening'});toast('Ouvindo… pode falar');para(9000)};
   r.onresult=e=>{let tmp='';for(let i=e.resultIndex;i<e.results.length;i++){const q=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=' '+q;else tmp+=' '+q}
    const tudo=(fin+' '+tmp).replace(/\s+/g,' ').trim();if(tudo){ouviu=true;x.value=(base+' '+tudo).trim();x.dispatchEvent(new Event('input'))}para(2500)};
   r.onend=()=>{clearTimeout(t);d.rec=null;d.s&&d.s({state:'idle'});if(!ouviu&&!erro)toast(ERR['no-speech']);else if(ouviu)$('#toast').classList.remove('on')};
   r.onerror=e=>{if(e.error==='aborted')return;erro=true;clearTimeout(t);d.rec=null;d.s&&d.s({state:'idle'});toast(ERR[e.error]||'Não consegui ouvir agora ('+e.error+'). Tente de novo.')};
   try{r.start();ok();setTimeout(()=>{if(!ligou&&!erro&&d.rec===r){erro=true;try{r.abort()}catch{}d.rec=null;d.s&&d.s({state:'idle'});leoDitadoAlt()}},3000)}catch(err){d.rec=null;toast('Não consegui ligar o microfone. Tente de novo.');no(err)}})}};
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
