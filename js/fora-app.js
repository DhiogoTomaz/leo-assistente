/* Dentro do Instagram, TikTok, Facebook e outros apps o link abre num navegador embutido onde o Google
   não deixa entrar (erro disallowed_useragent). A tela de entrada avisa e oferece o caminho:
   Android abre direto no Chrome; iPhone copia o link e explica como abrir no Safari. */
const FORA_APP=(()=>{const ua=navigator.userAgent||'';
 if(!/Instagram|Barcelona|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat|Twitter|LinkedInApp|Pinterest|KAKAOTALK|GSA\//.test(ua))return null;
 const qual=/Barcelona/.test(ua)?'Threads':/Instagram/.test(ua)?'Instagram':/TikTok|musical_ly|Bytedance/.test(ua)?'TikTok':/FBAN|FBAV|FB_IAB/.test(ua)?'Facebook':/Twitter/.test(ua)?'X':/LinkedIn/.test(ua)?'LinkedIn':/Snapchat/.test(ua)?'Snapchat':/Pinterest/.test(ua)?'Pinterest':/GSA\//.test(ua)?'app do Google':'';
 return{qual,android:/Android/i.test(ua),ios:/iPhone|iPad|iPod/i.test(ua)}})();
(function(){const F=FORA_APP,c=$('#lg-iab');if(!F||!c)return;
 const url=location.href.split('#')[0];
 $('#lg-iab-p').textContent=(F.qual?'Você abriu pelo '+F.qual+', ':'Você está dentro de outro app, ')+'e o Google não deixa entrar por aqui.';
 const ab=$('#lg-iab-ab'),d=$('#lg-iab-d');
 if(F.android){ab.href='intent://'+url.replace(/^https?:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(url)+';end';ab.hidden=false;
  d.textContent='Ou toque nos três pontinhos no canto e escolha "Abrir no navegador".'}
 else d.textContent=F.ios?'Toque em ••• (ou no ícone de compartilhar) e escolha "Abrir no navegador" ou "Abrir no Safari". Se não aparecer, copie o link e cole no Safari.':'Toque no menu do app e escolha "Abrir no navegador", ou copie o link e cole no seu navegador.';
 $('#lg-iab-cp').addEventListener('click',async e=>{const b=e.currentTarget;let ok=false;try{await navigator.clipboard.writeText(url);ok=true}catch{}
  if(!ok){try{const t=document.createElement('textarea');t.value=url;t.setAttribute('readonly','');t.className='sr';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}catch{}}
  b.textContent=ok?'Link copiado':'Copie: '+url.replace(/^https?:\/\//,'')});
 c.hidden=false;document.documentElement.classList.add('fora-app');
 /* o botão do Google continua, mas antes de tentar (e dar erro) lembra o caminho certo */
 const g=$('#g-login');if(g)g.addEventListener('click',e=>{if(c.dataset.visto)return;c.dataset.visto='1';e.preventDefault();e.stopImmediatePropagation();c.classList.add('lg-iab-x');c.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(()=>c.classList.remove('lg-iab-x'),900)},true);
})();
