// Desenha o ícone do Léo (L com check branco sobre o laranja líquido) em todos os tamanhos e cores.
// Uso, na raiz do repositório:
//   node scripts/marca/icones.mjs teste/icons            só os ícones do site naquela pasta
//   node scripts/marca/icones.mjs icons --nativo         ícones do site e dos apps de iPhone e Android
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
const [pasta, ...op] = process.argv.slice(2);
if (!pasta || !existsSync(pasta)) { console.error('Uso: node scripts/marca/icones.mjs <pasta de ícones> [--nativo]'); process.exit(1); }

// claro, meio, fundo e brilho do líquido em cada cor de destaque (as mesmas de css/entrada.css)
const CORES = {
  laranja: ['#ffa62b', '#ff6a17', '#f23c1e', '#ffb53d'],
  azul: ['#4fa6ff', '#2f6bff', '#4b2fe0', '#6fc0ff'],
  verde: ['#3cc481', '#0c9a63', '#07705a', '#63dc9c'],
  rosa: ['#ff7fae', '#f0447f', '#c21e63', '#ff9fc3'],
  ouro: ['#e9bd4c', '#c98f1f', '#96640c', '#f6d878'],
};
const L = (escala, sombra = true) => `<g ${sombra ? 'filter="url(#s)"' : ''} transform="translate(512 512) scale(${escala}) translate(-512 -512)"><path d="M347 276V708H503L747 412" fill="none" stroke="#fff" stroke-width="132" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const desenho = (cor, { escala = 1.1, forma = 'cheio', so } = {}) => {
  const [a, b, c, luz] = CORES[cor];
  const recorte = { cheio: '<rect width="1024" height="1024"/>', cantos: '<rect width="1024" height="1024" rx="230"/>', bola: '<circle cx="512" cy="512" r="512"/>' }[forma];
  const fundo = `<rect width="1024" height="1024" fill="url(#b)"/><g filter="url(#f)"><path d="M-60 330C160 180 330 420 560 250S900 60 1090 180V-80H-60Z" fill="${luz}" opacity=".75"/><path d="M-40 900C240 720 420 960 640 820S930 560 1090 640V1100H-40Z" fill="${c}" opacity=".6"/></g>`;
  return `<svg viewBox="0 0 1024 1024"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>
<filter id="f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter><filter id="s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#5a1400" flood-opacity=".26"/></filter><clipPath id="r">${recorte}</clipPath></defs>
<g clip-path="url(#r)">${so === 'letra' ? '' : fundo}${so === 'fundo' ? '' : L(escala)}</g></svg>`;
};

const b = await chromium.launch(), p = await b.newPage();
async function salva(arq, lado, cor, o = {}) {
  await p.setViewportSize({ width: lado, height: lado });
  await p.setContent(`<style>body{margin:0}svg{display:block;width:${lado}px;height:${lado}px}</style>${desenho(cor, o)}`);
  await p.screenshot({ path: arq, omitBackground: (o.forma || 'cheio') !== 'cheio' || o.so === 'letra' });
}
// Site
await salva(`${pasta}/leo-icone.png`, 1024, 'laranja', { forma: 'cantos' });
await salva(`${pasta}/icon-512.png`, 512, 'laranja', { forma: 'cantos' });
await salva(`${pasta}/icon-192.png`, 192, 'laranja', { forma: 'cantos' });
await salva(`${pasta}/favicon-64.png`, 64, 'laranja', { forma: 'cantos', escala: 1.24 });
await salva(`${pasta}/icon-maskable-512.png`, 512, 'laranja', { escala: 0.95 });
for (const cor of Object.keys(CORES)) await salva(`${pasta}/apple-touch-icon${cor === 'laranja' ? '' : '-' + cor}.png`, 180, cor);
// Apps
if (op.includes('--nativo')) {
  await salva('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', 1024, 'laranja');
  const res = 'android/app/src/main/res';
  for (const [d, n] of [['ldpi', 36], ['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
    await salva(`${res}/mipmap-${d}/ic_launcher.png`, n, 'laranja', { forma: 'cantos' });
    await salva(`${res}/mipmap-${d}/ic_launcher_round.png`, n, 'laranja', { forma: 'bola', escala: 0.95 });
    // ícone adaptável: camadas de 108dp, o Android recorta em círculo, quadrado etc.
    await salva(`${res}/mipmap-${d}/ic_launcher_foreground.png`, Math.round(n * 2.25), 'laranja', { so: 'letra', escala: 0.7 });
    await salva(`${res}/mipmap-${d}/ic_launcher_background.png`, Math.round(n * 2.25), 'laranja', { so: 'fundo' });
  }
}
await b.close();
console.log('Ícones prontos em', pasta, op.includes('--nativo') ? 'e nos apps.' : '');
