// Troca a versão do Léo em todos os lugares de uma vez: node scripts/versao.mjs 3.10.0
// Atualiza package.json, o nome do cache do sw.js (o app instalado baixa os arquivos novos)
// e o ?v= dos arquivos CSS/JS no index.html (o navegador não usa cópia velha).
import { readFileSync, writeFileSync } from 'node:fs';
const v = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(v || '')) { console.error('Use: node scripts/versao.mjs X.Y.Z'); process.exit(1); }
const curta = v.replace(/\.0$/, '');
const troca = (arq, f) => { const a = readFileSync(arq, 'utf8'), b = f(a); if (a === b) console.warn('nada mudou em', arq); writeFileSync(arq, b); };
troca('package.json', s => s.replace(/"version": "[^"]+"/, `"version": "${v}"`));
troca('sw.js', s => s.replace(/const CACHE = 'leo-v[^']+';/, `const CACHE = 'leo-v${v}';`));
troca('index.html', s => s
  .replace(/\?v=\d+\.\d+\.\d+/g, `?v=${v}`)
  .replace(/<p class='dw-v'>Léo [\d.]+<\/p>/, `<p class='dw-v'>Léo ${curta}</p>`)
  .replace(/<p class='foot'>Léo [\d.]+<\/p>/, `<p class='foot'>Léo ${curta}</p>`)
  .replace(/<p>Versão [\d.]+<\/p>/, `<p>Versão ${curta}</p>`));
troca('combinado/index.html', s => s.replace(/\?v=\d+\.\d+\.\d+/g, `?v=${v}`));
troca('README.md', s => s.replace(/Versão [\d.]+\s*$/, `Versão ${curta}\n`));
console.log('Versão', v, 'aplicada. Lembre de atualizar a página Novidades se houver novidade para mostrar.');
