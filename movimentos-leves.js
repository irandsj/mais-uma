// Movimentos leves: respiração, assoalho pélvico e mobilidade. Mesmas regras de movimentos.js.
(() => {
const { Pose, MOV, conta: { mv, so, su, ve, un, mx, X, girar, mm, suave }, D, ajuda: A } = window.Boneco;
const { rad, sen, cos, mi, DENTRO, FRENTE, TRAS, SOBE, DESCE, lado, cada, pes, RESP, ciclo, colchao, Z, palmaNoChao, segura } = A;
const sg = l => l === 'E' ? 1 : -1;
const doisLados = (a, b) => [[1.6, .5, 1, a], [.8, 1, 1, 'Segure um instante'], [1.6, 1, .5, b], [1.6, .5, 0, a], [.8, 0, 0, 'Segure um instante'], [1.6, 0, .5, b]];
// banco sem encosto
const banquinho = K => { K.bloco(34, 34, 7, [0, 2, 41.5]); K.tubo(2.8, [0, 2, 3], [0, 2, 38]); K.tubo(2.4, [-18, 2, 2.6], [18, 2, 2.6]); K.tubo(2.4, [0, -16, 2.6], [0, 20, 2.6]); K.sombra([0, -10, 40], [0, 18, 40], 14); };
const noBanco = (inc = 0, o = {}) => new Pose().corpo(inc, { em: [0, 0, 58], ...o });
// as duas mãos na barriga: 'fora' é o quanto ela está cheia de ar
const maoNaBarriga = (P, fora, polo) => cada(l => { const q = lado(l, P.ponto('coluna', lado(l, [5, -13.5-fora, l === 'E' ? 105 : 101]))); P.mao(l, q, polo, P.noPeito([0, 1, 0]), P.noPeito(lado(l, [-1, 0, .25])), { clav: 2 }).dedos(l, .1, .25); });
// t = 0 com a barriga cheia, t = 1 depois de soltar o ar
const AR = [[3.2, 0, 1, 'Solte o ar: a barriga desce'], [.8, 1, 1, 'Solte o ar: a barriga desce'], [2.8, 1, 0, 'Puxe o ar: a barriga sobe'], [.5, 0, 0, 'Puxe o ar: a barriga sobe']];

MOV['respiracao-deitado'] = { monta: colchao(-68, 90), ciclo: AR, giro: 72, cima: 20, marca: 'cabeca',
  // erro: só o peito enche e os ombros sobem
  pose(t, e = 0) { const ar = 1-t, P = new Pose().corpo(-90, { pesc: -6, cab: -4-12*e, em: [0, 0, 14.6] }); P.G.peito = X(-90+9*e*ar); cada(l => P.perna(l, lado(l, [14, -48, 11.5]), [.12, 0, 1])); maoNaBarriga(P, 7.5*ar*(1-e), [1, .1, -.55]); return P; } };

MOV['respiracao-sentado'] = { monta: banquinho, ciclo: AR, giro: 68, cima: 9, marca: 'peito',
  pose(t, e = 0) { const ar = 1-t, P = noBanco(-1-3*e*ar, { curva: -5*e*ar, cab: 3-8*e*ar }); maoNaBarriga(P, 7.5*ar*(1-e), [1, .5, -.6]); if (e) cada(l => { const h = lado(l, P.ponto('coluna', lado(l, [5, -13.5, l === 'E' ? 105 : 101]))); P.mao(l, h, [1, .5, -.6], P.noPeito([0, 1, 0]), P.noPeito(lado(l, [-1, 0, .25])), { clav: 2+12*ar }).dedos(l, .1, .25); }); pes(P, 15, -40, [.3, -1, .8]); return P; } };

MOV['assoalho-pelvico'] = { monta: banquinho, ciclo: [[1.2, 0, 1, 'Contraia soltando o ar'], [3, 1, 1, 'Segure e continue respirando'], [1.2, 1, 0, 'Solte tudo'], [2.2, 0, 0, 'Descanse']], giro: 56, cima: 11, marca: 'peito',
  // erro: prender o ar e subir os ombros
  pose(t, e = 0) { const P = noBanco(1-2*t-5*e*t, { curva: 4*(1-t)-6*e*t, cab: 4+2*t-10*e*t }); cada(l => P.mao(l, [13, -28, 61], [1, .5, .1], DESCE, FRENTE, { clav: 16*e*t }).dedos(l, .15+.7*e*t, .3)); pes(P, 15, -40, [.3, -1, .8]); return P; } };

// quatro apoios: joelhos no chão embaixo do quadril e mãos embaixo dos ombros
const apoiado = (q, c, p) => { const P = new Pose().corpo(86, { em: [0, 14, 50] }); P.G.quadril = X(q); P.G.coluna = X(c); P.G.peito = X(p); return P; };
const joelhoNoChao = (P, l, pe = 166) => { P.G['pe'+l] = X(pe); P.G['ponta'+l] = X(pe+12); P.perna(l, [12.5*sg(l), 48, 10.5], [0, -.8, -1]); };
const firma = P => { const s = P.junta('bracoE'); P.raiz[2] += 52.5-s[2]; return P; }; // o ombro fica sempre na mesma altura, para a mão não sair do chão

MOV['gato-camelo'] = { monta: colchao(-66, 82), ciclo: [[2.2, 0, 1, 'Solte o ar e arredonde as costas'], [.8, 1, 1, 'Solte o ar e arredonde as costas'], [2.2, 1, 0, 'Puxe o ar e desça a barriga'], [.8, 0, 0, 'Puxe o ar e desça a barriga']], giro: 82, cima: 10, marca: 'cabeca',
  // erro: mexer só o pescoço
  pose(t, e = 0) { const u = mi(-1, 1, t), k = u*(1-.9*e), P = apoiado(86-23*k, 86-7*k, 86+(k > 0 ? 24 : 16)*k); P.G.pescoco = X(86+38*u); P.G.cabeca = X(80+52*u+10*e*u); P.raiz[1] += 2*u; firma(P); cada(l => { joelhoNoChao(P, l); palmaNoChao(P, l, 18.5, -26, 6.4, [.4, 1, 0]); }); return P; } };

MOV['quatro-braco-perna'] = { monta: colchao(-70, 82), ciclo: doisLados('Estique braço e perna opostos', 'Volte ao meio'), giro: 74, cima: 13, marca: 'quadril', vaivem: 1,
  // erro: subir demais e afundar a lombar
  pose(t, e = 0) { const u = 2*t-1, P = apoiado(86-16*e*Math.abs(u), 86, 86+5*e*Math.abs(u)); P.G.pescoco = X(84-14*e*Math.abs(u)); P.G.cabeca = X(78-28*e*Math.abs(u)); firma(P);
    cada(l => { const perna = suave(l === 'E' ? u : -u, 0, 1), braco = suave(l === 'D' ? u : -u, 0, 1);
      if (perna < .02) joelhoNoChao(P, l); else { const h = P.junta('coxa'+l), a = -84+(84+4+24*e)*perna, F = [h[0]+1.5*sg(l), h[1]+mi(37, 77.5, perna), mi(10.5, h[2]+77.5*sen(24*e)+2, perna)]; P.G['pe'+l] = X(mi(166, 150, perna)); P.G['ponta'+l] = X(mi(178, 150, perna)); if (perna < 1) F[2] = Math.max(F[2], 10.5+10*Math.sin(Math.PI*perna)); P.perna(l, F, [0, mi(-.8, 0, perna), -1]); }
      if (braco < .02) palmaNoChao(P, l, 18.5, -26, 6.4, [.4, 1, 0]); else { const s = P.ombro(l), v = [mi(18.5*sg(l), 15*sg(l), braco), mi(-26, s[1]-46, braco), mi(6.4, s[2]+3+12*e, braco)+9*Math.sin(Math.PI*braco)]; P.mao(l, lado(l, v), [mi(.4, 1, braco), mi(1, 0, braco), mi(0, -.6, braco)], mx(DESCE, lado(l, DENTRO), braco), mx([-1, -.12, 0], SOBE, braco), { punho: true }).dedos(l, .06, .25); } }); return P; } };

// bola entre as costas e a parede
// do banco até ficar em pé: primeiro o tronco vai para a frente, depois as pernas esticam. Os pés não saem do lugar
MOV['levantar-sentar'] = { monta: banquinho, ciclo: [[1.8, 0, 1, 'Levante soltando o ar'], [.5, 1, 1, 'Levante soltando o ar'], [2.2, 1, 0, 'Sente devagar'], [.5, 0, 0, 'Sente devagar']], giro: 62, cima: 9, marca: 'perna',
  // erro: desabar no banco, com o tronco jogado para trás
  pose(t, e = 0) { const i = Math.sin(Math.PI*Math.min(1, t*1.15))*34, s = suave(t, .18, 1), P = new Pose().corpo(mi(2, 0, t)+i*(1-e)-20*e*(1-s), { curva: -5*i/34, pesc: -i*.12, cab: 3-i*.3, em: [0, mi(0, -25, s), mi(58, 92, s)] });
    cada(l => { P.perna(l, lado(l, [14, -27, 8.5]), [.16, -1, .3]); P.braco(l, [.12, mi(-.45, .02, s)-.5*i/34, -1], [mi(-.1, .04, s), mi(-1, -.12, s), mi(-.25, -1, s)], DENTRO, FRENTE).dedos(l, .15, .25); }); return P; } };

const RB = 17, PAREDE = 45;
const nasCostas = P => P.ponto('coluna', [0, 11, 110]);
MOV['agachamento-bola'] = { ciclo: [[2.2, 0, 1, RESP.desce], [.6, 1, 1, RESP.desce], [1.8, 1, 0, RESP.sobe], [.5, 0, 0, RESP.sobe]], giro: 76, cima: 8, marca: 'perna', cabe: [[0, PAREDE, 4, 4], [0, PAREDE, 150, 4]],
  monta(K) { K.bloco(92, 3, 172, [0, PAREDE+1.5, 86], 'quadro', { r: 1 }); K.bola = new THREE.Mesh(new THREE.SphereGeometry(RB, 40, 28), K.M.borda); K.grupo.add(K.bola); K.sombra([0, 26, 30], [0, 34, 30], 12); },
  // erro: os pés muito perto, e o joelho passa bem para a frente
  pose(t, e = 0) { const P = new Pose().corpo(2+3*t, { em: [0, 0, mi(90, 57, t)], cab: -2 }); P.raiz[1] += PAREDE-2*RB+4.5-nasCostas(P)[1]; cada(l => { P.perna(l, lado(l, [14, mi(-24, -6, e), 8.5]), [.08, -1, .3]); P.braco(l, [.2, -.25-.5*t, -1], [.1, -.55-.5*t, -1], DENTRO, FRENTE).dedos(l, .15, .2); }); return P; },
  move(K, P) { const c = nasCostas(P); K.bola.position.set(0, PAREDE-RB, c[2]); } };

MOV['alongamento-quadril'] = { monta: colchao(-70, 66), ciclo: segura('Leve o quadril para a frente', 'Volte devagar'), giro: 78, cima: 9, marca: 'peito',
  // erro: jogar o tronco para a frente
  pose(t, e = 0) { const ky = 6, a = mi(2, 24, t), P = new Pose().corpo(30*e*t, { curva: -3*(1-e), em: [0, ky-40*sen(a), 6.5+40*cos(a)+5] }); P.G.peE = X(160); P.G.pontaE = X(172); P.perna('E', [12, ky+38.5, 10], [0, -.3, -1]); P.perna('D', [-13, -44, 8.5], [.08, -1, .5]); const j = P.junta('pernaD'); cada(l => P.mao(l, lado(l, [sg(l)*4-13, j[1]+9, j[2]+(l === 'E' ? 10 : 9)]), [1, .4, -.1], DESCE, lado(l, [-1, -.6, 0])).dedos(l, .2, .3)); return P; } };

const cruzados = P => cada(l => { const q = lado(l, P.ponto('peito', lado(l, [-9, l === 'E' ? -19 : -23, l === 'E' ? 130 : 123]))); P.mao(l, q, nPeito(P, l, [.8, -.4, -.8]), nPeito(P, l, [0, 1, 0]), nPeito(P, l, [0, 0, 1]), { frente: 8 }).dedos(l, .2, .3); });
const nPeito = (P, l, v) => lado(l, mv(P.G.peito, lado(l, v)));
MOV['rotacao-sentado'] = { monta: banquinho, ciclo: doisLados('Gire soltando o ar', 'Volte ao meio puxando o ar'), giro: 22, cima: 20, marca: 'quadril', vaivem: 1,
  // erro: o quadril gira junto e o tronco cai para trás
  pose(t, e = 0) { const u = 2*t-1, g = 40*u, P = noBanco(0, { cab: 2 }); P.G.quadril = mm(Z(g*.7*e), X(0)); P.G.coluna = mm(Z(g*(.45+.3*e)), X(-10*e*Math.abs(u))); P.G.peito = mm(Z(g), X(-14*e*Math.abs(u))); P.G.pescoco = mm(Z(g*1.05), X(2)); P.G.cabeca = mm(Z(g*1.1), X(4)); cruzados(P); pes(P, 16, -40, [.3, -1, .8]); return P; } };

MOV['marcha-sentada'] = { monta: banquinho, ciclo: [[1.6, 0, .5, 'Suba um joelho de cada vez'], [1.6, .5, 1, 'Suba um joelho de cada vez']], giro: 58, cima: 11, marca: 'peito', metades: 1,
  // erro: jogar o tronco para trás para subir a perna
  pose(t, e = 0) { const u = Math.sin(2*Math.PI*(t%.5)), dLado = t < .5 ? 'D' : 'E', P = noBanco(-18*e*u, { cab: 2+10*e*u }); cada(l => { const h = l === dLado ? u : 0; P.G['pe'+l] = X(-6*h); P.perna(l, lado(l, [13, -39+3*h, 8.5+17*h]), [.15, -1, .8]); P.mao(l, [21, 2, 48], [1, .8, .1], DESCE, FRENTE, { punho: false }).dedos(l, .5, .5); }); return P; } };

// deitado de lado: cabeça para +y, rosto para -x, lado esquerdo em cima
const deLado = f => [0, 1, 0, -sen(f), 0, cos(f), cos(f), 0, sen(f)];
MOV.concha = { monta: K => { K.bloco(72, 180, 3, [-10, 6, 1.5], 'espuma', { r: 1.4 }); K.piso = 3.05; }, ciclo: ciclo('abre', 'fecha', 1.4, .5, 1.6), giro: 52, cima: 26, marca: 'quadril', lado: 'E',
  // erro: o quadril rola para trás junto com o joelho
  pose(t, e = 0) { const g = girar([0, 1, 0], -34*e*t), R = mm(g, deLado(0)), P = new Pose(); for (const o of ['quadril', 'coluna', 'peito']) P.G[o] = R; P.G.pescoco = mm(g, deLado(10)); P.G.cabeca = mm(g, deLado(12)); P.raiz = su([0, 12, 21.5], D.junta[D.ossos.indexOf('quadril')]);
    const hD = P.junta('coxaD'), hE = P.junta('coxaE'), F = [hD[0]-1, hD[1]-55, 9]; P.G.peD = deLado(0); P.perna('D', F, [1, 0, 0]);
    const FE = [F[0], F[1], F[2]+9], eixo = un(su(FE, hE)), perp = v => un(su(v, ve(eixo, v[0]*eixo[0]+v[1]*eixo[1]+v[2]*eixo[2]))), f = perp([-1, 0, 0]), c = perp([0, 0, 1]), a = mi(-9, 46, t); P.G.peE = deLado(-a*.5); P.perna('E', FE, so(ve(f, cos(a)), ve(c, sen(a))));
    P.braco('D', [.3, 1, .12], [.0, 1, .02], [1, 0, 0], [0, 0, 1], 6).dedos('D', .2, .3); const S = P.junta('bracoE'); P.mao('E', [-31, S[1]-16, 8.4], [-.4, -1, .6], DESCE, [0, 1, 0], { punho: true }).dedos('E', .08, .3); return P; } };
})();
