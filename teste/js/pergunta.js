/* "tô livre sábado?", "o que eu tenho amanhã?", "quando é o dentista?": pergunta não vira compromisso, o Léo responde.
   Tudo é lido da agenda que está no aparelho. Nada é gravado, e "Só anotar a frase" continua disponível. */
var LEO_PERG=(function(){var EU='(?:sera que\\s+)?(?:eu\\s+)?(?:ainda\\s+)?',TO='(?:to|tou|estou|vou estar|estarei|fico|vou ficar)',AG='(?:agenda|compromissos?|dia|semana|programacao)',ALG='(?:alguma coisa|algo|algum compromisso|alguma reuniao|algum evento|nada|compromissos?|coisa)';return{
 livre:new RegExp('^'+EU+'(?:'+TO+'\\s+(livre|disponivel|ocupad[oa])|tenho\\s+(?:(?:algum\\s+|um\\s+)?(?:tempo|horario|dia)s?)\\s+(livre)s?)\\b(.*)$'),
 livreF:new RegExp('^(.*?)\\s*,?\\s*'+EU+TO+'\\s+(livre|disponivel|ocupad[oa])$'),
 que:new RegExp('^(?:o\\s+)?que\\s+(?:e\\s+que\\s+)?(?:eu\\s+)?(?:tenho|tem|temos|vou ter|vai ter|esta marcado|ta marcado)\\b(?:\\s+(?:de\\s+)?(?:compromissos?|marcado|na agenda|na minha agenda|pra fazer|para fazer))*(.*)$'),
 alg:new RegExp('^'+EU+'(?:tenho|tem|vou ter)\\s+'+ALG+'\\b(?:\\s+(?:marcad[oa]s?|na agenda|na minha agenda|pra fazer|para fazer))*(.*)$'),
 minha:new RegExp('^(?:(?:qual|quais|como|mostra|mostrar|mostre|ver|abre|abrir|me mostra|me diz|me fala)\\s+)?(?:(?:e|sao|esta|estao|ta|tao|fica|ficou|vai ser)\\s+)?(?:a\\s+|o\\s+|os\\s+)?(?:minha|minhas|meu|meus)\\s+'+AG+'\\b(?:\\s+(?:de|da|do|para|pra|no|na|em)(?=\\s))?(.*)$'),
 prox:/^(?:(?:qual|quando)\s+(?:e\s+|vai ser\s+)?)?(?:o\s+)?(?:meu\s+)?proximo\s+(?:compromisso|evento|horario)$/,
 quando:/^(?:quando|(?:em\s+)?que\s+dia|(?:a\s+)?que\s+horas?|qual\s+(?:e\s+)?(?:o\s+|a\s+)?(?:dia|data|horario|hora)\s+d[aoe])\s+(?:(?:e|vai ser|sera|cai|comeca|fica|eu\s+tenho|tenho|tem|marquei|esta marcad[oa]|ta marcad[oa])\s+)?(.+)$/,
 verbo:/^(?:quando|(?:em\s+)?que\s+dia|(?:a\s+)?que\s+horas?)\s+(?:e|vai ser|sera|cai|comeca|fica|eu\s+tenho|tenho|tem|marquei|esta marcad[oa]|ta marcad[oa])\s/,
 tenho:/^(?:sera que\s+)?(?:eu\s+)?(?:ja\s+)?(?:tenho|tem|marquei)\s+(?!que\b|de\b)(.+)$/}})();
