// Avisos com o Léo fechado (/teste/ e, com BASE=/, o oficial). Uso: node tests/teste-avisos.mjs   (Playwright + Chromium). Sai com código 1 se algo falhar.
// O service worker é o de verdade e o toque chega pelo protocolo do Chromium, com a aba do Léo fechada. Só a inscrição no serviço de avisos e o servidor são de mentira.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url))), SAIDA = path.join(root, 'tests', 'saida'); fs.mkdirSync(SAIDA, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let falhas = 0; const espera = (nome, real, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(String(real)) : typeof esperado === 'function' ? !!esperado(real) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + (ok ? '' : ': ' + JSON.stringify(real))); if (!ok) falhas++; };
await new Promise(ok => srv.listen(0, ok));
const ori = 'http://127.0.0.1:' + srv.address().port, RAIZ = process.env.BASE || '/teste/', base = ori + RAIZ, erros = [];
// channel 'chromium': o Chromium completo; o modo enxuto do Playwright sempre bloqueia notificações
const browser = await chromium.launch({ channel: 'chromium' }), pedidos = []; let foraDoAr = false;
const chave = Buffer.concat([Buffer.from([4]), Buffer.alloc(64, 7)]).toString('base64url');
async function contexto({ permissao = true, semPush = false, ua } = {}) {
  const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: 390, height: 844 }, ...(ua ? { userAgent: ua } : {}) }); if (permissao) await ctx.grantPermissions(['notifications'], { origin: ori });
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await ctx.route(/leo-particular\.|accounts\.google\.com|cloudflareinsights/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: '{}' }));
  await ctx.route(/www\.googleapis\.com/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { ...H, 'access-control-allow-methods': '*' }, body: /files\?/.test(r.request().url()) ? '{"files":[]}' : '{"id":"f1"}' }));
  await ctx.route(/leo-avisos\./, r => { if (foraDoAr) return r.abort(); const u = new URL(r.request().url()).pathname; if (r.request().method() === 'POST') pedidos.push({ u, ...JSON.parse(r.request().postData()) });
    r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: u === '/chave' ? JSON.stringify({ chave }) : '{"ok":true}' }); });
  await ctx.addInitScript(([semPush]) => {
    window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: () => setTimeout(() => c.callback({ access_token: 't', expires_in: 3600 }), 20) }), hasGrantedAllScopes: () => true, revoke: () => {} } } };
    if (semPush) delete window.PushManager;
    const S = () => localStorage.getItem('__insc') ? { endpoint: 'https://fcm.googleapis.com/fcm/send/abc', unsubscribe: async () => { localStorage.removeItem('__insc'); return true; } } : null;
    if (!semPush) { PushManager.prototype.getSubscription = async () => S(); PushManager.prototype.subscribe = async o => { window.__chave = o.applicationServerKey.length; localStorage.setItem('__insc', '1'); return S(); }; }
    if (localStorage.getItem('leo-g') || sessionStorage.getItem('__ini')) return; sessionStorage.setItem('__ini', '1');
    const d = new Date(), Z = n => String(n).padStart(2, '0'), am = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), k = am.getFullYear() + '-' + Z(am.getMonth() + 1) + '-' + Z(am.getDate());
    localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', prov: 'google', name: 'Ana' })); localStorage.setItem('leo-prefs', JSON.stringify({ gimp: 1, nome: 'Ana', novo: '9.9', tema: 'claro', cor: 'laranja', agTut: 1, ant: 15 }));
    sessionStorage.setItem('leo-g-tok', JSON.stringify({ tok: 't', exp: Date.now() + 36e5 }));
    localStorage.setItem('leo-eventos', JSON.stringify([{ id: 'e1', t: 'Segredo da Ana', d: k, h: '19:00', f: '19:30', ok: false }]));
  }, [semPush]);
  return ctx;
}
async function abrir(ctx) { const p = await ctx.newPage(); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (/Content Security Policy/i.test(m.text())) erros.push(m.text()); }); await p.goto(base); await p.waitForFunction(() => document.querySelector('#home').classList.contains('on')); await p.waitForTimeout(700); return p; }
const ajustes = async p => { await p.evaluate(() => go('cfg')); await p.waitForTimeout(600); await p.locator('#s-push').scrollIntoViewIfNeeded(); };
const guardados = p => p.evaluate(() => avBanco('readonly', (s, ok) => { const q = s.getAll(); q.onsuccess = () => ok(q.result); }));

