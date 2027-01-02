/* Léo local: entende frases em português e monta planos de metas sem servidor e sem IA externa. */
var LEO_MES=['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
var LEO_WD={domingo:0,segunda:1,terca:2,quarta:3,quinta:4,sexta:5,sabado:6};
var LEO_NUM={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,quinze:15,vinte:20,trinta:30};
function leoNorm(s){var o='';for(var i=0;i<s.length;i++){var c=s[i],b=c.normalize('NFD')[0];o+=(b&&b.length===1?b:c).toLowerCase()}return o.length===s.length?o:s.toLowerCase()}
function leoYmd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function leoAdd(d,n){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);return x}
function leoHM(h,m){return String(h).padStart(2,'0')+':'+String(m||0).padStart(2,'0')}
function leoN(x){return /^\d+$/.test(x)?+x:LEO_NUM[x]||0}

/* "na rua 15 de novembro", "avenida 9 de julho": é endereço, não data */
var LEO_RUA=/\b(?:rua|r\.|avenida|av\.?|alameda|travessa|praca|largo|rodovia|viaduto|ponte|bairro|vila|escola|colegio|hospital|estacao|metro)\s+$/;
/* Acha datas num trecho (texto normalizado). Devolve [{s,e,date,w,kind}] */
function leoDates(n,now){var out=[],today=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12),m,re;
 function add(s,e,o){for(var i=0;i<out.length;i++)if(s<out[i].e&&e>out[i].s)return;o.s=s;o.e=e;out.push(o)}
 var WD='(segunda|terca|quarta|quinta|sexta|sabado|domingo)(?:s)?(?:[- ]feiras?)?';
 // repetição
 re=/\b(?:todos os dias(?!\s+uteis)|todo dia(?!\s+util\b)(?!\s*\d{1,2}\b(?!\s*(?:h|:|hs|hrs|horas|km|quilometros|min|minutos|paginas|copos|vezes|x|litros|flexoes)\b))|toda dia(?!\s*\d{1,2}\b(?!\s*(?:h|:|hs|hrs|horas|km|quilometros|min|minutos|paginas|copos|vezes|x|litros|flexoes)\b))|diariamente|todo santo dia)\b/g;while((m=re.exec(n)))add(m.index,m.index+m[0].length,{w:[0,1,2,3,4,5,6]});
 re=/\b(?:(?:todo|cada)\s+dia\s+util|(?:(?:todos\s+os|n?os|em)\s+)?dias uteis|durante a semana|(?:de|toda|todas as)?\s*segunda a sexta(?:[- ]feira)?)\b/g;while((m=re.exec(n))){var st=m.index+(m[0].length-m[0].replace(/^\s+/,'').length);add(st,m.index+m[0].length,{w:[1,2,3,4,5]})}
 re=new RegExp('\\b(?:toda|todo|todas as|todos os|as|aos)\\s+'+WD+'(?:\\s*(?:,|e)\\s*'+WD+')*','g');
 while((m=re.exec(n))){var plural=/^(?:as|aos)\s/.test(m[0]);var ws=[],r2=new RegExp(WD,'g'),k;while((k=r2.exec(m[0])))ws.push(LEO_WD[k[1]]);
  if(plural&&!/s(?:[- ]feiras)?\b/.test(m[0].split(/\s+/)[1]+' '))continue;
  add(m.index,m.index+m[0].length,{w:ws,date:leoNext(today,ws[0],false)})}
 re=/\b(?:toda semana|todas as semanas|semanalmente|uma vez por semana)\b/g;while((m=re.exec(n)))add(m.index,m.index+m[0].length,{weekly:1});
 // relativos
 re=/\bdepois de amanha\b/g;while((m=re.exec(n)))add(m.index,m.index+m[0].length,{date:leoAdd(today,2)});
 re=/\bamanha\b/g;while((m=re.exec(n)))add(m.index,m.index+m[0].length,{date:leoAdd(today,1)});
 re=/\bhoje\b/g;while((m=re.exec(n)))add(m.index,m.index+m[0].length,{date:today});
 re=/\b(?:daqui a|daqui|em|dentro de)\s+(\d+|uma?|dois|duas|tres|quatro|cinco|seis|sete|dez|quinze|vinte|trinta)\s+(dias?|semanas?)\b/g;
 while((m=re.exec(n))){var q=leoN(m[1]);if(q)add(m.index,m.index+m[0].length,{date:leoAdd(today,/^semana/.test(m[2])?q*7:q)})}
 re=/\b(?:semana que vem|proxima semana|semana seguinte)\b/g;while((m=re.exec(n)))add(m.index,m.index+m[0].length,{date:leoAdd(today,7),soft:1});
 re=/\b(?:(?:n|est|ness)?[eo]s?\s+)?fi(?:m|nal) de semana\b/g;while((m=re.exec(n)))add(m.index,m.index+m[0].length,{date:leoNext(today,6,false)});
 // datas com número
 re=/\b(?:(?:no |o )?dia\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/g;
 while((m=re.exec(n))){var D=+m[1],M=+m[2]-1,Y=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):null,dt=leoDM(today,D,M,Y);if(dt)add(m.index,m.index+m[0].length,{date:dt})}
 re=new RegExp('\\b(?:(?:no |o )?dia\\s+)?(\\d{1,2})(?:\\s*(?:o|º))?\\s+de\\s+('+LEO_MES.join('|')+')(?:\\s+de\\s+(\\d{4}))?\\b','g');
 while((m=re.exec(n))){if(LEO_RUA.test(n.slice(0,m.index)))continue;var dt2=leoDM(today,+m[1],LEO_MES.indexOf(m[2]),m[3]?+m[3]:null);if(dt2)add(m.index,m.index+m[0].length,{date:dt2})}
 re=/\b(?:(?:todo|todos os)\s+dias?\s+(\d{1,2})(?:\s+(?:do|de cada|de todo)\s+mes)?|(?:todo mes|todos os meses|mensalmente)\s*,?\s*(?:no\s+)?dia\s+(\d{1,2})|dia\s+(\d{1,2})\s*,?\s*(?:de\s+)?(?:todo mes|todos os meses|de cada mes|mensalmente))\b(?!\s*(?:\/|de\s+(?:janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)))/g;
 while((m=re.exec(n))){var q0=+(m[1]||m[2]||m[3]);if(q0<1||q0>31)continue;var c0=new Date(today.getFullYear(),today.getMonth(),1,12),j0=0,u0;do{u0=new Date(c0.getFullYear(),c0.getMonth()+j0+1,0,12);u0.setDate(Math.min(q0,u0.getDate()));j0++}while(u0<today);add(m.index,m.index+m[0].length,{date:u0,dm:q0})}
 re=/\b(?:todo |todos os |no |o )?dias?\s+(\d{1,2})\b(?!\s*(?:\/|de\s+(?:janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)))/g;
 while((m=re.exec(n))){var d0=+m[1];if(d0<1||d0>31)continue;var c=null;for(var j=0;j<13&&!c;j++){var cj=new Date(today.getFullYear(),today.getMonth()+j,d0,12);if(cj.getDate()===d0&&cj>=today)c=cj}if(!c)continue;add(m.index,m.index+m[0].length,{date:c})}
 // dias da semana
 re=new RegExp('\\b(?:(na|no|nesta|neste|esta|este|essa|nessa|proxima|proximo|na proxima|no proximo|na outra|outra)\\s+)?'+WD+'(?:\\s+que vem)?\\b','g');
 while((m=re.exec(n))){var wd=LEO_WD[m[2]],nx=/proxim|que vem|outra/.test(m[0]);var dn=leoNext(today,wd,nx);add(m.index,m.index+m[0].length,{date:dn,wd:wd,same:!nx&&+dn===+today&&!/^(?:nesta|neste|esta|este|essa|nessa)\s/.test(m[0])})}
 // semana que vem + dia da semana: "quarta da semana que vem"
 out.sort(function(a,b){return a.s-b.s});
 for(var i=0;i<out.length-1;i++){if(out[i].wd!=null&&out[i+1].soft&&/^\s*(?:da|na)?\s*$/.test(n.slice(out[i].e,out[i+1].s))){var t=out[i].date;if((t-today)/864e5<7)out[i].date=leoAdd(t,7);out[i].e=out[i+1].e;out.splice(i+1,1)}}
 return out}
function leoNext(today,wd,strict){var d=(wd-today.getDay()+7)%7;if(d===0&&strict)d=7;return leoAdd(today,d)}
function leoDM(today,D,M,Y){if(M<0||M>11||D<1||D>31)return null;var y=Y||today.getFullYear();for(var i=0;i<(Y?1:9);i++){var c=new Date(y+i,M,D,12);if(c.getMonth()===M&&(Y||c>=today))return c}return null}

/* Horas por extenso ("às três e meia", "oito da noite", "quinze para as nove") viram "15h30" antes da análise.
   Só troca quando a frase deixa claro que é hora: "ligar para as duas irmãs" e "por três horas" ficam como estão. */
var LEO_HP={zero:0,um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,quatorze:14,catorze:14,quinze:15,dezesseis:16,dezasseis:16,dezessete:17,dezassete:17,dezoito:18,dezenove:19,dezanove:19,vinte:20};
var LEO_HX=(function(){
 var H='(vinte\\s+e\\s+(?:uma?|duas|dois|tres)|'+Object.keys(LEO_HP).sort(function(a,b){return b.length-a.length}).join('|')+')',
  U='(?:um|dois|tres|quatro|cinco|seis|sete|oito|nove)',
  M='(meia|(?:vinte|trinta|quarenta|cinquenta)\\s+e\\s+'+U+'|cinco|dez|onze|doze|treze|quatorze|catorze|quinze|dezesseis|dezessete|dezoito|dezenove|vinte|trinta|quarenta|cinquenta|[1-5]\\d)',
  P='(?:\\s*,?\\s*(da|de|pela|a)\\s+(manha|tarde|noite|madrugada)\\b)?',
  PRE='(ate\\s+as|ate|la\\s+pelas|pelas|das|as|a)\\s+';
 return {
  // "quinze para as três", "dez pra uma", "vinte para o meio-dia"
  para:new RegExp('\\b(?:(as|das|ate\\s+as|ate)\\s+)?(cinco|dez|quinze|vinte(?:\\s+e\\s+cinco)?|5|10|15|20|25)(?:\\s+minutos)?\\s+(?:para|pra|pras|pro)\\s+(?:(?:as|a|o)\\s+)?(?:'+H+'|(\\d{1,2})|(meio[- ]dia)|(meia[- ]noite))\\b(\\s+horas?\\b)?'+P,'g'),
  // "meio-dia e quinze", "meia-noite e meia"
  meio:new RegExp('\\b(?:(meio)[- ]dia|meia[- ]noite)\\s+e\\s+'+M+'\\b(?:\\s+minutos\\b)?(?!\\s*(?:h|horas?|da|:)\\b)','g'),
  // "às três", "às 3 e quinze", "três e meia da tarde", "quinze horas"
  hora:new RegExp('\\b(?:'+PRE+')?(?:'+H+'|(\\d{1,2}))\\b(\\s+horas?\\b)?(?:\\s+e\\s+'+M+'\\b(\\s+minutos\\b)?)?(\\s+horas?\\b)?(\\s+em\\s+ponto\\b)?'+P,'g')}})();
