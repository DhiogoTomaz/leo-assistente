/* Logo animada do login: o L se desenha, o check sobe, o ícone dá um pulo e vira a palavra "Léo".
   O SVG já vem no estado final (palavra completa); sem animação (reduced motion) ele fica assim. */
(function(){
 const s=document.getElementById('lgm');if(!s)return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const $i=id=>document.getElementById(id),L=$i('lgm-l'),C=$i('lgm-c'),K=$i('lgm-k'),E=$i('lgm-e'),A=$i('lgm-a'),O=$i('lgm-o');
 // ícone (centro óptico, espaço 1024) colocado no meio da caixa da palavra
 const CX=534.5,CY=445,k=.94,ic=([x,y])=>[CX+(x-512)*k,CY+(y-512)*k];
 const iL=[[347,276],[347,708],[503,708]].map(ic),iC=[[503,708],[747,412]].map(ic),iW=132*k;
 const wL=[[100,190],[100,700],[205,700]],wC=[[205,700],[355,518]],wW=64;
 const lerp=(a,b,t)=>a+(b-a)*t,cl=t=>t<0?0:t>1?1:t,io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3),
  seg=(t,a,b)=>cl((t-a)/(b-a)),pts=(A,B,t)=>A.map((p,i)=>[lerp(p[0],B[i][0],t),lerp(p[1],B[i][1],t)]),
  d=P=>'M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L'),
  dash=(el,v)=>{el.setAttribute('stroke-dasharray','1 2');el.setAttribute('stroke-dashoffset',String(1-v));el.setAttribute('opacity',v>0?'1':'0')};
 const T=3200;let t0=0,raf=0;
 function frame(now){
  if(!t0)t0=now;const ms=now-t0;
  const dl=io(seg(ms,150,750)),dc=out(seg(ms,800,1120)),m=io(seg(ms,1650,2350));
  const pop=ms<1120?1:ms<1450?1+.07*Math.sin(Math.PI*seg(ms,1120,1450)):1;
  L.setAttribute('d',d(pts(iL,wL,m)));C.setAttribute('d',d(pts(iC,wC,m)));
  const w=lerp(iW,wW,m);L.setAttribute('stroke-width',w.toFixed(1));C.setAttribute('stroke-width',w.toFixed(1));
  dash(L,dl);dash(C,dc);
  K.setAttribute('transform',pop===1?'':`translate(${CX} ${CY}) scale(${pop.toFixed(4)}) translate(${-CX} ${-CY})`);
  dash(E,out(seg(ms,2150,2700)));dash(O,out(seg(ms,2350,2950)));dash(A,out(seg(ms,2700,2950)));
  if(ms<T)raf=requestAnimationFrame(frame);else fim();
 }
 function fim(){cancelAnimationFrame(raf);[L,C,E,A,O].forEach(el=>{el.removeAttribute('stroke-dasharray');el.removeAttribute('stroke-dashoffset');el.removeAttribute('opacity')});
  L.setAttribute('d',d(wL));C.setAttribute('d',d(wC));L.setAttribute('stroke-width',wW);C.setAttribute('stroke-width',wW);K.removeAttribute('transform')}
 const lg=document.getElementById('login');
 if(!lg||!lg.classList.contains('on'))return;
 frame(performance.now());
 window.leoMarcaFim=fim;
})();
/* "Instalar no celular" no menu abre a página com o passo a passo */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-inst]');if(b)location.href='instalar.html'});
