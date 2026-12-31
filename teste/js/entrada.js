/* Página de quem ainda não entrou: o líquido da marca (WebGL), um só para a página toda, com massas em [data-liq].
   "topo" escorre de cima, "meio" é uma faixa e "pe" sobe de baixo. Medidas em css/entrada.css (--borda, --pingos) e cores em --l1, --l2, --l3.
   O líquido reage: a borda é puxada pelo dedo ou mouse, o toque faz ondas e solta gotas, a rolagem estica os pingos.
   Para ficar leve são dois desenhos: "campo" calcula a forma (distância até a borda e altura das ondas) numa textura pequena, e "tinta"
   só lê essa textura para dar cor, volume e sombra. O navegador prepara os dois em segundo plano: até lá aparece o degradê do CSS.
   Só desenha com a tela de entrada aberta; sem WebGL 2 fica o degradê, e com "reduzir movimento" fica parado. */
(function(){
const NG=28,NO=4,NB=3,CAMPO=`#version 300 es
precision highp float;out vec4 sai;uniform float T,S,Q,W,K,V;uniform int N;uniform vec2 L,R,B[${NB}];uniform vec4 G[${NG}],O[${NO}],M,Z;
float smi(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float cap(vec2 p,vec2 a,vec2 b,float r1,float r2){vec2 q=p-a,e=b-a;float h=clamp(dot(q,e)/max(dot(e,e),1.),0.,1.);return length(q-e*h)-mix(r1,r2,h);}
float mar(float x,float f){float w=x/S;return S*(17.*sin(w*.0115+1.1+f+T*.5)+9.*sin(w*.026+f*2.-T*.7)+4.*sin(w*.047+T*.9));}
// ondas dos toques: anel que se abre e some
float onda(vec2 p){float s=0.;for(int i=0;i<${NO};i++){vec4 o=O[i];if(o.w>0.){float x=(length(p-o.xy)-o.z)/S;s+=o.w*cos(x*.085)*exp(-x*x*.0011);}}return s;}
float ds(vec2 p,float o){
 float d=1e5,on=o*11.*S,a=mar(p.x,0.)+on,b=mar(p.x,2.4)-on;
 for(int i=0;i<${NB};i++)d=min(d,max(B[i].x+b-p.y,p.y-B[i].y-a)*.88);
 if(d<-110.*S)return d; // bem dentro da massa nada mais muda a cor
 if(Z.z>1.){vec2 q=(p-Z.xy)/Z.zw;float g=atan(q.y,q.x);d=smi(d,(length(q)-1.-.055*sin(g*3.+T*.8)-.04*sin(g*5.-T*1.1)-.03*sin(g*2.+T*.5))*min(Z.z,Z.w)*.85-on,95.*S);}
 for(int i=0;i<N;i++){vec4 g=G[i];
  if(g.y!=g.z)d=smi(d,cap(p,vec2(g.x,g.y),vec2(g.x+V*abs(g.z-g.y)*.5,g.z),g.w*.8,g.w),58.*S);
  else d=smi(d,length((p-g.xy)*vec2(1.,.9))-g.w,26.*S);}
 if(M.z>0.)d=smi(d,cap(p,vec2(M.x,K),M.xy,M.z*.55,M.z*.8),80.*S); // o dedo puxa o líquido
 return d;}
void main(){vec2 p=gl_FragCoord.xy/R*L;p.y=L.y-p.y+Q;float o=onda(p);sai=vec4(clamp(ds(p,o),-250.,250.),o,0.,1.);}`,
TINTA=`#version 300 es
precision highp float;out vec4 sai;uniform sampler2D F;uniform float D,T,S,Q,W,E,H,P;uniform vec2 L,R;uniform vec3 A,Bc,C;uniform vec4 M;
vec2 uv;vec2 le(vec2 o){return texture(F,uv+vec2(o.x,-o.y)/L).xy;} // campo a "o" pontos daqui
void main(){uv=gl_FragCoord.xy/R;vec2 p=uv*L;p.y=L.y-p.y+Q;
 vec2 f=le(vec2(0.));float d=f.x,a=clamp(.5-d*D/1.3,0.,1.);
 float sh=d>70.*S||a>=1.?0.:.17*exp(-max(le(vec2(0.,-9.*S)).x,0.)/(9.*S))*(1.-a);
 if(a<=0.&&sh<.004){sai=vec4(0.);return;}
 float t=clamp(p.x/W*.34+.36*(1.-cos(3.14159*p.y/E)),0.,1.);
 vec2 m=p-M.xy;float mg=exp(-dot(m,m)/(9000.*S*S))*M.w;
 vec3 c=t<.45?mix(A,Bc,t/.45):mix(Bc,C,(t-.45)/.55);
 vec2 q=(p-m*mg*.55)/S+34.*vec2(sin(p.y/S*.011+T*.5),sin(p.x/S*.010-T*.4));
 float v=sin(q.x*.0125+sin(q.y*.0098+T*.35)*2.1+T*.25)*sin(q.y*.0092-T*.2+sin(q.x*.0085)*1.7);
 c=mix(c,A*1.04,smoothstep(.2,.95,v)*.42);c=mix(c,C*.97,smoothstep(.2,.95,-v)*.36);
 // nas pontas da página a cor fica lisa: é a mesma do fundo (css), então puxar além do fim continua líquido
 c=mix(mix(A,Bc,clamp(p.x/W*.755,0.,1.)),c,smoothstep(0.,110.*S,p.y));c=mix(C,c,smoothstep(0.,110.*S,H-p.y));
 vec3 luz=mix(vec3(1.),A,.38);
 if(d>=-17.*S){vec2 n=vec2(le(vec2(P,0.)).x-le(vec2(-P,0.)).x,le(vec2(0.,P)).x-le(vec2(0.,-P)).x)/(2.*P);
  float u=clamp(-d/(17.*S),0.,1.),bev=(1.-u)*(1.-u),L=dot(n,vec2(-.5,-.866));
  c+=luz*bev*max(L,0.)*.55;c*=1.-bev*max(-L,0.)*.26;
  c+=luz*smoothstep(9.*S,3.*S,abs(d+9.*S))*pow(max(L,0.),3.)*.5;
  c+=A*smoothstep(3.2*S,.6*S,abs(d+5.*S))*pow(max(-L,0.),2.)*.42;}
 // relevo das ondas e brilho que acompanha o dedo por dentro do líquido
 float lz=le(vec2(-2.,-3.4)*S).y-f.y;c+=luz*max(lz,0.)*1.1;c*=1.-clamp(-lz,0.,.5)*.8;
 float lm=dot(normalize(m+.01),vec2(-.5,-.866)),r=length(m)/(62.*S);
 c+=luz*M.w*exp(-pow((r-1.)*2.6,2.))*(max(lm,0.)*.24);c*=1.-M.w*exp(-pow((r-1.)*2.6,2.))*max(-lm,0.)*.14;
 sai=vec4(clamp(c,0.,1.)*a+C*.85*sh,a+sh);}`;
const lg=document.getElementById('login'),en=lg&&lg.querySelector('.en');if(!en)return;
const $i=i=>document.getElementById(i),calmo=matchMedia('(prefers-reduced-motion: reduce)'),aberta=()=>lg.classList.contains('on'),lim=(a,b,x)=>Math.min(b,Math.max(a,x)),io=t=>1-Math.pow(1-lim(0,1,t),4),macio=x=>{x=lim(0,1,x);return x*x*(3-2*x)};
let qual=1,leve=false,liq=null;   // em aparelhos lentos a qualidade cai sozinha e, se não bastar, o líquido só se mexe com a pessoa (leve)
/* cores do líquido: vêm do CSS e passam de uma para outra aos poucos */
const hex=s=>{const m=/^#(..)(..)(..)$/.exec(s.trim());return m?[1,2,3].map(i=>parseInt(m[i],16)/255):[1,.42,.09]};
let cor=null,alvo=null;
function lerCor(){const cs=getComputedStyle(lg);alvo=['--l1','--l2','--l3'].map(n=>hex(cs.getPropertyValue(n)));if(!cor||calmo.matches)cor=alvo.map(c=>c.slice())}
/* Um líquido só para a página inteira. O desenho fica preso à página (rola junto com o texto) e cobre a tela mais uma sobra em cima
   e embaixo, então nunca termina numa linha reta: as massas são o topo, o meio (Particular), o pé e a poça atrás do celular que gira. */
function monta(){
 const cv=document.createElement('canvas');cv.className='en-cv';cv.setAttribute('aria-hidden','true');
 const g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'}),desiste=()=>{l.morto=true;cv.remove();en.classList.add('sem-gl')};
 en.classList.add('sem-gl');if(!g||!(g.getExtension('EXT_color_buffer_half_float')||g.getExtension('EXT_color_buffer_float')))return null;
 // compila sem esperar: perguntar o resultado antes da hora travaria a página inteira
 const junto=g.getExtension('KHR_parallel_shader_compile'),VS='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',feito=[CAMPO,TINTA].map(fs=>{const pr=g.createProgram();for(const[t,x]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,fs]]){const sh=g.createShader(t);g.shaderSource(sh,x);g.compileShader(sh);g.attachShader(pr,sh)}g.bindAttribLocation(pr,0,'a');g.linkProgram(pr);return pr});
 const tex=g.createTexture(),fb=g.createFramebuffer();let u=null;
 const U=(pr,ns)=>{const o={};for(const n of ns)o[n]=g.getUniformLocation(pr,n);return o};
 const prepara=()=>{if(junto&&!feito.every(pr=>g.getProgramParameter(pr,junto.COMPLETION_STATUS_KHR)))return false;
  if(!feito.every(pr=>g.getProgramParameter(pr,g.LINK_STATUS))){desiste();return false}
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  g.bindTexture(g.TEXTURE_2D,tex);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);
  g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0);
  u=[U(feito[0],['T','S','Q','W','K','V','N','L','R','B','G','O','M','Z']),U(feito[1],['D','T','S','Q','W','E','H','P','L','R','A','Bc','C','M'])];
  en.prepend(cv);en.classList.remove('sem-gl');l.mede();return true};
 const topo=en.querySelector('[data-liq=topo]'),meio=en.querySelector('[data-liq=meio]'),pe=en.querySelector('[data-liq=pe]'),giro=$i('en-giro'),LONGE=1e5,cenaL=$i('en-cena'),H1=()=>lg.clientHeight,SOBE=[[.08,15],[.93,10],[.9,21],[.06,9],[.13,19],[.95,13],[.05,12],[.9,17],[.94,8],[.07,22],[.92,12],[.12,10],[.06,16],[.95,20],[.88,9],[.08,13]];
 let W=0,H=0,VH=0,CH=0,D=1,S=1,FW=1,FH=1,mx=[],pingos=[],TH=0;
 const ptr={x:0,y:0,tx:0,ty:0,vx:0,vy:0,r:0,on:0,a:0},ondas=[],gotas=[],est={y:0,v:0,x:0,vx:0};
 // borda do líquido mais perto de um ponto: [y, sentido em que o líquido termina (1 para baixo, -1 para cima)]
 const borda=y=>{let m=[LONGE,1];for(const b of mx)for(const[k,s]of [[b[0],-1],[b[1],1]])if(Math.abs(k)<LONGE&&Math.abs(y-k)<Math.abs(y-m[0]))m=[k,s];return m},dentro=y=>mx.some(b=>y>b[0]&&y<b[1]);
 const l={morto:false,get pronto(){return!!u||(!l.morto&&prepara())},
  mede(){if(!u||l.morto)return;W=en.clientWidth;H=en.offsetHeight;VH=lg.clientHeight;if(!W||!VH)return;S=lim(.8,1.7,W/430);CH=Math.min(H,Math.round(VH*1.6));
   D=Math.min(devicePixelRatio||1,2,Math.sqrt(1.5e6/(W*CH)))*qual;cv.width=Math.round(W*D);cv.height=Math.round(CH*D);cv.style.height=CH+'px';
   const q=Math.min(.6,Math.sqrt(3e5/(W*CH)))*Math.sqrt(qual);FW=Math.round(W*q);FH=Math.round(CH*q);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,FW,FH,0,g.RGBA,g.HALF_FLOAT,null);
   const cs=getComputedStyle(topo);TH=topo.offsetHeight;
   mx=[[-LONGE,TH*parseFloat(cs.getPropertyValue('--borda'))/100],[-2*LONGE,-2*LONGE],[pe.offsetTop+110*S,LONGE]];
   if(meio&&meio.isConnected)mx[1]=[meio.offsetTop+60*S,meio.offsetTop+meio.offsetHeight-95*S];
   // pingos: [x, base, quanto anda, raio, preso(1)/solto(0), atraso]
   pingos=cs.getPropertyValue('--pingos').split(',').map(s=>s.trim().split(/\s+/).map(Number)).filter(p=>p.length===4&&(p[3]||TH>780)).map((p,i)=>[p[0],mx[0][1],p[1]*Math.min(S,TH/860),p[2],p[3],i]);
   if(mx[1][0]>0){for(const[x,y,r,k]of [[.13,-58,11,0],[.24,-92,6,0],[.86,-66,14,0]])pingos.push([x,mx[1][0],y*S,r,k,-1]);
    for(const[x,y,r,k]of [[.07,92,16,1],[.2,54,11,1],[.6,46,11,1],[.9,120,18,1],[.9,168,7,0]])pingos.push([x,mx[1][1],y*S,r,k,-1])}
   for(const[x,y,r]of [[.17,-44,12],[.30,-66,6],[.83,-40,15],[.70,-64,6]])pingos.push([x,mx[2][0],y*S,r,0,-1])},
  // posição na tela -> posição na página
  local(cx,cy){const r=en.getBoundingClientRect();return[(cx-r.left)*W/r.width,(cy-r.top)*W/r.width]},
  move(cx,cy){const[x,y]=l.local(cx,cy);if(!ptr.on){const[b,s]=borda(y);ptr.x=x;ptr.y=dentro(y)?y:b-s*10;ptr.vx=ptr.vy=0}ptr.tx=x;ptr.ty=y;ptr.on=1},
  solta(){ptr.on=0},
  toca(cx,cy,f=1){const[x,y]=l.local(cx,cy),[E,s]=borda(y);ondas.unshift([x,y,6,f]);ondas.length=Math.min(ondas.length,NO);
   // gotas saltam da borda, mais altas quanto mais perto dela for o toque
   const perto=1-Math.abs(y-E)/(300*S);if(perto>0)for(let i=0;i<5&&gotas.length<7;i++)gotas.push({x:x+(Math.random()-.5)*50*S,y:E-s*6*S,s,E,vx:(Math.random()-.5)*300*S,vy:s*(110+Math.random()*330)*S*Math.max(.35,perto)*f,r:(4+Math.random()*7)*S,t:0})},
  estica(v){est.v+=v},
  passo(dt){
   // mola do dedo: atrasa e passa um pouco do ponto, como algo grosso; longe do líquido ele solta
   const[E,s]=borda(ptr.ty),fora=dentro(ptr.ty)?0:Math.abs(ptr.ty-E),l0=150*S,ty=fora>l0?E+s*l0:ptr.ty,perto=Math.max(0,1-Math.max(0,fora-l0)/(120*S));
   ptr.vx+=((ptr.tx-ptr.x)*90-ptr.vx*11)*dt;ptr.vy+=((ty-ptr.y)*90-ptr.vy*11)*dt;ptr.x+=ptr.vx*dt;ptr.y+=ptr.vy*dt;ptr.r+=(ptr.on*perto-ptr.r)*Math.min(1,dt*(ptr.on?7:3.2));
   const[e2,s2]=borda(ptr.y);ptr.a=dentro(ptr.y)&&Math.abs(ptr.y-e2)>40*S?ptr.y:e2-s2*40*S;
   for(const o of ondas){o[2]+=330*S*dt;o[3]*=Math.exp(-1.9*dt)}while(ondas.length&&ondas[ondas.length-1][3]<.02)ondas.pop();
   // embaixo do topo as gotas caem e encolhem; em cima do meio e do pé voltam para a poça
   for(let i=gotas.length-1;i>=0;i--){const o=gotas[i];o.t+=dt;o.vy+=dt*520*S;o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=1-dt*.8;if(o.t>2.2||(o.s<0&&o.vy>0&&o.y>o.E+30*S))gotas.splice(i,1)}
   est.v+=(-est.y*70-est.v*6)*dt;est.y=lim(-.35,.8,est.y+est.v*dt);
   const vx=lim(-1,1,ptr.vx/(1100*S))*ptr.r;est.vx+=((vx-est.x)*60-est.vx*6)*dt;est.x+=est.vx*dt},
  pinta(t,fixo){if(!u||!W||!VH||l.morto)return;
   const y0=lg.scrollTop,Q=Math.round(lim(0,H-CH,y0-(CH-VH)/2)),f=new Float32Array(NG*4),o4=new Float32Array(NO*4),bs=new Float32Array(NB*2),perto=y=>y>Q-260*S&&y<Q+CH+260*S;let n=0;
   cv.style.transform='translateY('+Q+'px)';
   mx.forEach((b,i)=>bs.set(b,i*2));
   for(const[i,[x,b,y,r,k,at]]of pingos.entries()){const m=fixo||at<0?1:io((t-.15-at*.12)/1.6),E=at<0?b:bs[1];if(!perto(E)||n>=NG)continue;
    const yy=E+y*m*(1+est.y*(k?1:1.25)*(y<0?-1:1))+(k?5:7)*Math.sin(t*.7+i*1.7);f.set([x*W+(k?0:4*Math.sin(t*.8+i)),k?E-30*S:yy,yy,r*S*(k?1:m)],n++*4)}
   // gotas espalhadas na cena do celular: estão presas à página, então sobem junto com o dedo e mostram que ela está rolando
   if(cenaL){const a=cenaL.offsetTop,h=cenaL.offsetHeight,de=W>H1()?.5:0;SOBE.forEach(([x,r],i)=>{const y=a+h*(.1+.86*i/(SOBE.length-1));if(n<NG&&y>y0-90*S&&y<y0+VH+90*S)f.set([(de+(1-de)*x)*W+5*Math.sin(t*.8+i*2),y,y,r*S],n++*4)})}
   for(const o of gotas)if(n<NG&&perto(o.y))f.set([o.x,o.y,o.y,o.r*Math.min(1,(2.2-o.t)*2)],n++*4);
   ondas.forEach((o,i)=>o4.set(o,i*4));
   // poça atrás do celular que gira: cresce quando ele chega
   let z=[0,0,0,0];if(giro){const r=giro.getBoundingClientRect(),a=en.getBoundingClientRect();if(r.bottom>-VH*.4&&r.top<VH*1.4){const c=.55+.45*macio((VH-r.top)/(VH*.7));z=[r.left-a.left+r.width/2,r.top-a.top+r.height*.52,Math.min(r.width*.86,W*.47)*c,r.height*.47*c]}}
   const[c,k]=u,m=[ptr.x,ptr.y,ptr.r>.02?(26+16*ptr.r)*S*ptr.r:0,ptr.r];
   g.useProgram(feito[0]);g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(0,0,FW,FH);g.uniform2f(c.R,FW,FH);g.uniform2f(c.L,W,CH);g.uniform1f(c.T,t);g.uniform1f(c.S,S);g.uniform1f(c.Q,Q);g.uniform1f(c.W,W);g.uniform1f(c.K,ptr.a);g.uniform1f(c.V,est.x);g.uniform1i(c.N,n);
   g.uniform2fv(c.B,bs);g.uniform4fv(c.G,f);g.uniform4fv(c.O,o4);g.uniform4fv(c.Z,z);g.uniform4fv(c.M,m);g.drawArrays(g.TRIANGLES,0,3);
   g.useProgram(feito[1]);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,cv.width,cv.height);g.uniform2f(k.R,cv.width,cv.height);g.uniform2f(k.L,W,CH);g.uniform1f(k.D,D);g.uniform1f(k.T,t);g.uniform1f(k.S,S);g.uniform1f(k.Q,Q);g.uniform1f(k.W,W);g.uniform1f(k.E,mx[0][1]);g.uniform1f(k.H,H);g.uniform1f(k.P,W/FW);
   g.uniform3fv(k.A,cor[0]);g.uniform3fv(k.Bc,cor[1]);g.uniform3fv(k.C,cor[2]);g.uniform4fv(k.M,m);g.drawArrays(g.TRIANGLES,0,3)}};
 cv.addEventListener('webglcontextlost',desiste);
 new ResizeObserver(()=>{l.mede();if(cor)l.pinta(calmo.matches?5:(performance.now()-tl)/1000,calmo.matches)}).observe(en);return l}