var LEO_NAOH=/^\s+(?:h\b|horas?\s+de\b|dias?\b|semanas?\b|mes(?:es)?\b|anos?\b|vezes\b|pessoas\b|reais\b|minutos?\b|quilos?\b|quilometros?\b|km\b|kg\b|paginas\b|por\s+cento\b|mil\b|cent|primeir|ultim|meninas\b|criancas\b|irmas\b|filhas\b|amigas\b|de\s+(?:janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b)/;
/* o que pode vir logo depois de uma hora dita sem crase nem "horas" */
var LEO_DEPH=/^\s*(?:$|[,.;:!?)–-]|(?:e|ate|as|com|na|no|em|para|pra|amanha|hoje|depois|todo|toda|todos|todas|dia|segunda|terca|quarta|quinta|sexta|sabado|domingo|por|durante|a\s+uma|a\s+meia|ao\s+meio)\b)/;
var LEO_ANTH=/(?:^|[,;.]|\b(?:hoje|amanha|segunda|terca|quarta|quinta|sexta|sabado|domingo)s?(?:[- ]feiras?)?|\b(?:manha|tarde|noite)|\bdia\s+\d{1,2}|\d\/\d{1,2})\s*$/;
function leoNX(x){if(/^\d+$/.test(x))return +x;if(x==='meia')return 30;var D={trinta:30,quarenta:40,cinquenta:50},s=0;x.split(/\s+e\s+/).forEach(function(p){s+=D[p]!=null?D[p]:LEO_HP[p]||0});return s}
function leoExtenso(orig){
 var n=leoNorm(orig),F=[],m,re;
 function livre(s,e){return !F.some(function(x){return s<x.e&&e>x.s})}
 // h já no relógio de 24 h quando há período; sem período, 1 a 5 é de tarde (igual a "às 3")
 function periodo(h,p){if(p==='tarde'||p==='noite')return h===12?(p==='noite'?0:12):h<12?h+12:h;if(p)return h===12?0:h;return h}
 function poe(o){if(livre(o.s,o.e))F.push(o)}
 re=LEO_HX.para;re.lastIndex=0;while((m=re.exec(n))){
  var q=leoNX(m[2]),fim=n.slice(m.index+m[0].length),hp=m[5]?12:m[6]?0:m[3]?leoNX(m[3]):+m[4];
  if(hp>23||LEO_NAOH.test(fim)||(!m[5]&&!m[6]&&!m[7]&&!m[9]&&!LEO_DEPH.test(fim)&&!LEO_ANTH.test(n.slice(0,m.index))))continue;
  poe({s:m.index,e:m.index+m[0].length,pre:m[1]||'',h:hp,m:-q,p:m[9],fixo:!!(m[5]||m[6])})}
 re=LEO_HX.meio;re.lastIndex=0;while((m=re.exec(n)))poe({s:m.index,e:m.index+m[0].length,pre:'',h:m[1]?12:0,m:leoNX(m[2]),fixo:true});
 re=LEO_HX.hora;re.lastIndex=0;while((m=re.exec(n))){
  var s=m.index,e=s+m[0].length,pre=(m[1]||'').replace(/\s+/g,' '),w=m[2],h=w?leoNX(w):+m[3],min=m[5]?leoNX(m[5]):0,hs=!!(m[4]||m[7]),p=m[10],antes=n.slice(0,s),depois=n.slice(e),ok;
  // só algarismos ("às 3", "às 3 e meia") já é entendido por leoTimes
  if(!w&&(!m[5]||m[5]==='meia'||!pre||pre==='a'||h>23)){re.lastIndex=s+(pre?m[0].indexOf(m[3]):0)+m[3].length;continue}
  // "por três horas", "daqui a uma hora", "ligar para as duas": não é hora marcada
  var nao=(!hs&&!p&&LEO_NAOH.test(depois))||(!pre&&hs&&!p&&/\bde\s*$/.test(antes))||(m[4]&&/^\s+de\b/.test(depois))||/\b(?:por|durante|em|ha|faz|cada|dentro de|daqui|umas|uns|mais|menos|quase)\s*$/.test(antes)
   ||(/^(?:as|das)$/.test(pre)&&/\b(?:com|entre|todas|uma|um|nenhuma|qualquer|cada|(?:ligar|telefonar|falar|mandar|comprar|levar|entregar|avisar|perguntar|dar|contar)\s+(?:para|pra))\s*$/.test(antes)&&!p&&!hs);
  if(nao){re.lastIndex=s+Math.max(1,(m[1]||'').length);continue}
  var crase=/[àÀ]/.test(orig.slice(s,s+(m[1]||'').length)),claro=!!p||hs||/em\s+ponto/.test(m[0]);
  if(pre==='a')ok=h===1&&(crase||claro||!!m[5]);
  else if(pre)ok=crase||claro||!!m[5]||LEO_DEPH.test(depois)||LEO_ANTH.test(antes);
  else ok=(p&&m[9]==='da')||(p&&!!m[5])||(hs&&h>=13&&!/^\s+de\b/.test(depois))||(!hs&&!!m[5]&&LEO_ANTH.test(antes)&&(m[5]==='meia'||LEO_DEPH.test(depois)));
  if(!ok){re.lastIndex=s+Math.max(1,(m[1]||'').length);continue}
  poe({s:s,e:e,pre:pre,h:h,m:min,p:p})}
 // "das nove ao meio-dia"
 F.slice().forEach(function(x){var k=x.pre==='das'&&/^\s+(ao\s+meio[- ]dia)\b/.exec(n.slice(x.e));if(k)poe({s:x.e+k[0].length-k[1].length,e:x.e+k[0].length,pre:'as',h:12,m:0,fixo:true})});
 if(!F.length)return orig;
 F.sort(function(a,b){return a.s-b.s});
 var LIG=/^\s*$/;
 F.forEach(function(x,i){var b=F[i+1];x.faixa=!!b&&/^(?:as|a|ate|ate as)$/.test(b.pre)&&LIG.test(n.slice(x.e,b.s))&&(/^das$/.test(x.pre)||/^ate/.test(b.pre)||!x.pre);
  // "das sete às nove da noite": o período vale para os dois
  if(x.faixa&&!x.p&&b.p&&x.h<=12&&x.h%12<b.h%12)x.p=b.p;
  // "amanhã à noite, às oito"
  if(!x.p&&!x.fixo&&x.h<=12){var c=/\b(?:a|de|da|pela|hoje|na)\s+(manha|tarde|noite|madrugada)\s*,?\s*$/.exec(n.slice(0,x.s));if(c&&(!i||F[i-1].e<=c.index))x.p=c[1]}});
 F.forEach(function(x,i){var a=F[i-1],h=x.h;
  if(!x.fixo){h=a&&a.faixa&&h===12&&x.p==='manha'?12:periodo(h,x.p);
   if(!x.p&&a&&a.faixa){if(h<12&&h*60+x.m<=a.r)h+=12}
   else if(!x.p&&h>=1&&h<=5)h+=12}
  x.r=(h*60+x.m+1440)%1440});
 var out='',u=0;F.forEach(function(x){out+=orig.slice(u,x.s)+(x.pre&&x.pre!=='a'?x.pre+' ':'')+Math.floor(x.r/60)+'h'+String(x.r%60).padStart(2,'0')+(x.p?' da '+x.p:'');u=x.e});
 return out+orig.slice(u)}

/* Acha horários. Devolve [{s,e,h,m,end?}] */
function leoTimes(n){var out=[],m,re;
 function add(s,e,o){for(var i=0;i<out.length;i++)if(s<out[i].e&&e>out[i].s)return false;o.s=s;o.e=e;out.push(o);return true}
 var PERIOD='(?:\\s*(?:da|de|pela|a|à)\\s+(manha|tarde|noite|madrugada))?';
 re=new RegExp('\\bmeio[- ]dia(\\s+e\\s+meia)?\\b','g');while((m=re.exec(n)))add(m.index,m.index+m[0].length,{h:12,m:m[1]?30:0,x:1});
 re=/\bmeia[- ]noite\b/g;while((m=re.exec(n)))add(m.index,m.index+m[0].length,{h:0,m:0,x:1,mid:1});
 re=new RegExp('\\b(\\d{1,2})\\s*(?::|h|hs|hrs?)\\s*(\\d{2})\\b(?:\\s*min(?:utos)?\\b)?'+PERIOD,'g');
 while((m=re.exec(n)))if(+m[1]<24&&+m[2]<60)add(m.index,m.index+m[0].length,{h:+m[1],m:+m[2],p:m[3],x:1});
 re=new RegExp('\\b(\\d{1,2})\\s*(?:h|hs|hrs?|horas?)\\b(\\s+e\\s+meia|\\s+e\\s+(\\d{1,2})(?:\\s*min(?:utos)?)?)?'+PERIOD,'g');
 while((m=re.exec(n))){if(+m[1]>=24)continue;var pv=n.slice(0,m.index);if(/\b(?:por|durante|em|ha|faz|cada|dentro de|daqui a)\s*$/.test(pv)||(/\bde\s*$/.test(pv)&&/hora/.test(m[0])))continue;add(m.index,m.index+m[0].length,{h:+m[1],m:m[3]?+m[3]:m[2]?30:0,p:m[4],x:1})}
 re=new RegExp('\\b(?:as|a|das|pelas|ate|la pelas|lá pelas)\\s+(\\d{1,2})(\\s+e\\s+meia)?(?!\\s*(?:\\/|\\d|de\\s+(?:janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)|dias?\\b|semanas?\\b|meses\\b|anos?\\b|km\\b|kg\\b|vezes\\b|pessoas\\b|reais\\b|%))'+PERIOD,'g');
 while((m=re.exec(n))){var hh=+m[1];if(hh>23)continue;var st=m.index+m[0].indexOf(m[1]);add(st,m.index+m[0].length,{h:hh,m:m[2]?30:0,p:m[3],bare:1,pre:m.index})}
 re=new RegExp('\\b(\\d{1,2})'+'\\s+(?:da|de|pela)\\s+(manha|tarde|noite|madrugada)\\b','g');
 while((m=re.exec(n))){if(+m[1]<13)add(m.index,m.index+m[0].length,{h:+m[1],m:0,p:m[2]})}
 out.sort(function(a,b){return a.s-b.s});
 out.forEach(function(t){var pv=n.slice(0,t.pre!=null?t.pre:t.s);var um=/\b(?:ate|até)\s*(?:as|a|às)?\s*$/.exec(pv);if(um){t.until=1;t.ust=um.index}else if(t.pre!=null&&/^ate\b/.test(n.slice(t.pre))){t.until=1;t.ust=t.pre}});
 out.forEach(function(t){t.raw=t.h;if(t.p==='tarde'||t.p==='noite'){if(t.h<12)t.h+=12;if(t.p==='noite'&&t.h===24)t.h=0}else if(t.p==='manha'||t.p==='madrugada'){if(t.h===12)t.h=0}else if(t.bare&&t.h>=1&&t.h<=5&&!t.x)t.h+=12;t.hm=leoHM(t.h,t.m)});
 return out}

var LEO_LEAD=/^(?:\s*(?:e|eu|entao|ai|depois|tambem|ah|ok|bom)\b)*\s*(?:(?:tenho|tem|vou ter|vai ter|terei)\s+(?:que\s+|de\s+)?|preciso\s+(?:de\s+)?|vou\s+|quero\s+|marcar\s+(?:um[a]?\s+)?|agendar\s+(?:um[a]?\s+)?|me\s+lembr[ae]r?\s+(?:de\s+)?|lembr(?:ar|e|a)\s+(?:de\s+)?|lembrete\s*:?\s*(?:de\s+|para\s+|pra\s+)?)?/;
var LEO_EDGE=/^(?:e|as|a|à|o|os|no|na|nos|nas|de|do|da|dos|das|em|para|pra|com|ao|aos|ate|até|por|que|tambem)$/;
var LEO_NOISE=/\b(?:(?:de|pela|a|à|na|no|durante a)\s+(?:manha|tarde|noite|madrugada)|cedo|mais tarde|de dia|toda semana|todas as semanas|semanalmente|uma vez por semana)\b/g;

function leoTitle(orig,n,mask){var s='',i;for(i=0;i<orig.length;i++)s+=mask[i]?' ':orig[i];
 var nn='';for(i=0;i<n.length;i++)nn+=mask[i]?' ':n[i];
 var r,m;LEO_NOISE.lastIndex=0;var noise=[];while((m=LEO_NOISE.exec(nn)))noise.push([m.index,m.index+m[0].length]);
 noise.forEach(function(z){s=s.slice(0,z[0])+' '.repeat(z[1]-z[0])+s.slice(z[1]);nn=nn.slice(0,z[0])+' '.repeat(z[1]-z[0])+nn.slice(z[1])});
 var lead=LEO_LEAD.exec(nn.replace(/^\s+/,''));var off=nn.length-nn.replace(/^\s+/,'').length;
 if(lead&&lead[0].length){s=s.slice(0,off)+' '.repeat(lead[0].length)+s.slice(off+lead[0].length)}
 var w=s.replace(/[\s,;:]+/g,' ').trim().split(' ').filter(Boolean);
 while(w.length&&(LEO_EDGE.test(leoNorm(w[0]))||/^[-–—.!?:]+$/.test(w[0])))w.shift();
 while(w.length&&(LEO_EDGE.test(leoNorm(w[w.length-1]))||/^[-–—.!?:]+$/.test(w[w.length-1])))w.pop();
 r=w.join(' ').replace(/\s+([,.!?])/g,'$1').replace(/[.!?,;:]+$/,'').trim();
 return r?r.charAt(0).toUpperCase()+r.slice(1):''}

/* "hoje à noite às 8", "jantar às 8 hoje à noite", "das 7 às 9 da noite": o período dito em outro ponto do trecho vale para a hora.
   Devolve o período solto do trecho (ou ''). Só mexe em hora sem período próprio e que faça sentido nele. */
function leoAplica(t,p){var h=t.raw;if(t.p||t.mid)return;
 if(p==='noite'){if(h>=5&&h<=11)h+=12;else if(h===12&&!t.x)h=0;else return}
 else if(p==='tarde'){if(h>=1&&h<=7)h+=12;else return}
 else if(p==='madrugada'){if(h===12)h=0;else if(h>6)return}
 else if(h>11)return;
 t.h=h;t.p=p;t.hm=leoHM(t.h,t.m)}
