// Testes rápidos, sem navegador: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const L = require('../js/leo-local.js');
const T = require('../teste/js/leo-local.js'); // as frases novas entram primeiro na versão de teste
const D = require('../js/dados.js');
const agora = new Date('2026-12-09T10:00:00');

test('Léo organiza: separa vários compromissos numa frase', () => {
  assert.deepEqual(L.leoParse('amanhã 9h dentista e sexta 14h pagar boleto até 15h', agora, '2026-12-09'), [
    { t: 'Dentista', d: '2026-12-10', h: '09:00', f: '' },
    { t: 'Pagar boleto', d: '2026-12-11', h: '14:00', f: '15:00' }
  ]);
});

test('Léo organiza: repetição e horário por extenso', () => {
  assert.deepEqual(L.leoParse('toda segunda e quarta 19h academia', agora, '2026-12-09'), [{ t: 'Academia', d: '2026-12-14', h: '19:00', f: '', w: [1, 3] }]);
  assert.deepEqual(L.leoParse('dia 15 às 3 da tarde reunião', agora, '2026-12-09'), [{ t: 'Reunião', d: '2026-12-15', h: '15:00', f: '' }]);
});

for (const [onde, M] of [['oficial', L], ['teste', T]]) {
test(`Léo organiza (${onde}): hora por extenso`, () => {
  const casos = {
    'dentista quinta às três': ['Dentista', '2026-12-10', '15:00', ''],
    'dentista quinta as tres': ['Dentista', '2026-12-10', '15:00', ''],
    'amanhã às oito e meia café': ['Café', '2026-12-10', '08:30', ''],
    'às oito da noite jantar com Ana': ['Jantar com Ana', '2026-12-09', '20:00', ''],
    'jantar amanhã à noite às oito': ['Jantar', '2026-12-10', '20:00', ''],
    'médico amanhã à uma da tarde com a Bia': ['Médico com a Bia', '2026-12-10', '13:00', ''],
    'quinze para as três dentista': ['Dentista', '2026-12-09', '14:45', ''],
    'consulta às vinte e três e quinze': ['Consulta', '2026-12-09', '23:15', ''],
    'almoço ao meio-dia e quinze': ['Almoço', '2026-12-09', '12:15', ''],
    'às 3 e quinze dentista': ['Dentista', '2026-12-09', '15:15', ''],
    'aula das sete às nove da noite': ['Aula', '2026-12-09', '19:00', '21:00'],
    'trabalho das nove às cinco': ['Trabalho', '2026-12-09', '09:00', '17:00'],
    'trabalho das nove ao meio-dia': ['Trabalho', '2026-12-09', '09:00', '12:00'],
    'almoço das onze à uma': ['Almoço', '2026-12-09', '11:00', '13:00'],
    'reunião às duas por três horas': ['Reunião', '2026-12-09', '14:00', '17:00'],
    'consulta às 15h com Ana': ['Consulta com Ana', '2026-12-09', '15:00', '']
  };
  for (const [frase, [t, d, h, f]] of Object.entries(casos)) assert.deepEqual(M.leoParse(frase, agora, '2026-12-09'), [{ t, d, h, f }], frase);
  assert.deepEqual(M.leoParse('amanhã às nove dentista e às três reunião com o João', agora).map(e => [e.t, e.h]), [['Dentista', '09:00'], ['Reunião com o João', '15:00']]);
});

test(`Léo organiza (${onde}): período dito longe da hora`, () => {
  const casos = {
    'hoje à noite às 8 jantar': [['Jantar', '20:00', '']],
    'hoje à noite, às 8, jantar': [['Jantar', '20:00', '']],
    'jantar às 8 hoje à noite': [['Jantar', '20:00', '']],
    'sexta à noite às 7:30 cinema': [['Cinema', '19:30', '']],
    'hoje à tarde às 6 mercado': [['Mercado', '18:00', '']],
    'amanhã de manhã às 5 correr': [['Correr', '05:00', '']],
    'de madrugada às 3 voo': [['Voo', '03:00', '']],
    'aula das 7 às 9 da noite': [['Aula', '19:00', '21:00']],
    'hoje à noite das 7 às 9 aula': [['Aula', '19:00', '21:00']],
    'aula das 8 às 12 da manhã': [['Aula', '08:00', '12:00']],
    'aula das oito às doze da manhã': [['Aula', '08:00', '12:00']],
    'trabalho das 8 às 5 da tarde': [['Trabalho', '08:00', '17:00']],
    'hoje à noite às 8 jantar e às 10 filme': [['Jantar', '20:00', ''], ['Filme', '22:00', '']],
    'hoje à noite às 8 jantar e amanhã às 9 dentista': [['Jantar', '20:00', ''], ['Dentista', '09:00', '']],
    'café da manhã às 8': [['Café da manhã', '08:00', '']],
    'remédio às sete da manhã e à noite': [['Remédio', '07:00', '']],
    'hoje à noite às 20h jantar': [['Jantar', '20:00', '']]
  };
  for (const [frase, r] of Object.entries(casos)) assert.deepEqual(M.leoParse(frase, agora, '2026-12-09').map(e => [e.t, e.h, e.f]), r, frase);
});

test(`Léo organiza (${onde}): número que não é hora fica no título`, () => {
  for (const frase of ['Ligar para as duas irmãs', 'Pagar as três contas', 'Ir a uma festa', 'Estudar três horas', 'Curso de quinze horas', 'Ler vinte e três páginas'])
    assert.deepEqual(M.leoParse(frase, agora, '2026-12-09'), [{ t: frase, d: '2026-12-09', h: '', f: '' }], frase);
});

test(`Léo organiza (${onde}): tempo a partir de agora, dia da semana que vem e dia por extenso`, () => {
  const qui = new Date('2026-12-24T08:40:00'), casos = {
    'ligar pro João daqui 2 horas': ['Ligar pro João', '2026-12-24', '10:40'], 'ligar pro João daqui a 2 horas': ['Ligar pro João', '2026-12-24', '10:40'],
    'tirar o bolo do forno daqui a 40 minutos': ['Tirar o bolo do forno', '2026-12-24', '09:20'], 'remédio daqui a meia hora': ['Remédio', '2026-12-24', '09:10'],
    'reunião daqui a uma hora e meia': ['Reunião', '2026-12-24', '10:10'], 'buscar a Bia em 20 minutos': ['Buscar a Bia', '2026-12-24', '09:00'],
    'médico terça da semana que vem às 10h': ['Médico', '2026-12-29', '10:00'], 'médico semana que vem terça 10h': ['Médico', '2026-12-29', '10:00'],
    'aniversário da vó dia doze': ['Aniversário da vó', '2027-01-12', ''], 'pagar a luz dia vinte e cinco às 9h': ['Pagar a luz', '2026-12-25', '09:00'],
    'correr 5 km em 30 minutos': ['Correr 5 km em 30 minutos', '2026-12-24', ''], 'viagem daqui a 3 dias': ['Viagem', '2026-12-27', '']
  };
  for (const [frase, r] of Object.entries(casos)) assert.deepEqual(M.leoParse(frase, qui, '2026-12-24').map(e => [e.t, e.d, e.h]), [r], frase);
  // perto da meia-noite, vira o dia
  assert.deepEqual(M.leoParse('ligar daqui a 2 horas', new Date('2026-12-27T23:10:00')).map(e => [e.d, e.h]), [['2026-12-28', '01:10']]);
});
}

