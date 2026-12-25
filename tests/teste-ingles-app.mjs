/* App em inglês (/teste/en/): percorre as telas logado, procura português e hora em 24 h, testa frases e a escolha do idioma.
   Uso: node tests/teste-ingles-app.mjs (FOTOS=pasta guarda capturas) */
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { gravar } from '../scripts/ingles.mjs';
gravar();
const raiz = path.resolve(import.meta.dirname, '..'), faltou = [], errs = [], FOTOS = process.env.FOTOS;
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(raiz, p);
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { if (!/favicon\.ico$/.test(p)) faltou.push(p); r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(ok => srv.listen(0, ok)); const base = 'http://127.0.0.1:' + srv.address().port;
let falhas = 0; const espera = (n, a, b) => { const ok = a === b; if (!ok) falhas++; console.log(ok ? 'ok   ' : 'FALHA', n, ok ? '' : `(veio ${JSON.stringify(a)}, esperava ${JSON.stringify(b)})`); };
const E = (id, t, d, h, f, x = {}) => ({ id, t, d, h, f, ...x });
const EV = [E('e1', 'Team meeting', '2026-12-09', '09:00', '10:00'), E('e2', 'Lunch with Bia', '2026-12-09', '12:30', '13:30'), E('e3', 'Dentist', '2026-12-09', '15:00', '16:00'), E('e6', 'Report due', '2026-12-10', '11:00', '12:00'), E('g1', '🏃 Run a 5K', '2026-12-09', '19:45', '20:30', { g: 'm1' })];
const META = { tasks: [{ id: 't1', t: 'Buy a gift for Mom', d: '2026-12-12', ok: false, at: 1 }, { id: 't2', t: 'Read chapter 4', d: '', ok: false, at: 2 }, { id: 't3', t: 'Clean the house', d: '2026-12-08', ok: false, at: 3 }], gone: [], skip: {}, done: {}, ov: {} };
const browser = await chromium.launch();
async function abre({ logado = true, locale = 'en-US', w = 390, h = 844, url = '/teste/en/', plus = true, ls = {}, meta = META, ev = EV } = {}) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: w, height: h }, locale, deviceScaleFactor: FOTOS ? 2 : 1, reducedMotion: 'reduce' }), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  await ctx.route(/workers\.dev/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(plus ? { particular: true, status: 'active', plano: 'anual' } : { particular: false }) }));
  await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  await ctx.route(/www\.googleapis\.com/, r => r.fulfill(r.request().method() === 'OPTIONS' ? { status: 204, headers: H } : { status: 200, contentType: 'application/json', headers: H, body: /files\?/.test(r.request().url()) ? '{"files":[]}' : '{"id":"f1"}' }));
  const p = await ctx.newPage(); await p.clock.install({ time: new Date('2026-12-09T10:41:00') });
  await p.addInitScript(([logado, ls, ev, meta]) => {
    if (sessionStorage.getItem('__ini')) return; sessionStorage.setItem('__ini', '1'); for (const k in ls) localStorage.setItem(k, ls[k]); if (!logado) return;
    window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: () => setTimeout(() => c.callback({ access_token: 't', expires_in: 3600 }), 20) }), hasGrantedAllScopes: () => true, revoke: () => {} } } };
    localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@example.com', prov: 'google', name: 'Ana' })); localStorage.setItem('leo-dica-arr', '1'); localStorage.setItem('leo-prefs', JSON.stringify({ gimp: 1, nome: 'Ana', novo: '3.7', agTut: 1 }));
    sessionStorage.setItem('leo-g-tok', JSON.stringify({ tok: 't', exp: Date.now() + 9e9 })); localStorage.setItem('leo-eventos', JSON.stringify(ev)); localStorage.setItem('leo-meta', JSON.stringify(meta));
  }, [logado, ls, ev, meta]);
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || /Content Security Policy/.test(m.text())) errs.push(m.text()); });
  await p.goto(base + url); await p.waitForTimeout(900); return { p, ctx };
}
/* Textos e rótulos do documento inteiro (também os escondidos), fora do que é português de propósito */
const PALAVRAS = 'não|você|sua|seu|hoje|amanhã|ontem|hora|horas|dia|dias|semana|mês|meta|metas|tarefa|tarefas|sono|para|que|uma|um|por|em|na|da|às|os|mais|sem|apagar|salvar|voltar|cancelar|fechar|abrir|agenda|foco|rotina|segunda|terça|quarta|quinta|sexta|sábado|domingo|vez|vezes|seg|ter|qua|qui|sex|sáb|dom';
const pt = p => p.evaluate(P => { const re = new RegExp('(?<![\\p{L}])(' + P + ')(?![\\p{L}])', 'iu'), ruim = new Set();
  const ve = (s, onde) => { const t = s.replace(/Léo|résumé/g, '').trim(); if (t && (/[À-ÖØ-öø-ÿ]/.test(t) || re.test(t))) ruim.add(onde + s.trim().slice(0, 90)); if (/(?<![\d:])([01]\d|2[0-4]):[0-5]\d(?!\s*(?:– [\d:]+\s*)?[AP]M)(?![\d:])/.test(t)) ruim.add('24h ' + onde + s.trim().slice(0, 90)); };
  for (const e of document.querySelectorAll('body *')) { if (e.closest('script,style,code,svg,[lang=pt-BR]')) continue; for (const n of e.childNodes) if (n.nodeType === 3) ve(n.data, ''); for (const a of ['aria-label', 'title', 'placeholder', 'alt', 'aria-description']) if (e.hasAttribute(a)) ve(e.getAttribute(a), '@'); }
  for (const e of document.querySelectorAll('.row time,.pl-h,.pl-h b')) if (e.offsetParent && e.scrollWidth > e.clientWidth + 1) ruim.add('hora cortada: ' + e.textContent);
  return [...ruim].join(' ¦ '); }, PALAVRAS);

