// Servidor de avisos (avisos/avisos.mjs) com armazenamento e serviço de aviso de mentira.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import app, { Aparelho, Cofre, enderecoOk, limpaHoras, MAX_HORAS } from '../avisos/avisos.mjs';

const ID = 'ab'.repeat(32), END = 'https://fcm.googleapis.com/fcm/send/abc';
function mundo(resposta = 201) {
  const envios = [], ob = {};
  const guarda = () => { const m = new Map(); return { m, alarme: null, get: async k => m.get(k), put: async (k, v) => void m.set(k, structuredClone(v)), deleteAll: async () => m.clear(), setAlarm: async function (t) { this.alarme = t; }, deleteAlarm: async function () { this.alarme = null; } }; };
  const ns = C => ({ idFromName: n => C.name + n, get: k => ({ fetch: (u, i) => (ob[k] ||= (() => { const storage = guarda(); return Object.assign(new C({ storage, blockConcurrencyWhile: f => f() }, env), { storage }); })()).fetch(new Request(u, i)) }) });
  const env = { ORIGENS: 'https://leoassistente.com', BUSCAR: async (u, i) => { envios.push({ u, ...i }); return new Response(null, { status: env.resposta }); }, resposta };
  env.COFRE = ns(Cofre); env.APARELHO = ns(Aparelho);
  const pede = (rota, corpo, o = 'https://leoassistente.com') => app.fetch(new Request('https://x' + rota, { method: corpo ? 'POST' : 'GET', headers: { Origin: o }, body: corpo && JSON.stringify(corpo) }), env);
  return { env, envios, pede, ap: () => ob['Aparelho' + ID] };
}
const daqui = ms => Date.now() + ms;

test('a chave é criada uma vez e só a parte pública sai', async () => {
  const w = mundo(), a = await (await w.pede('/chave')).json(), b = await (await w.pede('/chave')).json();
  assert.deepEqual(Object.keys(a), ['chave']); assert.equal(a.chave, b.chave); assert.equal(Buffer.from(a.chave, 'base64url').length, 65);
});
test('agenda, toca na hora certa com assinatura válida e passa para o próximo', async () => {
  const w = mundo(), h = [daqui(500), daqui(900), daqui(3600e3)];
  assert.equal((await (await w.pede('/agendar', { id: ID, endereco: END, horas: h })).json()).avisos, 3);
  assert.equal(w.ap().storage.alarme, h[0]);
  await w.ap().alarm();
  assert.equal(w.envios.length, 1); assert.equal(w.envios[0].u, END); assert.equal(w.envios[0].body, undefined);
  assert.equal(w.ap().storage.alarme, h[2]);
  const [, t, k] = /^vapid t=(.+), k=(.+)$/.exec(w.envios[0].headers.Authorization), [c, p, s] = t.split('.');
  assert.equal(JSON.parse(Buffer.from(p, 'base64url')).aud, 'https://fcm.googleapis.com');
  const pub = await crypto.subtle.importKey('raw', Buffer.from(k, 'base64url'), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, Buffer.from(s, 'base64url'), Buffer.from(c + '.' + p)));
});
test('depois do último aviso não sobra nada guardado', async () => {
  const w = mundo(); await w.pede('/agendar', { id: ID, endereco: END, horas: [daqui(300)] }); await w.ap().alarm();
  assert.equal(w.envios.length, 1); assert.equal(w.ap().storage.m.size, 0); assert.equal(w.ap().storage.alarme, null);
});
test('aparelho que saiu é apagado; falha passageira tenta de novo sem perder o horário', async () => {
  const w = mundo(410); await w.pede('/agendar', { id: ID, endereco: END, horas: [daqui(300), daqui(9e5)] }); await w.ap().alarm(); assert.equal(w.ap().storage.m.size, 0);
  const v = mundo(503); await v.pede('/agendar', { id: ID, endereco: END, horas: [daqui(300)] }); await assert.rejects(v.ap().alarm()); assert.equal(v.ap().storage.m.get('dados').horas.length, 1);
});
test('trocar a lista não perde o aviso que está tocando', async () => {
  const w = mundo(); await w.pede('/agendar', { id: ID, endereco: END, horas: [daqui(300)] });
  const v = daqui(-100), n = daqui(9e5); w.ap().storage.m.set('dados', { endereco: END, horas: [v] }); await w.pede('/agendar', { id: ID, endereco: END, horas: [n] });
  assert.equal(w.ap().storage.alarme, v); await w.ap().alarm(); assert.equal(w.envios.length, 1); assert.deepEqual(w.ap().storage.m.get('dados').horas, [n]);
});
test('aviso com mais de uma hora de atraso não toca', async () => {
  const w = mundo(); await w.pede('/agendar', { id: ID, endereco: END, horas: [daqui(300)] });
  w.ap().storage.m.set('dados', { endereco: END, horas: [daqui(-2 * 3600e3)] }); await w.ap().alarm(); assert.equal(w.envios.length, 0);
});
test('apagar limpa tudo', async () => {
  const w = mundo(); await w.pede('/agendar', { id: ID, endereco: END, horas: [daqui(9e5)] }); await w.pede('/apagar', { id: ID }); assert.equal(w.ap().storage.m.size, 0); assert.equal(w.ap().storage.alarme, null);
});
test('só guarda horário e endereço, nunca o que vier a mais', async () => {
  const w = mundo(); await w.pede('/agendar', { id: ID, endereco: END, horas: [daqui(9e5)], titulo: 'Dentista', email: 'a@b.c' });
  assert.deepEqual(Object.keys(w.ap().storage.m.get('dados')).sort(), ['endereco', 'horas']);
});
test('recusa endereço de fora, id fraco, lista ruim e origem estranha', async () => {
  for (const e of ['http://fcm.googleapis.com/x', 'https://fcm.googleapis.com.mal.com/x', 'https://127.0.0.1/x', 'https://fcm.googleapis.com:8443/x', 'https://malpush.apple.com/x', 'nada']) assert.equal(enderecoOk(e), false, e);
  for (const e of [END, 'https://web.push.apple.com/Q', 'https://updates.push.services.mozilla.com/wpush/v2/x', 'https://wns2-by3p.notify.windows.com/w/?token=x']) assert.equal(enderecoOk(e), true, e);
  const w = mundo(), ok = { id: ID, endereco: END, horas: [daqui(9e5)] };
  assert.equal((await w.pede('/agendar', { ...ok, id: '123' })).status, 400); assert.equal((await w.pede('/agendar', { ...ok, endereco: 'https://mal.com' })).status, 400);
  assert.equal((await w.pede('/agendar', { ...ok, horas: Array(MAX_HORAS + 1).fill(1) })).status, 400); assert.equal((await w.pede('/agendar', { ...ok, x: 'a'.repeat(9000) })).status, 413);
  assert.equal((await w.pede('/chave', null, 'https://mal.com')).headers.get('Access-Control-Allow-Origin'), null);
  const n = Date.now(); assert.deepEqual(limpaHoras([n + 5, n + 1, n + 5, n - 1, n + 99 * 864e5], n), [n + 1, n + 5]); assert.equal(limpaHoras(['x'], n), null);
});
