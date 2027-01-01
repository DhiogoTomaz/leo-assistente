/* As peças do planeta: prédios, casa, cama, plantas e o Léo. Tudo é montado aqui com formas simples, sem baixar modelos.
   Cada prédio vira no máximo duas malhas (o corpo e as luzes), para rodar leve no celular. */
import * as T from './tres.js?v=188';
const { RoundedBoxGeometry: RB, mergeGeometries } = T;

const CORES = { creme: '#fff3e2', branco: '#ffffff', laranja: '#ff7a2f', amarelo: '#ffc247', vermelho: '#f0533f', rosa: '#ff7fa6', roxo: '#8f6bff', azul: '#3f8cff', ceu: '#8fd0ff', verde: '#2fb878', menta: '#7fe0b8', madeira: '#a8683c', escuro: '#33313f', cinza: '#c9ccd8', telha: '#e2603c', vidro: '#4b6f96', dourado: '#f5b93a' };
const cor = c => CORES[c] || c;

/* Junta muitas formas numa malha só, com a cor guardada em cada vértice. luz=true vai para a malha que acende à noite. */
function obra() {
  const corpo = [], luz = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  const poe = (g, c, p = [0, 0, 0], o = {}) => {
    g = g.index ? g.toNonIndexed() : g.clone(); g.deleteAttribute('uv'); g.deleteAttribute('uv1');
    const s = o.s || 1, k = Array.isArray(s) ? s : [s, s, s], r = o.r || [0, 0, 0];
    m.compose(new T.Vector3(...p), q.setFromEuler(e.set(...r)), new T.Vector3(...k)); g.applyMatrix4(m);
    const C = new T.Color(cor(c)), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); (o.luz ? luz : corpo).push(g);
  };
  const O = {
    poe,
    caixa: (w, h, d, c, x = 0, y = 0, z = 0, o = {}) => poe(new RB(w, h, d, 2, Math.min(w, h, d) * (o.a ?? .16)), c, [x, y + h / 2, z], o),
    cil: (r1, r2, h, c, x = 0, y = 0, z = 0, o = {}) => poe(new T.CylinderGeometry(r1, r2, h, o.n || 20), c, [x, y + h / 2, z], o),
    cone: (r, h, c, x = 0, y = 0, z = 0, o = {}) => poe(new T.ConeGeometry(r, h, o.n || 20), c, [x, y + h / 2, z], o),
    bola: (r, c, x = 0, y = 0, z = 0, o = {}) => poe(new T.SphereGeometry(r, 18, 12), c, [x, y, z], o),
    anel: (r, t, c, x = 0, y = 0, z = 0, o = {}) => poe(new T.TorusGeometry(r, t, 10, 28, o.arco || Math.PI * 2), c, [x, y, z], o),
    jan: (w, h, x, y, z, o = {}) => { poe(new RB(w + .07, h + .07, .05, 1, .02), o.m || 'branco', [x, y, z - .012], o); poe(new RB(w, h, .06, 1, .02), 'vidro', [x, y, z], { ...o, luz: true }); },
    porta: (x, z, c = 'madeira', w = .3, h = .5) => { O.caixa(w + .09, h + .06, .05, 'branco', x, 0, z - .01); O.caixa(w, h, .07, c, x, 0, z); O.bola(.022, 'dourado', x + w * .3, h * .48, z + .045); },
    fim: () => ({ corpo: mergeGeometries(corpo), luz: luz.length ? mergeGeometries(luz) : null }),
  };
  return O;
}
const PI = Math.PI;
/* telhado de duas águas: prisma deitado */
function telhado(O, w, h, d, c, y, z = 0) { const g = new T.CylinderGeometry(w / Math.sqrt(3) * 1.0, w / Math.sqrt(3) * 1.0, d, 3, 1); g.rotateX(PI / 2); g.rotateZ(PI); g.computeBoundingBox(); const b = g.boundingBox; g.translate(0, -b.min.y, 0); g.scale(w / (b.max.x - b.min.x), h / (b.max.y - b.min.y), 1); O.poe(g, c, [0, y, z]); }
function toldo(O, w, y, z, a, b) { const n = 6; for (let i = 0; i < n; i++) O.caixa(w / n, .07, .36, i % 2 ? b : a, -w / 2 + w / n * (i + .5), y, z, { r: [.42, 0, 0], a: .2 }); }
function base(O, w = 1.7, d = 1.35, c = '#f1e4d2') { O.caixa(w, .1, d, c, 0, -.04, 0, { a: .3 }); }