await Promise.all([['celular com Plus', {}], ['celular grátis', { plus: false }], ['computador', { w: 1440, h: 900 }], ['conta vazia', { ev: [], meta: { tasks: [], gone: [], skip: {}, done: {}, ov: {} } }]].map(async ([nome, o]) => {
  const { p, ctx } = await abre(o), vistos = new Set(); let n = 0;
  const passo = async (t, f, a) => { try { await p.evaluate(f, a); } catch (e) { espera(`${nome}, ${t}`, e.message.split('\n')[0], ''); return; } await p.waitForTimeout(250); const r = (await pt(p)).split(' ¦ ').filter(x => x && !vistos.has(x) && vistos.add(x)).join(' ¦ '); if (r) espera(`${nome}, ${t}: sem português`, r, ''); else n++;
    if (FOTOS && /Plus|computador/.test(nome)) await p.waitForTimeout(1200), await p.screenshot({ path: path.join(FOTOS, `${o.w ? 'pc' : 'cel'}-${t}.png`) }); };
  for (const v of ['dia', 'semana', 'mes']) await passo('agenda-' + v, v => setView(v), v);
  await p.evaluate(() => setView('dia'));
  for (const g of ['tar', 'metas', 'sono', 'dash', 'otim', 'cfg', 'conta', 'part', 'novo', 'sobre', 'termos', 'priv', 'nuvem']) { await passo(g, g => go(g), g); await p.evaluate(() => { stack = []; paint(); }); }
  await passo('menu', () => $('#dw').classList.add('on')); await p.evaluate(() => $('#dw').classList.remove('on'));
  await passo('novo-compromisso', () => openSheet(true)); await p.evaluate(() => openSheet(false));
  await passo('editar', () => openSheet(true, ev[0] || null)); await p.evaluate(() => openSheet(false));
  if (!o.ev) await passo('apagar', () => ask(ev[0])); await p.evaluate(() => $('#sh2').classList.remove('on'));
  for (const s of ['[data-plan]', '[data-fech]', '[data-agora]']) { await passo(s.slice(6, -1), s => { const b = document.querySelector('.nav ' + s); if (b) b.click(); }, s); for (let i = 0; i < 3; i++) { const b = await p.evaluate(() => { const b = [...document.querySelectorAll('.sh.on #pl-ok,.sh.on #fc-ok')].find(b => b.offsetParent && !b.disabled); if (b) b.click(); return !!b; }); if (!b) break; await passo(s.slice(6, -1) + '-' + (i + 2), () => {}); } await p.evaluate(() => $$('.sh.on').forEach(x => x.classList.remove('on'))); }
  console.log(`ok    ${nome}: ${n} telas sem português e com AM/PM`);
  await ctx.close();
}));
{ const { p, ctx } = await abre();
  await p.evaluate(() => openSheet(true)); await p.fill('#txt', 'dentist tomorrow at 3:30 pm'); await p.waitForTimeout(400);
  await p.click('#ai').catch(() => {}); await p.waitForTimeout(600); await p.evaluate(() => { const b = $('#ok'); if ($('#sh').classList.contains('on')) b.click(); }); await p.waitForTimeout(600);
  const e = await p.evaluate(() => { const e = ev.find(x => /dentist/i.test(x.t) && x.id !== 'e3'); return e ? [e.t, e.d, e.h].join('|') : JSON.stringify(ev.map(x => x.t)); });
  espera('frase em inglês vira compromisso', e, 'Dentist|2026-12-10|15:30');
  espera('a voz escuta inglês', await p.evaluate(() => { let l = ''; window.SpeechRecognition = window.webkitSpeechRecognition = class { set lang(v) { l = v; } get lang() { return l; } start() {} }; const d = leoWebDict(); try { d.start(); } catch {} return l; }), 'en-US');
  await ctx.close(); }
