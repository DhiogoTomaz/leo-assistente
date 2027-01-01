/* Combinados: o que o app, a página de quem recebe (combinado/) e o aviso (combinado/sw.js) usam em comum.
   Nomes, texto e dia saem daqui cifrados. A chave fica depois do # do link, que o navegador não manda a servidor nenhum. */
const CB_API='https://leo-combinados.dhiogotomaz.workers.dev',CB_DIA=864e5;
const CB_ID=/^[A-Za-z0-9]{22}$/;
/* 22 letras e números sorteados (131 bits), sem símbolos: o WhatsApp corta links que terminam em sinal */
function cbSorteia(){const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';let s='';while(s.length<22)for(const b of crypto.getRandomValues(new Uint8Array(32)))if(b<248&&s.length<22)s+=A[b%62];return s}
const cbB64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const cbDe64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const cbChave=async k=>crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode('leo-combinado:'+k)),'AES-GCM',false,['encrypt','decrypt']);
async function cbFecha(k,o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await cbChave(k),new TextEncoder().encode(JSON.stringify(o)))),t=new Uint8Array(12+c.length);t.set(iv);t.set(c,12);return cbB64(t)}
async function cbAbre(k,s){const b=cbDe64(s);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},await cbChave(k),b.subarray(12))))}
async function cbPost(rota,d){const r=await fetch(CB_API+rota,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d),keepalive:true}),j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.erro||'http '+r.status);e.st=r.status;throw e}return j}
/* o que vem de fora é conferido antes de ir para a tela */
const cbTx=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g,' ').trim().slice(0,n):'';
const cbDia=v=>typeof v==='string'&&/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v)?v:'',cbHora=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?v:'';
const cbLimpa=o=>({de:cbTx(o&&o.de,40),para:cbTx(o&&o.para,40),t:cbTx(o&&o.t,140),d:cbDia(o&&o.d),h:cbHora(o&&o.h)});
/* sem hora marcada, o lembrete sai às 9h do dia */
const cbQuando=(d,h)=>{const[y,m,x]=d.split('-'),[a,b]=(h||'09:00').split(':');return new Date(+y,m-1,+x,+a,+b).getTime()};
const cbYmd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const cbHr=h=>h?h.replace(/^0/,'').replace(':00','h').replace(':','h'):'';
/* "hoje às 18h", "sexta, 8 de janeiro, às 18h" */
function cbDiz(d,h,n=new Date()){if(!d)return'';const D=new Date(d+'T12:00'),t0=cbYmd(n),am=cbYmd(new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)),s=d===t0?'hoje':d===am?'amanhã':D.toLocaleDateString('pt-BR',{weekday:'long'}).replace('-feira','')+', '+D.toLocaleDateString('pt-BR',{day:'numeric',month:'long'});
 return s+(h?(s.includes(',')?',':'')+' às '+cbHr(h):'')}
/* guardado neste aparelho para o aviso ter o que dizer com tudo fechado */
function cbBanco(modo,faz){return new Promise((ok,no)=>{const a=indexedDB.open('leo-combinados-teste',1);a.onupgradeneeded=()=>a.result.createObjectStore('itens',{keyPath:'id'});a.onerror=()=>no(a.error);
 a.onsuccess=()=>{const db=a.result,t=db.transaction('itens',modo);let r;t.oncomplete=()=>{db.close();ok(r)};t.onerror=t.onabort=()=>{db.close();no(t.error)};faz(t.objectStore('itens'),x=>{r=x})}})}
const cbBancoTodos=()=>cbBanco('readonly',(s,dá)=>{const q=s.getAll();q.onsuccess=()=>dá(q.result)});
const cbBancoPoe=o=>cbBanco('readwrite',s=>{const q=s.get(o.id);q.onsuccess=()=>s.put({vi:Date.now(),...q.result,...o})});
const cbBancoTira=id=>cbBanco('readwrite',s=>s.delete(id));
const CB_PUSH=typeof window!=='undefined'&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&'indexedDB' in window;
/* pasta: endereço de combinado/ visto de onde a página está */
async function cbInscreve(pasta){const reg=await navigator.serviceWorker.register(pasta+'sw.js',{scope:pasta});
 await new Promise(ok=>{const w=reg.active||reg.waiting||reg.installing;if(!w||w.state==='activated')return ok();w.addEventListener('statechange',()=>{if(w.state==='activated')ok()})});
 let s=await reg.pushManager.getSubscription();
 if(!s){const r=await fetch(CB_API+'/chave');if(!r.ok)throw new Error('chave');s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:cbDe64((await r.json()).chave)})}
 return s.endpoint}
