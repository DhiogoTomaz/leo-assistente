// Combinados, do pedido à resposta, com o servidor de verdade rodando aqui dentro (/teste/). Uso: node tests/teste-combinados.mjs   (FOTOS=pasta guarda capturas 2x)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { mundo } from './combinados-falso.mjs';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url))), FOTOS = process.env.FOTOS;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let falhas = 0; const espera = (nome, real, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(String(real)) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + (ok ? '' : ': ' + JSON.stringify(real))); if (!ok) falhas++; };
await new Promise(ok => srv.listen(0, ok)); const ori = 'http://127.0.0.1:' + srv.address().port, base = ori + (process.env.BASE || '/teste/'), erros = [], M = mundo(), pedidos = []; let semRede = false;
const browser = await chromium.launch({ channel: 'chromium' }), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
async function contexto({ w = 390, h = 844, conta = true, tema = 'claro', avisos = false } = {}) {
  const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: w, height: h }, deviceScaleFactor: FOTOS ? 2 : 1 }); if (avisos) await ctx.grantPermissions(['notifications'], { origin: ori });
  await ctx.route(u => u.hostname !== '127.0.0.1', r => r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: /files\?/.test(r.request().url()) ? '{"files":[]}' : '{}' }));
  await ctx.route(/leo-combinados\./, async r => { if (semRede) return r.abort(); const q = r.request(), u = new URL(q.url()).pathname; if (q.method() === 'POST') pedidos.push([u, q.postData()]); const x = await M.pede(u, q.method() === 'POST' ? q.postDataJSON() : null); await r.fulfill({ status: x.status, contentType: 'application/json', headers: H, body: await x.text() }); });
  await ctx.addInitScript(([conta, tema, avisos]) => {
    window.__zap = []; window.open = u => { window.__zap.push(u); return null; };
    window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: () => setTimeout(() => c.callback({ access_token: 't', expires_in: 3600 }), 20) }), hasGrantedAllScopes: () => true, revoke: () => {} } } };
    if (window.PushManager) { PushManager.prototype.getSubscription = async () => null; PushManager.prototype.subscribe = async o => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/' + (conta ? 'dono' : 'ele') }); }
    if (!conta || localStorage.getItem('leo-g') || sessionStorage.getItem('__i')) return; sessionStorage.setItem('__i', '1');
    localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', prov: 'google', name: 'Ana Souza' })); sessionStorage.setItem('leo-g-tok', JSON.stringify({ tok: 't', exp: Date.now() + 864e5 })); localStorage.setItem('leo-prefs', JSON.stringify({ nome: 'Ana', novo: '9.9', tema, agTut: 1, gimp: 1 }));
  }, [conta, tema, avisos]);
  return ctx;
}
async function abrir(ctx, url = base) { const p = await ctx.newPage(); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (/Content Security Policy/i.test(m.text())) erros.push(m.text()); }); await p.goto(url); await p.waitForTimeout(900); return p; }
const foto = async (p, n) => { if (FOTOS) { await p.waitForTimeout(700); await p.screenshot({ path: path.join(FOTOS, n + '.png') }); } };
const larga = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), fala = async (p, s) => { await p.evaluate(() => { closeAll(); openSheet(true); }); await p.fill('#txt', s); await p.click('#ai'); await p.waitForTimeout(500); };
const comb = (p, i = 0) => p.evaluate(i => meta.combs[i], i), sinc = async p => { await p.evaluate(() => dispatchEvent(new Event('online'))); await p.waitForTimeout(500); };