/* texto → {q:'livre'|'agenda'|'quando'|'prox', dias:[...], tipo, h, f, per, nome, neg} ou null quando não é pergunta */
function leoPergunta(text,now){now=now||new Date();text=String(text||'').trim();var int=/\?\s*$/.test(text),R=LEO_PERG,m,o=null;text=text.replace(/[?!.\s]+$/,'').replace(/^l[ée]o\s*,?\s+/i,'').replace(/\s+/g,' ');
 if(!text||text.length>90||/[;?!\n]/.test(text))return null;
 text=text.replace(/^(?:me diz|me fala|sabe)\s+(?:se\s+)?/i,'');var n=leoNorm(text),resto='';
 if((m=R.livre.exec(n))){o={q:'livre',neg:/^ocup/.test(m[1]||'')};resto=text.slice(text.length-m[3].length)}
 else if((m=R.prox.exec(n)))return{q:'prox'};
 else if((m=R.que.exec(n))||(m=R.alg.exec(n))||(m=R.minha.exec(n))){if(R.alg.test(n)&&!int&&/\b(?:compromissos?|coisa)\b/.test(n)&&!/\balgum/.test(n))return null;o={q:'agenda'};resto=text.slice(text.length-m[1].length);if(/\b(?:minha|meu) semana$/.test(n))resto='esta semana'}
 else if((int||R.verbo.test(n))&&(m=R.quando.exec(n))||int&&(m=R.tenho.exec(n))){o={q:'quando'};resto=text.slice(text.length-m[1].length)}
 else if((m=R.livreF.exec(n))){o={q:'livre',neg:/^ocup/.test(m[2])};resto=text.slice(0,m[1].length)}
 if(!o)return null;
 var Q=leoQuandoP(resto,now);
 if(o.q==='quando'){if(!Q.t||Q.t.split(' ').length>6)return null;o.nome=Q.t;if(Q.tem){o.dias=Q.dias;o.tipo=Q.tipo}return o}
 /* sobrou assunto na frase ("tô livre para jantar sábado" pode; "minha agenda nova chegou" não) */
 if(Q.t&&!(o.q==='livre'&&/^(?:para|pra|pro|de|a partir|algum|nesse|esse)\b/.test(leoNorm(Q.t))||/^(?:a|o|as|os|que|la|ai|mesmo|ainda|ja|n[oa]|d[aoe]|em|para|pra)$/.test(leoNorm(Q.t))))return null;
 o.dias=Q.dias;o.tipo=Q.tipo;['h','f','per','depois','nm'].forEach(function(k){if(Q[k])o[k]=Q[k]});return o}
/* o pedaço que diz quando: dias (lista), tipo ('dia','semana','fds','mes'), hora e período. t é o que sobrou */
function leoQuandoP(s,now){var hj=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12),n=leoNorm(s),o={dias:[],tipo:'dia',tem:true,t:''},m;
 function faixa(a,b,tipo,m){for(var d=a;d<=b;d=leoAdd(d,1))o.dias.push(leoYmd(d));o.tipo=tipo;o.t=(s.slice(0,m.index)+' '+s.slice(m.index+m[0].length)).replace(/\s+/g,' ').trim();return o}
 var dom=(7-hj.getDay())%7;
 if((m=/\b(?:(?:n[oa]|d[oa]|para o|pro)\s+)?(?:(?:proximo|outro)\s+)?(?:n?este\s+|n?esse\s+)?(?:fim|final) de semana(?:\s+que vem)?\b/.exec(n))){var sab=leoAdd(hj,hj.getDay()===0?0:6-hj.getDay()+(/que vem/.test(m[0])&&hj.getDay()>0?7:0));return faixa(sab,sab.getDay()===0?sab:leoAdd(sab,1),'fds',m)}
 if((m=/\b(?:n?a\s+|d?a\s+)?(?:semana que vem|proxima semana)\b/.exec(n))&&!/\b(?:segunda|terca|quarta|quinta|sexta|sabado|domingo)\b/.test(n))return faixa(leoAdd(hj,dom+1),leoAdd(hj,dom+7),'semanav',m);
 if((m=/\b(?:n?est[ae]|n?ess[ae]|d?est[ae]|d?ess[ae]|na|da)\s+semana\b/.exec(n)))return faixa(hj,leoAdd(hj,dom),'semana',m);
 if((m=/\b(?:n?este|n?esse|deste|desse|no|do)\s+mes(\s+que vem)?\b/.exec(n))){var k=m[1]?1:0;return faixa(k?new Date(hj.getFullYear(),hj.getMonth()+1,1,12):hj,new Date(hj.getFullYear(),hj.getMonth()+1+k,0,12),k?'mesv':'mes',m)}
 if((m=new RegExp('^\\s*(?:em|para|de|no mes de)?\\s*('+LEO_MES.join('|')+')$').exec(n))){var M=LEO_MES.indexOf(m[1]),Y=hj.getFullYear()+(M<hj.getMonth()?1:0),a=new Date(Y,M,1,12);faixa(a<hj?hj:a,new Date(Y,M+1,0,12),'nome',m);o.nm=s.trim().split(/\s+/).pop().toLowerCase();return o}
 /* "sexta ou sábado", "sábado e domingo" */
 var P=s.split(/\s+(?:ou|e)\s+/i),todos=P.length>1&&P.length<5&&P.every(function(x){return leoDates(leoNorm(x),now).some(function(d){return d.date&&!d.w})});
 if(!todos)P=[s];
 P.forEach(function(x){var ap=/\b(?:depois|a partir|antes)\s+d[ae]s\s+/i.exec(x),z=x;if(ap){z=x.slice(0,ap.index)+' às '+x.slice(ap.index+ap[0].length)}
  var W='Compromisso ',L=leoParse(W+z,now),y=leoNorm(leoExtenso(leoRelativo(z,now))),D=leoDates(y,now).some(function(d){return d.date}),e=L.length===1?L[0]:null;
  if(!e){o.ruim=1;return}
  if(!D&&!e.h)o.tem=P.length>1;if(o.dias.indexOf(e.d)<0)o.dias.push(e.d);
  if(e.h){if(ap&&/^d|^a p/i.test(ap[0]))o.depois=e.h;else if(!ap){o.h=e.h;if(e.f)o.f=e.f}}
  var p=/\b(?:de|da|pela|a|na|no|hoje|amanha)\s+(manha|tarde|noite)\b/.exec(leoNorm(z));if(p&&!e.h)o.per=p[1];
  var t=e.t.replace(/^Compromisso\s*/i,'').trim();if(p&&!e.h)t=t.replace(/(?:^|\s)(?:de|da|pela|[àa]|na|no)?\s*(?:manh[aã]|tarde|noite)$/i,'').trim();o.t=(o.t+' '+t).trim()});
 if(o.ruim)return{dias:[leoYmd(hj)],tipo:'dia',tem:false,t:s.trim()};
 o.dias.sort();o.t=o.t.replace(/^(?:o|a|os|as|meu|minha|um|uma)\s+/i,'').replace(/\s+(?:de|da|do|na|no|para|pra)$/i,'').trim();return o}

