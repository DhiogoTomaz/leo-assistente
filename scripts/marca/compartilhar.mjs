// Gera a imagem de prévia do link: node scripts/marca/compartilhar.mjs teste/icons/compartilhar.jpg
// Trocou a imagem? Suba o ?v= dela nas tags og:image e twitter:image, senão WhatsApp e Discord mostram a antiga.
import { chromium } from 'playwright';
const saida = process.argv[2];
if (!saida) { console.error('Uso: node scripts/marca/compartilhar.mjs <arquivo.jpg>'); process.exit(1); }
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
p.on('pageerror', e => { console.error(e); process.exitCode = 1; });
await p.goto(new URL('compartilhar.html', import.meta.url).href + '?parado');
await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
await p.waitForTimeout(300);
await p.screenshot({ path: saida, type: 'jpeg', quality: 90 });
await b.close();
console.log('Prévia pronta:', saida);
