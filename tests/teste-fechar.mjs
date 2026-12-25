// "Fechar o dia" na versão de teste (/teste/): fluxo dos 4 passos, adiar/soltar/desfazer, salvar e recarregar,
// convite, atalho, configurações, Planejar já em amanhã com a energia escolhida e dados ruins vindos da nuvem.
// Uso: node tests/teste-fechar.mjs   (Playwright + Chromium). Sai com código 1 se algo falhar.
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
const E = (id, t, d, h, f, x = {}) => ({ id, t, d, h, f, ...x });
const EV = [E('e1', 'Reunião de equipe', '2026-12-09', '09:00', '10:00'), E('e2', 'Almoço com a Bia', '2026-12-09', '12:30', '13:30'), E('e3', 'Cinema', '2026-12-09', '22:00', '23:30'),
  E('g1', '🏃 Correr', '2026-12-09', '18:00', '18:45', { g: 'm1' }), E('e4', 'Café com o Pedro', '2026-12-10', '08:30', '09:00'), E('e5', 'Entrega do relatório', '2026-12-10', '11:00', '12:00')];
const META = { gone: [], skip: {}, done: {}, ov: {}, goals: [{ id: 'm1', t: 'Correr 5 km', em: '🏃', n: 3, min: 45, per: 'noite', ate: '', steps: [], si: 0, at: 1 }],
  tasks: [{ id: 't1', t: 'Renovar CNH', d: '2026-12-08', ok: false, at: 1 }, { id: 't2', t: 'Mandar e-mail para o contador', d: '2026-12-09', ok: false, at: 2 },
    { id: 't3', t: 'Ler capítulo 4', d: '2026-12-09', ok: false, at: 3 }, { id: 't4', t: 'Lavar o carro', d: '2026-12-09', ok: true, at: 4, okAt: new Date('2026-12-09T15:00:00').getTime() },
    { id: 't5', t: 'Comprar presente', d: '2026-12-12', ok: false, at: 5 }] };

/* Abre /teste/ já logado (conta Google falsa, Drive em memória). */
async function abrir({ w = 390, hgt = 844, now = '2026-12-09T21:30:00', ls = {}, prefs = {}, nuvem = null, motion } = {}) {
  const ctx = await browser.newContext({ locale: 'pt-BR', serviceWorkers: 'block', viewport: { width: w, height: hgt }, reducedMotion: motion || 'no-preference' });
  // Particular: estes testes usam os recursos como assinante (o servidor de verdade fica fora dos testes)
  await ctx.route(/leo-particular\.[a-z0-9-]+\.workers\.dev/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify({ particular: true, status: 'active', plano: 'anual', fim: 0, cancela: false }) }));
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
  await p.goto(base); await p.waitForTimeout(900);
  return { p, N, fim: () => ctx.close() };
}
const dados = () => ({ 'leo-eventos': EV, 'leo-meta': META });
const tarefa = (p, id) => p.evaluate(id => (meta.tasks.find(x => x.id === id) || {}).d, id);
const linha = (p, id) => p.locator(`#fc-b [data-id="${id}"]`);

