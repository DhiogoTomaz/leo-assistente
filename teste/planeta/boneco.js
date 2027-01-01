/* O Léo vivo: corpo com cotovelos e joelhos, rosto desenhado a cada mudança (pisca, olha, sorri, boceja) e um gesto com objeto para cada tipo
   de compromisso. G.userData.anda(dt, t, v, lado, { tipo, noite, olhar }) é chamado a cada quadro; G.userData.faz('pulo'|'aceno') pede um gesto. */
import * as T from './tres.js?v=188b';
import { obra, junta } from './pecas.js?v=3.16.0-t53';
const PI = Math.PI, LAR = '#ff6a1a', ESC = '#d94e0c', PELE = '#f6b98c', CAB = '#4a2617', CAB2 = '#63361f', CALCA = '#1d1c26', lim = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;

/* ===== rosto: fundo transparente por cima da cabeça, para não ter emenda de cor ===== */
function rosto() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; let antes = '';
  /* o: abertura dos olhos, x/y: para onde olha, s: sorriso (-1 a 1), b: boca aberta, l: largura da boca, sb: sobrancelha para cima, sq: sobrancelha torta, feliz: olhos em arco */
  function pinta(f) { const k = [f.o, f.x, f.y, f.s, f.b, f.l, f.sb, f.sq, f.feliz].map(v => Math.round(v * 24)).join(); if (k === antes) return; antes = k; g.clearRect(0, 0, S, S); g.lineCap = g.lineJoin = 'round';
    for (const x of [84, 428]) { const q = g.createRadialGradient(x, 318, 4, x, 318, 54); q.addColorStop(0, 'rgba(244,96,72,.42)'); q.addColorStop(1, 'rgba(244,96,72,0)'); g.fillStyle = q; g.fillRect(x - 60, 258, 120, 120); }
    for (const l of [-1, 1]) { const X = 256 + l * 100, Y = 236;
      if (f.feliz > .6) { g.strokeStyle = '#24130f'; g.lineWidth = 15; g.beginPath(); g.moveTo(X - 31, Y + 10); g.quadraticCurveTo(X, Y - 36, X + 31, Y + 10); g.stroke(); }
      else if (f.o < .14) { g.strokeStyle = '#24130f'; g.lineWidth = 13; g.beginPath(); g.moveTo(X - 32, Y + 4); g.quadraticCurveTo(X, Y + 22, X + 32, Y + 4); g.stroke(); }
      else { const h = 56 * f.o; g.save(); g.beginPath(); g.ellipse(X, Y, 45, h, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip(); const px = X + f.x * 13, py = Y + f.y * 12; const q = g.createRadialGradient(px, py + 8, 4, px, py, 39); q.addColorStop(0, '#8a4a20'); q.addColorStop(.75, '#4a230f'); q.addColorStop(1, '#2a130a'); g.fillStyle = q; g.beginPath(); g.arc(px, py, 38, 0, 7); g.fill(); g.fillStyle = '#120806'; g.beginPath(); g.arc(px, py, 22, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px + 13, py - 15, 12, 0, 7); g.fill(); g.globalAlpha = .7; g.beginPath(); g.arc(px - 12, py + 15, 6, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = 'rgba(70,20,10,.2)'; g.fillRect(X - 48, Y - h, 96, 11); g.restore();
        g.strokeStyle = '#24130f'; g.lineWidth = 9; g.beginPath(); g.ellipse(X, Y, 45, h, 0, PI * 1.06, PI * 1.94); g.stroke(); }
      const sy = 140 - f.sb * 24; g.strokeStyle = '#3a1c10'; g.lineWidth = 17; g.beginPath(); g.moveTo(X - l * 36, sy + 8 - f.sq * 14); g.quadraticCurveTo(X + l * 2, sy - 17, X + l * 40, sy + 9 + f.sq * 6); g.stroke(); }
    const L = 80 * f.l, y = 356, cy = y + f.s * 20; if (f.b > .1) { const A = 34 + 84 * f.b; const ca = y - f.s * 13, ce = y + f.s * 15 - (1 - Math.max(0, f.s)) * 24 * f.b; g.beginPath(); g.moveTo(256 - L, ca); g.quadraticCurveTo(256, ce, 256 + L, ca); g.bezierCurveTo(256 + L * .92, y + A, 256 - L * .92, y + A, 256 - L, ca); g.closePath(); g.fillStyle = '#4d0f12'; g.fill(); g.save(); g.clip(); g.fillStyle = '#ee6a5e'; g.beginPath(); g.ellipse(256, y + A * .84, L * .62, A * .3, 0, 0, 7); g.fill(); if (f.s > .1) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(256 - L, y - 24); g.lineTo(256 + L, y - 24); g.lineTo(256 + L * .86, y + 14); g.quadraticCurveTo(256, y + 36, 256 - L * .86, y + 14); g.fill(); } g.restore(); g.strokeStyle = '#8a3a26'; g.lineWidth = 6; g.beginPath(); g.moveTo(256 - L, ca); g.bezierCurveTo(256 - L * .92, y + A, 256 + L * .92, y + A, 256 + L, ca); g.stroke(); }
    else { g.strokeStyle = '#5a2416'; g.lineWidth = 11; g.beginPath(); g.moveTo(256 - L, y - f.s * 4); g.quadraticCurveTo(256, cy + f.s * 14, 256 + L, y - f.s * 4); g.stroke(); }
    tx.needsUpdate = true; }
  return { tx, pinta };
}

