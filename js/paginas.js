/* Páginas em blocos: cada título (h4) vira um bloco com o que vem logo depois dele (.bl).
   No celular nada muda; no computador os blocos se organizam em colunas (css/app.css). */
function pgBlocos(B){
 if(![...B.children].some(k=>k.tagName==='H4'))return;
 let cur=null,ini=null;
 [...B.children].forEach(k=>{
  if(k.classList.contains('bl')){cur=k;return}
  if(k.tagName==='H4'){cur=h('div','bl');B.insertBefore(cur,k);cur.append(k);return}
  if(cur){cur.append(k);return}
  if(!ini){ini=h('div','bl bl-i');B.insertBefore(ini,k)}ini.append(k)});
}
document.querySelectorAll('.pg .pg-b').forEach(B=>{if(B.id==='dash-b'||B.classList.contains('doc'))return;pgBlocos(B);new MutationObserver(()=>pgBlocos(B)).observe(B,{childList:true})});