/* ===== a resposta ===== */
const pgH=h=>{const[a,b]=h.split(':');return+a+'h'+(b==='00'?'':b)},pgSem=k=>new Date(k+'T12:00').toLocaleDateString('pt-BR',{weekday:'long'}).replace('-feira','');
const pgN=k=>Math.round((new Date(k+'T12:00')-new Date(ymd(new Date())+'T12:00'))/864e5);
/* "hoje", "amanhã", "no sábado", "na quinta, 14 de janeiro" */
function pgDia(k,sem){const i=pgN(k),w=new Date(k+'T12:00').getDay();if(i===0)return'hoje';if(i===1)return'amanhã';return(sem?'':w===0||w===6?'no ':'na ')+pgSem(k)+(i>6?', '+pgData(k):'')}
const pgData=k=>new Date(k+'T12:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long'}).replace(/^1 /,'1º ');
const pgFalta=k=>{const i=pgN(k);return i<1?'É hoje.':i===1?'É amanhã.':'Faltam '+i+' dias.'};
const pgIt=k=>vis(dayItems(k)).slice().sort(byH).map(e=>({...e,d:varios(e)?e.d:k,_k:k}));
const pgF=e=>{const s=mm(e.h),f=e.f?mm(e.f):s+60;return f<=s?1440:f};
/* horários livres entre a e b (minutos), em volta do que tem hora */
function pgLivres(L,a,b){const R=[];let c=a;L.filter(e=>e.h).forEach(e=>{const s=mm(e.h),f=pgF(e);if(s-c>=45)R.push([c,Math.min(s,b)]);c=Math.max(c,f)});if(b-c>=45)R.push([c,b]);return R.filter(([x,y])=>y-x>=45)}
function pgFaixas(R,a,b){return cap(lista(R.map(([x,y])=>y>=b&&x>a?'depois das '+pgH(fm(x)):x<=a&&y<b?'até as '+pgH(fm(y)):'das '+pgH(fm(x))+' às '+(y>=1440?'meia-noite':pgH(fm(y))))))}
function pgAcha(c){const FR=new Set(['o','a','os','as','de','da','do','dos','das','com','em','no','na','e','para','pra','meu','minha','um','uma','que']),W=x=>(leoNorm(clean(x)).match(/[a-z0-9]+/g)||[]).filter(w=>!FR.has(w)),Q=W(c.nome),L=[],vi=new Set(),t0=ymd(new Date()),ag=new Date().getHours()*60+new Date().getMinutes();if(!Q.length)return L;
 const D=c.dias||Array.from({length:366},(x,i)=>addD(t0,i));for(const k of D){for(const e of pgIt(k)){const id=e.id+(c.dias?k:'');if(vi.has(id))continue;if(!c.dias&&k===t0&&e.h&&pgF(e)<ag)continue;const T=W(e.t);if(Q.every(w=>T.some(x=>x===w||w.length>3&&x.startsWith(w)))){vi.add(id);L.push(e)}}if(L.length>7)break}return L}
