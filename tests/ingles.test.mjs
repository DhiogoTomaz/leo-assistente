// Leitor de frases em inglês (teste/js/leo-en.js): node --test tests/ingles.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { leoParseEn } = createRequire(import.meta.url)('../teste/js/leo-en.js');
const agora = new Date('2026-12-25T10:00:00'); // sexta-feira
const casos = {
  'Dentist tomorrow at 9am': ['Dentist', '2026-12-26', '09:00', ''],
  'Dentist tomorrow at 9': ['Dentist', '2026-12-26', '09:00', ''],
  'Lunch with Bia Friday at noon': ['Lunch with Bia', '2026-12-25', '12:00', ''],
  'Meeting on January 5 at 3:30 pm': ['Meeting', '2027-01-05', '15:30', ''],
  'Pay rent on the 1st': ['Pay rent', '2027-01-01', '', ''],
  'Call mom tonight at 8': ['Call mom', '2026-12-25', '20:00', ''],
  'Meeting from 2 to 4pm on Tuesday': ['Meeting', '2026-12-29', '14:00', '16:00'],
  'Dinner at 19:30': ['Dinner', '2026-12-25', '19:30', ''],
  'Dinner with Sam on Sunday at 7': ['Dinner with Sam', '2026-12-27', '19:00', ''],
  'Take medicine in 40 minutes': ['Take medicine', '2026-12-25', '10:40', ''],
  'remind me to buy milk tomorrow morning at 8': ['Buy milk', '2026-12-26', '08:00', ''],
  'I have a haircut on Sat at 10:30': ['Haircut', '2026-12-26', '10:30', ''],
  'work from 9 to 5 on monday': ['Work', '2026-12-28', '09:00', '17:00'],
  'conference 10am-2pm 5/12/2027': ['Conference', '2027-05-12', '10:00', '14:00'],
  'study 11 to 1pm tomorrow': ['Study', '2026-12-26', '11:00', '13:00'],
  'flight at half past six tomorrow morning': ['Flight', '2026-12-26', '06:30', ''],
  'pick up kids at quarter to three': ['Pick up kids', '2026-12-25', '14:45', ''],
  'yoga next Friday at 6pm for an hour': ['Yoga', '2027-01-01', '18:00', '19:00'],
  'run 5 miles tomorrow at 6am': ['Run 5 miles', '2026-12-26', '06:00', ''],
  'read 20 pages tonight': ['Read 20 pages', '2026-12-25', '', ''],
  'coffee with May on Monday at 3': ['Coffee with May', '2026-12-28', '15:00', ''],
  'birthday party 9 January 2027 at 7:30pm': ['Birthday party', '2027-01-09', '19:30', ''],
  'Friday at 9 breakfast': ['Breakfast', '2027-01-01', '09:00', ''],
  'party tonight from 9pm to midnight': ['Party', '2026-12-25', '21:00', '24:00'],
  'buy bread': ['Buy bread', '2026-12-25', '', '']
};
for (const [frase, [t, d, h, f]] of Object.entries(casos)) test('inglês: ' + frase, () => assert.deepEqual(leoParseEn(frase, agora), [{ t, d, h, f }]));
test('inglês: repetição', () => {
  assert.deepEqual(leoParseEn('Gym every Monday and Wednesday at 7pm', agora), [{ t: 'Gym', d: '2026-12-28', h: '19:00', f: '', w: [1, 3] }]);
  assert.deepEqual(leoParseEn('team call on weekdays at 9:15 am', agora), [{ t: 'Team call', d: '2026-12-25', h: '09:15', f: '', w: [1, 2, 3, 4, 5] }]);
  assert.deepEqual(leoParseEn('walk the dog every day at 7am', agora), [{ t: 'Walk the dog', d: '2026-12-25', h: '07:00', f: '', w: [0, 1, 2, 3, 4, 5, 6] }]);
});
test('inglês: mais de um compromisso na frase', () => {
  assert.deepEqual(leoParseEn('Dentist tomorrow at 9am and gym at 6pm', agora).map(e => [e.t, e.d, e.h]), [['Dentist', '2026-12-26', '09:00'], ['Gym', '2026-12-26', '18:00']]);
  assert.deepEqual(leoParseEn('Dinner with Ana and Bia tomorrow at 8', agora).map(e => [e.t, e.h]), [['Dinner with Ana and Bia', '20:00']]);
});
test('inglês: vazio e texto estranho não quebram', () => { for (const x of ['', '   ', 'at', '99:99', '13/45 x', null]) assert.ok(Array.isArray(leoParseEn(x, agora))); });
