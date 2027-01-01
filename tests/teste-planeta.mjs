// Meu planeta: o dia em 3D dentro do app (/teste/). Uso: node tests/teste-planeta.mjs   (FOTOS=pasta guarda capturas; PARTE=1 ou 2 roda só metade)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url))), FOTOS = process.env.FOTOS;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let falhas = 0; const espera = (nome, real, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(String(real)) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + (ok ? '' : ': ' + JSON.stringify(real))); if (!ok) falhas++; };
await new Promise(ok => srv.listen(0, ok)); const ori = 'http://127.0.0.1:' + srv.address().port, base = ori + '/teste/', erros = [];
const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
async function contexto({ w = 390, h = 844, hora = '14:35', cheio = true, gl = true, calmo = false } = {}) {
  const ctx = await browser.newContext({ locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', viewport: { width: w, height: h }, deviceScaleFactor: FOTOS ? 2 : 1, reducedMotion: calmo ? 'reduce' : 'no-preference' });
  await ctx.route(u => u.hostname !== '127.0.0.1', r => r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: /files\?/.test(r.request().url()) ? '{"files":[]}' : '{}' }));
  await ctx.addInitScript(([hora, cheio, gl]) => {
    window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: () => setTimeout(() => c.callback({ access_token: 't', expires_in: 3600 }), 20) }), hasGrantedAllScopes: () => true, revoke: () => {} } } };
    const D0 = Date, alvo = new D0(2027, 0, 4, +hora.slice(0, 2), +hora.slice(3)).getTime(), dif = alvo - D0.now(); window.Date = class extends D0 { constructor(...a) { a.length ? super(...a) : super(D0.now() + dif); } static now() { return D0.now() + dif; } };
    if (!gl) { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; }
    if (sessionStorage.getItem('__i')) return; sessionStorage.setItem('__i', '1');
    localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', prov: 'google', name: 'Ana Souza' })); sessionStorage.setItem('leo-g-tok', JSON.stringify({ tok: 't', exp: Date.now() + 864e5 })); localStorage.setItem('leo-prefs', JSON.stringify({ nome: 'Ana', novo: '9.9', tema: 'claro', agTut: 1, gimp: 1 }));
    const E = cheio ? [['Academia', '07:30', '08:30', 0], ['Dentista', '09:30', '10:30', 0], ['Reunião com cliente', '11:00', '12:00', 0], ['Almoço com a mãe', '12:30', '13:30', 0], ['Prova de matemática', '15:00', '16:30', 0], ['Mercado', '17:15', '18:00', 0], ['Futebol com a galera', '19:00', '20:30', 0], ['Cinema', '21:15', '', 0], ['Aniversário da vó', '', '', 0], ['Café com a Bia', '09:00', '10:00', 1], ['Voo para Recife', '16:00', '19:00', 1], ['Pagar boleto', '10:00', '', 2], ['Cortar o cabelo', '15:00', '', 3], ['Jantar', '20:00', '', 3], ['Missa', '09:00', '', 6], ['Trabalho', '09:00', '18:00', -3], ['Médico', '10:00', '', -5]] : [];
    localStorage.setItem('leo-eventos', JSON.stringify(E.map(([t, h, f, d], i) => ({ id: 'e' + i, t, h, f, d: new D0(D0.UTC(2027, 0, 4 + d)).toISOString().slice(0, 10) }))));
  }, [hora, cheio, gl]);
  return ctx;
}
async function abrir(ctx, url = base) { const p = await ctx.newPage(); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (/Content Security Policy|THREE|shader/i.test(m.text())) erros.push(m.text()); }); await p.goto(url); await p.waitForTimeout(900); return p; }
const foto = async (p, n) => { if (FOTOS) await p.screenshot({ path: path.join(FOTOS, n + '.png') }); };
/* o computador dos testes desenha devagar: em vez de esperar a animação, avança os quadros na mão */
const planeta = async p => { await p.evaluate(() => { stack = []; go('planeta'); }); await p.waitForFunction(() => window.plDentro() && document.querySelector('.pla-carga').hidden, null, { timeout: 60000 }); await adianta(p); await p.waitForFunction(() => getComputedStyle(document.querySelector('#pg-planeta')).transform === 'none'); };
const adianta = (p, s = 4) => p.evaluate(s => { const P3 = plDentro(); P3.desliga(); P3._passo(.05, Math.round(s / .05)); }, s);
const vai = (p, m) => p.evaluate(m => { const P3 = plDentro(); P3.desliga(); P3.poeHora(m); P3._passo(.05, 12); }, m);
const nomes = p => p.evaluate(() => [...document.querySelectorAll('.pla-r.on')].map(b => b.textContent)), larga = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const sobrepoe = p => p.evaluate(() => { const L = [...document.querySelectorAll('.pla-r.on')].map(b => [b.textContent, b.getBoundingClientRect()]), T = document.querySelector('.pla-est').getBoundingClientRect(), B = document.querySelector('.pla-l').getBoundingClientRect(), bate = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1, R = [];
  L.forEach(([n, a], i) => { if (bate(a, T)) R.push(n + ' x topo'); if (bate(a, B)) R.push(n + ' x botões'); if (a.left < 0 || a.right > innerWidth) R.push(n + ' fora da tela ' + a.left + '-' + a.right); L.forEach(([m, b], j) => { if (j > i && bate(a, b)) R.push(n + ' x ' + m + ' ' + [a.left, a.right, a.top, a.bottom, b.left, b.right, b.top, b.bottom].map(Math.round)); }); }); return R.length ? R.join(' | ') : false; });

