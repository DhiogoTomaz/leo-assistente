// Teste no navegador: percorre as telas do Léo como uma pessoa faria, online e offline.
// Uso: node tests/navegador.mjs   (precisa do Playwright: npx playwright install chromium)
// Falha (código 1) se aparecer erro no console, bloqueio da política de segurança ou um resultado inesperado.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url))), out = 'nav';
const SAIDA = path.join(root, 'tests', 'saida'); fs.mkdirSync(SAIDA, { recursive: true });
let falhas = 0; const espera = (nome, real, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(real) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + ': ' + real); if (!ok) falhas++; };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end('404'); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
const ICS = `BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:abc1\r\nSUMMARY:Reunião <img src=x onerror=alert(1)>\r\nDTSTART:20261215T140000\r\nDTEND:20261215T150000\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nUID:abc2\r\nSUMMARY:Feriado\\, praia\r\nDTSTART;VALUE=DATE:20261225\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`;

// Google falso: login por janela e Drive em memória (pasta de dados do app)
const falsoGoogle = () => {
  window.__pedidos = [];
  window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: o => { window.__pedidos.push(o); setTimeout(() => c.callback({ access_token: 'tok-web', expires_in: 3600 }), 50); } }), hasGrantedAllScopes: () => true, revoke: () => {} } } };
};
const driveFalso = (ctx, nuvem) => ctx.route(/www\.googleapis\.com/, async r => {
  const u = r.request().url(), m = r.request().method(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
  let j = {};
  if (/userinfo/.test(u)) j = { email: 'ana@exemplo.com', name: 'Ana Souza' };
  else if (/upload\/drive\/v3\/files\/f1/.test(u)) { nuvem.arq = JSON.parse(r.request().postData()); j = { id: 'f1' }; }
  else if (/upload\/drive\/v3\/files/.test(u)) { const b = r.request().postData(); nuvem.arq = JSON.parse(b.split('\r\n\r\n')[2].split('\r\n--')[0]); j = { id: 'f1' }; }
  else if (/files\/f1\?alt=media/.test(u)) j = nuvem.arq;
  else if (/drive\/v3\/files/.test(u)) j = { files: nuvem.arq ? [{ id: 'f1' }] : [] };
  r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(j) });
});