/* frente do moletom: gola, cordões, a marca, bolso e costuras, numa pele colada na curva do peito */
const PERFIL = [[.2, 0], [.235, .02], [.245, .06], [.24, .11], [.235, .2], [.215, .33], [.185, .41], [.12, .455]];
function peito() { const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; const X = x => 256 + x * 256, Y = y => S - y * S, esc = '#9c3503', tr = (L, w, k) => { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); };
  g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.moveTo(X(-.42), Y(.1)); g.lineTo(X(-.27), Y(.36)); g.lineTo(X(.27), Y(.36)); g.lineTo(X(.42), Y(.1)); g.fill(); tr([[-.46, .1], [-.43, .2], [-.28, .36], [.28, .36], [.43, .2], [.46, .1]], 7, esc); g.setLineDash([9, 9]); tr([[-.4, .12], [-.37, .2], [-.25, .325], [.25, .325], [.37, .2], [.4, .12]], 3, 'rgba(156,53,3,.7)'); g.setLineDash([]);
  g.strokeStyle = esc; g.lineWidth = 7; g.beginPath(); g.moveTo(X(-.52), Y(.97)); g.quadraticCurveTo(X(-.25), Y(.84), X(0), Y(.82)); g.quadraticCurveTo(X(.25), Y(.84), X(.52), Y(.97)); g.stroke();
  for (const l of [-1, 1]) { g.fillStyle = '#7a2a04'; g.beginPath(); g.arc(X(l * .235), Y(.835), 11, 0, 7); g.fill(); tr([[l * .235, .83], [l * .25, .7], [l * .235, .575]], 15, esc); tr([[l * .235, .83], [l * .25, .7], [l * .235, .58]], 9, '#fff'); tr([[l * .235, .565], [l * .234, .54]], 13, '#7a2a04'); tr([[l * .8, .5], [l * .72, .4]], 4, 'rgba(156,53,3,.45)'); tr([[l * .74, .24], [l * .66, .18]], 4, 'rgba(156,53,3,.45)'); }
  tr([[-.085, .7], [-.07, .47], [.1, .645]], 27, '#fff');
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const P = [], V = [], I = [], n = 24, m = 24, raio = y => { let i = 0; while (i < PERFIL.length - 2 && PERFIL[i + 1][1] < y) i++; const [a, b] = PERFIL[i], [d, e] = PERFIL[i + 1]; return mix(a, d, lim((y - b) / (e - b), 0, 1)); };
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = (i / n * 2 - 1) * 1.05, y = .075 + j / m * .34, r = raio(y) + .0035; P.push(Math.sin(a) * r, y + .02, Math.cos(a) * r * .8 + .001); V.push(i / n, j / m); if (i < n && j < m) { const k = j * (n + 1) + i; I.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); G.setIndex(I); G.computeVertexNormals(); const x = new T.Mesh(G, new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); x.receiveShadow = true; return x; }

