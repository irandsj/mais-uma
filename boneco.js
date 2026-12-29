/* O manequim: malha única, esqueleto próprio e músculos que acendem por grupo. Unidades em cm, z para cima, frente em -y, esquerda da pessoa em +x. */
(() => {
'use strict';
const D = window.BONECO, T = THREE, NB = D.ossos.length, ix = Object.fromEntries(D.ossos.map((n, i) => [n, i])), rad = Math.PI/180;
// ---------- contas de giro (matriz 3x3 em linha)
const I = () => [1,0,0, 0,1,0, 0,0,1];
const mm = (a, b) => { const r = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i*3+j] = a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]; return r; };
const mv = (a, v) => [a[0]*v[0]+a[1]*v[1]+a[2]*v[2], a[3]*v[0]+a[4]*v[1]+a[5]*v[2], a[6]*v[0]+a[7]*v[1]+a[8]*v[2]];
const so = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]], su = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], ve = (a, k) => [a[0]*k, a[1]*k, a[2]*k];
const po = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cr = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const co = a => Math.hypot(a[0], a[1], a[2]), un = a => ve(a, 1/(co(a) || 1e-9)), mx = (a, b, t) => a.map((x, i) => x+(b[i]-x)*t);
const girar = (e, g) => { e = un(e); const a = g*rad, c = Math.cos(a), s = Math.sin(a), k = 1-c, [x, y, z] = e; return [c+x*x*k, x*y*k-z*s, x*z*k+y*s, y*x*k+z*s, c+y*y*k, y*z*k-x*s, z*x*k-y*s, z*y*k+x*s, c+z*z*k]; };
const levar = (a, b) => { a = un(a); b = un(b); const e = cr(a, b), s = co(e), c = po(a, b); return s < 1e-6 ? (c > 0 ? I() : girar([1, 0, 0], 180)) : girar(e, Math.atan2(s, c)/rad); };
const tr = a => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]];
const suave = (x, a, b) => { const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };
// base de três eixos: a primeira direção é exata, a segunda é aproximada
const base = (a, b) => { a = un(a); b = un(su(b, ve(a, po(b, a)))); const c = cr(a, b); return [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]]; };
const X = g => girar([1, 0, 0], g);
// ---------- esqueleto
class Pose {
  constructor() { this.G = {}; this.raiz = [0, 0, 0]; for (const k of ['quadril', 'coluna', 'peito', 'pescoco', 'cabeca']) this.G[k] = I(); }
  p(k, l) { const e = l === 'E' ? 1 : -1, q = D.pts[k]; return [q[0]*e, q[1], q[2]]; }
  // tronco em qualquer posição. ang: 0 em pé, 90 de barriga para baixo, -90 de costas. curva: + arredonda, - arqueia. pesc e cab somam ao pescoço e à cabeça. em: onde fica o quadril
  corpo(ang = 0, { curva = 0, pesc = 0, cab = 0, em, giro = 0 } = {}) {
    const f = g => mm(girar([0, 0, 1], giro), X(g)); Object.assign(this.G, { quadril: f(ang), coluna: f(ang+curva*.4), peito: f(ang+curva), pescoco: f(ang+curva+pesc), cabeca: f(ang+curva+pesc+cab) }); if (em) this.raiz = su(em, D.junta[ix.quadril]); return this; }
  // move o corpo todo até a junta n ficar em 'alvo' (null = não mexe naquele eixo)
  por(n, alvo) { const j = this.junta(n); this.raiz = this.raiz.map((v, i) => alvo[i] == null ? v : v+alvo[i]-j[i]); return this; }
  noPeito(v) { return mv(this.G.peito, v); }
  ponto(osso, v) { this.posar(); const i = ix[osso]; return so(mv(this.R[i], v), this.t[i]); }     // ponto do corpo em repouso -> lugar dele agora
  ombro(l, clav = 0, frente = 0) { const s = l === 'E' ? 1 : -1; this.G['clav'+l] = mm(this.G.peito, mm(girar([0, 1, 0], -clav*s), girar([0, 0, 1], -frente*s))); return this.junta('braco'+l); }
  mao0(l) { const s = l === 'E' ? 1 : -1, m = v => [v[0]*s, v[1], v[2]], a = m(D.dedos.in[0]), b = m(D.dedos.mi[0]), w = m(D.pts.punho), e = un(su(a, b)); let n = un(cr(e, su(so(ve(a, .5), ve(b, .5)), w))); if (n[0]*s > 0) n = ve(n, -1);
    const d = un(m(su(D.dedos.me[1], D.dedos.me[0]))); return { e, n, w, c: so(so(ve(so(a, b), .5), ve(d, .9)), [-2.7*s, 0, 0]) }; }
  giroMao(l, palma, polegar) { const s = l === 'E' ? 1 : -1, e = v => [v[0]*s, v[1], v[2]], r = this.mao0(l); return mm(base(e(polegar), e(palma)), tr(base(r.e, r.n))); }
  // liga ombro S, cotovelo J e punho W; M é o giro da mão (sem ele, a mão segue o antebraço)
  liga(l, S, J, W, M) {
    const G = this.G, om = this.p('ombro', l), ct = this.p('cotovelo', l), pu = this.p('punho', l), r1 = su(ct, om), r2 = su(pu, ct), n0 = un(cr(r1, r2)), u1 = un(su(J, S)), u2 = un(su(W, J)); let n = cr(u1, u2); n = co(n) > .02 ? un(n) : un(cr(this.noPeito([0, 1, 0]), u1));
    const A = mm(levar(mv(G.peito, r1), u1), G.peito), no = v => un(su(v, ve(u1, po(v, u1)))), a = no(mv(A, n0)), t = Math.atan2(po(cr(a, n), u1), po(a, n))/rad; G['braco'+l] = mm(girar(u1, t*.62), A);
    const F = mm(base(u2, n), tr(base(r2, n0))); if (!M) { G['ante'+l] = G['giro'+l] = G['mao'+l] = F; return this; }
    const k = this.mao0(l), n2 = v => un(su(v, ve(u2, po(v, u2)))), b = n2(mv(F, k.n)), c = n2(mv(M, k.n)), g = Math.atan2(po(cr(b, c), u2), po(b, c))/rad; G['ante'+l] = mm(girar(u2, g*.2), F); G['giro'+l] = mm(girar(u2, g*.7), F); G['mao'+l] = M; return this; }
  // braço pelas direções (x para fora): braço, antebraço, para onde olha a palma e para onde aponta o polegar
  braco(l, up, an, palma, polegar, clav = 0, frente = 0) { const s = l === 'E' ? 1 : -1, e = v => un([v[0]*s, v[1], v[2]]), S = this.ombro(l, clav, frente), L1 = co(su(D.pts.cotovelo, D.pts.ombro)), L2 = co(su(D.pts.punho, D.pts.cotovelo)), J = so(S, ve(e(up), L1)); return this.liga(l, S, J, so(J, ve(e(an), L2)), this.giroMao(l, palma, polegar)); }
  // braço pelo lugar da mão: 'alvo' é o centro da pegada (ou o punho, com punho: true) e o cotovelo aponta para 'polo'
  mao(l, alvo, polo, palma, polegar, { clav = 0, frente = 0, punho = false } = {}) {
    const s = l === 'E' ? 1 : -1, e = v => [v[0]*s, v[1], v[2]], M = this.giroMao(l, palma, polegar), k = this.mao0(l), S = this.ombro(l, clav, frente), W = punho ? e(alvo) : su(e(alvo), mv(M, su(k.c, k.w))), l1 = co(su(D.pts.cotovelo, D.pts.ombro)), l2 = co(su(D.pts.punho, D.pts.cotovelo));
    let d = su(W, S); const L = Math.max(l1-l2+3, Math.min(co(d), l1+l2-.15)); this.falta = Math.max(this.falta || 0, co(d)-L); d = un(d); const x = (l1*l1-l2*l2+L*L)/(2*L), h = Math.sqrt(Math.max(l1*l1-x*x, 0)); let w = e(polo); w = un(su(w, ve(d, po(w, d))));
    return this.liga(l, S, so(S, so(ve(d, x), ve(w, h))), so(S, ve(d, L)), M); }
  dedos(l, q = 1, pol = 1) {
    const s = l === 'E' ? 1 : -1, M = this.G['mao'+l] || I();
    for (const k in D.dedos) { const Q = D.dedos[k].map(v => [v[0]*s, v[1], v[2]]); let R = I();
      for (let i = 0; i < 3; i++) { const d = un(su(Q[i+1], Q[i])); let ex, g; if (k === 'po') { const w = [[14.2, 21.9, -21.2], [41.1, 4.4, -2.6], [35.5, -11.1, 10.5]][i], m = [w[0], w[1]*s, w[2]*s]; g = co(m)*pol; ex = un(m); } else { ex = un(cr(d, [s, 0, 0])); g = -[66, 88, 52][i]*q; } R = mm(R, girar(ex, g)); this.G[k+i+l] = mm(M, R); } } return this; }
  perna(l, alvo, polo) {                      // leva o tornozelo a 'alvo' com o joelho apontando para 'polo'
    const s = l === 'E' ? 1 : -1, a = this.junta('coxa'+l), jo = this.p('joelho', l), q = this.p('coxa', l), t = this.p('pe', l), l1 = co(su(jo, q)), l2 = co(su(t, jo)); let d = su(alvo, a); const L = Math.min(co(d), l1+l2-.05); d = un(d);
    const x = (l1*l1-l2*l2+L*L)/(2*L), h = Math.sqrt(Math.max(l1*l1-x*x, 0)); let w = [polo[0]*s, polo[1], polo[2]]; w = un(su(w, ve(d, po(w, d)))); const J = so(a, so(ve(d, x), ve(w, h))), F = so(a, ve(d, L));
    // cada osso: direção + lado do joelho, para o joelho não torcer
    const fr = [.26*s, -1, 0];
    this.G['coxa'+l] = mm(base(su(J, a), w), tr(base(su(jo, q), fr))); this.G['perna'+l] = mm(base(su(F, J), w), tr(base(su(t, jo), fr))); this.G['pe'+l] = this.G['pe'+l] || I(); return this; }
  junta(n) { this.posar(); const i = ix[n], p = D.pai[i]; return p < 0 ? so(D.junta[i], this.raiz) : so(mv(this.R[p], D.junta[i]), this.t[p]); }
  posar() { const R = this.R = [], t = this.t = []; for (let i = 0; i < NB; i++) { const p = D.pai[i], j = D.junta[i], n = D.ossos[i]; if (p < 0) { R[i] = this.G[n] || I(); t[i] = su(so(j, this.raiz), mv(R[i], j)); } else { R[i] = this.G[n] || R[p]; t[i] = su(so(mv(R[p], j), t[p]), mv(R[i], j)); } } return this; }
  pega(l) {                                   // centro e eixo da barra dentro da mão
    const s = l === 'E' ? 1 : -1, m = v => [v[0]*s, v[1], v[2]], a = m(D.dedos.in[0]), b = m(D.dedos.mi[0]), i = ix['mao'+l], d = un(m(su(D.dedos.me[1], D.dedos.me[0]))), c = so(so(ve(so(a, b), .5), ve(d, .9)), [-2.7*s, 0, 0]); return { c: so(mv(this.R[i], c), this.t[i]), e: un(mv(this.R[i], un(su(a, b)))) }; }
  saida(B) { this.posar(); for (let i = 0; i < NB; i++) { const R = this.R[i], t = this.t[i]; for (let r = 0; r < 3; r++) { const o = (i*3+r)*4; B[o] = R[r*3]; B[o+1] = R[r*3+1]; B[o+2] = R[r*3+2]; B[o+3] = t[r]; } } }
}
// ---------- malha
function malha() {
  const bin = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, b = bin(D.v), n = D.n, S = D.passo, i2 = new Int16Array(b), i1 = new Int8Array(b), u1 = new Uint8Array(b), g = new T.BufferGeometry();
  const pos = new Float32Array(n*3), nor = new Float32Array(n*3), oss = new Float32Array(n*4), pes = new Float32Array(n*4), mus = new Float32Array(n*4), ext = new Float32Array(n*4), fib = new Float32Array(n*2);
  for (let i = 0; i < n; i++) { const o = i*S, h = o/2; for (let k = 0; k < 3; k++) { pos[i*3+k] = i2[h+k]/150; nor[i*3+k] = i1[o+8+k]/127; } fib[i*2] = i2[h+3]/800; fib[i*2+1] = i1[o+11]/127; for (let k = 0; k < 4; k++) { oss[i*4+k] = u1[o+12+k]; pes[i*4+k] = u1[o+16+k]/255; }
    mus[i*4] = i1[o+20]; mus[i*4+1] = i1[o+21]; mus[i*4+2] = i1[o+22]/25; mus[i*4+3] = i1[o+23]/25; ext[i*4] = i1[o+24]/50; ext[i*4+1] = i1[o+25]/30; ext[i*4+2] = i1[o+26]/127; ext[i*4+3] = i1[o+27]/40; }
  // A parte de dentro da coxa não veio marcada do Blender: é a faixa entre a frente e a parte de trás, da virilha até perto do joelho.
  let AD = D.grupos.indexOf('adutores'); if (AD < 0) AD = D.grupos.push('adutores')-1;
  for (let i = 0; i < n; i++) { const x = pos[i*3], y = pos[i*3+1], z = pos[i*3+2]; if (z < 48 || z > 90 || Math.abs(x) > 14) continue;
    const k = i*4, s1 = mus[k+2], s2 = mus[k+3], d = Math.max(Math.abs(y)-(2.2+(z-52)*.22), (z-77)*.7, (52-z)*.7, (nor[i*3]*Math.sign(x)+.2)*5, -s1, -s2); if (d >= s2 && d >= s1 || d > 4) continue;
    if (s1 <= s2) { mus[k+1] = AD; mus[k+3] = d; } else { mus[k] = AD; mus[k+2] = d; } }
  const A = (k, a, t) => g.setAttribute(k, new T.BufferAttribute(a, t)); A('position', pos, 3); A('normal', nor, 3); A('oss', oss, 4); A('pes', pes, 4); A('mus', mus, 4); A('ext', ext, 4); A('fib', fib, 2);
  const q = new Uint16Array(bin(D.f)), m = q.length/4, t = new Uint16Array(m*6); for (let i = 0; i < m; i++) { const a = q[i*4], b_ = q[i*4+1], c = q[i*4+2], d = q[i*4+3]; t.set([a, b_, c, a, c, d], i*6); } g.setIndex(new T.BufferAttribute(t, 1)); return g;
}
const VERT = `
attribute vec4 oss, pes, mus, ext; attribute vec2 fib; uniform vec4 B[${NB*3}]; uniform float L[16]; uniform float casca, flexa;
varying vec3 vN, vP, vR, vO; varying vec4 vE; varying float vF, vD, vK, vC;
void main(){
  vO = position; vC = fib.y;
  vec3 p = position; float d, k; int a = int(mus.x+.5), b = int(mus.y+.5); float la = L[a], lb = L[b], s1 = mus.z, s2 = mus.w;
  if (la > 0.) { d = lb > 0. ? s1 : max(s1, (s1-s2)*.5); k = la; } else if (lb > 0.) { d = max(s2, (s2-s1)*.5); k = lb; } else { d = 5.; k = 0.; }
  float dentro = 1.-smoothstep(-1.6, .3, d); p += normal*(casca+flexa*dentro*step(.75, k));
  vec4 r0 = vec4(0.), r1 = vec4(0.), r2 = vec4(0.); for (int i = 0; i < 4; i++) { int j = int(oss[i]+.5)*3; float w = pes[i]; r0 += B[j]*w; r1 += B[j+1]*w; r2 += B[j+2]*w; }
  vec4 q = vec4(p, 1.); vec3 m = vec3(dot(r0, q), dot(r1, q), dot(r2, q)), n = vec3(dot(r0.xyz, normal), dot(r1.xyz, normal), dot(r2.xyz, normal));
  vec4 e = modelViewMatrix*vec4(m, 1.); vP = e.xyz; vN = normalMatrix*n; vR = m; vE = ext; vF = fib.x; vD = d; vK = k; gl_Position = projectionMatrix*e;
}`;
const COMUM = `
varying vec3 vN, vP, vR, vO; varying vec4 vE; varying float vF, vD, vK, vC; uniform float tempo, estilo, fibra, divisa, volume; uniform vec2 pulso; uniform vec3 quente, quente2;
float hs(float n){ return fract(sin(n*127.1)*43758.5453); }
float ru(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(hs(i), hs(i+1.), f); }
float r3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); float n = dot(i, vec3(1., 57., 113.)); return mix(mix(mix(hs(n), hs(n+1.), f.x), mix(hs(n+57.), hs(n+58.), f.x), f.y), mix(mix(hs(n+113.), hs(n+114.), f.x), mix(hs(n+170.), hs(n+171.), f.x), f.y), f.z); }
// feixes de fibras: cordões de larguras diferentes, que somem e voltam ao longo do músculo, com fios finos por dentro
vec3 feixe(float u, float w){ float o = r3(vO*.16); u += (o-.5)*.9+(r3(vO*.55)-.5)*.22; float a = u*.95+ru(u*.8)*1.5, c = abs(fract(a)-.5)*2., g = u*4.6+ru(u*2.7)*1.6, e = abs(fract(g)-.5)*2.; float fa = 1.-smoothstep(.22, .7, w*1.6), ff = 1.-smoothstep(.20, .62, w*5.8);
  float ia = floor(a+.5), ig = floor(g+.5), k = mix(.30, 1., hs(ia+3.))*mix(.5, 1., r3(vO*.33+ia*7.)), gr = 1.-c*c*c*k, fi = 1.-e*e*mix(.35, 1., r3(vO*.7+ig*3.)); return vec3(mix(.78, gr, fa), mix(.68, fi, ff), ff); }
struct Pt { vec3 n, v; float olho, fr, lit, k, fio, sulco, linha, sh, cab, rel, vol; };
Pt ponto(){
  Pt q; q.olho = step(vE.w, -3.1)*step(.95, vC); vec3 n = normalize(vN), v = normalize(-vP); n -= 2.*min(dot(n, v), 0.)*v; q.v = v; float w = fwidth(vF); q.sh = smoothstep(-.02, .02, vE.y); q.cab = vE.z; q.lit = 1.-smoothstep(-.10, .10+fwidth(vD), vD); q.k = vK;
  float miolo = smoothstep(.02, .30, vE.x)*(1.-smoothstep(.1, .8, vC))*(1.-smoothstep(.9, 2.2, w))*mix(1., .0, smoothstep(-.15, .75, vE.w)); q.rel = (1.-q.olho)*miolo*mix(1., .15, q.sh*(1.-q.lit));
  vec3 f = feixe(vF, w); q.fio = f.x*.55+f.y*.45; float h = (f.x*.11+f.y*.026)*q.rel*fibra;
  vec3 sx = dFdx(vP), sy = dFdy(vP), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); vec3 g = sign(det)*(dFdx(h)*r1+dFdy(h)*r2); q.n = normalize(abs(det)*n-g*1.0); if (dot(q.n, v) < 0.) q.n = n;
  q.fr = 1.-clamp(dot(n, v), 0., 1.); float lb = max(.085, fwidth(vE.x)*.9); q.sulco = mix(.55*exp(-pow(vE.x/.42, 2.)), exp(-pow(vE.x/lb, 2.))+.45*exp(-pow(vE.x/.30, 2.)), divisa)*(1.-smoothstep(.1, .8, vC))*(1.-smoothstep(.35, 1.1, vE.w)); q.linha = q.sulco*(1.-q.sh*(1.-q.lit));
  // volume: cada músculo clareia no meio e escurece macio até a divisa, sem traço
  q.vol = 1.+volume*(1.-q.olho)*(1.-smoothstep(.1, .8, vC))*(1.-smoothstep(.35, 1.1, vE.w))*(1.-q.sh*(1.-q.lit))*(.20*smoothstep(.5, 1.9, vE.x)-.42*exp(-pow(vE.x/.75, 2.))); return q; }
// o músculo do exercício fica sempre marcado num laranja apagado; gana (0 a 1) é a contração: aviva a cor e acende. pulso: lado esquerdo e lado direito do corpo
float gana(float k){ return mix(pulso.y, pulso.x, smoothstep(-.8, .8, vO.x))*(.24+.76*k); }
float luzK(Pt q){ return q.lit*smoothstep(0., .3, q.k)*mix(.52+.32*q.k, 1., gana(q.k)); }
vec3 iris(Pt q, vec3 br, vec3 ir, vec3 pu){ float g = vF*3.2, w = fwidth(g)+.6; vec3 c = mix(ir, br, smoothstep(31.-w, 31.+w, g)); c *= 1.-.45*exp(-pow((g-31.)/2.8, 2.)); c = mix(pu, c, smoothstep(13.-w, 13.+w, g)); vec3 h = normalize(q.v+normalize(vec3(-.5, .8, .6))); return c*(.45+.6*clamp(dot(q.n, normalize(vec3(-.2, .5, .8))), 0., 1.))+vec3(.9)*pow(max(dot(q.n, h), 0.), 160.); }
vec3 fogo(Pt q){ float x = clamp(.30+.75*pow(max(dot(q.n, q.v), 0.), 1.4), 0., 1.2); float g = gana(q.k); vec3 c = mix(vec3(.86, .34, .17)*mix(.34, 1., x), mix(quente2, mix(quente, vec3(1., .45, .10), .5*g*g), x)*(1.+.12*g*g), g); c = mix(c, vec3(1., .84, .58), pow(q.fio, 4.)*mix(.14, .42, g)*q.rel*x); return c*(1.-.55*(1.-q.fio)*q.rel)*(1.-.45*q.linha); }
`;
const CORPO = `void main(){ Pt q = ponto(); float wr = dot(q.n, normalize(vec3(-.5, .72, .62)))*.5+.5; float luz = wr*wr, contra = pow(q.fr, 3.)*clamp(dot(q.n, vec3(.85, .25, -.2))*.7+.45, 0., 1.);
  vec3 b = vec3(.80, .83, .88); vec3 c = b*mix(vec3(.12, .12, .12), vec3(1.02, 1., .98), luz); vec3 hf = normalize(q.v+normalize(vec3(-.5, .72, .62))); c += vec3(.16)*pow(max(dot(q.n, hf), 0.), 26.); c *= 1.-.75*(1.-q.fio)*q.rel; c *= (1.-.55*q.linha)*q.vol; c += vec3(.62, .62, .62)*contra*.55;
  vec3 pano = vec3(.06, .06, .06)*(.5+1.5*luz)+vec3(.5, .5, .5)*contra*.35+vec3(.05)*pow(max(dot(q.n, hf), 0.), 14.); c = mix(c, pano, q.sh);
  c = mix(c, iris(q, vec3(.78, .80, .84), vec3(.30, .30, .30), vec3(.03)), q.olho); float l = luzK(q); vec3 h = fogo(q)*q.vol*(.45+.75*luz)+(vec3(1., .5, .2)*pow(max(dot(q.n, hf), 0.), 22.)*.35+vec3(1., .4, .15)*contra*.5)*mix(.35, 1., gana(q.k)); c = mix(c, h, l); gl_FragColor = vec4(c, 1.); }`;
