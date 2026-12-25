// Modo foco (antes "Modo Agora") e "Hoje está difícil" (/teste/). Uso: node tests/teste-agora.mjs   (Playwright + Chromium). Sai com código 1 se algo falhar.
// O tempo é controlado com page.clock: o anel, os avisos de 10 min, 5 min e "hora de ir" e a contagem de 5 minutos correm em tempo falso.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
/* BASE=/ roda contra a versão oficial (raiz); sem BASE, contra /teste/. O service worker da raiz fica bloqueado para as rotas falsas valerem. */
const BASE = process.env.BASE === '/' ? '/' : '/teste/', DIR = BASE === '/' ? '' : 'teste/';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let falhas = 0; const espera = (nome, real, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(String(real)) : typeof esperado === 'function' ? esperado(real) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + ': ' + (typeof real === 'object' ? JSON.stringify(real) : real)); if (!ok) falhas++; };
const errs = [];
let browser, base;
const E = (id, t, d, h, f, x = {}) => ({ id, t, d, h, f, ...x });
const EV = () => [E('e1', 'Reunião de equipe', '2026-12-09', '09:00', '10:00'), E('e2', 'Almoço com a Bia', '2026-12-09', '12:30', '13:30'), E('e3', 'Dentista', '2026-12-09', '15:00', '16:00'),
  E('e16', 'Revisão do projeto com cliente', '2026-12-09', '10:30', '11:30'), E('e6', 'Entrega do relatório', '2026-12-10', '11:00', '12:00'),
  E('p1', '🎯 Mandar e-mail para o contador', '2026-12-09', '11:30', '11:50', { tk: 't4', src: 'plano' }), E('p2', '🎯 Ler capítulo 4 do livro', '2026-12-09', '13:45', '14:30', { tk: 't2', src: 'plano' }),
  E('g1', '🏃 Correr 5 km', '2026-12-09', '19:45', '20:30', { g: 'm1' })];
const META = () => ({ tasks: [{ id: 't1', t: 'Comprar presente da mãe', d: '2026-12-12', ok: false, at: 1 }, { id: 't2', t: 'Ler capítulo 4 do livro', d: '', ok: false, at: 2 },
  { id: 't3', t: 'Arrumar a casa', d: '2026-12-08', ok: false, at: 3 }, { id: 't4', t: 'Mandar e-mail para o contador', d: '2026-12-09', ok: false, at: 4 }], gone: [], skip: {}, done: {}, ov: {} });

/* Abre /teste/ já logado (conta Google falsa) com relógio falso a partir de "now". */
async function abrir({ w = 390, hgt = 844, now = '2026-12-09T10:41:00', ev = EV(), meta = META(), prefs = {} } = {}) {
  const ctx = await browser.newContext({ locale: 'pt-BR', serviceWorkers: 'block', viewport: { width: w, height: hgt } });
  // Particular: estes testes usam os recursos como assinante (o servidor de verdade fica fora dos testes)
  await ctx.route(/leo-particular\.[a-z0-9-]+\.workers\.dev/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify({ particular: true, status: 'active', plano: 'anual', fim: 0, cancela: false }) }));
  await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  await ctx.route(/www\.googleapis\.com/, r => { const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
    r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: /drive\/v3\/files\?/.test(r.request().url()) ? '{"files":[]}' : '{"id":"f1"}' }); });
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date(now) });
  await p.addInitScript(([ev, meta, prefs]) => {
    window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: () => setTimeout(() => c.callback({ access_token: 't', expires_in: 3600 }), 20) }), hasGrantedAllScopes: () => true, revoke: () => {} } } };
    window.__vib = 0; try { Object.defineProperty(navigator, 'vibrate', { value: () => { window.__vib++; return true; }, configurable: true }); } catch {}
    if (sessionStorage.getItem('__ini')) return; sessionStorage.setItem('__ini', '1');
    localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', prov: 'google', name: 'Ana' })); localStorage.setItem('leo-dica-arr', '1');
    localStorage.setItem('leo-prefs', JSON.stringify({ gimp: 1, nome: 'Ana', novo: '3.7', agTut: 1, ...prefs })); sessionStorage.setItem('leo-g-tok', JSON.stringify({ tok: 't', exp: Date.now() + 9e9 }));
    localStorage.setItem('leo-eventos', JSON.stringify(ev)); localStorage.setItem('leo-meta', JSON.stringify(meta));
  }, [ev, meta, prefs]);
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' || /Content Security Policy|Refused/.test(m.text())) errs.push('console: ' + m.text()); });
  await p.goto(base); await p.waitForTimeout(800);
  await p.evaluate(() => { window.__ch = 0; chime = () => { window.__ch++; }; });
  const em = async t => { await p.clock.pauseAt(new Date('2026-12-09T' + t)); await p.waitForTimeout(30); };
  const txt = s => p.locator(s).first().innerText().catch(() => '');
  return { p, em, txt, fim: () => ctx.close() };
}

