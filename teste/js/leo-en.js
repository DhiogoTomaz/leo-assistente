/* Leitor de frases em inglês: "Dentist tomorrow at 9am" vira compromisso, no mesmo formato do leoParse (leo-local.js):
   [{t:'título', d:'AAAA-MM-DD', h:'HH:MM', f:'HH:MM' ou '', w:[dias] se repete, dm: dia do mês se repete todo mês}]
   Cada data ou hora encontrada é apagada do texto; o que sobra é o título.
   Escolhas do inglês dos Estados Unidos: 5/12 é 12 de maio; "at 3" é 15:00 e "at 9" é 9:00 quando não há am/pm. */
(function (raiz) {
  'use strict';
  var DIAS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  var MESES = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  var NUMS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
  var DEZ = { fifteen: 15, twenty: 20, thirty: 30, forty: 40, 'forty-five': 45, 'forty five': 45, fifty: 50 };
  var NUM = Object.keys(NUMS).join('|');
  var DIA = '(?:sundays?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|mon|tues?|weds?|thu(?:rs?)?|fri|sat|sun)';
  var DIA_LIVRE = '(?:sundays?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|mon|tues?|thu(?:rs?)?|fri)'; // "sat", "sun" e "wed" também são palavras comuns
  var MES = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
  var AP = '(?:\\s*([ap])\\.?\\s?m\\b\\.?)';
  var MIN = '(?:[:.]([0-5]\\d))';
  var HORA = '(\\d{1,2}|' + NUM + ')(?:' + MIN + '|\\s+(fifteen|thirty|forty[- ]five))?' + AP + '?';
  var ATE = '\\s*(?:to|until|till|til|-|–|—)\\s*';

  function dois(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()); }
  function mais(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function hm(m) { return m === 1440 ? '24:00' : dois(Math.floor(m / 60)) + ':' + dois(m % 60); }
  function num(x) { return /^\d+$/.test(x) ? +x : /^an?$/.test(x) ? 1 : NUMS[x] || DEZ[x] || 0; }
  function qualDia(x) { return DIAS.findIndex(function (d) { return d.slice(0, 3) === x.slice(0, 3); }); }
  function qualMes(x) { return MESES.findIndex(function (d) { return d.slice(0, 3) === x.slice(0, 3); }); }
  function dataReal(y, m, d) { var x = new Date(y, m, d, 12); return x.getMonth() === m && x.getDate() === d ? x : null; }

  /* Minutos do dia. "ap" é a/p ou vazio; sem am/pm vale o período dito na frase e, por fim, o horário mais comum. */
  function minutos(h, m, ap, per, solto) {
    if (h > 23 || m > 59) return -1;
    if (ap) { if (h < 1 || h > 12) return -1; h = h % 12 + (ap === 'p' ? 12 : 0); }
    else if (h >= 1 && h <= 12 && solto !== 'exata') {
      if (per === 'noite') { if (h === 12) h = 0; else if (h >= 5) h += 12; }
      else if (per === 'tarde') { if (h < 12) h += 12; }
      else if (per === 'manha') { if (h === 12) h = 0; }
      else if (h <= 6) h += 12;
    }
    return h * 60 + m;
  }

  function trecho(orig, agora) {
    var s = orig, o = { d: null, w: null, h: -1, f: -1 }, hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), 12), per = '', m;
    // acha o padrão e apaga do texto, sem mudar o tamanho das partes vizinhas
    function pega(re) { var r = new RegExp(re, 'i').exec(s); if (!r) return null; s = s.slice(0, r.index) + ' \u0001 ' + s.slice(r.index + r[0].length); return r.map(function (x) { return x === undefined ? x : x.toLowerCase(); }); }

    /* daqui a pouco: "in 40 minutes", "in half an hour", "in 3 days" */
    if ((m = pega('\\bin\\s+(?:(half\\s+an\\s+hour)|(\\d{1,3}|an?|' + NUM + '|fifteen|twenty|thirty|forty[- ]five|forty|fifty)\\s*(hours?|hrs?|minutes?|mins?)(\\s+and\\s+a\\s+half)?)\\b(?:\\s+from\\s+now)?'))) {
      var q = m[1] ? 30 : num(m[2]) * (/^h/.test(m[3]) ? 60 : 1) + (m[4] ? 30 : 0), z = new Date(agora.getTime() + q * 6e4);
      o.d = mais(z, 0); o.h = z.getHours() * 60 + z.getMinutes(); o.exata = true;
    } else if ((m = pega('\\bin\\s+(\\d{1,3}|an?|' + NUM + ')\\s+(days?|weeks?)\\b'))) o.d = mais(hoje, num(m[1]) * (/^w/.test(m[2]) ? 7 : 1));

    /* repetição */
    var LISTA = DIA + '(?:\\s*(?:,\\s*and|,|and|&|\\+)\\s*' + DIA + '\\b)*';
    if (pega('\\b(?:every\\s?day|daily|each\\s+day)\\b')) o.w = [0, 1, 2, 3, 4, 5, 6];
    else if (pega('\\b(?:every\\s+|on\\s+)?weekdays?\\b')) o.w = [1, 2, 3, 4, 5];
    else if (pega('\\bevery\\s+weekend\\b|\\b(?:on\\s+)?weekends\\b')) o.w = [0, 6];
    else if ((m = pega('\\b(?:every|each)\\s+(' + LISTA + ')\\b')) || (m = pega('\\b(?:on\\s+)?((?:sun|mon|tues|wednes|thurs|fri|satur)days(?:\\s*(?:,\\s*and|,|and|&)\\s*(?:sun|mon|tues|wednes|thurs|fri|satur)days)*)\\b')))
      o.w = m[1].match(new RegExp(DIA + '\\b', 'g')).map(qualDia).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort();
    var semanal = pega('\\b(?:weekly|every\\s+week)\\b');

    /* todo mês no mesmo dia: "on the 5th of every month", "every month on the 5th" (dm, como no leo-local.js) */
    if (!o.w && ((m = pega('\\b(?:on\\s+)?(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(?:every|each)\\s+month\\b')) || (m = pega('\\b(?:every\\s+month|each\\s+month|monthly)\\s*,?\\s*(?:on\\s+)?(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)\\b')) || (m = pega('\\b(?:on\\s+)?the\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s*,?\\s*(?:monthly|every\\s+month)\\b'))) && +m[1] >= 1 && +m[1] <= 31) {
      for (var j = 0; !o.d || o.d < hoje; j++) { o.d = new Date(hoje.getFullYear(), hoje.getMonth() + j + 1, 0, 12); o.d.setDate(Math.min(+m[1], o.d.getDate())); }
      o.dm = +m[1];
    }
    /* feriado pelo nome, quando a lista está carregada (idiomas/en/feriados.js) */
    else if (raiz.LEO_FNOME && (m = pega('\\b(?:on|for|this)\\s+(' + raiz.LEO_FNOME.map(function (x) { return x[0]; }).join('|') + ')(?![\\w’\'])')) && (o.d = raiz.leoFerData(m[1], agora))) { /* data achada */ }
    /* data */
    else if (pega('\\b(?:the\\s+)?day\\s+after\\s+tomorrow\\b')) o.d = mais(hoje, 2);
    else if (pega('\\b(?:tomorrow|tmrw|tmr)\\b')) o.d = mais(hoje, 1);
    else if (pega('\\btonight\\b')) { o.d = hoje; per = 'noite'; }
    else if (pega('\\btoday\\b')) o.d = hoje;
    else if ((m = pega('\\bthis\\s+(morning|afternoon|evening)\\b'))) { o.d = hoje; per = { morning: 'manha', afternoon: 'tarde', evening: 'noite' }[m[1]]; }
    if (!o.d && !o.w) {
      var y = 0, x = null;
      if ((m = pega('\\b(?:on\\s+)?(?:' + DIA + ',?\\s+)?(?:the\\s+)?(' + MES + ')\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?![:.]\\d|\\s*[ap]\\.?m\\b)(?:,?\\s+(20\\d\\d)\\b)?'))) x = [qualMes(m[1]), +m[2], m[3]];
      else if ((m = pega('\\b(?:on\\s+)?(?:' + DIA + ',?\\s+)?(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(' + MES + ')\\b\\.?(?:,?\\s+(20\\d\\d)\\b)?'))) x = [qualMes(m[2]), +m[1], m[3]];
      else if ((m = pega('\\b(?:on\\s+)?(?:' + DIA + ',?\\s+)?(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}|\\d{2}))?\\b'))) x = [+m[1] - 1, +m[2], m[3]];
      if (x) {
        y = x[2] ? +x[2] + (x[2].length === 2 ? 2000 : 0) : hoje.getFullYear();
        o.d = x[0] >= 0 && x[0] < 12 ? dataReal(y, x[0], x[1]) : null;
        if (!x[2] && o.d && o.d < hoje) o.d = dataReal(y + 1, x[0], x[1]);
      } else if ((m = pega('\\b(?:on\\s+)?(?:' + DIA + ',?\\s+)?the\\s+(\\d{1,2})(?:st|nd|rd|th)\\b'))) {
        for (var i = 0; i < 12 && !o.d; i++) { var c = dataReal(hoje.getFullYear(), hoje.getMonth() + i > 11 ? hoje.getMonth() + i - 12 : hoje.getMonth() + i, +m[1]); if (c && hoje.getMonth() + i > 11) c = dataReal(hoje.getFullYear() + 1, c.getMonth(), +m[1]); if (c && c >= hoje) o.d = c; }
      } else {
        var seg = mais(hoje, (8 - hoje.getDay()) % 7 || 7); // segunda da semana que vem
        if ((m = pega('\\b(?:on\\s+)?(' + DIA + ')\\s+(?:of\\s+)?next\\s+week\\b|\\bnext\\s+week\\s+(?:on\\s+)?(' + DIA + ')\\b')) || (m = pega('\\bnext\\s+(' + DIA + ')\\b'))) o.d = mais(seg, (qualDia(m[1] || m[2]) + 6) % 7);
        else if (pega('\\bnext\\s+week\\b')) o.d = mais(hoje, 7);
        else if (pega('\\b(?:this|on\\s+the)\\s+weekend\\b')) o.d = mais(hoje, (6 - hoje.getDay() + 7) % 7);
        else if ((m = pega('\\b(?:on|this|by)\\s+(?:this\\s+|coming\\s+)?(' + DIA + ')\\b')) || (m = pega('\\b(' + DIA_LIVRE + ')\\b')) || (m = pega('\\b(sat|sun|wed)\\b(?=\\s*(?:at\\b|\\d|noon|\\u0001|$))'))) {
          o.d = mais(hoje, (qualDia(m[1]) - hoje.getDay() + 7) % 7); o.mesmo = +o.d === +hoje;
        }
      }
    }

    /* período do dia */
    if ((m = pega('\\b(?:in\\s+the\\s+|at\\s+)?(?:early\\s+|late\\s+)?(morning|afternoon|evening|night)s?\\b(?=\\s*(?:$|[,.]|at\\b|from\\b|around\\b|\\d|\\u0001))')))
      per = per || { morning: 'manha', afternoon: 'tarde', evening: 'noite', night: 'noite' }[m[1]];
    if (!per && /\b(?:dinner|supper|drinks|happy hour|movies?|party|concert)\b/i.test(orig)) per = 'noite';

    /* hora */
    if (o.h < 0) {
      s = s.replace(/\b(?:12\s*)?(noon|midday|midnight)\b/gi, function (_, x) { return /^midnight$/i.test(x) ? '12:00am' : '12:00pm'; });
      s = s.replace(new RegExp('\\b(?:at\\s+)?(half|(?:a\\s+)?quarter)\\s+(past|after|to|till)\\s+(\\d{1,2}|' + NUM + ')\\b', 'gi'), function (_, a, b, c) {
        var h = num(c.toLowerCase()), q = /half/i.test(a) ? 30 : 15; if (/^(?:to|till)$/i.test(b)) { h = h === 1 ? 12 : h - 1; q = 60 - q; } return 'at ' + h + ':' + dois(q); });
      var PRE = '(?:\\b(?:at|from|between|around|about|by|@)\\s*|@\\s*)';
      var r = pega('(?:' + PRE + '|\\b)' + HORA + '(?:' + ATE + ')' + HORA + '(?![\\d/%]|\\s*(?:k|km|miles?|people|pages?|times?|days?|weeks?|minutes?|mins?|hours?)\\b)') || (per !== null && pega('\\bbetween\\s+' + HORA + '\\s+and\\s+' + HORA + '\\b'));
      var min = function (a, b) { return a ? +a : b ? DEZ[b] : 0; };
      if (r) {
        var a = num(r[1]), b = num(r[5]), ma = min(r[2], r[3]), mb = min(r[6], r[7]), apA = r[4], apB = r[8];
        var f = minutos(b, mb, apB, per), g;
        if (apA) g = minutos(a, ma, apA, per);
        else if (apB && a <= 12) { g = minutos(a, ma, apB, per); if (g >= f && f >= 0) g = minutos(a, ma, apB === 'p' ? 'a' : 'p', per); }
        else g = minutos(a, ma, '', per);
        if (!apB && f >= 0 && f <= g && f + 720 <= 1440) f += 720;
        if (f === 0 && g > 0) f = 1440;
        if (g >= 0) { o.h = g; if (f > g) o.f = f; }
      } else {
        r = pega(PRE + HORA + "(?:\\s*o'?clock)?(?![\\d/%])") || pega('\\b(\\d{1,2})' + MIN + '?()' + AP) || pega('\\b(\\d{1,2}):([0-5]\\d)\\b()()') || pega('\\b(\\d{1,2}|' + NUM + ")()()\\s*o'?clock()");
        if (r) o.h = minutos(num(r[1]), min(r[2], r[3]), r[4], per, /^0\d$/.test(r[1]) ? 'exata' : '');
      }
      o.f = o.f || -1;
    }
    /* duração */
    if (o.h >= 0 && o.f < 0 && (m = pega('\\bfor\\s+(?:(half\\s+an\\s+hour)|(\\d{1,3}|an?|' + NUM + '|fifteen|twenty|thirty|forty[- ]five|forty|fifty)\\s*(hours?|hrs?|minutes?|mins?)(\\s+and\\s+a\\s+half)?)\\b'))) {
      var fim = o.h + (m[1] ? 30 : num(m[2]) * (/^h/.test(m[3]) ? 60 : 1) + (m[4] ? 30 : 0)); if (fim <= 1440) o.f = fim;
    }
    if (semanal && !o.w) o.w = [(o.d || hoje).getDay()];

    /* título: o que sobrou, sem "remind me to" no começo nem preposição solta nas pontas */
    var t = s.replace(/\u0001/g, ' ').replace(/[\s,;:]+/g, ' ').trim();
    t = t.replace(/^(?:(?:and|then|also|ok|please|hey|leo|léo)\s+)*(?:(?:please\s+)?(?:remind\s+me|don'?t\s+forget|remember)(?:\s+(?:to|about|of|that))?|i\s+(?:have|need|want|must|got)(?:\s+to)?|i'?ve\s+got(?:\s+to)?|i'?m\s+going\s+to|(?:schedule|add|book\s+me|create|put)(?=\s))\s*/i, '');
    var BORDA = /^(?:and|then|at|on|in|for|from|to|by|the|an?|of|every|with|@|[-–—.!?&]+)$/i, w = t.split(' ').filter(Boolean);
    while (w.length && BORDA.test(w[0])) w.shift();
    while (w.length && BORDA.test(w[w.length - 1])) w.pop();
    t = w.join(' ').replace(/\s+([.!?])/g, '$1').replace(/[.!?]+$/, '').trim();
    o.t = t ? t[0].toUpperCase() + t.slice(1) : ''; o.quando = !!(o.d || o.w || o.h >= 0); return o;
  }

  function leoParseEn(texto, agora, diaPadrao) {
    agora = agora || new Date();
    var hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), 12), base = diaPadrao ? new Date(diaPadrao + 'T12:00') : hoje, partes = [];
    String(texto || '').split(/\n+|;|[.!?]\s+(?=[A-Z])/).forEach(function (l) {
      // só separa em vírgula, "and" ou "then" quando os dois lados têm título e quando
      var p = l.split(/(\s*,\s*(?:and\s+|then\s+)*|\s+(?:and(?:\s+then)?|then)\s+)/i), cur = p[0] || '';
      for (var i = 1; i < p.length; i += 2) { var a = trecho(cur, agora), b = trecho(p[i + 1] || '', agora); if (a.quando && a.t && b.quando && b.t) { partes.push(a); cur = p[i + 1]; } else cur += p[i] + (p[i + 1] || ''); }
      partes.push(trecho(cur, agora));
    });
    var ult = null, minAgora = agora.getHours() * 60 + agora.getMinutes();
    return partes.filter(function (p) { return p.t; }).map(function (p) {
      if (p.d) ult = p.d;
      var d = p.d || ult || base;
      if (p.w && p.w.indexOf(d.getDay()) < 0) d = mais(d, Math.min.apply(null, p.w.map(function (w) { return (w - d.getDay() + 7) % 7; })));
      if (p.mesmo && !p.w && p.h >= 0 && p.h < minAgora) d = mais(d, 7); // "Friday at 9" dito na sexta às 10 é a próxima
      var o = { t: p.t.slice(0, 120), d: ymd(d), h: p.h >= 0 ? hm(p.h) : '', f: p.h >= 0 && p.f > 0 ? hm(p.f) : '' };
      if (p.w) o.w = p.w; else if (p.dm) o.dm = p.dm; return o;
    });
  }
  raiz.leoParseEn = leoParseEn;
  if (typeof module !== 'undefined') module.exports = { leoParseEn: leoParseEn };
})(typeof window !== 'undefined' ? window : globalThis);