console.log('Ana pede');
const ca = await contexto({ avisos: true }), a = await abrir(ca);
await a.evaluate(() => go('comb')); await foto(a, '1-vazio'); await fala(a, 'cobra o Pedro de me pagar 200 reais amanhã às 18h');
espera('a folha abre preenchida', await a.evaluate(() => [...document.querySelectorAll('#sh12 input')].map(i => i.value).join('|')), /^Pedro\|Me pagar 200 reais\|\d{4}-\d\d-\d\d\|18:00$/);
espera('a mensagem aparece antes de mandar', await a.textContent('#sh12 .cb-zap'), /^Oi, Pedro! Aqui é o Léo, secretário digital de Ana\./); await foto(a, '2-pedido');
espera('nada saiu do aparelho ainda', pedidos.length, 0);
await a.click('#sh12 .pri >> text=Mandar no WhatsApp'); await a.waitForTimeout(600);
const zap = decodeURIComponent(await a.evaluate(() => window.__zap[0] || '')), link = (zap.match(/https?:\S+#\S+$/) || [''])[0];
espera('abre o WhatsApp com o link', zap, /^https:\/\/wa\.me\/\?text=Oi, Pedro![\s\S]+combinado\/#[A-Za-z0-9]{22}\.[A-Za-z0-9]{22}$/);
const c0 = await comb(a); espera('guardou e o servidor confirmou', c0.st + c0.sv, 'novo1'); espera('entrou na agenda', await a.evaluate(() => ev[0].t + ev[0].h), 'Pedro: Me pagar 200 reais18:00');
espera('o servidor não recebe nome, texto nem chave', !/Pedro|pagar|Ana\b/.test(JSON.stringify(pedidos)) && !JSON.stringify(pedidos).includes(c0.k), true);
espera('oferece avisar', await a.textContent('#sh12 .cb-ok'), /Quer que eu avise quando Pedro responder/); await foto(a, '3-pronto');
await a.click('#sh12 .cb-ok .pri'); await a.waitForTimeout(900); espera('aviso ligado para quem pediu', M.ob(c0.id).storage.m.get('d').av.dono, /\/dono$/);

console.log('Pedro abre, sem conta');
const cp = await contexto({ conta: false, avisos: true }), b = await abrir(cp, link);
espera('vê quem pediu e o quê', await b.textContent('h1') + await b.textContent('#oque'), 'Ana quer combinar com você.“Me pagar 200 reais”'); espera('dia e hora', await b.textContent('.quando p'), 'Amanhãàs 18h'); await foto(b, '4-pedro-abre'); espera('cabe na largura', await larga(b), true);
await sinc(a); espera('Ana vê que ele abriu', (await comb(a)).st, 'visto');
await b.click('#mudar'); await b.waitForTimeout(300); const sab = await a.evaluate(() => addD(ymd(new Date()), 3)); await b.fill('#pd', sab); await b.fill('#ph', '10:00'); await foto(b, '5-pedro-propoe'); await b.click('#outro .pri'); await b.waitForTimeout(500);
espera('proposta enviada', await b.textContent('#st'), 'Proposta enviada.'); await sinc(a); await a.evaluate(() => closeAll()); await a.evaluate(() => { sel = ymd(new Date()); setView('dia'); }); await a.waitForTimeout(300);
espera('faixa no Dia', await a.evaluate(() => document.querySelector('#cb-fx').hidden ? '' : document.querySelector('#cb-fx b').textContent), 'Pedro propôs outro dia'); espera('um convite por vez', await a.evaluate(() => [...document.querySelectorAll('.avc')].filter(e => e.offsetParent).length), 1); await foto(a, '6-faixa');
await a.click('#cb-fx .avc-go'); await a.waitForTimeout(500); espera('a proposta aparece', await a.textContent('.cb-s'), /^Pedro propôs .+ às 10h$/); await foto(a, '7-proposta'); await a.click('.cb-a >> text=Aceitar'); await a.waitForTimeout(600);
{ const c = await comb(a); espera('dia trocado e fechado', c.st + c.d + c.h, 'fechado' + sab + '10:00'); espera('agenda acompanhou', await a.evaluate(() => ev[0].d + ev[0].h), sab + '10:00'); }
await b.reload(); await b.waitForTimeout(900); espera('Pedro vê fechado no dia novo', await b.textContent('#st') + await b.textContent('#q2'), 'Fechado!às 10h'); await foto(b, '8-pedro-fechado');
await b.click('#lembra'); await b.waitForTimeout(900); espera('lembrete do Pedro ligado', M.ob(c0.id).storage.m.get('d').av.ele, /\/ele$/); espera('botão confirma', await b.textContent('#lembra'), 'Pronto, o Léo vai lembrar você');
await sinc(a); espera('Ana fica sabendo', await a.textContent('.cb-s'), 'Pedro fechou e pediu para ser lembrado no dia');

console.log('Aviso com tudo fechado');
{ const cdp = await cp.newCDPSession(b), regs = []; cdp.on('ServiceWorker.workerRegistrationUpdated', e => regs.push(...e.registrations)); await cdp.send('ServiceWorker.enable'); await b.waitForTimeout(400); const reg = regs.find(r => r.scopeURL === base + 'combinado/'); espera('service worker só na pasta do combinado', !!reg, true);
  const d = M.ob(c0.id).storage.m.get('d'); d.tq = [{ at: Date.now() - 5, p: 'ele' }]; M.ob(c0.id).storage.m.set('d', d); await M.ob(c0.id).alarm(); espera('o servidor tocou', M.envios.at(-1).u, /\/ele$/);
  await cdp.send('ServiceWorker.deliverPushMessage', { origin: ori, registrationId: reg.registrationId, data: '' }); await b.waitForTimeout(1200);
  espera('o aviso diz tudo', await b.evaluate(async () => (await (await navigator.serviceWorker.getRegistration('./')).getNotifications()).map(n => n.title + ' / ' + n.body + ' / ' + n.actions.map(x => x.title)).join()), /^Combinado com Ana \/ Me pagar 200 reais, .+ às 10h \/ Já fiz,Daqui a 1 hora$/); }

console.log('Cobrar e cumprir');
await a.evaluate(() => { const c = meta.combs[0]; c.d = addD(ymd(new Date()), -1); saveMeta(); go('comb'); }); await a.waitForTimeout(300); espera('passou da hora', await a.textContent('.cb-s'), /^Passou da hora, e Pedro ainda não disse que fez$/); await foto(a, '9-hora-de-cobrar');
await a.click('.cb-a >> text=Cobrar'); await a.waitForTimeout(400); await a.click('#sh13 .seg >> text=Com humor'); espera('mensagem com humor', await a.inputValue('#sh13 textarea'), /^Pedro, é o Léo de novo\. Eu até esqueceria/); await foto(a, '10-cobrar'); await a.click('#sh13 .pri'); await a.waitForTimeout(400);
espera('foi para o WhatsApp', decodeURIComponent(await a.evaluate(() => window.__zap.at(-1))), /Me ajuda a descansar\?/); espera('conta as cobranças', await a.textContent('.cb-s'), /cobrei uma vez$/);
await b.click('#feito'); await b.waitForTimeout(500); espera('Pedro cumpriu', await b.textContent('h1') + await b.textContent('#ss'), 'Combinado cumprido.Ana já sabe que você cumpriu.'); await foto(b, '11-pedro-cumpriu');
await sinc(a); espera('Ana vê cumprido, e a agenda também', (await comb(a)).st + await a.evaluate(() => ev[0].ok), 'feitotrue'); await a.evaluate(() => { closeAll(); render(); }); espera('faixa comemora', await a.textContent('#cb-fx b'), 'Pedro cumpriu'); await foto(a, '12-cumpriu');

console.log('O convite que vira usuário');
{ const href = await b.getAttribute('#agenda', 'href'); await b.goto(new URL(href, link).href); await b.waitForTimeout(1500); espera('"Colocar na minha agenda" leva o compromisso para o Léo dele', await b.evaluate(() => document.querySelector('#sh10').classList.contains('on') ? document.querySelector('#cv-l').textContent : ''), /Pagar 200 reais \(Ana\)/); await foto(b, '13-pedro-no-leo'); }

console.log('Falhas');
semRede = true; await fala(a, 'pede pra Bia mandar o contrato amanhã'); await a.click('#sh12 .pri >> text=Mandar no WhatsApp'); await a.waitForTimeout(500); espera('sem internet guarda e explica', await a.evaluate(() => { document.querySelector('#sh12').classList.remove('on'); go('comb'); return document.querySelector('.cb-s').textContent; }), 'Esperando internet para ativar o link'); semRede = false; await sinc(a); espera('a internet volta e o link passa a valer', (await comb(a, 1)).sv, 1);
{ const c = await comb(a, 1), q = await abrir(ca, base + 'combinado/#' + c.id + '.' + c.k); espera('quem criou vê a prévia e não conta como visto', await q.evaluate(() => !document.querySelector('#previa').hidden) + M.ob(c.id).storage.m.get('d').st, 'truenovo'); await q.close(); }
{ const q = await abrir(cp, base + 'combinado/#' + c0.id + '.' + 'z'.repeat(22)); await q.waitForTimeout(2200); espera('chave errada não mostra nada', await q.textContent('h1'), 'Este combinado não existe mais.'); await q.goto(base + 'combinado/'); await q.reload(); await q.waitForTimeout(500); espera('link cortado explica', await q.textContent('h1'), /incompleto/); await q.close(); }
await fala(a, 'pede pra Bia mandar o contrato amanhã'); await a.click('#sh12 >> text=Só anotar a frase'); await a.waitForTimeout(500); espera('"Só anotar" marca como antes', await a.evaluate(() => ev.at(-1).t), /contrato/i); await fala(a, 'dentista amanhã às 9h'); espera('frase comum continua compromisso', await a.evaluate(() => document.querySelector('#sh12').classList.contains('on') + ev.at(-1).t), 'falseDentista');
await a.reload(); await a.waitForTimeout(900); espera('sobrevive a fechar e abrir', await a.evaluate(() => meta.combs.length), 2);
await a.evaluate(() => { go('comb'); }); await a.click('.cb:has-text("Bia") .tk-x'); await a.click('#q1'); await a.waitForTimeout(600); espera('apagar some daqui e do servidor', await a.evaluate(() => meta.combs.length) + '' + M.ob(await b.evaluate(() => 1) && pedidos.filter(p => p[0] === '/dono').map(p => JSON.parse(p[1])).at(-1).id).storage.m.size, '10');
await ca.close(); await cp.close();

console.log('Outras telas');
let aberto = ''; { const c = await contexto(), p = await abrir(c); aberto = await p.evaluate(async () => { const id = cbSorteia(), k = cbSorteia(), d = addD(ymd(new Date()), 5); await cbPost('/criar', { id, dono: cbSorteia(), c: await cbFecha(k, { de: 'Ana Carolina', para: 'Zé', t: 'Mandar o contrato assinado e reconhecido em cartório', d, h: '' }), q: cbQuando(d, ''), dia: true }); return id + '.' + k; }); await c.close(); }
for (const [nome, o] of [['pequeno-escuro', { w: 320, h: 568, tema: 'escuro' }], ['computador', { w: 1440, h: 900 }]]) {
  const c = await contexto(o), p = await abrir(c); semRede = true; await p.evaluate(() => { const d = n => addD(ymd(new Date()), n), x = (i, p, t, n, h, st, y) => ({ id: String(i).repeat(22), k: 'k'.repeat(22), dn: 'd'.repeat(22), p, t, d: d(n), h, st, sv: 1, at: 1, ...y }); meta.combs = [x(1, 'Pedro', 'Me pagar 200 reais', -1, '18:00', 'fechado', { nc: 1 }), x(2, 'Ana Carolina de Albuquerque', 'Mandar o contrato assinado e reconhecido em cartório', 2, '', 'mudar', { pd: d(4), ph: '10:00', pc: 'x' }), x(3, 'Bia', 'Jantar', 1, '20:00', 'visto'), x(4, 'João', 'Trazer a chave', -3, '', 'feito')].map(leoLimpaComb); go('comb'); }); await p.waitForTimeout(300);
  espera(nome + ': cabe na largura', await larga(p), true); espera(nome + ': nenhum botão cortado', await p.evaluate(() => [...document.querySelectorAll('#pg-comb .btn')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent).join()), ''); await foto(p, nome + '-lista');
  await p.evaluate(() => { closeAll(); cbFaz('combina com a Bia jantar sábado às 20h', () => {}); }); await p.waitForTimeout(500); await p.locator('#sh12 .qb .btn').last().scrollIntoViewIfNeeded(); const r = await p.locator('#sh12 .qb .btn').last().boundingBox(); espera(nome + ': dá para chegar ao último botão', r.y + r.height <= o.h, true); await foto(p, nome + '-pedido'); await p.keyboard.press('Escape'); await p.waitForTimeout(500); espera(nome + ': Esc fecha', await p.evaluate(() => document.querySelector('#sh12').classList.contains('on')), false);
  semRede = false; const q = await abrir(c, base + 'combinado/#' + aberto); espera(nome + ': página de quem recebe cabe', await larga(q), true); await foto(q, nome + '-recebe'); await c.close(); }
{ const c = await contexto({ conta: false }), p = await abrir(c, base + '?usar=1'); await p.evaluate(() => closeAll()); await fala(p, 'cobra o Pedro de me pagar amanhã'); espera('sem conta pede para entrar', await p.textContent('#q'), /^Para eu cobrar alguém por você, entre com o Google/); await c.close(); }
espera('sem erros na página', erros.join(' | '), ''); await browser.close(); srv.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