console.log('Ligar');
const ctx = await contexto(); let p = await abrir(ctx); await ajustes(p);
espera('começa desligado', await p.locator('#s-push').isChecked(), false);
espera('nada foi enviado sem ligar', pedidos.length, 0);
await p.locator('#s-push').click(); await p.waitForFunction(() => /Ligados/.test(document.querySelector('#s-pusht').textContent), null, { timeout: 8000 });
await p.screenshot({ path: path.join(SAIDA, 'avisos-ligados.png') });
espera('usa a chave do servidor', await p.evaluate(() => window.__chave), 65);
const ag = pedidos.find(x => x.u === '/agendar'), amanha = new Date(); amanha.setDate(amanha.getDate() + 1); amanha.setHours(18, 45, 0, 0);
espera('agendou 15 min antes', ag && ag.horas, h => h && h.includes(+amanha));
espera('envia só id, endereço e horários', Object.keys(ag || {}).sort().join(), 'endereco,horas,id,u');
espera('o título não sai do aparelho', JSON.stringify(pedidos), s => !/Segredo|Ana|ana@/.test(s));
espera('o título está guardado aqui', JSON.stringify(await guardados(p)), /Segredo da Ana/);

console.log('Mudanças na agenda');
let n = pedidos.length; await p.evaluate(() => { P.ant = 30; savePrefs(true); }); await p.waitForTimeout(1800);
espera('mudou a antecedência: novo horário', pedidos.at(-1).horas, h => pedidos.length > n && h.includes(+amanha - 9e5) && !h.includes(+amanha));
n = pedidos.length; await p.evaluate(() => render()); await p.waitForTimeout(1600); espera('sem mudança, não envia de novo', pedidos.length, n);
await p.evaluate(() => { ev = []; saveEv(); }); await p.waitForTimeout(1800); espera('apagou o compromisso: horário sai', pedidos.at(-1).horas, h => !h.includes(+amanha - 9e5));

console.log('Toque com o Léo fechado');
await p.locator('#s-ptest').click(); await p.waitForTimeout(500);
espera('teste marcado para 1 minuto', pedidos.at(-1).horas[0] - Date.now(), d => d > 5e4 && d <= 6e4);
const aux = await ctx.newPage(); await aux.goto(base + 'js/avisos-banco.js'); await p.close(); await aux.waitForTimeout(500);
await aux.addScriptTag({ path: path.join(root, RAIZ, 'js/avisos-banco.js') }); await aux.evaluate(() => avBanco('readwrite', s => { const n = Date.now(); s.put({ key: 'x', t: 'Ligar para a mãe', at: n - 1000, c: n + 15 * 6e4 - 1000, vi: 0 }); s.put({ key: 'velho', t: 'Velho', at: n - 9e6, vi: 0 }); s.put({ key: 'depois', t: 'Depois', at: n + 6e6, vi: 0 }); }));
const cdp = await ctx.newCDPSession(aux); const regs = []; cdp.on('ServiceWorker.workerRegistrationUpdated', e => regs.push(...e.registrations)); await cdp.send('ServiceWorker.enable'); await aux.waitForTimeout(400);
const reg = regs.find(r => r.scopeURL === base); espera('service worker no lugar certo', !!reg, true);
const toca = async () => { await cdp.send('ServiceWorker.deliverPushMessage', { origin: ori, registrationId: reg.registrationId, data: '' }); await aux.waitForTimeout(700);
  return aux.evaluate(async b => (await (await navigator.serviceWorker.getRegistration(b)).getNotifications()).map(n => n.title + ' / ' + n.body), base); };
const h1 = new Date(Date.now() + 15 * 6e4), a = await toca();
await aux.evaluate(() => avBancoTroca([{ key: 'depois', t: 'Depois', at: Date.now() + 6e6 }]));
espera('mostra só o que venceu, com o texto certo', a.join(' + '), /^Ligar para a mãe \/ Começa em 15 min, às \d\d:\d\d$/);
espera('não repete o mesmo compromisso', (await toca()).filter(x => /Ligar/.test(x)).length, 1);

