/* Versão em inglês: feriados federais e datas dos Estados Unidos, no lugar do teste/js/feriados.js (Brasil). Mesmas funções.
   tipo: 'n' feriado federal, 'c' data comemorativa. */
var LEO_FER={};
function leoPascoa(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=b>>2,e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),x=h+l-7*m+114;return new Date(y,Math.floor(x/31)-1,x%31+1,12)}
function leoFeriados(y){if(LEO_FER[y])return LEO_FER[y];var o={};
 /* enésimo dia da semana (0 = domingo) do mês; n = -1 é o último */
 function nesimo(m,w,n){if(n<0){var u=new Date(y,m,0,12);return leoAdd(u,-((u.getDay()-w+7)%7))}var d=new Date(y,m-1,1,12);return leoAdd(d,(w-d.getDay()+7)%7+7*(n-1))}
 function p(d,t,k){var q=leoYmd(d);(o[q]=o[q]||[]).push({t:t,k:k})}
 function f(m,d,t,k){p(new Date(y,m-1,d,12),t,k)}
 f(1,1,'New Year’s Day','n');p(nesimo(1,1,3),'Martin Luther King Jr. Day','n');f(2,14,'Valentine’s Day','c');p(nesimo(2,1,3),'Presidents’ Day','n');p(leoPascoa(y),'Easter','c');
 p(nesimo(5,0,2),'Mother’s Day','c');p(nesimo(5,1,-1),'Memorial Day','n');f(6,19,'Juneteenth','n');p(nesimo(6,0,3),'Father’s Day','c');f(7,4,'Independence Day','n');
 p(nesimo(9,1,1),'Labor Day','n');p(nesimo(10,1,2),'Columbus Day','n');f(10,31,'Halloween','c');f(11,11,'Veterans Day','n');p(nesimo(11,4,4),'Thanksgiving','n');f(12,24,'Christmas Eve','c');f(12,25,'Christmas Day','n');f(12,31,'New Year’s Eve','c');
 return LEO_FER[y]=o}
function leoFer(k){return leoFeriados(+k.slice(0,4))[k]||[]}
/* etiqueta do dia (tela) */
function ferDia(k){return typeof P!=='undefined'&&P.fer===false?[]:leoFer(k)}
function ferTag(x){var b=document.createElement('span');b.className='fer '+x.k;b.textContent=x.t+(x.k==='n'?', federal holiday':'');return b}
/* "on Christmas", "on Mother's Day": o próximo dia com esse nome, ou null (usado pelo leo-en.js) */
var LEO_FNOME=[["new year[’']?s eve",'New Year’s Eve'],["new year[’']?s(?: day)?",'New Year’s Day'],['christmas eve','Christmas Eve'],['christmas(?: day)?','Christmas Day'],['thanksgiving(?: day)?','Thanksgiving'],['halloween','Halloween'],["mother[’']?s day",'Mother’s Day'],["father[’']?s day",'Father’s Day'],["valentine[’']?s(?: day)?",'Valentine’s Day'],['easter(?: sunday)?','Easter'],['labor day','Labor Day'],['memorial day','Memorial Day'],['independence day|the 4th of july|the fourth of july','Independence Day'],['juneteenth','Juneteenth'],['veterans day','Veterans Day']];
function leoFerData(nome,now){var hoje=leoYmd(now),q=LEO_FNOME.find(function(x){return new RegExp('^(?:'+x[0]+')$','i').test(nome)});if(!q)return null;
 for(var y=now.getFullYear();y<now.getFullYear()+2;y++){var F=leoFeriados(y);for(var k in F)if(k>=hoje&&F[k].some(function(x){return x.t===q[1]}))return new Date(k+'T12:00')}
 return null}