test('Plano de metas local', () => {
  const p = L.leoPlan('Correr 5 km até março, 3 vezes por semana à noite', agora);
  assert.equal(p.n, 3); assert.equal(p.per, 'noite'); assert.equal(p.ate, '2027-03-01'); assert.ok(p.steps.length >= 8);
});

test('Dados válidos passam sem mudança nenhuma', () => {
  const ev = [
    { id: 'a1', t: '📅 Dentista', d: '2026-12-10', h: '09:00', f: '', ok: false },
    { id: 'a2', t: 'Academia', d: '2026-12-14', h: '19:00', f: '20:00', ok: false, w: [1, 3], x: ['2026-12-16'] },
    { id: 'a3', t: '🏃 Correr', d: '2026-12-12', h: '18:00', f: '18:45', ok: false, g: 'g1', gd: 1, src: 'g', novoCampo: 'fica' },
    { id: 'a4', t: 'Sono', d: '2026-12-12', h: '23:00', f: '24:00', ok: true }
  ];
  assert.deepEqual(D.leoLimpaEventos(structuredClone(ev)), ev);
  const meta = {
    gone: ['sono'], skip: { sono: ['2026-12-10'] }, done: {}, ov: { 'sono@23:00': { t: '😴 Sono', h: '23:30', f: '24:00' } },
    rot: [{ id: 'sono', t: '😴 Sono', h: '22:30', f: '24:00', w: [0, 1, 2, 3, 4, 5, 6] }],
    tasks: [{ id: 't1', t: 'Trabalho', d: '2026-12-10', ok: true, at: 1, okAt: 2 }],
    goals: [{ id: 'g1', t: 'Correr 5 km', em: '🏃', n: 3, min: 45, per: 'noite', ate: '', steps: ['Caminhada'], si: 1, at: 5, pz: false, por: 'Ritmo bom' }],
    sono: { '2026-12-09': { a: '23:00', b: '07:00', q: 3 } }, gday: '2026-12-09', algoNovo: { x: 1 }
  };
  assert.deepEqual(D.leoLimpaDados(structuredClone(meta)), meta);
  const prefs = { nome: 'Ana', tema: 'auto', cor: 'azul', calmo: false, rot: true, ini: 7, modo: 'local', lem: true, ant: 15, meta: 8.5, foto: 'data:image/jpeg;base64,AAAA', gimp: 1, novo: '3.7' };
  assert.deepEqual(D.leoLimpaPrefs(structuredClone(prefs)), prefs);
  const g = { foto: 'https://lh3.googleusercontent.com/a/ACg8ocK=s96-c' };
  assert.deepEqual(D.leoLimpaPrefs(g), g);
});

