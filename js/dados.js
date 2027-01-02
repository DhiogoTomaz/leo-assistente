/* Léo: validação dos dados salvos.
   Tudo o que vem do localStorage, do Google Drive ou de um arquivo importado passa por aqui antes de ser usado.
   Regras: dado válido volta igual (mesmos campos e valores); dado inválido é corrigido ou descartado,
   para que um arquivo corrompido não trave o app. */
var LEO_DATA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
var LEO_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
var LEO_MAX_TEXTO = 300;

function leoObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
/* Ids e chaves que viram nomes de propriedade: nada de __proto__, constructor, toString... (travariam a agenda). */
function leoIdOk(id) { return !!id && !(id in Object.prototype); }
/* Cópia rasa só das chaves próprias, sem __proto__ (Object.assign trocaria o protótipo da cópia). */
function leoCopia(m) { var o = {}; if (leoObj(m)) for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k) && k !== '__proto__') o[k] = m[k]; return o; }
function leoSimples(v) { return typeof v === 'string' || (typeof v === 'number' && isFinite(v)); }
function leoHoraOk(v, fim) { return v === '' || LEO_HORA.test(v) || (fim && v === '24:00'); }
/* Texto curto: tira caracteres de controle (menos tab e quebra de linha) e limita o tamanho. */
var LEO_CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+/g;
function leoTexto(v, max) {
  if (typeof v !== 'string') v = v == null ? '' : String(v);
  if (LEO_CTRL.test(v)) { LEO_CTRL.lastIndex = 0; v = v.replace(LEO_CTRL, ' '); }
  LEO_CTRL.lastIndex = 0;
  max = max || LEO_MAX_TEXTO;
  return v.length > max ? v.slice(0, max) : v;
}
function leoDias(w) {
  if (!Array.isArray(w)) return null;
  var o = [];
  for (var i = 0; i < w.length; i++) { var n = w[i]; if (Number.isInteger(n) && n >= 0 && n <= 6 && o.indexOf(n) < 0) o.push(n); }
  return o.length ? o : null;
}
function leoDatas(a) { return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string' && LEO_DATA.test(x); }) : []; }
/* Copia só campos simples (texto, número, sim/não) que o app não conhece, para não perder nada de versões futuras. */
function leoExtras(src, dst, conhecidos) {
  for (var k in src) {
    if (!Object.prototype.hasOwnProperty.call(src, k) || conhecidos.indexOf(k) >= 0 || k === '__proto__') continue;
    var v = src[k];
    if (typeof v === 'boolean' || (typeof v === 'number' && isFinite(v))) dst[k] = v;
    else if (typeof v === 'string') dst[k] = leoTexto(v, 500);
  }
  return dst;
}

/* Passos de uma tarefa ou compromisso (Modo foco, "Dividir em passos"): [{t, ok}], no máximo 8, texto curto. */
function leoPassos(L) {
  if (!Array.isArray(L)) return null;
  var o = [];
  for (var i = 0; i < L.length && o.length < 8; i++) {
    var p = L[i]; if (!leoObj(p) || !leoSimples(p.t)) continue;
    var t = leoTexto(p.t, 80).trim(); if (t) o.push({ t: t, ok: !!p.ok });
  }
  return o.length ? o : null;
}

var LEO_EV_CAMPOS = ['id', 't', 'd', 'h', 'f', 'ok', 'w', 'dm', 'mp', 'cd', 'ate', 'av', 'x', 'n', 'g', 'gd', 'gs', 'src', 'ps'];
/* Um compromisso: {id, t, d, h, f, ok, w?, x?, n?, g?, gd?, gs?, src?} */
function leoLimpaEvento(e) {
  if (!leoObj(e) || !leoSimples(e.id) || !leoSimples(e.t) || typeof e.d !== 'string' || !LEO_DATA.test(e.d)) return null;
  var o = { id: leoTexto(e.id, 64), t: leoTexto(e.t), d: e.d };
  if (!leoIdOk(o.id)) return null;
  if ('h' in e) o.h = typeof e.h === 'string' && leoHoraOk(e.h) ? e.h : '';
  if ('f' in e) o.f = typeof e.f === 'string' && leoHoraOk(e.f, true) && o.h ? e.f : '';
  if ('ok' in e) o.ok = !!e.ok;
  if ('w' in e) { var w = leoDias(e.w); if (w) o.w = w; }
  if (Number.isInteger(e.dm) && e.dm >= 1 && e.dm <= 31 && !o.w) o.dm = e.dm;
  if (typeof e.mp === 'string' && /^(u(-1|[1-9]|1\d|2[0-2])|s(-1|[1-4])-[0-6]|m([2-9]|[1-5]\d|60)-([1-9]|[12]\d|3[01]))$/.test(e.mp) && !o.w && !o.dm) o.mp = e.mp;
  if (Number.isInteger(e.cd) && e.cd >= 2 && e.cd <= 84 && !o.w && !o.dm && !o.mp) o.cd = e.cd;
  if (typeof e.ate === 'string' && LEO_DATA.test(e.ate) && (e.ate > e.d || (e.ate === e.d && (o.w || o.dm || o.mp || o.cd)))) o.ate = e.ate;
  if (Number.isInteger(e.av) && e.av >= 0 && e.av <= 10080) o.av = e.av;
  if ('x' in e) o.x = leoDatas(e.x);
  if ('n' in e) o.n = leoTexto(e.n, 500);
  if ('g' in e) o.g = leoTexto(e.g, 64);
  if ('gd' in e) o.gd = e.gd ? 1 : 0;
  if ('gs' in e) o.gs = leoTexto(e.gs, 20);
  if ('src' in e) o.src = leoTexto(e.src, 20);
  if ('ps' in e) { var ps = leoPassos(e.ps); if (ps) o.ps = ps; }
  return leoExtras(e, o, LEO_EV_CAMPOS);
}
function leoLimpaEventos(L) {
  if (!Array.isArray(L)) return [];
  var out = [], ids = {};
  for (var i = 0; i < L.length && out.length < 20000; i++) {
    var e = leoLimpaEvento(L[i]);
    if (e && !ids['_' + e.id]) { ids['_' + e.id] = 1; out.push(e); }
  }
  return out;
}

function leoLimpaRotina(r) {
  if (!leoObj(r) || typeof r.id !== 'string' || !leoSimples(r.t) || typeof r.h !== 'string' || !LEO_HORA.test(r.h)) return null;
  var w = leoDias(r.w); if (!w || !leoIdOk(r.id)) return null;
  var o = { id: leoTexto(r.id, 64), t: leoTexto(r.t), h: r.h, f: typeof r.f === 'string' && leoHoraOk(r.f, true) ? r.f : '', w: w };
  if ('n' in r) o.n = leoTexto(r.n, 500);
  return o;
}
function leoLimpaTarefa(x) {
  if (!leoObj(x) || !leoSimples(x.id) || !leoSimples(x.t)) return null;
  if (!leoIdOk(leoTexto(x.id, 64))) return null;
  var o = { id: leoTexto(x.id, 64), t: leoTexto(x.t), d: typeof x.d === 'string' && LEO_DATA.test(x.d) ? x.d : '', ok: !!x.ok };
  if ('at' in x) o.at = +x.at || 0;
  if ('okAt' in x) o.okAt = +x.okAt || 0;
  if ('min' in x) { var mn = Math.round(+x.min); if (mn >= 10 && mn <= 480) o.min = mn; }
  if ('ps' in x) { var ps = leoPassos(x.ps); if (ps) o.ps = ps; }
  return o;
}
function leoLimpaMeta(x) {
  if (!leoObj(x) || !leoSimples(x.id) || !leoSimples(x.t)) return null;
  var o = {
    id: leoTexto(x.id, 64), t: leoTexto(x.t, 60), em: leoTexto(x.em || '🎯', 16),
    n: Math.min(7, Math.max(1, Math.round(+x.n) || 3)), min: Math.min(240, Math.max(5, Math.round(+x.min) || 45)),
    per: ['manha', 'tarde', 'noite', 'qualquer'].indexOf(x.per) >= 0 ? x.per : 'qualquer',
    ate: typeof x.ate === 'string' && LEO_DATA.test(x.ate) ? x.ate : '',
    steps: (Array.isArray(x.steps) ? x.steps : []).slice(0, 24).map(function (s) { return leoTexto(s, 60); }),
    si: Math.max(0, Math.round(+x.si) || 0), at: +x.at || 0
  };
  if (!leoIdOk(o.id)) return null;
  if ('pz' in x) o.pz = !!x.pz;
  if ('por' in x) o.por = leoTexto(x.por, 300);
  // dia e hora que a pessoa escolheu ("toda segunda, às 7h") e o dia em que a meta começa
  if (Array.isArray(x.dias)) { var ds = x.dias.filter(function (d, i, L) { return Number.isInteger(d) && d >= 0 && d < 7 && L.indexOf(d) === i; }); if (ds.length) o.dias = ds; }
  if (typeof x.hora === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.hora)) o.hora = x.hora;
  if (typeof x.de === 'string' && LEO_DATA.test(x.de)) o.de = x.de;
  return leoExtras(x, o, ['id', 't', 'em', 'n', 'min', 'per', 'ate', 'steps', 'si', 'at', 'pz', 'por', 'dias', 'hora', 'de']);
}
/* Fechar o dia: um registro por dia {h humor 0-3, e energia 0-2, f feitos, a abertos, ad adiadas, so soltas, at}.
   Só datas válidas, só os 400 dias mais recentes, números inteiros dentro dos limites; o resto some. */
