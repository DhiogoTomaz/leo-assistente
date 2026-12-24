/* Lista de avisos guardada neste aparelho (IndexedDB). A página escreve; avisos-sw.js lê quando chega a hora, com o Léo fechado. */
function avBanco(modo,faz){return new Promise((ok,no)=>{const a=indexedDB.open('leo-avisos-teste',1);a.onupgradeneeded=()=>a.result.createObjectStore('itens',{keyPath:'key'});a.onerror=()=>no(a.error);
 a.onsuccess=()=>{const db=a.result,t=db.transaction('itens',modo);let r;t.oncomplete=()=>{db.close();ok(r)};t.onerror=t.onabort=()=>{db.close();no(t.error)};faz(t.objectStore('itens'),x=>{r=x})}})}
/* Troca a lista toda. O que já venceu fica até 2 h: o toque pode estar a caminho, e assim o que já apareceu não se repete. */
function avBancoTroca(L){return avBanco('readwrite',s=>{const q=s.getAll();q.onsuccess=()=>{const n=Date.now();s.clear();for(const o of L)s.put({...o,vi:0});for(const o of q.result)if(L.length&&o.at<=n&&o.at>n-72e5)s.put(o)}})}
/* O que venceu e ainda não apareceu (até 2 h atrás), já marcando como mostrado. */
function avBancoVencidos(n){return avBanco('readwrite',(s,dá)=>{const q=s.getAll();q.onsuccess=()=>{const L=q.result.filter(o=>!o.vi&&o.at<=n+3e4&&o.at>n-72e5).sort((a,b)=>a.at-b.at);for(const o of L)s.put({...o,vi:1});dá(L)}})}
