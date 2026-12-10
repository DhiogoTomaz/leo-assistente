// Copia os arquivos do app web para a pasta www/, que o Capacitor empacota no app do iPhone.
import { rmSync, mkdirSync, cpSync } from 'node:fs';
const files = ['index.html', 'css', 'js', 'leo-logo.webp', 'novidade-metas.webp', 'manifest.webmanifest', 'icons'];
rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const f of files) cpSync(f, `www/${f}`, { recursive: true });
console.log('www/ pronto:', files.join(', '));