var LEO_FECH_MAX = 400;
function leoLimpaFech(F) {
  var o = {}; if (!leoObj(F)) return o;
  var ks = Object.keys(F).filter(function (k) { return LEO_DATA.test(k) && leoObj(F[k]); }).sort().slice(-LEO_FECH_MAX);
  var int = function (v, a, b) { v = typeof v === 'number' ? v : NaN; return Number.isInteger(v) && v >= a && v <= b ? v : null; };
  ks.forEach(function (k) {
    var r = F[k], n = {}, x;
    if ((x = int(r.h, 0, 3)) != null) n.h = x;
    if ((x = int(r.e, 0, 2)) != null) n.e = x;
    ['f', 'a', 'ad', 'so'].forEach(function (c) { if ((x = int(r[c], 0, 999)) != null) n[c] = x; });
    if (typeof r.at === 'number' && isFinite(r.at) && r.at > 0) n.at = Math.round(r.at);
    o[k] = n;
  });
  return o;
}
/* Um combinado com outra pessoa (combinado.js): {id, k chave do link, dn senha de quem criou, p pessoa, t, d, h, st, ...} */
function leoLimpaComb(x) {
  var R = /^[A-Za-z0-9]{22}$/, S = ['novo', 'visto', 'fechado', 'mudar', 'nao', 'feito', 'sumiu'];
  if (!leoObj(x) || !R.test(x.id) || !R.test(x.k) || !R.test(x.dn) || !leoSimples(x.p) || !leoSimples(x.t) || !LEO_DATA.test(x.d)) return null;
  var o = { id: x.id, k: x.k, dn: x.dn, p: leoTexto(x.p, 40), t: leoTexto(x.t, 140), d: x.d, h: typeof x.h === 'string' && LEO_HORA.test(x.h) ? x.h : '', st: S.indexOf(x.st) < 0 ? 'novo' : x.st, at: +x.at || 0 };
  if (!o.p || !o.t) return null;
  if (LEO_DATA.test(x.pd)) { o.pd = x.pd; o.ph = typeof x.ph === 'string' && LEO_HORA.test(x.ph) ? x.ph : ''; if (typeof x.pc === 'string') o.pc = leoTexto(x.pc, 2048); }
  else if (o.st === 'mudar') o.st = 'visto';
  ['sv', 'nv', 'lb'].forEach(function (k) { if (x[k]) o[k] = 1; });
  ['nc', 'uc'].forEach(function (k) { if (+x[k] > 0) o[k] = Math.round(+x[k]); });
  return o;
}
function leoLista(L, f) { return Array.isArray(L) ? L.map(f).filter(Boolean) : []; }

