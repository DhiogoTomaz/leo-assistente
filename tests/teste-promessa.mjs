// Cartão da meta (/teste/ e, com BASE=/, o oficial): oferecido ao criar a meta, compartilhado ou baixado. Uso: node tests/teste-promessa.mjs   Sai com código 1 se algo falhar.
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
const cria = async (p, meta) => { await p.evaluate(() => { closeAll(); go('metas'); }); await p.waitForTimeout(500); if (await p.locator('#metas-b .gm-add').count()) await p.locator('#metas-b .gm-add').click();
  await p.fill('#metas-b textarea', meta); await p.locator('#metas-b .btn.pri').click(); await p.getByText('Encaixar na minha agenda').click(); await p.waitForSelector('#sh9.on', { timeout: 8000 }); await p.waitForTimeout(500); };
const aberto = p => p.evaluate(() => document.querySelector('#sh9').classList.contains('on'));

console.log('Celular que compartilha');
let { p, ctx } = await abrir({ compartilha: true }); await cria(p, 'quero correr 5 km até junho');
espera('título de fim de ano', await p.textContent('#pm-t'), 'Promessa com dia e hora');
espera('descrição da imagem', await p.getAttribute('#pm-im', 'alt'), 'Minha promessa de 2027: Correr 5 km. 3 vezes por semana, até junho.');
espera('dias marcados = sessões da agenda', await p.evaluate(() => { const g = meta.goals[0]; return pmDias(g).length === ev.filter(e => e.g === g.id).length; }), true);
espera('o aviso não cobre o botão', await p.evaluate(() => document.querySelector('#toast').classList.contains('on')), false);
const caixa = await p.locator('#pm-no').boundingBox(); espera('botões cabem na tela', caixa.y + caixa.height <= 844, true);
await p.screenshot({ path: path.join(SAIDA, 'promessa-claro.png') });
await p.evaluate(() => { const a = document.createElement('a'); a.id = 'tst'; a.href = pmU; a.download = 'x.png'; document.body.append(a); });
let dl = p.waitForEvent('download'); await p.evaluate(() => document.querySelector('#tst').click()); await (await dl).saveAs(path.join(SAIDA, 'promessa-cartao.png'));
await p.click('#pm-ok'); await p.waitForTimeout(300); const env = await p.evaluate(() => window.__env);
espera('compartilha um PNG e nada além dele', JSON.stringify([env[0][0].slice(0, 2), env[1]]), '[["minha-meta-leo.png","image/png"],["files"]]'); espera('fecha depois de compartilhar', await aberto(p), false);
await p.locator('.gm-pm').first().click(); await p.waitForSelector('#sh9.on'); espera('dá para abrir de novo pela meta', await p.textContent('#pm-t'), 'Cartão da meta');
await p.keyboard.press('Escape'); await p.waitForTimeout(300); espera('Esc fecha só o cartão', !(await aberto(p)) && await p.evaluate(() => stack.includes('metas')), true); await ctx.close();

if ((process.env.BASE || '/teste/') !== '/') { // por enquanto só na versão de teste
  console.log('Dia e hora ditos pela pessoa');
  ({ p, ctx } = await abrir({ compartilha: true, agora: '2026-12-30T13:00:00' })); await cria(p, 'Correr toda segunda, às sete');
  const L = () => p.evaluate(() => ev.filter(e => e.g).map(e => e.d + ' ' + e.h + ' ' + e.f).sort().join());
  espera('uma sessão, na segunda às 7h', await L(), '2027-01-04 07:00 07:45');
  espera('cartão com o dia e a hora', await p.getAttribute('#pm-im', 'alt'), 'Minha promessa de 2027: Correr. Toda segunda, às 7h.');
  await p.evaluate(() => gPlan(meta.goals[0])); espera('encaixar de novo não duplica', await L(), '2027-01-04 07:00 07:45');
  espera('a meta guarda dia e hora ao abrir de novo', await p.evaluate(() => { const g = leoLimpaMeta(JSON.parse(JSON.stringify(meta.goals[0]))); return g.dias.join() + ' ' + g.hora; }), '1 07:00'); await ctx.close();
  ({ p, ctx } = await abrir({ compartilha: true, agora: '2026-12-28T13:00:00' })); await cria(p, 'Correr toda segunda, às sete');
  espera('dito na segunda à tarde, marca a próxima segunda', await L(), '2027-01-04 07:00 07:45'); await p.evaluate(() => { pmFecha(); meta.goals = []; metasView(); });
  await p.fill('#metas-b textarea', 'ler todo dia'); await p.locator('#metas-b .btn.pri').click(); await p.getByRole('button', { name: 'O Léo escolhe' }).click();
  espera('dá para deixar o Léo escolher os dias', await p.evaluate(() => gd.dias), null); await p.getByRole('button', { name: 'Ter', exact: true }).click(); await p.getByRole('button', { name: 'Qui', exact: true }).click();
  espera('ou tocar nos dias', await p.evaluate(() => gd.dias.join() + ' ' + gd.n), '2,4 2'); await ctx.close();
}

console.log('Computador, nome longo, tema escuro, março');
({ p, ctx } = await abrir({ compartilha: false, agora: '2027-03-10T09:00:00', w: 1280, h: 720, tema: 'escuro' }));
await p.evaluate(() => { meta.goals = [{ id: 'gx', t: 'Aprender otorrinolaringologia avançada', em: '🎯', n: 1, min: 45, per: 'noite', ate: '2028-06-01', steps: [], si: 0, at: Date.now() }]; go('metas'); }); await p.waitForTimeout(400);
await p.locator('.gm-pm').click(); await p.waitForSelector('#sh9.on'); await p.waitForTimeout(500);
espera('fora da virada do ano é só meta', await p.getAttribute('#pm-im', 'alt'), 'Minha meta: Aprender otorrinolaringologia avançada. 1 vez por semana, até junho de 2028.');
espera('sem compartilhar, oferece baixar', await p.textContent('#pm-ok'), 'Baixar cartão');
const cx = await p.locator('#pm-no').boundingBox(); espera('botões cabem no computador', cx.y + cx.height <= 720, true);
await p.screenshot({ path: path.join(SAIDA, 'promessa-escuro.png') });
dl = p.waitForEvent('download'); await p.click('#pm-ok'); const d = await dl; await d.saveAs(path.join(SAIDA, 'promessa-longa.png')); espera('baixa o arquivo', d.suggestedFilename(), 'minha-meta-leo.png'); await ctx.close();
espera('sem erros', erros.join(' | '), ''); await browser.close(); srv.close(); console.log(falhas ? falhas + ' falha(s).' : 'Tudo certo.'); process.exit(falhas ? 1 : 0);
