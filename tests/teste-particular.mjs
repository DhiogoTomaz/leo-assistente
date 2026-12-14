// Particular (Stripe) na versão de teste: Conta, página de venda, ida ao Checkout, volta com carta de boas-vindas,
// assinante e portal. O servidor roda de verdade (servidor/particular.mjs) com Google e Stripe de mentira.
// Uso: node tests/teste-particular.mjs  (SHOTS=pasta salva capturas)   (Playwright + Chromium). Sai com código 1 se algo falhar.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
/* BASE=/ roda contra a versão oficial (raiz); sem BASE, contra /teste/. O service worker da raiz fica bloqueado para as rotas falsas valerem. */
const BASE = process.env.BASE === '/' ? '/' : '/teste/', DIR = BASE === '/' ? '' : 'teste/';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let falhas = 0; const espera = (nome, real, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(String(real)) : typeof esperado === 'function' ? esperado(real) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + ': ' + (typeof real === 'object' ? JSON.stringify(real) : real)); if (!ok) falhas++; };
const errs = [];
let browser, base;

import app from '../servidor/particular.mjs';
import { garantirPrecos } from '../servidor/precos.mjs';
import { mundo } from './stripe-falsa.mjs';
const API = 'https://leo-particular.dhiogotomaz.workers.dev';
const ENV = { STRIPE_SECRET_KEY: 'sk_test_x', GOOGLE_CLIENT_IDS: 'web-id.apps.googleusercontent.com', ORIGENS: 'https://dhiogotomaz.github.io' };
const M = mundo(); M.foi = [];
const SHOTS = process.env.SHOTS || '';
const foto = async (p, nome) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, nome + '.png') }); };
const vis = (p, s) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return 'nao-existe'; const r = e.getBoundingClientRect(); return !e.closest('[hidden]') && r.width > 0 && r.height > 0; }, s);
/* Abre /teste/ já logado (conta Google falsa, Drive em memória). */
async function abrir({ w = 390, hgt = 844, now = '2026-12-09T21:30:00', ls = {}, prefs = {}, nuvem = null, motion, api = true, escuro = false, url = '' } = {}) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: w, height: hgt }, reducedMotion: motion || 'no-preference', colorScheme: escuro ? 'dark' : 'light' });
  await ctx.route(/js\/particular\.js/, async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace(/const PART_API='[^']*';/, "const PART_API='" + (api ? API : '') + "';") }); });
  if (api) {
    await ctx.route(u => u.href.startsWith(API), async r => {
      const q = r.request(), H = { 'content-type': q.headers()['content-type'] || '', authorization: q.headers().authorization || '', origin: 'https://dhiogotomaz.github.io' };
      const res = await app.fetch(new Request(q.url(), { method: q.method(), headers: H, body: q.method() === 'POST' ? q.postData() : undefined }), ENV, {}, M.fetch);
      const h = Object.fromEntries(res.headers); h['access-control-allow-origin'] = '*'; h['access-control-allow-headers'] = '*';
      r.fulfill({ status: res.status, headers: h, body: await res.text() });
    });
    await ctx.route(/(checkout|billing)\.stripe\.com/, r => { M.foi.push(r.request().url()); r.fulfill({ status: 200, contentType: 'text/html', body: '<title>Stripe</title>Stripe' }); });
  }
  await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  const N = { arq: nuvem };
  await ctx.route(/www\.googleapis\.com/, r => {
    const u = r.request().url(), m = r.request().method(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
    let j = {};
    if (/upload\/drive\/v3\/files\/f1/.test(u)) { N.arq = JSON.parse(r.request().postData()); j = { id: 'f1' }; }
    else if (/upload\/drive\/v3\/files/.test(u)) { N.arq = JSON.parse(r.request().postData().split('\r\n\r\n')[2].split('\r\n--')[0]); j = { id: 'f1' }; }
    else if (/files\/f1\?alt=media/.test(u)) j = N.arq;
    else if (/drive\/v3\/files/.test(u)) j = { files: N.arq ? [{ id: 'f1' }] : [] };
    r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(j) });
  });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date(now));
  await p.addInitScript(() => { window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: () => setTimeout(() => c.callback({ access_token: 't', expires_in: 3600 }), 20) }), hasGrantedAllScopes: () => true, revoke: () => {} } } }; });
  await p.addInitScript(([D, exp, pf]) => {
    if (sessionStorage.getItem('__ini')) return; sessionStorage.setItem('__ini', '1');
    localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', prov: 'google', name: 'Ana' }));
    localStorage.setItem('leo-prefs', JSON.stringify({ gimp: 1, nome: 'Ana', novo: '3.7', ...pf })); localStorage.setItem('leo-dica-arr', '1');
    sessionStorage.setItem('leo-g-tok', JSON.stringify({ tok: 't', exp }));
    for (const k in D) localStorage.setItem(k, JSON.stringify(D[k]));
  }, [ls, Date.now() + 864e5 * 400, prefs]);
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' || /Content Security Policy|Refused/.test(m.text())) errs.push('console: ' + m.text()); });
  p.on('dialog', d => { errs.push('DIALOG: ' + d.message()); d.dismiss(); });
  await p.goto(base + url); await p.waitForTimeout(900);
  return { p, N, fim: () => ctx.close() };
}