function leoPeriodo(n,T){var re=/\b(?:de|da|pela|a|na|no|hoje|durante a)\s+(manha|tarde|noite|madrugada)\b/g,m,p='';
 while((m=re.exec(n))){var s=m.index,e=s+m[0].length;/* "café da manhã" */if(/^da\s+manha/.test(m[0])||T.some(function(t){return s<t.e&&e>t.s}))continue;if(p&&p!==m[1]){p='';break}p=m[1]}
 for(var i=0;i+1<T.length;i++){var a=T[i],b=T[i+1];if(!b.p||!/^\s*(?:as|a|ate|ate as|-|–)?\s*$/.test(n.slice(a.e,b.s)))continue;
  if(b.p==='manha'&&b.raw===12){b.h=12;b.hm=leoHM(12,b.m)}/* "das 8 às 12 da manhã" acaba ao meio-dia */
  if(!a.p&&a.raw<=11&&a.raw<b.raw%12)leoAplica(a,b.p)}
 if(p)T.forEach(function(t){leoAplica(t,p)});
 return p}

/* Analisa um trecho já separado */
function leoPiece(orig,now){var n=leoNorm(orig),mask=new Array(orig.length).fill(false),D=leoDates(n,now),T=leoTimes(n),o={d:null,h:'',f:'',w:null,weekly:0};o.per=leoPeriodo(n,T);if(T.length&&!T[0].p){o.solta=T[0].raw;o.zero=n.charAt(T[0].s)==='0'}
 function hide(a,b){for(var i=a;i<b;i++)mask[i]=true}
 D.forEach(function(x){hide(x.s,x.e);if(x.w){o.w=x.w;if(x.date&&!o.d)o.d=x.date}else if(x.weekly)o.weekly=1;else if(x.date&&!o.d){o.d=x.date;if(x.dm)o.dm=x.dm;o.same=!!x.same}});
 if(T.length){var a=T[0];hide(a.pre!=null?a.pre:a.s,a.e);
  if(a.pre==null){var pa=/\b(?:(?:para|pra)\s+)?(?:la\s+pelas|pelas|das|as)\s*$/.exec(n.slice(0,a.s));if(pa)hide(pa.index,a.s)}
  var between=function(x,y){return n.slice(x.e,y.s)};
  var b=T[1];
  if(b&&b.until&&!a.until){var bh2=b.h,bm2=b.m;if(!b.mid){if(!b.p&&!b.x&&a.h>=12&&bh2<12)bh2+=12;if(!b.p&&a.h>=12&&bh2<a.h&&bh2<12)bh2+=12}var em2=bh2*60+bm2;if(em2===0&&a.h*60+a.m>0)o.f='24:00';else if(em2>a.h*60+a.m)o.f=leoHM(bh2,bm2);if(o.f)hide(b.ust!=null?b.ust:b.s,b.e)}
  else if(b&&/^\s*(?:as|a|ate|-|–|e|até)?\s*$/.test(between(a,b).replace(/\b(?:as|a|ate)\b/g,''))&&/^\s*(?:as|a|ate|-|–|e)\s*$|^\s*$/.test(between(a,b))){
   var bh=b.h,bm=b.m;if(b.bare&&!b.p&&a.h>=12&&bh<12)bh+=12;if(!b.p&&a.p&&(a.p==='tarde'||a.p==='noite')&&bh<12)bh+=12;
   if(bh*60+bm===0&&a.h*60+a.m>0)o.f='24:00';else if(bh*60+bm>a.h*60+a.m){o.f=leoHM(bh,bm)}hide(a.e,b.e)}
  else if(a.pre!=null&&/^ate\b/.test(n.slice(a.pre))){/* só "até 21h": vira horário */}
  o.h=a.hm;
  if(!o.f){var re=/\b(?:por|durante|de)\s+(\d+|uma?|duas|dois|tres|meia)\s*(h|horas?|min(?:utos)?|hora)\b(?:\s+e\s+meia)?/g,m;re.lastIndex=0;
   if((m=re.exec(n))){var q=m[1]==='meia'?0.5:leoN(m[1]),mins=/^h/.test(m[2])?q*60:q;if(/e meia$/.test(m[0]))mins+=30;var e0=a.h*60+a.m+mins;if(mins>0&&e0<24*60){o.f=leoHM(Math.floor(e0/60),e0%60);hide(m.index,m.index+m[0].length)}}
   else{re=/\bmeia hora\b/;m=re.exec(n);if(m&&/\b(?:por|durante|de)\s+meia hora/.test(n)){var e1=a.h*60+a.m+30;if(e1<1440){o.f=leoHM(Math.floor(e1/60),e1%60);var st=n.search(/\b(?:por|durante|de)\s+meia hora/);hide(st,m.index+m[0].length)}}}}
  for(var k=1;k<T.length;k++)if(!(b&&k===1&&o.f))hide(T[k].ust!=null?T[k].ust:T[k].pre!=null?T[k].pre:T[k].s,T[k].e);
  if(a.until&&a.ust!=null)hide(a.ust,a.e);
 }
 o.t=leoTitle(orig,n,mask);o.hasD=!!(o.d||o.w);o.hasT=!!o.h;return o}

function leoHasWhen(s,now){var n=leoNorm(s);return leoDates(n,now).length>0||leoTimes(n).length>0||/^\s*(?:(?:de|pela|a|à|na|no|durante a)\s+(?:manha|tarde|noite|madrugada)|depois do almoco|depois da aula|depois do trabalho)\b/.test(n)}

