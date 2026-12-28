// Bugs corrigidos na versão de teste (/teste/): este teste garante que não voltem.
// Uso: node tests/teste-bugs.mjs   (Playwright + Chromium). Sai com código 1 se algo falhar.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
/* BASE=/ roda contra a versão oficial (raiz); sem BASE, contra /teste/. O service worker da raiz fica bloqueado para as rotas falsas valerem. */
const BASE = process.env.BASE === '/' ? '/' : '/teste/', DIR = BASE === '/' ? '' : 'teste/';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let falhas = 0; const espera = (nome, real, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(String(real)) : typeof esperado === 'function' ? esperado(real) : real === esperado; console.log((ok ? '  ok ' : '  FALHOU ') + nome + ': ' + (typeof real === 'object' ? JSON.stringify(real) : real)); if (!ok) falhas++; };
const errs = [];
let browser, base;

/* Abre /teste/ já logado (conta Google falsa, Drive em memória) com os dados dados no aparelho. */
async function abrir({ w = 390, hgt = 844, now = '2026-12-09T10:00:00', ls = {} } = {}) {
  const ctx = await browser.newContext({ locale: 'pt-BR', serviceWorkers: 'block', viewport: { width: w, height: hgt } });
  // Particular: estes testes usam os recursos como assinante (o servidor de verdade fica fora dos testes)
  await ctx.route(/leo-particular\.[a-z0-9-]+\.workers\.dev/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify({ particular: true, status: 'active', plano: 'anual', fim: 0, cancela: false }) }));
  await ctx.route(/accounts\.google\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  const nuvem = {};
  await ctx.route(/www\.googleapis\.com/, r => {
    const u = r.request().url(), m = r.request().method(), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
    let j = {};
    if (/upload\/drive\/v3\/files\/f1/.test(u)) { nuvem.arq = JSON.parse(r.request().postData()); j = { id: 'f1' }; }
    else if (/upload\/drive\/v3\/files/.test(u)) { nuvem.arq = JSON.parse(r.request().postData().split('\r\n\r\n')[2].split('\r\n--')[0]); j = { id: 'f1' }; }
    else if (/files\/f1\?alt=media/.test(u)) j = nuvem.arq;
    else if (/drive\/v3\/files/.test(u)) j = { files: nuvem.arq ? [{ id: 'f1' }] : [] };
    r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(j) });
  });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date(now));
  await p.addInitScript(() => { window.google = { accounts: { oauth2: { initTokenClient: c => ({ requestAccessToken: () => setTimeout(() => c.callback({ access_token: 't', expires_in: 3600 }), 20) }), hasGrantedAllScopes: () => true, revoke: () => {} } } }; });
  await p.addInitScript(([D, exp]) => {
    if (sessionStorage.getItem('__ini')) return; sessionStorage.setItem('__ini', '1');
    localStorage.setItem('leo-g', JSON.stringify({ email: 'ana@exemplo.com', prov: 'google', name: 'Ana' }));
    localStorage.setItem('leo-prefs', JSON.stringify({ gimp: 1, nome: 'Ana', novo: '3.7' })); localStorage.setItem('leo-dica-arr', '1');
    sessionStorage.setItem('leo-g-tok', JSON.stringify({ tok: 't', exp }));
    for (const k in D) localStorage.setItem(k, JSON.stringify(D[k]));
  }, [ls, Date.now() + 864e5 * 400]);
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' || /Content Security Policy|Refused/.test(m.text())) errs.push('console: ' + m.text()); });
  p.on('dialog', d => { errs.push('DIALOG: ' + d.message()); d.dismiss(); });
  await p.goto(base); await p.waitForTimeout(700);
  return { p, fim: () => ctx.close() };
}
const toast = p => p.locator('#toast').textContent();

