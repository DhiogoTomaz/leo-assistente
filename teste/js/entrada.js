/* Página de quem ainda não entrou: o líquido da marca (WebGL) nos elementos [data-liq].
   "topo" escorre de cima; "pe" sobe de baixo. Medidas em css/entrada.css (--borda, --pingos) e cores em --l1, --l2, --l3.
   O líquido reage: a borda é puxada pelo dedo ou mouse, o toque faz ondas e solta gotas, a rolagem estica os pingos.
   Só desenha com a tela de entrada aberta; sem WebGL fica o degradê, e com "reduzir movimento" fica parado. */
(function(){
const NG=16,NO=4,FS=`precision highp float;uniform vec2 R;uniform float D,T,E,S,F,N,V;uniform vec3 A,B,C;uniform vec4 G[${NG}],O[${NO}],M;
float smi(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float cap(vec2 p,vec2 a,vec2 b,float r1,float r2){vec2 q=p-a,e=b-a;float h=clamp(dot(q,e)/max(dot(e,e),1.),0.,1.);return length(q-e*h)-mix(r1,r2,h);}
// ondas dos toques: anel que se abre e some
float onda(vec2 p){float s=0.;for(int i=0;i<${NO};i++){vec4 o=O[i];if(o.w>0.){float x=(length(p-o.xy)-o.z)/S;s+=o.w*cos(x*.085)*exp(-x*x*.0011);}}return s;}
float ds(vec2 p){
 float w=p.x/S,b=E+S*(17.*sin(w*.0115+1.1+T*.5)+9.*sin(w*.026-T*.7)+4.*sin(w*.047+T*.9))+onda(p)*11.*S;
 float d=(p.y-b)*.88;
 if(d<-110.*S)return d; // bem dentro da massa nada mais muda a cor
 for(int i=0;i<${NG};i++){if(float(i)>=N)break;vec4 g=G[i];
  if(g.w>0.)d=smi(d,cap(p,vec2(g.x,E-30.*S),vec2(g.x+V*(g.y-E)*.5,g.y),g.z*.8,g.z),58.*S);
  else d=smi(d,length((p-g.xy)*vec2(1.,.9))-g.z,26.*S);}
 if(M.z>0.)d=smi(d,cap(p,vec2(M.x,min(M.y,E-40.*S)),M.xy,M.z*.55,M.z*.8),80.*S); // o dedo puxa o líquido
 return d;}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;float H=R.y/D,W=R.x/D,sy=1.;if(F>.5){p.y=H-p.y;sy=-1.;}
 float d=ds(p);float a=clamp(.5-d*D/1.3,0.,1.);
 float sh=d>70.*S?0.:.17*exp(-max(ds(p-vec2(0.,F>.5?-4.:9.)*S),0.)/(9.*S))*(1.-a);if(F>.5)sh*=.4;
 if(a<=0.&&sh<.004){gl_FragColor=vec4(0.);return;}
 float t=clamp(p.x/W*.34+(F>.5?1.-p.y/max(E,1.)*.6:p.y/max(E,1.)*.72),0.,1.);
 vec2 m=p-M.xy;float mg=exp(-dot(m,m)/(9000.*S*S))*M.w;
 vec3 c=t<.45?mix(A,B,t/.45):mix(B,C,(t-.45)/.55);
 vec2 q=(p-m*mg*.55)/S+34.*vec2(sin(p.y/S*.011+T*.5),sin(p.x/S*.010-T*.4));
 float v=sin(q.x*.0125+sin(q.y*.0098+T*.35)*2.1+T*.25)*sin(q.y*.0092-T*.2+sin(q.x*.0085)*1.7);
 c=mix(c,A*1.04,smoothstep(.2,.95,v)*.42);c=mix(c,C*.97,smoothstep(.2,.95,-v)*.36);
 vec3 luz=mix(vec3(1.),A,.38);
 if(d<-17.*S){}else{vec2 n=vec2(ds(p+vec2(1.2,0.))-d,ds(p+vec2(0.,1.2))-d)/1.2;n.y*=sy;
  float u=clamp(-d/(17.*S),0.,1.),bev=(1.-u)*(1.-u),L=dot(n,vec2(-.5,-.866));
  c+=luz*bev*max(L,0.)*.55;c*=1.-bev*max(-L,0.)*.26;
  c+=luz*smoothstep(9.*S,3.*S,abs(d+9.*S))*pow(max(L,0.),3.)*.5;
  c+=A*smoothstep(3.2*S,.6*S,abs(d+5.*S))*pow(max(-L,0.),2.)*.42;}
 // relevo das ondas e brilho que acompanha o dedo por dentro do líquido
 float h0=onda(p),lz=(onda(p+vec2(-2.,-3.4*sy)*S)-h0);c+=luz*max(lz,0.)*1.1;c*=1.-clamp(-lz,0.,.5)*.8;
 float lm=dot(normalize(m+.01),vec2(-.5,-.866*sy)),r=length(m)/(62.*S);
 c+=luz*M.w*exp(-pow((r-1.)*2.6,2.))*(max(lm,0.)*.24);c*=1.-M.w*exp(-pow((r-1.)*2.6,2.))*max(-lm,0.)*.14;
 gl_FragColor=vec4(clamp(c,0.,1.)*a+C*.85*sh,a+sh);}`;
const lg=document.getElementById('login');if(!lg)return;
const calmo=matchMedia('(prefers-reduced-motion: reduce)'),aberta=()=>lg.classList.contains('on'),io=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),4),Ls=[];
const PE=[[.17,44,12,0],[.30,66,6,0],[.83,40,15,0],[.70,64,6,0]];
let qual=1;   // cai sozinha em aparelhos lentos
/* cores do líquido: vêm do CSS e passam de uma para outra aos poucos */
const hex=s=>{const m=/^#(..)(..)(..)$/.exec(s.trim());return m?[1,2,3].map(i=>parseInt(m[i],16)/255):[1,.42,.09]};
let cor=null,alvo=null;
function lerCor(){const cs=getComputedStyle(lg);alvo=['--l1','--l2','--l3'].map(n=>hex(cs.getPropertyValue(n)));if(!cor||calmo.matches)cor=alvo.map(c=>c.slice())}
function monta(el){
 const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
 const g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true});if(!g){el.classList.add('sem-gl');return}
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);return x},pr=g.createProgram();
 g.attachShader(pr,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);
 if(!g.getProgramParameter(pr,g.LINK_STATUS)){el.classList.add('sem-gl');return}
 g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
 const at=g.getAttribLocation(pr,'a');g.enableVertexAttribArray(at);g.vertexAttribPointer(at,2,g.FLOAT,false,0,0);
 const u={};for(const n of 'RDTESFNVABCGOM')u[n]=g.getUniformLocation(pr,n);
 el.prepend(cv);
 const pe=el.dataset.liq==='pe';let W=0,H=0,D=1,S=1,borda=.5,pingos=[];
 const ptr={x:0,y:0,tx:0,ty:0,vx:0,vy:0,r:0,on:0},ondas=[],gotas=[],est={y:0,v:0,x:0,vx:0};
 const l={el,vis:true,morto:false,
  mede(){W=el.clientWidth;H=el.clientHeight;if(!W||!H)return;S=Math.min(1.7,Math.max(.8,W/430));
   D=Math.min(devicePixelRatio||1,2,Math.sqrt(2.2e6/(W*H)))*qual;cv.width=Math.round(W*D);cv.height=Math.round(H*D);
   const cs=getComputedStyle(el);borda=parseFloat(cs.getPropertyValue('--borda'))/100;
   pingos=pe?PE:cs.getPropertyValue('--pingos').split(',').map(s=>s.trim().split(/\s+/).map(Number)).filter(p=>p.length===4&&(p[3]||H>780))},
  // posição na tela -> posição no líquido (o "pe" é desenhado de cabeça para baixo)
  local(cx,cy){const r=el.getBoundingClientRect(),x=(cx-r.left)*W/r.width,y=(cy-r.top)*H/r.height;return[x,pe?H-y:y]},
  move(cx,cy){const[x,y]=l.local(cx,cy);if(!ptr.on){ptr.x=x;ptr.y=Math.min(y,borda*H-10);ptr.vx=ptr.vy=0}ptr.tx=x;ptr.ty=y;ptr.on=1},
  solta(){ptr.on=0},
  toca(cx,cy,f=1){const[x,y]=l.local(cx,cy),E=borda*H;ondas.unshift([x,Math.min(y,E+20*S),6,f]);ondas.length=Math.min(ondas.length,NO);
   // gotas saltam da borda, mais altas quanto mais perto dela for o toque
   const perto=Math.max(.35,1-Math.abs(y-E)/(300*S));for(let i=0;i<5&&gotas.length<8;i++)gotas.push({x:x+(Math.random()-.5)*50*S,y:Math.min(y,E)-4*S,vx:(Math.random()-.5)*300*S,vy:(110+Math.random()*330)*S*perto*f,r:(4+Math.random()*7)*S,t:0})},
  estica(v){est.v+=v},
  passo(dt){
   // mola do dedo: atrasa e passa um pouco do ponto, como algo grosso
   const E=borda*H,lim=150*S,ty=Math.min(ptr.ty,E+lim),perto=Math.max(0,1-Math.max(0,ptr.ty-E-lim)/(120*S));
   ptr.vx+=((ptr.tx-ptr.x)*90-ptr.vx*11)*dt;ptr.vy+=((ty-ptr.y)*90-ptr.vy*11)*dt;ptr.x+=ptr.vx*dt;ptr.y+=ptr.vy*dt;ptr.r+=(ptr.on*perto-ptr.r)*Math.min(1,dt*(ptr.on?7:3.2));
   for(const o of ondas){o[2]+=330*S*dt;o[3]*=Math.exp(-1.9*dt)}while(ondas.length&&ondas[ondas.length-1][3]<.02)ondas.pop();
   for(const o of gotas){o.t+=dt;o.vy-=(pe?-1:1)*0+dt*520*S;o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=1-dt*.8}
   // no topo as gotas caem e somem embaixo; no pé voltam para a poça
   for(let i=gotas.length-1;i>=0;i--){const o=gotas[i];if(o.t>2.4||o.y>H+30||(o.vy<0&&o.y<E-30*S))gotas.splice(i,1)}
   est.v+=(-est.y*70-est.v*6)*dt;est.y+=est.v*dt;est.y=Math.max(-.35,Math.min(.8,est.y));
   const vx=Math.max(-1,Math.min(1,ptr.vx/(1100*S)))*ptr.r;est.vx+=((vx-est.x)*60-est.vx*6)*dt;est.x+=est.vx*dt},
  pinta(t,fixo){if(!W||!H||l.morto)return;const q=fixo||pe?1:io(t/1.5),E=borda*H*q-60*(1-q),f=new Float32Array(NG*4),o4=new Float32Array(NO*4);let n=0;
   for(const[i,[x,y,r,k]]of pingos.entries()){const m=fixo?1:io((t-.7-i*.12)/1.6);f.set([x*W+(k?0:4*Math.sin(t*.8+i)),E+(y*m*(1+est.y*(k?1:1.25))+(k?5:7)*Math.sin(t*.7+i*1.7))*(pe?S:Math.min(S,H/860)),r*S*(k?1:m),k],n++*4)}
   for(const o of gotas)if(n<NG)f.set([o.x,o.y,o.r*Math.min(1,(2.4-o.t)*2),0],n++*4);
   ondas.forEach((o,i)=>o4.set(o,i*4));
   g.viewport(0,0,cv.width,cv.height);g.uniform2f(u.R,cv.width,cv.height);g.uniform1f(u.D,D);g.uniform1f(u.T,t);g.uniform1f(u.E,E);g.uniform1f(u.S,S);g.uniform1f(u.F,pe?1:0);g.uniform1f(u.N,n);g.uniform1f(u.V,est.x);
   g.uniform3fv(u.A,cor[0]);g.uniform3fv(u.B,cor[1]);g.uniform3fv(u.C,cor[2]);g.uniform4fv(u.G,f);g.uniform4fv(u.O,o4);g.uniform4f(u.M,ptr.x,ptr.y,ptr.r>.02?(26+16*ptr.r)*S*ptr.r:0,ptr.r);g.drawArrays(g.TRIANGLES,0,3)}};
 cv.addEventListener('webglcontextlost',()=>{l.morto=true;cv.remove();el.classList.add('sem-gl')});
 new ResizeObserver(()=>{l.mede();if(calmo.matches)l.pinta(5,true);else if(t0)l.pinta((performance.now()-t0)/1000)}).observe(el);
 new IntersectionObserver(e=>{l.vis=e[e.length-1].isIntersecting}).observe(el);l.mede();Ls.push(l)}
