/* Acabamentos do planeta de blocos: plástico brilhante com juntas entre as peças. Nada é baixado, tudo é calculado na placa de vídeo. */
import * as T from './tres.js?v=188b';

/* medida de um pino: a volta do planeta tem 160 pinos, um a cada 9 minutos */
export const UN = Math.PI * 2 * 7.5 / 160;
/* cor de cada placa do chão (4 x 4 pinos); o chão e os pinos leem a mesma tabela */
export const PLACAS = (() => { const d = new Uint8Array(40 * 40 * 4); let s = 19; const r = () => (s = s * 16807 % 2147483647) / 2147483647, K = [[20, 92, 16], [20, 92, 16], [38, 118, 18], [13, 72, 16], [62, 138, 20]]; for (let i = 0; i < 1600; i++) { const k = K[r() * K.length | 0]; d.set([...k, 255], i * 4); } return d; })();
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
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uRu: U.ru, uT: U.t, uNev: U.nevoa, uPl: U.pl, uNoite: U.noite, uSol: U.luzSol, uLimpo: U.limpo });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vON,vW;uniform float uT;' + vcab).replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;' + vert)
      .replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvW=(modelMatrix*w).xyz;}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vON,vW;uniform float uT,uNoite,uLimpo;uniform vec3 uNev,uSol;uniform sampler2D uPl;' + RUIDO + JUNTA + fcab)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat alt=0.,fr=0.;' + cor).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + rug)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normal).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + emis)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n' + fim + '{float nv=smoothstep(-2.6,-13.,vW.z)*.8*(1.-uLimpo);gl_FragColor.rgb=mix(gl_FragColor.rgb,uNev,nv);}');
    if (liso) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
  m.customProgramCacheKey = () => chave; return m;
}
/* linha fina entre duas peças, que não treme ao longe */
const JUNTA = `
float junta(vec2 f,vec2 tam,float larg){vec2 d=min(f,1.-f)*tam;vec2 w=max(vec2(larg),length(fwidth(vO))*.9);vec2 k=smoothstep(w,w*.25,d)*min(vec2(1.),larg*1.7/w);return max(k.x,k.y);}
`;
/* tipos de acabamento, guardados em cada vértice: 1, 2 e 4 são paredes de blocos empilhados; o resto é peça lisa */
export const TIPO = { plastico: 0, tijolo: 1, madeira: 2, telha: 3, reboco: 4, metal: 5, lona: 6, piso: 7 };
const PAREDE = `
vec3 an=abs(vON);float k=floor(vTp+.5);vec3 C=diffuseColor.rgb;fr=.27;
if((k==1.||k==2.||k==4.)&&an.y<.6){vec2 q=an.x>an.z?vO.zy:vO.xy;vec2 tb=vec2(k==2.?.4:.3,.12);vec2 b=q/tb;b.x+=.5*mod(floor(b.y),2.);vec2 c=floor(b),f=fract(b);float j=junta(f,tb,.007);C*=.93+.13*h1(vec3(c,3.+floor(an.x*2.)));C*=1.-.5*j;alt=-j*.006;}
if(k==5.)fr=.18;
C*=mix(.78,1.,smoothstep(-.02,.22,vO.y));diffuseColor.rgb=C;`;

/* textura de nuvem que se repete sem emenda: bolhas dentro de bolhas, como couve-flor */
const NW = 320, nuvemDados = (() => { const d = new Float32Array(NW * NW); let s = 41; const r = () => (s = s * 16807 % 2147483647) / 2147483647, oit = [[5, .5], [11, .27], [23, .15], [47, .08]];
  for (const [n, k] of oit) { const P = Array.from({ length: n * n }, () => [r(), r()]); for (let y = 0; y < NW; y++) for (let x = 0; x < NW; x++) { const u = x / NW * n, v = y / NW * n, a = u | 0, b = v | 0; let m = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = P[((b + j + n) % n) * n + (a + i + n) % n], X = a + i + q[0] - u, Y = b + j + q[1] - v, D = X * X + Y * Y; if (D < m) m = D; } d[y * NW + x] += k * Math.max(0, 1 - m * 1.15); } } return d; })();