test('Dados corrompidos ou maliciosos são corrigidos ou descartados', () => {
  const ev = D.leoLimpaEventos([null, 'x', 7, { id: 'b', t: 'x', d: 'ontem' }, { id: {}, t: 'x', d: '2026-12-09' }, { id: 'c', t: { a: 1 }, d: '2026-12-09' },
    { id: 'd', t: 'Ok', d: '2026-12-09', h: '99:99', f: '10:00', w: 'abc', x: 'oi', extra: { muito: 'grande' } }, { id: 'd', t: 'repetido', d: '2026-12-09' }]);
  assert.deepEqual(ev, [{ id: 'd', t: 'Ok', d: '2026-12-09', h: '', f: '', x: [] }]);
  assert.deepEqual(D.leoLimpaEventos({ nao: 'lista' }), []);
  const m = D.leoLimpaDados({ gone: 'x', skip: [], ov: '?', tasks: [7, { id: 't', t: {} }], goals: 'x', sono: { '2026-12-08': { a: 'x' } }, rot: 'ruim', __proto__: { polui: 1 } });
  assert.deepEqual(m.gone, []); assert.deepEqual(m.skip, {}); assert.deepEqual(m.ov, {}); assert.deepEqual(m.tasks, []); assert.deepEqual(m.goals, []); assert.deepEqual(m.sono, {}); assert.equal('rot' in m, false);
  assert.equal({}.polui, undefined);
  const p = D.leoLimpaPrefs({ tema: '<x>', cor: 'red;}', foto: 'javascript:alert(1)', ini: 'abc', meta: null, ant: {}, nome: 'a\u0000b'.repeat(40) });
  assert.deepEqual(Object.keys(p).sort(), ['nome']); assert.equal(p.nome.length, 60); assert.ok(!p.nome.includes('\u0000'));
  assert.equal('foto' in D.leoLimpaPrefs({ foto: 'https://evil.com/x.png' }), false);
  assert.equal('foto' in D.leoLimpaPrefs({ foto: 'https://x.googleusercontent.com.evil.com/a' }), false);
});

for (const pasta of ['../', '../teste/']) test('Feriados do Brasil e nomes de datas viram o dia certo em ' + pasta, () => {
  const vm = require('node:vm'), fs = require('node:fs'), c = vm.createContext({});
  for (const a of ['leo-local', 'feriados']) vm.runInContext(fs.readFileSync(new URL(pasta + 'js/' + a + '.js', import.meta.url), 'utf8'), c);
  const le = s => JSON.parse(vm.runInContext(`JSON.stringify(leoParse(${JSON.stringify(s)}, new Date(2026, 11, 25, 10, 0)))`, c))[0];
  const nac = JSON.parse(vm.runInContext(`JSON.stringify(Object.entries(leoFeriados(2027)).filter(x => x[1].some(y => y.k === 'n')).map(x => x[0]))`, c));
  assert.deepEqual(nac.sort(), ['2027-01-01', '2027-03-26', '2027-04-21', '2027-05-01', '2027-09-07', '2027-10-12', '2027-11-02', '2027-11-15', '2027-11-20', '2027-12-25']);
  assert.equal(vm.runInContext("[2026,2028,2030].map(y => leoYmd(leoPascoa(y))).join()", c), '2026-04-05,2028-04-16,2030-04-21');
  assert.equal(le('viajar no carnaval').d, '2027-02-06');
  assert.equal(le('almoço no dia das mães às 12h').d, '2027-05-09');
  assert.equal(le('festa no réveillon às 22h').d, '2026-12-31');
  assert.equal(le('comprar presente de natal').t, 'Comprar presente de natal');
});

for (const [onde, M] of [['oficial', L], ['teste', T]]) test(`Léo organiza (${onde}): "todo dia 5" repete todo mês; "todo dia 9h" continua diário`, () => {
  const N = new Date(2026, 11, 25, 10, 0), u = s => M.leoParse(s, N)[0];
  assert.deepEqual([u('pagar aluguel todo dia 5').d, u('pagar aluguel todo dia 5').dm], ['2027-01-05', 5]);
  assert.deepEqual([u('pagar o cartão todo mês dia 10 às 9h').dm, u('pagar o cartão todo mês dia 10 às 9h').h], [10, '09:00']);
  assert.equal(u('fatura dia 31 de todo mês').dm, 31);
  assert.equal(u('pagar luz dia 5').dm, undefined);
  assert.equal(u('reunião todo dia 9h').w.length, 7);
  assert.equal(u('correr todo dia 5 km').w.length, 7);
});

for (const [onde, M] of [['oficial', L], ['teste', T]]) test(`Léo organiza (${onde}): viagens e férias de vários dias`, () => {
  const n = new Date('2026-12-26T10:00:00'), r = f => M.leoParse(f, n).map(e => [e.t, e.d, e.h, e.ate, e.w]);
  const casos = {
    'férias do dia 4 ao dia 20 de janeiro': [['Férias', '2027-01-04', '', '2027-01-20', undefined]],
    'viagem de 10 a 15 de janeiro': [['Viagem', '2027-01-10', '', '2027-01-15', undefined]],
    'férias de 20 de dezembro a 5 de janeiro': [['Férias', '2026-12-20', '', '2027-01-05', undefined]],
    'viagem do dia 28 ao dia 3': [['Viagem', '2026-12-28', '', '2027-01-03', undefined]],
    'viagem dia 10 de janeiro por 5 dias': [['Viagem', '2027-01-10', '', '2027-01-14', undefined]],
    'aula de 8 a 15 de janeiro às 9h': [['Aula', '2027-01-08', '09:00', '2027-01-15', [0, 1, 2, 3, 4, 5, 6]]],
    'dentista dia 10 de janeiro e viagem de 12 a 18 de janeiro': [['Dentista', '2027-01-10', '', undefined, undefined], ['Viagem', '2027-01-12', '', '2027-01-18', undefined]],
    'prova dia 10 e 15 de janeiro': [['Prova', '2027-01-10', '', undefined, undefined], ['Prova', '2027-01-15', '', undefined, undefined]],
    'reunião dia 10 das 8 às 12': [['Reunião', '2027-01-10', '08:00', undefined, undefined]]
  };
  for (const [f, e] of Object.entries(casos)) assert.deepEqual(r(f), e, f);
});