/* ===== objetos de mão ===== */
const COISAS = {
  halter: O => { O.cil(.022, .022, .3, 'cinza', 0, -.15, 0, { r: [0, 0, 0] }); for (const y of [-.16, .11]) { O.cil(.075, .075, .05, '#2b2a33', 0, y, 0); O.cil(.055, .055, .035, LAR, 0, y + (y < 0 ? -.03 : .045), 0); } },
  caneca: O => { O.cil(.062, .052, .13, 'branco', 0, -.03, .05); O.cil(.052, .052, .01, '#4b2814', 0, .093, .05); O.anel(.036, .012, 'branco', .075, .03, .05); },
  garfo: O => { O.cil(.01, .012, .2, 'cinza', 0, -.02, .03); O.caixa(.05, .03, .012, 'cinza', 0, .17, .03); for (const x of [-.019, 0, .019]) O.cil(.005, .005, .07, 'cinza', x, .19, .03, { n: 6 }); },
  livro: O => { O.caixa(.2, .26, .025, 'azul', -.1, -.06, .07, { r: [0, .3, 0] }); O.caixa(.2, .26, .025, 'azul', .1, -.06, .07, { r: [0, -.3, 0] }); O.caixa(.18, .24, .03, 'creme', -.095, -.05, .05, { r: [0, .3, 0] }); O.caixa(.18, .24, .03, 'creme', .095, -.05, .05, { r: [0, -.3, 0] }); },
  fone: O => { O.caixa(.085, .18, .02, '#1b1a22', 0, -.06, .05, { a: .4 }); O.caixa(.072, .155, .006, '#8fd0ff', 0, -.048, .062, { a: .3 }); },
  sacola: O => { O.caixa(.24, .27, .12, 'verde', 0, -.36, .02, { a: .1 }); O.caixa(.12, .09, .005, 'branco', 0, -.28, .083); O.anel(.06, .01, 'creme', 0, -.1, .02, { arco: PI }); },
  mala: O => { O.caixa(.28, .34, .15, 'roxo', 0, -.43, .02, { a: .3 }); for (const x of [-.07, .07]) O.caixa(.02, .32, .16, '#6a4ae0', x, -.42, .02); O.anel(.05, .012, '#2b2a33', 0, -.08, .02, { arco: PI }); },
  pasta: O => { O.caixa(.32, .22, .07, '#7a4528', 0, -.3, .02, { a: .3 }); O.caixa(.05, .05, .08, 'dourado', 0, -.2, .02); O.anel(.045, .012, '#5a3018', 0, -.08, .02, { arco: PI }); },
  pipoca: O => { O.cil(.085, .06, .16, 'vermelho', 0, -.06, .07, { n: 12 }); let s = 5; for (let i = 0; i < 16; i++) { s = s * 16807 % 2147483647; const a = i * 2.4, r = Math.sqrt(i / 16) * .075; O.bola(.026, i % 3 ? 'creme' : 'amarelo', Math.cos(a) * r, .11 + (s % 9) * .003, .07 + Math.sin(a) * r); } },
};
/* para cada tipo de compromisso: o que segura em cada mão, a postura e a cara */
const B = { s: .7, b: .0, sb: .1 };
const GESTOS = {
  treino: { d: 'halter', e: 'halter', f: t => { const k = .5 - .5 * Math.cos(t * 3.2); return { oD: [-.15, 0, .22], cD: -mix(.4, 2.25, k), oE: [-.15, 0, -.22], cE: -mix(.4, 2.25, 1 - k), cara: { s: .5, b: .2 * k, sq: .7 } }; } },
  cafe: { d: 'caneca', f: t => { const k = lim(Math.sin(t * .9) * 2, 0, 1); return { oD: [mix(-.6, -1.0, k), 0, mix(.05, -.35, k)], cD: mix(-1.1, -1.75, k), cab: [-.12 * k, 0, 0], cara: { s: .8, o: 1 - .9 * k, b: 0 } }; } },
  comida: { d: 'garfo', f: t => { const k = .5 - .5 * Math.cos(t * 2.4); return { oD: [mix(-.5, -.95, k), 0, mix(.1, -.35, k)], cD: mix(-1, -1.8, k), cara: { s: .8, b: k > .6 ? .55 : .0, feliz: k < .25 ? 1 : 0 } }; } },
  escola: { d: 'livro', f: t => ({ oD: [-.75, 0, -.42], cD: -1.05, oE: [-.75, 0, .42], cE: -1.05, cab: [.3, Math.sin(t * .8) * .14, 0], cara: { s: .25, x: Math.sin(t * 1.6) * .8, y: .8, sq: .3 } }) },
  ligar: { d: 'fone', f: t => ({ oD: [-.95, 0, .5], cD: -2.15, oE: [-.35 - .25 * Math.sin(t * 2.1), 0, -.35], cE: -.9 - .3 * Math.sin(t * 2.7), cab: [0, .1, -.13], cara: { s: .7, b: Math.max(0, Math.sin(t * 9) * Math.sin(t * 2.3)) * .55, sb: .5 } }) },
  compras: { d: 'sacola', e: 'sacola', f: () => ({ oD: [0, 0, .2], oE: [0, 0, -.2], cD: -.12, cE: -.12, cara: { s: .9, b: .3 } }) },
  viagem: { d: 'mala', f: t => ({ oD: [0, 0, .25], cD: -.12, oE: [-.3, 0, -2.45 + .2 * Math.sin(t * 7)], cE: -.2, cara: { s: 1, b: .5, sb: .6 } }) },
  trabalho: { d: 'pasta', f: () => ({ oD: [0, 0, .2], cD: -.12, oE: [.15, 0, -.75], cE: -1.25, cara: { s: .55, sb: .3 } }) },
  banco: { d: 'pasta', f: () => ({ oD: [0, 0, .2], cD: -.12, oE: [-1.0, 0, .1], cE: -1.9, cab: [.1, -.1, .08], cara: { s: .05, sq: .6, y: -.5, x: .5 } }) },
  cinema: { e: 'pipoca', f: t => { const k = .5 - .5 * Math.cos(t * 2.6); return { oE: [-.55, 0, .12], cE: -1.15, oD: [mix(-.55, -1, k), 0, mix(-.3, -.35, k)], cD: mix(-1.2, -1.95, k), cara: { s: .7, b: k > .7 ? .6 : 0, sb: .7, o: 1.08 } }; } },
  festa: { f: t => { const k = Math.abs(Math.sin(t * 4)); return { oD: [0, 0, 2.5 + .25 * Math.sin(t * 8)], oE: [0, 0, -2.5 + .25 * Math.sin(t * 8)], cD: -.35, cE: -.35, pulo: k * .16, cara: { s: 1, b: .85, feliz: 1, sb: .8 } }; } },
  futebol: { f: t => { const k = Math.sin(t * 3); return { pD: k > 0 ? -k * 1.05 : -k * .5, jD: k > 0 ? .1 : -k * 1.2, oD: [k * .6, 0, .5], oE: [-k * .6, 0, -.5], cD: -.9, cE: -.9, cara: { s: .8, b: .45, sq: .4 } }; } },
  igreja: { f: () => ({ oD: [-.85, 0, -.42], cD: -1.35, oE: [-.85, 0, .42], cE: -1.35, cab: [.22, 0, 0], cara: { s: .45, o: 0 } }) },
  pet: { f: t => ({ agacha: .16, oD: [-1.0 + Math.sin(t * 6) * .12, 0, .1], cD: -.35, cab: [.25, .25, 0], cara: { s: 1, b: .45, y: .7, x: .4 } }) },
  saude: { f: t => ({ oD: [-.75, 0, -.5], cD: -1.5, cab: [0, 0, .06 * Math.sin(t)], cara: { s: .5, sb: .4 } }) },
  dente: { f: t => ({ oD: [-.95, 0, -.3], cD: -2 + .12 * Math.sin(t * 14), cara: { s: 1, b: .42, o: 1 } }) },
  cabelo: { f: t => ({ oD: [-.5, 0, 1.5], cD: -2.1 + .15 * Math.sin(t * 4), cab: [0, .25, -.08], cara: { s: .9, sb: .7, x: .6 } }) },
  padrao: { f: t => ({ oD: [-.3, 0, .35], cD: -1.9, cara: { s: .9, b: .35, sb: .4 } }) },
};
/* o que ele faz sozinho quando está parado: [segundos, postura] */
const LIVRE = [
  [3.6, t => ({ cara: { s: .7 }, cab: [0, Math.sin(t * .8) * .2, 0] })],
  [2.8, t => ({ oD: [0, 0, 2.55 + Math.sin(t * 9) * .1], cD: 0, zD: Math.sin(t * 9) * .45, cab: [0, 0, -.1], cara: { s: 1, b: .7, sb: .7 } })],
  [3.4, t => ({ cab: [-.05, Math.sin(t * 1.9) * .75, 0], cara: { s: .35, x: Math.sin(t * 1.9 + .4), sb: .5 } })],
  [2.9, () => ({ oE: [-.95, 0, .32], cE: -1.25, cab: [.34, -.28, 0], cara: { s: .3, y: 1, x: -.6, sb: .2 } })],
  [3, t => ({ oD: [.25, 0, .85], cD: -1.7, oE: [.25, 0, -.85], cE: -1.7, lado: Math.sin(t * 2.2) * .07, cara: { s: 1, b: .3 } })],
  [2.6, t => ({ oD: [-.2, 0, 2.75], oE: [-.2, 0, -2.75], cD: -.35, cE: -.35, cab: [-.22, 0, 0], estica: .05 * Math.sin(Math.min(1, t) * 1.57), cara: { s: .2, o: .0, b: .5 } })],
  [2.6, t => ({ pulo: Math.abs(Math.sin(t * 3.6)) * .13, oD: [-.3, 0, .9], oE: [-.3, 0, -.9], cD: -1, cE: -1, cara: { s: 1, b: .8, feliz: 1 } })],
];
const BOCEJO = [3.6, t => { const k = Math.sin(lim(t / 3.4, 0, 1) * PI); return { oD: [-1.05 * k, 0, mix(.18, -.3, k)], cD: mix(-.15, -2, k), cab: [-.2 * k, 0, .1], cara: { s: -.1, b: k * 1.1, l: .7, o: 1 - k, sb: k * .6 } }; }];

