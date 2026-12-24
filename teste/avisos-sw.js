/* Recebe o toque do servidor de avisos com o Léo fechado e monta a notificação com o que está guardado neste aparelho.
   O toque vem vazio: o servidor não sabe o título. Este arquivo não guarda páginas nem mexe na navegação. */
importScripts('js/avisos-banco.js');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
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
    const j = L.find(c => c.url.startsWith(self.registration.scope));
    return j ? j.focus() : self.clients.openWindow('./');
  }));
});
