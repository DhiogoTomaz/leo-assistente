// Segurança da versão de teste (/teste/): payloads maliciosos não podem executar nada nem travar o Léo.
// Uso: node tests/teste-seguranca.mjs   (Playwright + Chromium). Sai com código 1 se algo falhar.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
/* BASE=/ roda contra a versão oficial (raiz); sem BASE, contra /teste/. O service worker da raiz fica bloqueado para as rotas falsas valerem. */
const BASE = process.env.BASE === '/' ? '/' : '/teste/', DIR = BASE === '/' ? '' : 'teste/';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const arquivo = p => { if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); return f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile() ? f : null; };
const srv = http.createServer((q, r) => {
  const f = arquivo(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let falhas = 0; const espera = (nome, real, esperado) => { const ok = typeof esperado === 'function' ? esperado(real) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + ': ' + (typeof real === 'object' ? JSON.stringify(real) : real)); if (!ok) falhas++; };

const X = '<img src=x onerror="window.__xss=1">', S = '"><svg onload="window.__xss=1">', J = 'javascript:window.__xss=1';
/* leo.json adulterado na nuvem: HTML nos textos, chaves __proto__ e ids com nomes do Object.prototype. */
const NUVEM = `{"app":"leo","v":1,"t":1,
 "ev":[{"id":"a","t":${JSON.stringify(X)},"d":"2026-12-09","h":"10:00","f":"11:00","n":${JSON.stringify(S)},"extra":${JSON.stringify(X)}},
       {"id":"constructor","t":"C","d":"2026-12-09","h":"12:00"},{"id":"__proto__","t":"P","d":"2026-12-09"},{"id":"toString","t":"T","d":"2026-12-09","h":"13:00","w":[0,1,2,3,4,5,6]}],
 "meta":{"__proto__":{"poluido":1,"plano":"x"},"gone":[],"skip":{"__proto__":["2026-12-09"],"constructor":["2026-12-09"]},"done":{},
  "ov":{"__proto__":{"t":${JSON.stringify(X)}}},
  "rot":[{"id":"constructor","t":${JSON.stringify(X)},"h":"08:00","w":[0,1,2,3,4,5,6]},{"id":"hasOwnProperty","t":"H","h":"09:00","w":[0,1,2,3,4,5,6]},{"id":"r1","t":${JSON.stringify(S)},"h":"07:00","w":[0,1,2,3,4,5,6]}],
  "tasks":[{"id":"t1","t":${JSON.stringify(X)},"d":"2026-12-09"},{"id":"valueOf","t":"V"}],
  "goals":[{"id":"g1","t":${JSON.stringify(X)},"em":${JSON.stringify(S)},"steps":[${JSON.stringify(X)}],"por":${JSON.stringify(X)}}],
  "sono":{"__proto__":{"a":"23:00","b":"07:00"},"2026-12-08":{"a":"23:00","b":"07:00","q":2}},"plano":{"e":${JSON.stringify(X)}}},
 "prefs":{"__proto__":{"poluido":1},"nome":${JSON.stringify(X)},"foto":${JSON.stringify(J)},"cor":"</style><script>window.__xss=1</script>","tema":"escuro"}}`;

let browser, base;
async function abrir({ nuvem = null, ls = {}, w = 1440, hgt = 900 } = {}) {
  const ctx = await browser.newContext({ locale: 'pt-BR', serviceWorkers: 'block', viewport: { width: w, height: hgt } }), errs = [], fora = [];
  // Particular: estes testes usam os recursos como assinante (o servidor de verdade fica fora dos testes)
  await ctx.route(/leo-particular\.[a-z0-9-]+\.workers\.dev/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify({ particular: true, status: 'active', plano: 'anual', fim: 0, cancela: false }) }));
  await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  await ctx.route(/www\.googleapis\.com/, r => {
    const u = r.request().url(), m = r.request().method(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
    let b = '{}';
    if (/files\/f1\?alt=media/.test(u)) b = nuvem; else if (/upload\//.test(u)) b = '{"id":"f1"}'; else if (/drive\/v3\/files/.test(u)) b = JSON.stringify({ files: nuvem ? [{ id: 'f1' }] : [] });
    r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: b });
  });
  /* qualquer outro endereço de fora (ex.: foto apontando para um site estranho) fica registrado */
  await ctx.route(u => !u.href.startsWith(base) && !/googleapis|accounts\.google|leo-particular\.[a-z0-9-]+\.workers\.dev/.test(u.href), r => { fora.push(r.request().url()); r.abort(); });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date('2026-12-09T10:00:00'));
  await p.addInitScript(() => { window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: () => setTimeout(() => c.callback({ access_token: 't', expires_in: 3600 }), 20) }), hasGrantedAllScopes: () => true, revoke: () => {} } } }; });
  await p.addInitScript(([D, exp]) => {
    if (sessionStorage.getItem('__ini')) return; sessionStorage.setItem('__ini', '1');
    localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', prov: 'google', name: 'Ana' }));
    localStorage.setItem('leo-prefs', JSON.stringify({ gimp: 1, nome: 'Ana', novo: '3.7' })); localStorage.setItem('leo-dica-arr', '1');
    sessionStorage.setItem('leo-g-tok', JSON.stringify({ tok: 't', exp }));
    for (const k in D) localStorage.setItem(k, typeof D[k] === 'string' ? D[k] : JSON.stringify(D[k]));
  }, [ls, Date.now() + 864e5 * 400]);
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|net::/.test(m.text())) errs.push('console: ' + m.text()); });
  p.on('dialog', d => { errs.push('DIALOG: ' + d.message()); d.dismiss(); });
  await p.goto(base); await p.waitForTimeout(700);
  return { p, errs, fora, fim: () => ctx.close() };
}
async function passear(p) {
  for (const v of ['semana', 'mes', 'ano', 'dia']) { await p.evaluate(v => setView(v), v); await p.waitForTimeout(120); }
  for (const g of ['tar', 'metas', 'sono', 'otim', 'dash', 'cfg']) { await p.evaluate(g => { closeAll(); go(g); }, g); await p.waitForTimeout(150); }
  await p.evaluate(() => { closeAll(); plAbrir(); plIr(2); }); await p.waitForTimeout(150);
  await p.evaluate(() => { closeAll(); go('home'); }); await p.waitForTimeout(150);
}