(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: false });
  const page = await ctx.newPage();
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', e => console.error('CSP bloqueou: ' + e.violatedDirective + ' ' + e.blockedURI)));
  await page.clock.setFixedTime(new Date('2026-12-09T10:00:00'));
  await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' })); // o Google de verdade não carrega no teste
  await page.addInitScript(falsoGoogle); const nuvem = {}; await driveFalso(ctx, nuvem);
  const errs = [], log = m => console.log('•', m);
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' || /Content Security Policy|Refused/.test(m.text())) errs.push('console: ' + m.text()); });
  page.on('dialog', d => { errs.push('DIALOG: ' + d.message()); d.dismiss(); });
  page.on('requestfailed', r => { if (!/accounts\.google\.com|googleapis/.test(r.url())) errs.push('reqfail: ' + r.url()); });
  const shot = n => page.screenshot({ path: path.join(SAIDA, `${out}-${n}.png`) });
  const click = async s => { await page.locator(s).first().click(); await page.waitForTimeout(350); };
  const go = async p => { await page.evaluate(p => { const b = document.querySelector(`#dw [data-go="${p}"]`); document.querySelector('#menu').click(); b.click(); }, p); await page.waitForTimeout(500); };
  const back = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(400); };

  await page.goto(url); await page.waitForTimeout(800);
  log('login'); await shot('01-login');
  espera('sem opção de usar sem conta', await page.locator('#loc, #nmq').count(), 0);
  espera('sem aviso de migração quando não há dados', await page.locator('#lg-mig').isHidden(), true);
  await click('#g-login'); espera('explica a permissão do Drive', await page.locator('#sh4.on #pc-l li').count(), 3); await shot('01b-permissao');
  await click('#pc-ok'); await page.waitForTimeout(3000);
  espera('entrou com o Google', await page.locator('#home.on').count(), 1);
  espera('criou o arquivo na pasta do app', !!(nuvem.arq && nuvem.arq.app === 'leo'), true);
  await page.evaluate(() => { P.nome = 'Ana <b>Teste</b>'; savePrefs(true); });
  if (await page.locator('#sh3.on').count()) { log('aviso de importar abriu'); await click('#gi3'); }
  log('home dia'); await shot('02-home');
  // Léo organiza
  await click('#add'); await page.fill('#txt', 'amanhã 9h dentista e sexta 14h pagar boleto até 15h'); await click('#ai');
  espera('Léo organiza', await page.locator('#toast').textContent(), '2 compromissos marcados');
  // Detalhado
  await click('#add'); await click('#mode button[data-m="m"]'); await page.fill('#txt', 'Treino <script>x</script>');
  for (let i = 0; i < 6 && await page.locator('#go2').isVisible(); i++) { await click('#go2'); }
  await page.evaluate(() => { const t = document.querySelector('#tm'); t.value = '18:00'; t.dispatchEvent(new Event('input')); }); await click('#ok');
  espera('compromisso detalhado', await page.locator('#toast').textContent(), 'Compromisso marcado'); await shot('03-dia');
  // Editar o compromisso de hoje
  await page.locator('#list .blk', { hasText: 'Treino' }).first().click(); await page.waitForTimeout(400);
  await page.fill('#txt', 'Treino forte'); await click('#ok'); espera('editar', await page.locator('#toast').textContent(), 'Compromisso atualizado');
  for (const v of ['semana', 'mes', 'ano', 'dia']) { await click(`#vw button[data-v="${v}"]`); await shot('04-' + v); }
  await click('#nxp'); await click('#pv'); await click('#hj');
  // Tarefas
  await go('tar'); await page.fill('#tar-b input[type=text]', 'Trabalho de história'); await click('#tar-b .btn.pri');
  await page.locator('#tar-b .tk-c').first().click(); await page.waitForTimeout(600); await shot('05-tarefas'); await back();
  // Metas (plano local)
  await go('metas'); await page.fill('#metas-b textarea', 'Correr 5 km até março, 3 vezes por semana à noite'); await click('#metas-b .btn.pri');
  await page.waitForTimeout(400); await click('#metas-b .btn.pri'); await page.waitForTimeout(500);
  espera('metas', await page.locator('#toast').textContent(), /^Pronto! 3 sessões/); await page.waitForSelector('#sh9.on'); await shot('06-metas'); await back(); // fecha o cartão da meta
  await back();
  // Sono
  await go('sono'); await page.fill('#sh-a', '22:30'); await page.fill('#sh-b', '06:30'); await click('#sh-ok');
  espera('sono', await page.locator('#toast').textContent(), 'Horário de sono salvo: 8h por noite'); await page.fill('#sl-a', '23:00'); await page.fill('#sl-b', '07:00'); await click('#sl-q button[data-v="3"]'); await click('#sl-ok');
  await page.fill('#cy-w', '07:00'); await page.locator('#cy-w').dispatchEvent('input'); await shot('07-sono'); await back();
  // Otimizar
  await go('otim'); await shot('08-otim'); const sg = page.locator('#otim-b .sg .btn').first(); if (await sg.count()) { await sg.click(); await page.waitForTimeout(500); } await back();
  // Configurações
  await go('cfg'); await click('#s-tema button[data-v="claro"]'); await click('#s-cor button[data-v="azul"]'); await page.check('#s-anim');
  await page.selectOption('#s-ant', '30'); await shot('09-cfg'); await click('#s-tema button[data-v="escuro"]'); await back();
  // Conta + importar .ics
  await go('conta'); await shot('10-conta'); await click('#s-gimp');
  await page.setInputFiles('#icsf', { name: 'a.ics', mimeType: 'text/calendar', buffer: Buffer.from(ICS) }); await page.waitForTimeout(700);
  espera('importar .ics', await page.locator('#toast').textContent(), '2 compromissos importados');
  // Foto de perfil
  await page.setInputFiles('#s-fotof', path.join(root, 'icons/icon-192.png')); await page.waitForTimeout(700);
  espera('foto de perfil', await page.locator('#toast').textContent(), 'Foto atualizada'); await back();
  for (const p of ['novo', 'sobre']) { await go(p); await back(); }
  // Termos, Privacidade e Nuvem ficam dentro de Sobre desde a 3.19
  for (const p of ['termos', 'priv', 'nuvem']) { await go('sobre'); await click(`.pg.on [data-go="${p}"]`); await page.waitForTimeout(400); await back(); await back(); }
  // Apagar um compromisso
  await click('#bt'); await click('#nxp');  await page.evaluate(() => { const s = [...document.querySelectorAll('#list .blk')].find(b => /Treino/.test(b.textContent)); s && s.click(); }); await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelector('#dl').click()); await page.waitForTimeout(300); await click('#q1'); espera('apagar', String(await page.evaluate(() => JSON.parse(localStorage.getItem('leo-eventos')).some(e => /Treino/.test(e.t)))), 'false');
  // Lembrete
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', e => console.error('CSP bloqueou: ' + e.violatedDirective + ' ' + e.blockedURI)));
  await page.clock.setFixedTime(new Date('2026-12-10T08:50:00')); await page.evaluate(() => typeof lembrar === 'function' && lembrar());
  espera('lembrete', await page.locator('#alt').textContent(), 'Dentista');
  await shot('11-final');
  const state = await page.evaluate(() => { const o = {}; for (const k of Object.keys(localStorage).sort()) o[k] = localStorage.getItem(k); return o; });
  // Offline
  await page.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready); await page.waitForTimeout(1500);
  await page.reload(); await page.waitForTimeout(1200);
  await ctx.setOffline(true); await page.reload(); await page.waitForTimeout(1500);
  espera('offline abre a agenda', await page.locator('#home.on').count(), 1);
  espera('offline carrega CSS e JS', await page.evaluate(() => document.styleSheets.length + '/' + typeof render), '2/function'); await shot('12-offline');
  await ctx.setOffline(false);
  fs.writeFileSync(path.join(SAIDA, `${out}-dados.json`), JSON.stringify(state, null, 1));
  espera('erros no console', errs.length, 0); errs.forEach(e => console.log('     ' + e));
  await browser.close(); srv.close();
  if (falhas) { console.log(falhas + ' verificação(ões) falharam'); process.exit(1); } else console.log('Tudo certo.');
})().catch(e => { console.error('FALHOU:', e); process.exit(1); });

