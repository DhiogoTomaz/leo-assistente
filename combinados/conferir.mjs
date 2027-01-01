/* Prova de ponta a ponta com o servidor no ar: cria um combinado, liga o aviso de quem criou num "navegador" da Mozilla,
   responde como a outra pessoa e espera o aviso chegar. Apaga tudo no fim.
   Uso: node combinados/conferir.mjs https://leo-combinados.<conta>.workers.dev */
const S = process.argv[2], dorme = ms => new Promise(r => setTimeout(r, ms)), A = 'abcdefghijklmnopqrstuvwxyz0123456789';
const post = (r, d) => fetch(S + r, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
const sorteia = () => [...crypto.getRandomValues(new Uint8Array(22))].map(b => A[b % 36]).join(''), id = sorteia(), dono = sorteia();
let chave; for (let i = 0; i < 12 && !chave; i++) { try { const r = await fetch(S + '/chave'); if (r.ok) chave = (await r.json()).chave; } catch {} if (!chave) await dorme(5000); }
if (!chave) { console.log('::error::O servidor dos combinados não respondeu.'); process.exit(1); }
const fim = async (cod, msg) => { console.log(msg); const r = await post('/dono', { id, dono, acao: 'apagar' }).catch(() => null); console.log('Apagado: ' + (r && r.status) + ', depois: ' + (await post('/ver', { id })).status); process.exit(cod); };
setTimeout(() => fim(1, '::error::O aviso não chegou em 60 segundos.'), 60000);
const ws = new WebSocket('wss://push.services.mozilla.com/'), canal = crypto.randomUUID(); let t0 = 0;
ws.onerror = e => fim(1, '::error::Sem conexão com o serviço de avisos da Mozilla: ' + (e.message || e.type));
ws.onopen = () => ws.send(JSON.stringify({ messageType: 'hello', use_webpush: true }));
ws.onmessage = async e => {
  const m = JSON.parse(e.data);
  if (m.messageType === 'hello') ws.send(JSON.stringify({ messageType: 'register', channelID: canal, key: chave }));
  if (m.messageType === 'register') {
    if (m.status !== 200) return fim(1, '::error::Registro recusado: ' + m.status);
    for (const [r, d] of [['/criar', { id, dono, c: 'A'.repeat(40), q: Date.now() + 864e5, dia: false }], ['/avisar', { id, dono, endereco: m.pushEndpoint }]]) { const x = await post(r, d); if (!x.ok) return fim(1, `::error::${r} recusado: ${x.status} ${await x.text()}`); }
    t0 = Date.now(); const x = await (await post('/responder', { id, st: 'fechado' })).json(); console.log('Respondeu: ' + JSON.stringify(x));
  }
  if (m.messageType === 'notification' && m.channelID === canal) fim(0, 'O aviso da resposta chegou em ' + (Date.now() - t0) + ' ms.');
};