/* Celulares em 3D: a espessura são camadas empilhadas; o giro vem da rolagem e, no computador, também do mouse.
   Os que dão a volta inteira ganham costas laranja com a logo e laterais (.en-lado), senão sumiriam quando vistos de lado */
for(const p of en.querySelectorAll('.en-p3')){const a=p.querySelector('.en-apar'),volta=p.id==='en-giro'||p.hasAttribute('data-gira'),e=document.createElement('div');e.className='en-esp';for(let i=0;i<9;i++)e.append(document.createElement('i'));
 if(volta){for(const[d,c]of[[0,1],[.1,.565],[.32,.267],[1,0]])for(const l of['left','right']){const f=document.createElement('b');f.className=d?'en-lado en-miolo':'en-lado';f.style[l]=`calc(var(--raio)*${d} - ${d?14.5:16.5}px)`;f.style.top=f.style.bottom=`calc(var(--raio)*${c} - 1.5px)`;e.append(f)}
  const c=document.createElement('div');c.className='en-costas';c.innerHTML="<span><i></i><i></i></span><svg viewBox='281 210 532 564' aria-hidden='true'><path d='M347 276V708H503L747 412'/></svg>";e.append(c)}
 a.prepend(e);const b=document.createElement('div');b.className='en-brilho';a.append(b)}
