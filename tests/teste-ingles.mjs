/* Página de entrada em inglês (/teste/en/): frases, textos, botões e medidas em vários tamanhos de tela. Uso: node tests/teste-ingles.mjs (FOTOS=pasta guarda capturas) */
import { chromium } from 'playwright';
import { gravar } from '../scripts/ingles.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
gravar();
const raiz = path.resolve(import.meta.dirname, '..');
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const faltou = [];
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(raiz, p);
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { if (!/favicon\.ico$/.test(p)) faltou.push(p); r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(ok => srv.listen(0, ok)); const url = 'http://127.0.0.1:' + srv.address().port + '/teste/en/';
let falhas = 0; const espera = (n, a, b) => { const ok = a === b; if (!ok) falhas++; console.log(ok ? 'ok   ' : 'FALHA', n, ok ? '' : `(veio ${JSON.stringify(a)}, esperava ${JSON.stringify(b)})`); };
const browser = await chromium.launch(), errs = [];
const abre = async (w, h, o = {}) => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'en-US', colorScheme: 'dark', ...o }), p = (await ctx.route(/accounts\.google\.com|cloudflareinsights/, r => r.fulfill({ contentType: 'text/javascript', body: '' })), await ctx.newPage());
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); await p.goto(url); await p.waitForTimeout(900); return { p, ctx }; };
{ const { p, ctx } = await abre(390, 844);
  espera('líquido entra no lugar do degradê', await p.waitForFunction(() => document.querySelector('.en-cv') && !document.querySelector('.sem-gl'), null, { timeout: 15000 }).then(() => true, () => false), true);
  for (const [frase, r] of [['Team meeting tomorrow at 3:30 pm', 'Team meeting | Tomorrow, 3:30 PM'], ['call Mom tonight at 8', 'Call Mom | Today, 8:00 PM'], ['dentist tomorrow at 9am and gym at 6pm', 'Dentist | Tomorrow, 9:00 AM (and 1 more)']]) {
    await p.fill('#en-frase', frase); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    espera(frase, await p.textContent('#en-t') + ' | ' + (await p.textContent('#en-q')).replace(/\u00a0/g, ' '), r); }
  await p.fill('#en-frase', '<img src=x onerror=window.__xss=1> tomorrow'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  espera('texto digitado não vira HTML', await p.evaluate(() => !!window.__xss || !!document.querySelector('#en-cart img')), false);
  const telas = await p.evaluate(async () => { const l = document.querySelector('#login'), c = document.querySelector('#en-cena'), v = []; for (const f of [.15, .5, .9]) { l.scrollTop = c.offsetTop + (c.offsetHeight - l.clientHeight) * f; await new Promise(k => setTimeout(k, 600)); v.push(document.querySelector('.en-legs li.ve b').textContent); } l.scrollTop = 0; return v.join(); });
  espera('o celular troca de tela na rolagem', telas, 'Today,Tasks,Week');
  await p.click("#lg-cor [data-v='azul']"); await p.waitForTimeout(200);
  espera('a cor muda o líquido', await p.evaluate(() => getComputedStyle(document.querySelector('#login')).getPropertyValue('--l2').trim()), '#2f6bff');
  // nada em português, fora o link que leva à versão em português
  const pt = await p.evaluate(() => { const t = [...document.querySelectorAll('#login *')].filter(e => !e.closest('[lang=pt-BR]')).flatMap(e => [...[...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data), e.getAttribute('alt') || '', e.getAttribute('aria-label') || '', e.getAttribute('placeholder') || '']); return t.filter(x => /[ãõçáíóúâêô]|\b(?:para|você|com|seu|sua|agenda|tarefas?|hoje|amanhã|semana)\b/i.test(x)).join(' | '); });
  espera('sem português na página', pt, '');
  espera('os dois botões do Google estão na página', await p.evaluate(() => ['#g-login', '#g-login2'].filter(s => document.querySelector(s).tagName === 'BUTTON').length), 2);
  if (process.env.FOTOS) { await p.click("#lg-cor [data-v='laranja']"); for (const [n, s] of [['1', 0], ['2', '#en-cena'], ['3', '.en-part'], ['4', '.en-cores'], ['5', '.en-fim']]) { await p.evaluate(s => { const l = document.querySelector('#login'), e = s && document.querySelector(s); l.scrollTop = e ? (s === '#en-cena' ? e.offsetTop + 60 : e.offsetTop) : 0; }, s); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(process.env.FOTOS, `en-parte${n}.png`) }); } }
  await ctx.close(); }
for (const [w, h] of [[320, 568], [360, 640], [390, 664], [430, 932], [844, 390], [768, 1024], [1024, 768], [1366, 768], [1920, 1080], [2560, 1300]]) { const { p, ctx } = await abre(w, h, { reducedMotion: 'reduce' });
  const r = await p.evaluate(() => { const l = document.querySelector('#login'), b = s => document.querySelector(s).getBoundingClientRect(), g = b('#g-login'), c = b('.en-prova'), t = b('.en-topo h1');
    const cruza = (a, d) => a.left < d.right - 1 && d.left < a.right - 1 && a.top < d.bottom - 1 && d.top < a.bottom - 1;
    return { sobra: l.scrollWidth - l.clientWidth, botao: Math.round(g.bottom), corta: c.right > innerWidth + 1 || t.right > innerWidth + 1, cruza: cruza(g, c) || cruza(t, c) || cruza(t, g) || cruza(b('.en-topo .legal'), c) || cruza(b('.en-sub'), c) }; });
  espera(`${w}x${h}: sem rolagem lateral, corte ou sobreposição`, JSON.stringify([r.sobra, r.corta, r.cruza]), '[0,false,false]');
  if (h >= 660 || w > h) espera(`${w}x${h}: botão do Google na primeira tela`, r.botao <= h, true);
  if (process.env.FOTOS) await p.screenshot({ path: path.join(process.env.FOTOS, `en-${w}x${h}.png`) });
  await ctx.close(); }
espera('nenhum arquivo faltando', faltou.join(), ''); espera('sem erros no console', errs.join(' | '), '');
await browser.close(); srv.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