console.log('Falhas e saída');
p = await abrir(ctx); foraDoAr = true; await p.evaluate(() => { P.fh = P.fh === 22 ? 23 : 22; savePrefs(true); }); await p.waitForTimeout(1700); foraDoAr = false; n = pedidos.length;
await p.evaluate(() => dispatchEvent(new Event('online'))); await p.waitForTimeout(900); espera('sem internet, envia quando ela volta', pedidos.length > n, true);
await p.evaluate(() => ggDisc(true)); await p.waitForTimeout(900);
espera('sair da conta apaga no servidor', pedidos.at(-1).u, '/apagar'); espera('e no aparelho', (await guardados(p).catch(() => [])).length, 0); espera('e cancela a inscrição', await p.evaluate(() => localStorage.getItem('__insc')), null);
await ctx.close();
console.log('Convite na tela inicial');
const conv = q => q.evaluate(() => { const c = document.querySelector('#av-conv'); return c.hidden ? '' : [c.dataset.st, document.querySelector('#avc-t').textContent, document.querySelector('#avc-s').textContent, document.querySelector('#avc-go').textContent].join(' | '); });
{ const c = await contexto(), q = await abrir(c); espera('convida com o próximo compromisso', await conv(q), 'pede | Quer um aviso antes? | 15 min antes · Segredo da Ana | Ligar');
  await q.screenshot({ path: path.join(SAIDA, 'avisos-convite.png') });
  espera('cabe sem cortar o botão', await q.evaluate(() => { const r = document.querySelector('#avc-x').getBoundingClientRect(); return r.right <= innerWidth && r.width > 30; }), true);
  await q.evaluate(() => setView('mes')); espera('só no Dia', await conv(q), ''); await q.evaluate(() => { const L = ev; ev = []; setView('dia'); window.__L = L; }); espera('agenda vazia não convida', await conv(q), '');
  await q.evaluate(() => { ev = window.__L; render(); }); n = pedidos.length; await q.locator('#avc-go').click(); await q.waitForFunction(() => document.querySelector('#av-conv').dataset.st === 'ok', null, { timeout: 8000 });
  espera('um toque liga e agenda', pedidos.length > n && pedidos.at(-1).u, '/agendar'); espera('mostra o próximo aviso', await conv(q), 'ok | Avisos ligados | Amanhã, 18:45 · Segredo da Ana | Testar'); await q.screenshot({ path: path.join(SAIDA, 'avisos-convite-ligado.png') });
  await q.locator('#avc-go').click(); await q.waitForTimeout(500); espera('testar marca para 1 minuto e fecha', pedidos.at(-1).horas[0] - Date.now() <= 6e4 && await conv(q) === '', true);
  await q.reload(); await q.waitForTimeout(900); espera('ligado não convida de novo', await conv(q), ''); await c.close(); }
{ const c = await contexto(), q = await abrir(c); await q.locator('#avc-x').click(); espera('X esconde', await conv(q), ''); await q.reload(); await q.waitForTimeout(900); espera('e continua escondido', await conv(q), '');
  const volta = () => q.evaluate(() => { const x = acLer(); localStorage.setItem(AC_K, JSON.stringify({ ...x, t: Date.now() - 8 * 864e5 })); render(); });
  await volta(); espera('volta depois de 7 dias', await conv(q), /^pede/); await q.locator('#avc-x').click(); await volta(); espera('no segundo X não volta mais', await conv(q), ''); await c.close(); }
{ foraDoAr = true; const c = await contexto(), q = await abrir(c); await q.locator('#avc-go').click(); await q.waitForTimeout(1500); espera('servidor fora do ar: o convite continua', await conv(q), /^pede/); await c.close(); foraDoAr = false; }
{ const c = await contexto({ semPush: true, ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' }), q = await abrir(c); espera('iPhone no Safari: convida a pôr na tela de início', await conv(q), /^ios \| .*Ver como$/); await ajustes(q);
  espera('iPhone no Safari explica a tela de início', await q.locator('#s-pusht').textContent(), /tela de início/); await q.locator('#s-push').click(); await q.waitForTimeout(300); espera('e não liga à toa', await q.locator('#s-push').isChecked(), false); await c.close(); }
{ foraDoAr = true; const c = await contexto(), q = await abrir(c); await ajustes(q); await q.locator('#s-push').click(); await q.waitForTimeout(1500); espera('servidor fora do ar: volta a desligado', await q.locator('#s-push').isChecked(), false); await c.close(); foraDoAr = false; }
espera('sem erros na página', erros.join(' | '), '');
await browser.close(); srv.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