const PREDIOS = {
  casa(O) { base(O); O.caixa(1.15, .85, .95, 'creme', 0, .05, 0); telhado(O, 1.42, .68, 1.16, 'telha', .88); O.caixa(.2, .5, .2, 'creme', .36, 1.1, -.18); O.caixa(.26, .07, .26, 'telha', .36, 1.58, -.18); O.porta(-.22, .48, 'laranja'); O.jan(.3, .3, .28, .52, .48); O.jan(.24, .24, 0, 1.12, .575); O.jan(.3, .3, .58, .5, 0, { r: [0, PI / 2, 0] }); for (const x of [.15, .32, .49]) O.bola(.08, x > .3 ? 'rosa' : 'verde', x, .14, .58); },
  saude(O) { base(O); O.caixa(1.25, 1.35, .95, 'branco', 0, .05, 0); O.caixa(1.35, .12, 1.05, 'menta', 0, 1.38, 0); O.porta(0, .49, 'ceu', .42, .5); for (const x of [-.4, 0, .4]) O.jan(.24, .24, x, 1.04, .48); O.cil(.44, .44, .1, 'verde', 0, 1.94, 0, { r: [PI / 2, 0, 0], n: 32 }); O.caixa(.14, .5, .1, 'branco', 0, 1.74, .05); O.caixa(.5, .14, .1, 'branco', 0, 1.92, .05); O.cil(.05, .05, .2, 'cinza', 0, 1.46, 0); },
  dente(O) { base(O); O.caixa(1.25, 1.0, .95, 'branco', 0, .05, 0); O.caixa(1.35, .12, 1.05, 'ceu', 0, 1.02, 0); O.porta(-.3, .49, 'azul', .32, .52); O.jan(.44, .32, .28, .56, .48); toldo(O, 1.2, .78, .6, 'ceu', 'branco');
    /* o dente */ O.bola(.36, 'branco', -.17, 1.72, 0, { s: [.95, .95, .85] }); O.bola(.36, 'branco', .17, 1.72, 0, { s: [.95, .95, .85] }); O.caixa(.62, .4, .5, 'branco', 0, 1.42, 0, { a: .45 }); O.cone(.17, .42, 'branco', -.18, 1.1, 0, { r: [PI, 0, .1] }); O.cone(.17, .42, 'branco', .18, 1.1, 0, { r: [PI, 0, -.1] }); O.bola(.035, 'escuro', -.12, 1.72, .31); O.bola(.035, 'escuro', .12, 1.72, .31); O.anel(.09, .018, 'escuro', 0, 1.65, .33, { r: [0, 0, PI], arco: PI }); },
  treino(O) { base(O); O.caixa(1.4, .95, 1, 'escuro', 0, .05, 0); O.caixa(1.48, .14, 1.08, 'laranja', 0, .96, 0); O.jan(.8, .46, .2, .52, .5, { m: 'laranja' }); O.porta(-.48, .51, 'laranja', .28, .52);
    /* halteres */ O.cil(.075, .075, 1.25, 'cinza', 0, .87, 0, { r: [0, 0, PI / 2] }); const y = 1.5; O.poe(new T.CylinderGeometry(.075, .075, 1.3, 16), 'cinza', [0, y, 0], { r: [0, 0, PI / 2] }); for (const x of [-.5, .5]) { O.poe(new T.CylinderGeometry(.38, .38, .16, 28), 'laranja', [x, y, 0], { r: [0, 0, PI / 2] }); O.poe(new T.CylinderGeometry(.27, .27, .15, 28), 'amarelo', [x * 1.3, y, 0], { r: [0, 0, PI / 2] }); } },
  trabalho(O) { base(O); O.caixa(.98, 2.15, .85, 'azul', -.08, .05, -.05, { a: .1 }); O.caixa(.62, 1.35, .7, 'ceu', .44, .05, .14, { a: .1 }); for (let y = 0; y < 4; y++) for (const x of [-.36, -.1]) O.jan(.18, .26, x, .78 + y * .38, .385); for (let y = 0; y < 2; y++) for (const x of [.34, .58]) O.jan(.16, .24, x, .78 + y * .36, .5); O.porta(-.22, .385, 'escuro', .36, .42); O.caixa(1.06, .09, .93, 'branco', -.08, 2.18, -.05); O.cil(.02, .02, .42, 'cinza', -.3, 2.25, 0); O.bola(.06, 'vermelho', -.3, 2.7, 0); O.caixa(.3, .16, .3, 'branco', .1, 2.25, -.1); },
  escola(O) { base(O, 1.9); O.caixa(1.65, .9, .9, 'amarelo', 0, .05, 0); O.caixa(.6, 1.35, 1, 'creme', 0, .05, .03); telhado(O, .8, .42, 1.14, 'vermelho', 1.38, .03); for (const x of [-.56, .56]) { O.jan(.34, .34, x, .55, .46); O.caixa(.52, .1, 1, 'vermelho', x, .94, 0); } O.porta(0, .54, 'vermelho', .32, .5); O.cil(.17, .17, .05, 'branco', 0, 1.0, .55, { r: [PI / 2, 0, 0], n: 28 }); O.caixa(.03, .11, .03, 'escuro', 0, 1.02, .59); O.caixa(.08, .03, .03, 'escuro', .03, 1.01, .59); O.cil(.018, .018, .5, 'cinza', 0, 1.78, .03); O.caixa(.3, .18, .03, 'laranja', .16, 2.06, .03); },
  comida(O) { base(O); O.caixa(1.3, .92, .95, 'creme', 0, .05, 0); O.caixa(1.4, .12, 1.05, 'vermelho', 0, .95, 0); toldo(O, 1.3, .7, .62, 'vermelho', 'branco'); O.porta(-.36, .49, 'verde', .28, .5); O.jan(.5, .3, .25, .42, .48);
    /* hambúrguer */ O.cil(.5, .44, .16, 'dourado', 0, 1.08, 0, { n: 30 }); O.cil(.54, .54, .1, 'verde', 0, 1.23, 0, { n: 12 }); O.cil(.5, .5, .15, '#7a4328', 0, 1.32, 0, { n: 30 }); O.caixa(.82, .05, .82, 'amarelo', 0, 1.46, 0, { r: [0, .6, 0] }); O.poe(new T.SphereGeometry(.52, 28, 14, 0, PI * 2, 0, PI / 2), 'dourado', [0, 1.5, 0], { s: [1, .82, 1] }); for (const [x, z] of [[.1, .3], [-.2, .24], [.3, .12], [-.05, .05], [-.33, 0], [.18, -.1]]) O.bola(.032, 'creme', x, 1.5 + .82 * Math.sqrt(.27 - x * x - z * z), z); },
  cafe(O) { base(O); O.caixa(1.15, .82, .9, '#8a5a3c', 0, .05, 0); O.caixa(1.25, .11, 1, 'creme', 0, .85, 0); toldo(O, 1.15, .62, .59, 'laranja', 'creme'); O.porta(-.3, .46, 'creme', .28, .46); O.jan(.42, .28, .24, .38, .455); O.cil(.56, .5, .07, 'branco', 0, .97, 0, { n: 30 }); O.cil(.38, .26, .55, 'branco', 0, 1.04, 0, { n: 30 }); O.cil(.33, .33, .03, '#5a3420', 0, 1.57, 0, { n: 30 }); O.anel(.16, .05, 'branco', .4, 1.33, 0); O.anel(.07, .025, 'creme', -.08, 1.84, 0, { arco: PI, r: [0, 0, PI / 2] }); O.anel(.07, .025, 'creme', -.08, 1.98, 0, { arco: PI, r: [0, 0, -PI / 2] }); },
  festa(O) { base(O); O.cil(.72, .72, .42, 'rosa', 0, .05, 0, { n: 32 }); O.anel(.71, .06, 'branco', 0, .47, 0, { r: [PI / 2, 0, 0] }); O.cil(.52, .52, .4, 'creme', 0, .47, 0, { n: 32 }); O.anel(.51, .055, 'laranja', 0, .87, 0, { r: [PI / 2, 0, 0] }); O.cil(.33, .33, .34, 'rosa', 0, .87, 0, { n: 32 }); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; O.bola(.06, ['amarelo', 'azul', 'menta'][i % 3], Math.cos(a) * .71, .26, Math.sin(a) * .71); } for (const [x, z, c] of [[-.15, .05, 'azul'], [.02, .12, 'amarelo'], [.17, .02, 'roxo']]) { O.cil(.03, .03, .26, c, x, 1.2, z); O.poe(new T.SphereGeometry(.05, 10, 8), 'amarelo', [x, 1.53, z], { s: [.8, 1.5, .8], luz: true }); } for (const [x, c, y] of [[-.85, 'laranja', 1.45], [.82, 'roxo', 1.7], [.95, 'amarelo', 1.15]]) { O.cil(.008, .008, y - .1, 'branco', x, .05, -.2); O.bola(.19, c, x, y, -.2, { s: [.9, 1.12, .9] }); } },
  banco(O) { base(O, 1.8); O.caixa(1.5, .14, 1.1, 'cinza', 0, .05, .02); O.caixa(1.2, .78, .75, 'creme', 0, .18, -.08); for (const x of [-.54, -.19, .19, .54]) O.cil(.075, .085, .76, 'branco', x, .19, .42); O.caixa(1.5, .13, 1.1, 'branco', 0, .95, .02); telhado(O, 1.5, .42, 1.05, 'branco', 1.07, .02); O.porta(0, .31, 'verde', .28, .5); O.cil(.33, .33, .1, 'dourado', 0, 1.78, .05, { r: [PI / 2, 0, 0], n: 32 }); O.anel(.27, .03, '#ffe08a', 0, 1.83, .11); O.caixa(.07, .3, .05, '#fff1c2', 0, 1.68, .12); O.caixa(.18, .06, .05, '#fff1c2', 0, 1.9, .12); O.caixa(.18, .06, .05, '#fff1c2', 0, 1.7, .12); },
  viagem(O) { base(O, 1.9); O.caixa(1.0, .5, .85, 'branco', .35, .05, 0); O.jan(.7, .22, .35, .33, .43); O.cil(.15, .2, 1.15, 'creme', -.5, .05, 0); O.cil(.36, .24, .3, 'vidro', -.5, 1.18, 0, { n: 8, luz: true }); O.cil(.4, .4, .08, 'laranja', -.5, 1.47, 0, { n: 8 });
    /* avião */ const y = 1.95; O.poe(new T.CapsuleGeometry(.17, .8, 8, 18), 'branco', [.3, y, 0], { r: [0, 0, PI / 2 + .16] }); O.caixa(.28, .05, 1.35, 'laranja', .28, y - .05, 0, { r: [0, 0, .16] }); O.caixa(.18, .34, .05, 'laranja', -.22, y - .06, 0, { r: [0, 0, .4] }); O.caixa(.16, .04, .5, 'laranja', -.2, y - .08, 0); for (const x of [.1, .28, .46]) O.bola(.045, 'azul', x, y + (x - .3) * .16 + .03, .155); },
  compras(O) { base(O); O.caixa(1.35, 1, .95, 'menta', 0, .05, 0); O.caixa(1.45, .13, 1.05, 'verde', 0, 1.02, 0); toldo(O, 1.3, .74, .62, 'verde', 'branco'); O.porta(-.38, .49, 'branco', .28, .5); O.jan(.5, .32, .24, .44, .48); O.caixa(.74, .68, .36, 'laranja', 0, 1.14, 0, { a: .12 }); O.anel(.16, .035, 'branco', 0, 1.8, .1, { arco: PI }); O.caixa(.07, .24, .05, 'branco', -.09, 1.34, .18); O.caixa(.2, .07, .05, 'branco', 0, 1.33, .18, { r: [0, 0, .75] }); },
  igreja(O) { base(O); O.caixa(.95, .85, 1, 'branco', .12, .05, 0); telhado(O, 1.15, .55, 1.14, '#6f86c9', .88); O.caixa(.46, 1.45, .5, 'branco', -.42, .05, .22); O.poe(new T.ConeGeometry(.4, .62, 4), '#6f86c9', [-.42, 1.79, .22], { r: [0, PI / 4, 0] }); O.caixa(.05, .34, .05, 'dourado', -.42, 2.08, .22); O.caixa(.2, .05, .05, 'dourado', -.42, 2.26, .22); O.porta(.14, .51, 'madeira', .3, .5); O.cil(.13, .13, .05, 'vidro', .14, .88, .51, { r: [PI / 2, 0, 0], luz: true }); O.jan(.16, .28, -.42, 1.1, .48); },
  cabelo(O) { base(O); O.caixa(1.2, .95, .9, 'rosa', 0, .05, 0); O.caixa(1.3, .12, 1, 'branco', 0, .97, 0); toldo(O, 1.2, .72, .59, 'branco', 'rosa'); O.porta(-.32, .46, 'branco', .28, .5); O.jan(.46, .32, .24, .44, .455); for (let i = 0; i < 6; i++) O.cil(.17, .17, .14, ['vermelho', 'branco', 'azul'][i % 3], 0, 1.18 + i * .135, 0, { n: 24 }); O.cil(.21, .21, .08, 'dourado', 0, 1.1, 0); O.bola(.19, 'dourado', 0, 2.03, 0); },
  carro(O) { base(O); O.caixa(1.35, .95, .95, 'cinza', 0, .05, -.05); O.caixa(1.45, .12, 1.05, 'azul', 0, .97, -.05); O.caixa(.95, .64, .06, 'escuro', 0, .05, .42); for (let i = 0; i < 4; i++) O.caixa(.9, .03, .04, 'cinza', 0, .5 + i * .05, .45); const y = 1.18; O.caixa(1.05, .27, .52, 'vermelho', 0, y, 0, { a: .3 }); O.caixa(.58, .25, .46, 'ceu', -.04, y + .22, 0, { a: .3 }); for (const x of [-.32, .32]) for (const z of [-.24, .24]) O.poe(new T.CylinderGeometry(.14, .14, .1, 20), 'escuro', [x, y + .02, z], { r: [PI / 2, 0, 0] }); O.bola(.05, 'amarelo', .52, y + .15, .15); },
  cinema(O) { base(O); O.caixa(1.35, 1.25, .9, 'roxo', 0, .05, 0); O.caixa(1.1, .56, .08, 'branco', 0, .78, .47, { luz: false }); O.caixa(1.0, .46, .1, 'vidro', 0, .83, .47, { luz: true }); O.poe(new T.ConeGeometry(.15, .2, 3), 'branco', [0, 1.06, .535], { r: [0, 0, -PI / 2], s: [1, 1, .2] }); O.porta(0, .46, 'amarelo', .4, .46); O.caixa(.7, .46, .12, 'escuro', 0, 1.4, 0); O.caixa(.74, .13, .13, 'branco', .02, 1.9, 0, { r: [0, 0, .2] }); for (let i = 0; i < 3; i++) O.caixa(.09, .13, .14, 'escuro', -.2 + i * .22, 1.86 + i * .045, 0, { r: [0, 0, .2] }); },
  futebol(O) { base(O, 1.9, 1.35, '#5cc46c'); O.poe(new T.TorusGeometry(.78, .2, 8, 40), 'branco', [0, .2, 0], { r: [PI / 2, 0, 0], s: [1, .74, 1.3] }); O.poe(new T.TorusGeometry(.8, .09, 8, 40), 'azul', [0, .46, 0], { r: [PI / 2, 0, 0], s: [1.04, .78, 1] }); O.cil(.62, .62, .03, '#3fae55', 0, .06, 0, { s: [1, 1, .72], n: 32 }); for (const [x, z] of [[-.78, -.42], [.78, -.42]]) { O.cil(.025, .03, 1.35, 'cinza', x, .05, z); O.caixa(.3, .16, .07, 'branco', x, 1.36, z, { luz: true }); } O.poe(new T.IcosahedronGeometry(.36, 2), 'branco', [0, 1.02, 0]); for (const [a, b] of [[.3, .5], [-.6, .2], [1.3, .1], [.2, -.5], [-.2, 1.2]]) O.poe(new T.CylinderGeometry(.1, .1, .03, 5), 'escuro', [Math.sin(a) * Math.cos(b) * .355, 1.02 + Math.sin(b) * .355, Math.cos(a) * Math.cos(b) * .355], { r: [PI / 2 - b, 0, 0] }); },
  pet(O) { base(O); O.caixa(1.15, .85, .95, 'laranja', 0, .05, 0); telhado(O, 1.42, .6, 1.14, 'vermelho', .88); O.cil(.27, .27, .06, 'escuro', 0, .2, .47, { r: [PI / 2, 0, 0], n: 28 }); O.caixa(.54, .36, .06, 'escuro', 0, .06, .47); O.bola(.16, 'branco', 0, 1.12, .58, { s: [1.05, .85, .4] }); for (const [x, y] of [[-.17, 1.25], [-.06, 1.34], [.06, 1.34], [.17, 1.25]]) O.bola(.055, 'branco', x, y, .58, { s: [1, 1.2, .6] }); O.caixa(.4, .1, .14, 'creme', .66, .05, .5); },
  ligar(O) { base(O); O.caixa(1.05, .16, .85, 'laranja', 0, .05, 0); O.caixa(.78, 1.55, .2, 'escuro', 0, .18, 0, { a: .4 }); O.caixa(.66, 1.3, .04, 'vidro', 0, .3, .1, { luz: true, a: .2 }); O.caixa(.2, .05, .03, 'cinza', 0, 1.63, .11); O.poe(new T.SphereGeometry(.24, 20, 14), 'verde', [.48, 1.62, .1], { s: [1.1, .85, .6] }); O.cone(.08, .18, 'verde', .34, 1.34, .1, { r: [0, 0, 2.4] }); for (const x of [.37, .48, .59]) O.bola(.032, 'branco', x, 1.62, .235); },
  padrao(O) { base(O); O.caixa(1.1, 1.15, .9, 'laranja', 0, .05, 0); O.caixa(1.2, .12, 1, 'creme', 0, 1.18, 0); O.porta(-.26, .46, 'creme', .3, .52); O.jan(.28, .28, .25, .46, .455); O.jan(.28, .28, .25, .88, .455); O.jan(.28, .28, -.26, .88, .455); /* calendário com o check */ O.caixa(.72, .66, .14, 'branco', 0, 1.3, 0, { a: .3 }); O.caixa(.72, .18, .16, 'vermelho', 0, 1.8, 0, { a: .3 }); for (const x of [-.18, .18]) O.caixa(.05, .15, .05, 'escuro', x, 1.9, 0); O.caixa(.07, .2, .05, 'laranja', -.11, 1.42, .08, { r: [0, 0, .75] }); O.caixa(.07, .36, .05, 'laranja', .07, 1.4, .08, { r: [0, 0, -.65] }); },
};
/* título → tipo de prédio. A primeira regra que bater vale. */
const TIPOS = [
  ['dente', /dentist|dente|ortodon|aparelho/], ['pet', /\bpet\b|veterin|cachorr|\bgat[oa]\b|banho e tosa|vacina d[oa] (?:cao|rex)/],
  ['saude', /medic|consulta|exame|hospital|clinica|vacina|fisio|psicolog|terapia|remedio|farmacia|doutor|\bdra?\b|nutri|pediatra|oftalmo|cardio|dermato|ginecolog|ultrass|raio.?x|sangue/],
  ['festa', /aniversari|festa|casamento|churrasc|formatura|\bcha de\b|balada|niver/], ['futebol', /futebol|futsal|\bjogo\b|pelada|volei|basquete|\btenis\b|estadio|campeonato|beach/],
  ['treino', /academia|treino|musculacao|corr(?:er|ida)|caminhada|crossfit|pilates|yoga|ioga|natacao|nadar|luta|muay|jiu|boxe|pedal|bike|danca|alongar/],
  ['escola', /escola|aula|prova|estud|faculdade|curso|colegio|trabalho em grupo|\btcc\b|seminario|matematica|ingles|concurso|vestibular|enem|creche|\bler\b|leitura/],
  ['cafe', /\bcafe\b|padaria|lanche|cafezinho/], ['comida', /almoc|jant|comer|pizza|restaurante|hamburgu|sushi|marmita|cozinhar|refeicao|\bbar\b|rodizio/],
  ['banco', /pagar|boleto|banco|conta|fatura|aluguel|imposto|\bpix\b|cartao|parcela|receber|salario|financ|ipva|iptu|cobrar/],
  ['viagem', /viagem|viajar|\bvoo\b|aeroporto|embarque|hotel|rodoviaria|praia|ferias|check.?in|mala/], ['compras', /mercado|compras|shopping|comprar|feira|loja|presente|farmacia/],
  ['igreja', /igreja|missa|culto|celula|oracao|batizado|biblia|catequese/], ['cabelo', /cabelo|barba|barbeiro|salao|unha|manicure|sobrancelha|depila|estetica|maquiagem|spa\b|massagem/],
  ['carro', /carro|mecanic|oficina|revisao|moto\b|detran|lavar o|gasolina|pneu|seguro|cnh|estacion/], ['cinema', /cinema|filme|serie|show|teatro|netflix|concerto|museu/],
  ['ligar', /\bligar\b|ligacao|telefon|mandar mensagem|responder|videochamada|\bcall\b|zoom|\bmeet\b|e-?mail|postar|gravar|live\b/],
  ['trabalho', /trabalho|reuniao|escritorio|cliente|projeto|plantao|expediente|entrevista|apresentacao|relatorio|contrato|advogad|cartorio|empresa|entregar/],
  ['casa', /\bcasa\b|familia|\bmae\b|\bpai\b|\bvo\b|limpar|arrumar|lavar|faxina|visita|filh|descans|mudanca|encanador|eletricista/],
];
const EMOJI = { '🏫': 'escola', '💼': 'trabalho', '🍽': 'comida', '⛪': 'igreja', '📚': 'escola', '❤': 'casa', '💊': 'saude' };
export function tipoDe(t) { const e = EMOJI[[...String(t)][0]], n = String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); for (const [k, r] of TIPOS) if (r.test(n)) return k; return e || 'padrao'; }
export const TODOS = Object.keys(PREDIOS);