/* Separa o texto em compromissos */
function leoSplit(text,now){var hard=text.replace(/([.!?])\s+(?=\S)/g,function(z,p,i){return p==='.'&&/(?:^|[\s(])(?:dra?|sra?|srta|profa?|sto|sta|av|pe|eng|enf|cel|gal)$/i.test(text.slice(0,i))?z:p+'\n'}).split(/\n+|;/).map(function(x){return x.trim()}).filter(Boolean),out=[];
 hard.forEach(function(h){
  // separadores leves: só corta se os dois lados têm data ou horário
  var parts=h.split(/(\s*,\s*|\s+e\s+|\s+depois\s+|\s+mais\s+tarde\s+|\s+[-–]\s+)/),cur=parts[0]||'';
  for(var i=1;i<parts.length;i+=2){var nxt=parts[i+1]||'';
   var nc=leoNorm(cur),nn=leoNorm(nxt),WDL='(?:segunda|terca|quarta|quinta|sexta|sabado|domingo)s?(?:[- ]feiras?)?';
   var lista=new RegExp('\\b(?:toda|todo|todas as|todos os|as|aos)\\s+'+WDL+'(?:\\s*(?:,|e)\\s*'+WDL+')*\\s*$').test(nc)&&new RegExp('^\\s*'+WDL+'\\b').test(nn);
   if(!lista&&leoHasWhen(nxt,now)&&leoHasWhen(cur,now))out.push(cur),cur=nxt;
   else cur+=parts[i]+nxt}
  out.push(cur);
 });
 // vários horários sem separador: "9h dentista 15h academia"
 var res=[];out.forEach(function(p){var n=leoNorm(p),T=leoTimes(n),D=leoDates(n,now);
  var anchors=T.filter(function(t,i){if(i===0)return true;if(t.until)return false;var a=T[i-1],btw=n.slice(a.e,t.s);return !/^\s*(?:as|a|ate|-|–|e)?\s*$/.test(btw)});
  if(anchors.length<2){res.push(p);return}
  var pre=leoPiece(p.slice(0,anchors[0].pre!=null?anchors[0].pre:anchors[0].s),now).t;
  var cuts=[];for(var i=1;i<anchors.length;i++){if(pre){cuts.push(anchors[i-1].e)}else cuts.push(anchors[i].pre!=null?anchors[i].pre:anchors[i].s)}
  // se o título vem antes, corta depois de cada horário (exceto o último)
  if(pre){cuts=[];for(var j=0;j<anchors.length-1;j++){var a=anchors[j],nb=anchors[j+1];var segEnd=a.e;
    // estende até o fim do intervalo "das 9 às 10"
    T.forEach(function(t){if(t.s>=a.e&&t.s<nb.s&&/^\s*(?:as|a|ate|-|–|e)?\s*$/.test(n.slice(segEnd,t.s)))segEnd=t.e});cuts.push(segEnd)}}
  var last=0;cuts.forEach(function(c){res.push(p.slice(last,c));last=c});res.push(p.slice(last))});
 return res.map(function(x){return x.trim()}).filter(Boolean)}

/* Tempo contado a partir de agora ("daqui a 2 horas", "em meia hora"), "terça da semana que vem" e "dia doze"
   viram data e hora escritas, antes do resto da análise. */
function leoRelativo(orig,now){
 var n=leoNorm(orig),F=[],m,re,today=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);
 var N='(\\d{1,3}|(?:vinte|trinta|quarenta|cinquenta)(?:\\s+e\\s+(?:um|dois|tres|quatro|cinco|seis|sete|oito|nove))?|'+Object.keys(LEO_HP).sort(function(a,b){return b.length-a.length}).join('|')+')';
 function num(x){return /^\d+$/.test(x)?+x:leoNX(x)}
 function dm(d){return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()}
 function poe(s,e,t){if(!F.some(function(x){return s<x.e&&e>x.s}))F.push({s:s,e:e,t:t})}
 re=new RegExp('\\b(?:daqui\\s+a|daqui|dentro\\s+de|em)\\s+(?:(meia\\s+hora)|'+N+'\\s*(horas?|h|minutos?|min)\\b(?:\\s+e\\s+(?:(meia)|'+N+'(?:\\s*(?:minutos?|min))?)\\b)?)','g');
 while((m=re.exec(n))){
  // "correr 5 km em 30 minutos" é duração: "em" só vale no começo ou no fim da frase
  if(/^em\b/.test(m[0])&&/\bde\s+(?:\d+|[a-z]+)\s*$/.test(n.slice(0,m.index)))continue;
  if(/^em\b/.test(m[0])&&n.slice(0,m.index).trim()&&(n.slice(m.index+m[0].length).trim()||/\b(?:km|quilometros?|paginas?|metros?)\s*$/.test(n.slice(0,m.index))))continue;
  var min=m[1]?30:/^h/.test(m[3])?num(m[2])*60+(m[4]?30:m[5]?num(m[5]):0):num(m[2]);if(!min||min>4320)continue;
  var q=new Date(now.getTime()+min*6e4);poe(m.index,m.index+m[0].length,'dia '+dm(q)+' às '+q.getHours()+'h'+String(q.getMinutes()).padStart(2,'0'))}
 var W='(segunda|terca|quarta|quinta|sexta|sabado|domingo)(?:[- ]feira)?',S='(?:semana que vem|proxima semana|semana seguinte)';
 re=new RegExp('\\b(?:(?:na|no)\\s+)?'+W+'\\s+(?:da|na)?\\s*'+S+'\\b|\\b(?:na\\s+)?'+S+'\\s*,?\\s*(?:(?:na|no)\\s+)?'+W+'\\b','g');
 while((m=re.exec(n))){var wd=LEO_WD[m[1]||m[2]],seg=leoAdd(today,(8-today.getDay())%7||7);poe(m.index,m.index+m[0].length,'dia '+dm(leoAdd(seg,(wd+6)%7)))}
 re=new RegExp('\\bdia\\s+((?:vinte|trinta)\\s+e\\s+(?:um|dois|tres|quatro|cinco|seis|sete|oito|nove)|trinta|primeiro|'+Object.keys(LEO_HP).sort(function(a,b){return b.length-a.length}).join('|')+')\\b','g');
 while((m=re.exec(n))){var D=m[1]==='primeiro'?1:leoNX(m[1]);if(D>=1&&D<=31)poe(m.index,m.index+m[0].length,'dia '+D)}
 re=new RegExp('\\b(?:dia\\s+)?((?:vinte|trinta)\\s+e\\s+(?:um|dois|tres|quatro|cinco|seis|sete|oito|nove)|trinta|primeiro|'+Object.keys(LEO_HP).sort(function(a,b){return b.length-a.length}).join('|')+')\\s+de\\s+(?='+LEO_MES.join('\\b|')+'\\b)','g');
 while((m=re.exec(n))){if(LEO_RUA.test(n.slice(0,m.index)))continue;var D1=m[1]==='primeiro'?1:leoNX(m[1]);if(D1>=1&&D1<=31)poe(m.index,m.index+m[0].length,'dia '+D1+' de ')}
 /* "no carnaval", "na véspera de natal": só quando a frase não tem outra data */
 if(typeof leoFerData==='function'&&!F.length&&!leoDates(n,now).length){re=new RegExp('\\b(?:no|na|neste|nesta)\\s+(?:feriado\\s+(?:de|do|da)\\s+)?('+LEO_FNOME.map(function(x){return x[0]}).join('|')+')\\b','g');
  while((m=re.exec(n))){var fd=leoFerData(m[1],now);if(fd)poe(m.index,m.index+m[0].length,'dia '+dm(fd))}}
 /* tempo dito por alto: "mês que vem", "no fim do mês", "daqui a 6 meses", "em março", "ceia de ano novo". Só quando o trecho não tem outra data */
 var ME='('+LEO_MES.join('|')+')',QV='(mes\\s+que\\s+vem|proximo\\s+mes|mes\\s+seguinte)',Y=today.getFullYear(),Mo=today.getMonth();
 function ult(y,k,d){return new Date(y,k,Math.min(d,new Date(y,k+1,0).getDate()),12)}
 function mesD(k){return new Date(Y+(k<Mo?1:0),k,1,12)}
 function so(s,e){var a=n.slice(0,s).split(/[,;.!?\n]|\s+e\s+/).pop(),b=n.slice(e).split(/[,;.!?\n]|\s+e\s+/)[0];return !leoDates(a+' '.repeat(e-s)+b,now).length}
 function alto(r,f){var x=new RegExp(r,'g'),k;while((k=x.exec(n))){var s=k.index,e=s+k[0].length,q=f(k,s,e);if(!q)continue;var d=q.d||q;if(d<today)continue;poe(q.d?e:s,e,(q.d?' ':'')+'dia '+dm(d))}}
 alto('\\b(?:no\\s+|n?o\\s+)?dia\\s+(\\d{1,2})\\s*,?\\s*(?:do\\s+|no\\s+|de\\s+)?'+QV+'\\b',function(k){return +k[1]&&+k[1]<32?ult(Y,Mo+1,+k[1]):null});
 alto('\\b(?:no\\s+|n?o\\s+)?'+QV+'\\s*,?\\s*(?:no\\s+|n?o\\s+)?dia\\s+(\\d{1,2})\\b',function(k){return +k[2]&&+k[2]<32?ult(Y,Mo+1,+k[2]):null});
 alto('\\b(?:(?:n[eo]s?t?e?|ness[ea]|o)\\s+)?(?:proximo\\s+(?:fim|final)\\s+de\\s+semana|(?:fim|final)\\s+de\\s+semana\\s+que\\s+vem)\\b',function(){return leoNext(today,6,true)});
 var ORD={primeir:1,segund:2,terceir:3,quart:4,ultim:-1};
 alto('\\b(?:(?:n?[ao])\\s+)?(primeir|segund|terceir|quart|ultim)[ao]\\s+(segunda|terca|quarta|quinta|sexta|sabado|domingo)(?:[- ]feira)?\\s+(?:de\\s+'+ME+'|do\\s+(?:'+QV+'|mes))\\b',function(k,s){if(/\btod[ao]s?\s*(?:[ao]s?\s*)?$/.test(n.slice(0,s)))return null;
  var o=ORD[k[1]],w=LEO_WD[k[2]],c=k[3]?mesD(LEO_MES.indexOf(k[3])):new Date(Y,Mo+(k[4]?1:0),1,12);
  function em(c){if(o<0){var u=new Date(c.getFullYear(),c.getMonth()+1,0,12);return leoAdd(u,-((u.getDay()-w+7)%7))}return leoAdd(leoNext(c,w,false),7*(o-1))}
  var d=em(c);return d<today?em(k[3]?new Date(c.getFullYear()+1,c.getMonth(),1,12):new Date(c.getFullYear(),c.getMonth()+1,1,12)):d});
 alto('\\b(?:(?:n?o|ate|ate\\s+o|la\\s+pelo|para\\s+o|pro)\\s+)?(comeco|inicio|meio|meados|fim|final)\\s+d(?:e\\s+'+ME+'|o\\s+(?:'+QV+'|mes))\\b',function(k,s,e){if(!so(s,e))return null;
  var c=k[2]?mesD(LEO_MES.indexOf(k[2])):new Date(Y,Mo+(k[3]?1:0),1,12),f=/^f/.test(k[1])?31:/^me/.test(k[1])?15:1,d=ult(c.getFullYear(),c.getMonth(),f);
  return d<today?ult(c.getFullYear()+(k[2]?1:0),c.getMonth()+(k[2]?0:1),f):d});
 alto('\\b(?:na\\s+)?primeira\\s+semana\\s+(?:de\\s+'+ME+'|do\\s+'+QV+')\\b',function(k,s,e){if(!so(s,e))return null;var c=k[1]?mesD(LEO_MES.indexOf(k[1])):new Date(Y,Mo+1,1,12),d=leoNext(c,1,false);if(d<today)d=leoNext(new Date(c.getFullYear()+1,c.getMonth(),1,12),1,false);return{d:d}});
 alto('\\b(?:daqui\\s+a|daqui|dentro\\s+de|em)\\s+(\\d{1,2}|'+Object.keys(LEO_NUM).join('|')+')\\s+(mes(?:es)?|anos?)(\\s+e\\s+meio)?\\b',function(k,s,e){var q=leoN(k[1]),a=/^a/.test(k[2]),t=q*(a?12:1);if(!q||t>120||!so(s,e))return null;var d=ult(Y,Mo+t+(a&&k[3]?6:0),today.getDate());return !a&&k[3]?leoAdd(d,15):d});
 alto('\\b(?:(?:n?o|para\\s+o|pro)\\s+)?'+QV+'\\b',function(k,s,e){return so(s,e)?new Date(Y,Mo+1,1,12):null});
 alto('\\bem\\s+'+ME+'(?:\\s+de\\s+(\\d{4}))?\\b',function(k,s,e){if(!so(s,e))return null;var i=LEO_MES.indexOf(k[1]);if(k[2])return{d:new Date(+k[2],i,1,12)};return{d:i===Mo?today:mesD(i)}});
 /* a festa fica na noite da véspera; o almoço, no próprio dia */
 function festa(nome,noite,s,e){if(!so(s,e))return null;var nat=nome==='natal',fd=nome==='pascoa'?leoPascoa(Y):nat?new Date(Y,11,noite?24:25,12):noite?new Date(Y,11,31,12):new Date(Y+(Mo||today.getDate()>1?1:0),0,1,12);if(fd<today)fd=nome==='pascoa'?leoPascoa(Y+1):new Date(fd.getFullYear()+1,fd.getMonth(),fd.getDate(),12);return{d:fd}}
 if(typeof leoPascoa==='function'){
  alto('\\b(ceia|jantar|almoco|cafe(?:\\s+da\\s+manha)?|festa|queima\\s+de\\s+fogos|fogos)\\s+(?:de|do|da)\\s+(natal|ano[ -]novo|reveillon|virada(?:\\s+do\\s+ano)?|pascoa)\\b',function(k,s,e){if(k[1]==='festa'&&k[2]==='natal')return null;return festa(k[2],!/^(?:almoco|cafe)/.test(k[1])&&k[2]!=='pascoa',s,e)});
  alto('(?:^|[,;.\\n]\\s*|\\s+e\\s+|\\bpassar\\s+(?:o\\s+|a\\s+)?)(natal|ano[ -]novo|reveillon|virada(?:\\s+do\\s+ano)?)(?=\\s*$|\\s*[,;.\\n]|\\s+(?:n[ao]s?|em|com|as|a|de\\s+\\d{4}|\\d)\\b)(?!\\s*,?\\s*vida\\s+nova)',function(k,s,e){var r=n.slice(e).split(/[,;.\n]/)[0],T=leoTimes(r)[0];return festa(k[1],/^(?:reveillon|virada)/.test(k[1])||/\bnoite\b/.test(r)||!!T&&T.h>=17,s,e)})}
 F.sort(function(a,b){return b.s-a.s}).forEach(function(x){orig=orig.slice(0,x.s)+x.t+orig.slice(x.e)});return orig}

/* "me avisa 1 hora antes", "com lembrete um dia antes": aviso próprio do compromisso, em minutos (av). Devolve o texto sem esse pedido. */
function leoAviso(orig){var n=leoNorm(orig),Q='(\\d{1,3}|meia|'+Object.keys(LEO_NUM).join('|')+')',
 m=new RegExp('[\\s,;.]*(?:\\b(?:e|com)\\s+)?\\b(?:(?:me|um|o)\\s+)*(?:avis(?:a|e|ar|o)|lembr(?:a|e|ar)|lembrete|alarme)(?:\\s+(?:me|de|com|uma?s))*\\s+'+Q+'\\s*(horas?|hrs?|hs?|minutos?|min|dias?|semanas?)(\\s+e\\s+meia)?\\s+antes\\b(?:\\s+d[aeo]\\b)?').exec(n);
 if(!m)return null;var u=/^h/.test(m[2])?60:/^m/.test(m[2])?1:/^d/.test(m[2])?1440:10080,q=m[1]==='meia'?.5:leoN(m[1]),av=Math.round(q*u+(m[3]?u/2:0));
 if(!av||av>10080)return null;return{antes:orig.slice(0,m.index),text:(orig.slice(0,m.index)+' '+orig.slice(m.index+m[0].length)).trim(),av:av}}

/* "por 7 dias", "durante duas semanas" → [começo, fim, dias] no texto */
function leoPor(n){var m=new RegExp('\\s*,?\\s*\\b(?:por|durante)\\s+(\\d{1,3}|'+Object.keys(LEO_NUM).join('|')+')\\s+(dias?|semanas?)\\b').exec(n);if(!m)return null;var q=leoN(m[1])*(/^s/.test(m[2])?7:1);return q>0&&q<=366?[m.index,m.index+m[0].length,q]:null}

/* "antibiótico de 8 em 8 horas por 7 dias": um compromisso por horário do dia, todo dia, até a última dose (ate).
   Sem hora dita, usa horários fáceis de lembrar (de 8 em 8: 6h, 14h e 22h) a partir do próximo. */
function leoDoses(orig,now,defDay){var n=leoNorm(orig),Q='(\\d{1,2}|quatro|seis|oito|doze|vinte\\s+e\\s+quatro)',
 m=new RegExp('\\b(?:de\\s+)?'+Q+'\\s*(?:horas?|hs?)?\\s+em\\s+\\1\\s*(?:horas?|hs?)\\b|\\b(?:a\\s+)?cada\\s+'+Q+'\\s*(?:horas|hs?)\\b|\\b(?:de\\s+)?(\\d{1,2})\\s*\\/\\s*\\3\\s*(?:horas?|hs?)\\b').exec(n);if(!m)return null;
 var x=m[1]||m[2]||m[3],N=/^vinte/.test(x)?24:leoN(x),INI={4:120,6:0,8:360,12:480,24:480};if(!(N in INI))return null;
 var r=orig.slice(0,m.index)+' '.repeat(m[0].length)+orig.slice(m.index+m[0].length),p=leoPor(leoNorm(r)),dias=p?p[2]:0;if(p)r=r.slice(0,p[0])+' '+r.slice(p[1]);
 r=r.replace(/\b(?:a\s+partir\s+d|come[cç](?:ando|a|ar)\s+(?:d)?|iniciando\s+(?:d)?)(?=(?:as|e)\b)/gi,'d').replace(/\bdas(?=\s+\d)/gi,'às').replace(/\b(?:come[cç]ando|iniciando)\s+/gi,'').replace(/\s+/g,' ').trim();
 var L=leoFrase(r,now,defDay,true);if(L.length!==1||L[0].dm||(L[0].w&&L[0].w.length<7))return null;var e=L[0],hj=leoYmd(now),M=N*60,D=leoDates(leoNorm(r),now).length>0&&!e.w,
 agora=now.getHours()*60+now.getMinutes(),h=e.h?+e.h.slice(0,2)*60+ +e.h.slice(3):null,base=D?e.d:defDay&&defDay>hj?defDay:hj,t=h==null?INI[N]:h;
 if(base===hj&&t<agora)t+=Math.ceil((agora-t)/M)*M;else if(base===hj&&h==null)while(t-M>=agora)t-=M;else if(h==null&&t<360)t+=Math.ceil((360-t)/M)*M;
 var out=[],b=new Date(base+'T12:00');for(var i=0;i<24/N;i++){var q=t+i*M,d=leoAdd(b,Math.floor(q/1440)),o={t:e.t,d:leoYmd(d),h:leoHM(Math.floor(q%1440/60),q%60),f:leoHM(Math.floor(Math.min(q%1440+15,1439)/60),Math.min(q%1440+15,1439)%60),w:[0,1,2,3,4,5,6],av:0,ds:N};if(dias)o.ate=leoYmd(leoAdd(d,dias-1));out.push(o)}
 return out}

