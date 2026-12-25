/* Feriados e datas do Brasil, calculados no aparelho para qualquer ano.
   tipo: 'n' feriado nacional, 'p' ponto facultativo (cada empresa decide), 'c' data comemorativa. */
function leoPascoa(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=b>>2,e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),x=h+l-7*m+114;return new Date(y,Math.floor(x/31)-1,x%31+1,12)}
var LEO_FER={};
function leoFeriados(y){if(LEO_FER[y])return LEO_FER[y];var o={},P=leoPascoa(y);
 function dom(m,n){var d=new Date(y,m,1,12);return leoAdd(d,(7-d.getDay())%7+7*(n-1))}
 function p(d,t,k){var q=leoYmd(d);(o[q]=o[q]||[]).push({t:t,k:k})}
 function f(m,d,t,k){p(new Date(y,m-1,d,12),t,k)}
 f(1,1,'Ano-Novo','n');p(leoAdd(P,-48),'Carnaval','p');p(leoAdd(P,-47),'Carnaval','p');p(leoAdd(P,-46),'Quarta-feira de Cinzas','p');p(leoAdd(P,-2),'Sexta-feira Santa','n');p(P,'Páscoa','c');
 f(4,21,'Tiradentes','n');f(5,1,'Dia do Trabalho','n');p(dom(4,2),'Dia das Mães','c');p(leoAdd(P,60),'Corpus Christi','p');f(6,12,'Dia dos Namorados','c');p(dom(7,2),'Dia dos Pais','c');
 f(9,7,'Independência','n');f(10,12,'Nossa Senhora Aparecida','n');f(11,2,'Finados','n');f(11,15,'Proclamação da República','n');f(11,20,'Consciência Negra','n');f(12,24,'Véspera de Natal','p');f(12,25,'Natal','n');f(12,31,'Véspera de Ano-Novo','p');
 return LEO_FER[y]=o}
function leoFer(k){return leoFeriados(+k.slice(0,4))[k]||[]}
/* "no carnaval", "na véspera de natal", "no dia das mães": devolve o próximo dia, ou null.
   Carnaval é o sábado, quando a viagem começa. "presente de natal", sem "no", não é data. */
var LEO_FNOME=[['carnaval',function(y){return leoAdd(leoPascoa(y),-50)}],['quarta(?:-feira)? de cinzas','Quarta-feira de Cinzas'],['sexta(?:-feira)? santa','Sexta-feira Santa'],['pascoa','Páscoa'],['tiradentes','Tiradentes'],['dia do trabalho|dia do trabalhador','Dia do Trabalho'],['dia das maes','Dia das Mães'],['corpus christi','Corpus Christi'],['dia dos namorados','Dia dos Namorados'],['dia dos pais','Dia dos Pais'],['finados','Finados'],['consciencia negra','Consciência Negra'],['vespera de natal','Véspera de Natal'],['natal','Natal'],['reveillon|vespera de ano novo|virada do ano','Véspera de Ano-Novo'],['ano novo','Ano-Novo']];
function leoFerData(nome,now){var today=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);
 for(var i=0;i<LEO_FNOME.length;i++){if(!new RegExp('^(?:'+LEO_FNOME[i][0]+')$').test(nome))continue;var q=LEO_FNOME[i][1];
  for(var y=now.getFullYear();y<now.getFullYear()+2;y++){var d=null;if(typeof q==='function')d=q(y);else{var F=leoFeriados(y);for(var k in F)if(F[k].some(function(x){return x.t===q})){d=new Date(k+'T12:00');break}}if(d&&d>=today)return d}}
 return null}
/* etiqueta do dia (tela) */
function ferDia(k){return typeof P!=='undefined'&&P.fer===false?[]:leoFer(k)}
function ferTag(x){var b=document.createElement('span');b.className='fer '+x.k;b.textContent=x.t+(x.k==='p'?', ponto facultativo':x.k==='n'?', feriado':'');return b}
