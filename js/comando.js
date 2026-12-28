/* "desmarca o dentista de quinta", "passa a reunião de amanhã para sexta às 15h": mexe no que já está na agenda.
   Só age quando acha o compromisso, e sempre pergunta antes. Se não acha, a frase vira um compromisso normal ("cancelar a assinatura amanhã"). */
var LEO_CMD={
 tira:/^(?:cancel(?:a|ar|e)|desmarc(?:a|ar)|desmarque|(?:apag(?:a|ar)|apague|exclu(?:i|ir|a)|remov(?:e|er|a)))\s+(?=\S)/,
 muda:/^(?:mud(?:a|ar|e)|pass(?:a|ar|e)|remarc(?:a|ar)|remarque|adi(?:a|ar|e)|transf(?:ere|erir|ira)|jog(?:a|ar)|jogue|antecip(?:a|ar|e))\s+(?=\S)/};
/* texto → {a:'tira'|'muda', t:nome, d?, h?, pd?, ph?}. d e h dizem qual compromisso; pd e ph, para quando ele vai */
function leoComando(text,now){text=String(text||'').trim().replace(/[.!]+$/,'').replace(/^l[ée]o\s*,?\s+/i,'').replace(/^(?:por favor|pode|preciso|quero)\s*,?\s+/i,'');
 var n=leoNorm(text),a=LEO_CMD.tira.exec(n)?'tira':LEO_CMD.muda.exec(n)?'muda':'',m=a&&LEO_CMD[a].exec(n);if(!m||/[;\n]/.test(text))return null;
 var r=text.slice(m[0].length).replace(/\s+(?:da|na|de)\s+(?:minha\s+)?agenda\b/i,''),para='',o={a:a};
 if(a==='muda'){var q=/^(.*)\s+(?:para|pras?|pros?|p\/)\s+(?:(?:as?|os?)\s+)?(.+)$/.exec(leoNorm(r));if(!q)return null;var i=q[0].length-q[2].length;para=r.slice(i);r=r.slice(0,q[1].length)}
 function quando(s){var L=leoParse('compromisso '+s,now),z=leoNorm(leoExtenso(leoRelativo(s,now)));if(L.length!==1)return{};return{d:leoDates(z,now).some(function(x){return x.date})?L[0].d:'',h:L[0].h}}
 var L=leoParse(r,now);if(L.length!==1)return null;var de=quando(r);
 o.t=leoNorm(L[0].t).replace(/^(?:[oa]s?|meu|minha|um|uma)\s+/,'').replace(/^(?:meu|minha)\s+/,'').trim();if(!o.t)return null;if(de.d)o.d=de.d;if(de.h)o.h=de.h;
 if(a==='muda'){var p=quando(para);if(!p.d&&!p.h)return null;if(p.d)o.pd=p.d;if(p.h)o.ph=p.h}
 return o}
/* o compromisso de que a frase fala: todas as palavras do nome precisam estar no título */
function cmdAcha(c){const W=x=>leoNorm(clean(x)).match(/[a-z0-9]+/g)||[],FR=new Set(['o','a','os','as','de','da','do','dos','das','com','em','no','na','e','para','pra','meu','minha']),Q=W(c.t).filter(w=>!FR.has(w));if(!Q.length)return[];
 const n=new Date(),t0=ymd(n),ag=n.getHours()*60+n.getMinutes(),L=[],vi=new Set(),de=c.d||t0,N=c.d?1:120;
 for(let i=0;i<N;i++){const k=addD(de,i);for(const e of dayItems(k).slice().sort(byH)){if(e.id==='sono'||e.g||vi.has(e.id)||(c.h&&e.h!==c.h))continue;const T=W(e.t).filter(w=>!FR.has(w));
  if(!c.d&&k===t0&&e.h&&mm(e.f||e.h)<ag)continue;if(Q.every(w=>T.includes(w))&&Q.length*2>=T.length){vi.add(e.id);L.push({...e,d:varios(e)?e.d:k})}}}
 return L}
/* devolve true quando a frase era um pedido e a pergunta já está na tela */
function cmdFaz(text,anota){if(document.documentElement.lang==='en')return false;let c=null;try{c=leoComando(text,new Date())}catch{}if(!c)return false;const L=cmdAcha(c);if(!L.length)return false;
 const dia=k=>k===ymd(new Date())?'hoje':k===addD(ymd(new Date()),1)?'amanhã':dSem(k),qd=(k,x)=>dia(k)+(x?' às '+x:'');
 const fim=m=>{$('#txt').value='';openSheet(false);render();toast(m)};
 function tela(e,b){const S=ev.find(x=>x.id===e.id),serie=e.rr||e.r,nome='“'+clean(e.t)+'”',so=()=>{if(e.r){skip(e);saveMeta()}else if(e.rr)put({...S,x:[...(S.x||[]),e.d]});else del(e.id)},
   ou=b&&!serie?['Não, '+(clean(b.t)===clean(e.t)?'o de ':clean(b.t)+', ')+qd(b.d,b.h),()=>tela(b)]:null,soAnota=['Só anotar a frase',anota];
  if(c.a==='tira'){const todos=serie&&['Desmarcar todos',()=>{if(e.r){meta.gone.push(e.id);saveMeta()}else del(e.id);fim('Desmarcado: '+clean(e.t))}],z=ou||todos||soAnota;
   return scope('Desmarcar '+nome+', '+qd(e.d,e.h)+'?',serie?'Só '+dia(e.d):'Desmarcar',()=>{so();fim('Desmarcado: '+clean(e.t)+', '+qd(e.d,e.h))},z[0],z[1],'Deixar como está',z!==todos)}
  const d=c.pd||e.d,h0=c.ph||e.h,dm=e.h&&e.f&&e.f!=='24:00'?mm(e.f)-mm(e.h):0,f=h0&&dm>0?(mm(h0)+dm>=1440?'24:00':fm(mm(h0)+dm)):h0&&h0===e.h?e.f:'',z=ou||soAnota,n={t:e.t,d,h:h0,f:h0?f:''},cf=clash(n,e);
  scope('Mudar '+nome+', de '+qd(e.d,e.h)+' para '+qd(d,h0)+'?',serie?'Mudar só este dia':'Mudar',()=>{if(serie){so();const o={id:uid(),...n,ok:false};if(Number.isInteger(e.av))o.av=e.av;put(o)}else{const o={...S,...n};if(varios(S))o.ate=addD(d,nDias(S.d,S.ate)-1);put(o)}sel=d;fim(cf||'Mudado: '+clean(e.t)+', '+qd(d,h0))},z[0],z[1],'Deixar como está',true)}
 tela(L[0],L[1]);return true}