/* {t: resposta, p: detalhe, L: compromissos para mostrar, k: dia, b: 'marcar'|'abrir'|'novo'} */
function pgResponde(c){const t0=ymd(new Date()),n=new Date(),ag=n.getHours()*60+n.getMinutes();
 if(c.q==='prox'){for(let i=0;i<120;i++){const k=addD(t0,i),e=pgIt(k).find(x=>!x.h?i>0:i>0||mm(x.h)>=ag);if(e)return{t:clean(e.t)+': '+pgDia(k,1)+(e.h?', às '+pgH(e.h):''),p:pgFalta(k),L:[e],k,b:'abrir'}}return{t:'Não há nada marcado daqui para a frente.',p:'',L:[],k:t0,b:'marcar'}}
 if(c.q==='quando'){const L=pgAcha(c);if(L.length){const e=L[0];return{t:clean(e.t)+': '+pgDia(e._k,1)+(pgN(e._k)<7&&pgN(e._k)>1?', '+pgData(e._k):'')+(e.h?', às '+pgH(e.h):''),p:pgFalta(e._k),L,k:e._k,b:'abrir'}}
  const f=typeof leoFerData==='function'&&leoFerData(leoNorm(c.nome),n);if(f&&!c.dias){const k=leoYmd(f);return{t:cap(c.nome)+': '+pgSem(k)+', '+pgData(k),p:pgFalta(k),L:[],k,b:'abrir'}}
  return{t:'Não achei “'+c.nome+'” '+(c.dias&&c.dias.length===1?pgDia(c.dias[0])+'.':'na sua agenda.'),p:c.dias?'':'Procurei nos próximos 12 meses.',L:[],k:c.dias?c.dias[0]:t0,b:'novo'}}
 const D=c.dias,k=D[0],um=D.length===1;
 if(!um){const G=D.map(d=>({d,L:pgIt(d)})),L=G.flatMap(g=>g.L).filter((e,i,A)=>!varios(e)||A.findIndex(x=>x.id===e.id)===i),on={semana:'nesta semana',semanav:'na semana que vem',fds:'no fim de semana',mes:'neste mês',mesv:'no mês que vem',nome:'em '+c.nm}[c.tipo]||lista(D.map(d=>pgDia(d)));
  if(!L.length)return{t:(c.q==='livre'?(c.neg?'Não, você':'Sim, você')+' está livre ':'Nada marcado ')+on+'.',p:'',L,k,b:'marcar'};
  const V=G.filter(g=>!g.L.length).map(g=>pgDia(g.d,1).replace(/, .*/,D.length>7?', dia '+ +g.d.slice(8):''));
  return{t:'Você tem '+plural(L.length,'compromisso','compromissos')+' '+on+'.',p:c.q!=='livre'?'':!V.length?'Nenhum dia está todo livre.':V.length>7?plural(V.length,'dia livre','dias livres')+' no período.':'Sem nada marcado: '+lista(V)+'.',L,k:L[0]._k,b:'abrir',dias:1}}
 const T=pgIt(k),per={manha:['de manhã',360,720],tarde:['à tarde',720,1080],noite:['à noite',1080,1440]}[c.per],wk=night(addD(k,-1)).w,nt=Math.min(night(k).s,1440);
 let a=per?per[1]:Math.min(wk,1080),b=per?per[2]:Math.max(nt,a+60),on=pgDia(k)+(per?' '+per[0]:'');if(c.depois){a=mm(c.depois);b=1440;on+=' depois das '+pgH(c.depois)}if(k===t0)a=Math.min(Math.max(a,ag),b);
 const fer=(typeof ferDia==='function'?ferDia(k):[]).map(x=>x.t),ff=fer.length?'É '+lista(fer)+'.':'',data=pgN(k)>1&&pgN(k)<7?cap(pgData(k))+'.':'';
 if(c.h){const s=mm(c.h),f=c.f?mm(c.f):s+60,X=T.filter(e=>e.h&&mm(e.h)<f&&pgF(e)>s),onh=pgDia(k)+(pgN(k)>6?',':'')+(c.f?' das '+pgH(c.h)+' às '+pgH(c.f):' às '+pgH(c.h));
  if(X.length){const R=pgLivres(T,a,b);return{t:(c.neg?'Sim':'Não')+', '+onh+' você tem '+lista(X.map(e=>clean(e.t)))+'.',p:R.length?'Horários livres: '+pgFaixas(R,a,b).toLowerCase()+'.':'',L:X,k,b:'abrir'}}
  const px=T.find(e=>e.h&&mm(e.h)>=f);return{t:(c.neg?'Não':'Sim')+', você está livre '+onh+'.',p:[px?'Depois vem '+clean(px.t)+', às '+pgH(px.h)+'.':'',ff].filter(Boolean).join(' '),L:T.filter(e=>!e.h),k,b:'marcar',h:c.h,f:c.f}}
 const X=T.filter(e=>!e.h||(mm(e.h)<b&&pgF(e)>a&&(per||c.depois||k!==t0||pgF(e)>ag))),H=X.filter(e=>e.h);
 if(c.q==='agenda'){const S=per||c.depois?H:X;return S.length?{t:'Você tem '+plural(S.length,'compromisso','compromissos')+' '+on+'.',p:[data,ff].filter(Boolean).join(' '),L:S,k,b:'abrir'}:{t:'Nada marcado '+on+'.',p:[data,ff].filter(Boolean).join(' '),L:[],k,b:'marcar'}}
 if(!H.length)return{t:(c.neg?'Não':'Sim')+', você está livre '+on+'.',p:[X.length?'Só '+(X.length>1?'estes compromissos, sem hora marcada.':'este compromisso, sem hora marcada.'):data,ff].filter(Boolean).join(' '),L:X,k,b:'marcar'};
 const R=pgLivres(H,a,b);return{t:R.length?'Em parte. Você tem '+plural(H.length,'compromisso','compromissos')+' '+on+'.':(c.neg?'Sim':'Não')+', não sobra horário livre '+on+'.',p:[R.length?'Livre '+pgFaixas(R,a,b).toLowerCase()+'.':'',ff].filter(Boolean).join(' '),L:X,k,b:'marcar'}}