for (const [onde, M] of [['oficial', L], ['teste', T]]) test(`Léo organiza (${onde}): remédio de tantas em tantas horas`, () => {
  const n = new Date('2026-12-26T10:00:00'), r = f => M.leoParse(f, n).map(e => [e.t, e.d, e.h, e.ate]);
  assert.deepEqual(r('amoxicilina de 8 em 8 horas por 7 dias'), [['Amoxicilina', '2026-12-26', '14:00', '2027-01-01'], ['Amoxicilina', '2026-12-26', '22:00', '2027-01-01'], ['Amoxicilina', '2026-12-27', '06:00', '2027-01-02']]);
  assert.deepEqual(r('antibiótico de 12 em 12 horas começando amanhã às 8 por dez dias'), [['Antibiótico', '2026-12-27', '08:00', '2027-01-05'], ['Antibiótico', '2026-12-27', '20:00', '2027-01-05']]);
  /* o total de doses é o da receita: 7 dias de 8 em 8 horas = 21 */
  const dias = (a, b) => (new Date(b) - new Date(a)) / 864e5 + 1;
  assert.equal(M.leoParse('amoxicilina de 8 em 8 horas por 7 dias', n).reduce((s, e) => s + dias(e.d, e.ate), 0), 21);
});

for (const [onde, M] of [['oficial', L], ['teste', T]]) test(`Léo organiza (${onde}): aviso próprio e dias da semana sem vírgula`, () => {
  const n = new Date('2026-12-26T10:00:00'), r = f => M.leoParse(f, n).map(e => [e.t, e.d, e.h, e.av]);
  assert.deepEqual(r('prova amanhã 8h, me avisa 1 hora antes'), [['Prova', '2026-12-27', '08:00', 60]]);
  assert.deepEqual(r('me lembra 1 hora antes do dentista amanhã 9h'), [['Dentista', '2026-12-27', '09:00', 60]]);
  assert.deepEqual(r('dentista amanhã 9h, me avisa meia hora antes e sexta 14h pagar boleto'), [['Dentista', '2026-12-27', '09:00', 30], ['Pagar boleto', '2027-01-01', '14:00', undefined]]);
  assert.deepEqual(M.leoParse('academia segunda quarta e sexta às 7', n).map(e => e.d), ['2026-12-28', '2026-12-30', '2027-01-01']);
});

/* leitor junto com feriados.js, como na página */
function leitorPagina(onde) {
  const vm = require('node:vm'), fs = require('node:fs'), c = vm.createContext({});
  for (const a of ['leo-local', 'feriados']) vm.runInContext(fs.readFileSync(new URL((onde === 'teste' ? '../teste/' : '../') + 'js/' + a + '.js', import.meta.url), 'utf8'), c);
  return (f, n) => JSON.parse(vm.runInContext(`JSON.stringify(leoParse(${JSON.stringify(f)}, new Date(${+n})))`, c));
}

for (const [onde, M] of [['oficial', L], ['teste', T]]) test(`Léo organiza (${onde}): mês que vem, fim do mês e virada do ano`, () => {
  const le = leitorPagina(onde), n = new Date('2026-12-27T10:00:00'), r = (f, q = n) => le(f, q).map(e => [e.t, e.d, e.h]);
  const casos = {
    'pagar o IPVA mês que vem': [['Pagar o IPVA', '2027-01-01', '']],
    'dentista mês que vem dia 10 às 9h': [['Dentista', '2027-01-10', '09:00']],
    'pagar aluguel no fim do mês': [['Pagar aluguel', '2026-12-31', '']],
    'reunião no fim do mês que vem': [['Reunião', '2027-01-31', '']],
    'voltar ao dentista daqui a 6 meses': [['Voltar ao dentista', '2027-06-27', '']],
    'revisão do carro em março': [['Revisão do carro em março', '2027-03-01', '']],
    'viagem fim de semana que vem': [['Viagem', '2027-01-02', '']],
    'reunião na primeira segunda de janeiro às 9h': [['Reunião', '2027-01-04', '09:00']],
    'ceia de ano novo às 21h': [['Ceia de ano novo', '2026-12-31', '21:00']],
    'almoço de ano novo': [['Almoço de ano novo', '2027-01-01', '']],
    'réveillon em Copacabana às 22h': [['Réveillon em Copacabana', '2026-12-31', '22:00']],
    'comprar roupa branca amanhã e ceia de ano novo às 21h': [['Comprar roupa branca', '2026-12-28', ''], ['Ceia de ano novo', '2026-12-31', '21:00']],
    'dentista amanhã 9h e pagar IPVA mês que vem': [['Dentista', '2026-12-28', '09:00'], ['Pagar IPVA', '2027-01-01', '']]
  };
  for (const [f, e] of Object.entries(casos)) assert.deepEqual(r(f), e, f);
  /* não são datas */
  for (const f of ['comprar presente de natal', 'lista de compras do ano novo', 'relatório de março']) assert.equal(r(f)[0][1], '2026-12-27', f);
  /* no começo do mês, "mês que vem dia 10" não é o dia 10 deste mês; dia 31 cabe em mês curto */
  assert.equal(r('dentista mês que vem dia 10', new Date('2027-01-05T10:00:00'))[0][1], '2027-02-10');
  assert.equal(r('trocar o óleo daqui a um mês', new Date('2027-01-31T10:00:00'))[0][1], '2027-02-28');
  assert.equal(r('ano novo na casa da vó', new Date('2027-01-01T10:00:00'))[0][1], '2027-01-01');
});

