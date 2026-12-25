// Líquido laranja da marca. Um canvas por elemento [data-liq]; "topo" escorre de cima, "pe" sobe de baixo.
(()=>{
const FS=`precision highp float;uniform vec2 R;uniform float D,T,E,S,F,N;uniform vec4 G[10];uniform vec4 B;
float smi(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float cap(vec2 p,vec2 a,vec2 b,float r1,float r2){vec2 q=p-a,e=b-a;float h=clamp(dot(q,e)/max(dot(e,e),1.),0.,1.);return length(q-e*h)-mix(r1,r2,h);}
float ds(vec2 p){
 float w=p.x/S,b=E+S*(17.*sin(w*.0115+1.1+T*.5)+9.*sin(w*.026-T*.7)+4.*sin(w*.047+T*.9));
 float d=(p.y-b)*.88;if(B.w>0.){vec2 q=(p-B.xy)/vec2(B.z,B.w);float an=atan(q.y,q.x);d=(length(q)-1.-.055*sin(an*3.+T)-.035*sin(an*5.-T*1.7))*min(B.z,B.w);}
 for(int i=0;i<10;i++){if(float(i)>=N)break;vec4 g=G[i];
  if(g.w>0.)d=smi(d,cap(p,vec2(g.x,E-30.*S),vec2(g.x,g.y),g.z*.8,g.z),58.*S);
  else d=smi(d,length((p-g.xy)*vec2(1.,.9))-g.z,30.*S);}
 return d;}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;float H=R.y/D,W=R.x/D;if(F>.5)p.y=H-p.y;
 float d=ds(p);float a=clamp(.5-d*D/1.3,0.,1.);
 float sh=.17*exp(-max(ds(p-vec2(0.,F>.5?-4.:9.)*S),0.)/(9.*S))*(1.-a);if(F>.5)sh*=.4;
 if(a<=0.&&sh<.004){gl_FragColor=vec4(0.);return;}
 vec2 e=vec2(1.2,0.);vec2 n=vec2(ds(p+e.xy)-d,ds(p+e.yx)-d)/1.2;if(F>.5)n.y=-n.y;
 float t=clamp(p.x/W*.34+(F>.5?1.-p.y/max(E,1.)*.6:p.y/max(E,1.)*.72),0.,1.);
 vec3 c=t<.45?mix(vec3(1.,.60,.13),vec3(1.,.42,.09),t/.45):mix(vec3(1.,.42,.09),vec3(.965,.27,.12),(t-.45)/.55);
 vec2 q=p/S+34.*vec2(sin(p.y/S*.011+T*.5),sin(p.x/S*.010-T*.4));
 float v=sin(q.x*.0125+sin(q.y*.0098+T*.35)*2.1+T*.25)*sin(q.y*.0092-T*.2+sin(q.x*.0085)*1.7);
 c+=vec3(.10,.17,.07)*smoothstep(.2,.95,v);c-=vec3(.02,.075,.04)*smoothstep(.2,.95,-v);
 float u=clamp(-d/(17.*S),0.,1.),bev=(1.-u)*(1.-u),L=dot(n,vec2(-.5,-.866));
 c+=vec3(1.,.88,.66)*bev*max(L,0.)*.62;c-=vec3(.24,.17,.02)*bev*max(-L,0.)*.62;
 c+=vec3(1.,.9,.8)*smoothstep(9.*S,3.*S,abs(d+9.*S))*pow(max(L,0.),3.)*.55;
 // reflexo fino na borda de baixo, como verniz
 c+=vec3(1.,.72,.45)*smoothstep(3.2*S,.6*S,abs(d+5.*S))*pow(max(-L,0.),2.)*.42;
 gl_FragColor=vec4(clamp(c,0.,1.)*a+vec3(.80,.24,.06)*sh,a+sh);}`;
const parado=matchMedia('(prefers-reduced-motion: reduce)').matches||/parado/.test(location.search);
const io=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),4);
document.querySelectorAll('[data-liq]').forEach(el=>{
 const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');el.prepend(cv);
 const g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!g){el.classList.add('sem-gl');return}
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x},pr=g.createProgram();
 g.attachShader(pr,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);g.useProgram(pr);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const U=n=>g.getUniformLocation(pr,n),u={};for(const n of 'RDTESFNGB')u[n]=U(n);
 const pe=el.dataset.liq==='pe';let W,H,D,vis=true,t0=performance.now();
 const med=()=>{const r=el.getBoundingClientRect();W=r.width;H=r.height+(pe?0:0);D=Math.min(devicePixelRatio||1,3);cv.width=Math.round(W*D);cv.height=Math.round(H*D);if(parado)pinta(parseFloat(getComputedStyle(el).getPropertyValue('--t'))||5)};
 function pinta(t){const cs=getComputedStyle(el),E0=parseFloat(cs.getPropertyValue('--borda'))/100*H,S=Math.min(1.7,Math.max(.8,W/430)),q=parado||pe?1:io(t/1.5),E=E0*q-60*(1-q);
  // [x%, quanto desce, raio, preso?]
  const P=(el.dataset.liq==='bola'?[]:pe?[[.17,44,12,0],[.30,66,6,0],[.83,40,15,0],[.70,64,6,0]]:(cs.getPropertyValue('--pingos')||'').split(',').map(s=>s.trim().split(/\s+/).map(Number))).filter(a=>a.length===4&&(pe||a[3]||H>780));
  const f=new Float32Array(40);P.forEach(([x,y,r,k],i)=>{const m=parado?1:io((t-.7-i*.12)/1.6);f.set([x*W+(k?0:4*Math.sin(t*.8+i)),E+(y*m+(k?5:7)*Math.sin(t*.7+i*1.7))*(pe?S:Math.min(S,H/860)),r*S*(k?1:m),k],i*4)});
  g.viewport(0,0,cv.width,cv.height);g.uniform2f(u.R,cv.width,cv.height);g.uniform1f(u.D,D);g.uniform1f(u.T,t);g.uniform1f(u.E,E);g.uniform1f(u.S,S);g.uniform1f(u.F,pe?1:0);g.uniform1f(u.N,P.length);
  const bo=(cs.getPropertyValue('--bola')||'').trim().split(/\s+/).map(Number),go=(cs.getPropertyValue('--gotas')||'').split(',').map(q=>q.trim().split(/\s+/).map(Number)).filter(a=>a.length===3);let n=P.length;
  for(const[x,y,z]of go)if(n<10)f.set([x*W,y*H,z*S,0],4*n++);g.uniform1f(u.N,n);
  if(bo.length===4){g.uniform4f(u.B,bo[0]*W,bo[1]*H,bo[2]*W,bo[3]*H);g.uniform1f(u.E,H*1.05)}else g.uniform4f(u.B,0,0,0,0);g.uniform4fv(u.G,f);g.drawArrays(g.TRIANGLES,0,3)}
 new ResizeObserver(med).observe(el);med();
 if(!parado){new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(el);let u2=0;const f=n=>{if(vis&&n-u2>30){u2=n;pinta((n-t0)/1000)}requestAnimationFrame(f)};requestAnimationFrame(f)}
});
if(parado)document.documentElement.classList.add('parado');
})();
