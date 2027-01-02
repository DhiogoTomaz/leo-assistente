// Servidor dos combinados e leitor de "cobra o Pedro de ...".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm'; import fs from 'node:fs';
import { toques } from '../combinados/combinados.mjs';
import { mundo } from './combinados-falso.mjs';
const ID = 'a'.repeat(22), DONO = 'b'.repeat(22), C = 'Q'.repeat(60), END = 'https://fcm.googleapis.com/fcm/send/', H = 36e5, DIA = 24 * H;
const novo = async (w, x = {}) => { const q = Date.now() + 3 * DIA; assert.equal((await w.pede('/criar', { id: ID, dono: DONO, c: C, q, dia: false, ...x })).status, 200); return x.q || q; };
const ver = async w => (await w.pede('/ver', { id: ID })).json(), resp = (w, st, x) => w.pede('/responder', { id: ID, st, ...x });
const vence = (w, p, atras = 0) => { const d = w.ob(ID).storage.m.get('d'); d.tq = d.tq.filter(t => t.p === p).slice(0, 1).map(t => ({ ...t, at: Date.now() - atras })); w.ob(ID).storage.m.set('d', d); };

test('cria uma vez, e só quem criou pode repetir', async () => {
  const w = mundo(); await novo(w); await novo(w); assert.equal((await w.pede('/criar', { id: ID, dono: 'c'.repeat(22), c: C, q: Date.now() + DIA })).status, 409);
  assert.equal((await ver(w)).st, 'novo'); assert.ok(!JSON.stringify(w.ob(ID).storage.m.get('d')).includes(DONO), 'a senha não fica guardada');
});
test('visto não volta atrás, resposta avisa quem criou', async () => {
  const w = mundo(); await novo(w); await w.pede('/avisar', { id: ID, dono: DONO, endereco: END + 'dono' });
  await resp(w, 'visto'); assert.equal(w.envios.length, 0); await resp(w, 'fechado'); assert.deepEqual(w.envios.map(e => e.u), [END + 'dono']); assert.equal(w.envios[0].body, undefined);
  await resp(w, 'visto'); assert.equal((await ver(w)).st, 'fechado'); await resp(w, 'fechado'); assert.equal(w.envios.length, 1, 'repetir não avisa de novo');
});
test('propor outro dia, aceitar, cumprir', async () => {
  const w = mundo(); await novo(w); assert.equal((await resp(w, 'mudar')).status, 400); await resp(w, 'mudar', { prop: C }); assert.equal((await ver(w)).prop, C);
  const q = Date.now() + 9 * DIA; assert.equal((await w.pede('/dono', { id: ID, dono: 'x'.repeat(22), acao: 'trocar', c: C, q, st: 'fechado' })).status, 403);
  await w.pede('/dono', { id: ID, dono: DONO, acao: 'trocar', c: C, q, st: 'fechado' }); const v = await ver(w); assert.deepEqual([v.st, v.q, v.prop], ['fechado', q, '']);
  await resp(w, 'feito'); await resp(w, 'nao'); assert.equal((await ver(w)).st, 'feito'); assert.equal(w.ob(ID).storage.m.get('d').tq.length, 0);
});
test('lembra quem aceitou, e só quem aceitou', async () => {
  const w = mundo(); await novo(w); await w.pede('/avisar', { id: ID, endereco: END + 'ele' }); vence(w, 'ele'); await w.ob(ID).alarm(); assert.equal(w.envios.length, 0, 'ainda não respondeu');
  await w.pede('/dono', { id: ID, dono: DONO, acao: 'trocar', c: C, q: Date.now() + DIA, st: 'fechado' }); w.envios.length = 0;
  vence(w, 'ele'); await w.ob(ID).alarm(); assert.deepEqual(w.envios.map(e => e.u), [END + 'ele']); await w.ob(ID).alarm(); assert.equal(w.envios.length, 1, 'não repete');
});
test('cobrança: no máximo 4 lembretes para quem recebeu', () => {
  const n = Date.now(), L = toques({ q: n + 3 * DIA, dia: false }, n); assert.equal(L.filter(t => t.p === 'ele').length, 4); assert.deepEqual(L.filter(t => t.p === 'dono').map(t => t.at - n), [DIA, 3 * DIA + H]);
});
test('falha do serviço de aviso tenta de novo; aparelho que saiu é esquecido', async () => {
  const w = mundo(503); await novo(w); await w.pede('/avisar', { id: ID, dono: DONO, endereco: END + 'x' }); vence(w, 'dono'); await assert.rejects(w.ob(ID).alarm()); assert.equal(w.ob(ID).storage.m.get('d').tq.length, 1);
  assert.equal((await resp(w, 'fechado')).status, 200, 'a resposta vale mesmo sem aviso'); w.env.resposta = 410; await resp(w, 'nao'); assert.equal(w.ob(ID).storage.m.get('d').av.dono, '');
});
test('resposta que chega enquanto o aviso sai não se perde', async () => {
  const w = mundo(); await novo(w); await w.pede('/avisar', { id: ID, dono: DONO, endereco: END + 'x' }); vence(w, 'dono');
  w.env.antes = async () => { w.env.antes = null; await resp(w, 'feito'); }; await w.ob(ID).alarm(); assert.equal((await ver(w)).st, 'feito');
});
test('apagar e prazo de 30 dias não deixam nada', async () => {
  const w = mundo(); await novo(w); await w.pede('/dono', { id: ID, dono: DONO, acao: 'apagar' }); assert.equal(w.ob(ID).storage.m.size, 0); assert.equal((await w.pede('/ver', { id: ID })).status, 404);
  const v = mundo(), q = await novo(v), d = v.ob(ID).storage.m.get('d'); assert.equal(d.fim, q + 30 * DIA); d.fim = Date.now() - 1; v.ob(ID).storage.m.set('d', d); await v.ob(ID).alarm(); assert.equal(v.ob(ID).storage.m.size, 0);
});
test('recusa pedido malformado, endereço de fora, excesso de respostas e outra origem', async () => {
  const w = mundo(); await novo(w);
  for (const [r, c] of [['/ver', { id: 'x' }], ['/criar', { id: ID, dono: 'x', c: C, q: Date.now() }], ['/criar', { id: ID, dono: DONO, c: '<b>', q: Date.now() }], ['/criar', { id: ID, dono: DONO, c: C, q: Date.now() + 500 * DIA }], ['/responder', { id: ID, st: 'x' }], ['/avisar', { id: ID, endereco: 'https://mal.com/x' }], ['/dono', { id: ID, dono: DONO, acao: 'x' }]]) assert.equal((await w.pede(r, c)).status, 400, r);
  assert.equal((await w.pede('/avisar', { id: ID, dono: 'z'.repeat(22), endereco: END })).status, 403); assert.equal((await w.pede('/nada', { id: ID })).status, 404);
  let s = 200; for (let i = 0; i < 70 && s === 200; i++) s = (await resp(w, i % 2 ? 'nao' : 'fechado')).status; assert.equal(s, 429);
  assert.equal((await w.pede('/ver', { id: ID }, 'https://mal.com')).headers.get('Access-Control-Allow-Origin'), null);
});