for (const [onde, M] of [['oficial', L], ['teste', T]]) test(`Léo organiza (${onde}): a cada 2 semanas, dia sim dia não, 3 vezes ao dia`, () => {
  const le = leitorPagina(onde), n = new Date('2026-12-27T10:00:00'), r = f => le(f, n).map(e => [e.t, e.d, e.h, e.cd, e.w]);
  assert.deepEqual(r('faxina toda sexta a cada 15 dias às 8h'), [['Faxina', '2027-01-01', '08:00', 14, undefined]]);
  assert.deepEqual(r('faxina de 15 em 15 dias sexta às 8h'), [['Faxina', '2027-01-01', '08:00', 14, undefined]]);
  assert.deepEqual(r('academia dia sim dia não às 7h'), [['Academia', '2026-12-27', '07:00', 2, undefined]]);
  assert.deepEqual(r('regar as plantas a cada 3 dias'), [['Regar as plantas', '2026-12-27', '', 3, undefined]]);
  assert.deepEqual(le('tomar vitamina 3 vezes ao dia', n).map(e => e.h).sort(), ['06:00', '14:00', '22:00']);
  assert.equal(r('academia 3 vezes por semana')[0][3], undefined);
});

for (const onde of ['oficial', 'teste']) test('Léo organiza (' + onde + '): quinto dia útil, primeira segunda do mês e parcelas', () => {
  const le = leitorPagina(onde), n = new Date('2026-12-28T10:00:00'), r = f => le(f, n).map(e => [e.t, e.d, e.h, e.dm || e.mp, e.ate]);
  assert.deepEqual(r('salário todo quinto dia útil'), [['Salário', '2027-01-07', '', 'u5', undefined]]);
  assert.deepEqual(r('pagar salário no quinto dia útil'), [['Pagar salário', '2027-01-07', '', undefined, undefined]]);
  assert.deepEqual(r('reunião toda primeira segunda do mês às 10h'), [['Reunião', '2027-01-04', '10:00', 's1-1', undefined]]);
  assert.deepEqual(r('happy hour toda última sexta do mês às 18h'), [['Happy hour', '2027-01-29', '18:00', 's-1-5', undefined]]);
  assert.deepEqual(r('pagar IPTU em 10 vezes a partir de janeiro'), [['Pagar IPTU', '2027-01-01', '', 1, '2027-10-01']]);
  assert.deepEqual(r('geladeira em 12x todo dia 10'), [['Geladeira', '2027-01-10', '', 10, '2027-12-10']]);
  assert.deepEqual(r('dividir a conta em 3 vezes'), [['Dividir a conta em 3 vezes', '2026-12-28', '', undefined, undefined]]);
  /* quinto dia útil de cada mês de 2027, com sábado contando, como na regra do salário */
  const vm = require('node:vm'), fs = require('node:fs'), c = vm.createContext({});
  for (const a of ['leo-local', 'feriados']) vm.runInContext(fs.readFileSync(new URL((onde === 'teste' ? '../teste/' : '../') + 'js/' + a + '.js', import.meta.url), 'utf8'), c);
  assert.equal(vm.runInContext("[0,1,2,3,4,5,6,7,8,9,10,11].map(m=>leoMp('u5',2027,m).getDate()).join()", c), '7,5,5,6,7,5,6,6,6,6,6,6');
});

for (const onde of ['oficial', 'teste']) test('Léo organiza (' + onde + '): dias da semana abreviados, de tal a tal dia e repetição com fim', () => {
  const le = leitorPagina(onde), n = new Date('2026-12-28T10:00:00'), r = f => le(f, n).map(e => [e.t, e.d, e.h, (e.w || []).join(''), e.ate]);
  for (const f of ['academia seg qua sex 14h', 'academia seg, qua e sex às 14h', 'academia seg/qua/sex 14h']) assert.deepEqual(r(f), [['Academia', '2026-12-28', '14:00', '135', undefined]], f);
  assert.deepEqual(r('qui 15h dentista'), [['Dentista', '2026-12-31', '15:00', '', undefined]]);
  assert.equal(r('trabalho de terça a sábado 14h')[0][3], '23456');
  assert.deepEqual(r('aula de inglês terças e quintas 19h até junho'), [['Aula de inglês', '2026-12-29', '19:00', '24', '2027-06-30']]);
  assert.deepEqual(r('fisioterapia toda quarta às 9h por 2 meses'), [['Fisioterapia', '2026-12-30', '09:00', '3', '2027-02-27']]);
  assert.equal(r('inglês toda terça 19h até 30/6')[0][4], '2027-06-30');
  assert.deepEqual(r('trabalhar toda segunda das 14 até as 18h'), [['Trabalhar', '2026-12-28', '14:00', '1', undefined]]);
  for (const f of ['ter que ligar pro banco', 'dom Pedro e o sexto livro']) assert.equal(r(f)[0][3], '', f);
});

