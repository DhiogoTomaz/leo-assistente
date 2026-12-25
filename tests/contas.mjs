// Teste das contas: login obrigatório, migração de quem usava sem conta, login com Microsoft (OneDrive),
// sair e o layout no computador. Google e Microsoft são falsos (respostas prontas), nada sai da máquina.
// Uso: node tests/contas.mjs   (precisa do Playwright)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const SAIDA = path.join(root, 'tests', 'saida'); fs.mkdirSync(SAIDA, { recursive: true });
let falhas = 0; const espera = (nome, real, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(real) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + ': ' + real); if (!ok) falhas++; };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const MS_ID = '11111111-2222-3333-4444-555555555555';
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end('404'); }
  let corpo = fs.readFileSync(f);
  if (p === '/js/microsoft.js') corpo = corpo.toString().replace("const MS_ID='';", `const MS_ID='${MS_ID}';`); // liga a Microsoft só no teste
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(corpo);
});
const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
const json = (r, j, status = 200) => r.fulfill({ status, contentType: 'application/json', headers: H, body: JSON.stringify(j) });
const falsoGoogle = () => { window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: () => setTimeout(() => c.callback({ access_token: 'tok-g', expires_in: 3600 }), 50) }), hasGrantedAllScopes: () => true, revoke: () => {} } } }; };
const evento = (id, t) => ({ id, t, d: '2026-12-10', h: '09:00', f: '10:00' });