const rato={x:0,y:0,sx:0,sy:0},heroi=$i('en-heroi'),cena=$i('en-cena'),giro=$i('en-giro'),gira=[...en.querySelectorAll('[data-gira]')],legs=cena?[...cena.querySelectorAll('.en-legs li')]:[],solt=cena?[...cena.querySelectorAll('.en-solto')]:[],fotos=giro?[...giro.querySelectorAll('img')]:[];const tits=cena?[...cena.querySelectorAll('.en-tits h2')]:[],trilho=cena?[...cena.querySelectorAll('.en-trilho i')]:[];let passoA=-1,frenteA=null,rola=-1,tA=0;
const vira=(p,x,y,z,dy=0)=>{const a=p.querySelector('.en-apar');a.style.transform=`translateY(${dy.toFixed(1)}px) rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg) rotateZ(${z.toFixed(2)}deg)`;a.style.setProperty('--br',((((y+180)%360+360)%360-180)*2.2).toFixed(1)+'%');
 // as lâminas de dentro só servem de perfil; fora disso cortariam a tela em faixas; de frente, as de fora também somem para não riscar os cartões
 const c=Math.abs(Math.cos(y*Math.PI/180)),f=c<.3?'perfil':c>.9?'frente':'';if(a.face!==f){a.face=f;a.classList.toggle('perfil',f==='perfil');a.classList.toggle('frente',f==='frente')}};