// escolha do idioma
const onde = p => new URL(p.url()).pathname + new URL(p.url()).search + new URL(p.url()).hash;
for (const [n, o, r] of [
  ['celular em inglês vai para o inglês, com o resto do endereço', { logado: false, url: '/teste/?a=1#b' }, '/teste/en/?a=1#b'],
  ['celular em português fica no português', { logado: false, locale: 'pt-BR', url: '/teste/' }, '/teste/'],
  ['celular em espanhol vai para o inglês', { logado: false, locale: 'es-MX', url: '/teste/' }, '/teste/en/'],
  ['quem já usa em português continua em português', { url: '/teste/' }, '/teste/'],
  ['escolha português vale no celular em inglês', { logado: false, url: '/teste/', ls: { 'leo-idioma': 'pt' } }, '/teste/'],
  ['escolha português tira do inglês', { logado: false, url: '/teste/en/', ls: { 'leo-idioma': 'pt' } }, '/teste/'],
  ['escolha inglês vale no celular em português', { logado: false, locale: 'pt-BR', url: '/teste/', ls: { 'leo-idioma': 'en' } }, '/teste/en/'],
  ['página de instalar em inglês', { logado: false, url: '/teste/instalar.html' }, '/teste/en/instalar.html']]) { const { p, ctx } = await abre(o); espera(n, onde(p), r); await ctx.close(); }
{ const { p, ctx } = await abre({ logado: false }); await p.click('.en-pe [data-idi], [data-idi]'); await p.waitForTimeout(700); espera('link Português no rodapé', onde(p), '/teste/'); await p.click('[data-idi=en]'); await p.waitForTimeout(700); espera('link English no rodapé', onde(p), '/teste/en/'); await ctx.close(); }
{ const { p, ctx } = await abre({ url: '/teste/', locale: 'pt-BR' }); await p.evaluate(() => go('cfg')); await p.selectOption('#s-idi', 'en'); await p.waitForTimeout(900); espera('troca nas Configurações', onde(p) + ' ' + await p.evaluate(() => ev.length > 3 && $('#home').classList.contains('on')), '/teste/en/ true'); await ctx.close(); }
{ const { p, ctx } = await abre({ logado: false, url: '/teste/en/instalar.html' }); espera('instalar: sem português', await pt(p), ''); if (FOTOS) await p.screenshot({ path: path.join(FOTOS, 'instalar.png') }); await ctx.close(); }
espera('nenhum arquivo faltando', [...new Set(faltou)].join(), ''); espera('sem erros no console', [...new Set(errs)].join(' | '), '');
await browser.close(); srv.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
