/* Página de entrada nova (/teste/): líquido que reage, demonstração "Experimente", cores e tema claro. BASE=/ quando for para a raiz. */
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(import.meta.dirname, '..'), BASE = process.env.BASE || '/teste/';
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(raiz, p);
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(ok => srv.listen(0, ok)); const url = 'http://127.0.0.1:' + srv.address().port + BASE;
let falhas = 0; const espera = (n, a, b) => { const ok = a === b; if (!ok) falhas++; console.log(ok ? 'ok   ' : 'FALHA', n, ok ? '' : `(veio ${JSON.stringify(a)}, esperava ${JSON.stringify(b)})`); };
const browser = await chromium.launch(), errs = [];
const abre = async (w, h, o = {}) => { const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', colorScheme: 'dark', ...o });
  await ctx.route(/accounts\.google\.com|cloudflareinsights/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); await p.goto(url); await p.waitForTimeout(900); return { p, ctx }; };
await Promise.all([
  (async () => { const { p, ctx } = await abre(390, 844);
    espera('entrada clara com o aparelho no escuro', await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme), 'light');
    espera('líquido desenhado nos dois lugares', await p.locator('#login canvas').count(), 2);
    await p.fill('#en-frase', 'reunião de equipe amanhã às 15h'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    espera('a frase vira compromisso', await p.textContent('#en-t') + ' | ' + await p.textContent('#en-q'), 'Reunião de equipe | Amanhã, 15:00');
    espera('a demonstração não guarda nada', await p.evaluate(() => localStorage.getItem('leo-eventos')), null);
    await p.fill('#en-frase', '<img src=x onerror=window.__xss=1> amanhã'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    espera('texto digitado não vira HTML', await p.evaluate(() => !!window.__xss || !!document.querySelector('#en-cart img')), false);
    await p.click("#lg-cor [data-v='azul']"); await p.waitForTimeout(200);
    espera('a cor muda o líquido', await p.evaluate(() => getComputedStyle(document.querySelector('#login')).getPropertyValue('--l2').trim()), '#2f6bff');
    await p.click('.en-fim [data-go=termos]'); await p.waitForTimeout(500); espera('termos abrem sem login', await p.locator('#pg-termos.on').count(), 1);
    await p.keyboard.press('Escape'); await p.waitForTimeout(400); await p.click('.en-part [data-go=part]'); await p.waitForTimeout(500); espera('Particular abre sem login', await p.locator('#pg-part.on').count(), 1);
    await ctx.close(); })(),
  ...[[320, 568], [360, 640], [390, 664], [430, 932], [844, 390], [768, 1024], [1024, 768], [1366, 768], [1920, 1080], [2560, 1300]].map(async ([w, h]) => { const { p, ctx } = await abre(w, h, { reducedMotion: 'reduce' });
    const r = await p.evaluate(() => { const l = document.querySelector('#login'), b = s => document.querySelector(s).getBoundingClientRect(), g = b('#g-login'), c = b('.en-prova'), t = b('.en-topo h1');
      const cruza = (a, d) => a.left < d.right - 1 && d.left < a.right - 1 && a.top < d.bottom - 1 && d.top < a.bottom - 1;
      return { sobra: l.scrollWidth - l.clientWidth, botao: Math.round(g.bottom), corta: c.right > innerWidth + 1 || t.right > innerWidth + 1, cruza: cruza(g, c) || cruza(t, c) || cruza(t, g) || cruza(b('.en-topo .legal'), c) || cruza(b('.en-sub'), c) }; });
    espera(`${w}x${h}: sem rolagem lateral, corte ou sobreposição`, JSON.stringify([r.sobra, r.corta, r.cruza]), '[0,false,false]');
    if (h >= 660 || w > h) espera(`${w}x${h}: botão do Google na primeira tela`, r.botao <= h, true); else console.log('info ', `${w}x${h}: botão termina em ${r.botao}`);
    if (process.env.FOTOS) await p.screenshot({ path: path.join(process.env.FOTOS, `entrada-${w}x${h}.png`) });
    await ctx.close(); })]);
espera('sem erros no console', errs.join(' | '), '');
await browser.close(); srv.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
