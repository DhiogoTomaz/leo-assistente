// App em inglês: todo texto de teste/ precisa de tradução em idiomas/en/ (roda scripts/ingles.mjs em memória, sem gravar).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm'; import fs from 'node:fs';
import { montar } from '../scripts/ingles.mjs';
const r = montar(), ler = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('nenhum texto do app ficou sem tradução (acrescente em idiomas/en/app.txt ou paginas.txt)', () => assert.deepEqual(r.faltam, []));
test('nenhuma tradução sobrando no dicionário', () => assert.deepEqual(r.sobram, []));
test('os scripts gerados são JavaScript válido', () => { for (const [f, s] of r.saida) if (f.endsWith('.js')) assert.doesNotThrow(() => new vm.Script(s, { filename: f }), f); });
const c = vm.createContext({}); for (const f of ['teste/js/leo-local.js', 'teste/js/leo-en.js', 'idiomas/en/ingles-app.js']) vm.runInContext(ler(f), c);
test('horas em AM e PM, sem mexer na contagem', () => {
  const casos = { '09:00': '9 AM', '15:30': '3:30 PM', '00:15': '12:15 AM', '12:00': '12 PM', '24:00': '12 AM', '09:00 – 10:30': '9 – 10:30 AM', '11:00 – 13:00': '11 AM – 1 PM', '4:59': '4:59', '10:41 AM': '10:41 AM', 'at 08:05.': 'at 8:05 AM.' };
  for (const [a, b] of Object.entries(casos)) assert.equal(vm.runInContext(`leo12(${JSON.stringify(a)})`, c).replaceAll('\u00a0', ' '), b);
});
test('metas em inglês', () => {
  const m = (t, k) => { const g = vm.runInContext(`leoPlan(${JSON.stringify(t)},new Date('2026-12-25T10:00:00'))`, c); return k.map(x => g[x]); };
  assert.deepEqual(m('I want to run a 5K by March', ['t', 'em', 'n', 'ate']), ['Run a 5K', '🏃', 3, '2027-03-01']);
  assert.deepEqual(m('learn Spanish 5 times a week, 30 minutes a day by the end of June', ['em', 'n', 'min', 'ate']), ['🌎', 5, 30, '2027-06-30']);
  assert.deepEqual(m('Read 12 books this year', ['t', 'em', 'ate']), ['Read 12 books', '📖', '2026-12-31']);
  assert.deepEqual(m('save money in 3 months', ['t', 'em']), ['Save money', '💰']);
  assert.deepEqual(m('meditate every day in the morning', ['n', 'per']), [7, 'manha']);
});