/* "férias de 4 a 20 de janeiro", "do dia 28 ao dia 3", "viagem dia 10 por 5 dias": acha o primeiro e o último dia. */
function leoAteDia(orig,now){var n=leoNorm(orig),ME='('+LEO_MES.join('|')+')',hj=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12),
 DIA='(?:(dias?)\\s+)?(\\d{1,2})(?:o|º)?(?:\\s*\\/\\s*(\\d{1,2})(?:\\/(\\d{4}))?|\\s+de\\s+'+ME+'(?:\\s+de\\s+(\\d{4}))?)?',
 m=new RegExp('(?:\\b(de|do|dos|desde|entre)\\s+(?:o\\s+)?)?\\b'+DIA+'\\s+(a|ate|ao|e)\\s+(?:o\\s+)?'+DIA+'(?!\\s*(?:h\\b|hs\\b|hrs?\\b|horas?\\b|:|\\/|\\d|\\s(?:da|de)\\s+(?:manha|tarde|noite|madrugada)))\\b').exec(n);
 if(m&&(m[8]!=='e'||m[1]==='entre')&&(m[11]||m[13]||m[2])){
  var A=+m[3],B=+m[10],ma=m[4]?+m[4]-1:m[6]?LEO_MES.indexOf(m[6]):-1,mb=m[11]?+m[11]-1:m[13]?LEO_MES.indexOf(m[13]):-1,yb=+(m[12]||m[14]||0),ya=+(m[5]||m[7]||0);
  if(A&&B&&A<32&&B<32&&ma<12&&mb<12){var i,a,b,ok=0;
   for(i=-1;i<25&&!ok;i++){var y0=hj.getFullYear(),k=ma>=0?new Date(y0+i,ma,1,12):mb>=0?new Date(y0+i,mb-(A>B?1:0),1,12):new Date(y0,hj.getMonth()+i,1,12);
    if((ma>=0||mb>=0)&&i>8)break;a=new Date(k.getFullYear(),k.getMonth(),A,12);if(a.getMonth()!==k.getMonth())continue;
    b=mb>=0?new Date(a.getFullYear()+(mb<a.getMonth()||(mb===a.getMonth()&&B<A)?1:0),mb,B,12):new Date(a.getFullYear(),a.getMonth()+(B<A?1:0),B,12);if(b.getDate()!==B)continue;
    ok=b>=hj&&(ma>=0||mb>=0||a>=hj)&&(!ya||a.getFullYear()===ya)&&(!yb||b.getFullYear()===yb)&&b>a&&(b-a)/864e5<=366}
   if(ok)return{text:orig.slice(0,m.index)+' dia '+a.getDate()+'/'+(a.getMonth()+1)+'/'+a.getFullYear()+' '+orig.slice(m.index+m[0].length),d:leoYmd(a),ate:leoYmd(b)}}}
 var p=leoPor(n);return p&&(leoDates(n,now).length||/\b(?:viagem|viajar|ferias|folga|licenca)\b/.test(n))?{text:orig.slice(0,p[0])+' '+orig.slice(p[1]),dias:p[2]}:null}

/* "faxina a cada 15 dias", "academia dia sim, dia não", "terapia semana sim, semana não": repete de cd em cd dias a partir do primeiro (e.cd).
   No Brasil, "15 dias" são duas semanas: a faxina de sexta continua na sexta. */
function leoCada(orig,now,defDay){var n=leoNorm(orig),Q='(\\d{1,2}|'+Object.keys(LEO_NUM).join('|')+')',
 m=new RegExp('[\\s,]*\\b(?:(dia\\s+sim\\s*,?\\s*(?:e\\s+)?(?:outro|dia)\\s+nao|em\\s+dias\\s+alternados|dias\\s+alternados)|((?:uma\\s+)?semana\\s+sim\\s*,?\\s*(?:e\\s+)?(?:outra|semana)\\s+nao|quinzenalmente|toda\\s+quinzena)|(?:a\\s+)?cada\\s+'+Q+'\\s+(dias?|semanas?)|de\\s+'+Q+'\\s+em\\s+\\5\\s+(dias|semanas))\\b').exec(n);if(!m)return null;
 var q=leoN(m[3]||m[5]||''),cd=m[1]?2:m[2]?14:q*(/^s/.test(m[4]||m[6])?7:1);if(cd===15)cd=14;if(!cd||cd>84)return null;
 var L=leoParse(orig.slice(0,m.index)+' '+orig.slice(m.index+m[0].length),now,defDay);if(L.length!==1||L[0].dm||L[0].cd||L[0].ds||(L[0].w&&L[0].w.length>1&&L[0].w.length<7))return null;
 var o=L[0];if(o.w&&o.w.length===7){delete o.w}if(cd===1)o.w=[0,1,2,3,4,5,6];else if(cd===7)o.w=[new Date(o.d+'T12:00').getDay()];else{delete o.w;o.cd=cd}return[o]}

/* "dentista a cada 6 meses", "aniversário da Ana 3 de março todo ano": de tantos em tantos meses a partir do primeiro dia.
   mp: 'm6-12' = a cada 6 meses, no dia 12. Uma vez por mês usa dm, como "todo dia 12". */
function leoMeses(orig,now,defDay){var n=leoNorm(orig),Q='(\\d{1,2}|'+Object.keys(LEO_NUM).join('|')+')',
 m=new RegExp('[\\s,]*\\b(?:(tod[oa]s?\\s+(?:os\\s+)?anos?(?!\\s+novo)|anualmente|uma\\s+vez\\s+(?:por|ao|no)\\s+ano|(?:a\\s+)?cada\\s+ano)|(semestralmente|todo\\s+semestre|uma\\s+vez\\s+por\\s+semestre)|(trimestralmente|todo\\s+trimestre)|(bimestralmente)|(uma\\s+vez\\s+(?:por|ao|no)\\s+mes|todo\\s+(?:o\\s+)?mes|todos\\s+os\\s+meses|mensalmente|(?:a\\s+)?cada\\s+mes)|(?:a\\s+)?cada\\s+'+Q+'\\s+(meses|anos)|de\\s+'+Q+'\\s+em\\s+\\8\\s+(meses|anos))\\b').exec(n),nasc=0;
 if(!m){/* aniversário com dia e mês ditos, sem hora: é todo ano. "festa de aniversário sábado 20h" é uma vez só */
  if(!/^\s*(?:o\s+)?(?:aniversario|niver)\s+(?:d[aeo]s?|meu|minha)\b/.test(n)||leoTimes(n).length||!new RegExp('\\b\\d{1,2}(?:o|º)?\\s*(?:\\/\\s*\\d|de\\s+(?:'+LEO_MES.join('|')+'))').test(n))return null;nasc=1}
 var N=nasc||m[1]?12:m[2]?6:m[3]?3:m[4]?2:m[5]?1:leoN(m[6]||m[8])*(/^a/.test(m[7]||m[9])?12:1);if(!N||N>60)return null;
 var L=(nasc?leoFrase:leoParse)(nasc?orig:orig.slice(0,m.index)+' '+orig.slice(m.index+m[0].length),now,defDay);if(N===12&&L.length===1&&/^m12-/.test(L[0].mp||''))return L;if(L.length!==1||L[0].w||L[0].dm||L[0].cd||L[0].mp||L[0].ds||L[0].ate)return null;
 if(N===1)L[0].dm=+L[0].d.slice(8);else L[0].mp='m'+N+'-'+ +L[0].d.slice(8);return L}

/* Dias de um mês que não têm número fixo. mp: 'u5' = quinto dia útil, 'u-1' = último dia útil, 's1-1' = primeira segunda, 's-1-5' = última sexta.
   Para o salário, sábado conta como dia útil; domingo e feriado nacional, não. */
function leoMp(mp,y,m){var a=/^([us])(-?\d+)(?:-(\d))?$/.exec(mp),o=+a[2],fim=new Date(y,m+1,0).getDate(),L=[],i,d;
 for(i=1;i<=fim;i++){d=new Date(y,m,i,12);if(a[1]==='s'?d.getDay()===+a[3]:d.getDay()&&!(typeof leoFeriados==='function'&&(leoFeriados(y)[leoYmd(d)]||[]).some(function(x){return x.k==='n'})))L.push(d)}
 return L[o<0?L.length+o:o-1]||L[L.length-1]}
var LEO_ORD={primeir:1,segund:2,terceir:3,quart:4,quint:5,sext:6,setim:7,oitav:8,non:9,decim:10,ultim:-1};
/* "salário todo quinto dia útil", "reunião toda primeira segunda do mês" */
function leoMensal(orig,now,defDay){var n=leoNorm(orig),O='(?:('+Object.keys(LEO_ORD).join('|')+')[oa]|(\\d{1,2})\\s*[oaºª°]?)',MES='(\\s*,?\\s*(?:de\\s+|do\\s+)?(?:todo\\s+(?:o\\s+)?mes|todos\\s+os\\s+meses|cada\\s+mes|mes))?',
 m=new RegExp('(?:\\b(todo\\s+mes|todos\\s+os\\s+meses|mensalmente)\\s*,?\\s*)?(?:\\b(tod[oa]s?(?:\\s+[oa]s?)?|ate\\s+o|n?[oa])\\s+)?\\b'+O+'\\s+(?:(dia\\s+util)|(segunda|terca|quarta|quinta|sexta|sabado|domingo)(?:[- ]feira)?)\\b'+MES).exec(n);if(!m)return null;
 var o=m[3]?LEO_ORD[m[3]]:+m[4],rep=!!(m[1]||/^tod/.test(m[2]||'')||/tod|cada/.test(m[7]||''));if(!o||o>22)return null;
 if(m[6]&&(!rep||m[4]||o>4))return null;
 var L=leoParse(orig.slice(0,m.index)+' '+orig.slice(m.index+m[0].length),now,defDay);if(L.length!==1||L[0].w||L[0].dm||L[0].cd||L[0].ds)return null;
 var mp=m[5]?'u'+o:'s'+o+'-'+LEO_WD[m[6]],hj=leoYmd(now),i=0,d,c;do{c=new Date(now.getFullYear(),now.getMonth()+i++,1,12);d=leoYmd(leoMp(mp,c.getFullYear(),c.getMonth()))}while(d<hj);
 L[0].d=d;if(rep)L[0].mp=mp;return L}

/* "IPTU em 10 vezes a partir de janeiro", "geladeira em 12x todo dia 10": uma vez por mês, até a última parcela */
function leoParcelas(orig,now,defDay){var n=leoNorm(orig),Q='(\\d{1,2}|'+Object.keys(LEO_NUM).join('|')+')',m=new RegExp('\\s*,?\\s*\\b(?:em|de|sao)\\s+'+Q+'\\s*(?:x\\b(?:\\s+de\\s+(?:r\\$\\s*)?[\\d.,]+)?|vezes|parcelas|prestacoes)').exec(n);if(!m)return null;
 var q=leoN(m[1]);if(q<2||q>60)return null;var r=orig.slice(0,m.index)+' '.repeat(m[0].length)+orig.slice(m.index+m[0].length),
 c=new RegExp('\\s*,?\\s*\\b(?:a\\s+partir\\s+d[eo]|comecando\\s+em|comecando\\s+no|comecando)\\s+(?:('+LEO_MES.join('|')+')|(mes\\s+que\\s+vem|proximo\\s+mes))\\b').exec(leoNorm(r)),ini=null;
 if(c){var k=c[1]?LEO_MES.indexOf(c[1]):now.getMonth()+1;ini=new Date(now.getFullYear()+(c[1]&&k<now.getMonth()?1:0),k,1,12);r=r.slice(0,c.index)+' '+r.slice(c.index+c[0].length)}
 var tem=leoDates(leoNorm(r),now).length>0;if(!tem&&!ini)return null;
 var L=leoParse(r,now,defDay);if(L.length!==1||L[0].w||L[0].cd||L[0].mp||L[0].ds)return null;var e=L[0],dia=tem?e.dm||+e.d.slice(8):1,
 p=ini||new Date(+e.d.slice(0,4),+e.d.slice(5,7)-1,1,12);
 function no(i){return leoYmd(new Date(p.getFullYear(),p.getMonth()+i,Math.min(dia,new Date(p.getFullYear(),p.getMonth()+i+1,0).getDate()),12))}
 e.d=no(0);if(e.d<leoYmd(now)&&ini){ini=p=new Date(p.getFullYear(),p.getMonth()+1,1,12);e.d=no(0)}e.dm=dia;e.ate=no(q-1);return L}