// ângulo do celular da cena: fica quase de frente em cada tela e dá uma volta inteira entre uma e outra; a tela troca quando ele está de costas
const LARG=.3,volta=p=>{const b=lim(1,2,Math.round(p)),d=(p-b)/LARG;if(Math.abs(d)<1)return 360*b-180+160*Math.sin(d*Math.PI/2);const k=Math.min(2,Math.floor(p)),i=k?k+LARG:0,f=k<2?k+1-LARG:3;return 360*k-20+40*(p-i)/(f-i)};
// celular fora da tela não ocupa a placa de vídeo
const p3=[...en.querySelectorAll('.en-p3')];
function cena3d(t){const VH=lg.clientHeight,parado=calmo.matches;for(const e of p3){const r=e.getBoundingClientRect(),b=r.bottom<-160||r.top>VH+160;if(e.longe!==b)e.classList.toggle('longe',e.longe=b)}rato.sx+=(rato.x-rato.sx)*.08;rato.sy+=(rato.y-rato.sy)*.08;
 if(heroi&&lg.scrollTop<VH*1.3){const s=lg.scrollTop/VH,b=parado?0:Math.sin(t*.9);vira(heroi,13-rato.sy*9-s*16+b*1.2,-27+rato.sx*16+s*26+b*2,7,b*5-s*30)}
 if(cena){const r=cena.getBoundingClientRect();if(r.bottom>-50&&r.top<VH){const alvoP=.25+2.5*lim(0,1,-r.top/Math.max(1,r.height-VH)),dt=lim(0,.1,t-tA);tA=t;
   // o giro tem peso: segue a rolagem com um pequeno atraso
   rola=parado||rola<0?alvoP:rola+(alvoP-rola)*(1-Math.exp(-dt*9));
   const p=rola,k=Math.floor(p),chega=macio(1-r.top/VH),ang=volta(p)-(1-chega)*200,frente=chega>.8&&Math.cos(ang*Math.PI/180)>.91;
   if(k!==passoA||frente!==frenteA){passoA=k;frenteA=frente;[...legs,...tits].forEach((e,i)=>e.classList.toggle('ve',i%3===k));fotos.forEach((e,i)=>e.classList.toggle('ve',i===k));solt.forEach((e,i)=>e.classList.toggle('ve',(frente||parado)&&(i>>1)===k))}
   // título e legenda sobem com a rolagem o tempo todo: um sai por cima enquanto o próximo chega por baixo
   const anda=(e,i,curto,longo)=>{const d=p-i-.5,m=Math.max(0,Math.abs(d)-.25)/.25;if(parado){e.style.transform=e.style.opacity='';return}e.style.opacity=lim(0,1,1.25-m*1.35).toFixed(3);e.style.transform=`translateY(${(-(d*curto+Math.sign(d)*m*longo)*VH).toFixed(1)}px)`};
   tits.forEach((e,i)=>anda(e,i,.1,.14));legs.forEach((e,i)=>anda(e,i,.1,.12));
   trilho.forEach((e,i)=>{e.style.transform=`scaleY(${lim(0,1,i===0?(p-.25)/.75:i===2?(p-2)/.75:p-i).toFixed(3)})`});
   vira(giro,parado?6:7+(1-chega)*16-rato.sy*6,parado?-16:ang+rato.sx*12,parado?2:-2.5,parado?0:(1-chega)*60+Math.sin(t)*4)}else rola=-1}
 for(const e of gira){const r=e.getBoundingClientRect();if(r.bottom>-80&&r.top<VH+80){const p=lim(-1,1,(r.top+r.height/2-VH/2)/(VH*.75));vira(e,parado?6:8+p*20-rato.sy*6,parado?18:24+p*-34-200*macio((p-.05)/.7)+rato.sx*12,-3,parado?0:Math.sin(t*.9)*4)}}}
