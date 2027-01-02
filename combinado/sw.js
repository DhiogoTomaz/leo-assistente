/* Aviso de um combinado com tudo fechado. O toque chega vazio: este arquivo pergunta ao servidor o que mudou
   e escreve o aviso com os nomes que estão guardados só neste aparelho. Não guarda páginas nem mexe na navegação. */
importScripts('../js/combinado-base.js');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const ACOES = [{ action: 'feito', title: 'Já fiz' }, { action: 'depois', title: 'Daqui a 1 hora' }];

async function texto(o, v) {
  if (o.papel === 'dono') {
    if (v.st === 'feito') return [o.p + ' cumpriu', o.t];
    if (v.st === 'nao') return [o.p + ' não vai conseguir', o.t];
    if (v.st === 'mudar') { let p = {}; try { p = cbLimpa(await cbAbre(o.k, v.prop)); } catch {} return [o.p + ' propôs outro dia', o.t + (p.d ? ': ' + cbDiz(p.d, p.h) : '')]; }
    if (v.st === 'fechado' && o.st !== 'fechado') return [o.p + ' fechou com você', o.t];
    if (Date.now() > v.q) return ['Hora de cobrar ' + o.p, o.t + '. A mensagem já está pronta.'];
    return [o.p + ' ainda não respondeu', o.t + '. Quer que eu cobre?'];
  }
  let c = o; try { c = cbLimpa(await cbAbre(o.k, v.c)); } catch {}
  return ['Combinado com ' + (c.de || o.p), c.t + ', ' + cbDiz(c.d, c.h) + (Date.now() > v.q + 36e5 ? '. Já fez?' : ''), v.st === 'fechado' ? ACOES : []];
}
self.addEventListener('push', e => e.waitUntil((async () => {
  let n = 0;
  for (const o of await cbBancoTodos().catch(() => [])) {
    try {
      const v = await cbPost('/ver', { id: o.id }), t = (v.tq || {})[o.papel] || 0;
      if (t <= (o.vi || 0) || t < Date.now() - 144e5) continue;
      const [titulo, body, actions] = await texto(o, v); await cbBancoPoe({ id: o.id, vi: t, st: v.st }); n++;
      await self.registration.showNotification(titulo, { body, actions: actions || [], tag: o.id, renotify: true, data: { id: o.id, k: o.k, papel: o.papel }, icon: '../icons/icon-192.png', badge: '../icons/icon-192.png', lang: 'pt-BR', vibrate: [120, 60, 120] });
    } catch (x) { if (x && x.st === 404) await cbBancoTira(o.id).catch(() => {}); }
  }
  /* o navegador exige mostrar algo a cada toque */
  if (!n) await self.registration.showNotification('Léo', { body: 'Tem novidade nos seus combinados.', tag: 'geral', icon: '../icons/icon-192.png', lang: 'pt-BR' });
})()));
self.addEventListener('notificationclick', e => {
  const d = e.notification.data || {}; e.notification.close();
  if (e.action === 'feito' || e.action === 'depois') return e.waitUntil(cbPost('/responder', { id: d.id, st: e.action }).catch(() => self.clients.openWindow('./#' + d.id + '.' + d.k)));
  const u = new URL(d.papel === 'ele' ? './#' + d.id + '.' + d.k : '../#combinados', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async L => {
    const j = L.find(c => new URL(c.url).pathname === new URL(u).pathname);
    if (j) { j.postMessage({ abrir: u }); return j.focus(); }
    return self.clients.openWindow(u);
  }));
});