/* "academia seg qua sex", "trabalho de segunda a quinta das 8 às 18", "inglês terças e quintas": vira "toda segunda, quarta e sexta" */
function leoSemana(t){t=t.replace(/\b(seg|ter|qua|qui|sex|s[aá]b|dom)\.?\s+(a|à|ao|até)\s+(seg|ter|qua|qui|sex|s[aá]b|dom)\b\.?(?![\wà-ú])/gi,function(z,a,b,c){var X={seg:'segunda',ter:'terça',qua:'quarta',qui:'quinta',sex:'sexta',sab:'sábado',dom:'domingo'};return X[leoNorm(a)]+' a '+X[leoNorm(c)]});
 var AB={seg:'segunda',ter:'terça',qua:'quarta',qui:'quinta',sex:'sexta',sab:'sábado',dom:'domingo'},NO=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
 function toda(L){return'toda '+(L.length>1?L.slice(0,-1).join(', ')+' e ':'')+L[L.length-1]}
 t=t.replace(/(?:\b(?:toda|todo|de)\s+)?\b(?:seg|ter|qua|qui|sex|s[aá]b|dom)\.?(?:\s*(?:,|\/|-|\be\b|\s)\s*(?:seg|ter|qua|qui|sex|s[aá]b|dom)\b\.?)+(?![\wà-ú])/gi,function(z){var L=leoNorm(z).match(/seg|ter|qua|qui|sex|sab|dom/g).map(function(x){return AB[x]});return toda(L)});
 t=t.replace(/\b(seg|ter|qua|qui|sex|s[aá]b|dom)\.?\s+(?=(?:[àa]s\s+)?\d{1,2}(?:h|:\d))/gi,function(z,x){return AB[leoNorm(x)]+' '});
 var n=leoNorm(t),D='(segunda|terca|quarta|quinta|sexta|sabado|domingo)(?:[- ]feira)?',m=new RegExp('\\b(?:(?:de|da|toda)\\s+)?'+D+'\\s+(?:a|ate)\\s+(?:a\\s+|o\\s+)?'+D+'\\b(?!\\s+(?:que\\s+vem|da\\s+semana))').exec(n);
 if(m&&!/\b(?:viagem|viajar|ferias|folga|licenca|hotel|mudar?|passar?|remarcar?)\b/.test(n)&&!(m[1]==='segunda'&&m[2]==='sexta')){var a=LEO_WD[m[1]],b=LEO_WD[m[2]],L=[a];while(a!==b){a=(a+1)%7;L.push(a)}
  if(L.length>1)t=t.slice(0,m.index)+toda(L.map(function(x){return NO[x]}))+t.slice(m.index+m[0].length)}
 n=leoNorm(t);m=/(?:^|[^\w])(segundas|tercas|quartas|quintas|sextas|sabados|domingos)(?:[- ]feiras)?(?=\s+e\s|\s*,|\s+(?:as|das|a|ao|ate|por|de)\b|\s+\d|\s*$)/.exec(n);
 if(m&&!/\b(?:as|aos|nas|nos|todas\s+as|todos\s+os)\s*$/.test(n.slice(0,m.index+(/^\w/.test(m[0])?0:1)))){var i=m.index+(/^\w/.test(m[0])?0:1);t=t.slice(0,i)+(/^(?:sab|dom)/.test(m[1])?'todos os ':'todas as ')+t.slice(i)}
 return t}

/* repetição com fim: "terças e quintas até junho", "toda quarta por 2 meses", "todo dia até 30/6" */
function leoFim(orig,now,defDay){var n=leoNorm(orig),ME='('+LEO_MES.join('|')+')',Q='(\\d{1,2}|'+Object.keys(LEO_NUM).join('|')+')',hj=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12),
 m=new RegExp('\\s*,?\\s*\\b(?:por|durante)\\s+'+Q+'\\s+mes(?:es)?\\b').exec(n),s,e,fim=null,meses=0,anual=false;
 if(m){meses=leoN(m[1]);s=m.index;e=s+m[0].length}
 else{var re=/\s*,?\s*\bate\s+(?:o\s+|a\s+)?/g;while(!fim&&(m=re.exec(n))){s=m.index;var i=s+m[0].length,c=n.slice(i),k=new RegExp('^(?:(?:fim|final)\\s+d(?:e|o)\\s+)?(?:(?:mes\\s+de\\s+)?'+ME+'(?:\\s+de\\s+(\\d{4}))?|(ano)|(mes\\s+que\\s+vem)|(mes))\\b').exec(c);
   if(k&&(k[1]||/^(?:fim|final)|^mes\s+que/.test(k[0]))){var M=k[1]?LEO_MES.indexOf(k[1]):k[3]?11:hj.getMonth()+(k[4]?1:0),Y=k[2]?+k[2]:hj.getFullYear()+(k[1]&&M<hj.getMonth()?1:0);fim=new Date(Y,M+1,0,12);anual=!!k[1]&&!k[2];e=i+k[0].length}
   else{var D=leoDates(c,now).filter(function(x){return x.s===0&&x.date&&!x.w&&!x.dm})[0];if(D){fim=D.date;e=i+D.e}}}}
 if(!meses&&!fim)return null;
 var L=leoParse(orig.slice(0,s)+' '+orig.slice(e),now,defDay);if(!L.length||L.some(function(x){return x.ate||x.ds||!(x.w||x.dm||x.cd||x.mp)}))return null;
 L.forEach(function(x){var d=new Date(x.d+'T12:00'),f=fim||leoAdd(new Date(d.getFullYear(),d.getMonth()+meses,Math.min(d.getDate(),new Date(d.getFullYear(),d.getMonth()+meses+1,0).getDate()),12),-1);if(leoYmd(f)<x.d&&anual)f=new Date(f.getFullYear()+1,f.getMonth()+1,0,12);if(leoYmd(f)>=x.d)x.ate=leoYmd(f)});return L}

/* "aula segunda e quarta 19h a partir de 1º de fevereiro", "começando dia 10": quando a repetição começa.
   Sem repetição, a data vira o dia do compromisso. "a partir das 19h" é hora e fica como está. */
function leoInicio(orig,now,defDay){var n=leoNorm(orig),re=/\s*,?\s*\b(?:a partir|comecando|iniciando|com inicio)\s+(?:d[aeo]|em|n[ao])?\s*(?=\S)/g,m,k,D=null,s,e;
 while(!D&&(m=re.exec(n))){s=m.index;var i=s+m[0].length,c=orig.slice(i);k=new RegExp('^(?:o\\s+)?(?:mes\\s+de\\s+|comeco\\s+de\\s+)?('+LEO_MES.join('|')+')(?:\\s+de\\s+(\\d{4}))?\\b').exec(n.slice(i));
  if(k){var M=LEO_MES.indexOf(k[1]);D=new Date(k[2]?+k[2]:now.getFullYear()+(M<now.getMonth()?1:0),M,1,12);e=i+k[0].length;continue}
  c=c.replace(/^1\s*[ºo°](?=\s)/i,'1');var x=leoDates(leoNorm(c),now).filter(function(y){return y.s===0&&y.date&&!y.w&&!y.dm})[0];if(x){D=x.date;e=i+x.e+(orig.length-i-c.length)}}
 if(!D)return null;var hj=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12),L=leoParse(orig.slice(0,s)+' '+orig.slice(e),now,defDay);if(!L.length||D<hj)return null;
 /* "natação terça e quinta 8h a partir de fevereiro": começo marcado quer dizer toda semana */
 if(L.length>1){if(L.some(function(x){return x.t!==L[0].t||x.h!==L[0].h||x.w||x.dm||x.cd||x.mp||x.ate||x.ds}))return null;L=[Object.assign({},L[0],{w:L.map(function(x){return new Date(x.d+'T12:00').getDay()}).sort()})]}
 var o=L[0],q;if(o.w){if(o.ate&&o.ate<leoYmd(D))return null;for(q=0;q<7&&o.w.indexOf(leoAdd(D,q).getDay())<0;)q++;o.d=leoYmd(leoAdd(D,q))}
 else if(o.dm){var d=new Date(D.getFullYear(),D.getMonth(),1,12);for(q=0;q<2;q++){var u=new Date(d.getFullYear(),d.getMonth()+q,Math.min(o.dm,new Date(d.getFullYear(),d.getMonth()+q+1,0).getDate()),12);if(u>=D){o.d=leoYmd(u);break}}}
 else if(/^m/.test(o.mp||'')&&!o.ate){o.d=leoYmd(D);o.mp=o.mp.replace(/-\d+$/,'-'+D.getDate())}
 else if(o.mp||o.ds||o.ate)return null;else o.d=leoYmd(D);
 return L}

/* Entrada principal: texto → [{t,d,h,f,w?,dm?,cd?,mp?,ate?,av?}]. ate: último dia (viagem de vários dias) ou fim da repetição. */
function leoParse(text,now,defDay){now=now||new Date();text=String(text||'');
 /* "pilates terça e quinta 7 e meia": hora dita sem o "às", logo depois do dia */
 text=text.replace(/(\b(?:segunda|ter[cç]a|quarta|quinta|sexta)(?:-feira)?|\bs[aá]bado|\bdomingo|\bhoje|\bamanh[aã])\s*,?\s+(\d{1,2})\s+e\s+(meia|quinze)(?![\wà-ú])(?!\s+(?:h|horas?|km|quilos?|reais|p[aá]ginas?)\b)/gi,function(z,d,h,q){return+h<24?d+' às '+h+' e '+q:z});
 /* "reunião 9-10h", "de 9 a 10": das 9 às 10. "tomar água às 10, 12 e 14h": três horários */
 text=text.replace(/(^|\s)(\d{1,2}(?:[:h]\d\d)?)\s*[-–]\s*(\d{1,2}(?:h\d\d|:\d\d|\s?hs?\b|\s?horas\b))/gi,function(z,a,b,c,i){return +b.match(/^\d+/)[0]<24&&!/\bdias?$/i.test(text.slice(0,i))?a+'das '+b+' às '+c:z});
 if(!/\b(?:f[eé]rias|viagem|folga|licen[cç]a|hotel)\b/i.test(text))text=text.replace(/\bde\s+(\d{1,2})\s+(?:a|à|às|as|até)\s+(\d{1,2})(?=\s*(?:$|[,.;]|h\b|(?:hoje|amanh[aã]|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo|da\s+(?:manh[aã]|tarde|noite))(?![\wà-ú])))/gi,function(z,a,b){return+a<24&&+b<=24&&(+a<+b||+b<=12)?'das '+a+' às '+b:z});
 var horas=0;text=text.replace(/(\s|^)([àa]s)\s+(\d{1,2})h?((?:\s*,\s*\d{1,2}h?)*)\s*(?:,|\be\b)\s*(\d{1,2})\s?h(?!\d)/gi,function(z,a,b,c,d,e){if(d)horas=1;return d?a+[c].concat(d.match(/\d+/g),e).map(function(x){return b+' '+x+'h'}).join(' e '):z});
 /* "remédio às 8h, 14h e 20h todo dia": a repetição vale para todos os horários */
 if(horas){var H=leoParse(text,now,defDay),R=H.filter(function(e){return e.w})[0];if(R&&H.every(function(e){return e.t===H[0].t}))H.forEach(function(e){if(!e.w){e.w=R.w.slice();e.d=R.d}});return H}
 var I=/\bem\s+\S+\s+(?:vezes|x|parcelas)\b/i.test(text)?null:leoInicio(text,now,defDay);if(I)return I;text=text.replace(/\ba partir d[ae]s\s+(?=\S)/gi,'às ');
 var W='((?:segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo)(?:-feira)?)',re=new RegExp('\\b'+W+'\\s+(?='+W+'\\s*(?:,|e\\b|\\s(?:segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo)))','gi');text=text.replace(re,'$1, ');
 text=leoSemana(text);var A=leoAviso(text),out,i;
 if(A){out=leoParse(A.text,now,defDay);var c=A.antes.trim()?leoParse(A.antes,now,defDay).length:1,u=out[Math.max(0,Math.min(c,out.length)-1)];if(u)out.forEach(function(e){if(e===u||(u.ds&&e.ds&&e.t===u.t))e.av=A.av});return out}
 /* "3 vezes ao dia" é de 8 em 8 horas */
 text=text.replace(/\b(2|3|4|duas|tr[eê]s|quatro)\s*(?:vezes|x)\s+(?:ao|por)\s+dia\b/i,function(z,q){return{2:'de 12 em 12 horas',d:'de 12 em 12 horas',3:'de 8 em 8 horas',t:'de 8 em 8 horas',4:'de 6 em 6 horas',q:'de 6 em 6 horas'}[q.charAt(0).toLowerCase()]});
 out=leoDoses(text,now,defDay)||leoParcelas(text,now,defDay)||leoFim(text,now,defDay)||leoMensal(text,now,defDay);if(out)return out;out=leoCada(text,now,defDay)||leoMeses(text,now,defDay);if(out)return out;
 var V=leoAteDia(text,now);out=leoFrase(V?V.text:text,now,defDay);if(!V)return out;
 if(V.dias){if(out.length!==1||V.dias<2)return V.dias<2&&out.length===1?out:leoFrase(text,now,defDay);var o=out[0];o.ate=leoYmd(leoAdd(new Date(o.d+'T12:00'),V.dias-1));if(o.h&&!o.w&&!o.dm)o.w=[0,1,2,3,4,5,6];return out}
 for(i=0;i<out.length;i++)if(out[i].d===V.d&&!out[i].dm){out[i].ate=V.ate;if(out[i].h&&!out[i].w)out[i].w=[0,1,2,3,4,5,6];return out}
 return leoFrase(text,now,defDay)}