const HALO = `void main(){ float n = clamp(dot(normalize(vN), normalize(-vP)), 0., 1.); float l = (1.-smoothstep(-.9, .5, vD))*vK*pow(gana(vK), 1.6); gl_FragColor = vec4(quente, clamp(l*pow(n, 1.6)*forca, 0., 1.)); }`;
function material(U, frag, op, extra = '') {
  const m = new T.MeshBasicMaterial(op); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = VERT; s.fragmentShader = extra+COMUM+frag; }; m.customProgramCacheKey = () => frag.length+':'+frag.slice(0, 90)+extra; m.toneMapped = false; return m; }
// ---------- peças dos aparelhos
const V3 = a => new T.Vector3(a[0], a[1], a[2]), CIMA = new T.Vector3(0, 1, 0);
function pecas() {
  const st = (c, r, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), M = { espuma: st(0x2b2b2a, .62), quadro: st(0x83827e, .42, .25), aco: st(0xe0dfdb, .3, .35), preto: st(0x1d1d1c, .5), borda: st(0xb7b6b2, .4, .3), cabo: st(0x161615, .5) };
  const K = { M, grupo: new T.Group(), sombras: [], cabe: [] }, por = (g, m) => { const o = new T.Mesh(g, M[m] || m); K.grupo.add(o); return o; };
  // bloco de cantos redondos: largura (x), fundo (y), altura (z)
  K.bloco = (w, d, h, em, m = 'espuma', { r = 2.2, giro = 0 } = {}) => { const n = 7, g = new T.BoxGeometry(1, 1, 1, n, n, n), P = g.attributes.position, N = g.attributes.normal, q = [w/2-r, d/2-r, h/2-r], f = .5/n;
    for (let i = 0; i < P.count; i++) { const v = [P.getX(i), P.getY(i), P.getZ(i)], k = un(v.map(x => x-Math.sign(x)*f)); P.setXYZ(i, ...v.map((x, j) => Math.sign(x)*q[j]+k[j]*r)); N.setXYZ(i, ...k); }
    const o = por(g, m); o.position.set(...em); o.rotation.x = giro*rad; return o; };
  // tubo entre dois pontos, que pode mudar de lugar a cada quadro
  K.tubo = (r, a, b, m = 'quadro', n = 18) => { const o = por(new T.CylinderGeometry(r, r, 1, n), m); o.userData.r = r; if (a) K.liga(o, a, b); return o; };
  K.liga = (o, a, b) => { const d = su(b, a); o.position.set(...ve(so(a, b), .5)); o.scale.set(1, co(d) || .01, 1); o.quaternion.setFromUnitVectors(CIMA, V3(un(d))); };
  // rolo de espuma deitado no eixo x
  K.rolo = (r, larg, em) => { const o = por(new T.CapsuleGeometry(r, Math.max(.1, larg-r), 6, 22), 'espuma'); o.rotation.z = Math.PI/2; if (em) o.position.set(...em); return o; };
  K.disco = (r, e, em, m = 'quadro') => { const o = por(new T.CylinderGeometry(r, r, e, 36), m); o.rotation.z = Math.PI/2; o.position.set(...em); return o; };
  K.sombra = (a, b, r) => K.sombras.push([a, b, r]);
  // banco reto. y0 a y1 no comprimento, z = altura do assento
  K.banco = (y0, y1, z) => { K.bloco(29, y1-y0, 7, [0, (y0+y1)/2, z-3.5]); for (const y of [y0+14, y1-16]) { K.tubo(2.2, [0, y, 1.8], [0, y, z-6]); K.tubo(2.2, [-20, y, 2.2], [20, y, 2.2]); } K.tubo(2.2, [0, y0+14, z-9], [0, y1-16, z-9]); K.sombra([0, y0, z], [0, y1, z], 15); };
  // encosto: encosta em 'em' (centro da frente da almofada), inclinado como o tronco
  K.encosto = (larg, comp, em, ang) => { const n = mv(X(ang), [0, 1, 0]); return K.bloco(larg, 6.5, comp, so(em, ve(n, 3.25)), 'espuma', { giro: ang }); };
  // torre de pesos: duas colunas, pilha de placas e travessa
  K.torre = (y, alt, { larg = 44, pilha = true } = {}) => { for (const s of [1, -1]) { K.bloco(5, 7, alt, [s*larg/2, y, alt/2], 'quadro', { r: 1.4 }); K.bloco(7, 44, 5, [s*larg/2, y+4, 2.5], 'quadro', { r: 1.4 }); } K.bloco(larg+5, 7, 6, [0, y, alt-3], 'quadro', { r: 1.4 }); K.bloco(larg, 6, 4, [0, y, 5], 'quadro', { r: 1.4 });
    if (pilha) { for (let i = 0; i < 9; i++) K.bloco(larg-14, 11, 5, [0, y, 11+i*5.6], 'preto', { r: .9 }); for (const s of [1, -1]) K.tubo(.9, [s*8, y, 7], [s*8, y, alt-6], 'aco', 10); } K.sombra([-larg/2, y, 20], [larg/2, y, 20], 9); };
  // barra comprida com anilhas; fica no eixo x
  K.barra = (meia = 84) => { const g = new T.Group(), c = (r, a, b, m, n = 24) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, b-a, n), M[m]); o.rotation.z = Math.PI/2; o.position.x = (a+b)/2; g.add(o); return o; }; c(1.4, -meia, meia, 'aco'); for (const s of [1, -1]) { c(2.4, Math.min(s*64, s*meia), Math.max(s*64, s*meia), 'aco'); c(3.6, s > 0 ? 62 : -64, s > 0 ? 64 : -62, 'aco'); } K.grupo.add(g); K.disc = new T.Group(); g.add(K.disc); return K.b = g; };
  K.barrinha = (meia, r = 1.4) => { const g = new T.Group(), o = new T.Mesh(new T.CapsuleGeometry(r, meia*2, 6, 18), M.aco); o.rotation.z = Math.PI/2; g.add(o); K.grupo.add(g); return g; };
  K.halteres = () => { const um = () => { const g = new T.Group(), c = (r1, r2, h, y, m, n = 6) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), M[m]); o.position.y = y; g.add(o); return o; }; c(1.45, 1.45, 14, 0, 'aco', 20); g.cab = [1, -1].map(s => { const k = new T.Group(); for (const [a, b, h, y] of [[1, 1, .72, 0], [s > 0 ? 1 : .82, s > 0 ? .82 : 1, .14, -s*.43], [s > 0 ? .82 : 1, s > 0 ? 1 : .82, .14, s*.43]]) { const o = new T.Mesh(new T.CylinderGeometry(a, b, h, 6), M.preto); o.position.y = y; k.add(o); } k.position.y = s*10; g.add(k); return k; }); K.grupo.add(g); return g; }; K.h = [um(), um()]; };
  K.carga = kg => {
    if (K.h) { const r = Math.min(8, 4.1+kg*.11), l = Math.min(11, 5+kg*.13); for (const h of K.h) h.cab.forEach((c, i) => { c.scale.set(r, l, r); c.position.y = (i ? -1 : 1)*(6.4+l/2); }); }
    if (K.disc) { while (K.disc.children.length) { const c = K.disc.children[0]; K.disc.remove(c); c.geometry.dispose(); } let x = 64.4; for (const p of anilhas(kg)) { const [, R, e, cor] = PLACA.find(q => q[0] === p); for (const s of [1, -1]) { const c = (r, h, d, m) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 48), m); o.rotation.z = Math.PI/2; o.position.x = s*(x+e/2+d); K.disc.add(o); }; c(R, e, 0, M.preto); c(R*.93, .3, e/2, COR[cor] ||= st(cor, .55)); c(R*.84, .3, e/2+.12, M.preto); c(4.2, .3, e/2+.24, M.aco); } x += e+.5; } } };
  const COR = {}; return K;
}
// anilhas de cada lado da barra de 20 kg: [kg, raio, espessura, cor do anel]
const PLACA = [[25, 22.5, 4.2, 0xe25a4d], [20, 22.5, 3.6, 0x5b8cff], [15, 20, 3.2, 0xffd24a], [10, 16.5, 3, 0x4fc98a], [5, 11.5, 2.6, 0xf1f4fa], [2.5, 9.5, 2, 0xe25a4d], [1.25, 7.8, 1.6, 0xc6c5c1]];
const anilhas = kg => { let r = (kg-20)/2; const l = []; for (const [p] of PLACA) while (r >= p-.001 && l.length < 5) { l.push(p); r -= p; } return l; };
// ---------- cena
const CORPO_SOMBRA = [['coxaE', 'pernaE', 7], ['pernaE', 'peE', 5], ['peE', 'pontaE', 5.5], ['quadril', 'peito', 14], ['peito', 'pescoco', 15], ['cabeca', 'cabeca', 9], ['bracoE', 'anteE', 5], ['anteE', 'maoE', 4], ['maoE', 'maoE', 5]].flatMap(([a, b, r]) => /E$/.test(a) ? [[a, b, r], [a.replace(/E$/, 'D'), b.replace(/E$/, 'D'), r]] : [[a, b, r]]), NS = 24;
const CABE = [['cabeca', [0, -5, 170], 3], ['peE', [17, 10, 0], 3], ['peD', [-17, 10, 0], 3], ['pontaE', [24, -13, 0], 3], ['pontaD', [-24, -13, 0], 3], ['pernaE', [13, 0, 47], 9], ['pernaD', [-13, 0, 47], 9], ['anteE', [29, 0, 109], 6], ['anteD', [-29, 0, 109], 6], ['maoE', [42, -12, 78], 7], ['maoD', [-42, -12, 78], 7], ['bracoE', [20, 0, 138], 7], ['bracoD', [-20, 0, 138], 7], ['quadril', [0, 10, 86], 5]];
window.Boneco = { MOV: {}, Pose, anilhas, D, conta: { I, mm, mv, so, su, ve, po, cr, co, un, mx, girar, X, tr, suave }, criar(tela, op = {}) {
  const R = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, preserveDrawingBuffer: !!op.guardar }); R.setClearColor(0, 0);
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 20, 4000), mundo = new T.Group(), vira = new T.Group(); mundo.rotation.x = -Math.PI/2; vira.add(mundo); cena.add(vira);
  cena.add(new T.HemisphereLight(0xffffff, 0x55534f, 1.5)); const sol = new T.DirectionalLight(0xffffff, 2.7); sol.position.set(-140, 220, 230); cena.add(sol); const con = new T.DirectionalLight(0xffffff, 1.6); con.position.set(200, 90, -160); cena.add(con);
  const B = new Float32Array(NB*12), L = new Float32Array(16), U = { B: { value: B }, L: { value: L }, casca: { value: 0 }, flexa: { value: 0 }, tempo: { value: 0 }, pulso: { value: [1, 1] }, estilo: { value: 0 }, fibra: { value: 1 }, divisa: { value: .15 }, volume: { value: .4 }, quente: { value: new T.Color() }, quente2: { value: new T.Color() }, forca: { value: 1 } };
  U.quente.value.setRGB(1, .36, .07); U.quente2.value.setRGB(.46, .035, .02); const g = malha(), faz = (m, o) => { const x = new T.Mesh(g, m); x.frustumCulled = false; x.renderOrder = o; mundo.add(x); return x; };
  faz(material(U, CORPO, {}), 2); const U2 = { ...U, casca: { value: 2.0 }, forca: { value: .38 } }, hm = material(U2, HALO, { transparent: true, depthWrite: false, blending: 2 }, 'uniform float forca;\n'); hm.customProgramCacheKey = () => 'halo'; faz(hm, 4);
  // sombra macia no chão: cada parte do corpo escurece o chão, mais forte quanto mais perto dele
  const SA = Array.from({ length: NS }, () => new Float32Array(4)), SB = Array.from({ length: NS }, () => new Float32Array(2)), fa = new Float32Array(NS*4), fb = new Float32Array(NS*2), UC = { A: { value: fa }, H: { value: fb } }, cm = new T.MeshBasicMaterial({ transparent: true, depthWrite: false });
  cm.onBeforeCompile = s => { Object.assign(s.uniforms, UC); s.vertexShader = 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }'; s.fragmentShader = `varying vec2 q; uniform vec4 A[${NS}]; uniform vec2 H[${NS}];
    void main(){ float luz = 1.; for (int i = 0; i < ${NS}; i++) { float r = H[i].x; if (r <= 0.) continue; vec2 a = A[i].xy, d = A[i].zw-a, p = q-a; float t = clamp(dot(p, d)/max(dot(d, d), .01), 0., 1.), h = H[i].y, w = r+h*.42, k = length(p-d*t)/w; luz *= 1.-.62*exp(-k*k*1.4)*r/(r+h*.55); } float a = (1.-luz)*(1.-smoothstep(150., 210., length(q)))*.85; gl_FragColor = vec4(.03, .03, .03, a); }`; };
  const chao = new T.Mesh(new T.CircleGeometry(210, 48), cm); chao.renderOrder = 1; mundo.add(chao);
  let mov, K, P, kgA = 0, cabe = [], corpo = [], centro = [0, 0], larg = 1;
  const pega = () => ({ E: P.pega('E'), D: P.pega('D') });
  function arruma(t, e) { P = mov.pose(t, e); P.saida(B); const p = pega(); if (K.h) K.h.forEach((h, i) => { const { c, e: ex } = p[i ? 'D' : 'E']; h.position.set(...c); h.quaternion.setFromUnitVectors(CIMA, V3(ex)); }); mov.move?.(K, P, p, t, e); return p; }
  function sombra() { let n = 0; chao.position.z = K.piso || 0; const poe = (a, b, r) => { if (n >= NS) return; fa.set([a[0], a[1], b[0], b[1]], n*4); fb.set([r, Math.max(0, (a[2]+b[2])/2-r-(K.piso || 0))], n*2); n++; }; const j = o => { const i = ix[o]; return so(mv(P.R[i], D.junta[i]), P.t[i]); }; for (const [a, b, r] of CORPO_SOMBRA) poe(j(a), j(b), r); for (const [a, b, r] of K.sombras) poe(a, b, r); for (; n < NS; n++) fb[n*2] = 0; }
  const pontosDe = () => { const l = CABE.map(([o, v, r]) => { const i = ix[o]; return [...so(mv(P.R[i], v), P.t[i]), r]; }); if (K.b) for (const s of [1, -1]) l.push([K.b.position.x+s*70, K.b.position.y, K.b.position.z, 12]); if (K.b2) for (const s of [1, -1]) l.push([s*36, K.b2.position.y, K.b2.position.z, 11]); return l; };
  const MEIA = Math.tan(cam.fov/2*rad);
  const api = { R, cena, cam, U, MEIA, E: { giro: 0, cima: 10 }, get pose() { return P; }, get mov() { return mov; }, get K() { return K; },
    usar(m, chao = m.perto) { mov = m; if (K) { mundo.remove(K.grupo); K.grupo.traverse(o => o.geometry?.dispose()); for (const k in K.M) K.M[k].dispose(); } K = pecas(); mov.monta?.(K); mundo.add(K.grupo); K.carga(kgA); cabe = []; corpo = []; for (const e of [0, 1]) for (const t of [0, .5, 1]) { if (e && !mov.marca) continue; arruma(t, e); const l = pontosDe(); if (!e) corpo.push(...l.slice(0, CABE.length)); if (!e || mov.cabeErro) cabe.push(...l); } for (const q of [...K.cabe, ...mov.cabe || []]) cabe.push(q.length > 3 ? q : [...q, 2]);
      if (chao) { cabe = cabe.filter(q => q[2]-q[3] >= chao); cabe.push([0, 0, chao, 0]); } return api; }, // chao: altura em cm onde o quadro começa; o que está abaixo pode ficar de fora
    carga(kg) { kgA = kg; K?.carga(kg); return api; },
    acender(o) { L.fill(0); for (const k in o) { const i = D.grupos.indexOf(k); if (i >= 0) L[i] = o[k]; } return api; },
    semChao() { chao.visible = false; return api; }, // só o boneco, para recortar
    por(t, e = 0) { arruma(t, e); U.flexa.value = mov.parado ? 0 : .10+.45*t; sombra(); return api; },
    tamanho(w, h, dpr) { R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w/h; return api; },
    // acha sozinha a distância e o centro para o movimento inteiro caber. folga: parte de baixo da tela que fica livre (0 a 1)
    enquadra(giro, cima, folga = 0, zoom = 1, forma = cam.aspect, lista = cabe) { const ty = MEIA*.94, tx = ty*forma*.97, cg = Math.cos(giro), sg = Math.sin(giro), cc = Math.cos(cima*rad), sc = Math.sin(cima*rad); // mundo -> tela
      const l = lista.map(([x, y, z, r]) => { const a = x*cg+(-y)*sg, b = -x*sg+(-y)*cg; return [a, z*cc-b*sc, z*sc+b*cc, r]; }), th = ty*(1-folga); let D0 = 300, cx = 0, cy = 0;
      for (let k = 0; k < 6; k++) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y, z, r] of l) { const f = D0/(D0-z); a = Math.min(a, (x-cx-r)*f); b = Math.max(b, (x-cx+r)*f); c = Math.min(c, (y-cy-r)*f); d = Math.max(d, (y-cy+r)*f); } cx += (a+b)/2; cy += (c+d)/2; D0 *= .15+.85*Math.max((b-a)/2/(D0*tx), (d-c)/2/(D0*th)); }
      return { cx, cy, d: D0*zoom, folga }; },
    // só o corpo, sem os aparelhos: os pontos, o centro e o tamanho para cada lado
    get corpo() { const [x, y, z] = [0, 1, 2].map(i => { let a = 1e9, b = -1e9; for (const p of corpo) { a = Math.min(a, p[i]-p[3]); b = Math.max(b, p[i]+p[3]); } return [(a+b)/2, (b-a)/2]; }); return { pontos: corpo, centro: [x[0], y[0], z[0]], meio: [x[1], y[1], z[1]] }; },
    // q.meia: abertura da lente; q.sx e q.sy: para onde o centro da imagem vai na tela (-1 a 1). Servem para o boneco crescer do lugar em que estava até a tela cheia
    camera(giro, cima, q) { vira.rotation.y = giro; const c = Math.cos(cima*rad), s = Math.sin(cima*rad), cy = q.cy-q.d*MEIA*(q.folga || 0); cam.position.set(q.cx, cy*c+q.d*s, -cy*s+q.d*c); cam.up.set(0, 1, 0); cam.rotation.set(-cima*rad, 0, 0); cam.near = Math.max(10, q.d-320); cam.far = q.d+600; cam.fov = 2*Math.atan(q.meia || MEIA)/rad; cam.updateProjectionMatrix(); if (q.sx || q.sy) { const e = cam.projectionMatrix.elements; e[8] = -(q.sx || 0); e[9] = -(q.sy || 0); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); } return api; },
    onde(n) { return P.junta(n); }, tela(v) { const q = V3(v); mundo.updateWorldMatrix(true, false); cam.updateMatrixWorld(); q.applyMatrix4(mundo.matrixWorld).project(cam); return [(q.x+1)/2, (1-q.y)/2, q.z]; },
    desenha(s = 0, luz = [1, 1]) { U.tempo.value = s; U.pulso.value = luz; R.render(cena, cam); return api; } };
  return api; } };
})();
