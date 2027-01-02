/* ===== Papel de parede: a agenda do mês na tela de bloqueio =====
   A imagem é desenhada no aparelho, no tamanho da tela dele, e só sai quando a pessoa salva.
   Os nomes dos compromissos ficam fora até a pessoa pedir: a tela de bloqueio qualquer um vê. */
(()=>{
const F="'Inter Display',Inter,system-ui,sans-serif",COR={
 laranja:{f:'#FF6A30',a:['rgba(255,194,58,1)','rgba(255,194,58,0)'],b:['rgba(238,47,92,1)','rgba(238,47,92,0)'],t:'#fff',s:'rgba(255,255,255,.86)',c:'rgba(150,25,20,.2)',m:['#fff','#fff'],mt:'#c8330f',an:'#fff'},
 noite:{f:'#0c0f1c',a:['rgba(255,106,48,.62)','rgba(255,106,48,0)'],b:['rgba(238,47,92,.42)','rgba(238,47,92,0)'],t:'#fff',s:'rgba(255,255,255,.72)',c:'rgba(255,255,255,.08)',m:['#ffb547','#ff5a3c'],mt:'#2b0f06',an:'#ffa25c'},
 claro:{f:'#faf6f2',a:['rgba(255,181,71,.55)','rgba(255,181,71,0)'],b:['rgba(255,90,60,.34)','rgba(255,90,60,0)'],t:'#14161f',s:'#4b5060',c:'rgba(255,255,255,.66)',m:['#ffb547','#ff5a3c'],mt:'#2b0f06',an:'#d8431c'}};
let qual='mes',cor='laranja',nomes=false,arq=null,url='',vez=0;
/* tela em pé, no tamanho real do aparelho; no computador, o de um celular comum */
function tam(){const r=Math.min(devicePixelRatio||1,4),a=Math.min(screen.width,screen.height)*r,b=Math.max(screen.width,screen.height)*r;
 return matchMedia('(pointer:coarse)').matches&&b/a>1.5&&b/a<2.5&&a>=700?[Math.round(a),Math.round(b)]:[1179,2556]}
const chave=(y,m,d)=>y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
const svg=s=>{const e=h('span','ico');e.innerHTML="<svg viewBox='0 0 24 24' aria-hidden='true'>"+s+'</svg>';return e};
/* só o que foge da rotina: o que é de toda semana ou de meta marcaria todos os dias */
const fora=k=>evOn(k).filter(e=>!e.w&&!e.g&&!(e.cd&&e.cd<7));
function doMes(y,m){const n=new Date(y,m+1,0).getDate(),D=[];for(let d=1;d<=n;d++){const k=chave(y,m,d);D.push({d,k,c:fora(k).length,f:ferDia(k).filter(x=>x.k==='n')})}return D}
const meses=()=>{const a=new Date(),b=new Date(a.getFullYear(),a.getMonth()+1,1);return{mes:[a.getFullYear(),a.getMonth()],prox:[b.getFullYear(),b.getMonth()],ano:[b.getFullYear()]}};
function lista(D){const hj=ymd(new Date()),L=[];for(const x of D){if(x.k<hj)continue;for(const f of x.f)L.push([x.d,f.t,'']);if(nomes&&x.c)for(const e of fora(x.k).sort((a,b)=>a.s-b.s))L.push([x.d,e.t,e.s==null||e.dia?'':fm(e.s)])}return L}
function corta(c,t,w){if(c.measureText(t).width<=w)return t;while(t.length>1&&c.measureText(t+'…').width>w)t=t.slice(0,-1);return t.trimEnd()+'…'}
async function desenha(W,H){
 try{await Promise.all(['700','600','500'].map(p=>document.fonts.load(p+" 60px 'Inter Display'")))}catch{}
 const K=COR[cor],u=W/1080,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.scale(u,u);const h=H/u,X=76,w=1080-2*X;
 c.fillStyle=K.f;c.fillRect(0,0,1080,h);
 for(const[x,y,r,g]of[[1000,h*.06,1150,K.a],[40,h*1.02,1350,K.b]]){const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,g[0]);q.addColorStop(1,g[1]);c.fillStyle=q;c.fillRect(0,0,1080,h)}
 const txt=(t,x,y,z,p,k,al='left')=>{c.font=p+' '+z+'px '+F;c.fillStyle=k;c.textAlign=al;c.fillText(t,x,y)},
  marca=(x,y,r)=>{const g=c.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,K.m[0]);g.addColorStop(1,K.m[1]);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()},
  anel=(x,y,r,l)=>{c.strokeStyle=K.an;c.lineWidth=l;c.beginPath();c.arc(x,y,r,0,7);c.stroke()};
 /* o relógio fica em cima e os atalhos da tela de bloqueio embaixo: o desenho mora no meio */
 const topo=h*.325,fim=h*.875,M=meses()[qual];
 if(qual==='ano'){const y=M[0],g=36,cw=(w-2*g)/3,ch=(fim-topo-130)/4;txt(String(y),X,topo+78,104,700,K.t);
  for(let m=0;m<12;m++){const x0=X+(m%3)*(cw+g),y0=topo+130+Math.floor(m/3)*ch,q=cw/7,l=Math.min(36,(ch-74)/6),D=doMes(y,m),s=new Date(y,m,1).getDay();
   txt(cap(MES[m]),x0+6,y0+32,31,700,K.t);for(const a of D){const i=s+a.d-1,x=x0+(i%7+.5)*q,yy=y0+68+Math.floor(i/7)*l;if(a.c)marca(x,yy-7.5,16.5);else if(a.f.length)anel(x,yy-7.5,15.5,2.6);txt(a.d,x,yy,21.5,a.c||a.f.length?700:500,a.c?K.mt:K.t,'center')}}}
 else{const[y,m]=M,D=doMes(y,m),s=new Date(y,m,1).getDay(),lin=Math.ceil((s+D.length)/7),L=lista(D),rh=Math.min(112,(fim-topo-270)/lin),alt=rh*lin+118;
  txt(cap(MES[m]),X+4,topo+78,112,700,K.t);txt(y,1080-X-4,topo+78,46,600,K.s,'right');
  const y0=topo+128;c.fillStyle=K.c;c.beginPath();c.roundRect(X,y0,w,alt,60);c.fill();const q=(w-44)/7;
  ['D','S','T','Q','Q','S','S'].forEach((l,i)=>txt(l,X+22+(i+.5)*q,y0+68,31,600,K.s,'center'));
  for(const a of D){const i=s+a.d-1,x=X+22+(i%7+.5)*q,yy=y0+100+(Math.floor(i/7)+.5)*rh,r=Math.min(46,rh*.43);if(a.c)marca(x,yy,r);if(a.f.length)anel(x,yy,a.c?r+6:r-2,4.5);txt(a.d,x,yy+15,43,a.c||a.f.length?700:600,a.c?K.mt:K.t,'center')}
  /* embaixo, só o que couber inteiro antes dos atalhos */
  let yy=y0+alt+70;const cabe=Math.max(0,Math.floor((fim+24-yy)/66)+1),V=L.length>cabe?L.slice(0,Math.max(0,cabe-1)):L;
  for(const[d,t,hr]of V){txt(d,X+60,yy,41,700,K.t,'center');c.font='600 39px '+F;let lg=w-116;if(hr){txt(hr,1080-X-10,yy,37,600,K.s,'right');lg-=130}c.font='600 39px '+F;txt(corta(c,t,lg),X+112,yy,39,600,K.t);yy+=66}
  if(V.length<L.length&&cabe)txt('e mais '+(L.length-V.length),X+112,yy,37,500,K.s)}
 return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error('imagem')),'image/png'))}