(async () => {
  console.log('• Validação (sem navegador)');
  {
    const D = require('../' + DIR + 'js/dados.js');
    const m = D.leoLimpaDados(JSON.parse('{"__proto__":{"poluido":1,"rot":"x"},"skip":{"__proto__":["2026-12-09"]},"ov":{"__proto__":{"t":"a"}}}'));
    espera('meta: protótipo continua o de um objeto comum', Object.getPrototypeOf(m) === Object.prototype && !('poluido' in m), true);
    espera('meta.skip/ov: __proto__ não troca o protótipo', Object.getPrototypeOf(m.skip) === Object.prototype && Object.getPrototypeOf(m.ov) === Object.prototype, true);
    const p = D.leoLimpaPrefs(JSON.parse('{"__proto__":{"poluido":1},"tema":"claro"}'));
    espera('prefs: __proto__ ignorado e o resto mantido', Object.getPrototypeOf(p) === Object.prototype && !('poluido' in p) && p.tema === 'claro', true);
    const ids = ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf'];
    espera('eventos com id do Object.prototype descartados', D.leoLimpaEventos(ids.map(id => ({ id, t: 'x', d: '2026-12-09' }))).length, 0);
    const mm = D.leoLimpaDados({ rot: ids.map(id => ({ id, t: 'x', h: '08:00', w: [1] })), tasks: ids.map(id => ({ id, t: 'x' })), goals: ids.map(id => ({ id, t: 'x' })) });
    espera('rotina/tarefas/metas com id do Object.prototype descartadas', mm.rot.length + mm.tasks.length + mm.goals.length, 0);
    espera('dado válido volta igual', JSON.stringify(D.leoLimpaDados({ gone: ['a'], skip: { r1: ['2026-12-09'] }, done: {}, ov: {}, x: 1 })), '{"gone":["a"],"skip":{"r1":["2026-12-09"]},"done":{},"ov":{},"x":1}');
    espera('nada poluiu o Object.prototype', ({}).poluido, undefined);
    const L = require('../' + DIR + 'js/leo-local.js');
    let pior = 0; for (const t of [', ', 'e e ', 'toda segunda, terca e ', 'eu entao ai ', '10h ', 'amanha ']) { const s = t.repeat(Math.ceil(500 / t.length)).slice(0, 500) + '!x'; const a = performance.now(); try { L.leoParse(s, new Date(2026, 11, 9), '2026-12-09'); L.leoPlan(s, new Date(2026, 11, 9)); } catch {} pior = Math.max(pior, performance.now() - a); }
    espera('“Léo, organiza” com 500 caracteres maliciosos termina rápido (ms)', Math.round(pior), v => v < 300);
  }

  browser = await chromium.launch();
  await new Promise(r => srv.listen(0, r)); base = 'http://localhost:' + srv.address().port + BASE;

  console.log('• leo.json adulterado na nuvem');
  {
    const { p, errs, fora, fim } = await abrir({ nuvem: NUVEM });
    await p.waitForTimeout(1500);
    const ok = await p.evaluate(() => ev.some(e => e.id === 'a'));
    espera('a agenda da nuvem foi aplicada', ok, true);
    await passear(p);
    espera('nada injetado executou', await p.evaluate(() => !!window.__xss), false);
    espera('Object.prototype limpo', await p.evaluate(() => ({}).poluido), undefined);
    espera('nenhum <img>/<svg> injetado na página', await p.evaluate(() => document.querySelectorAll('img[onerror],svg[onload],script:not([src]):not([type="application/ld+json"])').length), 0);
    espera('foto javascript: recusada', await p.evaluate(() => P.foto || ''), v => !/^javascript:/i.test(v));
    espera('cor inválida recusada', await p.evaluate(() => P.cor), v => ['laranja', 'azul', 'verde', 'rosa'].includes(v));
    espera('sem pedidos para fora', fora.length, 0);
    espera('sem erros no console', errs.length, 0); errs.forEach(e => console.log('     ' + e));
    await fim();
  }

  console.log('• Mesmos dados direto no aparelho (localStorage)');
  {
    const n = JSON.parse(NUVEM);
    const { p, errs, fim } = await abrir({ ls: { 'leo-eventos': JSON.stringify(n.ev), 'leo-meta': NUVEM.slice(NUVEM.indexOf('"meta":') + 7, NUVEM.indexOf(',\n "prefs"')) } });
    await passear(p);
    espera('nada injetado executou', await p.evaluate(() => !!window.__xss), false);
    espera('Object.prototype limpo', await p.evaluate(() => ({}).poluido), undefined);
    espera('sem erros no console', errs.length, 0); errs.forEach(e => console.log('     ' + e));
    await fim();
  }

  console.log('• .ics malicioso');
  {
    const { p, errs, fim } = await abrir();
    const ics = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'UID:__proto__', 'DTSTART:20261210T100000', 'DTEND:20261210T110000', 'SUMMARY:' + X, 'END:VEVENT',
      'BEGIN:VEVENT', 'UID:constructor', 'DTSTART:20261211T100000', 'RRULE:FREQ=WEEKLY;BYDAY=' + 'MO,'.repeat(3000) + 'TU', 'SUMMARY:' + S, 'END:VEVENT',
      'BEGIN:VEVENT', 'UID:x1', 'DTSTART:20261212', 'SUMMARY:' + 'a\\,'.repeat(20000), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = Date.now();
    await p.evaluate(() => { closeAll(); openG(); });
    await p.setInputFiles('#icsf', { name: 'x.ics', mimeType: 'text/calendar', buffer: Buffer.from(ics) });
    await p.waitForTimeout(800);
    espera('importação termina rápido (ms)', Date.now() - a, v => v < 5000);
    await passear(p);
    espera('nada injetado executou', await p.evaluate(() => !!window.__xss), false);
    espera('título importado aparece como texto', await p.evaluate(X => ev.some(e => e.t === '📅 ' + X), X), true);
    espera('títulos limitados a 120 caracteres', await p.evaluate(() => Math.max(...ev.map(e => [...e.t.replace('📅 ', '')].length))), v => v <= 120);
    espera('sem erros no console', errs.length, 0); errs.forEach(e => console.log('     ' + e));
    await fim();
  }

  console.log('• Sair apaga o que é da conta');
  {
    const { p, fim } = await abrir({ ls: { 'leo-ms-pk': { ver: 'v', st: 's', t: 1 }, 'leo-ms-cb': { q: '?code=c&state=s', t: 1 }, 'leo-ms-r': 'rt' } });
    await p.evaluate(() => ggDisc(true)); await p.waitForTimeout(800);
    espera('sem token, verificador PKCE nem código da Microsoft no aparelho', await p.evaluate(() => ['leo-ms-r', 'leo-ms-pk', 'leo-ms-cb', 'leo-eventos', 'leo-meta', 'leo-g-base'].filter(k => localStorage.getItem(k) != null).join(',') + '|' + (sessionStorage.getItem('leo-g-tok') || '')), '|');
    await fim();
  }

  console.log('• Moldura (clickjacking) no endereço público');
  {
    const ctx = await browser.newContext({ locale: 'pt-BR', serviceWorkers: 'block' }), PUB = 'https://dhiogotomaz.github.io/leo-assistente' + BASE;
    await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
    await ctx.route(/^https:\/\/dhiogotomaz\.github\.io\/leo-assistente\//, r => {
      const f = arquivo(decodeURIComponent(new URL(r.request().url()).pathname.replace('/leo-assistente', '')));
      return f ? r.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }) : r.fulfill({ status: 404 });
    });
    await ctx.route(/^https:\/\/atacante\.example\//, r => r.fulfill({ status: 200, contentType: 'text/html', body: `<iframe src="${PUB}" width="800" height="600"></iframe>` }));
    const p = await ctx.newPage();
    await p.goto('https://atacante.example/'); await p.waitForTimeout(800);
    const fr = p.frames().find(f => f.url().startsWith(PUB));
    espera('dentro de moldura de outro site o Léo não aparece', fr && await fr.evaluate(() => getComputedStyle(document.documentElement).display), 'none');
    await p.goto(PUB); await p.waitForTimeout(500);
    espera('aberto normalmente o Léo aparece', await p.evaluate(() => getComputedStyle(document.documentElement).display), v => v !== 'none');
    await ctx.close();
  }

  await browser.close(); srv.close();
  if (falhas) { console.log(falhas + ' verificação(ões) falharam'); process.exit(1); } else console.log('Tudo certo.');
})().catch(e => { console.error('FALHOU:', e); process.exit(1); });
