/* Protótipo do topo sem linha (só no /teste/): ?barra=nevoa|vidro|ilha|antes escolhe e mostra o seletor. Sem ?barra=, vale o data-barra do HTML. */
{const OP={nevoa:'Névoa',vidro:'Vidro',ilha:'Ilha',antes:'Antes'},R=document.documentElement,v=new URLSearchParams(location.search).get('barra');
 if(v!==null){
  const c=h('div','barra-sel');c.setAttribute('role','group');c.setAttribute('aria-label','Barra de cima');
  const usa=k=>{R.dataset.barra=k;c.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.b===k)))};
  for(const k in OP){const b=h('button','',OP[k]);b.type='button';b.dataset.b=k;b.onclick=()=>usa(k);c.append(b)}
  document.body.append(c);usa(Object.hasOwn(OP,v)?v:'nevoa')}}
