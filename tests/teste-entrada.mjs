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
const abre = async (w, h, o = {}) => { const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: w, height: h }, serviceWorkers: 'block', colorScheme: 'dark', ...o });
  await ctx.route(/accounts\.google\.com|cloudflareinsights/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); await p.goto(url); await p.waitForTimeout(900); return { p, ctx }; };
await Promise.all([
  (async () => { const { p, ctx } = await abre(390, 844);
    espera('entrada clara com o aparelho no escuro', await p.evaluate(() => getComputedStyle(document.documentElement).colorScheme), 'light');
    // o líquido é preparado sem travar a abertura, e celular longe da tela não ocupa a placa de vídeo
    espera('líquido entra no lugar do degradê', await p.waitForFunction(() => document.querySelector('.en-cv') && !document.querySelector('.sem-gl'), null, { timeout: 15000 }).then(() => true, () => false), true);
    espera('celular longe da tela não é desenhado', await p.evaluate(() => getComputedStyle(document.querySelector('.en-part .en-apar')).visibility), 'hidden');
    espera('um líquido só para a página toda', await p.locator('#login canvas').count(), 1);
    // em toda a rolagem o desenho cobre a tela inteira, então o líquido nunca acaba numa linha reta
    espera('líquido cobre a tela em toda a rolagem', await p.evaluate(async () => { const l = document.querySelector('#login'), c = document.querySelector('.en-cv'), ruins = []; for (let y = 0; y <= l.scrollHeight - l.clientHeight; y += 700) { l.scrollTop = y; let ok = false; for (let n = 0; n < 30 && !ok; n++) { await new Promise(k => setTimeout(k, 60)); const r = c.getBoundingClientRect(); ok = r.top <= 0 && r.bottom >= innerHeight - 1; } if (!ok) ruins.push(y); } return ruins.join(); }), '');
    // a cena do celular que gira troca de tela com a rolagem
    const telas = await p.evaluate(async () => { const l = document.querySelector('#login'), c = document.querySelector('#en-cena'), v = []; for (const f of [.15, .5, .9]) { l.scrollTop = c.offsetTop + (c.offsetHeight - l.clientHeight) * f; await new Promise(k => setTimeout(k, 600)); v.push(document.querySelector('.en-legs li.ve b').textContent); } l.scrollTop = 0; return v.join(); });
    espera('o celular troca de tela na rolagem', telas, 'Hoje,Tarefas,Semana');
    // na cena presa, o título anda e o marcador enche a cada pedaço de rolagem, para a página nunca parecer travada
    const anda = await p.evaluate(async () => { const l = document.querySelector('#login'), c = document.querySelector('#en-cena'), v = [], q = () => [...document.querySelectorAll('.en-tits h2,.en-trilho i')].map(e => getComputedStyle(e).transform).join(); let a = '', iguais = 0; for (let f = .05; f < 1; f += .1) { l.scrollTop = c.offsetTop + (c.offsetHeight - l.clientHeight) * f; await new Promise(k => setTimeout(k, 250)); const n = q(); if (n === a) iguais++; a = n; } return iguais; });
    espera('a cena mostra que a página está rolando', anda, 0);
    // entre uma tela e outra o celular dá a volta inteira: de costas na troca, de frente na leitura
    const giro = await p.evaluate(async () => { const l = document.querySelector('#login'), c = document.querySelector('#en-cena'), a = document.querySelector('#en-giro .en-apar'), v = []; for (const [f, costas] of [[.1, 0], [.3, 1], [.5, 0], [.7, 1], [.9, 0]]) { l.scrollTop = c.offsetTop + (c.offsetHeight - l.clientHeight) * f; let ok = false; for (let n = 0; n < 60 && !ok; n++) { await new Promise(k => setTimeout(k, 60)); const x = new DOMMatrix(getComputedStyle(a).transform).m11; ok = costas ? x < -.8 : x > .8; } v.push(ok ? (costas ? 'costas' : 'frente') : 'errado'); } l.scrollTop = 0; return v.join(); });
    espera('o celular dá a volta inteira', giro, 'frente,costas,frente,costas,frente');
    await p.fill('#en-frase', 'reunião de equipe amanhã às 15h'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    espera('a frase vira compromisso', await p.textContent('#en-t') + ' | ' + await p.textContent('#en-q'), 'Reunião de equipe | Amanhã, 15:00');
    espera('a demonstração não guarda nada', await p.evaluate(() => localStorage.getItem('leo-eventos')), null);
    await p.fill('#en-frase', '<img src=x onerror=window.__xss=1> amanhã'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    espera('texto digitado não vira HTML', await p.evaluate(() => !!window.__xss || !!document.querySelector('#en-cart img')), false);
    // fim da página: o fundo que aparece ao puxar além do fim, e a base do líquido, têm a mesma cor (nada de barra branca)
    const pe = await p.evaluate(async () => { const l = document.querySelector('#login'); l.scrollTop = l.scrollHeight; await new Promise(k => setTimeout(k, 400)); return { fundo: getComputedStyle(l).backgroundColor, barra: getComputedStyle(document.body).backgroundColor, fim: Math.round(document.querySelector('.en-fim').getBoundingClientRect().bottom - innerHeight) }; });
    espera('fim da página: fundo na cor do líquido', JSON.stringify(pe), '{"fundo":"rgb(246, 69, 31)","barra":"rgb(246, 69, 31)","fim":0}');
    await p.evaluate(() => { document.querySelector('.en').style.transform = 'translateY(-120px)'; }); await p.waitForTimeout(100);
    const tira = await p.screenshot({ clip: { x: 0, y: 700, width: 390, height: 144 } });
    const cores = await p.evaluate(async b => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = 390; c.height = 144; const g = c.getContext('2d'); g.drawImage(i, 0, 0); let dif = 0, claro = 0;
      for (const x of [20, 195, 370]) { const a = g.getImageData(x, 21, 1, 1).data, d = g.getImageData(x, 27, 1, 1).data; dif = Math.max(dif, ...[0, 1, 2].map(k => Math.abs(a[k] - d[k]))); for (let y = 0; y < 144; y++) if (g.getImageData(x, y, 1, 1).data[2] > 200) claro++; } return { emenda: dif > 6 ? dif : 0, claro }; }, tira.toString('base64'));
    espera('puxar além do fim continua líquido, sem emenda', JSON.stringify(cores), '{"emenda":0,"claro":0}');
    await p.evaluate(() => { document.querySelector('.en').style.transform = ''; document.querySelector('#login').scrollTop = 0; });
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