export function materiais() {
  const corpo = new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: 0 });
  const luz = new T.MeshStandardMaterial({ vertexColors: true, roughness: .15, metalness: .1, emissive: '#ffb84d', emissiveIntensity: 0 });
  const mato = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0 });
  return { corpo, luz, mato };
}
const feitos = {};
export function predio(tipo, M) {
  const g = feitos[tipo] || (feitos[tipo] = (() => { const O = obra(); (PREDIOS[tipo] || PREDIOS.padrao)(O); return O.fim(); })());
  const G = new T.Group(), a = new T.Mesh(g.corpo, M.corpo); a.castShadow = a.receiveShadow = true; G.add(a); if (g.luz) { const b = new T.Mesh(g.luz, M.luz); b.castShadow = true; G.add(b); }
  return G;
}
const junta = (f, M) => { const O = obra(); f(O); const g = O.fim(), G = new T.Group(); [[g.corpo, M.corpo], [g.luz, M.luz]].forEach(([x, m]) => { if (!x) return; const e = new T.Mesh(x, m); e.castShadow = e.receiveShadow = true; G.add(e); }); return G; };
export const geo = f => { const O = obra(); f(O); return O.fim().corpo; };

/* balão para o que não tem hora: flutua sobre o dia */
export function balao(c, M) { return junta(O => { const n = 8; for (let i = 0; i < n; i++) O.poe(new T.SphereGeometry(.8, 5, 18, i / n * PI * 2, PI * 2 / n), i % 2 ? 'creme' : c, [0, 1.35, 0], { s: [1, 1.12, 1] }); O.cone(.46, .5, c, 0, .36, 0, { r: [PI, 0, 0] }); O.caixa(.36, .28, .36, 'madeira', 0, -.16, 0); for (const x of [-.15, .15]) for (const z of [-.15, .15]) O.cil(.01, .01, .4, 'creme', x, .1, z); O.bola(.07, 'amarelo', 0, .24, 0, { luz: true }); }, M); }