(async () => {
  await new Promise(r => srv.listen(0, r)); base = `http://localhost:${srv.address().port}${BASE}`;
  browser = await chromium.launch();

  console.log('• Léo, organiza: datas difíceis');
  {
    const { p, fim } = await abrir();
    espera('entrou na agenda', await p.locator('#home.on').count(), 1);
    const P = (t, now) => p.evaluate(([t, now]) => leoParse(t, new Date(now)).map(e => [e.t, e.d, e.h, e.f || '']), [t, now]);
    espera('"dia 31" em novembro vai para 31 de dezembro', await P('dentista dia 31', '2026-11-10T10:00'), x => JSON.stringify(x) === '[["Dentista","2026-12-31","",""]]');
    espera('"dia 30" em fevereiro vai para março', await P('dia 30 às 10h reunião', '2027-02-10T10:00'), x => JSON.stringify(x) === '[["Reunião","2027-03-30","10:00",""]]');
    espera('"dia 30" no fim do ano vira janeiro', await P('dia 30 médico', '2026-12-31T23:30'), x => x[0][1] === '2027-01-30');
    espera('"no dia 31/12" não sobra "dia" no título', await P('no dia 31/12 festa', '2026-12-09T10:00'), x => JSON.stringify(x) === '[["Festa","2026-12-31","",""]]');
    espera('"pagar boleto dia 15/01" vira o ano', await P('pagar boleto dia 15/01', '2026-12-09T10:00'), x => JSON.stringify(x) === '[["Pagar boleto","2027-01-15","",""]]');
    espera('29/02 vai para o próximo ano bissexto', await P('29/02 aniversário', '2026-12-09T10:00'), x => JSON.stringify(x) === '[["Aniversário","2028-02-29","",""]]');
    espera('"sexta 9h" numa sexta às 10h é a próxima sexta', await P('sexta 9h dentista', '2026-12-11T10:00'), x => x[0][1] === '2026-12-18');
    espera('"sexta 15h" numa sexta às 10h continua hoje', await P('sexta 15h dentista', '2026-12-11T10:00'), x => x[0][1] === '2026-12-11');
    espera('"hoje 9h" depois das 9h continua hoje', await P('hoje 9h dentista', '2026-12-11T10:00'), x => x[0][1] === '2026-12-11');
    espera('meia-noite e virada do ano', await P('31/12 às 23h até meia-noite réveillon', '2026-12-09T10:00'), x => JSON.stringify(x) === '[["Réveillon","2026-12-31","23:00","24:00"]]');
    // pela tela: vários compromissos de uma vez são salvos juntos
    await p.click('#add'); await p.waitForTimeout(300); await p.fill('#txt', 'amanhã 9h dentista e sexta 14h pagar boleto até 15h; toda segunda 18h inglês'); await p.click('#ai'); await p.waitForTimeout(400);
    espera('Léo organiza marca os 3', await toast(p), '3 compromissos marcados');
    espera('os 3 ficaram salvos no aparelho', await p.evaluate(() => JSON.parse(localStorage.getItem('leo-eventos')).length), 3);
    await fim();
  }

  if (BASE !== '/') { // por enquanto só na versão de teste
    console.log('• Desmarcar e remarcar falando');
    const E = [{ id: 'd', t: 'Dentista', d: '2026-12-15', h: '09:00', f: '10:00', av: 60, ok: false }, { id: 'a', t: 'Academia', d: '2026-12-07', h: '07:00', f: '08:00', w: [1, 3, 5], ok: false }, { id: 'v', t: 'Vitamina D', d: '2026-12-11', h: '10:00', f: '', ok: false }];
    const { p, fim } = await abrir({ ls: { 'leo-eventos': E } });
    const diz = async t => { await p.evaluate(() => openSheet(true)); await p.waitForTimeout(250); await p.fill('#txt', t); await p.click('#ai'); await p.waitForTimeout(350); return p.locator('#sh2').evaluate(x => x.classList.contains('on') ? x.querySelector('#q').textContent : ''); };
    const tem = id => p.evaluate(id => ev.find(e => e.id === id) || null, id), toca = async b => { await p.click(b); await p.waitForTimeout(350); };
    espera('pergunta antes de mudar', await diz('passa o dentista para sexta às 14h'), 'Mudar “Dentista”, de ter 15/12 às 09:00 para sex 11/12 às 14:00?');
    await toca('#q3'); espera('"Deixar como está" não mexe', (await tem('d')).d, '2026-12-15');
    await diz('passa o dentista para sexta às 14h'); await toca('#q1');
    espera('mudou dia, hora e fim, e manteve o aviso', await tem('d'), e => e.d === '2026-12-11' && e.h === '14:00' && e.f === '15:00' && e.av === 60);
    espera('pergunta ao desmarcar um dia da repetição', await diz('cancela a academia de sexta'), 'Desmarcar “Academia”, sex 11/12 às 07:00?');
    await toca('#q1'); espera('só aquele dia saiu', await p.evaluate(() => ['2026-12-11', '2026-12-14'].map(k => evOn(k).some(e => e.id === 'a')).join()), 'false,true');
    await diz('desmarca o dentista'); await toca('#q1'); espera('desmarcou o dentista', await tem('d'), null);
    espera('sem compromisso com esse nome, vira anotação', await diz('cancelar a assinatura da internet amanhã'), '');
    espera('a anotação ficou marcada', await p.evaluate(() => ev[ev.length - 1].t + ' ' + ev[ev.length - 1].d), 'Cancelar a assinatura da internet 2026-12-10');
    await diz('cancelar a vitamina D'); await toca('#q2'); espera('"Só anotar a frase" anota e não apaga', await p.evaluate(() => ev.some(e => e.id === 'v') + ' ' + ev[ev.length - 1].t), 'true Cancelar a vitamina D');
    espera('repetição por dia útil aparece no mês certo', await p.evaluate(() => { put(leoLimpaEvento({ id: 'u', t: 'Salário', d: '2027-01-07', h: '', f: '', mp: 'u5', ok: false })); return ['2027-01-07', '2027-02-05', '2027-05-07', '2027-05-06'].map(k => evOn(k).length ? evOn(k).some(e => e.id === 'u') : false).join(); }), 'true,true,true,false');
    await p.evaluate(() => { closeAll(); openSheet(true, evOn('2027-02-05').find(e => e.id === 'u')); }); await p.waitForTimeout(300);
    espera('editar mostra a repetição', await p.locator('#sv4').textContent(), 'Todo quinto dia útil');
    await p.fill('#txt', 'Salário da loja'); await p.click('#ok'); await p.waitForTimeout(300); await toca('#q2');
    espera('editar a série mantém o quinto dia útil', await tem('u'), e => e.mp === 'u5' && e.d === '2027-01-07' && e.t === 'Salário da loja');
    await fim();
  }

  console.log('• Sono');
  {
    const { p, fim } = await abrir();
    await p.evaluate(() => { closeAll(); go('sono'); }); await p.waitForTimeout(400);
    await p.fill('#sh-a', '00:00'); await p.fill('#sh-b', '07:00'); await p.click('#sh-ok'); await p.waitForTimeout(300);
    espera('dormir à meia-noite: 7h de sono', await p.evaluate(() => dur(night(ymd(new Date())).len)), '7h');
    espera('dormir à meia-noite: deitar às 00:00', await p.locator('.sl-t span').textContent(), 'Deitar às 00:00, acordar às 07:00');
    await p.fill('#sh-a', '12:00'); await p.fill('#sh-b', '20:00'); await p.click('#sh-ok'); await p.waitForTimeout(300);
    espera('12:00 às 20:00 é recusado (antes virava 32h)', await toast(p), 'Confira os horários de dormir e acordar');
    espera('sono continua 7h', await p.evaluate(() => night(ymd(new Date())).len), 420);
    await fim();
  }

  console.log('• Contagens com compromissos que se repetem');
  {
    const { p, fim } = await abrir({ ls: { 'leo-eventos': [{ id: 'r', t: 'Aula', d: '2026-12-01', h: '08:00', f: '09:00', w: [1, 2, 3, 4, 5], x: ['2026-12-15'], ok: false }] } });
    const sub = async v => { await p.evaluate(v => { sel = '2026-12-16'; setView(v); }, v); await p.waitForTimeout(250); return p.locator('#pts').textContent(); };
    espera('semana conta as repetições (antes "só a rotina")', await sub('semana'), '2026, 4 compromissos marcados');
    espera('mês conta as repetições', await sub('mes'), '2026, 22 compromissos marcados');
    espera('ano conta as repetições', await sub('ano'), '22 compromissos marcados');
    espera('ano marca os dias com repetição', await p.locator('#list .ym').nth(11).locator('span.e').count(), 22);
    await fim();
  }

  console.log('• Importar .ics com repetições');
  {
    const { p, fim } = await abrir();
    const V = x => 'BEGIN:VEVENT\r\n' + x.join('\r\n') + '\r\nEND:VEVENT\r\n';
    const ICS = 'BEGIN:VCALENDAR\r\n' + [
      V(['UID:w1', 'SUMMARY:Inglês', 'DTSTART;TZID=America/Sao_Paulo:20250303T190000', 'DTEND;TZID=America/Sao_Paulo:20250303T200000', 'RRULE:FREQ=WEEKLY;BYDAY=MO,WE', 'EXDATE;TZID=America/Sao_Paulo:20261214T190000']),
      V(['UID:w1', 'SUMMARY:Inglês remarcado', 'RECURRENCE-ID;TZID=America/Sao_Paulo:20261216T190000', 'DTSTART;TZID=America/Sao_Paulo:20261217T190000', 'DTEND;TZID=America/Sao_Paulo:20261217T200000']),
      V(['UID:d1', 'SUMMARY:Remédio', 'DTSTART:20261201T080000', 'RRULE:FREQ=DAILY;COUNT=12']),
      V(['UID:y1', 'SUMMARY:Aniversário', 'DTSTART;VALUE=DATE:19900105', 'RRULE:FREQ=YEARLY']),
      V(['UID:c1', 'SUMMARY:Cancelado', 'DTSTART:20261220T100000', 'STATUS:CANCELLED']),
      V(['UID:s1', 'SUMMARY:Simples', 'DTSTART:20261215T140000', 'DTEND:20261215T150000']),
    ].join('') + 'END:VCALENDAR\r\n';
    await p.evaluate(() => { closeAll(); go('conta'); }); await p.waitForTimeout(300); await p.click('#s-gimp');
    await p.setInputFiles('#icsf', { name: 'a.ics', mimeType: 'text/calendar', buffer: Buffer.from(ICS) }); await p.waitForTimeout(600);
    espera('importou (série + remarcada + 5 remédios + aniversário + simples)', await toast(p), '9 compromissos importados');
    const dia = k => p.evaluate(k => vis(dayItems(k)).map(e => e.t + ' ' + e.h).join(', '), k);
    espera('série semanal antiga aparece nas próximas semanas', await dia('2026-12-21'), '📅 Inglês 19:00');
    espera('EXDATE tira o dia', await dia('2026-12-14'), '');
    espera('RECURRENCE-ID move a ocorrência', (await dia('2026-12-16')) + ' / ' + (await dia('2026-12-17')), ' / 📅 Inglês remarcado 19:00');
    espera('aniversário anual vem para o próximo ano', await dia('2027-01-05'), '📅 Aniversário ');
    espera('evento cancelado não entra', await dia('2026-12-20'), '');
    espera('remédio diário com COUNT para no fim', (await dia('2026-12-12')) + ' / ' + (await dia('2026-12-13')), '📅 Remédio 08:00 / ');
    await p.setInputFiles('#icsf', { name: 'a.ics', mimeType: 'text/calendar', buffer: Buffer.from(ICS) }); await p.waitForTimeout(600);
    espera('importar de novo não duplica', await p.evaluate(() => ev.length), 9);
    await fim();
  }

  console.log('• Muitos dados (3000 compromissos)');
  {
    const E = []; for (let i = 0; i < 3000; i++) { const d = new Date(2026, 0, 1 + (i % 730)), k = d.toISOString().slice(0, 10), hh = 8 + (i % 12); E.push({ id: 'e' + i, t: 'Evento ' + i, d: k, h: String(hh).padStart(2, '0') + ':00', f: String(hh + 1).padStart(2, '0') + ':00', ok: false, ...(i % 50 === 0 ? { w: [1, 3] } : {}) }); }
    for (const w of [390, 1440]) {
      const { p, fim } = await abrir({ w, hgt: w > 1000 ? 900 : 844, ls: { 'leo-eventos': E } });
      for (const v of ['dia', 'semana', 'mes', 'ano']) {
        const ms = await p.evaluate(v => { view = v; const a = performance.now(); for (let i = 0; i < 5; i++) { grid.last = null; render(); document.body.offsetHeight; } return (performance.now() - a) / 5; }, v);
        espera(`${w}px ${v} desenha em menos de 150 ms (${ms.toFixed(1)} ms)`, ms < 150, true);
      }
      if (w === 390) {
        let s = 'BEGIN:VCALENDAR\r\n'; for (let i = 0; i < 500; i++) s += `BEGIN:VEVENT\r\nUID:u${i}\r\nSUMMARY:I${i}\r\nDTSTART:202701${String(1 + i % 28).padStart(2, '0')}T100000\r\nEND:VEVENT\r\n`;
        const imp = await p.evaluate(async s => { const a = performance.now(); const n = await gSave(parseICS(s)); return [n, performance.now() - a]; }, s);
        espera(`importar 500 eventos é rápido (${imp[1].toFixed(0)} ms; antes levava segundos)`, imp[0] === 500 && imp[1] < 1500, true);
        const wp = await p.evaluate(async () => { const a = performance.now(); await wipe(); return [ev.length, JSON.parse(localStorage.getItem('leo-eventos')).length, performance.now() - a]; });
        espera(`apagar tudo é rápido (${wp[2].toFixed(0)} ms; antes levava 15 a 30 s)`, wp[0] === 0 && wp[1] === 0 && wp[2] < 1500, true);
      }
      await fim();
    }
  }

  {
    console.log('• Hora por extenso, digitada e ditada');
    const { p, fim } = await abrir();
    const guardou = () => p.evaluate(() => JSON.parse(localStorage.getItem('leo-eventos') || '[]').map(e => [e.t, e.d, e.h].join('|')).join(';'));
    await p.evaluate(() => { openSheet(true); setMode('ia'); }); await p.waitForTimeout(400);
    await p.fill('#txt', 'dentista quinta às três'); await p.click('#ai'); await p.waitForTimeout(400);
    espera('digitada', await guardou(), 'Dentista|2026-12-10|15:00');
    await p.evaluate(() => {
      window.SpeechRecognition = class { start() { setTimeout(() => { this.onstart(); const r = [{ transcript: 'jantar com Ana sexta às oito e meia da noite' }]; r.isFinal = true; this.onresult({ resultIndex: 0, results: [r] }); this.onend(); }, 50); } stop() {} abort() {} };
      dict = leoWebDict(); openSheet(true); setMode('ia');
    }); await p.waitForTimeout(400);
    await p.click('#mic'); await p.waitForTimeout(500); await p.click('#ai'); await p.waitForTimeout(400);
    espera('ditada', await guardou(), /Jantar com Ana\|2026-12-11\|20:30/);
    await fim();
  }

  console.log('• Planejar meu dia');
  {
    const now = '2026-12-09T07:00:00', E = [];
    for (let h = 8; h < 22; h += 2) E.push({ id: 'f' + h, t: 'Bloco ' + h, d: '2026-12-09', h: String(h).padStart(2, '0') + ':00', f: String(h + 2).padStart(2, '0') + ':00', ok: false });
    const { p, fim } = await abrir({ now, ls: { 'leo-eventos': E, 'leo-meta': { tasks: [{ id: 't1', t: 'Ler capítulo', d: '2026-12-09', ok: false, min: 30 }] } } });
    await p.evaluate(() => { plAbrir(); plIr(2); }); await p.waitForTimeout(300);
    espera('dia cheio: tarefa cabe antes do primeiro compromisso', await p.locator('#pl-b .pl-d').count(), 1);
    await p.locator('#pl-b .pl-d').first().click(); await p.waitForTimeout(200);
    await p.locator('#pl-b .pl-d').first().click(); await p.waitForTimeout(200);
    espera('mudar a duração não faz a tarefa sumir do plano', await p.locator('#pl-b .pl-d').count(), 1);
    espera('duração que não cabe não é salva na tarefa', await p.evaluate(() => meta.tasks[0].min), m => m <= 30);
    await p.click('#pl-ok'); await p.waitForTimeout(400);
    espera('plano vai para a agenda', await p.evaluate(() => ev.filter(e => e.src === 'plano').length), 1);
    await fim();
  }

  console.log('• Dois cliques num horário vazio');
  {
    const { p, fim } = await abrir({ w: 1440, hgt: 900 });
    await p.evaluate(() => { openSheet(true); setMode('m'); $('#tm').value = '10:00'; $('#tf').value = '12:00'; $('#tf').dispatchEvent(new Event('input')); openSheet(false); }); // duração anterior: 2h
    await p.waitForTimeout(400); await p.evaluate(() => { $('#list').scrollTop = 14 * HH; }); await p.waitForTimeout(200);
    const g = await p.locator('#list .grid').boundingBox(); await p.mouse.dblclick(g.x + g.width - 30, g.y + 15 * 56 + 5); await p.waitForTimeout(500);
    espera('cria das 15:00 às 16:00 (1 hora)', (await p.inputValue('#tm')) + '-' + (await p.inputValue('#tf')), '15:00-16:00');
    await fim();
  }

  console.log('• Dados corrompidos');
  {
    const X = '<img src=x onerror="window.__xss=1">';
    const { p, fim } = await abrir({ w: 1440, hgt: 900, ls: {
      'leo-eventos': [{ id: 'a', t: X, d: '2026-12-09', h: '10:00', f: '11:00' }, null, 'x', { id: 'c', t: 'Ruim', d: '2026-12-09', h: '99:99', w: 'abc' }, { id: 'f', t: 'Fim antes', d: '2026-12-09', h: '15:00', f: '14:00' }, { id: 'i', t: 'Rep', d: '2026-12-01', h: '18:00', w: [9, -1, '2', 3], x: [1, '2026-12-09'] }, { id: 'h', t: 'tk', d: '2026-12-08', h: '08:00', f: '09:00', tk: 't1' }],
      'leo-meta': { gone: 'x', skip: { sono: 'x' }, ov: { 'sono@23:00': { h: '25:00' } }, done: [], tasks: [{ id: 't1', t: 'ok', d: '2026-12-08', min: 9999 }, 7], goals: [{ id: 'g', t: {}, n: 'abc', steps: 'x' }], sono: { '2026-12-08': { a: 'x' } }, rot: [{ id: 'r', t: 'R', h: 'x', w: [1] }, null], plano: { e: 'abc' } },
    } });
    for (const v of ['semana', 'mes', 'ano', 'dia']) { await p.evaluate(v => setView(v), v); await p.waitForTimeout(150); }
    for (const g of ['tar', 'metas', 'sono', 'otim', 'dash']) { await p.evaluate(g => { closeAll(); go(g); }, g); await p.waitForTimeout(200); }
    await p.evaluate(() => { closeAll(); plAbrir(); plIr(2); }); await p.waitForTimeout(200);
    espera('nada injetado executou', await p.evaluate(() => !!window.__xss), false);
    await fim();
  }

  espera('erros no console', errs.length, 0); errs.forEach(e => console.log('     ' + e));
  await browser.close(); srv.close();
  if (falhas) { console.log(falhas + ' verificação(ões) falharam'); process.exit(1); } else console.log('Tudo certo.');
})().catch(e => { console.error('FALHOU:', e); process.exit(1); });