let t0=0,ult=0,raf=0,pronto=false,lentos=0,vistos=0;
function quadro(n){raf=0;if(!aberta()||calmo.matches)return;raf=requestAnimationFrame(quadro);const ms=n-ult;if(ms<14)return;ult=n;
 // aparelho lento: baixa a resolução do líquido, que é macio e quase não mostra a diferença
 if(ms<250){vistos++;if(ms>30)lentos++;if(vistos>=45){if(lentos>22&&qual>.45){qual*=.72;Ls.forEach(l=>l.mede())}vistos=lentos=0}}
 const dt=Math.min(.033,ms/1000);if(alvo)for(let i=0;i<3;i++)for(let k=0;k<3;k++)cor[i][k]+=(alvo[i][k]-cor[i][k])*Math.min(1,dt*5);
 for(const l of Ls)if(l.vis){l.passo(dt);l.pinta((n-t0)/1000)}}
function liga(){const tc=document.querySelector('meta[name=theme-color]');
 if(!aberta()){if(pronto&&typeof applyPrefs==='function')applyPrefs();return}
 lerCor();if(tc)tc.setAttribute('content',getComputedStyle(lg).getPropertyValue('--l1').trim());if(raf)return;
 if(!pronto){pronto=true;document.querySelectorAll('#login [data-liq]').forEach(monta)}
 t0=ult=performance.now();if(calmo.matches)Ls.forEach(l=>l.pinta(5,true));else raf=requestAnimationFrame(quadro)}