/* plantas: geometria única, repetida muitas vezes */
export const plantas = {
  pinho: () => geo(O => { O.cil(.06, .08, .3, '#8a5a3c', 0, -.05, 0, { n: 7 }); O.cone(.36, .6, '#2f9e63', 0, .2, 0, { n: 9 }); O.cone(.29, .52, '#38b070', 0, .52, 0, { n: 9 }); O.cone(.2, .44, '#47c17e', 0, .84, 0, { n: 9 }); }),
  copa: () => geo(O => { O.cil(.06, .08, .42, '#8a5a3c', 0, -.05, 0, { n: 7 }); for (const [x, y, z, r, c] of [[0, .68, 0, .34, '#4cc06d'], [.2, .54, .08, .23, '#3fb061'], [-.2, .56, .04, .24, '#57cc78'], [.02, .5, .2, .22, '#48ba68']]) O.poe(new T.IcosahedronGeometry(r, 1), c, [x, y, z]); }),
  flor: () => geo(O => { O.cil(.06, .08, .42, '#8a5a3c', 0, -.05, 0, { n: 7 }); for (const [x, y, z, r, c] of [[0, .68, 0, .34, '#ff9a4a'], [.2, .54, .08, .23, '#ff7a5c'], [-.2, .56, .04, .24, '#ffb04d'], [.02, .5, .2, .22, '#ff8b57']]) O.poe(new T.IcosahedronGeometry(r, 1), c, [x, y, z]); }),
  moita: () => geo(O => { O.poe(new T.IcosahedronGeometry(.17, 1), '#3fae62', [0, .08, 0]); O.poe(new T.IcosahedronGeometry(.12, 1), '#56c678', [.14, .05, .04]); O.poe(new T.IcosahedronGeometry(.1, 1), '#49b86b', [-.13, .04, .05]); }),
  florzinha: () => geo(O => { for (const [x, z, c] of [[0, 0, '#ffffff'], [.13, .08, '#ffd23f'], [-.1, .1, '#ff8fb3']]) { O.cil(.008, .01, .14, '#3a9c58', x, -.02, z, { n: 5 }); O.poe(new T.IcosahedronGeometry(.045, 1), c, [x, .14, z], { s: [1, .7, 1] }); } }),
  pedra: () => geo(O => { O.poe(new T.IcosahedronGeometry(.16, 0), '#b9bccb', [0, .03, 0], { s: [1.2, .7, 1] }); O.poe(new T.IcosahedronGeometry(.09, 0), '#a7abbd', [.17, .02, .06]); }),
  monte: () => geo(O => { O.cone(1.0, 1.7, '#8f97b8', 0, -.15, 0, { n: 7 }); O.cone(.43, .75, '#ffffff', 0, .84, 0, { n: 7 }); O.cone(.7, 1.1, '#a1a8c6', .72, -.15, .15, { n: 6 }); O.cone(.27, .44, '#ffffff', .72, .53, .15, { n: 6 }); }),
  nuvem: () => geo(O => { for (const [x, y, z, r] of [[0, 0, 0, .5], [.5, -.08, .05, .36], [-.5, -.1, 0, .34], [.2, .22, -.05, .36], [-.22, .16, .08, .32], [.86, -.16, 0, .2]]) O.poe(new T.SphereGeometry(r, 14, 10), 'branco', [x, y, z]); }),
};
export const poste = {
  corpo: () => geo(O => { O.cil(.025, .035, .78, '#4a4658', 0, 0, 0, { n: 8 }); O.cil(.09, .05, .06, '#4a4658', 0, .76, 0, { n: 10 }); O.cone(.1, .07, '#4a4658', 0, .97, 0, { n: 10 }); }),
  luz: () => geo(O => O.bola(.075, '#fff0cf', 0, .89, 0)),
};

