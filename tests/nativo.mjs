// Teste do Léo "como app": finge o Capacitor e os plugins nativos (voz, login do Google, notificações e App) num navegador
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
function falsoCapacitor(arg) {
  const plataforma = typeof arg === 'string' ? arg : arg.plataforma, opc = typeof arg === 'string' ? {} : arg;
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
  // Notificações do sistema: guarda as agendadas como o iPhone guardaria (no máximo 64).
  const ln = window.__ln = { perm: opc.perm || 'prompt', pend: new Map(), agendou: 0, cancelou: 0, pedidos: 0 };
  const em = window.__emite = (n, d) => (ouvintes[n] || []).forEach(f => f(d));
  const LocalNotifications = {
    checkPermissions: async () => ({ display: ln.perm }),
    requestPermissions: async () => { ln.pedidos++; ln.perm = 'granted'; return { display: ln.perm }; },
    getPending: async () => ({ notifications: [...ln.pend.values()].map(n => ({ id: n.id, title: n.title, body: n.body, schedule: n.schedule, extra: n.extra })) }),
    cancel: async o => { for (const n of o.notifications) { ln.pend.delete(n.id); ln.cancelou++; } },
    schedule: async o => { if (ln.perm !== 'granted') throw new Error('agendou sem permissão');
      for (const n of o.notifications) { if (!Number.isInteger(n.id) || n.id < 1 || n.id > 2147483647) throw new Error('id inválido ' + n.id); ln.pend.set(n.id, n); ln.agendou++; }
      if (ln.pend.size > 64) throw new Error('passou de 64 pendentes: ' + ln.pend.size);
      return { notifications: o.notifications.map(n => ({ id: n.id })) }; },
    addListener: async (n, f) => { (ouvintes[n] = ouvintes[n] || []).push(f); return { remove: async () => {} }; },
  };
  const App = {
    getLaunchUrl: async () => (opc.link ? { url: opc.link } : {}),
    // no iPhone o link que abriu o app chega duas vezes: em getLaunchUrl e no appUrlOpen guardado até alguém ouvir
    addListener: async (n, f) => { (ouvintes[n] = ouvintes[n] || []).push(f); if (n === 'appUrlOpen' && opc.link) setTimeout(() => f({ url: opc.link }), 0); return { remove: async () => {} }; },
    minimizeApp: async () => anota('app', 'minimizeApp'),
  };
  const P = { SpeechRecognition, SocialLogin, LocalNotifications, App };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => plataforma, isPluginAvailable: n => n in P, registerPlugin: n => P[n] };
}

