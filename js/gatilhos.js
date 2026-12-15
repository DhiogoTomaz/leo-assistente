/* Momentos em que o Léo apresenta o Particular a quem usa o grátis, sem atrapalhar.
   - Um aviso dourado pequeno, embaixo, só na tela inicial e com nada aberto. Some sozinho em 30 s.
   - No máximo 1 aviso a cada 2 dias, nunca nos 2 primeiros dias de uso, e cada aviso no máximo 3 vezes
     (com 7 dias de intervalo). Tocou no X: aquele aviso não volta.
   - Depois de 5 dias de uso, uma apresentação do Particular, uma vez (no máximo 2, com 30 dias de intervalo).
   Quem assina, quem ainda não tem o status confirmado e o app das lojas nunca veem nada disso. */
const GT_K='leo-gatilho',GT_DIA=864e5;
function gtTudo(){try{const x=JSON.parse(localStorage.getItem(GT_K)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return{}}}
function gtMeu(){const x=gtTudo()[G.email||''];const m=x&&typeof x==='object'?x:{};return{u:Array.isArray(m.u)?m.u.filter(d=>typeof d==='string'&&LEO_DATA.test(d)).slice(-60):[],v:m.v&&typeof m.v==='object'?m.v:{},ult:+m.ult||0}}
function gtGrava(m){const x=gtTudo();x[G.email||'']=m;try{localStorage.setItem(GT_K,JSON.stringify(x))}catch{}}
function gtUso(){if(!G.email)return;const m=gtMeu(),k=ymd(new Date());if(!m.u.includes(k)){m.u.push(k);gtGrava(m)}}
function gtLivre(){return typeof ptAtivo==='function'&&ptAtivo()&&ptSabe()&&!ptTem()}
function gtCalmo(){return $('#home').classList.contains('on')&&!$('.sh.on')&&!$('#dw.on')&&!$('#al.on')&&!$('#ag.on')&&!$('#sh.on')&&!stack.length&&!document.hidden}
function gtPode(f,cd,max){const m=gtMeu(),v=m.v[f]||{},n=Date.now();return m.u.length>=3&&n-m.ult>=2*GT_DIA&&!v.x&&(+v.n||0)<(max||3)&&n-(+v.t||0)>=(cd||7)*GT_DIA}
function gtConta(f){const m=gtMeu(),v=m.v[f]||{};m.v[f]={n:(+v.n||0)+1,t:Date.now(),x:!!v.x};m.ult=Date.now();gtGrava(m)}
function gtNunca(f){const m=gtMeu(),v=m.v[f]||{};m.v[f]={n:+v.n||1,t:+v.t||Date.now(),x:true};gtGrava(m)}

let gtF='',gtT=0;
function gtMostra(f,tit,sub,cta,acao){const d=$('#pt-dica');gtF=f;$('#pd-t').textContent=tit;$('#pd-s').textContent=sub;$('#pd-go').textContent=cta;
 $('#pd-go').onclick=()=>{gtEsconde();acao()};d.hidden=false;requestAnimationFrame(()=>d.classList.add('on'));gtConta(f);clearTimeout(gtT);gtT=setTimeout(gtEsconde,30000)}
function gtEsconde(){const d=$('#pt-dica');d.classList.remove('on');clearTimeout(gtT);setTimeout(()=>{if(!d.classList.contains('on'))d.hidden=true},400)}

/* os momentos, do mais útil para o menos */
function gtMomentos(){const n=new Date(),hr=n.getHours(),k=ymd(n),T=(meta.tasks||[]).filter(x=>!x.ok),ehoje=evOn(k).filter(e=>e.h),planejou=ev.some(e=>e.d===k&&e.src==='plano');
 return[
  {f:'tour',ok:()=>gtMeu().u.length>=5,cd:30,max:2,vai:()=>{gtConta('tour');ptJanela('tour')}},
  {f:'plan',ok:()=>hr>=6&&hr<12&&T.length>=2&&!planejou,t:'Bom dia! Você tem '+plural(T.length,'tarefa solta','tarefas soltas')+'.',s:'Quer que eu encaixe no seu dia, com pausas?',c:'Planejar',a:()=>plAbrir()},
  {f:'foco',ok:()=>hr>=8&&hr<19&&ehoje.length>=5,t:'Dia cheio: '+plural(ehoje.length,'compromisso','compromissos')+' hoje.',s:'No Modo foco eu mostro só o que importa agora.',c:'Focar',a:()=>agAbrir('foco')},
  {f:'fech',ok:()=>hr>=(+P.fh||21)&&hr<24&&!ptConvite('fech'),t:'Quer fechar o dia comigo?',s:'2 minutos e amanhã já fica pronto.',c:'Ver',a:()=>ptJanela('fech')},
  {f:'metas',ok:()=>(meta.goals||[]).length===1&&typeof gStats==='function'&&gStats(meta.goals[0]).wk>=2,t:'Você está mandando bem na sua meta!',s:'No Particular, quantas metas quiser.',c:'Ver',a:()=>ptJanela('metas')}
 ]}
function gtChecar(){try{if(!gtLivre()||!gtCalmo()||!$('#pt-dica').hidden||($('#app-dica')&&!$('#app-dica').hidden))return;
 for(const x of gtMomentos()){if(!gtPode(x.f,x.cd,x.max)||!x.ok())continue;if(x.vai)x.vai();else gtMostra(x.f,x.t,x.s,x.c,x.a);return}}catch{}}

(function(){
 const d=$('#pt-dica');if(!d)return;
 $('#pd-x').addEventListener('click',()=>{if(gtF)gtNunca(gtF);gtEsconde()});
 swipeAway&&swipeAway(d,()=>gtEsconde());
 gtUso();setInterval(()=>{gtUso();gtChecar()},5*60000);
 addEventListener('load',()=>setTimeout(gtChecar,9000));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(gtChecar,4000)});
})();
