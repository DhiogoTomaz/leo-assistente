/* Convite na tela inicial para receber o aviso antes de cada compromisso (avisos-push.js faz a parte de ligar).
   Só aparece no Dia, com algum compromisso de hora marcada pela frente e os avisos ainda desligados neste aparelho.
   Tocou no X: volta uma vez, depois de 7 dias. No segundo X não volta mais; dá para ligar em Ajustes. */
const AC_K='leo-av-convite';let acFez=false,acT=0;
function acLer(){try{const x=JSON.parse(localStorage.getItem(AC_K)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return{}}}
function acEstado(){if(!G.email||view!=='dia'||P.lem===false||!$('#home').classList.contains('on')||typeof claude!=='undefined'||LEO_NATIVO||FORA_APP)return'';
 if(avLigado())return acFez?avOcup?'lig':'ok':'';
 if(avOcup)return acFez?'lig':'';
 const x=acLer(),n=+x.n||0;if(n>1||(n&&Date.now()-(+x.t||0)<7*864e5))return'';
 return AV_PODE?Notification.permission==='denied'?'':'pede':AV_IOS&&!adInstalado()?'ios':''}
function avConv(){const c=$('#av-conv');if(!c)return;const s=acEstado(),o=s?avLista().find(x=>x.c):null;
 if(!s||(!o&&(s==='pede'||s==='ios'))){c.hidden=true;c.dataset.st='';return}
 const go=$('#avc-go');c.dataset.st=s;c.hidden=false;go.disabled=s==='lig';
 $('#avc-t').textContent=s==='ok'?'Avisos ligados':s==='ios'?'Avisos no iPhone':'Quer um aviso antes?';
 if(s==='ios')$('#avc-s').textContent='Coloque o Léo na tela de início';
 else if(!o)$('#avc-s').textContent='O Léo avisa antes de cada compromisso';
 else if(s==='ok'){const d=new Date(o.at),k=ymd(d),t0=ymd(new Date());$('#avc-s').textContent=(k===t0?'Hoje':k===addD(t0,1)?'Amanhã':cap(DN[d.getDay()]))+', '+fm(d.getHours()*60+d.getMinutes())+' · '+o.t}
 else{const m=Math.round((o.c-o.at)/6e4);$('#avc-s').textContent=(m?falta(m)+' antes':'Na hora')+' · '+o.t}
 go.textContent=s==='ok'?'Testar':s==='ios'?'Ver como':s==='lig'?'Ligando…':'Ligar'}
function acFecha(){acFez=false;clearTimeout(acT);avConv()}
$('#avc-go').onclick=async()=>{const s=$('#av-conv').dataset.st;
 if(s==='ios'){location.href='instalar.html?cor='+encodeURIComponent(corEf());return}
 if(s==='ok'){avTestar();acFecha();return}
 if(s!=='pede')return;acFez=true;await avLigar();if(!avLigado())return acFecha();
 clearTimeout(acT);acT=setTimeout(acFecha,30000)};
$('#avc-x').onclick=()=>{if($('#av-conv').dataset.st==='ok')return acFecha();
 try{localStorage.setItem(AC_K,JSON.stringify({n:(+acLer().n||0)+1,t:Date.now()}))}catch{}acFecha();toast('Tudo bem. Para ligar depois, vá em Ajustes, Lembretes.')};
{const _render=render;render=function(){_render();avConv()}}
