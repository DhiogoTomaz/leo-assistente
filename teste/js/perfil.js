function applyFoto(){const f=P.foto||'';[$('.av'),$('.dw-top img')].forEach(i=>{if(!i)return;i.classList.toggle('ph',!!f);const w=f||(i.classList.contains('av')?LOGO_B:LOGO);if(i.getAttribute('src')!==w)i.src=w});const s=$('#s-foto');if(s){const w=f||LOGO;if(s.getAttribute('src')!==w)s.src=w;s.classList.toggle('ph',!!f)}const x=$('#s-fotox');if(x)x.hidden=!f;const b=$('#s-fotob');if(b)b.textContent=f?'Trocar':'Escolher'}
$('#s-fotob').onclick=()=>$('#s-fotof').click();
$('#s-fotox').onclick=()=>{P.foto='';savePrefs(true);toast('Foto removida')};
$('.av').onclick=()=>go('cfg');
$('#s-fotof').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(!/^image\//.test(f.type))return toast('Escolha uma imagem');if(f.size>25e6)return toast('Essa imagem é grande demais');const u=URL.createObjectURL(f),im=new Image();
 im.onload=()=>{const s=Math.min(im.naturalWidth,im.naturalHeight),c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,256,256);URL.revokeObjectURL(u);try{P.foto=c.toDataURL('image/jpeg',.85);savePrefs(true);toast('Foto atualizada')}catch{toast('Não consegui usar essa foto')}};
 im.onerror=()=>{URL.revokeObjectURL(u);toast('Não consegui abrir essa imagem')};im.src=u};