new MutationObserver(liga).observe(lg,{attributes:true,attributeFilter:['class']});calmo.addEventListener('change',liga);
/* dedo e mouse: só escuta (passivo), sem atrapalhar a rolagem nem os botões */
const op={passive:true},cada=(x,y,f)=>{for(const l of Ls){const r=l.el.getBoundingClientRect();f(l,y>r.top-20&&y<r.bottom+20)}},segue=(x,y)=>cada(x,y,(l,d)=>d?l.move(x,y):l.solta()),larga=()=>Ls.forEach(l=>l.solta());
lg.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')segue(e.clientX,e.clientY)},op);
lg.addEventListener('pointerleave',larga,op);
lg.addEventListener('pointerdown',e=>{if(calmo.matches)return;segue(e.clientX,e.clientY);cada(e.clientX,e.clientY,(l,d)=>d&&l.toca(e.clientX,e.clientY))},op);
lg.addEventListener('touchmove',e=>{const t=e.touches[0];if(t)segue(t.clientX,t.clientY)},op);
for(const n of ['touchend','touchcancel'])lg.addEventListener(n,larga,op);
let sy=0;lg.addEventListener('scroll',()=>{const d=lg.scrollTop-sy;sy=lg.scrollTop;Ls.forEach(l=>l.estica(Math.max(-1.6,Math.min(1.6,-d*.05))))},op);
// trocar a cor muda o líquido e solta uma onda dali
new MutationObserver(()=>{if(!aberta())return;lerCor();const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.setAttribute('content',getComputedStyle(lg).getPropertyValue('--l1').trim());if(calmo.matches)Ls.forEach(l=>l.pinta(5,true))}).observe(document.documentElement,{attributes:true,attributeFilter:['data-acc']});
// o botão do fim da página é o mesmo do topo
const $i=i=>document.getElementById(i),b1=$i('g-login'),b2=$i('g-login2');if(b1&&b2)b2.addEventListener('click',()=>b1.click());
liga();