for (const onde of ['oficial', 'teste']) test('Comandos (' + onde + '): desmarcar e remarcar falando', () => {
  const vm = require('node:vm'), fs = require('node:fs'), c = vm.createContext({}), n = +new Date('2026-12-28T10:00:00');
  for (const a of ['leo-local', 'feriados', 'comando']) vm.runInContext(fs.readFileSync(new URL((onde === 'teste' ? '../teste/' : '../') + 'js/' + a + '.js', import.meta.url), 'utf8'), c);
  const q = f => JSON.parse(vm.runInContext(`JSON.stringify(leoComando(${JSON.stringify(f)}, new Date(${n})))`, c));
  assert.deepEqual(q('desmarca o dentista de quinta'), { a: 'tira', t: 'dentista', d: '2026-12-31' });
  assert.deepEqual(q('Léo, cancela a reunião das 15h'), { a: 'tira', t: 'reuniao', h: '15:00' });
  assert.deepEqual(q('passa o dentista de terça para quinta'), { a: 'muda', t: 'dentista', d: '2026-12-29', pd: '2026-12-31' });
  assert.deepEqual(q('passar a reunião de amanhã para sexta às 15h'), { a: 'muda', t: 'reuniao', d: '2026-12-29', pd: '2027-01-01', ph: '15:00' });
  assert.deepEqual(q('remarca a academia das 7h pras 8h'), { a: 'muda', t: 'academia', h: '07:00', ph: '08:00' });
  for (const f of ['passar no mercado', 'passar roupa para a viagem', 'dentista amanhã 9h', 'mudar de emprego']) assert.equal(q(f), null, f);
});

for (const [onde, M] of [['oficial', L], ['teste', T]]) test('Metas (' + onde + '): o dia e a hora que a pessoa disse valem', () => {
  const n = new Date('2026-12-30T13:00:00'), r = f => { const p = M.leoPlan(f, n); return [p.t, p.n, p.min, (p.dias || []).join(''), p.hora || '', p.ate, p.de || '']; };
  assert.deepEqual(r('Correr toda segunda, às sete.'), ['Correr', 1, 45, '1', '07:00', '', '']);
  assert.deepEqual(r('ir pra academia seg qua sex 7h'), ['Ir pra academia', 3, 60, '135', '07:00', '', '']);
  assert.deepEqual(r('correr terças e quintas à noite'), ['Correr', 2, 45, '24', '', '', '']);
  assert.deepEqual(r('acordar às 5h todo dia'), ['Acordar', 7, 45, '0123456', '05:00', '', '']);
  assert.deepEqual(r('meditar 10 minutos antes de dormir'), ['Meditar antes de dormir', 7, 10, '', '', '', '']);
  assert.deepEqual(r('estudar 2 horas por dia pro concurso'), ['Estudar pro concurso', 7, 120, '', '', '', '']);
  assert.deepEqual(r('correr duas vezes por semana'), ['Correr', 2, 45, '', '', '', '']);
});

for (const [onde, M] of [['oficial', L], ['teste', T]]) test('Metas (' + onde + '): promessa de fim de ano não vence em dois dias', () => {
  const n = new Date('2026-12-30T13:00:00'), r = (f, q = n) => { const p = M.leoPlan(f, q); return [p.t, p.ate, p.de || '']; };
  assert.deepEqual(r('Ler 12 livros este ano'), ['Ler 12 livros', '2027-12-31', '']);
  assert.deepEqual(r('Ler 12 livros este ano', new Date('2026-06-10T10:00:00')), ['Ler 12 livros', '2026-12-31', '']);
  assert.deepEqual(r('juntar 5 mil reais em 2027'), ['Juntar 5 mil reais', '2027-12-31', '']);
  assert.deepEqual(r('guardar dinheiro ano que vem'), ['Guardar dinheiro', '2027-12-31', '']);
  assert.deepEqual(r('voltar a treinar em janeiro'), ['Voltar a treinar', '', '2027-01-01']);
  assert.deepEqual(r('começar a nadar dia 20 de janeiro'), ['Começar a nadar', '', '2027-01-20']);
  assert.deepEqual(r('Correr 5 km até março'), ['Correr 5 km', '2027-03-01', '']);
});

