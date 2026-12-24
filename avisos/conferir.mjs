/* Prova de ponta a ponta, com o servidor no ar: vira um "navegador" no serviço de avisos da Mozilla,
   agenda um aviso para daqui a 15 segundos e espera ele chegar de verdade.
   Uso: node avisos/conferir.mjs https://leo-avisos.<conta>.workers.dev */
const S = process.argv[2], dorme = ms => new Promise(r => setTimeout(r, ms));
const post = (r, d) => fetch(S + r, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
let chave;
for (let i = 0; i < 12 && !chave; i++) { try { const r = await fetch(S + '/chave'); if (r.ok) chave = (await r.json()).chave; } catch {} if (!chave) await dorme(5000); }
if (!chave) { console.log('::error::O servidor de avisos não respondeu.'); process.exit(1); }
console.log('Servidor no ar, chave pública com ' + chave.length + ' letras.');
const ws = new WebSocket('wss://push.services.mozilla.com/'), canal = crypto.randomUUID();
const id = [...crypto.getRandomValues(new Uint8Array(32))].map(x => x.toString(16).padStart(2, '0')).join('');
const fim = async (cod, msg) => { console.log(msg); await post('/apagar', { id }).catch(() => {}); process.exit(cod); };
setTimeout(() => fim(1, '::error::O aviso não chegou em 90 segundos.'), 90000);
let hora = 0;
ws.onerror = e => fim(1, '::error::Sem conexão com o serviço de avisos da Mozilla: ' + (e.message || e.type));
ws.onopen = () => ws.send(JSON.stringify({ messageType: 'hello', use_webpush: true }));
ws.onmessage = async e => {
  const m = JSON.parse(e.data);
  if (m.messageType === 'hello') ws.send(JSON.stringify({ messageType: 'register', channelID: canal, key: chave }));
  if (m.messageType === 'register') {
    if (m.status !== 200) return fim(1, '::error::Registro recusado: ' + m.status);
    hora = Date.now() + 15000;
    const r = await post('/agendar', { id, endereco: m.pushEndpoint, horas: [hora] });
    console.log('Agendado: ' + r.status + ' ' + await r.text());
    if (!r.ok) fim(1, '::error::O servidor recusou o agendamento.');
  }
  if (m.messageType === 'notification' && m.channelID === canal) fim(0, 'O aviso chegou, ' + Math.round((Date.now() - hora) / 100) / 10 + ' s depois da hora marcada.');
};