const PARTE = process.env.PARTE;
if (PARTE !== '2') {
console.log('Dia cheio');
const ca = await contexto(), a = await abrir(ca); await foto(a, '0-agenda');
espera('o 3D só baixa quando a pessoa abre', await a.evaluate(() => performance.getEntriesByType('resource').some(x => /tres\.js/.test(x.name))), false);
await planeta(a); espera('começa no agora', await a.textContent('.pla-h'), '14:35'); espera('diz o que vem', await a.textContent('.pla-est'), 'Livre até 15:00, depois Prova de matemática');
espera('título do dia', await a.textContent('.pla-tit'), 'Hoje, 4 de janeiro'); espera('nomes perto do agora', (await nomes(a)).join(), /Prova de matemática/); espera('nada um em cima do outro', await sobrepoe(a), false); espera('cabe na largura', await larga(a), true); await foto(a, '1-agora');
for (const [m, n] of [[395, '2-amanhecer'], [585, '3-manha'], [770, '4-almoco'], [1078, '5-por-do-sol'], [1265, '6-noite'], [1420, '7-dormindo']]) { await vai(a, m); espera('sem sobreposição às ' + n, await sobrepoe(a), false); await foto(a, n); }
espera('à noite ele dorme', await a.textContent('.pla-est'), 'Hora de dormir'); espera('oferece voltar', await a.isVisible('.pla-ag'), true);
await vai(a, 600); espera('dentro do compromisso', await a.textContent('.pla-est'), 'Dentista, até 10:30');
const b4 = await a.evaluate(() => plDentro().hora()); await a.mouse.move(300, 560); await a.mouse.down(); await a.mouse.move(200, 560, { steps: 4 }); await a.mouse.up(); espera('arrastar para a esquerda avança o tempo', await a.evaluate(b => plDentro().hora() > b + 40, b4), true);
await vai(a, 590); await a.evaluate(() => [...document.querySelectorAll('.pla-r.on')].find(b => /Dentista/.test(b.textContent)).click()); await a.waitForTimeout(500); espera('tocar no nome abre o compromisso', await a.evaluate(() => document.querySelector('#sh').classList.contains('on') && document.querySelector('#txt').value), 'Dentista'); await a.evaluate(() => openSheet(false));
await a.click('.pla-m'); await a.waitForTimeout(600); await a.fill('#txt', 'hoje às 16h40 pagar o aluguel'); await a.click('#ai'); await a.waitForTimeout(900); await a.evaluate(() => { const b = document.querySelector('.sh.on .pri'); if (b) b.click(); }); await a.waitForTimeout(300); await adianta(a, 3);
espera('o que marcou nasce no planeta', await a.evaluate(() => ev.some(e => /aluguel/i.test(e.t))) && (await nomes(a)).join(), /aluguel/i); espera('e o planeta gira até lá', await a.textContent('.pla-h'), '16:40'); await foto(a, '8-nasceu');
await a.click('.pla-ag'); await adianta(a, 4); espera('volta para agora', await a.textContent('.pla-h'), /^14:3[5-9]$/);

if (FOTOS) for (const t of [.05, .5, 1.1, 1.8]) { await a.evaluate(t => { const P3 = plDentro(); P3.desliga(); P3.entra(0, true); P3._passo(.05, Math.round(t / .05)); }, t); await foto(a, 'entrada-' + t); } await adianta(a, 4);
console.log('Semana');
await a.click('.pla-p >> nth=0'); await adianta(a, 3); espera('sete dias', await a.locator('.pla-d').count(), 7); espera('título', await a.textContent('.pla-tit'), 'A sua semana'); espera('nomes dos dias sem sobrepor', await a.evaluate(() => { const L = [...document.querySelectorAll('.pla-d')].map(b => b.getBoundingClientRect()); return L.some((a, i) => a.left < 0 || a.right > innerWidth || L.some((b, j) => j > i && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)); }), false); await foto(a, '9-semana');
await a.evaluate(() => document.querySelectorAll('.pla-d')[2].click()); await adianta(a, 4); espera('tocar num dia abre o planeta dele', await a.textContent('.pla-tit'), 'Amanhã, 5 de janeiro'); await foto(a, '10-amanha');
await a.click('[aria-label="Próximo dia"]'); await adianta(a, 4); espera('próximo dia', await a.textContent('.pla-tit'), /^Quarta-feira, 6 de janeiro/);

console.log('Vídeo');
await a.evaluate(() => plDentro().liga()); await a.evaluate(() => document.querySelectorAll('.pla-p')[1].click()); const ok = await a.waitForFunction(() => document.querySelector('#sh14').classList.contains('on') || /não consegue gravar/.test(document.querySelector('#toast').textContent), null, { timeout: 90000 }).then(() => true, () => false); espera('o vídeo fica pronto', ok && await a.evaluate(() => document.querySelector('#sh14').classList.contains('on')), true); await a.waitForTimeout(1500); await foto(a, '11-video');
if (FOTOS) { const d = a.waitForEvent('download', { timeout: 8000 }); await a.click('#sh14 .btn:has-text("Guardar")'); await (await d).saveAs(path.join(FOTOS, 'video.webm')); }
await a.evaluate(() => { document.querySelector('#sh14').classList.remove('on'); back(); }); espera('voltar para a agenda', await a.evaluate(() => stack.length), 0); await ca.close();

}
if (PARTE !== '1') {
console.log('Outras telas');
for (const [n, o, m] of [['pequeno', { w: 320, h: 568, hora: '09:10' }], ['livre', { cheio: false, hora: '10:00' }], ['calmo', { calmo: true, hora: '18:05' }], ['tablet', { w: 820, h: 1180, hora: '12:10' }], ['deitado', { w: 844, h: 390, hora: '17:50' }], ['computador', { w: 1440, h: 900, hora: '17:55' }]]) { const c = await contexto(o), p = await abrir(c); await planeta(p); espera(n + ': nada um em cima do outro', await sobrepoe(p), false); espera(n + ': cabe', await larga(p), true); await foto(p, n); if (n === 'computador' || n === 'pequeno') { await p.evaluate(() => document.querySelectorAll('.pla-p')[0].click()); await adianta(p, 3); await foto(p, n + '-semana'); } if (n === 'computador') { espera('o céu vai até a borda, por baixo do menu', await p.evaluate(() => { const r = document.querySelector('.pla-tela').getBoundingClientRect(); return [r.left, r.right - innerWidth, r.top, r.bottom - innerHeight].map(Math.round).join(); }), '0,0,0,0'); espera('e a cena fica no meio do espaço livre', await p.evaluate(() => { const b = document.querySelector('.plt').getBoundingClientRect(), h = document.querySelector('.pla-l').getBoundingClientRect(); return Math.abs((b.left + b.right) / 2 - (h.left + h.right) / 2) < 2; }), true); } if (n === 'livre') espera('dia livre convida', await p.textContent('.pla-est'), 'Dia livre. Marque algo e veja nascer.'); await c.close(); }
{ const c = await contexto({ gl: false }), p = await abrir(c); await p.evaluate(() => go('planeta')); await p.waitForTimeout(2500); espera('sem 3D, explica e não trava', await p.textContent('.pla-carga'), /não consegue mostrar o planeta/); await p.click('.pla-v'); espera('e dá para voltar', await p.evaluate(() => stack.length), 0); await c.close(); }
}
espera('sem erros na página', erros.join(' | '), ''); await browser.close(); srv.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