srv.listen(0, async () => {
  base = 'http://127.0.0.1:' + srv.address().port + BASE; ENV.ORIGENS += ',http://127.0.0.1:' + srv.address().port;
  browser = await require('playwright').chromium.launch();
  try {
    await garantirPrecos(ENV, M.fetch, () => {});
    // 1) sem servidor configurado, nada do Particular aparece
    let A = await abrir({ api: false });
    await A.p.evaluate(() => go('conta')); await A.p.waitForTimeout(300);
    espera('sem PART_API: plano escondido na Conta', await vis(A.p, '.grp.pt-c'), false);
    espera('sem PART_API: menu sem Particular', await A.p.evaluate(() => document.querySelector('#dw .pt-menu').hidden), true);
    await A.fim();

    // 2) conta grátis: Conta mostra o plano, página de venda com 7 dias
    A = await abrir();
    await A.p.evaluate(() => go('conta')); await A.p.waitForTimeout(300);
    espera('menu mostra o Particular', await A.p.evaluate(() => { const b = document.querySelector("#dw .pt-menu"); return !!b && !b.hidden; }), true);
    espera('Conta mostra "Seu plano"', await vis(A.p, '.grp.pt-c'), true);
    espera('texto da Conta', await A.p.textContent('#pt-cs'), 'Conheça o seu secretário particular');
    await foto(A.p, 'conta-celular');
    await A.p.click(".grp.pt-c [data-go='part']"); await A.p.waitForTimeout(500);
    espera('botão de contratar', await A.p.textContent('#pt-ok'), 'Começar 7 dias de experiência');
    espera('letra miúda anual', await A.p.textContent('#pt-mi'), '7 dias de experiência grátis. Depois, R$ 69,90 por ano. Cancele quando quiser.');
    await foto(A.p, 'venda-celular');
    await A.p.click("#pt-pl button[data-p='mensal']");
    espera('letra miúda mensal', await A.p.textContent('#pt-mi'), /R\$ 9,90 por mês/);
    await Promise.all([A.p.waitForURL(/checkout\.stripe\.com/, { timeout: 8000 }), A.p.click('#pt-ok')]);
    const cs = M.chamadas.filter(c => c.c === 'checkout/sessions').pop().q;
    espera('Checkout com preço mensal', cs['line_items[0][price]'], 'price_particular_mensal');
    espera('volta para o /teste/', cs.success_url, /\/teste\/\?particular=ok&sid=\{CHECKOUT_SESSION_ID\}$/);
    await A.fim();

    // 3) volta da Stripe já pago: carta de boas-vindas
    const fim = Math.floor(new Date('2026-12-16T12:00:00').getTime() / 1000);
    M.subs.push({ id: 'sub_1', customer: 'cus_1', status: 'trialing', created: 1, trial_start: 1, trial_end: fim, items: { data: [{ current_period_end: fim, price: { lookup_key: 'particular_mensal', recurring: { interval: 'month' } } }] } });
    M.sessoes.cs_test_1.customer = 'cus_1';
    A = await abrir({ url: '?particular=ok&sid=cs_test_1' });
    await A.p.waitForSelector('#sh7.on', { timeout: 8000 }).catch(() => {});
    espera('carta aberta', await A.p.evaluate(() => document.querySelector('#sh7').classList.contains('on')), true);
    espera('carta chama pelo nome', await A.p.textContent('#bv-p'), /^Oi, Ana\./);
    espera('endereço limpo', await A.p.evaluate(() => location.search), '');
    espera('html.particular', await A.p.evaluate(() => document.documentElement.classList.contains('particular')), true);
    await A.p.waitForTimeout(400); await foto(A.p, 'carta-celular');
    await A.p.keyboard.press('Escape'); await A.p.waitForTimeout(300);
    espera('Esc fecha a carta', await A.p.evaluate(() => document.querySelector('#sh7').classList.contains('on')), false);
    await A.p.evaluate(() => go('conta')); await A.p.waitForTimeout(200);
    espera('Conta com experiência', await A.p.textContent('#pt-cs'), /^Experiência até 16 de dezembro/);
    await A.p.evaluate(() => go('part')); await A.p.waitForTimeout(400);
    espera('assinante não vê venda', await vis(A.p, '#pt-ok'), false);
    espera('assinante vê o plano', await A.p.textContent('#pt-sp'), 'Mensal');
    await foto(A.p, 'assinante-celular');
    await Promise.all([A.p.waitForURL(/billing\.stripe\.com/, { timeout: 8000 }), A.p.click('#pt-ger')]);
    espera('portal aberto', M.foi.pop(), /billing\.stripe\.com/);
    await A.fim();

    // 4) computador, claro e escuro
    M.subs.length = 0; M.clientes[0].indexado = true;
    for (const escuro of [false, true]) {
      A = await abrir({ w: 1440, hgt: 900, escuro });
      await A.p.evaluate(() => go('part')); await A.p.waitForTimeout(600);
      espera('computador ' + (escuro ? 'escuro' : 'claro') + ': venda visível', await vis(A.p, '#pt-ok'), true);
      espera('sem rolagem lateral', await A.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await foto(A.p, 'venda-computador-' + (escuro ? 'escuro' : 'claro'));
      await A.fim();
    }
    A = await abrir({ w: 320, hgt: 640, escuro: true });
    await A.p.evaluate(() => go('part')); await A.p.waitForTimeout(500);
    espera('320px: botões de plano cabem', await A.p.evaluate(() => [...document.querySelectorAll('#pt-pl button')].every(b => b.scrollWidth <= b.clientWidth + 1)), true);
    await foto(A.p, 'venda-320-escuro');
    await A.fim();
  } catch (e) { console.log('ERRO', e); falhas++; }
  espera('sem erros no console', errs, e => e.length === 0);
  await browser.close(); srv.close();
  console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
});