(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/`;
  const browser = await chromium.launch();

  { console.log('• quem usava sem conta entra com o Google e não perde nada');
    const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: 390, height: 844 } }), page = await ctx.newPage(), errs = [];
    const nuvem = { arq: { app: 'leo', v: 1, ev: [evento('nuvem1', 'Reunião da conta')], meta: { tasks: [{ id: 't1', t: 'Tarefa da conta', ok: false }] }, prefs: {} } };
    await page.addInitScript(e => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1);
      localStorage.setItem('leo-eventos', JSON.stringify([e])); localStorage.setItem('leo-prefs', JSON.stringify({ modo: 'local', nome: 'Ana', gimp: 1, novo: '9' })); }, evento('local1', 'Dentista deste aparelho'));
    await page.addInitScript(falsoGoogle);
    await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
    await ctx.route(/www\.googleapis\.com/, r => { const u = r.request().url();
      if (/userinfo/.test(u)) return json(r, { email: 'ana@exemplo.com', name: 'Ana Souza' });
      if (/upload/.test(u)) { nuvem.arq = JSON.parse(r.request().postData()); return json(r, { id: 'f1' }); }
      if (/alt=media/.test(u)) return json(r, nuvem.arq);
      return json(r, { files: [{ id: 'f1' }] }); });
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await page.goto(url); await page.waitForTimeout(800);
    espera('pede login mesmo com dados antigos', await page.locator('#login.on').count(), 1);
    espera('avisa que a agenda deste aparelho vai junto', await page.locator('#lg-mig').isVisible(), true);
    await page.screenshot({ path: path.join(SAIDA, 'contas-01-migracao.png') });
    await page.locator('#g-login').click(); await page.waitForTimeout(400); await page.locator('#pc-ok').click(); await page.waitForTimeout(3500);
    espera('entrou', await page.locator('#home.on').count(), 1);
    const nomes = (nuvem.arq.ev || []).map(e => e.t).sort().join(' + ');
    espera('a conta ficou com as duas agendas', nomes, 'Dentista deste aparelho + Reunião da conta');
    espera('tarefa da conta veio para o aparelho', await page.evaluate(() => (meta.tasks || []).map(t => t.t).join()), 'Tarefa da conta');
    espera('sem mudanças esperando envio', await page.evaluate(() => localStorage.getItem('leo-g-pend')), null);
    // sair limpa o aparelho e volta para o login
    await page.evaluate(() => document.querySelector('#dw [data-sair]').click()); await page.waitForTimeout(300);
    await page.locator('#q1').click(); await page.waitForTimeout(1500);
    espera('saiu para o login', await page.locator('#login.on').count(), 1);
    espera('apagou a agenda deste aparelho', await page.evaluate(() => localStorage.getItem('leo-eventos')), null);
    espera('sem aviso de migração depois de sair', await page.locator('#lg-mig').isHidden(), true);
    // no site, a tela de entrada é sempre clara, mesmo com o celular no escuro; depois do login vale o tema da pessoa
    await page.emulateMedia({ colorScheme: 'dark' });
    const esquema = () => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
    await page.reload(); await page.waitForTimeout(800);
    espera('entrada clara com o aparelho no escuro', await esquema(), 'light');
    espera('conta nova começa no tema claro e laranja', await page.evaluate(() => P.tema + ' ' + P.cor), 'claro laranja');
    await page.evaluate(() => { G.email = 'ana@exemplo.com'; P.tema = 'escuro'; savePrefs(); });
    espera('com conta, vale o tema escolhido', await esquema(), 'dark');
    await page.evaluate(() => { G = {}; applyPrefs(); });
    espera('sem conta, volta a ser clara', await esquema(), 'light');
    espera('erros', errs.length ? errs.join(' | ') : '0', '0'); await ctx.close();
  }

  { console.log('• login com Microsoft (OneDrive, pasta do app)');
    const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: 1440, height: 900 } }), page = await ctx.newPage(), errs = [], graph = [];
    let arq = null, tokenPedido = '';
    await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
    await ctx.route(/login\.microsoftonline\.com/, async r => { const u = new URL(r.request().url());
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
      if (/authorize/.test(u.pathname)) { // a Microsoft devolve para ms.html com o código
        espera('pede só a pasta do app', u.searchParams.get('scope'), /Files\.ReadWrite\.AppFolder/);
        espera('não pede o OneDrive inteiro', /Files\.ReadWrite(\.All)?( |$)/.test(u.searchParams.get('scope')), false);
        espera('usa PKCE', u.searchParams.get('code_challenge_method'), 'S256');
        return r.fulfill({ status: 302, headers: { location: u.searchParams.get('redirect_uri') + '?code=cod123&state=' + u.searchParams.get('state') } }); }
      tokenPedido = r.request().postData() || '';
      return json(r, { access_token: 'tok-ms', refresh_token: 'ren-ms', expires_in: 3600 }); });
    await ctx.route(/graph\.microsoft\.com/, r => { const u = r.request().url(), m = r.request().method(); graph.push(m + ' ' + u.replace(/\?.*/, ''));
      if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
      if (/\/me$|\/me\?/.test(u)) return json(r, { displayName: 'Ana Lima', mail: 'ana@outlook.com' });
      if (m === 'PUT') { arq = JSON.parse(r.request().postData()); return json(r, { id: 'x' }, 201); }
      return arq ? json(r, arq) : json(r, { error: { code: 'itemNotFound' } }, 404); });
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push('console: ' + m.text()); });
    await page.goto(url); await page.waitForTimeout(800);
    espera('botão da Microsoft aparece', await page.locator('#ms-login').isVisible(), true);
    await page.screenshot({ path: path.join(SAIDA, 'contas-02-login-computador.png') });
    await page.locator('#ms-login').click(); await page.waitForTimeout(400);
    espera('explica a pasta do OneDrive', await page.locator('#pc-p').textContent(), /pasta do aplicativo/);
    const janela = ctx.waitForEvent('page'); await page.locator('#pc-ok').click(); const pop = await janela;
    await pop.waitForEvent('close', { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(2500);
    espera('trocou o código com o verificador PKCE', /code_verifier=/.test(tokenPedido) && /code=cod123/.test(tokenPedido), true);
    espera('entrou', await page.locator('#home.on').count(), 1);
    espera('conta Microsoft', await page.evaluate(() => G.prov + ' ' + G.email), 'microsoft ana@outlook.com');
    espera('gravou leo.json na pasta do app', graph.some(g => /PUT .*special\/approot:\/leo\.json:\/content/.test(g)), true);
    espera('mostra OneDrive no menu', await page.locator('#dwm').textContent(), 'OneDrive, sincronizada');
    espera('menu fixo no computador', await page.locator('#dw .drawer').isVisible(), true);
    espera('sem botão de menu no computador', await page.locator('#menu').isVisible(), false);
    await page.screenshot({ path: path.join(SAIDA, 'contas-03-computador.png') });
    espera('painel lateral aparece na tela larga', await page.locator('#painel').isVisible(), true);
    const alvo = await page.evaluate(() => { const b = [...document.querySelectorAll('#pn-cal .pn-d')].find(x => x.textContent === '15'); b.click(); return pnMes.slice(0, 8) + '15'; }); await page.waitForTimeout(500);
    espera('mini calendário abre o dia', await page.evaluate(() => sel), alvo);
    await page.evaluate(() => go('dash')); await page.waitForTimeout(600);
    espera('dashboard mostra 3 anéis e 5 cartões (3.15: + Dias fechados)', await page.locator('#dash-b .rg').count() + '/' + await page.locator('#dash-b .db-c').count(), '3/5');
    await page.screenshot({ path: path.join(SAIDA, 'contas-03b-dashboard.png') }); await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    // agenda interativa: arrastar muda o horário, a alça muda a duração, dois cliques no vazio cria
    await page.evaluate(async () => { closeAll(); await put({ id: 'arr1', t: 'Arrastar teste', d: sel, h: '10:00', f: '11:00', ok: false }); setView('dia'); $('#list').scrollTop = 9 * HH; }); await page.waitForTimeout(700);
    const bl = page.locator('#list .blk', { hasText: 'Arrastar teste' }); const bb = await bl.boundingBox();
    await page.mouse.move(bb.x + 60, bb.y + 12); await page.mouse.down(); for (let k = 1; k <= 8; k++) { await page.mouse.move(bb.x + 60, bb.y + 12 + k * 14); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(500);
    espera('arrastar muda o horário', await page.evaluate(() => { const e = ev.find(x => x.id === 'arr1'); return e.h + '-' + e.f; }), '12:00-13:00');
    espera('arrastar não abre a edição', await page.evaluate(() => $('#sh').classList.contains('on')), false);
    const rz = await page.locator('#list .blk', { hasText: 'Arrastar teste' }).locator('.rz').boundingBox();
    await page.mouse.move(rz.x + rz.width / 2, rz.y + 6); await page.mouse.down(); for (let k = 1; k <= 4; k++) { await page.mouse.move(rz.x + rz.width / 2, rz.y + 6 + k * 14); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(500);
    espera('a alça muda a duração', await page.evaluate(() => ev.find(x => x.id === 'arr1').f), '14:00');
    await page.evaluate(() => { ev = ev.filter(x => x.id !== 'arr1'); render(); });
    // acesso vence: renova sozinho com o token de renovação, sem janela
    tokenPedido = ''; await page.evaluate(() => { G.exp = 0; ggNatT = 0; ggSync(); }); await page.waitForTimeout(1500);
    espera('renovou sozinho', /grant_type=refresh_token/.test(tokenPedido) && /refresh_token=ren-ms/.test(tokenPedido), true);
    if (await page.locator('#sh3.on').count()) { await page.locator('#gi3').click(); await page.waitForTimeout(400); }
    await page.locator('#dw-add').click(); await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(SAIDA, 'contas-04-novo-computador.png') }); await page.keyboard.press('Escape');
    await page.evaluate(() => go('nuvem')); await page.waitForTimeout(600);
    espera('página explica o Drive', await page.locator('#pg-nuvem').textContent(), /drive\.appdata/);
    await page.screenshot({ path: path.join(SAIDA, 'contas-05-onde-ficam.png') });
    espera('erros', errs.length ? errs.join(' | ') : '0', '0'); await ctx.close();
  }

  await browser.close(); srv.close();
  if (falhas) { console.log(falhas + ' verificação(ões) falharam'); process.exit(1); } else console.log('Tudo certo.');
})().catch(e => { console.error('FALHOU:', e); process.exit(1); });
