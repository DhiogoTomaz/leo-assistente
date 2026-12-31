// Excluir a conta. Uso: node tests/teste-excluir.mjs (no /teste/) ou BASE=/ node tests/teste-excluir.mjs (oficial)   (Playwright + Chromium). Sai com código 1 se algo falhar.
// O Google é de mentira, com uma pasta do Léo de verdade na memória: dá para conferir o que sobrou depois de excluir.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url))), SAIDA = path.join(root, 'tests', 'saida'); fs.mkdirSync(SAIDA, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const BASE = process.env.BASE || '/teste/';
let falhas = 0; const espera = (nome, real, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(String(real)) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + (ok ? '' : ': ' + JSON.stringify(real))); if (!ok) falhas++; };
await new Promise(ok => srv.listen(0, ok));
const ori = 'http://127.0.0.1:' + srv.address().port, browser = await chromium.launch(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };

function nativo() {
  window.__ch = []; const pend = new Map([[7, { id: 7 }]]);
  const P = { SocialLogin: { initialize: async () => {}, login: async () => ({ result: { accessToken: { token: 't' } } }), getAuthorizationCode: async () => ({ accessToken: 't' }), logout: async () => { window.__ch.push('logout'); } },
    LocalNotifications: { checkPermissions: async () => ({ display: 'granted' }), requestPermissions: async () => ({ display: 'granted' }), addListener: async () => ({ remove() {} }), getPending: async () => ({ notifications: [...pend.values()] }), cancel: async o => { o.notifications.forEach(n => pend.delete(n.id)); localStorage.setItem('__pend', pend.size); }, schedule: async o => o.notifications.forEach(n => pend.set(n.id, n)) } };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: n => n in P, registerPlugin: n => P[n] };
}
async function abrir({ particular = null, falha = false, app = false, vencido = false } = {}) {
  const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  // dois arquivos: uma duplicata antiga também precisa sumir
  const drive = new Map([['f1', '{"ev":[]}'], ['f2', '{"ev":[]}']]), t = { ctx, drive, falha, erros: [], gravou: 0, revogou: 0 };
  await ctx.route(/accounts\.google\.com|cloudflareinsights/, r => r.fulfill({ status: 200, contentType: 'text/javascript', headers: H, body: '' }));
  await ctx.route(/oauth2\.googleapis\.com\/revoke/, r => { t.revogou++; r.fulfill({ status: 200, headers: H, body: '' }); });
  await ctx.route(/leo-particular\./, r => r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(particular || { particular: false, status: 'nenhuma' }) }));
  await ctx.route(/leo-avisos\./, r => r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: '{"ok":true}' }));
  await ctx.route(/www\.googleapis\.com/, r => { const q = r.request(), u = new URL(q.url()), id = /files\/([^/?]+)/.exec(u.pathname)?.[1], j = (b, s = 200) => r.fulfill({ status: s, contentType: 'application/json', headers: H, body: JSON.stringify(b) });
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
    if (q.method() === 'DELETE') { if (t.falha) return r.abort(); drive.delete(id); return r.fulfill({ status: 204, headers: H }); }
    if (/upload/.test(u.pathname)) { t.gravou++; drive.set(id || 'novo', q.postData() || ''); return j({ id: id || 'novo' }); }
    if (id) return j(JSON.parse(drive.get(id) || '{}'));
    return j({ files: [...drive.keys()].map(id => ({ id })) }); });
  const p = t.p = await ctx.newPage(); p.on('pageerror', e => t.erros.push(e.message)); p.on('console', m => { if (/Content Security Policy/i.test(m.text())) t.erros.push(m.text()); });
  if (app) await p.addInitScript(nativo);
  await p.addInitScript(({ app, vencido }) => {
    if (!app) window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: () => setTimeout(() => c.callback({ access_token: 't2', expires_in: 3600 }), 20) }), hasGrantedAllScopes: () => true, revoke: () => localStorage.setItem('__rev', '1') } } };
    if (localStorage.getItem('__ini')) return; localStorage.setItem('__ini', '1');
    localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', prov: 'google', name: 'Ana' })); localStorage.setItem('leo-prefs', JSON.stringify({ gimp: 1, nome: 'Ana', novo: '9.9', tema: 'claro', agTut: 1 }));
    sessionStorage.setItem('leo-g-tok', JSON.stringify({ tok: 't', exp: Date.now() + (vencido ? -1 : 36e5) })); localStorage.setItem('leo-prova', '{}'); localStorage.setItem('leo-idioma', 'pt');
    localStorage.setItem('leo-eventos', JSON.stringify([{ id: 'e1', t: 'Segredo da Ana', d: '2030-01-10', h: '19:00', f: '19:30', ok: false }]));
  }, { app, vencido });
  await p.goto(ori + BASE); await p.waitForFunction(() => document.querySelector('#home').classList.contains('on')); await p.waitForTimeout(1500);
  await p.evaluate(() => go('conta')); await p.waitForTimeout(500); await p.locator('#s-excluir').scrollIntoViewIfNeeded(); return t;
}
const pergunta = async t => { await t.p.locator('#s-excluir').click(); await t.p.waitForFunction(() => document.querySelector('#sh2').classList.contains('on')); await t.p.waitForTimeout(400); return t.p.locator('#q').textContent(); };
const saiu = t => t.p.waitForFunction(() => document.querySelector('#login').classList.contains('on') && !localStorage.getItem('leo-g'), null, { timeout: 12000 });
const sobrou = t => t.p.evaluate(() => JSON.stringify({ ...localStorage }));

