/* Páginas em blocos: tudo vai para um miolo (.pg-in) e cada título (h4) vira um bloco com o que vem logo depois dele (.bl).
   No celular nada muda; no computador os blocos se organizam em colunas (css/app.css). */
function pgBlocos(B){
 const soltos=[...B.children].filter(k=>!k.classList.contains('pg-in'));
 if(!soltos.length)return;
 let M=B.querySelector(':scope>.pg-in');if(!M){M=h('div','pg-in');B.prepend(M)}
 soltos.forEach(k=>M.append(k));
 let cur=null,ini=null;
 [...M.children].forEach(k=>{
  if(k.classList.contains('bl')){cur=k;return}
  if(k.tagName==='H4'){cur=h('div','bl');M.insertBefore(cur,k);cur.append(k);return}
  if(cur){cur.append(k);return}
  if(!ini){ini=h('div','bl bl-i');M.insertBefore(ini,k)}ini.append(k)});
}
document.querySelectorAll('.pg .pg-b').forEach(B=>{if(B.id==='dash-b'||B.classList.contains('doc'))return;pgBlocos(B);new MutationObserver(()=>pgBlocos(B)).observe(B,{childList:true})});
/* Janelas (.pan) que rolam: o contorno de vidro acompanha a parte visível. */
document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('pan'))t.style.setProperty('--st',t.scrollTop+'px')},true);