function leoFrase(text,now,defDay,cru){now=now||new Date();var today=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12),base=defDay?new Date(defDay+'T12:00'):today;
 text=String(text||'').replace(/\b(manh[aã]|tarde|noite|madrugada)\s*,\s*(?=(?:[àa]s|das)\s)/gi,'$1 ');
 var P=leoSplit(leoExtenso(leoRelativo(text,now)),now).map(function(s){return leoPiece(s,now)}),out=[],ctxD=null;
 var gid=0,cPer='';
 function fillT(g,h,f){out.forEach(function(e){if(e.g===g&&!e.h){e.h=h;e.f=f}})}
 for(var i=0;i<P.length;i++){var p=P[i];
  if(!p.t){var nx=P[i+1];
   if(nx&&(nx.t||!out.length)){
    if(p.hasD&&nx.hasD&&nx.t){out.push({t:nx.t,d:p.d||nx.d||base,h:nx.h||p.h,f:nx.h?nx.f:p.f,w:p.w,ex:1,g:gid+1});continue}
    if(!nx.hasD&&p.hasD){nx.d=p.d;nx.w=nx.w||p.w;nx.hasD=true}if(!nx.h&&p.h){nx.h=p.h;nx.f=p.f}if(p.weekly)nx.weekly=1;continue}
   if(out.length){var l=out[out.length-1];
    if(p.hasD&&l.ex){out.push({t:l.t,d:p.d||l.d,h:p.h||l.h,f:p.h?p.f:l.f,w:p.w||null,ex:1,g:l.g});if(p.h)fillT(l.g,p.h,p.f);continue}
    if(p.hasD){if(p.d)l.d=p.d;if(p.w)l.w=p.w;l.ex=1}
    if(p.h){if(!l.h)fillT(l.g,p.h,p.f);else if(p.h!==l.h)out.push({t:l.t,d:l.d,h:p.h,f:p.f,w:l.w,ex:l.ex,g:l.g})}
    if(p.weekly&&!l.w)l.w=[l.d.getDay()]}
   continue}
  /* "hoje à noite às 8 jantar e às 10 filme": a segunda hora também é da noite */
  if(p.per||p.hasD)cPer=p.per;else if(cPer==='noite'&&!p.f&&p.solta>=5&&p.solta<=11&&out.length&&p.h<out[out.length-1].h&&leoHM(p.solta+12)>out[out.length-1].h)p.h=leoHM(p.solta+12,+p.h.slice(3));
  if(p.d)ctxD=p.d;var d=p.d||ctxD||base;
  if(!cru&&p.h){var hm=+p.h.slice(0,2)*60+ +p.h.slice(3),passou=+d===+today&&hm<now.getHours()*60+now.getMinutes(),
   /* "jantar sábado às 8" é à noite; "cinema às 9", dito à tarde, também: as 9 da manhã já passaram */
   noite=!p.zero&&!p.per&&p.solta>=5&&p.solta<=11&&(/^(?:jantar|janta|happy hour|balada)\b/.test(leoNorm(p.t))||(passou&&hm+720>now.getHours()*60+now.getMinutes()&&/\b(?:cinema|filme|teatro|show|festa|pizza|bar|barzinho|jogo|futebol|culto|missa|sair)\b/.test(leoNorm(p.t))));
   if(noite){cPer='noite';p.h=leoHM(+p.h.slice(0,2)+12,+p.h.slice(3));if(p.f&&p.f<'12:00')p.f=leoHM(+p.f.slice(0,2)+12,+p.f.slice(3))}
   /* "hoje à meia-noite" é a noite de hoje, então já é o dia seguinte; "31/12 à meia-noite" é a virada */
   else if(!p.w&&(passou&&p.h<'05:00'||p.h==='00:00'&&!p.dm&&d.getMonth()===11&&d.getDate()===31))d=leoAdd(d,1)}
  var w=p.w||(p.weekly?[d.getDay()]:null);
  gid++;out.push({t:p.t,d:d,h:p.h,f:p.f,w:w,ex:!!(p.d||p.w),g:gid,dm:p.d&&!w?p.dm:0,sm:p.same&&d===p.d})}
 var nowM=now.getHours()*60+now.getMinutes();
 /* "sexta 9h" dito numa sexta depois das 9h: é a próxima sexta, não um horário que já passou */
 out.forEach(function(e){if(e.sm&&!e.w&&e.h&&+e.d===+today){var a=e.h.split(':');if(+a[0]*60+ +a[1]<nowM)e.d=leoAdd(today,7)}});
 return out.map(function(e){var o={t:e.t.slice(0,120),d:leoYmd(e.d instanceof Date?e.d:base),h:e.h||'',f:e.h&&e.f?e.f:''};if(e.w&&e.w.length)o.w=e.w.slice().sort();else if(e.dm)o.dm=e.dm;return o})}

/* ===== Metas: plano montado no aparelho ===== */
var LEO_GOALS=[
 {k:/\b(enem|vestibular|fuvest|unicamp|prova|provas|concurso|oab|faculdade|estudar|estudo|materia|matematica|fisica|quimica|biologia|historia|geografia|redacao|portugues|recuperacao|tcc)\b/,em:'📚',n:5,min:60,per:'noite',
  st:function(n){if(/\benem|vestibular\b/.test(n))return['Simulado curto para ver onde você está','Matemática básica: frações e porcentagem','Linguagens: interpretação de texto','Redação: estrutura da dissertação','Ciências da Natureza: revisão de base','Ciências Humanas: história do Brasil','Matemática: funções e gráficos','Redação: treinar uma introdução','Física: cinemática','Química: estequiometria','Biologia: ecologia','Geografia: clima e meio ambiente','Redação completa com tempo marcado','Revisar os erros do simulado','Simulado completo','Revisão final dos pontos fracos'];
   if(/\bconcurso|oab\b/.test(n))return['Ler o edital e listar as matérias','Montar o cronograma por matéria','Português: gramática','Raciocínio lógico','Direito constitucional','Matéria específica 1','Questões da banca','Revisão com resumos','Matéria específica 2','Questões comentadas','Simulado com tempo','Revisar os erros','Revisão final'];
   if(/\btcc\b/.test(n))return['Definir o tema e a pergunta','Levantar 10 referências','Fichar as leituras','Escrever a introdução','Escrever a metodologia','Desenvolvimento: parte 1','Desenvolvimento: parte 2','Conclusão','Revisar formatação e citações','Revisão final com o orientador'];
   return['Listar o conteúdo que vai cair','Resumo do primeiro assunto','Exercícios do primeiro assunto','Resumo do segundo assunto','Exercícios do segundo assunto','Revisar o que errou','Resumo do terceiro assunto','Exercícios mistos','Simulado com tempo','Revisão final']}},
 {k:/\b(ingles|espanhol|frances|alemao|italiano|japones|coreano|chines|idioma|lingua|fluente|fluencia|libras)\b/,em:'🌎',n:5,min:30,per:'qualquer',
  st:function(){return['Teste de nível rápido','Vocabulário do dia a dia: 20 palavras','Pronúncia: sons básicos','Verbos mais usados no presente','Ouvir um podcast curto e anotar','Frases para se apresentar','Passado: verbos regulares','Assistir um vídeo com legenda no idioma','Vocabulário: trabalho e estudo','Escrever um parágrafo sobre seu dia','Conversar sozinho em voz alta por 5 min','Futuro e planos','Ler um texto curto','Revisar as palavras da semana']}},
 {k:/\b(correr|corrida|km|maratona|meia maratona|caminhar|caminhada|pedalar|bike|ciclismo|nadar|natacao)\b/,em:'🏃',n:3,min:45,per:'manha',
  st:function(n){if(/\bnad/.test(n))return['Adaptação na água','Respiração e flutuação','Pernada de crawl','Braçada de crawl','Crawl completo: 4 x 25 m','Crawl: 6 x 25 m','Crawl: 4 x 50 m','Crawl: 200 m contínuos','Crawl: 300 m contínuos','Teste: 400 m'];
   if(/\bpedal|bike|ciclismo\b/.test(n))return['Pedal leve de 30 min','Pedal de 45 min','Subidas curtas','Pedal de 1 h','Intervalado leve','Pedal longo','Recuperação ativa','Pedal de 1 h 30'];
   return['Caminhada rápida de 30 min','Trote 1 min, caminhada 2 min (x8)','Trote 2 min, caminhada 2 min (x6)','Trote 3 min, caminhada 1 min (x5)','Trote 5 min, caminhada 1 min (x4)','Corrida leve de 15 min','Corrida leve de 20 min','Corrida leve de 25 min','Corrida de 3 km','Corrida de 4 km','Corrida de 5 km no seu ritmo','Treino leve de recuperação']}},
 {k:/\b(academia|musculacao|treino|treinar|emagrecer|perder peso|kg|quilos|massa|hipertrofia|abdominal|crossfit|funcional|exercicio|exercicios|shape|definir)\b/,em:'💪',n:4,min:60,per:'manha',
  st:function(){return['Treino A: peito, ombro e tríceps','Treino B: costas e bíceps','Treino C: pernas e abdômen','Cardio de 30 min e alongamento','Treino A com mais carga','Treino B com mais carga','Treino C com mais carga','Cardio intervalado de 20 min','Medir o progresso e ajustar']}},
 {k:/\b(ler|leitura|livro|livros|paginas)\b/,em:'📖',n:6,min:30,per:'noite',
  st:function(n){var q=/(\d+)\s+livros?/.exec(n);return['Escolher o próximo livro','Ler 20 páginas','Ler 20 páginas','Ler 25 páginas','Anotar uma ideia do que leu','Ler 25 páginas','Ler 30 páginas','Terminar o livro'+(q?' (1 de '+q[1]+')':''),'Escolher o próximo livro']}},
 {k:/\b(violao|guitarra|piano|teclado|bateria|cantar|canto|ukulele|baixo|musica|instrumento|flauta|violino)\b/,em:'🎸',n:5,min:30,per:'noite',
  st:function(){return['Postura e afinação','Primeiros acordes: Em e Am','Troca de acordes devagar','Ritmo básico com batida para baixo','Acordes C, G e D','Primeira música simples','Troca de acordes com metrônomo','Batida mais completa','Segunda música','Tocar a música inteira sem parar','Gravar você tocando']}},
 {k:/\b(programar|programacao|codigo|python|javascript|java|site|app|aplicativo|desenvolvedor|dev|software|html|css|react|dados|sql)\b/,em:'💻',n:4,min:60,per:'noite',
  st:function(){return['Preparar o ambiente no computador','Lógica: variáveis e tipos','Condições e repetições','Funções','Listas e objetos','Mini projeto 1: calculadora','Ler e entender erros','Mini projeto 2: lista de tarefas','Versionar com Git','Publicar o projeto','Escolher o próximo projeto']}},
 {k:/\b(dinheiro|economizar|poupar|guardar|investir|investimento|financas|financeira|divida|dividas|reserva|gastos|orcamento|renda|reais|r\$)\b/,em:'💰',n:1,min:30,per:'qualquer',
  st:function(){return['Anotar todos os gastos do mês','Separar gastos fixos e variáveis','Definir quanto guardar por mês','Cortar um gasto que não faz falta','Abrir uma reserva de emergência','Revisar o mês e ajustar','Pesquisar um investimento simples','Fazer o primeiro aporte']}},
 {k:/\b(meditar|meditacao|ansiedade|calma|respirar|respiracao|dormir melhor|sono|mindfulness|yoga|ioga|alongar|alongamento)\b/,em:'🧘',n:7,min:15,per:'noite',
  st:function(){return['Respiração 4-7-8 por 5 min','Meditação guiada de 10 min','Escaneamento do corpo','Respiração e atenção nos sons','Meditação de 15 min','Escrever 3 coisas boas do dia','Meditação sem guia de 10 min']}},
 {k:/\b(desenhar|desenho|pintar|pintura|arte|ilustracao|fotografia|foto|edicao|editar video|video|design)\b/,em:'🎨',n:4,min:45,per:'noite',
  st:function(){return['Formas básicas e linhas','Luz e sombra','Proporção','Copiar uma referência','Estudo de cores','Criar algo do zero','Mostrar para alguém e pedir opinião','Projeto final']}},
 {k:/\b(escrever|escrita|livro proprio|blog|roteiro|poesia|poema|conto|redigir)\b/,em:'✍️',n:5,min:30,per:'manha',
  st:function(){return['Definir a ideia em uma frase','Esboço dos capítulos ou partes','Escrever 500 palavras','Escrever 500 palavras','Escrever 700 palavras','Reler e cortar o que sobra','Escrever 700 palavras','Revisão final']}}
];
/* Metas: o que a pessoa já decidiu (dia da semana, hora e duração) vale mais que o palpite do Léo.
   "correr toda segunda, às sete" → dias [1], hora 07:00. Devolve também a frase sem isso, para o título. */