/* ===== o Léo ===== */
function rosto() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#ffc9a0'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,120,90,.35)'; for (const x of [52, 204]) { g.beginPath(); g.ellipse(x, 158, 22, 14, 0, 0, 7); g.fill(); }
  for (const x of [84, 172]) { g.fillStyle = '#2a1a18'; g.beginPath(); g.ellipse(x, 116, 17, 23, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 5, 107, 8, 0, 7); g.fill(); }
  g.strokeStyle = '#4a2a1e'; g.lineWidth = 10; g.lineCap = 'round'; for (const x of [84, 172]) { g.beginPath(); g.moveTo(x - 19, 78); g.quadraticCurveTo(x, 64, x + 19, 78); g.stroke(); }
  g.fillStyle = '#7a1f1f'; g.beginPath(); g.moveTo(94, 158); g.quadraticCurveTo(128, 170, 162, 158); g.quadraticCurveTo(156, 204, 128, 204); g.quadraticCurveTo(100, 204, 94, 158); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(98, 161); g.quadraticCurveTo(128, 172, 158, 161); g.lineTo(154, 174); g.quadraticCurveTo(128, 183, 102, 174); g.fill();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
export function leo(M) {
  const G = new T.Group(), corpo = new T.Group(), parte = f => junta(f, M), LAR = '#ff6d1f';
  corpo.add(parte(O => { O.poe(new T.CylinderGeometry(.2, .27, .46, 24), LAR, [0, .6, 0]); O.bola(.2, LAR, 0, .83, 0, { s: [1, .5, 1] }); O.anel(.15, .05, '#e85a12', 0, .87, 0, { r: [PI / 2, 0, 0] }); O.cil(.272, .272, .05, '#e85a12', 0, .36, 0, { n: 24 }); O.caixa(.25, .13, .05, '#e85a12', 0, .41, .225, { r: [-.14, 0, 0], a: .3 });
    /* a marca: L com check */ O.caixa(.036, .15, .03, 'branco', -.055, .605, .222, { r: [-.14, 0, 0], a: .45 }); O.caixa(.036, .15, .03, 'branco', .018, .6, .224, { r: [-.14, 0, -.7], a: .45 }); }));
  const cab = new T.Group(); cab.position.y = .9;
  const pele = new T.MeshStandardMaterial({ color: '#ffc9a0', roughness: .45 }), cara = new T.Mesh(new RB(.5, .44, .44, 5, .17), pele); cara.position.y = .22; cara.castShadow = true;
  const fr = new T.PlaneGeometry(.4, .36, 10, 8), ps = fr.attributes.position; for (let i = 0; i < ps.count; i++) { const x = ps.getX(i), y = ps.getY(i); ps.setZ(i, -Math.pow(Math.abs(x) / .25, 4) * .07 - Math.pow(Math.abs(y) / .22, 4) * .035); } fr.computeVertexNormals();
  const face = new T.Mesh(fr, new T.MeshStandardMaterial({ map: rosto(), roughness: .45 })); face.position.set(0, .2, .2225); cab.add(cara, face);
  cab.add(parte(O => { const H = '#5b3322', H2 = '#6d4030'; O.bola(.29, H, 0, .36, -.05, { s: [1.02, .72, .95] }); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const a = r() * PI * 2, e = .12 + r() * 1.35, R = .27, x = Math.cos(a) * Math.cos(e) * R * 1.06, z = Math.sin(a) * Math.cos(e) * R - .03, y = .35 + Math.sin(e) * R * .8; if (z > .14 && y < .43) continue; O.bola(.062 + r() * .03, i % 3 ? H : H2, x, y, z); } for (const x of [-.17, -.07, .04, .14]) O.bola(.07, H2, x, .445, .185); for (const x of [-.255, .255]) { O.bola(.05, '#ffc9a0', x, .2, .01); O.bola(.065, H, x * .96, .31, .04); O.bola(.07, H, x * .94, .25, -.11); } }));
  const braco = x => { const b = new T.Group(); b.position.set(x, .8, 0); b.add(parte(O => { O.poe(new T.CapsuleGeometry(.075, .24, 6, 14), LAR, [0, -.14, 0]); O.cil(.078, .078, .04, '#e85a12', 0, -.32, 0); O.bola(.07, '#ffc9a0', 0, -.36, 0); })); b.rotation.z = x < 0 ? -.28 : .28; corpo.add(b); return b; };
  const perna = x => { const b = new T.Group(); b.position.set(x, .38, 0); b.add(parte(O => { O.cil(.095, .085, .3, '#26242f', 0, -.3, 0); O.caixa(.17, .1, .27, 'branco', 0, -.38, .04, { a: .35 }); O.caixa(.175, .035, .275, LAR, 0, -.38, .04, { a: .3 }); })); G.add(b); return b; };
  const bE = braco(-.25), bD = braco(.25), pE = perna(-.11), pD = perna(.11); corpo.add(cab); G.add(corpo);
  let f = 0, acena = 0;
  /* v: velocidade (0 parado, 1 andando, 3 correndo), lado: -1 para trás, 1 para a frente */
  G.userData.anda = (dt, t, v, lado) => { f += dt * (4 + v * 5) * (v > .02 ? 1 : 0); const k = Math.min(1, v * 1.4), s = Math.sin(f) * k; pE.rotation.x = s * .85; pD.rotation.x = -s * .85; bE.rotation.x = -s * .8; const alvo = v < .02 && Math.sin(t * .45) > .55 ? 1 : 0; acena += (alvo - acena) * Math.min(1, dt * 7); bD.rotation.x = s * .8 * (1 - acena); bD.rotation.z = .28 + acena * (2.25 + Math.sin(t * 9) * .28); corpo.position.y = Math.abs(Math.cos(f)) * .045 * k + Math.sin(t * 2) * .006; corpo.rotation.x = Math.min(.16, v * .05); cab.rotation.z = Math.sin(t * 1.3) * .035; cab.rotation.y = Math.sin(t * .7) * .12 * (1 - k);
    const y = v > .02 ? lado * 1.02 : .3; G.rotation.y += (y - G.rotation.y) * Math.min(1, dt * 9); };
  return G;
}
/* o Léo dormindo, para as horas de sono */
export function cama(M) {
  const G = junta(O => { O.caixa(1.35, .2, .8, 'madeira', 0, .08, 0); O.caixa(.12, .62, .86, 'madeira', -.68, 0, 0, { a: .4 }); O.caixa(.1, .36, .86, 'madeira', .68, 0, 0, { a: .4 }); O.caixa(1.25, .16, .74, 'branco', 0, .25, 0, { a: .4 }); O.caixa(.34, .15, .56, 'ceu', -.44, .37, 0, { a: .45 }); O.caixa(.84, .2, .8, 'laranja', .2, .34, 0, { a: .4 }); O.poe(new T.SphereGeometry(.3, 20, 12), 'laranja', [.16, .44, 0], { s: [1.35, .55, .95] }); O.caixa(.12, .06, .81, 'creme', -.18, .5, 0, { a: .4 }); O.bola(.2, '#ffc9a0', -.4, .58, .02, { s: [.95, .85, .95] }); O.bola(.2, '#5b3322', -.49, .62, -.01, { s: [.85, .9, 1.02] }); for (const [x, y, z] of [[-.5, .78, .06], [-.58, .7, .12], [-.58, .72, -.1], [-.46, .78, -.1], [-.4, .78, 0]]) O.bola(.08, '#6d4030', x, y, z); for (const z of [.13]) O.caixa(.07, .016, .016, 'escuro', -.3, .6, .175); O.bola(.02, '#7a1f1f', -.25, .52, .16); }, M); G.rotation.y = .28; return G; }