/* devolve true quando era pergunta e a resposta já está na tela */
function pgFaz(text,anota){if(document.documentElement.lang==='en')return false;let c=null,r=null;try{c=leoPergunta(text,new Date());
  if(c){const conv=typeof cvTrava==='function'&&cvTrava()&&!ev.length;r=conv&&!(c.q==='quando'&&leoFerData(leoNorm(c.nome),new Date()))?{t:'Entre para o Léo olhar a sua agenda.',p:'Com a sua conta, ele responde na hora: se você está livre, o que tem no dia e quando é cada compromisso.',L:[],k:ymd(new Date()),b:'entrar'}:pgResponde(c)}}catch{return false}
 if(!r)return false;
 const s=$('#sh11'),off=()=>s.classList.remove('on'),fim=()=>{off();$('#txt').value='';openSheet(false)},ok=$('#pg-ok');$('#pg-t').textContent=r.t;$('#pg-p').textContent=r.p;$('#pg-p').hidden=!r.p;
 const U=$('#pg-l');U.replaceChildren(...r.L.slice(0,r.dias?20:8).map(e=>{const l=h('li'),b=rowOf(e,1,e._k),t=b.querySelector('time');if(r.dias||c.q==='quando')t.textContent=pgN(e._k)===0?'Hoje':cap(DN[new Date(e._k+'T12:00').getDay()])+' '+ +e._k.slice(8);if((r.dias||c.q==='quando')&&e.h)b.append(h('small','rdias',e.h));b.onclick=()=>{const o={...e};delete o._k;off();openSheet(true,o)};l.append(b);return l}));if(r.L.length>(r.dias?20:8))U.append(h('li','more','E mais '+(r.L.length-(r.dias?20:8))));U.hidden=!r.L.length;
 ok.textContent={marcar:'Marcar um compromisso',abrir:r.dias?'Abrir a agenda':'Abrir o dia',novo:'Marcar agora',entrar:'Entrar com o Google'}[r.b];
 ok.onclick=()=>{if(r.b==='entrar'){off();return cvEntrar()}fim();sel=r.k;stack=[];paint();if(r.b==='abrir'){setView('dia');return}render();openSheet(true);if(r.b==='novo'){$('#txt').value=c.nome;$('#txt').dispatchEvent(new Event('input'))}else if(r.h){setMode('m');$('#tm').value=r.h;$('#tm').dispatchEvent(new Event('input'));if(r.f){$('#tf').value=r.f;upd()}}};
 if(r.b==='entrar'&&typeof cvPrepara==='function')cvPrepara();
 $('#pg-an').onclick=()=>{off();anota()};$('#pg-no').onclick=fim;s.classList.add('on');return true}
if(typeof module!=='undefined'&&typeof document==='undefined')module.exports={leoPergunta};
