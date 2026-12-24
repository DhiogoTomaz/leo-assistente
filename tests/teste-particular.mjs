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

    // 2) conta grátis: Conta mostra o plano, página de venda sem teste grátis (cada recurso tem uma experiência no app)
    A = await abrir();
    await A.p.evaluate(() => go('conta')); await A.p.waitForTimeout(300);
    espera('menu mostra o Particular', await A.p.evaluate(() => { const b = document.querySelector("#dw .pt-menu"); return !!b && !b.hidden; }), true);
    espera('Conta mostra "Seu plano"', await vis(A.p, '.grp.pt-c'), true);
    espera('texto da Conta', await A.p.textContent('#pt-cs'), 'Conheça o seu secretário particular');
    await foto(A.p, 'conta-celular');
    await A.p.click(".grp.pt-c [data-go='part']"); await A.p.waitForTimeout(500);
    espera('botão de contratar', await A.p.textContent('#pt-ok'), 'Contratar o Particular');
    espera('letra miúda com os dois planos', await A.p.textContent('#pt-mi'), 'R$ 9,90 por mês ou R$ 69,90 por ano (sai R$ 5,83 por mês). Você escolhe na hora de pagar e cancela quando quiser.');
    await foto(A.p, 'venda-celular');
    espera('sem escolher plano no app (a troca fica no Checkout)', await A.p.isVisible('#pt-pl'), false);
    await Promise.all([A.p.waitForURL(/checkout\.stripe\.com/, { timeout: 8000 }), A.p.click('#pt-ok')]);
    const cs = M.chamadas.filter(c => c.c === 'checkout/sessions').pop().q;
    espera('Checkout com preço mensal', cs['line_items[0][price]'], 'price_particular_mensal');
    espera('volta para a mesma versão (' + BASE + ')', cs.success_url, new RegExp(':\\d+' + BASE.replace(/\//g, '\\/') + '\\?particular=ok&sid=\\{CHECKOUT_SESSION_ID\\}$'));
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
    espera('320px: letra miúda cabe', await A.p.evaluate(() => { const e = document.querySelector('#pt-mi'); return e.scrollWidth <= e.clientWidth + 1; }), true);
    await foto(A.p, 'venda-320-escuro');
    await A.fim();

    // 5) vender sem atrapalhar: quem usa o grátis vê selos discretos, a janela do Particular e uma experiência por recurso
    M.subs.length = 0;
    const meta1 = { gone: [], skip: {}, done: {}, ov: {}, goals: [{ id: 'g1', t: 'Correr 5 km', em: '🏃', n: 3, min: 30, per: 'manha' }] };
    A = await abrir({ prefs: { cor: 'azul' }, ls: { 'leo-meta': meta1 } });
    await A.p.waitForFunction(() => document.documentElement.classList.contains('pt-livre'), null, { timeout: 8000 }).catch(() => {});
    espera('grátis: html.pt-livre', await A.p.evaluate(() => document.documentElement.classList.contains('pt-livre')), true);
    espera('grátis: selo no atalho Planejar', await A.p.evaluate(() => getComputedStyle(document.querySelector('#qk [data-plan]'), '::after').content !== 'none'), true);
    espera('grátis: convite no menu', await A.p.evaluate(() => !document.querySelector('#dw .pt-promo').hidden), true);
    await foto(A.p, 'livre-inicio-celular');
    await A.p.click('#qk [data-plan]'); await A.p.waitForTimeout(450);
    espera('Planejar abre a janela do Particular', await A.p.evaluate(() => document.querySelector('#sh8').classList.contains('on')), true);
    espera('título da janela', await A.p.textContent('#pw-t'), 'Deixe o Léo montar o seu dia');
    espera('planejador não abriu', await A.p.evaluate(() => document.querySelector('#sh5').classList.contains('on')), false);
    espera('experiência disponível', await vis(A.p, '#pw-pr'), true);
    await foto(A.p, 'janela-particular-celular');
    await A.p.click('#pw-pr'); await A.p.waitForTimeout(600);
    espera('experiência abre o planejador', await A.p.evaluate(() => document.querySelector('#sh5').classList.contains('on')), true);
    espera('experiência anotada', await A.p.evaluate(() => JSON.parse(localStorage.getItem('leo-prova'))['ana@exemplo.com'].plan > 0), true);
    await A.p.evaluate(() => plFechar()); await A.p.waitForTimeout(300);
    await A.p.click('#qk [data-plan]'); await A.p.waitForTimeout(450);
    espera('2ª vez: janela sem experiência', await vis(A.p, '#pw-pr'), false);
    await A.p.keyboard.press('Escape'); await A.p.waitForTimeout(300);
    espera('Esc fecha a janela', await A.p.evaluate(() => document.querySelector('#sh8').classList.contains('on')), false);
    espera('convite de fechar o dia continua (experiência livre)', await A.p.evaluate(() => ptConvite('fech')), true);
    await A.p.evaluate(() => ptMarcaProva('fech'));
    espera('sem experiência, sem convite automático', await A.p.evaluate(() => ptConvite('fech')), false);
    await A.p.evaluate(() => agAbrir('foco')); await A.p.waitForTimeout(400);
    espera('Modo foco passa pela janela', await A.p.textContent('#pw-t'), 'Uma coisa de cada vez');
    await A.p.click('#pw-no'); await A.p.waitForTimeout(300);
    // metas: a primeira continua, criar outra pede o Particular
    await A.p.evaluate(() => go('metas')); await A.p.waitForTimeout(400);
    espera('meta existente continua', await A.p.evaluate(() => document.querySelectorAll('#metas-b .gm').length), 1);
    await A.p.click('#metas-b .gm-add'); await A.p.waitForTimeout(400);
    espera('nova meta pede o Particular', await A.p.textContent('#pw-t'), 'Mais metas ao mesmo tempo');
    espera('metas sem experiência', await vis(A.p, '#pw-pr'), false);
    await A.p.click('#pw-no'); await A.p.waitForTimeout(300);
    // dourado travado; a cor dele segue para a Stripe
    await A.p.evaluate(() => go('cfg')); await A.p.waitForTimeout(300);
    await A.p.click('#s-cor .sw-ouro'); await A.p.waitForTimeout(400);
    espera('dourado pede o Particular', await A.p.textContent('#pw-t'), 'O dourado é do Particular');
    espera('cor continua azul', await A.p.evaluate(() => document.documentElement.dataset.acc), 'azul');
    await Promise.all([A.p.waitForURL(/checkout\.stripe\.com/, { timeout: 8000 }), A.p.click('#pw-ok')]);
    const cs5 = M.chamadas.filter(c => c.c === 'checkout/sessions').pop().q;
    espera('Checkout na cor azul do app', cs5['branding_settings[button_color]'], '#5B6CFF');
    espera('Checkout abre no mensal (a chave do anual fica no próprio Checkout)', cs5['line_items[0][price]'], 'price_particular_mensal');
    espera('Checkout sem teste grátis', 'subscription_data[trial_period_days]' in cs5, false);
    // voltar da Stripe pelo Voltar do navegador não deixa o botão travado em "Abrindo o pagamento…"
    await A.p.goBack(); await A.p.waitForTimeout(900);
    const solto = await A.p.evaluate(() => { ptOcup = 1; const b = $('#pw-ok'); b.disabled = true; b.textContent = 'Abrindo o pagamento…';
      dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); return { ocup: ptOcup, dis: b.disabled, t: b.textContent }; });
    espera('volta da Stripe destrava o botão', JSON.stringify(solto), JSON.stringify({ ocup: 0, dis: false, t: 'Contratar o Particular' }));
    await A.fim();

    // 5b) gatilhos: aviso dourado no momento certo, com limite de frequência; apresentação depois de 5 dias de uso
    {
      const dias = n => [...Array(n)].map((_, i) => '2026-12-0' + (i + 1));
      const tarefas = { gone: [], skip: {}, done: {}, ov: {}, tasks: [{ id: 't1', t: 'Relatório', d: '', ok: false, at: 1 }, { id: 't2', t: 'Mercado', d: '', ok: false, at: 1 }] };
      A = await abrir({ now: '2026-12-09T09:30:00', ls: { 'leo-meta': tarefas, 'leo-gatilho': { 'ana@exemplo.com': { u: dias(3), v: {}, ult: 0 } } } });
      await A.p.waitForFunction(() => document.documentElement.classList.contains('pt-livre'), null, { timeout: 8000 }).catch(() => {});
      await A.p.evaluate(() => gtChecar()); await A.p.waitForTimeout(600);
      espera('manhã com tarefas: aviso aparece', await vis(A.p, '#pt-dica'), true);
      espera('texto do aviso', await A.p.textContent('#pd-t'), 'Bom dia! Você tem 2 tarefas soltas.');
      await foto(A.p, 'aviso-manha-celular');
      await A.p.click('#pd-go'); await A.p.waitForTimeout(500);
      espera('aviso leva à janela do Planejar', await A.p.textContent('#pw-t'), 'Deixe o Léo montar o seu dia');
      espera('com a experiência grátis', await vis(A.p, '#pw-pr'), true);
      await A.p.click('#pw-no'); await A.p.waitForTimeout(400);
      await A.p.evaluate(() => gtChecar()); await A.p.waitForTimeout(400);
      espera('no máximo 1 aviso a cada 2 dias', await vis(A.p, '#pt-dica'), false);
      await A.p.evaluate(() => { const m = gtMeu(); m.ult = 0; gtGrava(m); gtChecar(); }); await A.p.waitForTimeout(400);
      espera('mesmo aviso só depois de 7 dias', await vis(A.p, '#pt-dica'), false);
      await A.fim();
      // X: aquele aviso não volta
      A = await abrir({ now: '2026-12-09T09:30:00', ls: { 'leo-meta': tarefas, 'leo-gatilho': { 'ana@exemplo.com': { u: dias(3), v: {}, ult: 0 } } } });
      await A.p.waitForFunction(() => document.documentElement.classList.contains('pt-livre'), null, { timeout: 8000 }).catch(() => {});
      await A.p.evaluate(() => gtChecar()); await A.p.waitForTimeout(500);
      await A.p.click('#pd-x'); await A.p.waitForTimeout(500);
      espera('X esconde', await vis(A.p, '#pt-dica'), false);
      espera('X: nunca mais este aviso', await A.p.evaluate(() => { const m = gtMeu(); m.ult = 0; m.v.plan.t = 0; gtGrava(m); return gtPode('plan'); }), false);
      await A.fim();
      // poucos dias de uso: nada
      A = await abrir({ now: '2026-12-09T09:30:00', ls: { 'leo-meta': tarefas, 'leo-gatilho': { 'ana@exemplo.com': { u: dias(1), v: {}, ult: 0 } } } });
      await A.p.waitForFunction(() => document.documentElement.classList.contains('pt-livre'), null, { timeout: 8000 }).catch(() => {});
      await A.p.evaluate(() => gtChecar()); await A.p.waitForTimeout(400);
      espera('primeiros dias: sem aviso', await vis(A.p, '#pt-dica'), false);
      await A.fim();
      // 5 dias de uso: apresentação do Particular (uma vez)
      A = await abrir({ w: 1440, hgt: 900, ls: { 'leo-gatilho': { 'ana@exemplo.com': { u: dias(5), v: {}, ult: 0 } } } });
      await A.p.waitForFunction(() => document.documentElement.classList.contains('pt-livre'), null, { timeout: 8000 }).catch(() => {});
      await A.p.evaluate(() => gtChecar()); await A.p.waitForTimeout(600);
      espera('5 dias: apresentação aberta', await A.p.textContent('#pw-t'), 'Você já tem um assistente. Que tal um secretário?');
      espera('apresentação sem experiência', await vis(A.p, '#pw-pr'), false);
      await foto(A.p, 'apresentacao-computador');
      await A.fim();
    }

    // 6) quem assina não vê cadeado nenhum e pode usar o dourado
    M.subs.push({ id: 'sub_2', customer: 'cus_1', status: 'active', created: 2, items: { data: [{ current_period_end: fim, price: { lookup_key: 'particular_anual', recurring: { interval: 'year' } } }] } });
    A = await abrir({ prefs: { cor: 'ouro' }, ls: { 'leo-meta': meta1 } });
    await A.p.waitForFunction(() => document.documentElement.classList.contains('particular'), null, { timeout: 8000 }).catch(() => {});
    espera('assinante: sem pt-livre', await A.p.evaluate(() => document.documentElement.classList.contains('pt-livre')), false);
    espera('assinante: dourado ligado', await A.p.evaluate(() => document.documentElement.dataset.acc), 'ouro');
    espera('assinante: ícone do iPhone dourado', await A.p.evaluate(() => document.querySelector('link[rel=apple-touch-icon]').getAttribute('href')), 'icons/apple-touch-icon-ouro.png');
    espera('assinante: nunca vê aviso', await A.p.evaluate(() => { const m = gtMeu(); m.u = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']; gtGrava(m); gtChecar(); return !document.querySelector('#pt-dica').hidden || document.querySelector('#sh8').classList.contains('on'); }), false);
    espera('assinante: selo no menu', await A.p.evaluate(() => !document.querySelector('#dw .pt-selo').hidden), true);
    await foto(A.p, 'assinante-dourado-celular');
    await A.p.click('#qk [data-plan]'); await A.p.waitForTimeout(500);
    espera('assinante: Planejar abre direto', await A.p.evaluate(() => document.querySelector('#sh5').classList.contains('on') && !document.querySelector('#sh8').classList.contains('on')), true);
    await A.fim();
    M.subs.length = 0;

    // 7) sem servidor (app das lojas, Claude): nada fica travado e o dourado não aparece
    A = await abrir({ api: false, prefs: { cor: 'ouro' } });
    espera('sem servidor: dourado vira laranja', await A.p.evaluate(() => document.documentElement.dataset.acc), 'laranja');
    await A.p.click('#qk [data-plan]'); await A.p.waitForTimeout(500);
    espera('sem servidor: Planejar abre direto', await A.p.evaluate(() => document.querySelector('#sh5').classList.contains('on')), true);
    await A.fim();

    // 8) tela de entrada: escolher a cor antes de entrar; a escolha vale depois do login
    {
      const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
      await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
      const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message));
      await p.goto(base); await p.waitForTimeout(700);
      espera('login: escolha de cor visível', await vis(p, '#lg-cor'), true);
      await p.click("#lg-cor [data-v='verde']"); await p.waitForTimeout(900);
      espera('login: cor aplicada na hora', await p.evaluate(() => document.documentElement.dataset.acc), 'verde');
      espera('login: cor guardada', await p.evaluate(() => JSON.parse(localStorage.getItem('leo-prefs')).cor), 'verde');
      // página nova (só no /teste/ por enquanto): o líquido segue a cor. Na oficial, a logo.
      if (DIR) espera('login: líquido na cor', await p.evaluate(() => getComputedStyle(document.querySelector('#login')).getPropertyValue('--l2').trim()), '#0c9a63');
      else espera('login: logo na cor', await p.evaluate(() => getComputedStyle(document.querySelector('#lgm-g stop')).stopColor), 'rgb(182, 238, 106)');
      await foto(p, 'login-verde-celular');
      // depois do login a conta tinha outra cor: vale a escolhida agora
      await p.evaluate(() => { ggApply(ggData({ ev: [], meta: {}, prefs: { cor: 'rosa' } })); });
      espera('login: escolha vence a cor da conta', await p.evaluate(() => P.cor), 'verde');
      // instalar no celular leva a cor
      await p.goto(base + 'instalar.html'); await p.waitForTimeout(500);
      espera('instalar: mesma cor do app', await p.evaluate(() => document.documentElement.dataset.acc), 'verde');
      await ctx.close();
      const c2 = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 }, colorScheme: 'dark', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36' });
      const q = await c2.newPage(); q.on('pageerror', e => errs.push('pageerror: ' + e.message));
      await q.addInitScript(() => { if (!sessionStorage.getItem('__i')) { sessionStorage.setItem('__i', '1'); localStorage.setItem('leo-prefs', JSON.stringify({ cor: 'rosa' })); } });
      await q.goto(base + 'instalar.html'); await q.waitForTimeout(600);
      espera('instalar no computador: cor do app', await q.evaluate(() => document.documentElement.dataset.acc), 'rosa');
      espera('instalar: QR code leva a cor', await q.evaluate(() => document.getElementById('qr-img').getAttribute('src')), /qr-instalar-rosa\.svg/);
      await foto(q, 'instalar-rosa-computador');
      await c2.close();
      const c3 = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1' });
      const r = await c3.newPage(); r.on('pageerror', e => errs.push('pageerror: ' + e.message));
      await r.goto(base + 'instalar.html?cor=azul'); await r.waitForTimeout(600);
      espera('celular pelo QR: cor azul', await r.evaluate(() => document.documentElement.dataset.acc), 'azul');
      espera('celular pelo QR: cor guardada para o app', await r.evaluate(() => JSON.parse(localStorage.getItem('leo-prefs')).cor), 'azul');
      espera('celular pelo QR: ícone do iPhone azul', await r.evaluate(() => document.querySelector('link[rel=apple-touch-icon]').getAttribute('href')), 'icons/apple-touch-icon-azul.png');
      await foto(r, 'instalar-azul-iphone');
      await r.goto(base + 'instalar.html?cor=%3Cx%3E'); await r.waitForTimeout(300);
      espera('cor estranha no endereço é ignorada', await r.evaluate(() => document.documentElement.dataset.acc), 'azul');
      await c3.close();
    }
  } catch (e) { console.log('ERRO', e); falhas++; }
  espera('sem erros no console', errs, e => e.length === 0);
  await browser.close(); srv.close();
  console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
});
