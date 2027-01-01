/* Texturas do planeta. Nada é baixado: tijolo, telha, madeira, grama, asfalto, água e folhas são calculados na placa de vídeo. */
import * as T from './tres.js?v=188b';

const ruido3 = (() => { const n = 32, d = new Uint8Array(n * n * n); let s = 77; for (let i = 0; i < d.length; i++) { s = s * 16807 % 2147483647; d[i] = s / 2147483647 * 256; } const t = new T.Data3DTexture(d, n, n, n); t.format = T.RedFormat; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
export const U = { ru: { value: ruido3 }, t: { value: 0 }, nevoa: { value: new T.Color() }, noite: { value: 0 }, luzSol: { value: new T.Vector3(0, 1, 0) }, limpo: { value: 0 } };
export const RUIDO = `
uniform highp sampler3D uRu;
float h1(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
/* ruído pronto numa textura 3D: uma leitura só, e some sozinho ao longe em vez de tremer */
float vn(vec3 x){vec3 i=floor(x),f=x-i;return texture(uRu,(i+f*f*(3.-2.*f)+.5)/32.).r;}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+1.7;a*=.5;}return s;}
vec3 relevo(vec3 n,vec3 vp,float h,float k){vec3 dx=dFdx(vp),dy=dFdy(vp);vec3 a=cross(dy,n),b=cross(n,dx);float d=dot(dx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n-k*g);}
`;
/* liga um trecho de sombreador a um material do Three.js */
function monta(m, { vcab = '', vert = '', fcab = '', cor = '', normal = '', rug = '', emis = '', liso = false, fim = '' }, chave) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uRu: U.ru, uT: U.t, uNev: U.nevoa, uNoite: U.noite, uSol: U.luzSol, uLimpo: U.limpo });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vON,vW;uniform float uT;' + vcab).replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;' + vert)
      .replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvW=(modelMatrix*w).xyz;}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vON,vW;uniform float uT,uNoite,uLimpo;uniform vec3 uNev,uSol;' + RUIDO + fcab)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat alt=0.,fr=0.;' + cor).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + rug)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normal).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + emis)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n' + fim + '{float nv=smoothstep(-2.6,-13.,vW.z)*.8*(1.-uLimpo);gl_FragColor.rgb=mix(gl_FragColor.rgb,uNev,nv);}');
    if (liso) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
  m.customProgramCacheKey = () => chave; return m;
}
/* tipos de acabamento, guardados em cada vértice: 0 plástico, 1 tijolo, 2 madeira, 3 telha, 4 reboco, 5 metal, 6 lona, 7 piso */
export const TIPO = { plastico: 0, tijolo: 1, madeira: 2, telha: 3, reboco: 4, metal: 5, lona: 6, piso: 7 };
const PAREDE = `
vec3 an=abs(vON);vec2 q=an.y>.75?vO.xz:an.x>an.z?vO.zy:vO.xy;float k=floor(vTp+.5);vec3 C=diffuseColor.rgb;fr=.34;
float sujo=fb(vO*3.1);
if(k<.5){alt=vn(vO*70.)*.0016;C*=.96+.08*sujo;fr=.24+.16*vn(vO*9.);}
else if(k<1.5){vec2 b=q/vec2(.17,.075);b.x+=.5*mod(floor(b.y),2.);vec2 c=floor(b),f=fract(b);float j=smoothstep(.0,.1,f.x)*smoothstep(1.,.9,f.x)*smoothstep(0.,.2,f.y)*smoothstep(1.,.8,f.y);float r=h1(vec3(c,3.));C=mix(mix(C,vec3(.86,.8,.72),.62)*.86,C*(.72+.5*r)*(.86+.28*vn(vO*34.)),j);alt=j*.011+vn(vO*60.)*.002;fr=.78;}
else if(k<2.5){float a=q.x/.115,c=floor(a),f=fract(a);float j=smoothstep(0.,.08,f)*smoothstep(1.,.92,f);float g=vn(vec3(q.x*46.,q.y*5.+c*7.,c));g=g*.6+.4*vn(vec3(q.x*110.,q.y*9.,c));C*=mix(.42,.78+.3*h1(vec3(c,1.,2.))+.24*(g-.5),j);alt=j*.009+g*.0035;fr=.6;}
else if(k<3.5){if(an.z>.8){float f=fract(vO.x/.1);float j=smoothstep(0.,.1,f)*smoothstep(1.,.9,f);C=mix(C,vec3(.95,.9,.82),.75)*mix(.7,1.,j);alt=j*.006;}else{vec2 b=vec2(vO.z/.13,vO.y/.1);b.x+=.5*mod(floor(b.y),2.);vec2 c=floor(b),f=fract(b);float ar=length(vec2((f.x-.5)*1.05,min(f.y-.5,0.)));float j=smoothstep(.56,.46,ar);C*=mix(.5,.78+.42*h1(vec3(c,5.)),j)*(.8+.35*f.y)*(.9+.2*vn(vO*30.));alt=(1.-f.y)*.02*j+.012*(1.-pow(abs(f.x-.5)*2.,2.));fr=.5;}}
else if(k<4.5){alt=fb(vO*26.)*.007;C*=.86+.24*sujo;C=mix(C,C*vec3(.72,.66,.58),smoothstep(.34,.02,vO.y+.14*(sujo-.5))*.75);fr=.82;}
else if(k<5.5){alt=vn(vec3(q.x*6.,q.y*90.,1.))*.0012;C*=.9+.16*vn(vec3(q.x*5.,q.y*60.,2.));fr=.28;}
else if(k<6.5){alt=(sin(q.x*260.)+sin(q.y*260.))*.0008;C*=.9+.14*sujo;fr=.85;}
else{vec2 b=q/vec2(.3,.3);vec2 f=fract(b);float j=smoothstep(0.,.05,f.x)*smoothstep(1.,.95,f.x)*smoothstep(0.,.05,f.y)*smoothstep(1.,.95,f.y);C*=mix(.62,.88+.2*h1(vec3(floor(b),9.)),j)*(.9+.2*vn(vO*24.));alt=j*.006+vn(vO*50.)*.002;fr=.8;}
C*=mix(.66,1.,smoothstep(-.02,.3,vO.y));diffuseColor.rgb=C;`;

