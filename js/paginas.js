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
/* Janelas: quem rola é o miolo (.pan-sc). Com o foco na própria janela (ao abrir), setas/PgUp/PgDn/Home/End/espaço rolam o miolo. */
document.addEventListener('keydown',e=>{const p=e.target;if(!p||!p.classList||!p.classList.contains('pan')||e.altKey||e.ctrlKey||e.metaKey)return;const s=p.querySelector(':scope>.pan-sc');if(!s)return;
 const H=s.clientHeight*.85,d={ArrowDown:40,ArrowUp:-40,PageDown:H,PageUp:-H,' ':e.shiftKey?-H:H,End:1e6,Home:-1e6}[e.key];if(d==null)return;e.preventDefault();s.scrollBy({top:d,behavior:Math.abs(d)>=1e6?'auto':'smooth'})});
