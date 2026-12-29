/* ===== Cartão da meta: a promessa que já virou agenda, em uma imagem para stories e WhatsApp =====
   A imagem é desenhada no aparelho e só sai dele quando a pessoa toca em Compartilhar. */
const PMW=1080,PMH=1920;let pmG=null,pmF=null,pmU='';
/* Em dezembro a promessa é do ano que vem; em janeiro, deste ano. No resto do ano é só uma meta. */
function pmFrase(d=new Date()){const m=d.getMonth();return m===11?'Minha promessa de '+(d.getFullYear()+1):m===0?'Minha promessa de '+d.getFullYear():'Minha meta'}
function pmDias(g){const t0=ymd(new Date()),fim=addD(t0,6);return[...new Set(gSess(g.id).filter(e=>e.d>=t0&&e.d<=fim&&e.gs!=='skip').map(e=>new Date(e.d+'T12:00').getDay()))]}
function pmRitmo(g){const n=+g.n||3;let s=g.dias?cap(gQuando(g)):n+(n>1?' vezes':' vez')+' por semana';if(g.ate){const d=new Date(g.ate+'T12:00'),ano=d.getFullYear(),base=new Date().getMonth()===11?new Date().getFullYear()+1:new Date().getFullYear();s+=', até '+d.toLocaleDateString('pt-BR',{month:'long'})+(ano>base?' de '+ano:'')}return s}
function pmLinhas(c,t,w){const L=[];let l='';for(let p of t.split(/\s+/)){while(c.measureText(p).width>w&&p.length>1){let k=p.length-1;while(k>1&&c.measureText(p.slice(0,k)).width>w)k--;if(l){L.push(l);l=''}L.push(p.slice(0,k));p=p.slice(k)}const x=l?l+' '+p:p;if(l&&c.measureText(x).width>w){L.push(l);l=p}else l=x}if(l)L.push(l);return L}
async function pmDesenha(g){
 try{await Promise.all(["700 100px 'Inter Display'","600 40px 'Inter Display'","500 40px 'Inter Display'"].map(f=>document.fonts.load(f)))}catch{}
 const lg=new Image();lg.src=LOGO_B;try{await lg.decode()}catch{}
 const cv=document.createElement('canvas');cv.width=PMW;cv.height=PMH;const c=cv.getContext('2d'),F="'Inter Display',Inter,system-ui,sans-serif",X=90,W=PMW-2*X;
 c.fillStyle='#FF6A30';c.fillRect(0,0,PMW,PMH);
 for(const [x,y,r,a,b] of [[PMW*.9,PMH*.08,900,'rgba(255,194,58,1)','rgba(255,194,58,0)'],[0,PMH,1100,'rgba(238,47,92,1)','rgba(238,47,92,0)']]){const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,a);gr.addColorStop(1,b);c.fillStyle=gr;c.fillRect(0,0,PMW,PMH)}
 c.textBaseline='alphabetic';c.fillStyle='#fff';c.font='600 46px '+F;c.fillText(pmFrase(),X,290);
 // o nome da meta usa o maior tamanho que cabe em quatro linhas sem cortar palavra
 let z=168,L;for(;;z-=8){c.font='700 '+z+'px '+F;try{c.letterSpacing=(-z*.045)+'px'}catch{}L=pmLinhas(c,g.t,W);if(z<=80||(L.length<=4&&g.t.split(/\s+/).every(p=>c.measureText(p).width<=W)))break}
 L.slice(0,6).forEach((l,i)=>c.fillText(l,X-z*.03,350+z*.8+i*z*1.02));try{c.letterSpacing='0px'}catch{}
 const bh=350,by=1290;c.fillStyle='#fff';c.beginPath();c.roundRect(X,by,W,bh,56);c.fill();
 let r=56;const rt=pmRitmo(g);c.fillStyle='#14161f';do c.font='700 '+r+'px '+F;while(c.measureText(rt).width>W-104&&(r-=2)>30);c.fillText(rt,X+52,by+92);
 c.fillStyle='#4b5060';c.font='500 38px '+F;const D=pmDias(g);c.fillText(D.length?'Já está na minha agenda.':'Vai entrar na minha agenda.',X+52,by+150);
 const q=104,esp=(W-104-q*7)/6;c.textAlign='center';c.font='600 38px '+F;
 ['D','S','T','Q','Q','S','S'].forEach((l,i)=>{const x=X+52+i*(q+esp),y=by+196,on=D.includes(i);if(on){const gr=c.createLinearGradient(x,y,x+q,y+q);gr.addColorStop(0,'#ffb547');gr.addColorStop(1,'#ff5a3c');c.fillStyle=gr}else c.fillStyle='#f1f2f6';c.beginPath();c.roundRect(x,y,q,q,34);c.fill();c.fillStyle=on?'#2b0f06':'#6a7080';c.fillText(l,x+q/2,y+q/2+14)});
 c.textAlign='left';if(lg.naturalWidth)c.drawImage(lg,X,1706,92,92);c.fillStyle='#fff';c.font='600 42px '+F;c.fillText('leoassistente.com',X+118,1767);
 return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error('imagem')),'image/png'))}
function pmFecha(){$('#sh9').classList.remove('on')}
/* no app instalado não há download: sem compartilhamento de arquivos, o cartão nem aparece */
function pmTem(){if(typeof LEO_NATIVO==='undefined'||!LEO_NATIVO)return true;try{return!!(navigator.canShare&&navigator.canShare({files:[new File([''],'a.png',{type:'image/png'})]}))}catch{return false}}
async function pmAbre(g,nova){if(!pmTem()||cvTrava())return;pmG=g;pmF=null;const im=$('#pm-im'),ok=$('#pm-ok');ok.disabled=true;im.hidden=true;
 $('#pm-t').textContent=nova?(/promessa/.test(pmFrase())?'Promessa com dia e hora':'Meta com dia e hora'):'Cartão da meta';$('#pm-p').textContent=nova?'Pronto! '+plural(nova,'sessão encaixada','sessões encaixadas')+' nos próximos 7 dias. Quer contar para alguém?':'Uma imagem pronta para stories e WhatsApp.';
 try{const b=await pmDesenha(g);if(pmG!==g)return;pmF=new File([b],'minha-meta-leo.png',{type:'image/png'});if(pmU)URL.revokeObjectURL(pmU);pmU=URL.createObjectURL(b);im.src=pmU;im.alt=pmFrase()+': '+g.t+'. '+pmRitmo(g)+'.';im.hidden=false;ok.disabled=false;
  $('#pm-ok').textContent=pmPode()?'Compartilhar cartão':'Baixar cartão'}catch{if(!nova)toast('Não consegui montar o cartão agora');return}
 if(nova)$('#toast').classList.remove('on');/* senão cobriria o botão */$('#sh9').classList.add('on')}
function pmPode(){try{return!!(navigator.canShare&&navigator.canShare({files:[pmF]}))}catch{return false}}
$('#pm-ok').onclick=async()=>{if(!pmF)return;if(pmPode()){try{await navigator.share({files:[pmF]});pmFecha()}catch(e){if(e&&e.name!=='AbortError')toast('Não consegui compartilhar agora')}return}
 const a=h('a');a.href=pmU;a.download=pmF.name;document.body.append(a);a.click();a.remove();pmFecha();toast('Cartão baixado')};
$('#pm-no').onclick=pmFecha;$('#sh9').onclick=e=>{if(e.target.id==='sh9')pmFecha()};
addEventListener('keydown',e=>{if(e.key!=='Escape'||!$('#sh9').classList.contains('on'))return;e.stopPropagation();e.preventDefault();pmFecha()},true);