/* Dados gerais (rotina, tarefas, metas, sono, exceções). Campos que o app não conhece ficam como estão. */
function leoLimpaDados(m) {
  var o = leoCopia(m);
  o.gone = Array.isArray(o.gone) ? o.gone.filter(function (v) { return typeof v === 'string'; }) : [];
  var skip = {}; if (leoObj(o.skip)) for (var k in o.skip) if (Object.prototype.hasOwnProperty.call(o.skip, k) && k !== '__proto__') skip[k] = leoDatas(o.skip[k]);
  o.skip = skip;
  o.done = leoObj(o.done) ? o.done : {};
  var ov = {};
  if (leoObj(o.ov)) for (var q in o.ov) {
    var v = o.ov[q]; if (!Object.prototype.hasOwnProperty.call(o.ov, q) || q === '__proto__' || !leoObj(v)) continue;
    var c = {}; if ('t' in v) c.t = leoTexto(v.t); if ('h' in v && LEO_HORA.test(v.h)) c.h = v.h; if ('f' in v && typeof v.f === 'string' && leoHoraOk(v.f, true)) c.f = v.f;
    ov[q] = c;
  }
  o.ov = ov;
  if ('rot' in o) { if (Array.isArray(o.rot)) o.rot = leoLista(o.rot, leoLimpaRotina); else delete o.rot; }
  if ('tasks' in o) o.tasks = leoLista(o.tasks, leoLimpaTarefa);
  if ('combs' in o) o.combs = leoLista(o.combs, leoLimpaComb).slice(-300);
  if ('goals' in o) o.goals = leoLista(o.goals, leoLimpaMeta);
  if ('sono' in o) {
    var s = {};
    if (leoObj(o.sono)) for (var d in o.sono) {
      var n = o.sono[d];
      if (LEO_DATA.test(d) && leoObj(n) && LEO_HORA.test(n.a) && LEO_HORA.test(n.b)) s[d] = { a: n.a, b: n.b, q: Math.min(4, Math.max(0, Math.round(+n.q) || 0)) };
    }
    o.sono = s;
  }
  if ('gday' in o && !(typeof o.gday === 'string' && LEO_DATA.test(o.gday))) delete o.gday;
  if ('prefs' in o) o.prefs = leoLimpaPrefs(o.prefs);
  if ('plano' in o && !leoObj(o.plano)) delete o.plano;
  if ('fech' in o) o.fech = leoLimpaFech(o.fech);
  return o;
}

