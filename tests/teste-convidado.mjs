/* Entrar sem login (/teste/): quem chega pelo Instagram cai direto no Léo e escreve; para colocar na agenda, entra com o Google e o que escreveu vai junto. BASE=/ quando for para a raiz. */
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const raiz = path.resolve(import.meta.dirname, '..'), BASE = process.env.BASE || '/teste/', FOTOS = process.env.FOTOS;
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(raiz, p);
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(ok => srv.listen(0, ok)); const url = 'http://127.0.0.1:' + srv.address().port + BASE;
let falhas = 0; const espera = (n, a, b) => { const ok = b instanceof RegExp ? b.test(a) : a === b; if (!ok) falhas++; console.log(ok ? 'ok   ' : 'FALHA', n, ok ? '' : `(veio ${JSON.stringify(a)}, esperava ${b})`); };
const UA = {
  igAnd: 'Mozilla/5.0 (Linux; Android 14; SM-S918B Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 Instagram 410.0.0.0 Android',
  igIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22F76 Instagram 421.0.0 (iPhone16,1; iOS 18_5; pt_BR)',
  fbIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22F76 [FBAN/FBIOS;FBAV/550.0]',
  chrome: 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  safari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
};
const browser = await chromium.launch(), errs = [];
/* os toques que sairiam para outro app ficam anotados em window.__saiu */
const novo = async (ua, antes, alvo) => { const ctx = await browser.newContext({ locale: 'pt-BR', userAgent: UA[ua], viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] });
  const nuvem = { arq: null };
  await ctx.route(/accounts\.google\.com|cloudflareinsights/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
  const j = (r, b) => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, body: JSON.stringify(b) });
  await ctx.route(/workers\.dev/, r => j(r, {}));
  await ctx.route(/www\.googleapis\.com/, r => { const u = r.request().url(); if (/userinfo/.test(u)) return j(r, { email: 'ana@exemplo.com', name: 'Ana Souza' });
    if (/upload/.test(u)) { nuvem.txt = r.request().postData(); return j(r, { id: 'f1' }); } return j(r, { files: [] }); });
  await ctx.addInitScript(() => { window.__saiu = []; document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a'); if (a && !/^https?:/.test(a.href)) { window.__saiu.push(a.href); e.preventDefault(); } }, true);
    window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: () => setTimeout(() => c.callback({ access_token: 't', expires_in: 3600 }), 50) }), hasGrantedAllScopes: () => true, revoke: () => {} } } }; });
  if (antes) await ctx.addInitScript(antes);
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(ua + ': ' + e.message)); await p.goto(alvo || url); await p.waitForTimeout(1500); return { p, ctx, nuvem }; };
const foto = (p, n) => FOTOS && p.screenshot({ path: path.join(FOTOS, n + '.png') });
const nomes = p => p.evaluate(() => ev.map(e => e.t).sort().join(' + '));
const folha = p => p.waitForSelector('#sh10.on', { timeout: 6000 }).then(async () => { await p.waitForTimeout(450); return p.locator('#cv-l li').allInnerTexts().then(L => L.map(x => x.replace(/\s+/g, ' ')).join(' | ')); }, () => 'nenhuma');
const espe = p => p.evaluate(() => cvPend.ev.concat(cvPend.tasks, cvPend.goals).map(e => e.t).sort().join(' + '));
const amanha = await (async () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.getDate(); })();