for (const [onde, M] of [['oficial', L], ['teste', T]]) {
test(`Léo organiza (${onde}): "Dr. Paulo", "todo dia útil", "7 e meia" e "a partir de"`, () => {
  const n = new Date('2026-12-30T13:00:00'), r = t => M.leoParse(t, n).map(e => [e.t, e.d, e.h, ...(e.w ? [e.w.join('')] : e.dm ? ['dm' + e.dm] : [])]);
  assert.deepEqual(r('consulta com Dr. Paulo dia 7 às 14h'), [['Consulta com Dr. Paulo', '2027-01-07', '14:00']]);
  assert.deepEqual(r('Dra. Ana quinta 15h e Sr. José sexta 10h'), [['Dra. Ana', '2026-12-31', '15:00'], ['Sr. José', '2027-01-01', '10:00']]);
  assert.deepEqual(r('dentista amanhã 9h. mercado sexta'), [['Dentista', '2026-12-31', '09:00'], ['Mercado', '2027-01-01', '']]);
  assert.deepEqual(r('buscar as crianças 17h30 todo dia útil'), [['Buscar as crianças', '2026-12-30', '17:30', '12345']]);
  assert.deepEqual(r('academia todos os dias úteis às 6h'), [['Academia', '2026-12-30', '06:00', '12345']]);
  assert.deepEqual(r('remédio todo dia às 8h'), [['Remédio', '2026-12-30', '08:00', '0123456']]);
  assert.deepEqual(r('amanhã 7 e meia café'), [['Café', '2026-12-31', '07:30']]);
  assert.deepEqual(r('comprar 2 e meia kg de carne amanhã'), [['Comprar 2 e meia kg de carne', '2026-12-31', '']]);
  assert.deepEqual(r('aula das 19 às 21:30 segunda a quinta a partir de 1 de fevereiro'), [['Aula', '2027-02-01', '19:00', '1234']]);
  assert.deepEqual(r('natação terça e quinta 8h a partir de 1º de fevereiro'), [['Natação', '2027-02-02', '08:00', '24']]);
  assert.deepEqual(r('aluguel todo dia 5 a partir de março'), [['Aluguel', '2027-03-05', '', 'dm5']]);
  assert.deepEqual(r('curso a partir de segunda'), [['Curso', '2027-01-04', '']]);
  assert.deepEqual(r('loja aberta amanhã a partir das 19h'), [['Loja aberta', '2026-12-31', '19:00']]);
});

test(`Perguntas (${onde}): o que é pergunta e o que continua sendo compromisso`, async () => {
  const vm = await import('node:vm'), fs = await import('node:fs');
  const c = {}; vm.createContext(c);
  for (const a of ['leo-local', 'feriados', 'pergunta']) vm.runInContext(fs.readFileSync(new URL((onde === 'teste' ? '../teste/' : '../') + 'js/' + a + '.js', import.meta.url), 'utf8'), c);
  const n = new Date('2026-12-30T13:00:00'), r = t => { const o = c.leoPergunta(t, n); return o && [o.q, o.nome || (o.dias || []).join(' '), o.h || o.per || o.depois || ''].join('|'); };
  const sim = { 'tô livre sábado?': 'livre|2027-01-02|', 'estou livre sábado': 'livre|2027-01-02|', 'sábado eu tô livre?': 'livre|2027-01-02|', 'to livre amanha a noite': 'livre|2026-12-31|noite', 'tô livre dia 10 às 15h?': 'livre|2027-01-10|15:00', 'tô livre sexta ou sábado?': 'livre|2027-01-01 2027-01-02|',
    'tô livre no fim de semana?': 'livre|2027-01-02 2027-01-03|', 'tô livre hoje depois das 18h?': 'livre|2026-12-30|18:00', 'o que eu tenho amanhã?': 'agenda|2026-12-31|', 'o que tenho hoje': 'agenda|2026-12-30|', 'tenho alguma coisa amanhã?': 'agenda|2026-12-31|', 'minha agenda de segunda': 'agenda|2027-01-04|',
    'quando é o dentista?': 'quando|dentista|', 'que horas é o dentista': 'quando|dentista|', 'tenho dentista amanhã?': 'quando|dentista|', 'quando é o carnaval?': 'quando|carnaval|', 'qual meu próximo compromisso?': 'prox||' };
  for (const [t, v] of Object.entries(sim)) assert.equal(r(t), v, t);
  for (const t of ['tenho dentista amanhã', 'tenho reunião sexta 10h', 'tenho compromisso sexta às 10h', 'tem festa sábado', 'minha consulta amanhã 9h', 'quando chegar em casa ligar para a mãe', 'que tal cinema sábado 20h', 'dia livre sábado', 'estou de férias de 4 a 20 de janeiro', 'almoço sábado?', 'agenda da escola segunda',
    'minha semana de provas começa segunda', 'meu dia de folga sexta', 'minha agenda nova chega amanhã', 'tenho que ligar pro banco amanhã?', 'perguntar quando é a prova amanhã', '', '?']) assert.equal(r(t), null, t);
});
}