for (const pasta of ['../teste/js', '../js']) {
const c = vm.createContext({ module: { exports: {} } }); for (const f of ['leo-local', 'combinado']) vm.runInContext(fs.readFileSync(new URL(`${pasta}/${f}.js`, import.meta.url), 'utf8'), c);
const le = t => { const r = vm.runInContext(`leoCombinado(${JSON.stringify(t)},new Date('2027-01-01T14:00'))`, c); return r && [r.p, r.t, r.d, r.h].join('|'); };
test('entende pedidos para outra pessoa: ' + pasta, () => {
  for (const [t, e] of [['cobra o Pedro de me pagar 200 reais segunda às 18h', 'Pedro|Me pagar 200 reais|2027-01-04|18:00'], ['Léo, cobrar João 200 reais amanhã', 'João|Me pagar 200 reais|2027-01-02|'], ['pede pra Maria mandar o contrato até segunda', 'Maria|Mandar o contrato|2027-01-04|'],
    ['combina com a Ana jantar sábado às 20h', 'Ana|Jantar|2027-01-02|20:00'], ['Lembrar o Zé Carlos de trazer a chave', 'Zé Carlos|Trazer a chave||'], ['lembra a minha mãe de tomar o remédio às 9h', 'Minha mãe|Tomar o remédio|2027-01-01|09:00']]) assert.equal(le(t), e, t);
});
test('o que é só da pessoa continua compromisso comum: ' + pasta, () => {
  for (const t of ['lembrar de pagar a conta de luz sexta', 'me lembra de comprar pão amanhã', 'lembrar o remédio da pressão às 8h', 'cobrar aluguel 500 reais dia 5', 'pedir pizza sexta 20h', 'pedir demissão segunda', 'combinar com o pedreiro amanhã', 'reunião com o Pedro sexta', 'amanhã 9h dentista e sexta pagar boleto', 'avisar o chefe amanhã', 'pedir para trocar o pneu sábado', 'pedir o bolo de aniversário amanhã']) assert.equal(le(t), null, t);
});
}