/* Meta é coisa que se repete: "caminhar segunda, quarta e sexta" quer dizer toda semana. Prazo ("até sexta") e nome ("a segunda faculdade") ficam como estão. */
function leoMetaDias(t){var n=leoNorm(t),D='(?:segunda|terca|quarta|quinta|sexta|sabado|domingo)s?(?:[- ]feiras?)?',
 m=new RegExp('\\b(?:(?:as|aos|nas|nos|na|no|de|toda|todo|todas as|todos os)\\s+)?('+D+'(?:\\s*(?:,\\s*e\\b|,|\\be\\b|\\s)\\s*(?:(?:as|aos|nas|nos|na|no)\\s+)?'+D+')*)(?=\\s*$|\\s*,|\\s+(?:as|a|ao|das|de|pela|por|antes|depois|cedo|em|com|ate|\\d)\\b)').exec(n);
 if(!m||new RegExp(D+'\\s+(?:a|ate)\\s+(?:a\\s+|o\\s+)?'+D).test(n))return t;
 var um=!/segunda.*(?:terca|quarta|quinta|sexta|sabado|domingo)|terca.*(?:quarta|quinta|sexta|sabado|domingo|segunda)|(?:quarta|quinta|sexta|sabado|domingo).*(?:segunda|terca|quarta|quinta|sexta|sabado|domingo)/.test(m[1]);
 /* "a prova de sexta" é um dia só; "começar na segunda" diz quando começa */
 if(um&&(/^de\s/.test(m[0])||/\b(?:comecar|voltar|retomar|iniciar)\b/.test(n))||/\b(?:ate|para|pra|desta|deste|nesta|neste|essa|esse|esta|este|nessa|nesse|proxima|proximo|uma|minha)\s+(?:a\s+|o\s+)?$/.test(n.slice(0,m.index))||/^\s+(?:que vem|da semana)/.test(n.slice(m.index+m[0].length)))return t;
 var N=['domingo','segunda','terça','quarta','quinta','sexta','sábado'],L=[];m[1].match(/segunda|terca|quarta|quinta|sexta|sabado|domingo/g).forEach(function(x){if(L.indexOf(LEO_WD[x])<0)L.push(LEO_WD[x])});L=L.map(function(x){return N[x]});
 return t.slice(0,m.index)+'toda '+(L.length>1?L.slice(0,-1).join(', ')+' e ':'')+L[L.length-1]+t.slice(m.index+m[0].length)}
function leoPlanoFixo(txt,now){var r={t:txt,dias:null,hora:'',min:0,ate:'',todo:false};
 // "30 minutos por dia", "meia hora", "1h30": duração. Depois de "às", "as", "das" é hora do relógio.
 r.t=r.t.replace(/(^|\s)((?:às|as|a|das|de|pelas|até|ate)\s+)?(?:(meia)\s+hora|(\d{1,3}|uma|duas|tr[eê]s)\s*(?:(min(?:utos?)?)|h(?:oras?)?(\d{2}|\s+e\s+meia)?))(?![\wà-ú:])(\s+(?:por|ao|cada)\s+(?:dia|sess[aã]o|vez))?/gi,function(tudo,a,antes,meia,q,mi,resto,dia){
  var v=meia?30:leoN(leoNorm(q||''))*(mi?1:60)+(resto?(/meia/i.test(resto)?30:+resto):0);
  if(antes&&!mi&&!meia||r.min||!v||(!mi&&!meia&&v>=240))return tudo;
  r.min=Math.min(120,Math.max(5,Math.round(v/5)*5));if(dia)r.todo=!/sess|vez/i.test(dia);return a});
 r.t=r.t.replace(/\s+(?:tod[ao]s?\s+(?:as?\s+)?(noites?|manh[aã]s?|tardes?))(?![\wà-ú])/gi,function(x,q){r.todo=true;return' '+(/^n/i.test(q)?'à noite':/^m/i.test(q)?'de manhã':'à tarde')});
 r.t=leoMetaDias(r.t.replace(/\s+(?:por|a cada)\s+dia(?![\wà-ú])/i,function(){r.todo=true;return''}).replace(/\s+/g,' ').trim());
 var E=null;try{E=leoParse(r.t,now)}catch(x){}
 E=E&&E.length===1?E[0]:null;if(!E)return r;
 if(E.w&&E.w.length){r.dias=E.w.slice();r.ate=E.ate||''}
 if(E.h&&(r.dias||/(?:^|\s)[àa]s?\s+\S|\d\s*h/i.test(r.t))){r.hora=E.h;if(E.f&&E.f>E.h&&!r.min)r.min=Math.min(240,Math.max(15,(+E.f.slice(0,2)-+E.h.slice(0,2))*60+(+E.f.slice(3)-+E.h.slice(3))))}
 if(r.dias||r.hora)r.t=E.t;
 return r}
function leoDiasTx(d){var N=['domingo','segunda','terça','quarta','quinta','sexta','sábado'],L=d.map(function(x){return N[x]});
 if(d.length===7)return'todo dia';if(d.join('')==='12345')return'de segunda a sexta';if(d.length===1)return(d[0]===0||d[0]===6?'todo ':'toda ')+L[0];return L.slice(0,-1).join(', ')+' e '+L[L.length-1]}
function leoPlan(txt,now){now=now||new Date();var n=leoNorm(txt),g=null,i,fx=leoPlanoFixo(txt,now),comeca=/\b(comecar|comeco|voltar|volto|iniciar|retomar|recomecar)\b/.test(n),de='';
 for(i=0;i<LEO_GOALS.length;i++)if(LEO_GOALS[i].k.test(n)){g=LEO_GOALS[i];break}
 var em=g?g.em:'🎯',ns=g?g.n:3,min=g?g.min:45,per=g?g.per:'noite',steps=g?g.st(n):['Definir o primeiro passo concreto','Pesquisar como outras pessoas fizeram','Separar o que você precisa','Dar o primeiro passo','Revisar o que funcionou','Segundo passo','Terceiro passo','Medir o progresso e ajustar'];
 var m=/\b(\d+|uma|duas|tres|quatro|cinco|seis|sete)\s*(?:vezes|vez|x)\s*(?:por|na|a)\s*semana/.exec(n);if(m)ns=Math.min(7,Math.max(1,leoN(m[1])));
 if(fx.min)min=fx.min;if(fx.todo&&!m&&!fx.dias)ns=7;if(fx.dias)ns=fx.dias.length;
 var q0=n+' '+leoNorm(fx.t);if(fx.hora)per=fx.hora<'12:00'?'manha':fx.hora<'18:00'?'tarde':'noite';else if(/\b(?:dormir|deitar)\b.*\bcedo\b/.test(q0))per='noite';else if(/\b(de manha|cedo|pela manha)\b/.test(q0))per='manha';else if(/\b(a tarde|de tarde)\b/.test(q0))per='tarde';else if(/\b(a noite|de noite|antes de dormir)\b/.test(q0))per='noite';else if(/\b(almoc\w+|lanche)\b/.test(q0))per='tarde';else if(/\b(cafe da manha|ao acordar|antes do trabalho)\b/.test(q0))per='manha';
 // prazo
 var today=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12),ate='',mm;
 mm=new RegExp('\\b(?:ate|em|no|para)\\s+(?:o\\s+)?(?:(?:final|fim|comeco|inicio)\\s+de\\s+)?('+LEO_MES.join('|')+')(?:\\s+de\\s+(\\d{4}))?\\b').exec(n);
 if(mm){var M=LEO_MES.indexOf(mm[1]),Y=mm[2]?+mm[2]:today.getFullYear(),c=new Date(Y,M,/fim|final/.test(mm[0])?new Date(Y,M+1,0).getDate():1,12);if(!mm[2]&&c<=today)c=new Date(Y+1,M,c.getDate(),12);ate=leoYmd(c)}
 else{var D=fx.dias?[]:leoDates(n,now).filter(function(x){return x.date&&!x.w&&(x.wd==null||comeca||/\b(?:ate|para|pra|(?:prova|entrega|apresentacao|jogo|festa)\s+de)\s+(?:a\s+|o\s+)?$/.test(n.slice(0,x.s)))}),y1=/\b(?:em|ate|no ano de)\s+(20\d\d)\b/.exec(n),virada=today.getMonth()===11&&today.getDate()>15;
  if(y1&&+y1[1]>=today.getFullYear())ate=y1[1]+'-12-31';
  else if(/\b(?:ano que vem|proximo ano)\b/.test(n))ate=(today.getFullYear()+1)+'-12-31';
  else if(D.length&&D[0].date>today)ate=leoYmd(D[0].date);
  // na segunda metade de dezembro, "este ano" é promessa de ano novo: vale para o ano que está chegando
  else if(/\b(?:este|esse|neste|nesse) ano\b|\bate o fim do ano\b|\bate dezembro\b/.test(n))ate=(today.getFullYear()+(virada?1:0))+'-12-31';
  else{var q=/\bem\s+(\d+|um|uma|dois|duas|tres|seis)\s+(meses|mes|semanas|anos?)\b/.exec(n);if(q){var k=leoN(q[1]),dd=/^semana/.test(q[2])?k*7:/^ano/.test(q[2])?k*365:k*30;ate=leoYmd(leoAdd(today,dd))}}}
 if(fx.ate)ate=fx.ate;
 // "voltar a treinar em janeiro": a data é o começo, não o prazo
 if(comeca&&ate&&!/\bate\b/.test(n)&&!/-12-31$/.test(ate)){de=ate;ate=''}
 // título curto
 var t=fx.t.replace(/[\s,.;!]+$/,'').replace(/^\s*(?:eu\s+)?(?:quero|queria|gostaria de|preciso|vou|meu objetivo (?:e|é)|minha meta (?:e|é))\s+/i,'').replace(new RegExp('\\s+(?:at[eé]|em|no|para)\\s+(?:o\\s+)?(?:(?:final|fim|come[cç]o|in[ií]cio)\\s+de\\s+)?('+['janeiro','fevereiro','março','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'].join('|')+')(\\s+de\\s+\\d{4})?\\s*$','i'),'').replace(/\s+(?:(?:at[eé]\s+o\s+fim\s+d(?:o|este|esse)\s+ano)|(?:n?o\s+)?(?:ano\s+que\s+vem|pr[oó]ximo\s+ano)|(?:em|at[eé]|no\s+ano\s+de)\s+20\d\d|(?:este|esse|neste|nesse)\s+ano)\s*$/i,'').replace(/\s+(?:no\s+)?dia\s+(?:\d{1,2}|primeiro)(?:\s+de\s+[a-zç]+)?\s*$/i,'').replace(/\s+(?:at[eé]|para|pra)\s+(?:a\s+|o\s+)?(?:segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo)(?:-feira)?(?:\s+que\s+vem)?\s*$/i,'').trim();
 t=t.replace(/\s+(?:em|daqui a|dentro de)\s+(?:\d+|um|uma|dois|duas|tr[eê]s|seis)\s+(?:meses|m[eê]s|semanas|anos?)\s*$/i,'').replace(/\s*,?\s*(?:\d+|uma|duas|tr[eê]s|quatro|cinco|seis|sete)\s*(?:vezes|vez|x)\s*(?:por|na|a)\s*semana\b/i,'').replace(/\s+(?:de manh[aã]|cedo|pela manh[aã]|[aà] tarde|de tarde|[aà] noite|de noite)\s*$/i,function(z){return/^\s+cedo/i.test(z)&&/mais$/i.test(fx.t.slice(0,-z.length).trim())?z:''}).trim();
 t=t.charAt(0).toUpperCase()+t.slice(1);if(t.length>32){var cut=t.slice(0,32),sp=cut.lastIndexOf(' ');t=(sp>12?cut.slice(0,sp):cut).replace(/[\s,.;:-]+$/,'');var tw=t.split(' ');while(tw.length>1&&LEO_EDGE.test(leoNorm(tw[tw.length-1])))tw.pop();t=tw.join(' ')}
 var DX=fx.dias&&leoDiasTx(fx.dias);
 var por=ns+(ns>1?' sessões':' sessão')+' de '+min+' min por semana'+(per!=='qualquer'?' ('+(fx.hora?'às '+fx.hora:{manha:'de manhã',tarde:'à tarde',noite:'à noite'}[per])+')':'')+': constante o bastante para evoluir sem pesar na rotina.';
 if(DX)por=DX.charAt(0).toUpperCase()+DX.slice(1)+(fx.hora?', às '+fx.hora:'')+', como você disse. O Léo deixa marcado toda semana.';
 var o={t:t||'Minha meta',em:em,n:ns,min:min,per:per,ate:ate,por:por,steps:steps.slice(0,16)};if(fx.dias)o.dias=fx.dias;if(fx.hora)o.hora=fx.hora;if(de)o.de=de;return o}
if(typeof module!=='undefined')module.exports={leoParse:leoParse,leoPlan:leoPlan,leoDates:leoDates,leoTimes:leoTimes,leoNorm:leoNorm,leoExtenso:leoExtenso};