(async () => {
  await new Promise(r => srv.listen(0, r)); base = `http://localhost:${srv.address().port}${BASE}`;
  browser = await chromium.launch();

  console.log('• Validação dos passos (dados.js)');
  {
    const { leoLimpaDados, leoLimpaEventos } = require(path.join(root, DIR + 'js/dados.js'));
    const m = leoLimpaDados({ tasks: [{ id: 'a', t: 'A', ps: [null, 'x', { t: {} }, { t: '  ' }, { t: 'Lavar', ok: 1 }, { t: 'y'.repeat(200) }] }, { id: 'b', t: 'B', ps: 'x' }, { id: 'c', t: 'C', ps: Array.from({ length: 20 }, (_, i) => ({ t: 'p' + i })) }] });
    espera('passos ruins viram lista limpa', JSON.stringify(m.tasks[0].ps.map(x => [x.t.length, x.ok])), '[[5,true],[80,false]]');
    espera('passos que não são lista somem', 'ps' in m.tasks[1], false);
    espera('no máximo 8 passos', m.tasks[2].ps.length, 8);
    const e = leoLimpaEventos([{ id: 'e', t: 'E', d: '2026-12-09', h: '10:00', f: '11:00', ps: [{ t: 'Um' }, 7] }, { id: 'f', t: 'F', d: '2026-12-09', ps: {} }]);
    espera('passos no compromisso', JSON.stringify(e[0].ps), '[{"t":"Um","ok":false}]');
    espera('passos inválidos no compromisso somem', 'ps' in e[1], false);
  }

  console.log('• Primeira vez: tutorial de 3 cartões, pode pular e não volta');
  {
    const { p, txt, fim } = await abrir({ prefs: { agTut: 0 } });
    await p.locator('#qk .qa').click(); await p.waitForTimeout(300);
    espera('abre o tutorial', [await txt('#ag-t'), await txt('#ag .ag-tp')], v => v[0] === 'Uma coisa por vez' && /1 de 3/i.test(v[1]));
    espera('foco dentro do tutorial', await p.evaluate(() => $('#ag').contains(document.activeElement)), true);
    await p.locator('#ag [data-f=tutp]').click();
    espera('2º cartão: o anel', await txt('#ag-t'), 'O anel é o seu tempo');
    await p.locator('#ag [data-f=tutp]').click();
    espera('3º cartão: se atrasar', [await txt('#ag-t'), await txt('#ag-s')], v => v[0] === 'Atrasou? Tudo bem' && /desfazer/.test(v[1]));
    espera('ainda não marcou como visto', await p.evaluate(() => !!P.agTut), false);
    await p.locator('#ag [data-f=tutp]').click();
    espera('termina no foco', await txt('#ag-t'), 'Revisão do projeto com cliente');
    espera('guardado nas prefs', await p.evaluate(() => JSON.parse(localStorage.getItem('leo-prefs')).agTut), 1);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.locator('#qk .qa').click(); await p.waitForTimeout(300);
    espera('não volta mais', await txt('#ag-t'), 'Revisão do projeto com cliente');
    await p.locator('#ag-h').click(); await p.waitForTimeout(100);
    espera('"?" do topo revê a explicação', await txt('#ag-t'), 'Uma coisa por vez');
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    espera('Esc no tutorial volta para o foco', await p.evaluate(() => [AG.modo, $('#ag').classList.contains('on')]), v => v[0] === 'foco' && v[1]);
    await fim();
  }
  {
    const { p, txt, fim } = await abrir({ prefs: { agTut: 0 } });
    await p.evaluate(() => agAbrir('foco')); await p.waitForTimeout(100);
    await p.locator('#ag [data-f=tutx]').click(); await p.waitForTimeout(100);
    espera('pular explicação', [await txt('#ag-t'), await p.evaluate(() => P.agTut)], v => v[0] === 'Revisão do projeto com cliente' && v[1] === 1);
    await p.reload(); await p.waitForTimeout(800); await p.evaluate(() => agAbrir('foco'));
    espera('pulou: não volta depois de recarregar', await txt('#ag-t'), 'Revisão do projeto com cliente');
    await fim();
  }

  console.log('• Modo foco com compromisso em andamento (10:41)');
  {
    const { p, em, txt, fim } = await abrir();
    espera('atalho Foco entre os atalhos', await p.locator('#qk .qa').isVisible(), true);
    espera('atalho mostra quanto falta', await txt('#qk .qa b'), 'Foco · 49 min');
    espera('atalho diz o que está em foco', await p.locator('#qk .qa small').textContent(), 'Revisão do projeto com cliente');
    espera('Modo foco no menu', (await p.locator('#dw [data-agora]').textContent()).trim(), 'Modo foco');
    espera('nome na tela e no fechar', [(await p.locator('#ag .ag-tag').textContent()).trim(), await p.locator('#ag-x').getAttribute('aria-label')], v => v[0] === 'Modo foco' && v[1] === 'Fechar o Modo foco');
    await p.locator('#qk .qa').click(); await p.waitForTimeout(400);
    espera('abre a tela cheia', await p.locator('#ag.on').count(), 1);
    espera('foco dentro da tela', await p.evaluate(() => $('#ag').contains(document.activeElement)), true);
    espera('resto da tela inerte', await p.evaluate(() => $('#home').inert), true);
    espera('só a atividade atual', await txt('#ag-t'), 'Revisão do projeto com cliente');
    espera('diz o que é', [await txt('#ag .ag-ey'), await txt('#ag-s')], v => /Seu foco agora/i.test(v[0]) && v[1] === 'Compromisso · 10:30 – 11:30');
    espera('quanto falta, com rótulo', await p.locator('#ag .ag-c').innerText(), /faltam\s*49 min\s*para terminar/);
    espera('anel com rótulo para leitor de tela', await p.locator('#ag .ag-ring').getAttribute('aria-label'), 'Faltam 49 min para terminar, às 11:30');
    espera('em seguida', await txt('#ag .ag-dep'), /Em seguida\s*Mandar e-mail para o contador às 11:30\s*em 49 min/i);
    espera('ajuda sob "Hoje está difícil"', await p.evaluate(() => { const b = $('#ag [data-f=dif]'); return document.getElementById(b.getAttribute('aria-describedby')).textContent; }), /essencial/);
    const fr0 = await p.evaluate(() => +getComputedStyle($('#ag .ag-ring')).getPropertyValue('--fr'));
    await p.clock.runFor(60000);
    espera('o tempo corre sozinho', await txt('#ag .ag-big'), '48 min');
    espera('o anel esvazia', await p.evaluate(f => +getComputedStyle($('#ag .ag-ring')).getPropertyValue('--fr') < f, fr0), true);
    espera('aria-live discreto (não anuncia o relógio)', await txt('#ag-live'), '');
    espera('sem vermelho de atraso', await p.evaluate(() => [...$('#ag').querySelectorAll('*')].some(e => { const c = getComputedStyle(e).color.match(/\d+/g).map(Number); return c[0] > 150 && c[1] < 30 && c[2] < 40; })), false);
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    espera('Esc fecha', await p.locator('#ag.on').count(), 0);
    espera('foco volta para o atalho Foco', await p.evaluate(() => document.activeElement.classList.contains('qa')), true);
    espera('a página de baixo continua aberta', await p.locator('#home.on').count(), 1);
    await p.evaluate(() => $('#menu').click()); await p.waitForTimeout(300); await p.locator('#dw [data-agora]').click(); await p.waitForTimeout(300);
    espera('abre pelo menu', await p.locator('#ag.on').count(), 1);
    await p.locator('#ag-x').click(); await p.waitForTimeout(300);
    espera('botão fechar', await p.locator('#ag.on').count(), 0);
    await fim();
  }

  console.log('• Avisos de transição (10 min, 5 min, hora de ir)');
  {
    const { p, em, txt, fim } = await abrir({ now: '2026-12-09T12:15:00', prefs: { ant: 5 } });
    await p.evaluate(() => agAbrir('foco')); await p.waitForTimeout(200);
    espera('tempo livre conta até o almoço', await txt('#ag .ag-sm'), 'livres até 12:30');
    espera('sem aviso ao abrir com 15 min', await p.locator('#ag .ag-av').count(), 0);
    await p.clock.runFor(5 * 60000 + 2000);
    espera('aviso de 10 min', await txt('#ag .ag-av'), /Daqui a 10 min: Almoço com a Bia, às 12:30/);
    espera('som e vibração', await p.evaluate(() => [window.__ch, window.__vib]), v => v[0] === 1 && v[1] >= 1);
    espera('anunciado ao leitor de tela', await txt('#ag-live'), /Daqui a 10 min/);
    await p.clock.runFor(5 * 60000);
    espera('aviso de 5 min', await txt('#ag .ag-av'), /Faltam 5 min para Almoço com a Bia/);
    await p.clock.runFor(4 * 60000);
    espera('hora de ir', await txt('#ag .ag-av'), /Hora de ir: Almoço com a Bia às 12:30/);
    espera('cada aviso tocou uma vez', await p.evaluate(() => window.__ch), 3);
    await p.clock.runFor(2 * 60000);
    espera('na hora, o almoço vira a atividade', await txt('#ag-t'), 'Almoço com a Bia');
    await fim();
  }
  {
    const { p, txt, fim } = await abrir({ now: '2026-12-09T12:15:00', prefs: { lem: false } });
    await p.evaluate(() => agAbrir('foco')); await p.clock.runFor(14 * 60000 + 30000);
    espera('lembretes desligados: sem aviso nem som', await p.evaluate(() => [document.querySelectorAll('#ag .ag-av').length, window.__ch]), v => v[0] === 0 && v[1] === 0);
    await fim();
  }

  console.log('• Tarefa, passos e "Começar só 5 minutos" (11:56)');
  {
    const { p, txt, fim } = await abrir({ now: '2026-12-09T11:56:00' });
    await p.locator('#qk .qa').click(); await p.waitForTimeout(300);
    espera('sem compromisso: nada marcado agora', [await txt('#ag-t'), await txt('#ag-s')], v => v[0] === 'Nada marcado agora' && /Escolha uma tarefa para focar/.test(v[1]));
    espera('anel explica o tempo livre', await p.locator('#ag .ag-c').innerText(), /você tem\s*34 min\s*livres até 12:30/);
    espera('lista para escolher, sugestão primeiro', await p.locator('#ag .ag-et').allInnerTexts(), L => L.length === 4 && /Arrumar a casa[\s\S]*sugestão/.test(L[0]));
    await p.locator('#ag [data-f=esc0]').click(); await p.waitForTimeout(100);
    espera('escolheu: seu foco agora', await txt('#ag-t'), 'Arrumar a casa');
    espera('foco no título', await p.evaluate(() => document.activeElement.id), 'ag-t');
    espera('atalho do topo diz a tarefa', await p.locator('#qk .qa small').textContent(), 'Arrumar a casa');
    espera('sem bronca pelo prazo', await txt('#ag-s'), 'Tarefa · Ficou de outro dia. Sem problema.');
    espera('ações com linha de ajuda', await p.locator('#ag .ag-act .ag-aj').allInnerTexts(), L => L.length === 2 && /destravar/.test(L[0]) && /passos/.test(L[1]));
    espera('horário estourado: oferece ajuda', await txt('#ag .ag-est'), /“Mandar e-mail para o contador” passou do horário\. Tudo bem/);
    await p.locator('#ag [data-f=seg]').click();
    espera('seguir assim tira o cartão', await p.locator('#ag .ag-est').count(), 0);
    await p.locator('#ag [data-f=qb]').click(); await p.waitForTimeout(100);
    espera('quebra em passos de arrumar a casa', await p.locator('#ag .ag-pp').allInnerTexts(), L => L.length === 5 && /lixo/.test(L[0]));
    espera('foco no primeiro passo', await p.evaluate(() => document.activeElement.dataset.f), 'p0');
    await p.keyboard.press('Enter');
    espera('passo marcado', await p.locator('#ag .ag-pp').first().getAttribute('aria-pressed'), 'true');
    espera('progresso', await txt('#ag .ag-psh small'), '1 de 5');
    espera('guardado na tarefa', await p.evaluate(() => JSON.parse(localStorage.getItem('leo-meta')).tasks.find(x => x.id === 't3').ps.filter(x => x.ok).length), 1);
    espera('sugestões por palavra-chave', await p.evaluate(() => ['Estudar para a prova', 'Fazer imposto de renda', 'Ir ao mercado', 'Responder e-mail do banco', 'Organizar a mudança', 'Renovar CNH'].map(t => agSugere(t)[0].t)),
      L => /material/.test(L[0]) && /informes/.test(L[1]) && /geladeira/.test(L[2]) && /Abrir o e-mail/.test(L[3]) && /caixas/.test(L[4]) && /Separar o que precisa/.test(L[5]) && L.length === 6);
    await p.locator('#ag [data-f=c5]').click();
    espera('contagem de 5 minutos', await txt('#ag .ag-big'), '5:00');
    await p.clock.runFor(61000);
    espera('contagem corre', await txt('#ag .ag-big'), /^(3:59|4:00)$/);
    await p.clock.runFor(240000);
    espera('5 minutos feitos', await txt('#ag .ag-nota'), /5 minutos feitos/);
    espera('anel volta ao tempo livre', await txt('#ag .ag-sm'), 'livres até 12:30');
    await p.locator('#ag [data-f=feito]').click();
    espera('feito: volta para escolher, sem contar falhas', [await txt('#ag-t'), await txt('#ag .ag-nota')], v => v[0] === 'Nada marcado agora' && /Uma a menos/.test(v[1]));
    espera('a feita sai da lista', await p.locator('#ag .ag-et').allInnerTexts(), L => L.length === 3 && /Mandar e-mail/.test(L[0]));
    await p.locator('#ag [data-f=esc0]').click(); await p.locator('#ag [data-f=outra]').click();
    espera('trocar de tarefa volta para a lista', await p.locator('#ag .ag-et').count(), 3);
    await p.locator('#ag [data-f=nv]').fill('Regar as plantas'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
    espera('escrever outra coisa cria a tarefa e foca nela', [await txt('#ag-t'), await p.evaluate(() => meta.tasks.some(x => x.t === 'Regar as plantas' && x.d === '2026-12-09'))], v => v[0] === 'Regar as plantas' && v[1]);
    await p.reload(); await p.waitForTimeout(800);
    espera('passos continuam depois de recarregar', await p.evaluate(() => (meta.tasks.find(x => x.id === 't3').ps || []).length), 5);
    await fim();
  }

  console.log('• Empurrar o resto do dia');
  {
    const { p, txt, fim } = await abrir({ now: '2026-12-09T11:56:00' });
    await p.evaluate(() => agAbrir('foco')); await p.waitForTimeout(100);
    await p.locator('#ag [data-f=emp]').click();
    espera('prévia antes de mover', await p.locator('#ag .ag-l').allInnerTexts(), L => L.length === 2 && /13:45\s*Ler capítulo 4 do livro\s*Vai para 14:00/.test(L[0]) && /Vai para 20:00/.test(L[1]));
    espera('nada mudou ainda', await p.evaluate(() => ev.find(e => e.id === 'p2').h), '13:45');
    await p.locator('#ag [data-f=dl30]').click();
    espera('mais tempo: 30 min (pula o dentista)', await txt('#ag .ag-l'), /Vai para 16:05/);
    await p.locator('#ag [data-f=okp]').click(); await p.waitForTimeout(100);
    espera('Tudo bem, ajustei.', await txt('#ag .ag-nota'), /Tudo bem, ajustei\./);
    espera('blocos movidos, fixos no lugar', await p.evaluate(() => ['p2', 'g1', 'e2', 'e3'].map(id => ev.find(e => e.id === id).h).join()), '16:05,20:15,12:30,15:00');
    await p.locator('#ag [data-f=desf]').click(); await p.waitForTimeout(100);
    espera('desfazer volta como estava', await p.evaluate(() => ['p2', 'g1'].map(id => ev.find(e => e.id === id).h).join()), '13:45,19:45');
    await fim();
  }

  console.log('• Hoje está difícil');
  {
    const { p, txt, fim } = await abrir({ now: '2026-12-09T11:56:00' });
    await p.evaluate(() => agAbrir('foco')); await p.locator('#ag [data-f=dif]').click(); await p.waitForTimeout(100);
    espera('prévia', await txt('#ag-t'), 'Vamos deixar hoje mais leve');
    espera('foco no título', await p.evaluate(() => document.activeElement.id), 'ag-t');
    espera('no máximo 1 prioridade', await p.locator('#ag .ag-pri').count(), 1);
    espera('prioridade com bloco curto (energia baixa)', await txt('#ag .ag-pri'), /Ler capítulo 4 do livro[\s\S]*30 min/);
    espera('compromissos fixos ficam', await p.locator('#ag .ag-col').first().innerText(), t => /Almoço com a Bia/.test(t) && /Dentista/.test(t));
    espera('o resto vai para depois', await p.locator('#ag .ag-l.mv').allInnerTexts(), L => L.length === 2 && L.every(x => /Amanhã|qui|sex|sáb/i.test(x)));
    espera('sugere uma pausa', await txt('#ag .ag-pz'), /Pausa de 15 min às/);
    espera('nada mudou antes de confirmar', await p.evaluate(() => meta.tasks.find(x => x.id === 't3').d), '2026-12-08');
    await p.locator('#ag [data-f=okl]').click(); await p.waitForTimeout(150);
    espera('mensagem acolhedora', await txt('#ag-t'), 'Fiz um dia mais leve. O resto eu guardei.');
    const dep = await p.evaluate(() => ({ t3: meta.tasks.find(x => x.id === 't3').d, t4: meta.tasks.find(x => x.id === 't4').d, p2: ev.find(e => e.id === 'p2').f, pz: ev.filter(e => e.src === 'leve').length }));
    espera('tarefas guardadas para os próximos dias', dep, d => d.t3 > '2026-12-09' && d.t4 > '2026-12-09');
    espera('prioridade encurtada e pausa marcada', dep, d => d.p2 === '14:15' && d.pz === 1);
    espera('salvo no aparelho', await p.evaluate(() => JSON.parse(localStorage.getItem('leo-meta')).tasks.find(x => x.id === 't3').d > '2026-12-09'), true);
    await p.locator('#ag [data-f=desf]').click(); await p.waitForTimeout(150);
    const vt = await p.evaluate(() => ({ t3: meta.tasks.find(x => x.id === 't3').d, t4: meta.tasks.find(x => x.id === 't4').d, p2: ev.find(e => e.id === 'p2').f, pz: ev.filter(e => e.src === 'leve').length }));
    espera('desfazer', vt, d => d.t3 === '2026-12-08' && d.t4 === '2026-12-09' && d.p2 === '14:30' && d.pz === 0);
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    espera('Esc na prévia volta para o agora', await p.evaluate(() => [AG.modo, $('#ag').classList.contains('on')]), v => v[0] === 'foco' && v[1]);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('[data-plan]').click()); await p.waitForTimeout(300);
    if (await p.evaluate(() => plStep === 0)) { await p.locator('#pl-ok').click(); await p.waitForTimeout(200); }
    espera('no Planejar meu dia', await p.locator('#sh5 .ag-pldif').count(), 1);
    await p.locator('#sh5 .ag-pldif').click(); await p.waitForTimeout(400);
    espera('abre o dia leve', await p.evaluate(() => [$('#sh5').classList.contains('on'), $('#ag').classList.contains('on'), AG.modo]), v => !v[0] && v[1] && v[2] === 'leve');
    await p.locator('#ag [data-f=nol]').click(); await p.waitForTimeout(300);
    espera('Agora não fecha (veio do Planejar)', await p.locator('#ag.on').count(), 0);
    await fim();
  }

  console.log('• Telas: computador, zoom e dados estranhos');
  {
    const { p, fim } = await abrir({ w: 1440, hgt: 900, now: '2026-12-09T11:56:00' });
    await p.evaluate(() => agAbrir('foco')); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const a = $('#ag .ag-ring').getBoundingClientRect(), b = $('#ag .ag-info').getBoundingClientRect(); return { lado: a.right <= b.left, cx: Math.round((a.left + b.right) / 2) }; });
    espera('computador: anel ao lado da atividade, centralizado', r, v => v.lado && Math.abs(v.cx - 720) < 40);
    await fim();
  }
  for (const z of [0.8, 1.5, 2]) {
    const { p, fim } = await abrir({ w: Math.round(1280 / z), hgt: Math.round(800 / z), now: '2026-12-09T11:56:00' });
    await p.evaluate(() => { AG.pick = 't3'; agAbrir('foco'); $('#ag [data-f=qb]').click(); }); await p.waitForTimeout(400);
    espera('zoom ' + z * 100 + '%: sem rolagem para o lado', await p.evaluate(() => { const s = $('#ag .pan-sc'); return s.scrollWidth <= s.clientWidth + 1; }), true);
    espera('zoom ' + z * 100 + '%: botão difícil alcançável', await p.evaluate(() => { const b = $('#ag [data-f=dif]'); b.scrollIntoView(); const r = b.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; }), true);
    await fim();
  }
  {
    const meta = META(); meta.tasks[2].ps = 'x'; meta.tasks[3].ps = [null, { t: {} }, { t: 'Abrir', ok: 'sim' }];
    const ev = EV(); ev[5].ps = { a: 1 };
    const { p, txt, fim } = await abrir({ now: '2026-12-09T11:56:00', meta, ev });
    await p.evaluate(() => { AG.pick = 't4'; agAbrir('foco'); }); await p.waitForTimeout(200);
    espera('passos vindos corrompidos não quebram', await p.locator('#ag .ag-pp').allInnerTexts(), L => L.length === 1 && /Abrir/.test(L[0]));
    await p.evaluate(() => agIr('leve')); await p.evaluate(() => agIr('empurrar'));
    await fim();
  }

  espera('erros no console', errs.length, 0); errs.forEach(e => console.log('     ' + e));
  await browser.close(); srv.close();
  if (falhas) { console.log(falhas + ' verificação(ões) falharam'); process.exit(1); } else console.log('Tudo certo.');
})().catch(e => { console.error('FALHOU:', e); process.exit(1); });
