// Copia os arquivos do app web para a pasta www/, que o Capacitor empacota no app do iPhone e do Android.
// Só no app: junta o js/capacitor.js (de @capacitor/core), que liga o JavaScript aos plugins nativos (voz e login do Google).
import { rmSync, mkdirSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
const files = ['index.html', 'css', 'js', 'fontes', 'leo-logo.webp', 'novidade-metas.webp', 'manifest.webmanifest', 'icons', 'telas'];
rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const f of files) cpSync(f, `www/${f}`, { recursive: true });
cpSync('node_modules/@capacitor/core/dist/capacitor.js', 'www/js/capacitor.js');
const html = readFileSync('www/index.html', 'utf8');
const marca = "<script src='js/leo-local.js";
if (!html.includes(marca)) throw new Error('index.html: não achei o primeiro <script> (js/leo-local.js) para pôr o capacitor.js antes');
writeFileSync('www/index.html', html.replace(marca, "<script src='js/capacitor.js'></script>\n" + marca));
console.log('www/ pronto:', files.join(', '), '+ js/capacitor.js');