/* folhas: cartões com a borda recortada, iluminados como se a copa fosse redonda */
function folhaTex(tipo) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < (tipo ? 46 : 34); i++) { const a = r() * 6.28, d = Math.sqrt(r()) * (tipo ? 42 : 44), x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, v = 150 + r() * 105 | 0; g.save(); g.translate(x, y); g.rotate(tipo ? Math.PI / 2 + (r() - .5) * 1.1 : r() * 6.28); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); if (tipo) g.ellipse(0, 0, 21, 3.4, 0, 0, 7); else { g.moveTo(-15, 0); g.quadraticCurveTo(0, -11, 15, 0); g.quadraticCurveTo(0, 11, -15, 0); } g.fill(); if (!tipo) { g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke(); } g.restore(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
/* textura de nuvem que se repete sem emenda: bolhas dentro de bolhas, como couve-flor */
const NW = 320, nuvemDados = (() => { const d = new Float32Array(NW * NW); let s = 41; const r = () => (s = s * 16807 % 2147483647) / 2147483647, oit = [[5, .5], [11, .27], [23, .15], [47, .08]];
  for (const [n, k] of oit) { const P = Array.from({ length: n * n }, () => [r(), r()]); for (let y = 0; y < NW; y++) for (let x = 0; x < NW; x++) { const u = x / NW * n, v = y / NW * n, a = u | 0, b = v | 0; let m = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = P[((b + j + n) % n) * n + (a + i + n) % n], X = a + i + q[0] - u, Y = b + j + q[1] - v, D = X * X + Y * Y; if (D < m) m = D; } d[y * NW + x] += k * Math.max(0, 1 - m * 1.15); } } return d; })();