/* o que vai surgindo na rolagem */
const apar=[...en.querySelectorAll('[data-ap]')];
if(!calmo.matches&&'IntersectionObserver'in window){en.classList.add('surge');const ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ve');ob.unobserve(e.target)}}),{root:lg,rootMargin:'0px 0px -12% 0px'});apar.forEach(e=>ob.observe(e))}

let t0=0,ult=0,raf=0,pronto=false,lentos=0,vistos=0,tl=0,mexeu=0;
function quadro(n){raf=0;if(!aberta()||calmo.matches)return;raf=requestAnimationFrame(quadro);const ms=n-ult,ocioso=n-mexeu>1200;
 // com a página parada, metade dos quadros basta para o líquido respirar
 if(ms<(ocioso?28:12))return;ult=n;
 const dt=Math.min(.033,ms/1000),t=(n-t0)/1000;cena3d(t);if(!liq||liq.morto||!liq.pronto)return;
 if(!tl)tl=n;
 // aparelho lento: baixa a resolução do líquido, que é macio e quase não mostra a diferença
 // quadro de quase 1 s é a janela coberta por outra, não lentidão
 if(n-tl>900&&ms<800&&!leve){vistos++;if(ms>(ocioso?48:30))lentos++;if(lentos>=10){if(qual>.45){qual*=.7;liq.mede()}else leve=true;vistos=lentos=0}else if(vistos>=40)vistos=lentos=0}
 if(leve&&n-mexeu>400&&vistos)return;if(leve)vistos=1;
 if(alvo)for(let i=0;i<3;i++)for(let k=0;k<3;k++)cor[i][k]+=(alvo[i][k]-cor[i][k])*Math.min(1,dt*5);
 liq.passo(dt);liq.pinta((n-tl)/1000)}
const parada=()=>{cena3d(0);if(!liq||liq.morto)return;if(liq.pronto)liq.pinta(5,true);else if(!liq.morto)setTimeout(parada,60)};
// no fim da página, o que aparece atrás da barra do navegador também fica na cor do líquido
const fim=()=>document.documentElement.classList.toggle('en-pe',aberta()&&lg.scrollTop+lg.clientHeight>lg.scrollHeight-60);
function liga(){fim();const tc=document.querySelector('meta[name=theme-color]');
 if(!aberta()){if(pronto&&typeof applyPrefs==='function')applyPrefs();return}
 lerCor();if(tc)tc.setAttribute('content',getComputedStyle(lg).getPropertyValue('--l1').trim());if(raf)return;
 t0=ult=performance.now();mexeu=t0+2500;if(!pronto){pronto=true;liq=monta()}
 if(calmo.matches)parada();else raf=requestAnimationFrame(quadro)}
new MutationObserver(liga).observe(lg,{attributes:true,attributeFilter:['class']});calmo.addEventListener('change',liga);
/* dedo e mouse: só escuta (passivo), sem atrapalhar a rolagem nem os botões */
const op={passive:true},segue=(x,y)=>{mexeu=performance.now();if(liq)liq.move(x,y)},larga=()=>{rato.x=rato.y=0;if(liq)liq.solta()};
lg.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){segue(e.clientX,e.clientY);rato.x=e.clientX/innerWidth*2-1;rato.y=e.clientY/innerHeight*2-1}},op);
lg.addEventListener('pointerleave',larga,op);
lg.addEventListener('pointerdown',e=>{if(calmo.matches||!liq)return;segue(e.clientX,e.clientY);liq.toca(e.clientX,e.clientY)},op);
lg.addEventListener('touchmove',e=>{const t=e.touches[0];if(t)segue(t.clientX,t.clientY)},op);
for(const n of ['touchend','touchcancel'])lg.addEventListener(n,larga,op);
let sy=0;lg.addEventListener('scroll',()=>{mexeu=performance.now();fim();const d=lg.scrollTop-sy;sy=lg.scrollTop;if(calmo.matches)return parada();if(liq)liq.estica(lim(-1.6,1.6,-d*.05))},op);
// trocar a cor muda o líquido e solta uma onda dali
new MutationObserver(()=>{if(!aberta())return;lerCor();const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.setAttribute('content',getComputedStyle(lg).getPropertyValue('--l1').trim());if(calmo.matches)parada()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-acc']});
// o botão do fim da página é o mesmo do topo
const b1=$i('g-login'),b2=$i('g-login2');if(b1&&b2)b2.addEventListener('click',()=>b1.click());
liga();

/* Experimente: a pessoa escreve (ou dita pelo teclado) uma frase e o Léo entende na hora, com as mesmas regras do app.
   Nada é guardado: o cartão é só demonstração. */
const f=$i('en-exp'),x=$i('en-frase'),cart=$i('en-cart');
// em inglês (teste/en/) quem lê a frase é o leo-en.js e a hora sai com AM e PM
const EN=document.documentElement.lang==='en',le=EN?window.leoParseEn:typeof leoParse==='function'&&leoParse;
if(f&&x&&cart&&le){
 const DIA=EN?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']:['domingo','segunda','terça','quarta','quinta','sexta','sábado'],[HOJE,AMANHA,MAIS]=EN?['Today','Tomorrow','more']:['Hoje','Amanhã','mais'],
  hora=h=>{if(!EN)return h.replace(/^0/,'');const[a,b]=h.split(':');return(a%12||12)+':'+b+(a%24<12?'\u00a0AM':'\u00a0PM')},ex=EN?['dentist tomorrow at 9am','call Mom today at 7pm','gym on Monday at 7am','lunch with Mia Saturday at 12:30']:['dentista amanhã às 9h','ligar pra mãe hoje às 19h','academia segunda às 7h','almoço com a Bia sábado 12h30'];let i=0,mexeu=false,tm=0;
 const mostra=t=>{let e=null,mais=0,pg=null;try{pg=!EN&&typeof leoPergunta==='function'&&leoPergunta(t);const L=le(t,new Date());e=L[0];mais=L.length-1}catch{}if(pg&&e){e={t:'Boa pergunta!',d:pg.dias&&pg.dias[0]||e.d,h:''};mais=0}if(!e||!e.t)return false;
  const d=new Date(e.d+'T12:00'),hj=new Date();hj.setHours(12,0,0,0);const n=Math.round((d-hj)/864e5),q=n===0?HOJE:n===1?AMANHA:DIA[d.getDay()][0].toUpperCase()+DIA[d.getDay()].slice(1);
  $i('en-ds').textContent=DIA[d.getDay()].slice(0,3);$i('en-dn').textContent=d.getDate();$i('en-t').textContent=e.t;$i('en-q').textContent=pg?'Entre e o Léo olha a sua agenda':q+(e.h?', '+hora(e.h):'')+(mais>0?(EN?' (and ':' (e ')+(EN?mais+' '+MAIS:MAIS+' '+mais)+')':'');return true};
 const cai=()=>{cart.classList.remove('cai');void cart.offsetWidth;cart.classList.add('cai');const r=cart.getBoundingClientRect();if(!calmo.matches&&liq)liq.toca(r.left+r.width*.7,r.top+10,.8)};
 const exemplo=()=>{x.value=ex[i%ex.length];mostra(x.value)};exemplo();
 // até a pessoa mexer, os exemplos se revezam sozinhos
 const digita=()=>{if(mexeu||!aberta()||document.hidden||calmo.matches||lg.scrollTop>lg.clientHeight*.8){if(!mexeu)tm=setTimeout(digita,1500);return}
  const alvoT=ex[++i%ex.length];let k=0;x.value='';const letra=()=>{if(mexeu)return;x.value=alvoT.slice(0,++k);if(k<alvoT.length)tm=setTimeout(letra,42);else tm=setTimeout(()=>{if(mexeu)return;mostra(alvoT);cai();tm=setTimeout(digita,5200)},350)};letra()};
 tm=setTimeout(digita,7500);
 const para=()=>{if(mexeu)return;mexeu=true;clearTimeout(tm);x.value=''};
 x.addEventListener('focus',para);
 f.addEventListener('submit',e=>{e.preventDefault();const t=x.value.trim();if(!t){x.focus();return}mexeu=true;clearTimeout(tm);if(mostra(t)){cai();x.blur()}});
}
})();
/* "Instalar no celular" no menu abre a página com o passo a passo */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-inst]');if(b)location.href='instalar.html'});