/* Experimente: a pessoa escreve (ou dita pelo teclado) uma frase e o Léo entende na hora, com as mesmas regras do app.
   Nada é guardado: o cartão é só demonstração. */
const f=$i('en-exp'),x=$i('en-frase'),cart=$i('en-cart');
if(f&&x&&cart&&typeof leoParse==='function'){
 const DIA=['domingo','segunda','terça','quarta','quinta','sexta','sábado'],ex=['dentista amanhã às 9h','ligar pra mãe hoje às 19h','academia segunda às 7h','almoço com a Bia sábado 12h30'];let i=0,mexeu=false,tm=0;
 const mostra=t=>{let e=null,mais=0;try{const L=leoParse(t,new Date());e=L[0];mais=L.length-1}catch{}if(!e||!e.t)return false;
  const d=new Date(e.d+'T12:00'),hj=new Date();hj.setHours(12,0,0,0);const n=Math.round((d-hj)/864e5),q=n===0?'Hoje':n===1?'Amanhã':DIA[d.getDay()][0].toUpperCase()+DIA[d.getDay()].slice(1);
  $i('en-ds').textContent=DIA[d.getDay()].slice(0,3);$i('en-dn').textContent=d.getDate();$i('en-t').textContent=e.t;$i('en-q').textContent=q+(e.h?', '+e.h.replace(/^0/,''):'')+(mais>0?' (e mais '+mais+')':'');return true};
 const cai=()=>{cart.classList.remove('cai');void cart.offsetWidth;cart.classList.add('cai');const r=cart.getBoundingClientRect();if(!calmo.matches&&Ls[0])Ls[0].toca(r.left+r.width*.7,r.top+10,.8)};
 const exemplo=()=>{x.value=ex[i%ex.length];mostra(x.value)};exemplo();
 // até a pessoa mexer, os exemplos se revezam sozinhos
 const digita=()=>{if(mexeu||!aberta()||document.hidden||calmo.matches||(Ls[0]&&!Ls[0].vis)){if(!mexeu)tm=setTimeout(digita,1500);return}
  const alvoT=ex[++i%ex.length];let k=0;x.value='';const letra=()=>{if(mexeu)return;x.value=alvoT.slice(0,++k);if(k<alvoT.length)tm=setTimeout(letra,42);else tm=setTimeout(()=>{if(mexeu)return;mostra(alvoT);cai();tm=setTimeout(digita,5200)},350)};letra()};
 tm=setTimeout(digita,7500);
 const para=()=>{if(mexeu)return;mexeu=true;clearTimeout(tm);x.value=''};
 x.addEventListener('focus',para);
 f.addEventListener('submit',e=>{e.preventDefault();const t=x.value.trim();if(!t){x.focus();return}mexeu=true;clearTimeout(tm);if(mostra(t)){cai();x.blur()}});
}
})();
/* "Instalar no celular" no menu abre a página com o passo a passo */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-inst]');if(b)location.href='instalar.html'});