console.log('Site');
{ const t = await abrir(); await t.p.screenshot({ path: path.join(SAIDA, 'excluir-conta.png') });
  espera('diz o que será apagado', await pergunta(t), /serão apagados do seu Google Drive e deste aparelho\. Isso não pode ser desfeito\.$/); await t.p.screenshot({ path: path.join(SAIDA, 'excluir-pergunta.png') });
  await t.p.locator('#q3').click(); await t.p.waitForTimeout(300); espera('cancelar não apaga nada', t.drive.size, 2);
  await pergunta(t); await t.p.evaluate(() => { ggDirty(); }); await t.p.locator('#q1').click(); await saiu(t); await t.p.waitForTimeout(900);
  espera('avisa que excluiu', await t.p.locator('#toast').textContent(), 'Sua conta do Léo foi excluída.'); await t.p.screenshot({ path: path.join(SAIDA, 'excluir-pronto.png') });
  await t.p.waitForTimeout(3000); espera('nuvem vazia, e nada volta', t.drive.size, 0);
  const s = await sobrou(t); espera('nada da pessoa neste aparelho', /Segredo|ana@|leo-prova/.test(s), false); espera('o idioma escolhido fica', s, /leo-idioma/); espera('tirou o acesso ao Google', s, /__rev/);
  espera('sem erros', t.erros.join(' | '), ''); await t.ctx.close(); }
console.log('Falhas e casos especiais');
{ const t = await abrir({ falha: true }); await pergunta(t); await t.p.locator('#q1').click(); await t.p.waitForFunction(() => /nada foi excluído/.test(document.querySelector('#toast').textContent));
  espera('sem internet, a agenda continua aqui', await sobrou(t), /Segredo da Ana/); t.falha = false; await pergunta(t); await t.p.locator('#q1').click(); await saiu(t); espera('e dá para tentar de novo', t.drive.size, 0); await t.ctx.close(); }
{ const t = await abrir({ particular: { particular: true, status: 'active', plano: 'mensal', fim: Date.now() + 1e9 } }); espera('quem assina é avisado da cobrança', await pergunta(t), /cobrança continua/); await t.p.screenshot({ path: path.join(SAIDA, 'excluir-assinante.png') });
  await t.p.locator('#q1').click(); await t.p.waitForTimeout(400); espera('leva para a assinatura', await t.p.locator('#pg-part').evaluate(e => e.classList.contains('on')), true); espera('sem apagar', t.drive.size, 2);
  await t.p.evaluate(() => back()); await t.p.waitForTimeout(400); await pergunta(t); await t.p.locator('#q2').click(); await saiu(t); espera('mas pode excluir mesmo assim', t.drive.size, 0); await t.ctx.close(); }
{ const t = await abrir({ vencido: true }); await pergunta(t); await t.p.locator('#q1').click(); await saiu(t); espera('acesso vencido: confirma a conta e exclui', t.drive.size, 0); await t.ctx.close(); }
console.log('App das lojas');
{ const t = await abrir({ app: true }); await pergunta(t); await t.p.locator('#q1').click(); await saiu(t); espera('nuvem vazia', t.drive.size, 0); espera('tirou o acesso ao Google', t.revogou, 1); espera('lembretes do sistema cancelados', JSON.parse(await sobrou(t)).__pend, '0'); espera('sem erros', t.erros.join(' | '), ''); await t.ctx.close(); }
{ const c = await browser.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); const r = await p.goto(ori + BASE + 'excluir-conta/'); espera('página de exclusão abre sem login', r.status(), 200); await p.screenshot({ path: path.join(SAIDA, 'excluir-pagina.png'), fullPage: true }); espera('sem rolagem lateral', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true); await c.close(); }
await browser.close(); srv.close(); console.log(falhas ? falhas + ' falha(s)' : 'Tudo certo'); process.exit(falhas ? 1 : 0);
