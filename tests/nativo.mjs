// Teste do Léo "como app": finge o Capacitor e os plugins nativos (voz e login do Google) num navegador
// para conferir que o JavaScript usa os plugins quando roda no celular.
// Uso: node tests/nativo.mjs   (precisa do Playwright)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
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

// Capacitor de mentira: plataforma, plugins e um registro do que o app chamou.
function falsoCapacitor(plataforma) {
  window.__chamadas = [];
  const anota = (p, m, a) => window.__chamadas.push(p + '.' + m + (a ? ' ' + JSON.stringify(a) : ''));
  const ouvintes = {};
  const SpeechRecognition = {
    checkPermissions: async () => (anota('voz', 'checkPermissions'), { speechRecognition: 'prompt' }),
    requestPermissions: async () => (anota('voz', 'requestPermissions'), { speechRecognition: 'granted' }),
    available: async () => ({ available: true }),
    addListener: async (n, f) => { (ouvintes[n] = ouvintes[n] || []).push(f); return { remove: async () => {} }; },
    start: async o => { anota('voz', 'start', o); const em = (n, d) => (ouvintes[n] || []).forEach(f => f(d));
      setTimeout(() => em('listeningState', { status: 'started' }), 50);
      setTimeout(() => em('partialResults', { matches: ['amanhã 9h'] }), 200);
      setTimeout(() => em('partialResults', { matches: ['amanhã 9h dentista'] }), 400); },
    stop: async () => { anota('voz', 'stop'); (ouvintes.listeningState || []).forEach(f => f({ status: 'stopped' })); },
  };
  const SocialLogin = {
    initialize: async o => anota('google', 'initialize', o),
    getAuthorizationCode: async () => { anota('google', 'getAuthorizationCode'); throw new Error('User is not logged in'); },
    login: async o => (anota('google', 'login', o), { provider: 'google', result: { responseType: 'online', accessToken: { token: 'tok-nativo' }, idToken: 'x', profile: { email: 'ana@exemplo.com', name: 'Ana Souza' } } }),
    logout: async () => anota('google', 'logout'),
  };
  const P = { SpeechRecognition, SocialLogin };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => plataforma, isPluginAvailable: n => n in P, registerPlugin: n => P[n] };
}

(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/`;
  const browser = await chromium.launch();
  for (const plataforma of ['android', 'ios']) {
    console.log('• ' + plataforma);
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage(), errs = [], drive = [];
    await page.addInitScript(falsoCapacitor, plataforma);
    await ctx.route(/accounts\.google\.com/, r => { errs.push('carregou o Google do navegador: ' + r.request().url()); r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }); });
    await ctx.route(/www\.googleapis\.com/, r => { const u = r.request().url(), auth = r.request().headers().authorization; drive.push(auth + ' ' + u.replace(/\?.*/, ''));
      const j = /userinfo/.test(u) ? { email: 'ana@exemplo.com', name: 'Ana Souza' } : /upload/.test(u) ? { id: 'f1' } : { files: [] };
      r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(j) }); });
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await page.goto(url); await page.waitForTimeout(600);
    await page.locator('#g-login').click(); await page.waitForTimeout(500);
    espera('explica a permissão antes do Google', await page.locator('#sh4.on #pch').textContent(), 'Antes de abrir o Google');
    await page.locator('#pc-ok').click(); await page.waitForTimeout(900);
    const ch = await page.evaluate(() => window.__chamadas);
    if (plataforma === 'android') {
      espera('login usa o plugin', ch.filter(c => /^google\.(initialize|login)/.test(c)).length, 2);
      espera('pede o Drive', ch.find(c => /google\.login/.test(c)) || '', /drive\.appdata/);
      espera('entrou na agenda', await page.locator('#home').evaluate(e => e.classList.contains('on')), true);
      await page.waitForTimeout(3000);
      espera('sincroniza com o token do app', drive.filter(d => /tok-nativo/.test(d) && /drive\/v3\/files/.test(d)).length > 0, true);
      espera('nome veio do Google', await page.locator('#nm').textContent(), 'Ana');
      await page.evaluate(() => { G.exp = 0; window.__chamadas.length = 0; ggNatT = 0; ggSync(); }); await page.waitForTimeout(1500);
      const ren = await page.evaluate(() => window.__chamadas);
      espera('renova sozinho quando o acesso vence', ren.find(c => /google\.login/.test(c)) || '', /autoSelectEnabled":true/);
      espera('sem aviso de tocar para sincronizar', await page.locator('#gpill').isHidden(), true);
      if (await page.locator('#gi3').isVisible()) { await page.locator('#gi3').click(); await page.waitForTimeout(400); }
      await page.locator('#add').click(); await page.waitForTimeout(400);
      espera('microfone aparece', await page.locator('#mic').isVisible(), true);
      await page.locator('#mic').click(); await page.waitForTimeout(3600);
      espera('ditado em pt-BR', (await page.evaluate(() => window.__chamadas)).find(c => /voz\.start/.test(c)) || '', /pt-BR/);
      espera('texto ditado', await page.locator('#txt').inputValue(), 'amanhã 9h dentista');
      espera('parou de ouvir', await page.locator('#mic').evaluate(e => e.classList.contains('rec')), false);
    } else {
      espera('iPhone sem ID do cliente iOS avisa', await page.locator('#toast').textContent(), /ainda não está ativado/);
      espera('não chama o SDK sem configurar', ch.filter(c => /^google\./.test(c)).length, 0);
    }
    espera('erros', errs.length ? errs.join(' | ') : '0', '0');
    await ctx.close();
  }
  { // site: o acesso vence e é renovado no próximo toque, sem o aviso "Toque para sincronizar"
    console.log('• site');
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage(), errs = [], drive = [];
    await page.addInitScript(() => {
      localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', name: 'Ana' })); localStorage.setItem('leo-prefs', JSON.stringify({ modo: 'local', gimp: 1, novo: '9' }));
      window.__pedidos = [];
      window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: o => { window.__pedidos.push(o); setTimeout(() => c.callback({ access_token: 'tok-web', expires_in: 3600 }), 50); } }), hasGrantedAllScopes: () => true, revoke: () => {} } } };
    });
    await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
    await ctx.route(/www\.googleapis\.com/, r => { drive.push(r.request().headers().authorization); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(/upload/.test(r.request().url()) ? { id: 'f1' } : { files: [] }) }); });
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await page.goto(url); await page.waitForTimeout(1200);
    espera('sem aviso de tocar para sincronizar', await page.locator('#gpill').isHidden(), true);
    espera('ainda não pediu nada ao Google', await page.evaluate(() => window.__pedidos.length), 0);
    await page.mouse.click(200, 400); await page.waitForTimeout(800);
    espera('renovou no primeiro toque, sem escolher conta', await page.evaluate(() => JSON.stringify(window.__pedidos)), '[{"prompt":"","login_hint":"ana@exemplo.com"}]');
    espera('sincronizou com o token novo', drive.some(d => /tok-web/.test(d)), true);
    espera('erros', errs.length ? errs.join(' | ') : '0', '0');
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo.'); process.exit(falhas ? 1 : 0);
})();
