// Monta a versão em inglês do Léo: lê teste/ (português) e grava teste/en/. Uso: node scripts/ingles.mjs
// A pasta teste/en/ não vai para o repositório: o site e os testes rodam este script antes.
// Os textos ficam em idiomas/en/. Texto novo sem tradução continua em português e aparece no aviso;
// tests/ingles-app.test.mjs falha enquanto faltar algum.
import { parse } from 'acorn';
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { JS, HTML, IGUAIS, CHAVES } from '../idiomas/en/ajustes.mjs';
const RAIZ = path.resolve(import.meta.dirname, '..'), PT = path.join(RAIZ, 'teste'), IDI = path.join(RAIZ, 'idiomas/en');
const ler = (...p) => fs.readFileSync(path.join(...p), 'utf8');

/* dicionário: geral e por arquivo */
function dicionario() {
  const geral = new Map(), por = {};
  for (const arq of ['app.txt', 'paginas.txt']) {
    let alvo = geral;
    ler(IDI, arq).split('\n').forEach((l, i) => {
      if (!l.trim() || l.startsWith('# ')) return;
      const s = /^\[([\w.-]*)\]$/.exec(l); if (s) { alvo = s[1] ? por[s[1]] ||= new Map() : geral; return; }
      const [a, b, x] = l.split(' ⇒ ').map(t => t.trim()); if (!a || !b || x !== undefined) throw new Error(`${arq}:${i + 1}: linha inválida: ${l}`);
      if (alvo.has(a) && alvo.get(a) !== b) throw new Error(`${arq}:${i + 1}: duas traduções para "${a}"`);
      alvo.set(a, b);
    });
  }
  return { geral, por };
}
/* Parece texto para a pessoa ler? (e não seletor, classe, chave ou endereço) */
function pareceTexto(v) {
  const t = v.trim(); if (t && AJUSTADO.includes(t)) return false; if (!/\p{L}{2}/u.test(t) || IGUAIS.has(t) || /^\d+ min$|Inter Display|^openid |^cap /.test(t)) return false;
  if (/[À-ÿ“”…]/.test(t.replace(/Léo/g, ''))) return true;
  if (/^(https?:|[#.@[(<*&?%\\]|--|\/|data:|image\/|name=)/.test(t) || /[{}=;]|::|\/\w+\/|\\r/.test(t)) return false;
  if (/^[A-ZÀ-Ú][a-zà-ú]+$/.test(t)) return true;
  if (!/ /.test(t)) return false;
  if (/^[a-z][\w-]*( [a-z][\w-]*)*$/.test(t)) return /\b(de|da|do|em|no|na|para|por|com|que|sem|hoje|mais|dia|dias|sua|seu)\b/.test(t);
  return !/^[\w\s.,#:%()*+/\[\]>'"|-]*(px|deg|%|\.[a-z]|#[a-z])[\w\s.,#:%()*+/\[\]>'"|-]*$/.test(t);
}
const CAMINHO = /^(?:\.\/)?(icons|telas|fontes|css)\/|^(leo-logo|novidade-metas)\.webp/;
/* o que os ajustes já escreveram em inglês não conta como falta */
const AJUSTADO = [...Object.values(JS).flat(), ...Object.values(HTML).flatMap(x => x.trocas)].map(x => x[1]).join('\n');
const caminho = s => s.replace(/^(\.\/)?telas\//, '../telas/en/').replace(/^(\.\/)?(icons|fontes|css)\//, '../$2/').replace(/^(leo-logo|novidade-metas)\.webp/, '../$&').replace(/^css-en\//, 'css/');

export function montar() {
  const { geral, por } = dicionario(), usados = new Set(), faltam = [], saida = new Map();
  const busca = (arq, bruto) => {
    const t = bruto.trim(); if (!t) return null; const p = por[arq];
    for (const [m, n] of [[p, arq], [geral, '']]) if (m && m.has(t)) { usados.add(n + '|' + t); const i = bruto.indexOf(t); return bruto.slice(0, i) + m.get(t) + bruto.slice(i + t.length); }
    return null;
  };
  const html = (arq, s) => s.split(/(<script[\s\S]*?<\/script>|<!--[\s\S]*?-->|<code>[\s\S]*?<\/code>|<[^>]*>)/).map(p => {
    if (!p) return p;
    if (/^<(script\b[^>]*>\s*\S|!--|code)/.test(p)) return p;
    if (p[0] === '<') return p.replace(/\b(aria-label|aria-description|alt|placeholder|data-q|title|value)=(['"])(.*?)\2/g, (m, a, q, v) => { const r = busca(arq, v); if (r == null && a !== 'value' && pareceTexto(v)) faltam.push([arq, v]); return r == null ? m : `${a}=${q}${r}${q}`; })
      .replace(/\b(src|href)=(['"])(.*?)\2/g, (m, a, q, v) => `${a}=${q}${caminho(v)}${q}`);
    const r = busca(arq, p); if (r == null && pareceTexto(p)) faltam.push([arq, p.trim()]); return r ?? p;
  }).join('');
  const js = (arq, s) => {
    for (const [a, b] of JS[arq] || []) { if (!s.includes(a)) throw new Error(`Ajuste não encontrado em ${arq}: ${a}`); s = s.replaceAll(a, () => b); }
    s = s.replaceAll("'pt-BR'", "'en-US'");
    const T = [], anda = (n, pai) => {
      if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(x => anda(x, pai)); if (!n.type) return;
      /* h('em','classe','texto'): marca e classe nunca são texto */
      if (n.type === 'Literal' && pai?.type === 'CallExpression' && pai.callee.name === 'h' && pai.arguments.indexOf(n) < 2 && pai.arguments.includes(n)) return;
      if (n.type === 'Literal' && CHAVES[arq]?.includes(n.value)) return;
      if (n.type === 'Literal' && typeof n.value === 'string') {
        const q = s[n.start], v = s.slice(n.start + 1, n.end - 1); let r = busca(arq, v);
        if (r == null && CAMINHO.test(v)) r = caminho(v);
        if (r == null) { if (pareceTexto(v)) faltam.push([arq, v]); } else T.push([n.start, n.end, q + r.replaceAll(q, '\\' + q) + q]);
      }
      if (n.type === 'TemplateElement') { const v = s.slice(n.start, n.end); if (!/^(Hoje é |Você é o Léo|Extraia os|\)\. Extraia|\. Monte um|"\. Hoje é|\n?Texto)/.test(v) && /\p{L}/u.test(v)) { const r = html(arq, v); if (r !== v) T.push([n.start, n.end, r]); } }
      /* horas em 24 h viram AM/PM só ao mostrar: textContent e rótulos */
      if (n.type === 'AssignmentExpression' && n.operator === '=' && n.left.type === 'MemberExpression' && n.left.property.name === 'textContent' && n.right.type !== 'Literal') T.push([n.right.start, n.right.start, 'leo12('], [n.right.end, n.right.end, ')', 1]);
      if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.property.name === 'setAttribute' && n.arguments[0]?.value === 'aria-label' && n.arguments[1]?.type !== 'Literal') T.push([n.arguments[1].start, n.arguments[1].start, 'leo12('], [n.arguments[1].end, n.arguments[1].end, ')', 1]);
      for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end') anda(n[k], n);
    };
    const usa12 = !/^(instalar|ms-volta|avisos-sw|idioma|inicio|contador|leo-)/.test(arq);
    anda(parse(s, { ecmaVersion: 'latest' }));
    /* do fim para o começo; no mesmo ponto, o que fecha vem depois do texto e o que abre vem antes */
    const ord = T.filter(t => usa12 || t[0] !== t[1]).map((t, i) => [...t.slice(0, 3), t[0] !== t[1] ? 1 : t[3] ? 2 : 0, i]).sort((x, y) => y[0] - x[0] || (x[3] === 2 ? 1 : y[3] === 2 ? -1 : y[3] - x[3]) || y[4] - x[4]);
    for (const [a, b, r] of ord) s = s.slice(0, a) + r + s.slice(b);
    return s;
  };
  for (const f of fs.readdirSync(path.join(PT, 'js'))) { if (f === 'feriados.js' || f === 'pergunta.js' || f.startsWith('combinado') || f.startsWith('planeta') || f === 'papel.js') continue; /* só em português */ const s = ler(PT, 'js', f); saida.set('js/' + f, /^(leo-local|leo-en|contador|idioma)\.js$/.test(f) ? s : f === 'entrada.js' ? s.replace(/telas\/(?=[a-z])/g, '../telas/en/') : js(f, s)); }
  for (const f of ['ingles-app.js', 'feriados.js']) saida.set('js/' + f, ler(IDI, f)); // feriados: os dos Estados Unidos
  saida.set('avisos-sw.js', js('avisos-sw.js', ler(PT, 'avisos-sw.js')));
  for (const f in HTML) {
    let s = ler(PT, f); const v = /\?v=([\w.-]+)'?"?><\/script>/.exec(s.slice(s.indexOf('idioma.js')))[1], guardados = [];
    for (const [re, arq] of HTML[f].blocos) { if (!re.test(s)) throw new Error(`Bloco não encontrado em ${f}: ${arq}`); s = s.replace(re, (m, a, b) => { guardados.push(ler(IDI, arq).trim()); return `${a}\n<!--bloco${guardados.length - 1}-->${b}`; }); }
    for (const [re, por] of HTML[f].trocas) { re.lastIndex = 0; if (!re.test(s)) throw new Error(`Troca não encontrada em ${f}: ${re}`); re.lastIndex = 0; s = s.replace(re, por); }
    s = html(f, s.replaceAll('VERSAO', v).replace('<html lang="pt-BR"', '<html lang="en"')).replace(/<!--bloco(\d+)-->/g, (m, i) => guardados[i]);
    saida.set(f, s);
  }
  { /* textos que moram no CSS (content:'...') */
    let css = '/* Gerado por scripts/ingles.mjs */\n' + ler(IDI, 'medidas.css');
    for (const f of ['app.css', 'entrada.css']) for (const m of ler(PT, 'css', f).matchAll(/([^{}]+)\{content:'([^']*\p{L}{2}[^']*)'/gu)) { const r = busca('css', m[2]); if (r == null) { faltam.push([f, m[2]]); continue; } css += m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim() + `{content:'${r}'}\n`; }
    saida.set('css/ingles.css', css);
  }
  { const m = JSON.parse(ler(PT, 'manifest.webmanifest')); Object.assign(m, { name: 'Léo — your personal assistant', description: 'Calendar, tasks, sleep and routine in one place.', lang: 'en' }); m.icons.forEach(i => { i.src = '../' + i.src; }); saida.set('manifest.webmanifest', JSON.stringify(m, null, 2) + '\n'); }
  const sobram = [...[...geral.keys()].filter(k => !usados.has('|' + k)), ...Object.entries(por).flatMap(([a, m]) => [...m.keys()].filter(k => !usados.has(a + '|' + k)).map(k => `[${a}] ${k}`))];
  return { saida, faltam: [...new Map(faltam.map(x => [x.join('|'), x])).values()], sobram };
}
export function gravar(r = montar()) {
  const DEST = path.join(PT, 'en'); fs.rmSync(DEST, { recursive: true, force: true });
  for (const [f, s] of r.saida) { const p = path.join(DEST, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); }
  return r;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = gravar(); console.log(`Inglês montado em teste/en/: ${r.saida.size} arquivos.`);
  if (r.faltam.length) { console.log(`::warning::${r.faltam.length} texto(s) sem tradução ficaram em português:`); r.faltam.forEach(([a, t]) => console.log(`  ${a}: ${t.slice(0, 200)}`)); }
  if (process.argv.includes('--sobras')) r.sobram.forEach(t => console.log('sobra:', t));
}