export function leo(M) {
  const G = new T.Group(), quad = new T.Group(), tronco = new T.Group(), parte = f => junta(f, { corpo: M.liso, luz: M.luz }), R = rosto();
  quad.position.y = .46; G.add(quad); quad.add(parte(O => O.caixa(.37, .13, .26, CALCA, 0, -.07, 0, { a: .45 })), tronco);
  /* moletom */
  tronco.add(parte(O => { const pf = [[0, 0], ...PERFIL, [0, .46]].map(p => new T.Vector2(...p)); O.poe(new T.LatheGeometry(pf, 36), LAR, [0, .02, 0], { s: [1, 1, .8] });
    O.poe(new T.LatheGeometry([[.2, 0], [.244, .005], [.25, .035], [.243, .07], [.22, .075]].map(p => new T.Vector2(...p)), 36), ESC, [0, .01, 0], { s: [1, 1, .81] }); for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; O.caixa(.008, .05, .008, '#b83f06', Math.sin(a) * .248, .02, Math.cos(a) * .248 * .81, { r: [0, a, 0] }); }
    /* capuz atrás e gola */ O.poe(new T.TorusGeometry(.135, .062, 12, 28), LAR, [0, .425, -.045], { r: [PI / 2 + .32, 0, 0], s: [1.12, 1.05, 1] }); O.poe(new T.SphereGeometry(.15, 20, 14), LAR, [0, .36, -.16], { s: [1.1, .9, .62] }); O.caixa(.1, .05, .02, 'branco', 0, .4, .118, { a: .4 });
  }));
  tronco.add(peito());
  /* cabeça */
  const pesc = new T.Group(); pesc.position.y = .45; tronco.add(pesc); const cab = new T.Group(); pesc.add(cab); cab.scale.setScalar(1.06);
  cab.add(parte(O => { O.cil(.085, .095, .1, PELE, 0, -.02, 0); O.poe(new T.RoundedBoxGeometry(.5, .45, .44, 8, .185), PELE, [0, .26, 0]); O.bola(.026, '#f0a478', 0, .222, .222, { s: [1.05, .85, .7] }); for (const l of [-1, 1]) { O.bola(.06, PELE, l * .25, .24, .0, { s: [.55, 1, .85] }); O.bola(.035, '#e39468', l * .275, .24, .012, { s: [.4, 1, .8] }); }
    /* cabelo cacheado: caracóis brilhantes sobre uma base */ O.bola(.28, CAB, 0, .4, -.055, { s: [1.02, .74, .92] }); O.bola(.24, CAB, 0, .26, -.12, { s: [1.06, .95, .72] }); let s = 17; const r = () => (s = s * 16807 % 2147483647) / 2147483647, n = 96; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 1.35, k = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.cos(a) * k, z = Math.sin(a) * k, X = x * .285, Y = .36 + y * .225, Z = z * .265 - .04; if (Z > .04 && Y < .445 || Y < .2 && Z > -.08) continue; const R0 = .05 + r() * .024; O.poe(new T.SphereGeometry(R0, 10, 8), r() > .55 ? CAB2 : CAB, [X, Y, Z], { s: [1, .82 + r() * .3, 1], r: [r() * 3, r() * 3, 0] }); for (let q = 1; q < 4; q++) { const g = a + q * 1.9, t = R0 * (.78 - q * .12), d = R0 * .75; O.poe(new T.SphereGeometry(t, 8, 6), q % 2 ? CAB : CAB2, [X * 1.05 + Math.cos(g) * d * .8, Y + .01 * y + Math.sin(g) * d * .7, Z * 1.05 + Math.sin(g + 1) * d * .7]); } }
    for (const [x, y, t] of [[-.215, .452, .05], [-.165, .472, .058], [-.1, .462, .06], [-.045, .478, .058], [.015, .46, .062], [.075, .48, .058], [.135, .462, .06], [.2, .458, .052], [-.13, .52, .06], [-.02, .535, .066], [.1, .53, .062]]) O.poe(new T.SphereGeometry(t, 16, 12), x * 50 % 2 > 0 ? CAB2 : CAB, [x, y, .198 - Math.abs(x) * .22], { s: [1, .85, .8], r: [0, 0, x * 2] }); for (const l of [-1, 1]) for (const [y, z] of [[.37, .09], [.31, .07], [.27, .05]]) O.bola(.045, CAB, l * .247, y, z); }));
  const fg = new T.PlaneGeometry(.44, .42, 16, 16), fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) { const x = Math.abs(fp.getX(i)), y = Math.abs(fp.getY(i)), a = Math.max(0, x - .065), b = Math.max(0, y - .04), q = Math.min(.184, Math.hypot(a, b)); fp.setZ(i, -(.185 - Math.sqrt(.185 * .185 - q * q)) + .0022); } fg.computeVertexNormals();
  const face = new T.Mesh(fg, new T.MeshStandardMaterial({ map: R.tx, transparent: true, roughness: .32, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); face.position.set(0, .255, .22); cab.add(face);
  /* braços: ombro → cotovelo → mão. pernas: quadril → joelho → pé */
  const mao = (O, l) => { O.cil(.05, .052, .035, ESC, 0, -.185, 0); O.bola(.056, PELE, 0, -.225, 0, { s: [.8, 1, 1] }); for (const z of [-.03, 0, .03]) O.poe(new T.CapsuleGeometry(.0175, .035, 4, 10), PELE, [0, -.276 + Math.abs(z) * .25, z]); O.poe(new T.CapsuleGeometry(.018, .03, 4, 10), PELE, [-l * .03, -.235, .045], { r: [-.6, 0, 0] }); };
  const braco = l => { const o = new T.Group(), c = new T.Group(), m = new T.Group(); o.position.set(l * .212, .375, 0); c.position.y = -.17; m.position.y = -.24; o.add(parte(O => { O.bola(.074, LAR, 0, 0, 0); O.poe(new T.CapsuleGeometry(.064, .14, 8, 18), LAR, [0, -.09, 0]); }), c); c.add(parte(O => { O.bola(.063, LAR, 0, 0, 0); O.cil(.063, .055, .18, LAR, 0, -.175, 0); mao(O, l); }), m); tronco.add(o); return { o, c, m, z: 0 }; };
  const perna = l => { const o = new T.Group(), c = new T.Group(); o.position.set(l * .1, -.02, 0); c.position.y = -.19; o.add(parte(O => { O.bola(.092, CALCA, 0, 0, 0); O.cil(.09, .078, .19, CALCA, 0, -.19, 0); }), c); c.add(parte(O => { O.bola(.078, CALCA, 0, 0, 0); O.cil(.078, .07, .16, CALCA, 0, -.17, 0); O.cil(.074, .074, .03, '#2c2a38', 0, -.175, 0); O.caixa(.135, .085, .24, 'branco', 0, -.245, .045, { a: .48 }); O.caixa(.14, .032, .25, LAR, 0, -.258, .045, { a: .4 }); for (const z of [.075, .105]) O.caixa(.07, .01, .012, LAR, 0, -.167 - (z - .075) * .4, z); })); quad.add(o); return { o, c }; };
  const bE = braco(-1), bD = braco(1), pE = perna(-1), pD = perna(1), coisas = {}; /* objetos prontos, só um conjunto aparece */
  const poe = (b, n, l) => { for (const k in b.itens || (b.itens = {})) b.itens[k].visible = false; if (!n) return; if (!b.itens[n]) { const x = parte(COISAS[n]); b.itens[n] = x; b.m.add(x); } b.itens[n].visible = true; };
  /* estado suavizado */
  const alvo0 = () => ({ oD: [0, 0, .16], oE: [0, 0, -.16], cD: -.18, cE: -.18, pD: 0, pE: 0, jD: 0, jE: 0, cab: [0, 0, 0], pulo: 0, agacha: 0, lado: 0, estica: 0, zD: 0 }), E = alvo0(), F = { o: 1, x: 0, y: 0, s: .7, b: 0, l: 1, sb: .1, sq: 0, feliz: 0 };
  let f = 0, pisca = 2, gesto = 0, tg = 0, ordem = 0, pedido = null, mao0 = '', sac = [0, 0], tSac = 0, vy = 0, sm = 0, vAnt = 0;
  G.userData.faz = n => { pedido = { n, t: 0 }; };
  G.userData.anda = (dt, t, v, lado, c = {}) => {
    const A = alvo0(), cara = { o: 1, x: 0, y: 0, s: .85, b: .22, l: 1, sb: .1, sq: 0, feliz: 0 }, anda = v > .02, k = Math.min(1, v * 1.5), corre = lim((v - 1) / 1.6, 0, 1), some = P => { for (const n in P) if (n === 'cara') Object.assign(cara, P.cara); else A[n] = P[n]; };
    let coisa = '';
    if (pedido) { pedido.t += dt; const q = pedido.t; if (pedido.n === 'pulo') some({ pulo: Math.abs(Math.sin(q * 5)) * .34 * (1 - q / 2), oD: [-.2, 0, 2.6], oE: [-.2, 0, -2.6], cD: -.25, cE: -.25, cara: { s: 1, b: 1, feliz: 1, sb: 1 } }); else some(LIVRE[1][1](q)); if (q > 1.9) pedido = null; }
    else if (anda) { f += dt * (4.4 + v * 4.6); const s = Math.sin(f), co = Math.cos(f), a = (.62 + corre * .4) * k; A.pE = -s * a; A.pD = s * a; A.jE = Math.max(0, co) * (.85 + corre * .75) * k + .06; A.jD = Math.max(0, -co) * (.85 + corre * .75) * k + .06; A.oE = [s * a * .95, 0, -.16]; A.oD = [-s * a * .95, 0, .16]; A.cE = A.cD = -mix(.45, 1.55, corre); A.pulo = Math.abs(co) * (.035 + corre * .05) * k; A.lado = s * .045 * k; A.cab = [-.04, Math.sin(t * .9) * .16, 0]; Object.assign(cara, { s: .85, b: .25 + corre * .4, sb: .3 }); }
    else { const q = GESTOS[c.tipo]; tg += dt; if (q && ordem % 3 !== 2) { some(q.f(t)); coisa = c.tipo; if (tg > 6.5) { tg = 0; ordem++; } } else { const L = c.noite && ordem % 2 ? BOCEJO : LIVRE[(ordem * 5 + 1) % LIVRE.length]; some(L[1](tg)); if (tg > L[0]) { tg = 0; ordem++; } } }
    if (coisa !== mao0) { mao0 = coisa; const q = GESTOS[coisa] || {}; poe(bD, q.d, 1); poe(bE, q.e, -1); }
    /* amortece tudo: nada pula de uma pose para outra */
    const e = 1 - Math.exp(-dt * (anda || pedido ? 16 : 9)), vai = (a, b) => a + (b - a) * e; for (const n in A) if (Array.isArray(A[n])) A[n].forEach((x, i) => { E[n][i] = vai(E[n][i], x); }); else E[n] = vai(E[n], A[n]);
    const resp = Math.sin(t * 2.1) * .012; sm += ((v - vAnt) * 2 - sm) * Math.min(1, dt * 5); vAnt = v;
    quad.position.y = .46 + E.pulo - E.agacha; quad.position.x = E.lado; quad.rotation.z = -E.lado * 1.1; tronco.rotation.x = Math.min(.24, v * .075) + sm * .05 + E.agacha * 1.4; tronco.rotation.y = (E.oE[0] - E.oD[0]) * .1; tronco.scale.set(1 - resp * .6, 1 + resp + E.estica, 1 + resp * 1.4);
    for (const [b, o, x, z] of [[bD, E.oD, E.cD, E.zD], [bE, E.oE, E.cE, 0]]) { b.o.rotation.set(...o); b.c.rotation.set(x, 0, z); }
    const ag = Math.acos(lim(1 - E.agacha / .38, -1, 1)); pD.o.rotation.x = E.pD - ag; pE.o.rotation.x = E.pE - ag; pD.c.rotation.x = E.jD + ag * 2; pE.c.rotation.x = E.jE + ag * 2;
    /* cabeça atrasa um pouco em relação ao corpo, e os olhos chegam antes dela */
    pesc.rotation.set(E.cab[0] - tronco.rotation.x * .7, E.cab[1] - tronco.rotation.y, E.cab[2] + Math.sin(t * 1.25) * .025); const ol = c.olhar; if (ol && !anda && !pedido && !(cara.x || cara.y)) { cara.x = lim(ol[0], -1, 1); cara.y = lim(ol[1], -1, 1); pesc.rotation.y += cara.x * .3; pesc.rotation.x += cara.y * .16; } else { tSac -= dt; if (tSac < 0) { tSac = .7 + Math.random() * 2.2; sac = [Math.random() * 1.2 - .6, Math.random() * .7 - .35]; } cara.x = lim(cara.x + sac[0], -1, 1); cara.y = lim(cara.y + sac[1], -1, 1); }
    pisca -= dt; if (pisca < -.16) pisca = Math.random() < .2 ? .12 : 1.6 + Math.random() * 3.2; const fecha = pisca < 0 ? Math.sin(lim(-pisca / .16, 0, 1) * PI) : 0; if (c.noite) cara.o *= .74;
    for (const n in F) F[n] += (cara[n] - F[n]) * (1 - Math.exp(-dt * (n === 'x' || n === 'y' ? 22 : 12))); R.pinta({ ...F, o: F.o * (1 - fecha) });
    const y = anda ? lado * 1.0 : .2, d = y - G.rotation.y; vy += (d * 90 - vy * 15) * Math.min(dt, .033); G.rotation.y += vy * Math.min(dt, .033); };
  R.pinta(F); return G;
}
/* o Léo dormindo, para as horas de sono */
export function cama(M) {
  const G = junta(O => { O.caixa(1.35, .2, .8, 'madeira', 0, .08, 0); O.caixa(.12, .62, .86, 'madeira', -.68, 0, 0, { a: .4 }); O.caixa(.1, .36, .86, 'madeira', .68, 0, 0, { a: .4 }); for (const x of [-.6, .6]) for (const z of [-.34, .34]) O.cil(.04, .035, .12, 'madeira', x, -.02, z); }, M), D = junta(O => { O.caixa(1.25, .16, .74, 'branco', 0, .25, 0, { a: .4 }); O.caixa(.34, .15, .6, '#cfe6ff', -.44, .36, 0, { a: .48 }); O.caixa(.84, .2, .82, LAR, .2, .33, 0, { a: .45 }); O.poe(new T.SphereGeometry(.3, 24, 16), LAR, [.16, .44, 0], { s: [1.35, .55, .95] }); for (const x of [0, .2, .4]) O.caixa(.05, .21, .825, '#ffb27a', x, .332, 0, { a: .45 }); O.caixa(.13, .07, .83, 'creme', -.18, .48, 0, { a: .45 });
    O.bola(.2, PELE, -.4, .58, .02, { s: [.95, .85, .95] }); O.bola(.2, CAB, -.49, .62, -.01, { s: [.85, .9, 1.02] }); let s = 31; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const a = r() * 6.28, e = r() * 1.5, x = -.48 + Math.cos(a) * Math.cos(e) * .18, z = Math.sin(a) * Math.cos(e) * .2; if (x > -.42 && z > .05) continue; O.bola(.045 + r() * .02, r() > .5 ? CAB2 : CAB, x, .63 + Math.sin(e) * .17, z); }
    O.anel(.032, .008, '#24130f', -.31, .585, .185, { r: [0, .3, PI], arco: PI }); O.bola(.022, '#7a1f1f', -.24, .52, .165); O.bola(.028, '#f4977a', -.36, .53, .195, { s: [1, .6, .4] }); }, { corpo: M.liso, luz: M.luz }); G.add(D); G.rotation.y = .28; return G; }