/* ===== folha ===== */
const S=h('div','sh');S.id='sh-pp';const pan=h('div','pan gi pp-f'),pc=h('div','pan-sc'),tt=h('h2',0,'Papel de parede');tt.id='pp-t';pan.setAttribute('role','dialog');pan.setAttribute('aria-labelledby','pp-t');
const cel=h('div','pp-cel'),im=h('img');im.id='pp-im';im.alt='';const rel=h('div','pp-rel');rel.setAttribute('aria-hidden','true');rel.append(h('small'),h('b'));cel.append(im,rel);
const seg=h('div','seg pp-seg'),sw=h('div','sw pp-sw'),lab=h('label','pp-n'),tg=h('input','tg'),ok=h('button','btn pri','Salvar imagem'),no=h('button','btn ghost','Fechar'),qb=h('div','qb'),dica=h('p','pp-d');
seg.setAttribute('role','group');seg.setAttribute('aria-label','O que mostrar');sw.setAttribute('role','group');sw.setAttribute('aria-label','Cor');tg.type='checkbox';tg.id='pp-nm';ok.id='pp-ok';no.id='pp-no';ok.type=no.type='button';lab.append(h('span',0,'Mostrar nomes'),tg);qb.append(ok,no);
for(const k of['mes','prox','ano']){const b=h('button');b.type='button';b.dataset.q=k;b.onclick=()=>{qual=k;pinta()};seg.append(b)}
for(const[k,n]of[['laranja','Laranja'],['noite','Noite'],['claro','Claro']]){const b=h('button','pp-'+k);b.type='button';b.dataset.c=k;b.setAttribute('aria-label',n);b.onclick=()=>{cor=k;pinta()};sw.append(b)}
const lin=h('div','pp-l');lin.append(sw,lab);pc.append(h('div','grab'),tt,h('p','gi-p','Os seus dias marcados na tela de bloqueio do celular.'),cel,seg,lin,dica,qb);pan.append(pc);S.append(pan);document.body.insertBefore(S,$('#toast').parentNode===document.body?$('#toast'):null);
const fecha=()=>S.classList.remove('on'),pode=()=>{try{return!!(navigator.canShare&&navigator.canShare({files:[arq]}))}catch{return false}};
async function pinta(){const n=++vez,M=meses(),d=new Date();[...seg.children].forEach(b=>{b.textContent=b.dataset.q==='ano'?M.ano[0]:cap(MES[M[b.dataset.q][1]]);b.setAttribute('aria-pressed',b.dataset.q===qual)});[...sw.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cor));
 tg.checked=nomes&&qual!=='ano';tg.disabled=qual==='ano';lab.classList.toggle('off',qual==='ano');rel.className='pp-rel '+cor;rel.firstChild.textContent=cap(d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}));rel.lastChild.textContent=fm(d.getHours()*60+d.getMinutes());ok.disabled=true;
 try{const[W,H]=tam(),b=await desenha(W,H);if(n!==vez)return;arq=new File([b],'papel-de-parede-leo.png',{type:'image/png'});if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);im.src=url;cel.style.aspectRatio=W+'/'+H;im.alt='Papel de parede de '+(qual==='ano'?M.ano[0]:MES[M[qual][1]])+' com os seus dias marcados';ok.disabled=false;
  dica.textContent='Depois, abra a imagem nas fotos e use como papel de parede. Se a agenda mudar, salve outra.'}catch{if(n===vez)toast('Não consegui montar a imagem agora')}}
function abre(){$('#dw').classList.remove('on');nomes=false;qual=new Date().getDate()>24?'prox':'mes';S.classList.add('on');pinta()}
tg.onchange=()=>{nomes=tg.checked;pinta()};no.onclick=fecha;S.onclick=e=>{if(e.target===S)fecha()};
addEventListener('keydown',e=>{if(e.key!=='Escape'||!S.classList.contains('on'))return;e.stopPropagation();e.preventDefault();fecha()},true);
ok.onclick=async()=>{if(!arq)return;if(matchMedia('(pointer:coarse)').matches&&pode()){try{await navigator.share({files:[arq]})}catch(e){if(e&&e.name!=='AbortError')toast('Não consegui abrir o compartilhamento agora')}return}
 const a=h('a');a.href=url;a.download=arq.name;document.body.append(a);a.click();a.remove();fecha();toast('Imagem salva')};
if(pmTem()){const b=h('button');b.id='pp-menu';b.append(svg("<rect x='6.5' y='2.5' width='11' height='19' rx='3'/><path d='M9.5 10.5h5M9.5 13.5h5M9.5 16.5h2.5'/>"),document.createTextNode('Papel de parede'));b.onclick=abre;$('#dw [data-go=dash]').after(b)}
})();