const nuvem2 = (() => { const a = new Uint8Array(NW * NW * 4); for (let i = 0; i < NW * NW; i++) a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = a[i * 4 + 3] = nuvemDados[i] * 255; const t = new T.DataTexture(a, NW, NW); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
U.nv = { value: nuvem2 };
/* uma nuvem avulsa: silhueta em montinhos, base reta, luz em cima e sombra embaixo */
function nuvemTex(s0) { const W = 288, H = 162, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), I = g.createImageData(W, H), A = new Float32Array(W * H); let s = s0 * 7919; const r = () => (s = s * 16807 % 2147483647) / 2147483647, ox = r() * NW | 0, oy = r() * NW | 0, B = Array.from({ length: 7 }, (_, i) => { const k = (i + .5) / 7 * 2 - 1; return [W / 2 + k * W * .34, H * .7 - (1 - k * k) * H * (.1 + r() * .24), H * (.15 + (1 - k * k) * .17 + r() * .06)]; }), nz = (x, y, e) => nuvemDados[((y * e + oy | 0) % NW + NW) % NW * NW + ((x * e + ox | 0) % NW + NW) % NW];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let m = -1; for (const [a, b, R] of B) m = Math.max(m, 1 - Math.hypot(x - a, (y - b) * 1.05) / R); A[y * W + x] = m + (nz(x, y, .9) - .5) * .95 + (nz(x, y, 2.3) - .5) * .3 - Math.max(0, (y - H * .6) / (H * .3)) ** 2 * (1 + .6 * nz(x, y, 1.7)); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = A[i], q = Math.min(H - 1, Math.max(0, y - 7)) * W + Math.max(0, x - 5), al = Math.max(0, Math.min(1, (d + .02) / .3)), luz = Math.max(0, Math.min(1, .74 + (d - A[q]) * .9 - (y / H - .45) * .75)), e = al * al * (3 - 2 * al) * Math.min(1, x / 14, (W - x) / 14, y / 8); I.data[i * 4] = 158 + 97 * luz; I.data[i * 4 + 1] = 174 + 81 * luz; I.data[i * 4 + 2] = 208 + 47 * luz; I.data[i * 4 + 3] = 255 * e; } g.putImageData(I, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
function brilhoTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.18, 'rgba(255,255,255,.5)'); q.addColorStop(.5, 'rgba(255,255,255,.13)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }

export function materiais() {
  const M = {}, std = o => new T.MeshStandardMaterial({ vertexColors: true, ...o });
  const comTipo = { vcab: 'attribute float tp;varying float vTp;', vert: 'vTp=tp;', fcab: 'varying float vTp;' };
  M.corpo = monta(std({ roughness: .4 }), { ...comTipo, cor: PAREDE, rug: 'roughnessFactor=fr;', normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'parede');
  /* vidro: reflete o céu de dia; à noite acende com cortina e caixilho */
  M.luz = monta(std({ roughness: .06, metalness: .25 }), { ...comTipo, cor: `vec2 jq=abs(vON.z)>.5?vO.xy:vO.zy;float dia=.5+.5*vn(vec3(jq*5.,2.));diffuseColor.rgb*=.55+.6*dia;`, emis: `{float lz=uNoite*smoothstep(.05,.5,.35+.75*vn(vec3(floor(vO.xy*2.4),7.)));totalEmissiveRadiance+=mix(vec3(1.,.55,.16),vec3(1.,.82,.45),fract(vO.y*2.6))*lz*(1.05+.35*vn(vec3(vO.xy*14.,1.)));}` }, 'vidro');
  M.liso = monta(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .36, clearcoat: .55, clearcoatRoughness: .22 }), { cor: 'diffuseColor.rgb*=.95+.1*vn(vO*40.);', fim: 'gl_FragColor.rgb+=diffuseColor.rgb*(.17-.1*uNoite);' }, 'liso');
  const vento = f => `float vq=uT*1.5;\n#ifdef USE_INSTANCING\nvq+=instanceMatrix[3].x*1.3+instanceMatrix[3].z*2.1;\n#endif\ntransformed.x+=(sin(vq)+.5*sin(vq*2.3+position.y*3.))*${f};transformed.z+=cos(vq*.8)*${f}*.6;`;
  const folha = (tx, k) => monta(std({ map: tx, alphaTest: .42, side: T.DoubleSide, roughness: .72 }), { liso: true, vert: vento('.022*max(0.,position.y)'), cor: `diffuseColor.rgb*=.78+.4*vn(vO*5.);`, fim: `{float cont=pow(max(0.,dot(normalize(-vViewPosition),normalize(uSol))*-1.),2.);gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.,.95,.5)*(.05+.0*cont)*(1.-uNoite);}` }, k);
  M.folha = folha(folhaTex(0), 'folha'); M.agulha = folha(folhaTex(1), 'agulha');
  M.tronco = monta(std({ roughness: .9 }), { cor: 'float cs=vn(vec3(vO.x*50.,vO.y*9.,vO.z*50.));diffuseColor.rgb*=.6+.7*cs;alt=cs*.01;', normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'tronco');
  M.grama = monta(std({ side: T.DoubleSide, roughness: .62 }), { liso: true, vert: `float vq=uT*1.9;\n#ifdef USE_INSTANCING\nvq+=instanceMatrix[3].x*1.1+instanceMatrix[3].z*1.7+instanceMatrix[3].y;\n#endif\ntransformed.x+=sin(vq)*.3*position.y*position.y*4.;` }, 'grama');
  M.chao = monta(new T.MeshStandardMaterial({ roughness: .95 }), { vcab: 'attribute float mt;varying float vMt;', vert: 'vMt=mt;', fcab: 'varying float vMt;', cor: `
float n1=fb(vO*.55),n2=fb(vO*3.2+4.),n3=vn(vO*26.);vec3 G=mix(vec3(.055,.2,.03),vec3(.2,.43,.055),smoothstep(.25,.72,n1+.25*(n2-.5)));G=mix(G,vec3(.36,.46,.08),smoothstep(.56,.8,n2)*.45);G*=.66+.5*n3;
float be=smoothstep(.2,.0,abs(abs(vO.z)-.9)-.06+.16*(n2-.5));G=mix(G,mix(vec3(.3,.17,.075),vec3(.48,.32,.16),n3),be*.8);
float in_=1.-dot(normalize(vON),normalize(vec3(vO.xy,vMt>.01?0.:vO.z)));float pe=clamp(smoothstep(.1,.34,in_+.1*(n2-.5))*step(.01,vMt)+smoothstep(.42,.7,vMt+.25*(n2-.5)),0.,1.);
vec3 RO=mix(vec3(.13,.115,.13),vec3(.4,.34,.31),fb(vO*vec3(2.2,2.2,2.2)+n2*2.))*(.75+.5*n3);RO=mix(RO,vec3(.11,.2,.04),smoothstep(.55,.7,n2)*.5*(1.-smoothstep(.5,.8,vMt)));vec3 X=mix(G,RO,pe);float ne=smoothstep(.62,.72,vMt+.24*(n2-.5)-.25*in_);X=mix(X,vec3(.86,.91,1.),ne);diffuseColor.rgb=X;alt=n2*.05+n3*.014+pe*fb(vO*6.)*.12;fr=mix(.95,.55,ne);`, rug: 'roughnessFactor=fr;', normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'chao');
  M.agua = monta(new T.MeshStandardMaterial({ roughness: .05, metalness: .05 }), { vcab: 'attribute float bd;varying float vB;', vert: 'vB=bd;', fcab: 'varying float vB;', cor: `float w1=vn(vec3(vO.xz*3.4,vO.y*3.4+uT*.45)),w2=vn(vec3(vO.zx*8.,vO.y*8.-uT*.8));alt=w1*.05+w2*.016;vec3 A=mix(vec3(.01,.11,.24),vec3(.05,.5,.56),smoothstep(.25,1.,vB+.15*(w1-.5)));float esp=smoothstep(.945,.99,vB+.022*sin(uT*1.2+w1*7.)+.03*(w2-.5));A=mix(A,vec3(.9,.97,1.),esp*.85);float cau=pow(1.-abs(w1-w2),9.);A+=vec3(.1,.28,.25)*cau*smoothstep(.45,.95,vB);diffuseColor.rgb=A;`, normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'agua');
  M.areia = monta(std({ roughness: .95 }), { cor: 'float aa=vn(vO*60.);diffuseColor.rgb*=.8+.35*aa;alt=aa*.006+fb(vO*8.)*.03;', normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'areia');
  /* estrada: uv.x corre com o relógio, uv.y atravessa a pista */
  M.pista = monta(new T.MeshStandardMaterial({ roughness: .9 }), { vcab: 'attribute vec2 rv;varying vec2 vR;', vert: 'vR=rv;', fcab: 'varying vec2 vR;', cor: `
float gr=vn(vec3(vO*75.)),gg=vn(vec3(vO*160.)),mn=fb(vO*2.2);float y=vR.y;vec3 P=mix(vec3(.085,.08,.095),vec3(.15,.14,.155),mn)*(.7+.35*gr+.35*gg);P*=1.-.22*(smoothstep(.13,.0,abs(abs(y)-.3)));alt=gr*.007+gg*.004;fr=.88-.2*mn;
float gas=.55+.6*vn(vO*16.);float risca=step(abs(y),.028)*smoothstep(.02,.05,fract(vR.x*1.5))*smoothstep(.62,.58,fract(vR.x*1.5));float bor=smoothstep(.016,.008,abs(abs(y)-.5));P=mix(P,vec3(.95,.72,.28),risca*min(1.,gas));P=mix(P,vec3(.8,.78,.72),bor*.75*min(1.,gas));
if(abs(y)>.585){float u=vR.x*3.2,f=fract(u);float j=smoothstep(0.,.05,f)*smoothstep(1.,.95,f);P=mix(vec3(.42,.38,.34),vec3(.66,.61,.55),h1(vec3(floor(u),sign(y),1.)))*(.72+.5*vn(vO*30.))*mix(.5,1.,j);alt=j*.02+gr*.004;fr=.85;}diffuseColor.rgb=P;`, rug: 'roughnessFactor=fr;', normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'pista');
  M.faixa = monta(std({ roughness: .5 }), { cor: 'diffuseColor.rgb*=.72+.4*vn(vO*22.);' }, 'faixa');
  M.queda = monta(new T.MeshStandardMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, roughness: .4 }), { vcab: 'varying vec2 vQ;', vert: 'vQ=uv;', fcab: 'varying vec2 vQ;', cor: `float fq=fb(vec3(vQ.x*9.,vQ.y*3.5+uT*1.7,1.));diffuseColor=vec4(mix(vec3(.55,.8,.95),vec3(1.),smoothstep(.35,.6,fq)),smoothstep(0.,.14,vQ.x)*smoothstep(1.,.86,vQ.x)*smoothstep(0.,.35,vQ.y)*(.55+.6*fq));` }, 'queda');
  M.rocha = monta(std({ roughness: .92 }), { cor: `float rr=fb(vO*vec3(2.4,4.5,2.4)),r2=vn(vO*19.),cam=vn(vec3(vO.x*1.2,vO.y*9.+rr*2.,vO.z*1.2));diffuseColor.rgb*=.34+.62*rr+.28*r2+.24*cam;alt=rr*.1+r2*.015+cam*.05;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.05,.16,.025),vec3(.16,.34,.05),r2),smoothstep(.52,.78,vON.y+.45*(rr-.45)));`, normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'rocha');
  M.nuvens = [nuvemTex(5), nuvemTex(77), nuvemTex(301)].map(map => new T.SpriteMaterial({ map, toneMapped: false, transparent: true, depthWrite: false })); M.brilho = brilhoTex(); return M;
}
/* o que o plástico e o vidro refletem: um céu com sol, nuvens claras e o verde do chão */
export function reflexo(ren) { const c = new T.Scene(), e = new T.Mesh(new T.SphereGeometry(20, 32, 24), new T.ShaderMaterial({ uniforms: { uRu: U.ru }, side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;${RUIDO}void main(){vec3 d=normalize(p);vec3 k=mix(vec3(.62,.8,1.),vec3(.16,.4,.95),smoothstep(0.,.8,d.y));k=mix(k,vec3(1.3),smoothstep(.5,.72,fb(d*vec3(3.,6.,3.)+2.))*smoothstep(.0,.25,d.y)*.85);k=mix(k,vec3(.13,.24,.07),smoothstep(.02,-.1,d.y));float s=dot(d,normalize(vec3(-.45,.62,.64)));k+=vec3(1.,.9,.7)*(smoothstep(.95,.985,s)*16.+pow(max(s,0.),12.)*.8);gl_FragColor=vec4(k,1.);}` })); c.add(e); const pm = new T.PMREMGenerator(ren), t = pm.fromScene(c, .015).texture; pm.dispose(); return t; }
