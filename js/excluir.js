/* Excluir a conta do Léo (exigência da App Store e da Play Store, e direito de quem usa).
   Apaga o que o Léo guardou na nuvem da pessoa, os avisos agendados, o acesso à conta e tudo deste aparelho.
   A nuvem vem primeiro: se ela falhar, nada é apagado aqui e a pessoa pode tentar de novo. A conta Google em si não é tocada. */
NV.google.apagar=async()=>{for(let i=0;i<20;i++){const j=await (await ggFetch('drive/v3/files?spaces=appDataFolder&pageSize=100&fields=files(id)')).json(),L=j.files||[];if(!L.length)return;
  for(const f of L)try{await ggFetch('drive/v3/files/'+encodeURIComponent(f.id),{method:'DELETE'})}catch(e){if(!/^http 404/.test(e.message))throw e}}
 throw new Error('restou')};
NV.microsoft.apagar=()=>msFetch('me/drive/special/approot:/leo.json',{method:'DELETE'});
let exOcup=false;
function exTok(){return new Promise(ok=>{if(!G.email||ggOk())return ok(true);ggAuth(ggFull,(v,r)=>{if(!v&&!(r&&r.type==='popup_closed'))toast('Não consegui confirmar sua conta. Tente de novo.');ok(!!v&&ggOk())})})}
async function exPedir(){if(exOcup)return;if(!await exTok())return;
 let sabe=true;if(ptAtivo())try{await ptStatus()}catch{sabe=false}
 const p=ptMeu(),onde=G.email?'do seu '+nv().nuvem+' e deste aparelho':'deste aparelho';
 if(p&&p.particular&&!p.cancela)return scope('Você assina o Particular, e a cobrança continua mesmo sem a conta. Cancele a assinatura antes de excluir.','Cancelar a assinatura',()=>go('part'),'Excluir mesmo assim',exFazer);
 scope('Excluir sua conta do Léo? Compromissos, tarefas, metas e sono serão apagados '+onde+'. Isso não pode ser desfeito.'+(sabe?'':' Se você assina o Particular, cancele a assinatura antes.'),'Excluir minha conta',exFazer)}
/* No app o Google só oferece "sair"; tirar a permissão é um pedido à parte (sem resposta legível, por isso no-cors). */
function exRevoga(){try{if(G.prov==='microsoft')return msSair();if(!LEO_NATIVO){if(G.tok&&window.google)google.accounts.oauth2.revoke(G.tok,()=>{});return}
  const n=ggNatIni(),sai=n?n.pronto.then(()=>n.SL.logout({provider:'google'})):0;
  return Promise.all([sai,G.tok?fetch('https://oauth2.googleapis.com/revoke',{method:'POST',mode:'no-cors',body:new URLSearchParams({token:G.tok})}):0].map(x=>Promise.resolve(x).catch(()=>{})))}catch{}}
async function exFazer(){if(exOcup)return;exOcup=true;const espera=ms=>new Promise(r=>setTimeout(r,ms));toast('Excluindo sua conta…',20000);
 /* espera a sincronização em curso e segura as próximas, para ela não gravar tudo de volta */
 clearTimeout(ggTimer);for(let i=0;i<100&&ggBusy;i++)await espera(150);
 if(ggBusy){exOcup=false;return toast('O Léo ainda está sincronizando. Tente de novo em instantes.')}
 ggBusy=1;
 try{if(G.email)await nv().apagar()}
 catch{ggBusy=0;exOcup=false;ggUI();return toast('Não consegui apagar da sua nuvem, então nada foi excluído. Confira a internet e tente de novo.',4200)}
 const fim=[typeof avDesligar==='function'?avDesligar():0,typeof cbApagaTudo==='function'?cbApagaTudo():0,exRevoga()];const N=leoPlugin('LocalNotifications');if(N)fim.push(N.getPending().then(p=>{const L=(p&&p.notifications||[]).map(x=>({id:x.id}));return L.length?N.cancel({notifications:L}):0}));
 await Promise.race([Promise.all(fim.map(x=>Promise.resolve(x).catch(()=>{}))),espera(6000)]);
 G={};ev=[];meta={gone:[],skip:{},done:{},ov:{}};
 for(const s of [localStorage,sessionStorage])try{Object.keys(s).filter(k=>/^leo-/.test(k)&&k!=='leo-idioma').forEach(k=>s.removeItem(k))}catch{}
 try{sessionStorage.setItem('leo-excluida','1')}catch{}
 location.reload()}
{const b=$('#s-excluir');if(typeof claude!=='undefined')b.hidden=true;else b.onclick=exPedir;
 try{if(sessionStorage.getItem('leo-excluida')){sessionStorage.removeItem('leo-excluida');setTimeout(()=>toast('Sua conta do Léo foi excluída.',5000),600)}}catch{}}
