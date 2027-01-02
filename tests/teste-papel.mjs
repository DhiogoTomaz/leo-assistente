// Papel de parede (js/papel.js, /teste/ e, com BASE=/, o oficial): o que marca, o que mostra, salvar e compartilhar. Uso: node tests/teste-papel.mjs   Sai com código 1 se algo falhar.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url))), SAIDA = path.join(root, 'tests', 'saida'); fs.mkdirSync(SAIDA, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let falhas = 0; const espera = (nome, real, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(String(real)) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + (ok ? '' : ': ' + JSON.stringify(real))); if (!ok) falhas++; };
await new Promise(ok => srv.listen(0, ok)); const base = 'http://127.0.0.1:' + srv.address().port + (process.env.BASE || '/teste/'), erros = [], browser = await chromium.launch();
async function abrir({ compartilha, agora = '2027-01-02T09:41:00', toque = true, w = 390, h = 844, tema = 'claro' }) {
  const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: w, height: h }, serviceWorkers: 'block', acceptDownloads: true, hasTouch: toque, isMobile: toque }); await ctx.clock.setFixedTime(new Date(agora));
  await ctx.route(u => u.hostname !== '127.0.0.1', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await ctx.addInitScript(([compartilha, tema]) => { window.google = { accounts: { oauth2: { initTokenClient: () => ({ requestAccessToken: () => {} }), hasGrantedAllScopes: () => true, revoke: () => {} } } };
    localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', prov: 'google', name: 'Ana' })); sessionStorage.setItem('leo-g-tok', JSON.stringify({ tok: 't', exp: Date.now() + 864e5 }));
    localStorage.setItem('leo-prefs', JSON.stringify({ nome: 'Ana', novo: '9.9', tema, agTut: 1, gimp: 1 }));
    window.__env = []; navigator.canShare = compartilha ? () => true : undefined; navigator.share = async d => { window.__env.push(d.files.map(f => [f.name, f.type, f.size]), Object.keys(d)); }; }, [compartilha, tema]);
  const p = await ctx.newPage(); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (/Content Security Policy/i.test(m.text())) erros.push(m.text()); });
  await p.goto(base); await p.waitForFunction(() => document.querySelector('#home').classList.contains('on')); await p.waitForTimeout(500); return { p, ctx };
}

const poe = p => p.evaluate(() => { const a = (t, d, s, x = {}) => ev.push({ id: 'x' + ev.length, t, d, s, e: s + 60, c: 'geral', ...x }); a('Academia', '2026-12-01', 420, { w: [1, 3, 5] }); a('Dentista', '2027-01-12', 540); a('Casamento', '2027-02-20', 960); render();
  window.__txt = []; const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__txt.push([String(t), this.fillStyle]); return f.call(this, t, ...r); }; });
const pronto = async (p, faz) => { await p.evaluate(() => { window.__txt = []; }); await faz(); await p.waitForFunction(() => window.__txt.length && !document.querySelector('#pp-ok').disabled, null, { timeout: 15000 }); return p.evaluate(() => window.__txt); };
const tem = (L, t) => L.some(x => x[0] === t), marcados = L => L.filter(x => x[1] === '#c8330f').map(x => x[0]).join();

console.log('Celular que compartilha');
let { p, ctx } = await abrir({ compartilha: true }); await poe(p); await p.click('#menu'); await p.waitForTimeout(400);
let L = await pronto(p, () => p.click('#pp-menu'));
espera('marca o dentista e deixa a rotina de fora', marcados(L), '12'); espera('sem os nomes por padrão', tem(L, 'Dentista'), false);
espera('o menu sai da frente', await p.evaluate(() => document.querySelector('#dw').classList.contains('on')), false);
await p.waitForTimeout(500); await p.screenshot({ path: path.join(SAIDA, 'papel-claro.png') });
L = await pronto(p, () => p.click('#pp-nm')); espera('mostra o nome só quando a pessoa pede', tem(L, 'Dentista') && tem(L, '09:00'), true);
L = await pronto(p, () => p.click('[data-q=prox]')); espera('fevereiro', tem(L, 'Fevereiro') && marcados(L) === '20', true);
L = await pronto(p, () => p.click('[data-q=ano]')); espera('ano inteiro', tem(L, 'Dezembro') && marcados(L) === '12,20', true); espera('ano inteiro não mostra nomes', tem(L, 'Dentista'), false);
await p.click('#pp-ok'); await p.waitForTimeout(200); espera('compartilha só a imagem', await p.evaluate(() => JSON.stringify([window.__env[0][0].slice(0, 2), window.__env[1]])), '[["papel-de-parede-leo.png","image/png"],["files"]]');
await p.keyboard.press('Escape'); espera('Esc fecha', await p.evaluate(() => document.querySelector('#sh-pp').classList.contains('on')), false); await ctx.close();

console.log('Computador e fim do mês');
({ p, ctx } = await abrir({ compartilha: false, w: 1440, h: 900, tema: 'escuro', toque: false, agora: '2027-01-28T09:00:00' })); await poe(p); L = await pronto(p, () => p.evaluate(() => document.querySelector('#pp-menu').click())); espera('no fim do mês já abre no próximo', tem(L, 'Fevereiro'), true);
await p.waitForTimeout(500); await p.screenshot({ path: path.join(SAIDA, 'papel-pc.png') });
const dl = p.waitForEvent('download'); await p.click('#pp-ok'); const d = await dl; await d.saveAs(path.join(SAIDA, 'papel-de-parede.png')); espera('baixa a imagem', d.suggestedFilename(), 'papel-de-parede-leo.png');
const b = fs.readFileSync(path.join(SAIDA, 'papel-de-parede.png')); espera('tamanho de celular', b.readUInt32BE(16) + 'x' + b.readUInt32BE(20), '1179x2556'); await ctx.close();

console.log('Tela pequena');
({ p, ctx } = await abrir({ w: 320, h: 568 })); await p.evaluate(() => document.querySelector('#pp-menu').click()); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(SAIDA, 'papel-320.png') });
espera('nada passa da largura', await p.evaluate(() => [...document.querySelectorAll('#sh-pp .pan *')].every(e => { const r = e.getBoundingClientRect(); return r.right <= 320 && r.left >= 0; })), true);
espera('cores e nomes não se cobrem', await p.evaluate(() => { const a = document.querySelector('.pp-sw').getBoundingClientRect(), b = document.querySelector('.pp-n').getBoundingClientRect(), t = document.querySelector('.pp-n span').getBoundingClientRect(), g = document.querySelector('#pp-nm').getBoundingClientRect(); return (a.right <= b.left || a.bottom <= b.top) && t.right <= g.left; }), true);
espera('sem erros na página', erros.join(' | '), ''); await browser.close(); srv.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
