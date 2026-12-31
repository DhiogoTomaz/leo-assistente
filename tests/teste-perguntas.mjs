// "tô livre sábado?" responde em vez de marcar (/teste/ e, com BASE=/, o oficial). Uso: node tests/teste-perguntas.mjs   Sai com código 1 se algo falhar.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url))), SAIDA = path.join(root, 'tests', 'saida'); fs.mkdirSync(SAIDA, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let falhas = 0; const espera = (nome, real, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(String(real)) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + (ok ? '' : ': ' + JSON.stringify(real))); if (!ok) falhas++; };
await new Promise(ok => srv.listen(0, ok)); const base = 'http://127.0.0.1:' + srv.address().port + (process.env.BASE || '/teste/'), erros = [], browser = await chromium.launch();
async function abrir({ compartilha, agora = '2026-12-24T09:00:00', w = 390, h = 844, tema = 'claro' }) {
  const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: w, height: h }, serviceWorkers: 'block', acceptDownloads: true }); await ctx.clock.setFixedTime(new Date(agora));
  await ctx.route(u => u.hostname !== '127.0.0.1', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await ctx.addInitScript(([compartilha, tema]) => { window.google = { accounts: { oauth2: { initTokenClient: () => ({ requestAccessToken: () => {} }), hasGrantedAllScopes: () => true, revoke: () => {} } } };
    localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', prov: 'google', name: 'Ana' })); sessionStorage.setItem('leo-g-tok', JSON.stringify({ tok: 't', exp: Date.now() + 864e5 }));
    localStorage.setItem('leo-prefs', JSON.stringify({ nome: 'Ana', novo: '9.9', tema, agTut: 1, gimp: 1 }));
    window.__env = []; navigator.canShare = compartilha ? () => true : undefined; navigator.share = async d => { window.__env.push(d.files.map(f => [f.name, f.type, f.size]), Object.keys(d)); }; }, [compartilha, tema]);
  const p = await ctx.newPage(); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (/Content Security Policy/i.test(m.text())) erros.push(m.text()); });
  await p.goto(base); await p.waitForFunction(() => document.querySelector('#home').classList.contains('on')); await p.waitForTimeout(500); return { p, ctx };
}
const EV = [['Feira', '2027-01-02', '09:00', '10:00'], ['Churrasco no João', '2027-01-02', '12:00', '16:00'], ['Dentista', '2027-01-05', '09:00', '10:00'], ['Pagar aluguel', '2027-01-08', '', '']];
const poe = p => p.evaluate(E => { ev.splice(0, ev.length, ...E.map((e, i) => ({ id: 'x' + i, t: e[0], d: e[1], h: e[2], f: e[3], ok: false }))); meta.rot = []; render(); }, EV);
const diz = async (p, s) => { await p.evaluate(() => { closeAll(); openSheet(true); }); await p.fill('#txt', s); await p.click('#ai'); await p.waitForTimeout(500); };
const aberta = p => p.evaluate(() => document.querySelector('#sh11').classList.contains('on')), resp = async p => (await p.textContent('#pg-t')) + ' ' + (await p.textContent('#pg-p')), n = p => p.evaluate(() => ev.length);
const agora = '2026-12-30T13:00:00';

console.log('Com conta');
let { p, ctx } = await abrir({ agora }); await poe(p);
for (const [s, e] of [['tô livre sábado?', 'Em parte. Você tem 2 compromissos no sábado. Livre até as 9h, das 10h às 12h e depois das 16h.'], ['tô livre sexta?', 'Sim, você está livre na sexta. 1º de janeiro. É Ano-Novo.'], ['tô livre sábado às 13h?', 'Não, no sábado às 13h você tem Churrasco no João. Horários livres: até as 9h, das 10h às 12h e depois das 16h.'],
  ['quando é o dentista?', 'Dentista: terça, 5 de janeiro, às 9h Faltam 6 dias.'], ['o que tenho na semana que vem?', 'Você tem 2 compromissos na semana que vem. '], ['quando é o carnaval?', 'Carnaval: sábado, 6 de fevereiro Faltam 38 dias.'], ['quando é a formatura?', 'Não achei “formatura” na sua agenda. Procurei nos próximos 12 meses.']]) {
  await diz(p, s); espera(s, await aberta(p) ? await resp(p) : 'não abriu', e); if (s === 'tô livre sábado?') { espera('a lista mostra os dois', await p.locator('#pg-l .row').count(), 2); const c = await p.locator('#pg-no').boundingBox(); espera('botões cabem na tela', c.y + c.height <= 844, true); }
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); espera('  Esc fecha', await aberta(p), false); }
espera('nada foi marcado', await n(p), 4);
await diz(p, 'tô livre dia 20 às 15h?'); await p.click('#pg-ok'); await p.waitForTimeout(500);
espera('"Marcar" leva o dia e a hora', await p.evaluate(() => document.querySelector('#dt').value + ' ' + document.querySelector('#tm').value), '2027-01-20 15:00');
await diz(p, 'quando é o dentista?'); await p.click('#pg-ok'); await p.waitForTimeout(500); espera('"Abrir o dia" vai para o dia', await p.evaluate(() => sel + document.querySelector('#sh').classList.contains('on')), '2027-01-05false');
await diz(p, 'quando é o dentista?'); await p.click('#pg-l .row'); await p.waitForTimeout(500); espera('tocar no compromisso abre para mudar', await p.inputValue('#txt'), 'Dentista'); await p.evaluate(() => openSheet(false));
await diz(p, 'tô livre sábado?'); await p.click('#pg-an'); await p.waitForTimeout(500); espera('"Só anotar" marca como antes', await p.evaluate(() => ev.length + ev[4].t), '5Tô livre');
await diz(p, 'tenho dentista amanhã 9h'); espera('compromisso continua compromisso', !(await aberta(p)) && await n(p), 6);
await diz(p, 'desmarca o dentista de terça'); espera('desmarcar continua funcionando', await p.evaluate(() => document.querySelector('#sh2').classList.contains('on')), true); await ctx.close();

console.log('Celular pequeno, escuro');
({ p, ctx } = await abrir({ agora, w: 320, h: 568, tema: 'escuro' })); await poe(p); await diz(p, 'o que tenho em janeiro?'); { const c = await p.locator('#pg-no').boundingBox(); espera('dá para chegar ao botão', !!c && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true); }
await p.screenshot({ path: path.join(SAIDA, 'perguntas-pequeno.png') }); await ctx.close();

if ((process.env.BASE || '/teste/') !== '/') { // escrever sem conta só existe no /teste/
console.log('Sem conta');
({ p, ctx } = await abrir({ agora })); await p.evaluate(() => { ev.splice(0, ev.length); G.email = ''; }); await diz(p, 'tô livre sábado?');
espera('pede para entrar, sem inventar resposta', await p.textContent('#pg-t') + '|' + await p.textContent('#pg-ok'), 'Entre para o Léo olhar a sua agenda.|Entrar com o Google'); await p.click('#pg-no'); await p.waitForTimeout(300);
await diz(p, 'quando é o carnaval?'); espera('feriado não precisa de conta', await p.textContent('#pg-t'), 'Carnaval: sábado, 6 de fevereiro'); await ctx.close(); }

espera('sem erros na página', erros.join(' | '), ''); await browser.close(); srv.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
