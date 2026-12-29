/* Os movimentos do manequim. Cada um diz a pose no ponto t (0 = músculo solto, 1 = fim do esforço) e, com e = 1, a mesma pose com o erro comum.
   ciclo: [segundos, de, até, frase]. giro: de que lado olhar (graus; 0 = de frente, 180 = de costas). cima: quanto a câmera olha de cima. marca: junta onde fica o círculo do erro.
   O músculo acende conforme t (Boneco.passo, em figura.js). Para os que não são "0 solto, 1 contraído" nos dois lados: lado, vaivem, metades e passos, no fim de movimentos-novos.js.
   perto: altura em cm onde o quadro começa, nos exercícios em que a parte de baixo não importa. */
(() => {
'use strict';
const { Pose, MOV, conta: { mv, so, su, ve, un, mx, X, girar, mm, suave }, D } = window.Boneco, rad = Math.PI/180, sen = g => Math.sin(g*rad), cos = g => Math.cos(g*rad), mi = (a, b, t) => a+(b-a)*t;
const PE = l => { const p = D.pts.pe; return [p[0]*(l === 'E' ? 1 : -1), p[1], p[2]]; }, L2 = ['E', 'D'], DENTRO = [-1, 0, 0], FORA = [1, 0, 0], FRENTE = [0, -1, 0], TRAS = [0, 1, 0], SOBE = [0, 0, 1], DESCE = [0, 0, -1];
const lado = (l, v) => [v[0]*(l === 'E' ? 1 : -1), v[1], v[2]];
const cada = f => { for (const l of L2) f(l); };
const plantado = (P, polo = [.26, -1, 0]) => { cada(l => P.perna(l, PE(l), polo)); return P; };
// aproxima o corpo quando a perna não alcança 'alvo'; com 'reta', deixa a perna sempre esticada
const LP = Math.hypot(...su(D.pts.joelho, D.pts.coxa))+Math.hypot(...su(D.pts.pe, D.pts.joelho))-.12;
const assenta = (P, alvo, reta, l = 'E') => { for (let i = 0; i < 3; i++) { const h = P.junta('coxa'+l), d = [0, alvo[1]-h[1], alvo[2]-h[2]], x = alvo[0]-h[0], c = Math.hypot(d[1], d[2]), m = Math.sqrt(LP*LP-x*x); if (c > m || reta) P.raiz = so(P.raiz, ve(d, (c-m)/c)); } return P; };
// pés no chão em outro lugar: x e y do tornozelo
const pes = (P, x, y, polo, pe) => cada(l => { P.G['pe'+l] = pe ? X(pe) : X(0); P.perna(l, lado(l, [x, y, 8.5]), polo); });
const meio = p => ve(so(p.E.c, p.D.c), .5);
const RESP = { desce: 'Desça puxando o ar', sobe: 'Suba soltando o ar', empurra: 'Empurre soltando o ar', puxa: 'Puxe soltando o ar', volta: 'Volte puxando o ar', abre: 'Abra puxando o ar', fecha: 'Feche soltando o ar', estica: 'Estique soltando o ar' };
const ciclo = (vai, volta, a = 1.1, b = .3, c = 1.8, d = .35) => [[a, 0, 1, RESP[vai]], [b, 1, 1, RESP[vai]], [c, 1, 0, RESP[volta]], [d, 0, 0, RESP[volta]]];
const cicloDesce = (vai, volta) => [[1.9, 1, 0, RESP[volta]], [.3, 0, 0, RESP[volta]], [1.2, 0, 1, RESP[vai]], [.4, 1, 1, RESP[vai]]];

// ---------- em pé
MOV.parado = { parado: 1, ciclo: [[1.6, 0, 1, ''], [1.8, 1, 0, '']], giro: 20, cima: 6, pose: t => { const P = new Pose().corpo(0, { em: [0, -1, 92] }); cada(l => P.braco(l, [.34+.012*t, .03, -1], [.24, -.22, -1], [-.9, .25, 0], [-.2, -1, 0], .8*t).dedos(l, .3, .3)); return plantado(P); } };

const rosca = (martelo) => ({ monta: K => K.halteres(), ciclo: ciclo('sobe', 'desce'), giro: martelo ? 52 : 38, cima: 7, perto: 50,
  pose(t, e = 0) { // erro da rosca: balançar o corpo. erro do martelo: cotovelos indo para a frente
    const b = martelo ? 0 : e*(-25*Math.sin(Math.PI*Math.min(1, t*1.15))+9*(1-t)), P = new Pose().corpo(-1.2*t+b, { em: [0, -1+b*.3, 92-Math.abs(b)*.06], cab: -b*.4 }), a = 9+(martelo ? 122 : 128)*t, f = .02+.12*t+(martelo ? .95*e*suave(t, .1, 1) : -b*.012);
    cada(l => { const an = [.13-.05*t, -sen(a), -cos(a)], flex = [0, -cos(a), sen(a)]; P.braco(l, [.2, -f, -1], an, martelo ? DENTRO : flex, martelo ? flex : FORA).dedos(l); }); return plantado(P); } });
MOV.rosca = Object.assign(rosca(false), { marca: 'coluna' });
MOV.martelo = Object.assign(rosca(true), { marca: 'ante' });

MOV.elevacao = { monta: K => K.halteres(), ciclo: ciclo('sobe', 'desce'), giro: 36, cima: 9, perto: 50, marca: 'mao', cabeErro: 1,
  pose(t, e = 0) { const P = new Pose().corpo(3, { em: [0, -1, 92], cab: -3 }), a = mi(9, 86+42*e, t); cada(l => P.braco(l, [sen(a), -.16, -cos(a)], [sen(a-5), -.36, -cos(a-5)], [-cos(a), -.05, -sen(a)], [.1, -1, -.12*t], mi(0, 5+20*e, t)).dedos(l)); return plantado(P); } };

MOV.inverso = { monta: K => K.halteres(), ciclo: ciclo('abre', 'desce'), giro: 136, cima: 14, perto: 34, marca: 'coluna', cabeErro: 1,
  pose(t, e = 0) { const inc = mi(62, 62-34*t, e), k = inc/62, P = new Pose().corpo(inc, { curva: -5, pesc: -14, cab: -12, em: [0, 17*k-1, 92-9*k] }), a = mi(4, 80, t); cada(l => P.braco(l, [sen(a), -.1, -cos(a)], [sen(a-7), -.24, -cos(a-7)], [-cos(a), 0, -sen(a)], [0, -1, 0], 0, mi(6, -6, t)).dedos(l)); return plantado(P, [.3, -1, 0]); } };
MOV.inverso.ciclo[0][3] = MOV.inverso.ciclo[1][3] = 'Abra soltando o ar';

MOV.polia = { ciclo: ciclo('empurra', 'volta', 1.0), giro: 58, cima: 7, perto: 50, marca: 'ante', cabe: [[0, -34, 178, 4]],
  monta(K) { K.torre(-62, 216, { larg: 40 }); K.bloco(5, 34, 6, [0, -48, 208], 'quadro', { r: 1.4 }); K.disco(5, 3, [0, -36, 203], 'borda'); K.fio = K.tubo(.55, null, null, 'cabo', 8); K.barra0 = K.barrinha(20); K.gancho = K.tubo(1, null, null, 'aco', 10); },
  pose(t, e = 0) { const P = new Pose().corpo(9, { em: [0, 3, 91.6], cab: -4, pesc: -2 }), a = mi(104, 10, t), f = .10+e*(.95-.35*t); cada(l => P.braco(l, [.05, -f, -1], [-.16, -sen(a), -cos(a)], [0, cos(a), -sen(a)], DENTRO).dedos(l)); return plantado(P, [.26, -1, 0]); },
  move(K, P, p) { const c = meio(p); K.barra0.position.set(...c); const g = so(c, [0, 0, 7]); K.liga(K.gancho, c, g); K.liga(K.fio, g, [0, -36, 208]); } };

// ---------- deitado e no banco
const deitado = (z, o = {}) => new Pose().corpo(-90, { pesc: -7, cab: -5, em: [0, 0, z], ...o });
MOV.supino = { monta(K) { K.banco(-16, 84, 44); K.halteres(); }, ciclo: cicloDesce('empurra', 'desce'), giro: 136, cima: 25, perto: 20, marca: 'ante',
  pose(t, e = 0) { const P = deitado(55.5, { curva: -3 }), s = Math.sin(Math.PI*t); cada(l => P.mao(l, [mi(mi(41, 47, e), 13, t)+3*s, mi(mi(29, 45, e), 41, t), mi(76, 109, t)], [1, mi(-.7, .05, e), -1], FRENTE, DENTRO, { frente: 4*t }).dedos(l)); pes(P, 25, -47, [.5, -1, .8]); return P; } };

MOV.inclinado = { ciclo: cicloDesce('empurra', 'desce'), giro: 44, cima: 14, perto: 20, marca: 'coluna', cabeErro: 1,
  monta(K) { K.halteres(); K.enc = K.encosto(29, 84, [0, 0, 0], -60); K.bloco(31, 34, 7, [0, -11, 40.5], 'espuma', { giro: -10 }); K.perna1 = K.tubo(2.2, [0, 34, 3], [0, 34, 60]); K.tubo(2.4, [0, -14, 3], [0, -14, 38]); K.tubo(2.2, [0, -20, 3], [0, 44, 3]); for (const y of [-20, 44]) K.tubo(2.2, [-22, y, 2.4], [22, y, 2.4]); K.sombra([0, -20, 40], [0, 40, 60], 14); },
  // erro: banco alto demais, quase um desenvolvimento
  pose(t, e = 0) { const ang = mi(-58, -20, e), P = new Pose().corpo(ang, { curva: -2, pesc: 4, cab: 6, em: [0, 0, 57] }), S = P.ombro('E'), s = Math.sin(Math.PI*t); cada(l => P.mao(l, [mi(40, 13, t)+3*s, S[1]+mi(-13, -5, t), S[2]+mi(21, 54, t)], [1, mi(-.6, -.2, e), -1], FRENTE, DENTRO, { clav: 3*t+6*t*e }).dedos(l)); pes(P, 24, -43, [.5, -1, .8]); return P; },
  move(K, P, p, t, e) { const ang = mi(-58, -20, e), R = P.G.peito, b = P.ponto('peito', [0, 12.4, 126]), n = mv(X(ang), [0, 1, 0]), u = mv(X(ang), [0, 0, 1]), c = so(so(b, ve(n, 3.25)), ve(u, -5)); K.enc.position.set(...c); K.enc.rotation.x = ang*rad; const q = so(c, ve(n, 4)); K.liga(K.perna1, [0, q[1]+3, 3], q); } };

MOV.testa = { ciclo: cicloDesce('estica', 'desce'), giro: 132, cima: 20, perto: 20, marca: 'ante',
  monta(K) { K.banco(-16, 84, 44); K.b2 = K.barrinha(38); K.dd = [1, -1].map(s => [K.disco(11.5, 4, [0, 0, 0], 'preto'), K.disco(9.6, 4.6, [0, 0, 0], 'borda'), s]); },
  pose(t, e = 0) { const P = deitado(55.5, { curva: -3 }), a = mi(108, 17, t), f = 1-t; cada(l => P.braco(l, [mi(-.10, .85, e*f)+.0, mi(.16, .04, e*f), 1], [mi(-.02, -.85, e*f), sen(a), cos(a)], [0, -cos(a), sen(a)], DENTRO).dedos(l)); pes(P, 25, -47, [.5, -1, .8]); return P; },
  move(K, P, p) { const c = meio(p); K.b2.position.set(...c); for (const [a, b, s] of K.dd) { a.position.set(s*34, c[1], c[2]); b.position.set(s*34, c[1], c[2]); } } };

// ---------- sentado nas máquinas
// quadril sentado: z do assento + 13
MOV.voador = { ciclo: cicloDesce('fecha', 'abre'), giro: 28, cima: 12, perto: 40, marca: 'mao', cabeErro: 1,
  monta(K) { K.encosto(30, 74, [0, 13.6, 88], -4); K.bloco(36, 38, 7, [0, -6, 41.5]); K.tubo(3, [0, -6, 3], [0, -6, 38]); K.bloco(8, 9, 146, [0, 29, 73], 'quadro', { r: 1.6 }); K.tubo(2.4, [0, 29, 80], [0, 18, 80]); K.bloco(50, 9, 7, [0, 26, 141], 'quadro', { r: 1.6 }); K.tubo(2.4, [-30, 29, 2.4], [30, 29, 2.4]); K.tubo(2.4, [0, 29, 2.4], [0, -20, 2.4]);
    K.ar = L2.map(l => { const s = l === 'E' ? 1 : -1; K.disco(1, 1, [0, 0, -99]); const piv = K.tubo(3.6, [s*17.8, 20, 131], [s*17.8, 20, 142], 'borda', 24); return { l, piv: [s*17.8, 20, 134], h: K.tubo(2.2), v: K.tubo(2), m: K.tubo(1.9, null, null, 'preto') }; }); K.sombra([0, -20, 40], [0, 24, 60], 14); },
  pose(t, e = 0) { const P = new Pose().corpo(-4, { em: [0, 0, 58], cab: 4 }), b = mi(82+34*e, -13, t); cada(l => { const S = P.ombro(l, 0, mi(-4-6*e, 14, t)), r = mi(51, 49, t); P.mao(l, [17.8+r*sen(b), S[1]-r*cos(b), S[2]-7], [1, .55, -.35], [-cos(b), -sen(b), 0], SOBE, { frente: mi(-4-6*e, 14, t) }).dedos(l); }); pes(P, 17, -42, [.3, -1, .8]); return P; },
  move(K, P, p) { for (const a of K.ar) { const c = p[a.l].c, s = a.l === 'E' ? 1 : -1, d = un([c[0]-a.piv[0], c[1]-a.piv[1], 0]), k = [c[0]+d[0]*3, c[1]+d[1]*3, a.piv[2]]; K.liga(a.h, a.piv, k); K.liga(a.v, so(k, [0, 0, 2]), [k[0], k[1], c[2]+15]); K.liga(a.m, [c[0], c[1], c[2]+16], [c[0], c[1], c[2]-11]); } } };

MOV.puxada = { ciclo: ciclo('puxa', 'volta', 1.2), giro: 146, cima: 9, perto: 38, marca: 'peito', cabeErro: 1,
  monta(K) { K.torre(-64, 222, { larg: 46 }); K.bloco(5, 64, 6, [0, -36, 214], 'quadro', { r: 1.4 }); K.disco(5.5, 3, [0, -9, 208], 'borda'); K.fio = K.tubo(.55, null, null, 'cabo', 8); K.barra0 = K.barrinha(52); K.gancho = K.tubo(1, null, null, 'aco', 10); K.bloco(38, 34, 7, [0, 2, 43.5]); K.tubo(3, [0, 0, 3], [0, 0, 40]); K.tubo(2.4, [0, -56, 3], [0, 14, 3]); K.tubo(2.4, [-20, 14, 2.4], [20, 14, 2.4]); K.rolo(6, 25, [0, -26, 68]); K.tubo(2.4, [0, -58, 74], [0, -28, 74]); K.sombra([0, -20, 40], [0, 12, 40], 16); },
  pose(t, e = 0) { const lean = mi(-6, -14-34*e, suave(t, 0, .8)), P = new Pose().corpo(lean, { em: [0, 0, 60], cab: mi(-14, 6, t), curva: -4*t }), S = P.ombro('E'), top = [36, -10, 158], fim = P.ponto('peito', [0, -19.5, 126]); cada(l => P.mao(l, [36, mi(top[1], fim[1], t), mi(top[2], fim[2], t)], [.9, mi(.0, .35, t), -1], [0, -1, .15], DENTRO, { clav: mi(20, -5, suave(t, 0, .7)), frente: mi(2, -8, t) }).dedos(l)); pes(P, 17, -40, [.25, -.6, 1]); return P; },
  move(K, P, p) { const c = meio(p); K.barra0.position.set(...c); const g = so(c, [0, 0, 8]); K.liga(K.gancho, c, g); K.liga(K.fio, g, [0, -10, 205]); } };

MOV.baixa = { ciclo: ciclo('puxa', 'volta', 1.2), giro: 128, cima: 13, marca: 'braco',
  monta(K) { K.torre(-112, 130, { larg: 40 }); K.disco(5, 3, [0, -101, 58], 'borda'); K.fio = K.tubo(.55, null, null, 'cabo', 8); K.gr = [K.tubo(1.4, null, null, 'aco'), K.tubo(1.4, null, null, 'aco'), K.tubo(.9, null, null, 'aco'), K.tubo(.9, null, null, 'aco')]; K.bloco(34, 50, 7, [0, 4, 30.5]); K.tubo(3, [0, -92, 14], [0, 26, 14]); K.tubo(3, [0, 16, 3], [0, 16, 27]); K.tubo(2.4, [-20, 16, 2.4], [20, 16, 2.4]); K.tubo(2.4, [0, -80, 3], [0, -80, 14]); K.bloco(50, 3.5, 30, [0, -80, 33], 'quadro', { r: 1.4, giro: 14 }); K.sombra([0, -80, 14], [0, 24, 30], 15); },
  pose(t, e = 0) { const P = new Pose().corpo(mi(13, -5, suave(t, 0, .85)), { em: [0, 4, 47], cab: mi(-6, 0, t), curva: mi(5, -4, t) }), fim = P.ponto('coluna', [0, -20, 107]), cl = mi(2, -3, t)+36*e; cada(l => { P.mao(l, [mi(6.5, 8, t), mi(-61, fim[1], t), mi(74, fim[2], t)], [mi(.7, .35, t), mi(.2, 1, t), -1], DENTRO, [0, mi(-.25, -.45, t), 1], { clav: cl, frente: mi(10, -8, t) }).dedos(l); P.G['pe'+l] = X(-76); P.perna(l, lado(l, [13, -69, 37]), [.35, -.2, 1]); }); return P; },
  move(K, P, p) { const v = l => ve(p[l].e, 1), n = so(meio(p), [0, -15, -1]); ['E', 'D'].forEach((l, i) => { const a = so(p[l].c, ve(v(l), 6)), b = su(p[l].c, ve(v(l), 6)); K.liga(K.gr[i], a, b); }); K.liga(K.gr[2], p.E.c, n); K.liga(K.gr[3], p.D.c, n); K.liga(K.fio, n, [0, -101, 58]); } };

MOV.desenvolvimento = { ciclo: ciclo('empurra', 'desce', 1.2, .35, 1.9), giro: 128, cima: 10, perto: 36, marca: 'coluna',
  monta(K) { K.halteres(); K.encosto(29, 44, [0, 12.2, 72], -8); K.bloco(33, 38, 7, [0, -5, 41.5]); K.tubo(2.6, [0, -6, 3], [0, -6, 38]); K.tubo(2.4, [0, 30, 3], [0, 18.5, 74]); K.tubo(2.2, [0, -20, 2.4], [0, 34, 2.4]); for (const y of [-20, 34]) K.tubo(2.2, [-22, y, 2.4], [22, y, 2.4]); K.sombra([0, -20, 40], [0, 26, 40], 14); },
  pose(t, e = 0) { const P = new Pose().corpo(-7, { em: [0, -6*e, 58], curva: -30*e*suave(t, 0, .8), pesc: 6*e, cab: 5+8*e }), S = P.ombro('E'), s = Math.sin(Math.PI*t); cada(l => P.mao(l, [mi(39, 14, t)+4*s, S[1]+mi(-6, -3, t), S[2]+mi(20, 58, t)], [1, mi(-.3, -.15, t), -1], FRENTE, DENTRO, { clav: mi(4, 22, t) }).dedos(l)); pes(P, 21, -42, [.4, -1, .8]); return P; } };

MOV.extensora = { ciclo: ciclo('estica', 'desce', 1.1), giro: 50, cima: 10, marca: 'coluna', cabeErro: 1,
  monta(K) { K.encosto(32, 62, [0, 15.6, 100], -14); K.bloco(40, 46, 8, [0, -13, 57]); K.bloco(7, 40, 6, [0, -8, 47], 'quadro', { r: 1.4 }); K.tubo(3, [0, 4, 3], [0, 4, 48]); K.tubo(2.6, [0, 34, 3], [0, 22, 92]); K.tubo(2.4, [0, -34, 2.6], [0, 38, 2.6]); for (const y of [-34, 38]) K.tubo(2.4, [-24, y, 2.4], [24, y, 2.4]); K.piv = [1, -1].map(s => K.disco(5.5, 5, [s*24, -41, 61], 'borda')); K.al = [1, -1].map(() => K.tubo(1.8)); K.tr = K.tubo(1.6); K.r = K.rolo(5.4, 20); K.pg = [1, -1].map(s => { K.tubo(1.6, [s*21, 8, 55], [s*27, 8, 66]); return K.tubo(1.7, [s*27, 13, 66], [s*27, -4, 66], 'preto'); }); K.sombra([0, -30, 50], [0, 26, 50], 16); },
  pose(t, e = 0) { const ch = e*suave(t, .15, .8), P = new Pose().corpo(-12-16*ch, { em: [0, 3-3*ch, 74+5*ch], cab: 6 }), k = mi(98, 7, t); cada(l => { const h = P.junta('coxa'+l), J = [13.5*(l === 'E' ? 1 : -1), h[1]-39.6, h[2]-3+3*ch]; P.G['pe'+l] = X(k-90+14); P.perna(l, so(J, [0, -38.6*cos(k), -38.6*sen(k)]), [.05, mi(-1, .0, t), mi(.5, 1, t)]); P.mao(l, [27, 5, 66], [.7, 1, -.2], DENTRO, FRENTE).dedos(l); }); return P; },
  move(K, P, p, t) { const a = P.junta('peE'), b = P.junta('peD'), j = P.junta('pernaE'), k = mi(98, 7, t), n = [0, -sen(k), cos(k)], c = so([0, (a[1]+b[1])/2, (a[2]+b[2])/2], so(ve(n, 9.6), [0, 3*cos(k), 3*sen(k)])); K.r.position.set(...c); K.piv.forEach((o, i) => { const s = i ? -1 : 1; K.liga(K.al[i], [s*24, -41, 61], [s*24, c[1], c[2]]); }); K.liga(K.tr, [-24, c[1], c[2]], [24, c[1], c[2]]); } };

MOV.flexora = { ciclo: ciclo('puxa', 'desce', 1.2), giro: 130, cima: 15, marca: 'quadril',
  monta(K) { K.bloco(38, 66, 8, [0, -42, 58]); K.bloco(38, 46, 8, [0, 14.5, 56.8], 'espuma', { giro: 4 }); K.bloco(8, 100, 6, [0, -22, 49], 'quadro', { r: 1.4 }); for (const y of [-62, 20]) { K.tubo(2.8, [0, y, 3], [0, y, 47]); K.tubo(2.4, [-24, y, 2.4], [24, y, 2.4]); } K.tubo(2.4, [0, -62, 2.6], [0, 20, 2.6]); K.pv = [1, -1].map(s => { K.tubo(1.8, [s*24, 41, 60], [s*8, 28, 50]); return K.disco(5.5, 5, [s*24, 41, 62], 'borda'); }); K.al = [1, -1].map(() => K.tubo(1.8)); K.tr = K.tubo(1.6); K.r = K.rolo(5.2, 20); K.pg = [1, -1].map(s => { K.tubo(1.6, [s*19, -62, 52], [s*24, -70, 60]); return K.tubo(1.7, [s*24, -66, 60], [s*24, -84, 60], 'preto'); }); K.sombra([0, -74, 50], [0, 34, 50], 17); },
  pose(t, e = 0) { const q = e*suave(t, .1, .9), P = new Pose().corpo(90, { em: [0, 0, 75], pesc: -14, cab: -10 }); P.G.quadril = X(90+30*q); P.G.coluna = X(90+10*q); if (q) P.por('pescoco', [null, -49, 76]); const k = mi(5, 112, t); cada(l => { const h = P.junta('coxa'+l), J = [12.5*(l === 'E' ? 1 : -1), h[1]+39.4, mi(h[2]-2.4, 69.6, q*.0)]; P.G['pe'+l] = X(90+k+14); P.perna(l, so(J, [0, 38.6*cos(k), 38.6*sen(k)]), [.04, mi(0, .35, t), -1]); P.mao(l, [24, -75, 60], [1, .5, -.2], DENTRO, FRENTE, { clav: 14 }).dedos(l); }); return P; },
  move(K, P, p, t) { const a = P.junta('peE'), k = mi(5, 112, t), n = [0, -sen(k), cos(k)], c = so([0, a[1], a[2]], so(ve(n, 10), [0, -4*cos(k), -4*sen(k)])), j = P.junta('pernaE'); K.r.position.set(...c); K.pv.forEach((o, i) => { const s = i ? -1 : 1; o.position.set(s*24, 41, 66); K.liga(K.al[i], [s*24, 41, 66], [s*24, c[1], c[2]]); }); K.liga(K.tr, [-24, c[1], c[2]], [24, c[1], c[2]]); } };

const TRILHO = [0, -Math.SQRT1_2, Math.SQRT1_2];
MOV.leg = { ciclo: cicloDesce('empurra', 'desce'), giro: 60, cima: 13, marca: 'quadril', cabe: [[20, -76, 128, 14], [-20, -76, 128, 14]],
  monta(K) { K.encosto(38, 78, [0, 32.4, 53], -50); K.bloco(40, 34, 8, [0, 9, 17.5], 'espuma', { giro: -18 }); for (const s of [1, -1]) { K.tubo(2.6, [s*27, 12, 14], [s*27, -92, 118]); K.tubo(2.4, [s*27, -92, 118], [s*27, -92, 3]); K.tubo(2.4, [s*27, 62, 3], [s*27, -92, 3]); K.tubo(2.4, [s*27, 62, 3], [s*27, 12, 14]); K.tubo(1.7, [s*25, 14, 22], [s*25, 4, 34], 'preto'); } K.tubo(2.4, [-27, -92, 116], [27, -92, 116]); K.tubo(2.4, [-27, 62, 3], [27, 62, 3]); K.tubo(2.4, [0, 62, 3], [0, 50, 66]);
    K.pl = K.bloco(58, 46, 4, [0, 0, 0], 'quadro', { giro: 45, r: 1.4 }); K.pd = [1, -1].map(s => [K.disco(14.5, 4, [0, 0, 0], 'preto'), K.disco(12.6, 4.6, [0, 0, 0], 'borda'), K.disco(11.4, 5, [0, 0, 0], 'preto'), s]); K.ex = K.tubo(2, null, null, 'aco'); K.br = [1, -1].map(() => K.tubo(2.2)); K.sombra([0, 10, 10], [0, 50, 30], 18); },
  pose(t, e = 0) { const q = e*(1-t), P = new Pose().corpo(-50, { em: [0, 18, 34], cab: 12, pesc: 6 }); P.G.quadril = X(-50-26*q); P.G.coluna = X(-50-12*q); if (q) { P.raiz[2] += 6*q; P.raiz[1] -= 3*q; } const d = mi(52-8*e, 76, t); cada(l => { P.G['pe'+l] = X(-135); P.perna(l, lado(l, so([15, 14, 33.5], ve(TRILHO, d))), [.42, .6, 1]); P.mao(l, [25, 9, 28], [1, .7, .1], DENTRO, [0, -.64, .77]).dedos(l); }); return P; },
  move(K, P) { const a = P.junta('peE'), c = so([0, a[1], a[2]], so(ve(TRILHO, 11), [0, 2.4, 2.4])); K.pl.position.set(...c); const q = so(c, ve(TRILHO, 17)); for (const [x, y, z, s] of K.pd) for (const o of [x, y, z]) o.position.set(s*20, q[1], q[2]); K.liga(K.ex, [-25, q[1], q[2]], [25, q[1], q[2]]); K.br.forEach((o, i) => { const s = i ? -12 : 12; K.liga(o, [s, c[1], c[2]], [s, q[1], q[2]]); }); } };

// ---------- pernas em pé
const naCosta = P => P.ponto('peito', [0, 11.4, 138.6]);
const agacha = (t, e, livre) => { const d = 1-t, P = new Pose().corpo((livre ? 34 : 39)*d, { curva: -8*d, pesc: (livre ? -6 : -8)*d, cab: -12*d, em: [0, -1+20*d, 92-39*d] }); return P; };
MOV.agachamento = { monta: K => K.barra(), ciclo: cicloDesce('sobe', 'desce'), giro: 38, cima: 9, marca: 'perna',
  pose(t, e = 0) { const d = 1-t, P = agacha(t, e); P.raiz[1] -= naCosta(P)[1]-(7-6*d); const j = [mi(.42, -.36, e*d), -1, 0]; plantado(P, j); const c = naCosta(P); cada(l => P.mao(l, lado(l, [39*(l === 'E' ? 1 : -1), c[1], c[2]]), P.noPeito([.35, .7, -1]), P.noPeito([0, -1, .2]), DENTRO, { frente: -10, clav: 3 }).dedos(l)); return P; },
  move(K, P) { K.b.position.set(...naCosta(P)); } };
MOV.livre = { ciclo: cicloDesce('sobe', 'desce'), giro: 54, cima: 8, marca: 'pe',
  pose(t, e = 0) { const d = 1-t, P = agacha(t, e, true), q = e*suave(d, .2, 1); P.raiz[1] -= 11*q; P.raiz[2] += 5*q; cada(l => { let alvo = PE(l); if (q) { const a = 36*q, B = lado(l, D.junta[D.ossos.indexOf('pontaE')]); P.G['pe'+l] = X(a); P.G['ponta'+l] = X(0); alvo = so(B, mv(X(a), su(PE(l), B))); } P.perna(l, alvo, [.42, -1, 0]); const f = suave(d, 0, .85); P.braco(l, mx([.34, .03, -1], [.12, -1, -.06], f), mx([.24, -.22, -1], [-.12, -1, .04], f), mx([-.9, .25, 0], [-.45, .1, -1], f), mx([-.2, -1, 0], [-1, -.2, .5], f), 0, 6*f).dedos(l, .2, .3); }); return P; } };

MOV.panturrilha = { ciclo: ciclo('sobe', 'desce', 1.0, .45, 1.7), giro: 148, cima: 8, marca: 'pe',
  monta(K) { K.bloco(58, 26, 16, [0, -16, 8], 'preto', { r: 1.6 }); for (const s of [1, -1]) K.bloco(5, 8, 176, [s*24, -44, 88], 'quadro', { r: 1.4 }); K.bloco(53, 8, 6, [0, -44, 173], 'quadro', { r: 1.4 }); K.bloco(53, 40, 5, [0, -36, 2.5], 'quadro', { r: 1.4 }); K.oms = [1, -1].map(s => [K.rolo(5.2, 9), K.tubo(2.2), s, K.tubo(1.7, null, null, 'preto')]); K.sombra([-20, -44, 10], [20, -44, 10], 8); },
  pose(t, e = 0) { const a = mi(mi(-13, 2, e), mi(34, 13, e), t), P = new Pose().corpo(1, { em: [0, -1, 92] }), B = D.junta[D.ossos.indexOf('pontaE')], q = so([B[0], B[1], B[2]+16], mv(X(a), su(D.pts.pe, B))); P.raiz = [0, q[1]-D.pts.pe[1]-1, q[2]-D.pts.pe[2]-.5]; cada(l => { P.G['pe'+l] = X(a); P.G['ponta'+l] = X(Math.min(0, a)); P.perna(l, lado(l, q), [.26, -1, 0]); const S = P.ombro(l, 2); P.mao(l, [21, S[1]-25, S[2]+1], [.7, .1, -1], DENTRO, [0, -.2, 1], { clav: 2 }).dedos(l); }); return P; },
  move(K, P, p) { for (const [r, b, s, h] of K.oms) { const S = P.junta(s > 0 ? 'bracoE' : 'bracoD'), c = [s*14, S[1]-1, S[2]+10.6], q = p[s > 0 ? 'E' : 'D']; r.position.set(...c); K.liga(b, [s*21, c[1], c[2]+1], [s*24, -44, c[2]+4]); K.liga(h, so(q.c, ve(q.e, 6)), so(q.c, ve(q.e, -6))); } } };

MOV.remada = { monta: K => K.barra(), ciclo: ciclo('puxa', 'desce', 1.1), giro: 128, cima: 11, perto: 26, marca: 'peito',
  pose(t, e = 0) { const P = new Pose().corpo(mi(47, 30, e), { curva: mi(-5, 44, e), pesc: mi(-10, 8, e), cab: mi(-14, 6, e), em: [0, mi(17, 14, e), 83] }), S = P.ombro('E'), fim = P.ponto('coluna', [0, -17.6, 105]), ini = [25, S[1]-2, S[2]-54.5]; cada(l => P.mao(l, [25, mi(ini[1], fim[1], suave(t, 0, 1)*.4+t*.6), mi(ini[2], fim[2], t)], [mi(.5, .4, t), 1, mi(.1, .8, t)], [0, 1, mi(0, -.35, t)], DENTRO, { frente: mi(9, -9, t) }).dedos(l)); return plantado(P, [.3, -1, 0]); },
  move(K, P, p) { K.b.position.set(...meio(p)); } };

// ---------- no chão
const colchao = (y0, y1) => K => { K.bloco(58, y1-y0, 3, [0, (y0+y1)/2, 1.5], 'espuma', { r: 1.4 }); K.piso = 3.05; };
MOV.abdominal = { monta: colchao(-68, 90), ciclo: ciclo('sobe', 'desce', 1.1, .35, 1.7), giro: 48, cima: 15, marca: 'cabeca',
  pose(t, e = 0) { const c = 36*t, P = new Pose().corpo(-90, { curva: c, pesc: mi(-6, 8, t)+22*e*t, cab: mi(-4, 6, t)+20*e*t, em: [0, 0, 14.6] }); P.G.coluna = X(-90+c*.5); cada(l => { const h = P.ponto('cabeca', [l === 'E' ? 9.5 : -9.5, mi(-3, 5, e), mi(158, 156, e)]); P.mao(l, [Math.abs(h[0])+mi(1.5, -3, e), h[1], h[2]], P.noPeito([1, mi(.15, -.75, e*t), mi(.25, .1, e)]), P.noPeito([-1, mi(-.3, -.6, e), 0]), P.noPeito([.2, mi(.2, .6, e), -1]), { clav: 8 }).dedos(l, .45, .3); }); cada(l => P.perna(l, lado(l, [15, -51, 11.5]), [.15, 0, 1])); return P; } };

MOV.pernas = { monta: colchao(-78, 90), ciclo: ciclo('sobe', 'desce', 1.4, .3, 2.0), giro: 50, cima: 13, marca: 'coluna',
  pose(t, e = 0) { const a = mi(6, 88, t), q = e*(1-.75*t), P = new Pose().corpo(-90, { pesc: -6, cab: -5, em: [0, 0, 15] }); P.G.quadril = X(-90+16*q-7*t*(1-e)); P.G.coluna = X(-90-10*q); P.G.peito = X(-90-14*q); if (q) { P.G.pescoco = X(-92); P.G.cabeca = X(-97); P.raiz[2] += 6.5*q; } cada(l => { P.G['pe'+l] = X(-90-a+18); const h = P.junta('coxa'+l); P.perna(l, so(h, [(l === 'E' ? -2 : 2), -78*cos(a), 78*sen(a)]), [.1, sen(a), cos(a)]); P.mao(l, [23.5, -7, 5.2], [1, .1, .1], DESCE, [-1, -.12, 0], { punho: false, clav: -4 }).dedos(l, .12, .3); }); return P; } };

MOV.flexao = { ciclo: cicloDesce('empurra', 'desce'), giro: 46, cima: 13, marca: 'quadril',
  pose(t, e = 0) { const zo = mi(19.5, 55, t), th = Math.asin((zo-13)/131)/rad, a = 90-th, q = e*(.55+.45*t), P = new Pose().corpo(a, { curva: 0, pesc: -10, cab: -10 }); P.G.quadril = X(a-9*q); P.G.coluna = X(a-20*q); P.G.peito = X(a-15*q); P.por('bracoE', [null, -62, zo]); const pt = 71; assenta(P, so([11, 63, 3], mv(X(pt), su(PE('E'), D.junta[D.ossos.indexOf('pontaE')]))), 1);
    cada(l => { const B = lado(l, D.junta[D.ossos.indexOf('pontaE')]), s = l === 'E' ? 1 : -1; P.G['pe'+l] = X(pt); P.G['ponta'+l] = X(0); const T0 = [11*s, 63, 3], an = so(T0, mv(X(pt), su(PE(l), B))); P.perna(l, an, [.05, 0, -1]); P.mao(l, [29, -64, 5.4], [1, 1.1, .25], DESCE, [-1, -.12, 0], { punho: true, frente: mi(-5, 8, t) }).dedos(l, .06, .25); }); return P; } };

MOV.ponte = { monta: colchao(-68, 78), ciclo: ciclo('sobe', 'desce', 1.1, .5, 1.6), giro: 48, cima: 12, marca: 'coluna',
  pose(t, e = 0) { const th = 27*t, P = new Pose().corpo(-90-th, { pesc: th-6, cab: -4 }); P.G.quadril = X(-90-th+3*t+12*e*t); P.G.coluna = X(-90-th-10*e*t); P.G.peito = X(-90-th*.88-18*e*t); P.G.pescoco = X(-94); P.G.cabeca = X(-97); P.por('pescoco', [null, 49, mi(16, 17, t)]); cada(l => { P.perna(l, lado(l, [15, -45, 11.5]), [.15, -.3, 1]); P.mao(l, [33, 5, 5.4], [1, .2, .3], DESCE, DENTRO, { clav: -4 }).dedos(l, .1, .25); }); return P; } };

// ---------- caminhada na esteira inclinada: volta completa, sem ir e vir
MOV.caminhada = { gira: 1, ciclo: [[1.25, 0, 1, '']], giro: 50, cima: 9, cabe: [[0, -84, 126, 0]],
  monta(K) { const i = 9; K.bloco(62, 158, 9, [0, 2, 12.6], 'quadro', { r: 2, giro: i }); K.bloco(47, 150, 2, [0, 2, 17.4], 'preto', { r: .9, giro: i }); for (const s of [1, -1]) { K.tubo(2.4, [s*30, -66, 6], [s*30, -90, 118]); K.tubo(1.9, [s*30, -88, 106], [s*30, -52, 102], 'preto'); } K.bloco(66, 8, 26, [0, -92, 122], 'preto', { r: 2, giro: -24 }); K.sombra([0, -70, 6], [0, 72, 4], 30); },
  pose(t) { const P = new Pose(), tg = Math.tan(9*rad), solo = y => 18.4-(y-2)*tg, f = l => (t+(l === 'E' ? 0 : .5))%1; const sob = .9*Math.cos(4*Math.PI*t); P.corpo(6, { em: [0, 2, 92+16.6+sob], cab: -3, giro: 4*Math.cos(2*Math.PI*t) }); P.G.peito = mm(girar([0, 0, 1], -5*Math.cos(2*Math.PI*t)), X(6)); P.G.pescoco = X(4); P.G.cabeca = X(2);
    cada(l => { const u = f(l), s = l === 'E' ? 1 : -1; let y, h, a; if (u < .6) { const k = u/.6; y = mi(-27, 31, k); h = 0; a = 9+(k < .15 ? -16*(1-k/.15) : 0)+36*suave(k, .62, 1); } else { const k = (u-.6)/.4; y = mi(31, -27, k*k*(3-2*k)); h = 9*Math.sin(Math.PI*k)*(1-.35*k); a = 9+mi(36, -16, suave(k, 0, .85)); }
      const B = D.junta[D.ossos.indexOf('pontaE')], pt = a > 9 ? so([0, y-11, solo(y-11)+2.6+h], mv(X(a), [0, D.pts.pe[1]-B[1], D.pts.pe[2]-B[2]])) : [0, y, solo(y)+8.5+h+(9-a)*.12]; P.G['pe'+l] = X(a); P.G['ponta'+l] = X(Math.min(a, 9)); P.perna(l, [10*s, pt[1], pt[2]], [.12, -1, 0]);
      const b = 24*Math.cos(2*Math.PI*u); P.braco(l, [.16, sen(b-4)*-1, -cos(b)], [.02, -sen(b+58)*1, -cos(b+58)], DENTRO, [0, -cos(b+58), sen(b+58)]).dedos(l, .6, .7); }); return P; } };
// o que os outros arquivos de movimentos usam
window.Boneco.ajuda = { rad, sen, cos, mi, PE, L2, DENTRO, FORA, FRENTE, TRAS, SOBE, DESCE, lado, cada, plantado, assenta, pes, meio, RESP, ciclo, cicloDesce, deitado, naCosta, agacha, colchao, TRILHO };
})();