/* Preferências. Valores fora da lista somem e o app usa o padrão. */
var LEO_FOTO = /^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+|https:\/\/[a-z0-9-]+\.googleusercontent\.com\/[^\s"'<>()\\]*)$/;
function leoLimpaPrefs(p) {
  var o = leoCopia(p);
  var num = function (k, a, b) { if (k in o && !(isFinite(+o[k]) && +o[k] >= a && +o[k] <= b && o[k] !== '' && o[k] !== null && typeof o[k] !== 'boolean')) delete o[k]; };
  var um = function (k, L) { if (k in o && L.indexOf(o[k]) < 0) delete o[k]; };
  var sn = function (k) { if (k in o && typeof o[k] !== 'boolean') o[k] = !!o[k]; };
  if ('nome' in o) o.nome = leoTexto(o.nome, 60);
  um('tema', ['auto', 'claro', 'escuro']); um('cor', ['laranja', 'azul', 'verde', 'rosa', 'ouro']); um('modo', ['', 'local', 'conta']);
  sn('calmo'); sn('rot'); sn('fer'); sn('lem'); sn('fech');
  num('ini', 0, 23); num('ant', 0, 240); num('meta', 3, 14); num('gimp', 0, 1); num('fh', 16, 23);
  if ('novo' in o) o.novo = leoTexto(o.novo, 20);
  if ('foto' in o && o.foto !== '' && !(typeof o.foto === 'string' && o.foto.length <= 600000 && LEO_FOTO.test(o.foto))) delete o.foto;
  return o;
}

if (typeof module !== 'undefined') module.exports = { leoLimpaEventos: leoLimpaEventos, leoLimpaDados: leoLimpaDados, leoLimpaPrefs: leoLimpaPrefs, leoLimpaFech: leoLimpaFech, leoTexto: leoTexto, leoPassos: leoPassos };