/* 1. Instagram no iPhone e no Android: escreve, vê o que o Léo entendeu, sai para o navegador, entra, e fica marcado sozinho */
for (const [ua, esq, chega] of [['igIos', /^instagram:\/\/extbrowser\/\?url=https?%3A/, 'safari'], ['igAnd', /^intent:\/\/.+#Intent;scheme=https;package=com\.android\.chrome;/, 'chrome']]) {
  const { p, ctx } = await novo(ua);
  espera(ua + ': já abre dentro do Léo', await p.locator('#home.on').count() + '/' + await p.locator('#login.on').count(), '1/0');
  espera(ua + ': caixa de escrever aberta com exemplos', await p.locator('#cv-ex button').first().isVisible(), true); await p.waitForTimeout(500); await foto(p, ua + '-1-abre'); espera(ua + ': primeira tela só com o essencial', await p.locator('#mode').isVisible() + '/' + await p.locator('#qk').isVisible(), 'false/false');
  await p.locator('#cv-ex button').first().click();
  espera(ua + ': mostra o que entendeu', await folha(p), new RegExp('^\\S+ ' + amanha + ' Dentista Amanhã, 9:00|09:00')); await foto(p, ua + '-2-entendeu');
  espera(ua + ': ainda não está na agenda, nem diz que marcou', await nomes(p) + '/' + await espe(p) + '/' + await p.locator('#toast.on').count(), '/Dentista/0');
  await p.locator('#cv-ok').click(); const saiu = await p.evaluate(() => window.__saiu[0] || '');
  espera(ua + ': pede para abrir o navegador do celular', saiu, esq);
  await p.waitForTimeout(3000); espera(ua + ': se o app não deixar, mostra como copiar o link', await p.textContent('#q'), /^Não abriu\?/); await foto(p, ua + '-3-nao-abriu');
  await p.locator('#q1').click(); await p.waitForTimeout(300); const link = await p.evaluate(() => navigator.clipboard.readText());
  await p.reload(); await p.waitForTimeout(1500); espera(ua + ': continua na espera ao voltar', await espe(p) + '/' + await p.locator('#sh.on').count(), 'Dentista/0');
  const alvo = ua === 'igIos' ? decodeURIComponent(saiu.split('?url=')[1]) : 'http://' + saiu.slice(9, saiu.lastIndexOf('#Intent;'));
  espera(ua + ': o link copiado é o mesmo destino', link, alvo); await ctx.close();
  /* chegada no navegador de verdade */
  const b = await novo(chega, null, alvo);
  espera(chega + ': mostra o que veio, sem marcar ainda', await folha(b.p) + '/' + await nomes(b.p), /Dentista Amanhã.*\/$/); espera(chega + ': endereço limpo', b.p.url(), url); await foto(b.p, chega + '-4-chegou');
  await b.p.locator('#cv-ok').click(); await b.p.waitForTimeout(400); await b.p.locator('#pc-ok').click(); await b.p.waitForTimeout(1500); await foto(b.p, chega + '-5-marcado');
  espera(chega + ': entrou e marcou sozinho', await b.p.evaluate(() => G.email) + '/' + await nomes(b.p) + '/' + await espe(b.p) + '/' + await b.p.locator('#sh10.on').count(), 'ana@exemplo.com/Dentista//0');
  espera(chega + ': abre no dia do compromisso', await b.p.evaluate(() => sel === addD(ymd(new Date()), 1)), true);
  await b.p.waitForTimeout(3500); espera(chega + ': a conta recebeu', /Dentista/.test(b.nuvem.txt || ''), true);
  espera(chega + ': deixa de ser convidado', await b.p.evaluate(() => cvE() + '/' + document.querySelector('#cv-gua').hidden), 'false/true');
  await b.p.reload(); await b.p.waitForTimeout(1500); espera(chega + ': ao reabrir não pergunta de novo', await nomes(b.p) + '/' + await b.p.locator('#sh10.on').count(), 'Dentista/0');
  await b.ctx.close();
}
/* 1b. o que foi levado para o navegador não vai de novo no próximo compromisso */
{ const { p, ctx } = await novo('igIos'); await p.locator('#cv-ex button').first().click(); await folha(p); await p.evaluate(() => { cvSair(); dispatchEvent(new Event('pagehide')); cvFecha(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { openSheet(true); document.querySelector('#txt').value = 'pagar o boleto sexta'; organiza(); }); await folha(p); espera('depois de levar, a lista recomeça', await espe(p), 'Pagar o boleto'); await ctx.close(); }
/* 2. Facebook usa o endereço do Safari */
{ const { p, ctx } = await novo('fbIos'); await p.evaluate(() => { openSheet(false); cvSair(); }); espera('facebook: endereço do Safari', await p.evaluate(() => window.__saiu[0]), /^x-safari-https?:\/\//); await ctx.close(); }
/* 3. navegador comum: a página de entrada continua, com a opção sem conta */
{ const { p, ctx } = await novo('chrome'); espera('site: entrada continua', await p.locator('#login.on').count(), 1); await foto(p, 'site-entrada');
  await p.locator('#g-sem').click(); await p.waitForTimeout(900); espera('site: entra sem conta', await p.locator('#home.on').count(), 1);
  await p.fill('#txt', 'reunião sexta às 15h'); await p.locator('#ai').click(); espera('site: pede para entrar na hora de colocar', await folha(p), /Reunião/); await foto(p, 'site-entendeu');
  await p.locator('#cv-l button').first().click(); await p.waitForTimeout(500); espera('site: tocar no cartão abre para mudar', await p.inputValue('#txt'), 'Reunião'); await p.fill('#txt', 'Reunião do prédio'); await p.locator('#ok').click();
  espera('site: mudou e voltou para a lista', await folha(p) + await p.locator('#cv-l li').count(), /Reunião do prédio.*1$/);
  await p.locator('#cv-mais').click(); await p.waitForTimeout(500); await p.fill('#txt', 'academia toda segunda às 19h'); await p.locator('#ai').click(); espera('site: soma mais uma', await folha(p), /Reunião do prédio.*\|.*Academia.*toda semana|Academia.*toda semana.*\|.*Reunião do prédio/); await foto(p, 'site-duas');
  await p.locator('#cv-no').click(); await p.waitForTimeout(400);
  await p.evaluate(() => go('tar')); await p.fill('#tar-b input[type=text]', 'Comprar pão'); await p.locator('#tar-b .btn.pri').first().click(); espera('site: tarefa também espera', await folha(p) + '/' + await p.evaluate(() => (meta.tasks || []).length), /Comprar pão.*\/0$/);
  await p.locator('#cv-l li', { hasText: 'Comprar pão' }).locator('button').click(); await p.waitForTimeout(400); espera('site: dá para tirar', await espe(p), 'Academia + Reunião do prédio');
  await p.evaluate(async () => { cvFecha(); const g = { id: 'm1', t: 'Inglês', em: '🇺🇸', n: 3, min: 45, per: 'n', ate: '', steps: [], si: 0, at: 1 }; meta.goals = [g]; await gPlan(g); saveMeta(); }); espera('site: a meta espera junto com as sessões', await folha(p) + '/' + await p.evaluate(() => ev.length), /Inglês Meta, \d sess.*\/0$/);
  await p.evaluate(() => cvTira('goals', 'm1')); await p.waitForTimeout(400); espera('site: tirar a meta tira as sessões', await espe(p), 'Academia + Reunião do prédio');
  await p.locator('#cv-no').click(); await p.waitForTimeout(500); await p.evaluate(() => { closeAll(); document.querySelector('#toast').classList.remove('on'); cvChecar(); }); await p.waitForTimeout(500);
  espera('site: a faixa lembra do que ficou esperando, sem cartão flutuando', await p.textContent('#cv-et') + '/' + await p.locator('#cv-esp').isVisible() + '/' + await p.locator('#app-dica').isVisible(), 'Falta entrar para marcar/true/false'); await foto(p, 'site-lembra');
  /* 15 s depois de abrir vem o convite para instalar: com a faixa na tela, ele espera (no oficial, só quando esta correção for para lá) */
  if (BASE === '/teste/') { await p.evaluate(() => adChecar()); await p.waitForTimeout(500); espera('site: convite de instalar não aparece junto com a faixa', await p.locator('#app-dica').isVisible(), false);
    await p.evaluate(() => { adMostra('inst', 'Instale', 'x', 'Instalar', 'cel', () => {}); }); await p.waitForTimeout(400); const antes = await p.locator('#app-dica').isVisible(); await p.evaluate(() => cvEspera()); await p.waitForTimeout(700); espera('site: se já estava na tela, sai quando a faixa chega', antes + '/' + await p.locator('#app-dica').isVisible(), 'true/false'); }
  await p.locator('#cv-esp').click(); espera('site: a faixa abre a lista', await folha(p), /Reunião do prédio/); await p.locator('#cv-no').click(); await p.waitForTimeout(400);
  /* nada por cima de uma folha: nem convite, nem aviso */
  await p.evaluate(() => { adMostra('inst', 'Instale', 'x', 'Instalar', 'cel', () => {}); openSheet(true); avisar({ t: 'Dentista', s: 600 }, 10); avisar({ t: 'Hora de desacelerar', s: 1350, sleep: 1 }, 0); }); await p.waitForTimeout(700);
  espera('com a folha aberta, nada flutua', await p.locator('#app-dica').isVisible() + '/' + await p.locator('#al.on').count(), 'false/0'); await foto(p, 'site-folha-limpa');
  espera('a folha não escorrega para o lado', await p.evaluate(() => { const n = document.querySelector('#sh .pan'); n.scrollLeft = 30; return n.scrollLeft; }), 0);
  await p.evaluate(() => { adEsconde(); openSheet(false); }); await p.waitForTimeout(2300); espera('o aviso do compromisso aparece quando ela fecha', await p.textContent('#alt') + '/' + await p.locator('#al.on').count(), 'Dentista/1'); await p.evaluate(() => document.querySelector('#al').classList.remove('on')); await p.waitForTimeout(500);
  await p.evaluate(() => plAbrir()); espera('sem conta não ganha o Particular de graça', await p.locator('#sh8.on').count() + '/' + await p.textContent('#pw-ok'), '1/Entrar para contratar'); await foto(p, 'site-particular'); await p.locator('#pw-no').click();
  await p.evaluate(() => go('conta')); await p.waitForTimeout(500); espera('página Conta oferece entrar', await p.locator('#g-in').isVisible(), true); await foto(p, 'site-conta');
  await p.evaluate(() => { closeAll(); P.tema = 'escuro'; savePrefs(); }); espera('tema escuro vale sem conta', await p.evaluate(() => document.documentElement.classList.contains('t-escuro')), true);
  await p.evaluate(() => document.querySelector('#dw [data-sair]').click()); espera('sair avisa que apaga', await p.textContent('#q'), /será apagado/); await p.locator('#q2').click(); await p.waitForTimeout(1500);
  espera('saiu e apagou', await p.locator('#login.on').count() + '/' + await p.evaluate(() => localStorage.getItem('leo-eventos')), '1/null'); await ctx.close(); }
/* 4. link recebido de outra pessoa: não mexe na agenda sem perguntar, e lixo não quebra */
{ const mal = 'j' + Buffer.from(JSON.stringify({ ev: [{ id: 'x1', t: '<img src=x onerror=window.__xss=1>', d: '2026-12-29', h: '09:00', f: '10:00' }], meta: {}, prefs: {} })).toString('base64url');
  const dono = () => { if (!localStorage.getItem('leo-g')) { localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', prov: 'google' })); localStorage.setItem('leo-prefs', JSON.stringify({ gimp: 1 })); localStorage.setItem('leo-eventos', JSON.stringify([{ id: 'a', t: 'Minha', d: '2026-12-29', h: '08:00', f: '09:00' }])); } };
  for (const [bt, fim] of [['#cv-no', '1/0/false'], ['#cv-ok', '2/0/false']]) { const { p, ctx } = await novo('chrome', dono, url + '?usar=1#levar=' + mal); espera('quem tem agenda vê e confirma', await folha(p) + '/' + await nomes(p), /<img src=x.*\/Minha$/); if (bt === '#cv-no') await foto(p, 'dono-link');
    await p.locator(bt).click(); await p.waitForTimeout(700); espera('link de outra pessoa: ' + bt, await p.evaluate(() => ev.length + '/' + cvConta() + '/' + !!window.__xss), fim); await ctx.close(); }
  const q = await novo('chrome', null, url + '?usar=1#levar=zLIXO'); espera('link estragado abre o Léo vazio', await q.p.locator('#home.on').count() + '/' + await nomes(q.p), '1/'); await q.ctx.close();
  const s = await novo('chrome', null, url + '?usar=1&veio=1'); espera('se as anotações se perderem no caminho, avisa', await s.p.textContent('#q'), /não veio junto/); await s.ctx.close(); }
/* 5. excluir sem conta: apaga só este aparelho, sem tentar a nuvem */
{ const { p, ctx } = await novo('chrome', null, url + '?usar=1'); let nuvem = 0; p.on('request', r => { if (/googleapis/.test(r.url())) nuvem++; });
  await p.evaluate(() => { openSheet(false); return putMany([{ id: 'z1', t: 'Teste', d: '2026-12-30', h: '', f: '', ok: false }]); }); await folha(p); await p.locator('#cv-no').click(); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('#s-excluir').click()); await p.waitForTimeout(300);
  await p.locator('#q1').click(); await p.waitForTimeout(2500); espera('excluir sem conta limpa o aparelho e não chama a nuvem', await p.evaluate(() => (localStorage.getItem('leo-eventos') || localStorage.getItem('leo-cv-pend'))) + '/' + nuvem + '/' + await p.locator('#login.on').count(), 'null/0/1'); await ctx.close(); }
/* 6. app das lojas: sem conta continua guardando no aparelho, sem pedir login */
{ const { p, ctx } = await novo('safari', () => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {} }; });
  espera('app: botão da entrada', await p.textContent('#g-sem'), 'Usar sem conta'); await p.evaluate(() => cvEntra()); await p.waitForTimeout(900); await p.locator('#cv-ex button').first().click(); await p.waitForTimeout(900);
  espera('app: marca direto', await nomes(p) + '/' + await p.locator('#sh10.on').count() + '/' + await p.evaluate(() => LEO_NATIVO), 'Dentista/0/true'); await ctx.close(); }
espera('sem erros no console', errs.join(' | '), '');
await browser.close(); srv.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