const nuvem2 = (() => { const a = new Uint8Array(NW * NW * 4); for (let i = 0; i < NW * NW; i++) a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = a[i * 4 + 3] = nuvemDados[i] * 255; const t = new T.DataTexture(a, NW, NW); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
U.nv = { value: nuvem2 };
U.pl = { value: (() => { const t = new T.DataTexture(PLACAS, 40, 40); t.wrapS = T.RepeatWrapping; t.needsUpdate = true; return t; })() };
function brilhoTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.18, 'rgba(255,255,255,.5)'); q.addColorStop(.5, 'rgba(255,255,255,.13)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }

export function materiais() {
  const M = {}, std = o => new T.MeshStandardMaterial({ vertexColors: true, ...o });
  const comTipo = { vcab: 'attribute float tp;varying float vTp;', vert: 'vTp=tp;', fcab: 'varying float vTp;' };
  M.corpo = monta(std({ roughness: .4 }), { ...comTipo, cor: PAREDE, rug: 'roughnessFactor=fr;', normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'parede');
  /* vidro: reflete o céu de dia; à noite acende com cortina e caixilho */
  M.luz = monta(std({ roughness: .06, metalness: .25 }), { ...comTipo, cor: `vec2 jq=abs(vON.z)>.5?vO.xy:vO.zy;float dia=.5+.5*vn(vec3(jq*5.,2.));diffuseColor.rgb*=.55+.6*dia;`, emis: `{float lz=uNoite*smoothstep(.05,.5,.35+.75*vn(vec3(floor(vO.xy*2.4),7.)));totalEmissiveRadiance+=mix(vec3(1.,.55,.16),vec3(1.,.82,.45),fract(vO.y*2.6))*lz*(1.05+.35*vn(vec3(vO.xy*14.,1.)));}` }, 'vidro');
  M.liso = monta(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .3, clearcoat: .8, clearcoatRoughness: .09 }), { fim: 'gl_FragColor.rgb+=diffuseColor.rgb*(.15-.08*uNoite);' }, 'liso');
  M.nuvem = monta(std({ roughness: .4 }), { ...comTipo, cor: PAREDE.replace('mix(.78,1.,smoothstep(-.02,.22,vO.y))', '1.'), rug: 'roughnessFactor=fr;', fim: 'gl_FragColor.rgb+=diffuseColor.rgb*.3*(1.-uNoite*.9);' }, 'nuvem');
  M.planta = monta(std({ roughness: .32 }), { vert: `float vq=uT*1.7;\n#ifdef USE_INSTANCING\nvq+=instanceMatrix[3].x*1.1+instanceMatrix[3].z*1.7+instanceMatrix[3].y;\n#endif\ntransformed.x+=sin(vq)*.35*position.y*position.y;transformed.z+=cos(vq*.8)*.2*position.y*position.y;` }, 'planta');
  M.pino = monta(std({ roughness: .26 }), {}, 'pino');
  /* chão: placas de 4 x 4 pinos, com sombra de contato em volta de cada pino. Nos planetinhas da semana os pinos são só pintados, e maiores */
  M.chao = monta(new T.MeshStandardMaterial({ roughness: .3 }), { cor: `
vec2 g=vec2(atan(vO.x,vO.y)/6.2831853*160.,asin(clamp(vO.z/length(vO),-1.,1.))*7.5/${UN.toFixed(6)});float lp=step(.5,uLimpo);g/=1.+3.*lp;float pr=floor(g.y/4.);vec2 pg=vec2((g.x+2.*mod(pr,2.))/4.,g.y/4.);vec3 G=texture(uPl,vec2((floor(pg.x)+.5)/40.,(pr+20.5)/40.)).rgb;float j=junta(fract(pg),vec2(${(UN * 4).toFixed(5)}),.011);vec2 f=fract(g)-.5;float d=length(f);float cp=step(.86,abs(vO.z));G*=1.-.42*smoothstep(.5,.29,d)*cp*(1.-lp);G=mix(G,G*(d<.3?1.25:.72),lp*smoothstep(.42,.38,d));G*=1.-.5*j;alt=-j*.008+lp*smoothstep(.33,.26,d)*.16;diffuseColor.rgb=G;`, normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'chao');
  /* água: pecinhas redondas azuis que sobem e descem de tom em onda */
  M.agua = monta(new T.MeshStandardMaterial({ roughness: .1, metalness: .05 }), { vcab: 'attribute float bd;varying float vB;', vert: 'vB=bd;', fcab: 'varying float vB;', cor: `
vec2 g=vec2(atan(vO.x,vO.y)/6.2831853*160.,asin(clamp(vO.z/length(vO),-1.,1.))*7.5/${UN.toFixed(6)});vec2 c=floor(g),f=fract(g)-.5;float d=length(f);float o=.5+.5*sin(c.x*.9+c.y*.6+uT*1.3+3.*vn(vec3(c*.23,uT*.15)));float r=h1(vec3(c,2.));vec3 A=mix(vec3(.004,.12,.42),vec3(.03,.42,.72),clamp(vB*.75+o*.4-.1,0.,1.));A=mix(A,vec3(.45,.85,1.),smoothstep(.86,1.,o*.75+r*.35)*.75);A*=.9+.2*r;A*=mix(.5,1.,smoothstep(.5,.44,d))*(1.-.25*smoothstep(.34,.3,d)*smoothstep(.24,.3,d));diffuseColor.rgb=A;alt=smoothstep(.49,.43,d)*.03+smoothstep(.33,.27,d)*.045;`, normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'agua');
  /* estrada de placas lisas: rv.x corre com o relógio (48 por volta), rv.y atravessa a pista */
  M.pista = monta(new T.MeshStandardMaterial({ roughness: .3 }), { vcab: 'attribute vec2 rv;varying vec2 vR;', vert: 'vR=rv;', fcab: 'varying vec2 vR;', cor: `
float y=vR.y,u=vR.x/48.*160.;vec2 b=vec2(u/4.+step(0.,y)*.5,(y+.63)/.63);float r=h1(vec3(floor(b),4.));vec3 P=vec3(.052,.055,.068)*(.85+.45*r);float j=junta(fract(b),vec2(${(UN * 4).toFixed(4)},.63),.009);P*=1.-.55*j;alt=-j*.007;fr=.3;
float dz=fract(u/4.),ri=step(abs(y),.042)*step(.22,dz)*step(dz,.78);P=mix(P,vec3(.95,.56,.03),ri);if(ri>.5){alt=.01;fr=.22;}
if(abs(y)>.628){vec2 q=vec2(u/2.,.5);float jj=junta(vec2(fract(q.x),.5),vec2(${(UN * 2).toFixed(4)},1.),.009);P=vec3(.42,.44,.47)*(.9+.2*h1(vec3(floor(q.x),sign(y),1.)))*(1.-.5*jj);alt=-jj*.007;fr=.3;}diffuseColor.rgb=P;`, rug: 'roughnessFactor=fr;', normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'pista');
  M.faixa = monta(std({ roughness: .24 }), {}, 'faixa');
  /* cachoeira: barrinhas transparentes que escorrem */
  M.queda = monta(new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .12 }), { vcab: 'varying vec2 vQ;', vert: 'vQ=uv;', fcab: 'varying vec2 vQ;', cor: `float cx=vQ.x*6.,ci=floor(cx),vy=vQ.y*9.+uT*(2.6+h1(vec3(ci,1.,1.)))+h1(vec3(ci,2.,5.))*7.,r=h1(vec3(ci,floor(vy),3.));float ff=abs(fract(cx)-.5);diffuseColor.rgb=mix(vec3(.03,.36,.72),mix(vec3(.3,.72,.95),vec3(.95,1.,1.),step(.66,r)),step(.34,r))*(1.-.35*smoothstep(.38,.5,ff));alt=(.25-ff*ff)*.1;`, normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'queda');
  /* serra: colunas de blocos; loc e ln são a posição e o lado dentro de cada coluna */
  M.rocha = monta(std({ roughness: .3 }), { vcab: 'attribute vec3 loc,ln;varying float vTp;', vert: 'vTp=1.;vO=loc;vON=ln;', fcab: 'varying float vTp;', cor: PAREDE, normal: 'normal=relevo(normal,-vViewPosition,alt,1.);' }, 'rocha');
  M.brilho = brilhoTex(); return M;
}
/* o que o plástico e o vidro refletem: um céu com sol, nuvens claras e o verde do chão */
export function reflexo(ren) { const c = new T.Scene(), e = new T.Mesh(new T.SphereGeometry(20, 32, 24), new T.ShaderMaterial({ uniforms: { uRu: U.ru }, side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;${RUIDO}void main(){vec3 d=normalize(p);vec3 k=mix(vec3(.62,.8,1.),vec3(.16,.4,.95),smoothstep(0.,.8,d.y));k=mix(k,vec3(1.3),smoothstep(.5,.72,fb(d*vec3(3.,6.,3.)+2.))*smoothstep(.0,.25,d.y)*.85);k=mix(k,vec3(.13,.24,.07),smoothstep(.02,-.1,d.y));float s=dot(d,normalize(vec3(-.45,.62,.64)));k+=vec3(1.,.9,.7)*(smoothstep(.95,.985,s)*16.+pow(max(s,0.),12.)*.8);gl_FragColor=vec4(k,1.);}` })); c.add(e); const pm = new T.PMREMGenerator(ren), t = pm.fromScene(c, .015).texture; pm.dispose(); return t; }
