// Léo — service worker: abre o app mesmo sem internet.
// Rede primeiro (para pegar versões novas) e, se falhar, usa a cópia guardada.
const CACHE = 'leo-v3.29.0';
const FILES = [
  './',
  './index.html',
  './css/app.css',
  './css/entrada.css',
  './js/leo-local.js',
  './js/feriados.js',
  './js/dados.js',
  './js/nativo.js',
  './js/core.js',
  './js/agenda.js',
  './js/navegacao.js',
  './js/comando.js',
  './js/pergunta.js',
  './js/compromisso.js',
  './js/sono.js',
  './js/rotina.js',
  './js/lembretes.js',
  './js/abertura.js',
  './js/inicio.js',
  './js/fora-app.js',
  './instalar.html',
  './css/instalar.css',
  './js/instalar.js',
  './js/instalar-cor.js',
  './js/contador.js',
  './icons/qr-instalar-laranja.svg',
  './js/perfil.js',
  './js/importar.js',
  './js/tarefas.js',
  './js/metas.js',
  './js/promessa.js',
  './fontes/inter-display-bold.woff2',
  './fontes/inter-display-semibold.woff2',
  './fontes/inter-display-medium.woff2',
  './js/ditado.js',
  './js/conta-nuvem.js',
  './js/microsoft.js',
  './js/painel.js',
  './js/dashboard.js',
  './js/paginas.js',
  './js/arrastar.js',
  './js/planejar.js',
  './js/fechar.js',
  './js/agora.js',
  './js/cores.js',
  './js/particular.js',
  './js/aviso-app.js',
  './js/convidado.js',
  './js/gatilhos.js',
  './js/app-nativo.js',
  './js/avisos-banco.js',
  './js/avisos-push.js',
  './js/excluir.js',
  './js/avisos-convite.js',
  './css/combinado.css',
  './css/papel.css',
  './js/combinado-base.js',
  './js/combinado.js',
  './js/papel.js',
  './js/main.js',
  './js/acessivel.js',
  './js/entrada.js',
  './leo-logo.webp',
  './novidade-metas.webp',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-64.png',
  './icons/leo-marca.svg',
  './icons/leo-marca-branca.svg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  /* não guarda a volta do login (ms.html?code=…) nem mexe na versão de teste (/teste/ tem os próprios arquivos e nenhum service worker)
     nem na página de quem recebe um combinado, que tem o seu (combinado/sw.js) */
  if ((u.search && /(^|\/)ms\.html$/.test(u.pathname)) || u.pathname.includes('/teste/') || u.pathname.includes('/combinado/')) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});

/* Avisos com o Léo fechado: o toque chega vazio do servidor (ele não sabe o título) e a notificação é montada
   com o que está guardado neste aparelho (js/avisos-push.js e js/avisos-banco.js). */
importScripts('js/avisos-banco.js');
const hora = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function texto(o, n) {
  if (!o.c) return o.b;
  const f = Math.round((o.c - n) / 6e4);
  return f > 0 ? 'Começa em ' + (f % 60 ? f + ' min' : f === 60 ? '1 hora' : f / 60 + ' horas') + ', às ' + hora(o.c) : f === 0 ? 'Começa agora' : 'Começou às ' + hora(o.c);
}
self.addEventListener('push', e => e.waitUntil((async () => {
  const n = Date.now(); let L = [];
  try { L = await avBancoVencidos(n); } catch {}
  /* O iPhone exige mostrar algo a cada toque; isto só aparece se o compromisso foi apagado sem internet. */
  if (!L.length) L = [{ key: 'geral', t: 'Léo', b: 'Dê uma olhada na sua agenda.' }];
  await Promise.all(L.map(o => self.registration.showNotification(o.t, { body: texto(o, n), tag: o.key, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', lang: 'pt-BR', timestamp: o.at || n, vibrate: [120, 60, 120] })));
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    const j = L.find(c => c.url.startsWith(self.registration.scope) && !c.url.includes('/teste/'));
    return j ? j.focus() : self.clients.openWindow('./');
  }));
});