for (const [onde, M] of [['oficial', L], ['teste', T]]) {
test('Metas (' + onde + '): dias da semana ditos sem "toda" repetem toda semana', () => {
  const n = new Date('2026-12-31T14:10:00'), r = f => { const p = M.leoPlan(f, n); return [p.t, p.n, (p.dias || []).join(''), p.hora || '', p.ate, p.de || '']; };
  assert.deepEqual(r('Caminhar segunda, quarta e sexta às 7 da manhã'), ['Caminhar', 3, '135', '07:00', '', '']);
  assert.deepEqual(r('academia terça e quinta às 19h'), ['Academia', 2, '24', '19:00', '', '']);
  assert.deepEqual(r('correr segunda quarta e sexta'), ['Correr', 3, '135', '', '', '']);
  assert.deepEqual(r('ir à igreja domingo às 9h'), ['Ir à igreja', 1, '0', '09:00', '', '']);
  assert.deepEqual(r('estudar de segunda a sexta à noite'), ['Estudar', 5, '12345', '', '', '']);
  assert.deepEqual(r('natação terça e quinta de manhã até junho'), ['Natação', 2, '24', '', '2027-06-30', '']);
  // prazo, começo e nome não viram repetição
  assert.deepEqual(r('entregar o projeto até sexta'), ['Entregar o projeto', 3, '', '', '2027-01-01', '']);
  assert.deepEqual(r('voltar a treinar na segunda').slice(2), ['', '', '', '2027-01-04']);
  assert.deepEqual(r('estudar para a prova de sexta').slice(1), [5, '', '', '2027-01-01', '']);
  assert.deepEqual(r('fazer a segunda faculdade'), ['Fazer a segunda faculdade', 5, '', '', '', '']);
  assert.deepEqual(r('beber 2 litros de água por dia'), ['Beber 2 litros de água', 7, '', '', '', '']);
  assert.equal(r('dormir mais cedo')[0], 'Dormir mais cedo');
  assert.equal(r('tirar a carteira de motorista')[0], 'Tirar a carteira de motorista');
});

test('Léo organiza (' + onde + '): meia-noite, "jantar às 8", nome de rua e "primeiro de janeiro"', () => {
  const n = new Date('2026-12-31T14:10:00'), r = (t, q = n) => M.leoParse(t, q).map(e => [e.t, e.d, e.h, ...(e.f ? [e.f] : [])]);
  assert.deepEqual(r('ligar para a vó à meia-noite'), [['Ligar para a vó', '2027-01-01', '00:00']]);
  assert.deepEqual(r('brinde 31/12 à meia-noite', new Date('2026-12-20T10:00:00')), [['Brinde', '2027-01-01', '00:00']]);
  assert.deepEqual(r('voo sábado à meia-noite'), [['Voo', '2027-01-02', '00:00']]);
  assert.deepEqual(r('jantar sábado às 8'), [['Jantar', '2027-01-02', '20:00']]);
  assert.deepEqual(r('jantar das 8 às 10'), [['Jantar', '2026-12-31', '20:00', '22:00']]);
  assert.deepEqual(r('hoje às 8 jantar e às 10 filme'), [['Jantar', '2026-12-31', '20:00'], ['Filme', '2026-12-31', '22:00']]);
  assert.deepEqual(r('comprar jantar amanhã às 11'), [['Comprar jantar', '2027-01-01', '11:00']]);
  assert.deepEqual(r('dentista hoje às 9h'), [['Dentista', '2026-12-31', '09:00']]);
  assert.deepEqual(r('consulta dia 8 às 14h na rua 15 de novembro'), [['Consulta na rua 15 de novembro', '2027-01-08', '14:00']]);
  assert.deepEqual(r('entrega na avenida 9 de julho amanhã 10h'), [['Entrega na avenida 9 de julho', '2027-01-01', '10:00']]);
  assert.deepEqual(r('prova 15 de novembro'), [['Prova', '2027-11-15', '']]);
  assert.deepEqual(r('primeiro de janeiro às 12h almoço'), [['Almoço', '2027-01-01', '12:00']]);
  assert.deepEqual(r('vinte e cinco de março reunião 10h'), [['Reunião', '2027-03-25', '10:00']]);
  assert.deepEqual(M.leoParse('remédio de 8 em 8 horas hoje às 8h', n)[0].h, '16:00');
});
}

for (const [onde, M] of [['oficial', L], ['teste', T]]) test('Léo organiza (' + onde + '): a cada 6 meses, todo ano, "seg a sex" e "9-10h"', () => {
  const n = new Date('2027-01-01T14:10:00'), r = t => M.leoParse(t, n).map(e => [e.t, e.d, e.h + (e.f ? '-' + e.f : ''), e.mp || (e.dm ? 'dm' + e.dm : '') || (e.w || []).join('') || '']);
  assert.deepEqual(r('dentista dia 12 às 9h a cada 6 meses'), [['Dentista', '2027-01-12', '09:00', 'm6-12']]);
  assert.deepEqual(r('revisão do carro de 6 em 6 meses a partir de março'), [['Revisão do carro', '2027-03-01', '', 'm6-1']]);
  assert.deepEqual(r('aniversário do pai dia 12/5 todo ano'), [['Aniversário do pai', '2027-05-12', '', 'm12-12']]);
  assert.deepEqual(r('aniversário da Ana 3 de março'), [['Aniversário da Ana', '2027-03-03', '', 'm12-3']]);
  assert.deepEqual(r('renovar passaporte dia 3/2 a cada 2 anos'), [['Renovar passaporte', '2027-02-03', '', 'm24-3']]);
  assert.deepEqual(r('visitar a vó todo mês'), [['Visitar a vó', '2027-01-01', '', 'dm1']]);
  // festa com hora, prazo e feriado continuam uma vez só
  assert.deepEqual(r('aniversário da Ana sábado às 20h'), [['Aniversário da Ana', '2027-01-02', '20:00', '']]);
  assert.deepEqual(r('revisão do carro em 6 meses'), [['Revisão do carro', '2027-07-01', '', '']]);
  assert.deepEqual(r('buscar a Ana na escola às 17:30 seg a sex'), [['Buscar a Ana na escola', '2027-01-01', '17:30', '12345']]);
  assert.deepEqual(r('reunião 9-10h amanhã'), [['Reunião', '2027-01-02', '09:00-10:00', '']]);
  assert.deepEqual(r('reunião amanhã de 9 a 10'), [['Reunião', '2027-01-02', '09:00-10:00', '']]);
  assert.deepEqual(r('remédio às 8h, 14h e 20h todo dia').map(x => x[2] + ' ' + x[3]), ['08:00 0123456', '14:00 0123456', '20:00 0123456']);
  assert.deepEqual(r('férias de 4 a 18 de janeiro'), [['Férias', '2027-01-04', '', '']]);
  assert.deepEqual(r('dia 10 às 12h almoço'), [['Almoço', '2027-01-10', '12:00', '']]);
});