(async () => {
  await new Promise(r => srv.listen(0, r)); base = `http://localhost:${srv.address().port}${BASE}`;
  browser = await chromium.launch();

  console.log('• Validação do registro (dados.js)');
  {
    const D = require('../' + DIR + 'js/dados.js');
    const F = D.leoLimpaFech({ '2026-12-09': { h: 1, e: 2, f: 3, a: 1, ad: 1, so: 0, at: 5 }, '2026-12-08': { h: 9, e: '2', f: -1, a: 1.5, ad: 1e9, x: 'oi' }, 'xx': { h: 1 }, '2026-13-01': { h: 1 }, '2026-12-07': 'texto', '2026-12-06': [1], '__proto__': { h: 1 } });
    espera('registro válido volta igual', JSON.stringify(F['2026-12-09']), '{"h":1,"e":2,"f":3,"a":1,"ad":1,"so":0,"at":5}');
    espera('valores fora do limite somem', JSON.stringify(F['2026-12-08']), '{}');
    espera('chaves que não são datas somem', Object.keys(F).sort().join(','), '2026-12-08,2026-12-09');
    const muitos = {}; for (let i = 0; i < 1500; i++) { const d = new Date(Date.UTC(2022, 0, 1) + i * 864e5).toISOString().slice(0, 10); muitos[d] = { h: 0 }; }
    const M = D.leoLimpaFech(muitos); espera('guarda só os 400 dias mais recentes', Object.keys(M).length, 400);
    espera('os mais recentes ficam', Object.keys(M).sort().pop(), Object.keys(muitos).sort().pop());
    espera('não-objeto vira {}', JSON.stringify([D.leoLimpaFech(null), D.leoLimpaFech([1, 2]), D.leoLimpaFech('x')]), '[{},{},{}]');
    espera('leoLimpaDados limpa o campo fech', JSON.stringify(D.leoLimpaDados({ fech: { '2026-12-09': { h: 4, e: 1 } } }).fech), '{"2026-12-09":{"e":1}}');
    espera('preferências: fh e fech', JSON.stringify(D.leoLimpaPrefs({ fh: 99, fech: 'sim' })), '{"fech":true}');
    espera('preferências: fh válido fica', D.leoLimpaPrefs({ fh: 22 }).fh, 22);
  }

  console.log('• Convite, atalho e os 4 passos');
  {
    const { p, N, fim } = await abrir({ ls: dados() });
    espera('atalho aparece à noite', await p.locator('#qk .qf:not([hidden])').count(), 1);
    espera('atalho no menu', await p.locator('#dw [data-fech]').count(), 1);
    await p.evaluate(() => fcConvite()); await p.waitForTimeout(300);
    espera('convite aparece', await p.locator('#al.on #alt').textContent(), 'Vamos fechar o dia?');
    await p.click('#alv'); await p.waitForTimeout(500);
    espera('janela abre', await p.locator('#sh6.on').count(), 1);
    espera('foco dentro da janela', await p.evaluate(() => !!document.activeElement.closest('#sh6')), true);
    espera('convite some ao abrir', await p.locator('#al.on').count(), 0);
    espera('passo 1 de 4', await p.locator('#fc-pn').textContent(), 'Passo 1 de 4');
    const txt1 = await p.locator('#fc-b').textContent();
    espera('feitos: compromissos que já passaram', txt1, /Reunião de equipe[\s\S]*Almoço com a Bia/);
    espera('feitos: não conta o que ainda não aconteceu', /Cinema/.test(txt1), false);
    espera('feitos: tarefa concluída hoje', txt1, /Lavar o carro/);
    espera('feitos: sessão da meta', txt1, /Correr/);
    espera('confete leve aparece', await p.locator('#sh6 .fc-cf i').count(), n => n > 0);
    await p.click('#fc-ok'); await p.waitForTimeout(300);
    espera('passo 2', await p.locator('#fc-t').textContent(), 'O que ficou aberto');
    espera('abertos: atrasada e de hoje, sem as futuras', await p.locator('#fc-b .fc-ab').count(), 3);
    await linha(p, 't1').getByRole('button', { name: 'Amanhã' }).click(); await p.waitForTimeout(200);
    espera('Amanhã muda o prazo', await tarefa(p, 't1'), '2026-12-10');
    espera('foco vai para Desfazer', await p.evaluate(() => document.activeElement.textContent), 'Desfazer');
    await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    espera('Desfazer volta o prazo', await tarefa(p, 't1'), '2026-12-08');
    await linha(p, 't1').getByRole('button', { name: 'Amanhã' }).click(); await p.waitForTimeout(150);
    await linha(p, 't2').getByRole('button', { name: /^Soltar/ }).click(); await p.waitForTimeout(150);
    espera('Soltar tira o prazo (sem apagar)', JSON.stringify(await p.evaluate(() => meta.tasks.find(x => x.id === 't2'))), x => JSON.parse(x).d === '' && JSON.parse(x).ok === false);
    await linha(p, 't3').locator('input[type=date]').fill('2026-12-20'); await p.waitForTimeout(200);
    espera('Outro dia usa a data escolhida', await tarefa(p, 't3'), '2026-12-20');
    espera('nada ficou sem destino', await p.locator('#fc-b > .pl-f').textContent(), /0 tarefas ainda sem destino/);
    espera('mudanças salvas no aparelho', await p.evaluate(() => JSON.parse(localStorage.getItem('leo-meta')).tasks.find(x => x.id === 't2').d), '');
    await p.click('#fc-ok'); await p.waitForTimeout(300);
    espera('passo 3', await p.locator('#fc-t').textContent(), 'Como foi o seu dia?');
    espera('emojis de humor antigos', await p.locator('.fc-hu .pl-em').allTextContents(), x => x.join('') === '😀🙂😐🙁');
    await p.locator('.fc-hu button').nth(1).click(); await p.locator('.pl-en button').nth(2).click();
    espera('escolha marcada', await p.locator('.fc-hu button[aria-pressed=true] b').textContent(), 'Bom');
    await p.click('#fc-ok'); await p.waitForTimeout(300);
    const R = await p.evaluate(() => meta.fech['2026-12-09']);
    espera('registro salvo', JSON.stringify({ ...R, at: 0 }), '{"h":1,"e":2,"f":4,"a":0,"ad":2,"so":1,"at":0}');
    espera('passo 4: prévia de amanhã', await p.locator('#fc-t').textContent(), /^Amanhã, quinta-feira/);
    const txt4 = await p.locator('#fc-b').textContent();
    espera('primeiro compromisso de amanhã', txt4, /Café com o Pedro/);
    espera('hora sugerida para deitar (depois do cinema)', txt4, /00:00para deitar[\s\S]*Hora de deitar/);
    espera('sem "Agora não" no último passo', await p.locator('#fc-no').isHidden(), true);
    await p.getByRole('button', { name: 'Planejar amanhã agora' }).click(); await p.waitForTimeout(500);
    espera('Planejar abre', await p.locator('#sh5.on').count(), 1);
    espera('Planejar já em amanhã', await p.evaluate(() => plK), '2026-12-10');
    espera('energia escolhida já vem marcada', await p.locator('.pl-en button[aria-pressed=true] b').textContent(), 'Alta');
    await p.click('#pl-no'); await p.waitForTimeout(300);
    espera('atalho vira "Dia fechado"', await p.locator('#qf').textContent(), 'Dia fechado');
    await p.waitForTimeout(3200);
    espera('registro foi para a nuvem', JSON.stringify(N.arq && N.arq.meta && N.arq.meta.fech && N.arq.meta.fech['2026-12-09'] && N.arq.meta.fech['2026-12-09'].h), '1');
    // recarregar: tudo continua
    await p.reload(); await p.waitForTimeout(1200);
    espera('depois de recarregar o registro continua', await p.evaluate(() => JSON.stringify([meta.fech['2026-12-09'].h, meta.fech['2026-12-09'].e])), '[1,2]');
    espera('prazos continuam', await p.evaluate(() => meta.tasks.map(x => x.d).join(',')), '2026-12-10,,2026-12-20,2026-12-09,2026-12-12');
    await p.evaluate(() => { closeAll(); go('dash'); }); await p.waitForTimeout(500);
    espera('cartão Dias fechados', await p.locator('.db-fc .fc-sq b').textContent(), '1');
    espera('humor da semana em pontinhos', await p.locator('.db-fc .fc-wk').getAttribute('aria-label'), /Qua Bom/);
    // reabrir mostra a escolha anterior
    await p.evaluate(() => { closeAll(); fcAbrir(); fcIr(3); }); await p.waitForTimeout(300);
    espera('reabrir lembra o humor', await p.locator('.fc-hu button[aria-pressed=true] b').textContent(), 'Bom');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    espera('Esc fecha a janela', await p.locator('#sh6.on').count(), 0);
    await fim();
  }

  console.log('• Configurações, calmo e teclado');
  {
    const { p, fim } = await abrir({ ls: dados(), prefs: { calmo: true } });
    await p.focus('#qk .qf'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    espera('abre pelo teclado', await p.locator('#sh6.on').count(), 1);
    espera('sem confete com "menos animações"', await p.locator('#sh6 .fc-cf').count(), 0);
    let fora = 0; for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); if (!(await p.evaluate(() => !!document.activeElement.closest('#sh6')))) fora++; }
    espera('Tab fica na janela', fora, 0);
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    espera('foco volta ao atalho', await p.evaluate(() => document.activeElement.classList.contains('qf')), true);
    await p.evaluate(() => go('cfg')); await p.waitForTimeout(300);
    espera('horário padrão 21h', await p.locator('#s-fh').inputValue(), '21');
    await p.locator('#s-fech').click(); await p.waitForTimeout(200);
    espera('desligado: atalho some', await p.locator('#qk .qf').isHidden(), true);
    await p.evaluate(() => { closeAll(); localStorage.removeItem('leo-fech-av'); fcConvite(); }); await p.waitForTimeout(200);
    espera('desligado: sem convite', await p.locator('#al.on').count(), 0);
    await p.evaluate(() => { P.fech = true; P.fh = 23; savePrefs(true); localStorage.removeItem('leo-fech-av'); fcConvite(); }); await p.waitForTimeout(200);
    espera('antes do horário escolhido: sem convite', await p.locator('#al.on').count(), 0);
    await fim();
  }
  {
    const { p, fim } = await abrir({ ls: dados(), motion: 'reduce' });
    await p.evaluate(() => fcAbrir()); await p.waitForTimeout(300);
    espera('sem confete com movimento reduzido', await p.locator('#sh6 .fc-cf').count(), 0);
    await fim();
  }
  {
    const { p, fim } = await abrir({ ls: dados(), now: '2026-12-09T14:00:00' });
    espera('de tarde o atalho não aparece', await p.locator('#qk .qf').isHidden(), true);
    await p.evaluate(() => fcConvite()); await p.waitForTimeout(200);
    espera('de tarde sem convite', await p.locator('#al.on').count(), 0);
    await fim();
  }
  {
    const { p, fim } = await abrir({ ls: dados(), now: '2026-12-10T01:30:00' });
    await p.evaluate(() => fcAbrir()); await p.waitForTimeout(300);
    espera('de madrugada fecha o dia anterior', await p.evaluate(() => fcK), '2026-12-09');
    espera('de madrugada todos os compromissos do dia contam', await p.locator('#fc-b').textContent(), /Cinema/);
    await fim();
  }

  console.log('• Dados ruins vindos da nuvem');
  {
    const ruim = { '2026-12-09': { h: 'x', e: 7, f: 1e12, at: 'ontem' }, '2026-12-08': null, '2026-12-07': { h: 0, e: 0, f: 2 }, 'nada': { h: 1 }, '__proto__': { h: 2 }, '2026-12-06': [1, 2], '2026-12-05': { h: -1, e: 1.5 } };
    for (let i = 0; i < 3000; i++) ruim['2019-' + String(1 + (i % 12)).padStart(2, '0') + '-' + String(1 + (i % 28)).padStart(2, '0') + 'x' + i] = { h: 1 };
    const nuvem = { app: 'leo', v: 1, t: 1, ev: EV, meta: { ...META, fech: ruim }, prefs: { nome: 'Ana', gimp: 1, novo: '99', fh: 'meia-noite', fech: 'talvez' } };
    const { p, fim } = await abrir({ nuvem }); await p.waitForTimeout(2500);
    const F = await p.evaluate(() => JSON.stringify(meta.fech));
    espera('só registros válidos ficaram', F, x => { const o = JSON.parse(x); return Object.keys(o).sort().join(',') === '2026-12-05,2026-12-07,2026-12-09' && JSON.stringify(o['2026-12-09']) === '{}' && JSON.stringify(o['2026-12-05']) === '{}' && o['2026-12-07'].f === 2; });
    espera('preferências ruins viram o padrão', await p.evaluate(() => JSON.stringify([P.fh, P.fech])), '[21,true]');
    espera('atalho funciona', await p.locator('#qk .qf:not([hidden])').count(), 1);
    await p.evaluate(() => { closeAll(); go('dash'); }); await p.waitForTimeout(500);
    espera('dashboard desenha o cartão', await p.locator('.db-fc').count(), 1);
    // registro com valores estranhos direto na memória (caminho da conta Claude, que não passa pelo dados.js)
    await p.evaluate(() => { meta.fech = { '2026-12-09': { h: 99, e: 'a' }, '2026-12-08': 'x', toString: 1 }; closeAll(); go('dash'); fcAbrir(); fcIr(3); fcIr(4); });
    await p.waitForTimeout(300);
    espera('janela continua funcionando', await p.locator('#sh6.on #fc-t').textContent(), /^Amanhã/);
    await fim();
  }

  console.log('• Tela de computador');
  {
    const { p, fim } = await abrir({ ls: dados(), w: 1440, hgt: 900 });
    await p.evaluate(() => fcAbrir()); await p.waitForTimeout(400);
    const bx = await p.locator('#sh6 .pan').boundingBox();
    espera('janela centralizada no computador', bx && Math.abs(bx.x + bx.width / 2 - 720) < 4, true);
    await p.click('#fc-ok'); await p.waitForTimeout(300);
    const L = await p.locator('#fc-b .fc-ab').first().boundingBox(), B = await p.locator('#fc-b .fc-ab .fc-bt').first().boundingBox();
    espera('botões na mesma linha do texto', L && B && B.y < L.y + L.height / 2, true);
    await fim();
  }

  espera('sem erros no console', errs.join(' | '), '');
  await browser.close(); srv.close();
  console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo.'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