(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/`;
  const browser = await chromium.launch();
  for (const plataforma of ['android', 'ios']) {
    console.log('• ' + plataforma);
    const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: 390, height: 844 } });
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
  // Lembretes como notificações do sistema, atalhos do ícone (links leo://) e toque na notificação.
  for (const plataforma of ['ios', 'android']) {
    console.log('• ' + plataforma + ': lembretes e atalhos');
    const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage(), errs = [];
    await page.addInitScript(falsoCapacitor, { plataforma, link: plataforma === 'ios' ? 'leo://falar' : '' });
    await page.addInitScript(() => {
      localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', name: 'Ana' })); localStorage.setItem('leo-prefs', JSON.stringify({ modo: 'local', gimp: 1, novo: '9', nome: 'Ana' }));
      const d = new Date(), k = n => { const x = new Date(d); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
      localStorage.setItem('leo-eventos', JSON.stringify([{ id: 'e1', t: '🏫 Prova', d: k(1), h: '09:00', f: '10:00' }, { id: 'e2', t: 'Dentista', d: k(3), h: '14:30', f: '15:00' }]));
    });
    await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
    await ctx.route(/www\.googleapis\.com/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(/upload/.test(r.request().url()) ? { id: 'f1' } : { files: [] }) }));
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await page.goto(url); await page.waitForTimeout(2600);
    const ln = () => page.evaluate(() => ({ ...window.__ln, pend: [...window.__ln.pend.values()] }));
    if (plataforma === 'ios') { // aberto pelo atalho "Falar com o Léo" com o app fechado
      espera('atalho abre o novo compromisso', await page.locator('#sh').evaluate(e => e.classList.contains('on')), true);
      espera('atalho já começa a ouvir (uma vez só)', (await page.evaluate(() => window.__chamadas)).filter(c => /voz\.start/.test(c)).length, 1);
      await page.waitForTimeout(3600);
      espera('texto ditado pelo atalho', await page.locator('#txt').inputValue(), 'amanhã 9h dentista');
      await page.evaluate(() => window.__emite('appUrlOpen', { url: 'leo://hoje' })); await page.waitForTimeout(400);
      espera('leo://hoje fecha a folha', await page.locator('#sh').evaluate(e => e.classList.contains('on')), false);
    }
    espera('não agenda sem permissão', (await ln()).agendou, 0);
    espera('não pede permissão sozinho', (await ln()).pedidos, 0);
    await page.evaluate(() => go('cfg')); await page.waitForTimeout(400);
    espera('texto da permissão', await page.locator('#s-permt').textContent(), 'Toque para permitir');
    espera('rótulo sem "navegador"', await page.locator('#s-perm span').evaluate(e => e.firstChild.nodeValue), 'Notificações');
    await page.locator('#s-perm').click(); await page.waitForTimeout(800);
    espera('pediu a permissão', (await ln()).pedidos, 1);
    espera('permissão concedida', await page.locator('#s-permt').textContent(), 'Permitidas');
    let s = await ln();
    const dorme = s.pend.filter(n => /desacelerar/.test(n.title)).length, prova = s.pend.find(n => /Prova/.test(n.title));
    espera('agendou os avisos de dormir da semana', dorme >= 7 && dorme <= 8, true);
    const fech = s.pend.filter(n => /fechar o dia/.test(n.title));
    espera('agendou o convite para fechar o dia (21h)', fech.length >= 7 && fech.length <= 8 && fech.every(n => new Date(n.schedule.at).getHours() === 21 && n.extra.fech === 1), true);
    espera('agendou a prova 15 min antes', prova ? new Date(prova.schedule.at).getHours() + ':' + new Date(prova.schedule.at).getMinutes() + ' ' + prova.body : '-', '8:45 Começa em 15 min, às 09:00');
    espera('sem alarme exato (Android)', s.pend.every(n => n.isExactNotification === false && n.schedule.allowWhileIdle === true), true);
    espera('título sem emoji', prova ? prova.title : '-', 'Léo: Prova');
    espera('nada no passado', s.pend.every(n => new Date(n.schedule.at).getTime() > Date.now()), true);
    const ag0 = s.agendou, total0 = s.pend.length;
    await page.evaluate(() => { render(); render(); savePrefs(false); }); await page.waitForTimeout(1900);
    espera('sem mudança, não refaz', (await ln()).agendou, ag0);
    await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 2); put({ id: 'e3', t: 'Treino', d: ymd(d), h: '18:00', f: '19:00' }); }); await page.waitForTimeout(1900);
    s = await ln();
    espera('novo compromisso: agenda só ele', s.agendou - ag0, 1);
    espera('novo compromisso: total', s.pend.length, total0 + 1);
    await page.evaluate(() => del('e2')); await page.waitForTimeout(1900);
    s = await ln();
    espera('apagar: cancela o aviso', s.pend.some(n => /Dentista/.test(n.title)), false);
    await page.evaluate(() => { P.ant = 30; savePrefs(true); }); await page.waitForTimeout(1900);
    s = await ln();
    espera('mudar a antecedência remarca', (s.pend.find(n => /Treino/.test(n.title)) || {}).body, 'Começa em 30 min, às 18:00');
    /* aviso próprio: 1 hora antes, na hora e 1 dia antes de um compromisso da semana que vem */
    await page.evaluate(() => { const dia = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); }; put({ id: 'a1', t: 'Prova oral', d: dia(3), h: '10:00', f: '', av: 60 }); put({ id: 'a2', t: 'Vitamina', d: dia(3), h: '14:00', f: '', av: 0 }); put({ id: 'a3', t: 'Viagem', d: dia(8), h: '09:00', f: '', av: 2880 }); put({ id: 'a4', t: 'Longe', d: dia(9), h: '09:00', f: '' }); }); await page.waitForTimeout(1900);
    s = await ln();
    const avs = n => { const x = s.pend.find(p => p.title === 'Léo: ' + n); return x ? new Date(x.schedule.at).getHours() + 'h ' + x.body : '-'; };
    espera('aviso próprio de 1 hora', avs('Prova oral'), '9h Começa em 1h, às 10:00');
    espera('aviso próprio na hora', avs('Vitamina'), '14h Começa agora');
    espera('aviso de 2 dias antes, compromisso daqui a 8 dias', avs('Viagem'), '9h Começa em 2 dias, às 09:00');
    espera('sem aviso próprio, só a semana', avs('Longe'), '-');
    await page.evaluate(() => { for (const i of ['a1', 'a2', 'a3', 'a4']) del(i); }); await page.waitForTimeout(1900);
    await page.evaluate(() => { for (let i = 0; i < 12; i++) put({ id: 'r' + i, t: 'Aula ' + i, d: ymd(new Date()), h: String(i + 8).padStart(2, '0') + ':59', f: String(i + 9).padStart(2, '0') + ':30', w: [0, 1, 2, 3, 4, 5, 6] }); }); await page.waitForTimeout(2200);
    s = await ln();
    espera('limite do iPhone (até 60)', s.pend.length, 60);
    espera('mantém os mais próximos', Math.max(...s.pend.map(n => new Date(n.schedule.at).getTime())) < Date.now() + 8 * 864e5, true);
    await page.evaluate(() => { P.lem = false; savePrefs(true); }); await page.waitForTimeout(1900);
    espera('lembretes desligados: cancela tudo', (await ln()).pend.length, 0);
    await page.evaluate(() => { P.lem = true; savePrefs(true); }); await page.waitForTimeout(1900);
    espera('religados: agenda de novo', (await ln()).pend.length, 60);
    // o aviso dentro do Léo não repete o que o sistema já vai mostrar
    espera('sem aviso duplicado no app', await page.evaluate(() => [...window.__ln.pend.values()].every(n => [...fired].some(k => k.startsWith(n.extra.d + '|' + n.title.slice(5) + '|')))), true);
    // tocar na notificação abre o dia certo
    await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 3); window.__emite('localNotificationActionPerformed', { actionId: 'tap', notification: { id: 1, extra: { d: ymd(d), sono: 0 } } }); }); await page.waitForTimeout(500);
    espera('toque abre o dia do compromisso', await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 3); return sel === ymd(d) && view === 'dia' && !stack.length; }), true);
    await page.evaluate(() => window.__emite('localNotificationActionPerformed', { actionId: 'tap', notification: { id: 2, extra: { d: ymd(new Date()), sono: 1 } } })); await page.waitForTimeout(500);
    espera('aviso de dormir abre o Sono', await page.evaluate(() => stack.join()), 'sono');
    await page.evaluate(() => window.__emite('localNotificationActionPerformed', { actionId: 'tap', notification: { id: 3, extra: { d: ymd(new Date()), sono: 0, fech: 1 } } })); await page.waitForTimeout(500);
    espera('convite de fechar o dia abre o Fechar o dia', await page.evaluate(() => $('#sh6').classList.contains('on')), true);
    await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))); await page.waitForTimeout(400);
    await page.evaluate(() => window.__emite('appUrlOpen', { url: 'leo://novo' })); await page.waitForTimeout(500);
    espera('leo://novo abre o novo compromisso', await page.evaluate(() => $('#sh').classList.contains('on') && !stack.length && sel === ymd(new Date())), true);
    espera('link do Google é ignorado', await page.evaluate(() => leoLink('com.googleusercontent.apps.123:/oauth2redirect')), false);
    if (plataforma === 'android') { // Voltar: fecha a folha, depois sai para o segundo plano
      await page.evaluate(() => window.__emite('backButton', { canGoBack: false })); await page.waitForTimeout(400);
      espera('Voltar fecha a folha', await page.locator('#sh').evaluate(e => e.classList.contains('on')), false);
      await page.evaluate(() => window.__emite('backButton', { canGoBack: false })); await page.waitForTimeout(300);
      espera('Voltar na tela inicial minimiza', (await page.evaluate(() => window.__chamadas)).includes('app.minimizeApp'), true);
    }
    // voltar ao app depois de bloquear as notificações nos Ajustes
    const c0 = (await ln()).cancelou;
    await page.evaluate(() => { window.__ln.perm = 'denied'; window.__emite('appStateChange', { isActive: true }); }); await page.waitForTimeout(900);
    espera('bloqueadas nos Ajustes', await page.locator('#s-permt').textContent(), /^Bloqueadas\. Ative/);
    espera('bloqueadas: não mexe nos avisos', (await ln()).cancelou, c0);
    espera('erros', errs.length ? errs.join(' | ') : '0', '0');
    await ctx.close();
  }
  { // site: o acesso vence e é renovado no próximo toque, sem o aviso "Toque para sincronizar"
    console.log('• site');
    const ctx = await browser.newContext({ locale: 'pt-BR', viewport: { width: 390, height: 844 } });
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
