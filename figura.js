// Boneco 3D dos exercícios. O corpo, os músculos e os movimentos são feitos por código.
// Medidas em metros. x: lado (esquerda do corpo é +), y: altura, z: frente.
{
const T3 = window.THREE;
const V = (x = 0, y = 0, z = 0) => new T3.Vector3(x, y, z);
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);

const COR = { pele: '#eef1f8', musculo: '#d9e0ee', linha: '#a9b7d4', roupa: '#16235a', alvo: '#e8332c', apoio: '#f7a398' };
const OSSO = { coxa: .44, canela: .43, braco: .30, antebraco: .33 };

// ---------- formas do corpo: [posição, meia largura, meia profundidade, desvio para a frente]
const FORMA = {
  tronco: [[-.15, .02, .02, 0], [-.125, .105, .085, -.005], [-.07, .155, .115, -.01], [0, .163, .115, -.01], [.08, .148, .1, 0], [.17, .132, .09, .005], [.27, .15, .1, .01], [.36, .174, .113, .012], [.43, .178, .108, .005], [.475, .15, .09, -.004], [.515, .088, .068, -.006], [.56, .06, .06, .003], [.65, .056, .058, .014]],
  coxa: [[-.07, .001, .001, 0], [-.055, .055, .055, 0], [0, .088, .09, 0], [.08, .09, .094, .006], [.2, .079, .084, .009], [.32, .062, .066, .005], [.4, .053, .056, .002], [.44, .051, .054, .002], [.48, .038, .04, 0], [.495, .001, .001, 0]],
  canela: [[-.05, .001, .001, 0], [-.032, .04, .042, 0], [0, .049, .051, 0], [.06, .051, .054, -.008], [.13, .053, .058, -.018], [.22, .044, .047, -.012], [.32, .032, .036, -.004], [.4, .028, .031, 0], [.44, .028, .03, 0], [.47, .001, .001, 0]],
  braco: [[-.075, .001, .001, 0], [-.058, .046, .046, 0], [-.02, .066, .067, 0], [.03, .064, .066, 0], [.1, .05, .055, .002], [.17, .046, .052, .003], [.25, .038, .041, .001], [.3, .035, .036, 0], [.33, .026, .027, 0], [.345, .001, .001, 0]],
  antebraco: [[-.035, .001, .001, 0], [-.02, .029, .029, 0], [0, .036, .036, 0], [.05, .041, .038, .002], [.11, .037, .034, .002], [.19, .027, .025, 0], [.26, .021, .019, 0], [.31, .022, .018, 0], [.33, .001, .001, 0]]
};
const GROSSO = { tronco: [1.06, 1.04], coxa: [1.06, 1.06], canela: [1.14, 1.1], braco: [1.2, 1.18], antebraco: [1.2, 1.2] };
for (const k in GROSSO) FORMA[k] = FORMA[k].map(([y, a, b, c]) => [y, a * GROSSO[k][0], b * GROSSO[k][1], c]);
const perfil = (t, y) => {
  let i = 0; while (i < t.length - 2 && y > t[i + 1][0]) i++;
  const p = t[i], q = t[i + 1], o = t[i - 1] || p, r = t[i + 2] || q, h = q[0] - p[0], k = lim((y - p[0]) / h), k2 = k * k, k3 = k2 * k;
  return [1, 2, 3].map(c => {
    const m0 = (q[c] - o[c]) / (q[0] - o[0]) * h, m1 = (r[c] - p[c]) / (r[0] - p[0]) * h;
    return (2 * k3 - 3 * k2 + 1) * p[c] + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * q[c] + (k3 - k2) * m1;
  });
};
const sino = (v, m, s) => Math.exp(-((v - m) ** 2) / (2 * s * s));
// peito e glúteos saltam um pouco para fora
const relevo = (y, u) => {
  const f = Math.abs(u - .5), a = Math.min(u, 1 - u);
  return .017 * sino(y, .375, .045) * sino(f, .085, .05) + .034 * sino(y, -.045, .055) * sino(a, .085, .055) - .008 * sino(y, .3, .1) * sino(a, 0, .025);
};
const SEG = 44;
function malha(forma, aneis, material) {
  const t = FORMA[forma], y0 = t[0][0], y1 = t[t.length - 1][0], g = new T3.BufferGeometry(), n = (aneis + 1) * (SEG + 1);
  const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), base = [], idx = [];
  for (let i = 0; i <= aneis; i++) {
    const v = .5 - .5 * Math.cos(Math.PI * i / aneis), y = mix(y0, y1, v), [a, b, c] = perfil(t, y);
    for (let j = 0; j <= SEG; j++) {
      const u = j / SEG, f = 2 * Math.PI * u, r = forma === 'tronco' ? relevo(y, u) : 0, k = i * (SEG + 1) + j;
      const x = (Math.max(.0008, a) + r * .5) * Math.sin(f), z = c - (Math.max(.0008, b) + r) * Math.cos(f);
      base.push([x, y, z]); pos.set([x, y, z], k * 3); uv.set([u, v], k * 2);
      if (i < aneis && j < SEG) { const p = k, q = k + SEG + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
    }
  }
  g.setAttribute('position', new T3.BufferAttribute(pos, 3));
  g.setAttribute('uv', new T3.BufferAttribute(uv, 2));
  g.setIndex(idx); normais(g, aneis);
  const m = new T3.Mesh(g, material); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  m.userData = { base, aneis }; return m;
}
function normais(g, aneis) { // junta a emenda das costas, para a sombra não marcar uma linha
  g.computeVertexNormals(); const n = g.attributes.normal;
  for (let i = 0; i <= aneis; i++) {
    const a = i * (SEG + 1), b = a + SEG, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1;
    n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);
  }
}

// ---------- músculos pintados: c é o centro (0 costas, .5 frente); pontos [distância do centro, posição]
const M = {
  tronco: [
    { id: 'peito', c: .5, p: [[.008, .745], [.07, .765], [.15, .745], [.178, .69], [.15, .62], [.09, .575], [.03, .585], [.008, .625]] },
    { id: 'abdomen', c: .5, p: [[.006, .565], [.05, .56], [.062, .5], [.058, .4], [.045, .3], [.006, .27]] },
    { id: 'obliquo', c: .5, p: [[.075, .54], [.15, .56], [.19, .47], [.19, .36], [.13, .29], [.075, .33]] },
    { id: 'dorsal', c: 0, p: [[.012, .56], [.08, .67], [.17, .7], [.225, .66], [.2, .55], [.13, .42], [.05, .34], [.012, .36]] },
    { id: 'trapezio', c: 0, p: [[.004, .92], [.06, .88], [.13, .8], [.12, .755], [.06, .68], [.004, .54]] },
    { id: 'lombar', c: 0, p: [[.006, .4], [.035, .38], [.05, .32], [.045, .275], [.006, .27]] },
    { id: 'gluteo', c: 0, p: [[.008, .25], [.08, .265], [.17, .22], [.185, .14], [.13, .055], [.05, .035], [.008, .09]] }
  ],
  coxa: [
    { id: 'quadriceps', c: .5, p: [[.004, .14], [.1, .13], [.19, .24], [.2, .45], [.165, .66], [.1, .79], [.05, .8], [.004, .72]] },
    { id: 'posterior', c: 0, p: [[.006, .2], [.1, .2], [.17, .32], [.165, .55], [.12, .76], [.06, .8], [.006, .66]] },
    { id: 'gluteo', c: 0, p: [[-.02, .02], [.12, .03], [.17, .1], [.11, .17], [-.02, .18]] }
  ],
  canela: [{ id: 'panturrilha', c: 0, p: [[.006, .14], [.1, .13], [.18, .24], [.17, .4], [.1, .55], [.03, .57], [.006, .5]] }],
  braco: [
    { id: 'biceps', c: .5, p: [[-.02, .4], [.08, .42], [.14, .52], [.14, .7], [.09, .86], [-.02, .9]] },
    { id: 'triceps', c: 0, p: [[-.02, .36], [.1, .38], [.18, .5], [.17, .68], [.1, .8], [-.02, .84]] },
    { id: 'ombro', c: .25, p: [[-.2, .1], [0, .03], [.2, .1], [.19, .3], [.08, .46], [0, .54], [-.08, .46], [-.19, .3]], um: true },
    { id: 'ombro', c: .75, p: [[-.2, .1], [0, .03], [.2, .1], [.19, .3], [.08, .46], [0, .54], [-.08, .46], [-.19, .3]], um: true }
  ],
  antebraco: [{ id: 'antebraco', c: .5, p: [[.006, .14], [.1, .16], [.16, .3], [.12, .55], [.04, .74], [.006, .74]] }]
};
const ROUPA = { tronco: .275, coxa: .5 };
const TAM = 512;
function pintar(ctx, parte, alvo) {
  ctx.fillStyle = COR.pele; ctx.fillRect(0, 0, TAM, TAM);
  const desenha = m => {
    const n = alvo[m.id]; ctx.fillStyle = n === 1 ? COR.alvo : n ? COR.apoio : COR.musculo; ctx.strokeStyle = n === 1 ? '#a81712' : n ? '#d8736a' : COR.linha; ctx.lineWidth = 3;
    for (const lado of m.um ? [1] : [1, -1]) for (const volta of [-1, 0, 1]) {
      const q = m.p.map(([d, v]) => [(m.c + d * lado + volta) * TAM, v * TAM]), meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (q.every(a => a[0] < -40) || q.every(a => a[0] > TAM + 40)) continue;
      ctx.beginPath(); ctx.moveTo(...meio(q[q.length - 1], q[0]));
      q.forEach((a, i) => ctx.quadraticCurveTo(...a, ...meio(a, q[(i + 1) % q.length])));
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  };
  M[parte].filter(m => !alvo[m.id]).forEach(desenha);
  if (parte === 'tronco' && !alvo.abdomen) { ctx.strokeStyle = COR.linha; ctx.lineWidth = 3; for (const v of [.36, .43, .5]) { ctx.beginPath(); ctx.moveTo(.45 * TAM, v * TAM); ctx.lineTo(.55 * TAM, v * TAM); ctx.stroke(); } }
  if (ROUPA[parte]) { ctx.fillStyle = COR.roupa; ctx.fillRect(0, 0, TAM, ROUPA[parte] * TAM); }
  M[parte].filter(m => alvo[m.id]).forEach(desenha);
}

// ---------- movimentos. t: 0 início, 1 meio do movimento. e: 0 certo, 1 erro comum
const MOV = {
  // em pé, respirando: mostra os músculos do dia na tela inicial e nos exercícios que ainda não têm movimento
  parado: {
    alvo: {}, peca: '', giro: .36, dist: 3.86, olho: .9, alto: .1, largo: .56,
    ciclo: [[1.6, 0, 1, ''], [1.8, 1, 0, '']],
    pose: t => ({ quadril: V(0, .955, 0), p: .02, c: mix(.03, .005, t), h: -.02, pe: V(.125, .08, 0), abre: .3, joelho: V(.15, 0, 1), cotovelo: V(.25, .1, -1), sobe: .006 * t, angulo: mix(.25, .27, t) }),
    marca: q => q.costas
  },
  agachamento: {
    alvo: { quadriceps: 1, gluteo: 1, posterior: .5, lombar: .5 }, peca: 'barra', giro: .62, dist: 4.5, olho: .84,
    ciclo: [[2, 0, 1, 'Desça puxando o ar'], [.3, 1, 1, 'Desça puxando o ar'], [1.3, 1, 0, 'Suba soltando o ar'], [.5, 0, 0, 'Suba soltando o ar']],
    pose: (t, e) => ({ quadril: V(0, mix(.95, .53, t), mix(.03, -.22, t)), p: mix(.05, .68, t), c: mix(.04, .62, t), h: mix(0, .22, t), pe: V(.17, .08, 0), abre: .3, joelho: V(mix(.34, .3 - .48 * t, e), 0, 1), cotovelo: V(.1, -1, -.55), barraNasCostas: true, maoX: .36 }),
    marca: q => q.joelhoE
  },
  supino: {
    alvo: { peito: 1, triceps: .5, ombro: .5 }, peca: 'halter', banco: true, giro: .55, dist: 4, olho: .6, alto: .34,
    ciclo: [[1.9, 0, 1, 'Desça puxando o ar'], [.3, 1, 1, 'Desça puxando o ar'], [1.2, 1, 0, 'Empurre soltando o ar'], [.4, 0, 0, 'Empurre soltando o ar']],
    pose: (t, e) => ({ quadril: V(0, .5, .12), p: -Math.PI / 2, c: -Math.PI / 2, h: -Math.PI / 2, pe: V(.25, .08, .5), abre: .2, joelho: V(.25, 1, .35), cotovelo: V(mix(.75, 1, e), mix(-1, -.45, e), mix(.7, -.25, e)), mao: V(mix(.12, mix(.42, .53, e), t), mix(1.09, .63, t), mix(-.33, mix(-.22, -.36, e), t)), eixo: V(1, 0, mix(-.35, 0, e)) }),
    marca: q => q.cotoveloE
  },
  remada: {
    alvo: { dorsal: 1, trapezio: .5, biceps: .5 }, peca: 'barra', giro: 1.95, dist: 4.1, olho: .7, alto: .24,
    ciclo: [[1.1, 0, 1, 'Puxe soltando o ar'], [.35, 1, 1, 'Puxe soltando o ar'], [1.8, 1, 0, 'Desça puxando o ar'], [.35, 0, 0, 'Desça puxando o ar']],
    pose: (t, e) => ({ quadril: V(0, .87, -.27), p: mix(.95, .62, e), c: mix(.95, 1.5, e), h: mix(.72, 1.75, e), pe: V(.15, .08, 0), abre: .15, joelho: V(.12, 0, 1), cotovelo: V(.3, .35, -1), maoRemada: t, maoX: .27 }),
    marca: q => q.costas
  },
  elevacao: {
    alvo: { ombro: 1, trapezio: .5 }, peca: 'halter', giro: .35, dist: 4.5, olho: .86,
    ciclo: [[1.2, 0, 1, 'Suba soltando o ar'], [.35, 1, 1, 'Suba soltando o ar'], [1.8, 1, 0, 'Desça puxando o ar'], [.4, 0, 0, 'Desça puxando o ar']],
    pose: (t, e) => ({ quadril: V(0, .955, 0), p: mix(.03, -.14 * t, e), c: mix(.03, -.2 * t, e), h: 0, pe: V(.12, .08, 0), abre: .2, joelho: V(.15, 0, 1), cotovelo: V(0, .1, -1), sobe: .045 * t * e, angulo: mix(.14, mix(1.5, 2.25, e), t), eixo: V(0, 0, 1) }),
    marca: q => q.maoE
  }
};

function dobra(A, B, l1, l2, polo) { // duas partes ligadas: acha o joelho ou o cotovelo
  const eixo = B.clone().sub(A), d = lim(eixo.length(), Math.abs(l1 - l2) + .01, (l1 + l2) * .998); eixo.normalize();
  const h = polo.clone().addScaledVector(eixo, -polo.dot(eixo)).normalize(), a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  return { meio: A.clone().addScaledVector(eixo, a).addScaledVector(h, Math.sqrt(Math.max(0, l1 * l1 - a * a))), fim: A.clone().addScaledVector(eixo, d), n: eixo.clone().cross(h) };
}
const mat4 = new T3.Matrix4();
function apontar(m, A, B, n, sinal) {
  const y = B.clone().sub(A).normalize(), z = n.clone().cross(y).multiplyScalar(sinal).normalize(), x = y.clone().cross(z);
  m.position.copy(A); m.quaternion.setFromRotationMatrix(mat4.makeBasis(x, y, z));
}

window.criarFigura = function (canvas, aoMudar) {
  const render = new T3.WebGLRenderer({ canvas, alpha: true, antialias: true });
  render.shadowMap.enabled = true; render.shadowMap.type = T3.PCFShadowMap;
  const cena = new T3.Scene(), camera = new T3.PerspectiveCamera(28, 1, .1, 30);
  cena.add(new T3.HemisphereLight('#ffffff', '#4a68d8', 1.45));
  const sol = new T3.DirectionalLight('#ffffff', 2.5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5; sol.shadow.bias = -.0006; sol.shadow.normalBias = .02;
  Object.assign(sol.shadow.camera, { left: -1.5, right: 1.5, top: 1.7, bottom: -1.5, near: .5, far: 9 }); cena.add(sol, sol.target);

  const mats = {}, telas = {}, pisca = { value: 1 };
  for (const k in FORMA) {
    const c = document.createElement('canvas'); c.width = c.height = TAM; const tx = new T3.CanvasTexture(c);
    tx.flipY = false; tx.colorSpace = T3.SRGBColorSpace; tx.wrapS = T3.RepeatWrapping; tx.anisotropy = 4;
    telas[k] = [c.getContext('2d'), tx]; mats[k] = new T3.MeshStandardMaterial({ map: tx, roughness: .72 });
    // a mesma pele sem nada pintado: o músculo pisca indo de uma para a outra, sem repintar
    const c2 = document.createElement('canvas'); c2.width = c2.height = TAM; pintar(c2.getContext('2d'), k, {});
    const limpa = new T3.CanvasTexture(c2); limpa.flipY = false; limpa.colorSpace = T3.SRGBColorSpace; limpa.wrapS = T3.RepeatWrapping;
    mats[k].onBeforeCompile = sh => {
      sh.uniforms.limpa = { value: limpa }; sh.uniforms.pisca = pisca;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D limpa; uniform float pisca;').replace('#include <map_fragment>', 'diffuseColor *= mix(texture2D(limpa, vMapUv), texture2D(map, vMapUv), pisca);');
    };
  }
  const liso = (cor, r = .6, me = 0) => new T3.MeshStandardMaterial({ color: cor, roughness: r, metalness: me });
  const pele = liso(COR.pele, .72), tinta = liso('#10193f', .6), aco = liso('#c9d1e0', .35, .5);
  const add = (geo, mt, pai = cena) => { const m = new T3.Mesh(geo, mt); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };

  const tronco = malha('tronco', 46, mats.tronco); cena.add(tronco);
  const cabeca = new T3.Group(); cena.add(cabeca);
  const cranio = new T3.SphereGeometry(1, 40, 32), cp = cranio.attributes.position; // afina para o queixo
  for (let i = 0; i < cp.count; i++) { const y = cp.getY(i), b = Math.max(0, -y), f = 1 - .3 * b * b; cp.setXYZ(i, cp.getX(i) * .08 * f, y * .116, cp.getZ(i) * .096 * (1 - .24 * b * b) + .022 * b); }
  cranio.computeVertexNormals(); add(cranio, pele, cabeca);
  const lados = [1, -1].map(s => {
    const o = { s };
    for (const k of ['coxa', 'canela', 'braco', 'antebraco']) cena.add(o[k] = malha(k, 30, mats[k]));
    o.pe = new T3.Group(); cena.add(o.pe);
    const pe = add(new T3.CapsuleGeometry(.05, .15, 8, 18), tinta, o.pe); pe.rotation.x = Math.PI / 2; pe.scale.set(1, 1, .84); pe.position.set(0, -.038, .055);
    o.mao = add(new T3.SphereGeometry(1, 18, 14), pele); o.mao.scale.set(.041, .047, .041);
    return o;
  });
  const cil = (r, l, mt, pai, n = 40) => { const m = add(new T3.CylinderGeometry(r, r, l, n), mt, pai); m.rotation.z = Math.PI / 2; return m; };
  const barra = new T3.Group(), discos = new T3.Group(); cil(.0135, 1.72, aco, barra, 16); [-1, 1].forEach(s => { cil(.024, .02, aco, barra, 20).position.x = s * .6; }); barra.add(discos); cena.add(barra);
  const halteres = [0, 1].map(() => { const g = new T3.Group(); cil(.014, .16, aco, g, 14); [-1, 1].forEach(s => { const c = cil(1, 1, tinta, g, 8); c.position.x = s * .092; c.name = 'peso'; }); cena.add(g); return g; });
  const banco = new T3.Group(); cena.add(banco);
  add(new T3.BoxGeometry(.29, .07, 1.22), tinta, banco).position.set(0, .35, -.3);
  [[-.75], [.16]].forEach(([z]) => { add(new T3.BoxGeometry(.05, .32, .05), aco, banco).position.set(0, .16, z); add(new T3.BoxGeometry(.4, .035, .06), aco, banco).position.set(0, .018, z); });
  const piso = add(new T3.CircleGeometry(1.25, 72), new T3.MeshBasicMaterial({ color: '#1a3bb8' })); piso.rotation.x = -Math.PI / 2; piso.position.y = -.004; piso.castShadow = piso.receiveShadow = false;
  const sombra = add(new T3.CircleGeometry(1.25, 72), new T3.ShadowMaterial({ color: '#06103d', opacity: .42 })); sombra.rotation.x = -Math.PI / 2; sombra.castShadow = false;

  let mov = MOV.agachamento, tempo = 0, erro = 0, querErro = 0, giro = .62, querGiro = .62, dist = 5.3, olho = .86, alto = .15, folga = 0, recuo = 1, tocando = true, atual = null, fase = '', pontos = {}, vivo = true, preso = false, parado = false, piscando = false, relogioPisca = 0, viradas = null, pintado = '', girar = true;

  const coluna = (q, passos = 60) => { // curva da coluna, do quadril ao pescoço
    const y0 = -.15, y1 = .65, h = (y1 - y0) / passos, pts = [];
    const ang = s => s < .48 ? mix(q.p, q.c, suave(lim((s - .02) / .34))) : mix(q.c, q.h, suave(lim((s - .48) / .12)));
    let i0 = Math.round(-y0 / h), y = 0, z = 0; pts[i0] = [0, 0, q.p];
    for (let i = i0 + 1; i <= passos; i++) { const a = ang(y0 + (i - .5) * h); y += Math.cos(a) * h; z += Math.sin(a) * h; pts[i] = [y, z, ang(y0 + i * h)]; }
    y = z = 0; for (let i = i0 - 1; i >= 0; i--) { y -= Math.cos(q.p) * h; z -= Math.sin(q.p) * h; pts[i] = [y, z, q.p]; }
    return s => { const f = lim((s - y0) / h, 0, passos - .0001), i = f | 0, k = f - i, a = pts[i], b = pts[i + 1]; return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; };
  };

  function posar(t, e) {
    const q = mov.pose(t, e), col = coluna(q);
    const ponto = (x, s, z) => { const [cy, cz, a] = col(s); return V(q.quadril.x + x, q.quadril.y + cy - z * Math.sin(a), q.quadril.z + cz + z * Math.cos(a)); };
    const g = tronco.geometry, pos = g.attributes.position, { base, aneis } = tronco.userData;
    for (let i = 0; i <= aneis; i++) {
      const [cy, cz, a] = col(base[i * (SEG + 1)][1]), sa = Math.sin(a), ca = Math.cos(a);
      for (let j = 0; j <= SEG; j++) { const k = i * (SEG + 1) + j, b = base[k]; pos.setXYZ(k, q.quadril.x + b[0], q.quadril.y + cy - b[2] * sa, q.quadril.z + cz + b[2] * ca); }
    }
    pos.needsUpdate = true; normais(g, aneis);
    const topo = ponto(0, .65, .014); cabeca.position.set(topo.x, topo.y + .06 * Math.cos(q.h) - .012 * Math.sin(q.h), topo.z + .06 * Math.sin(q.h) + .012 * Math.cos(q.h)); cabeca.rotation.x = q.h;
    const eixoBarra = q.barraNasCostas ? ponto(0, .468, -.112) : q.maoRemada != null ? (() => { const o = ponto(0, .44, 0), baixo = V(0, o.y - .585, o.z + .02), cima = ponto(0, .15, .13); return baixo.lerp(cima, t).add(V(0, 0, .05 * Math.sin(Math.PI * t))); })() : null;
    for (const o of lados) {
      const s = o.s, lado = v => V(v.x * s, v.y, v.z);
      const hip = ponto(.092 * s, -.03, 0), perna = dobra(hip, lado(q.pe), OSSO.coxa, OSSO.canela, lado(q.joelho));
      apontar(o.coxa, hip, perna.meio, perna.n, 1); apontar(o.canela, perna.meio, perna.fim, perna.n, 1);
      o.pe.position.copy(perna.fim); o.pe.rotation.y = q.abre * s;
      const omb = ponto(.186 * s, .437, 0); omb.y += q.sobe || 0;
      const alvo = eixoBarra ? V(q.maoX * s, eixoBarra.y, eixoBarra.z) : q.angulo != null ? V(omb.x + s * .605 * Math.sin(q.angulo), omb.y - .605 * Math.cos(q.angulo), omb.z + .07) : lado(q.mao);
      const br = dobra(omb, alvo, OSSO.braco, OSSO.antebraco, lado(q.cotovelo));
      apontar(o.braco, omb, br.meio, br.n, -1); apontar(o.antebraco, br.meio, br.fim, br.n, -1); o.mao.position.copy(br.fim); o.mao.quaternion.copy(o.antebraco.quaternion);
      const h = halteres[s > 0 ? 0 : 1]; h.position.copy(br.fim); if (q.eixo) h.quaternion.setFromUnitVectors(V(1, 0, 0), lado(q.eixo).multiplyScalar(s).normalize());
      if (s > 0) pontos = { joelhoE: perna.meio, cotoveloE: br.meio, maoE: br.fim, costas: ponto(0, .3, -.12) };
    }
    if (eixoBarra) barra.position.copy(eixoBarra);
  }

  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    render.setPixelRatio(Math.min(2, devicePixelRatio || 1)); render.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  function quadro(dt, quieto) {
    if (tocando) tempo += dt;
    if (piscando && dt) { // acende rápido, fica aceso e apaga devagar; a cada quatro piscadas vira, se tem músculo dos dois lados
      relogioPisca += dt; const f = relogioPisca % 1.3 / 1.3; pisca.value = .14 + .86 * suave(f < .3 ? f / .3 : f < .55 ? 1 : 1 - (f - .55) / .45);
      if (viradas && !preso) { const v = viradas[Math.floor(relogioPisca / 5.2) % 2]; if (v !== viradas.agora) { viradas.agora = v; api.ver(v); } }
    }
    const k = 1 - Math.exp(-dt * 7); erro = mix(erro, querErro, k); if (Math.abs(erro - querErro) < .002) erro = querErro; if (!preso) giro = mix(giro, querGiro, k); dist = mix(dist, mov.dist, k); olho = mix(olho, mov.olho, k); alto = mix(alto, mov.alto || .15, k);
    const total = mov.ciclo.reduce((s, c) => s + c[0], 0); let r = tempo % total, t = 0, f = '';
    for (const [d, a, b, txt] of mov.ciclo) { if (r <= d) { t = mix(a, b, suave(r / d)); f = txt; break; } r -= d; }
    posar(t, erro);
    const hp = canvas.clientHeight; recuo = mix(recuo, folga ? lim(.66 * hp / Math.max(1, hp - folga), 1, 1.5) : 1, dt ? k : 1); // deixa espaço para os botões do palco
    const D = dist * recuo * Math.max(1, (mov.largo || 1.02) / camera.aspect), alt = olho + D * alto;
    camera.position.set(Math.sin(giro) * D, alt, Math.cos(giro) * D); camera.lookAt(0, olho, 0);
    sol.position.set(Math.sin(giro - .7) * 3, 3.6, Math.cos(giro - .7) * 3);
    render.render(cena, camera);
    if (quieto) return;
    const m = mov.marca(pontos).clone().project(camera);
    aoMudar({ fase: f, trocou: f !== fase, erro: querErro, x: (m.x + 1) / 2, y: (1 - m.y) / 2 }); fase = f;
  }
  let antes = 0;
  function laco(agora) { if (!vivo) return; requestAnimationFrame(laco); const dt = Math.min(.05, (agora - antes) / 1000); antes = agora; if (!document.hidden && !parado) quadro(dt); }

  let x0 = 0, g0 = 0;
  canvas.addEventListener('pointerdown', ev => { if (preso || !girar) return; preso = ev.pointerId; x0 = ev.clientX; g0 = giro; canvas.setPointerCapture(ev.pointerId); });
  canvas.addEventListener('pointermove', ev => { if (preso === ev.pointerId) giro = querGiro = g0 - (ev.clientX - x0) * .011; });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, ev => { if (preso === ev.pointerId) preso = false; });
  const obs = new ResizeObserver(() => { medir(); if (atual && !parado && canvas.clientWidth) quadro(0, true); }); obs.observe(canvas); medir();

  const PLACA = [[25, .225, .036, '#e0322c'], [20, .225, .032, '#4f86ff'], [15, .2, .03, '#ffce1f'], [10, .165, .028, '#28b463'], [5, .115, .024, '#f4f6fb'], [2.5, .095, .018, '#e0322c'], [1.25, .078, .015, '#c9d1e0']];
  const api = {
    // o que mostrar. c: { id, kg, alvo, giros, pisca, folga }. id sem movimento usa o boneco em pé com o alvo pintado
    usar(c) {
      mov = MOV[c.id] || Object.assign(MOV.parado, { alvo: c.alvo || {} }); atual = c; tempo = relogioPisca = 0; querErro = erro = 0; folga = c.folga || 0;
      const g = c.giros || [mov.giro]; giro = querGiro = g[0]; viradas = c.pisca && g[1] != null ? Object.assign([...g], { agora: g[0] }) : null;
      dist = mov.dist; olho = mov.olho; alto = mov.alto || .15; recuo = folga ? lim(.66 * canvas.clientHeight / Math.max(1, canvas.clientHeight - folga), 1, 1.5) : 1; piscando = !!c.pisca; pisca.value = 1;
      const chave = JSON.stringify(mov.alvo); if (chave !== pintado) { pintado = chave; for (const k in telas) { pintar(telas[k][0], k, mov.alvo); telas[k][1].needsUpdate = true; } }
      barra.visible = mov.peca === 'barra'; halteres.forEach(h => { h.visible = mov.peca === 'halter'; }); banco.visible = !!mov.banco; api.carga(c.kg || 0);
      if (canvas.clientWidth) { medir(); quadro(0, true); }
    },
    // uma cópia parada do que está na tela agora, para a página que sai enquanto o dedo arrasta
    copiar() { const f = document.createElement('canvas'); quadro(0, true); f.width = canvas.width; f.height = canvas.height; f.getContext('2d').drawImage(canvas, 0, 0); return f; },
    tem: id => id !== 'parado' && !!MOV[id],
    girar(v) { girar = v; },
    virar() { viradas = null; api.ver(querGiro + Math.PI); },
    carga(kg) {
      if (atual) atual.kg = kg;
      while (discos.children.length) { const c = discos.children[0]; discos.remove(c); c.geometry.dispose(); c.material.dispose(); }
      let x = .615; for (const p of api.anilhas(kg)) { const a = PLACA.find(q => q[0] === p); for (const s of [-1, 1]) cil(a[1], a[2], liso(a[3], .55), discos, 48).position.x = s * (x + a[2] / 2); x += a[2] + .003; }
      const r = lim(.036 + kg * .0011, .036, .075), l = lim(.04 + kg * .0012, .04, .085);
      halteres.forEach(h => h.children.forEach(c => { if (c.name === 'peso') { c.scale.set(r, l, r); c.position.x = Math.sign(c.position.x) * (.052 + l / 2); } }));
    },
    anilhas(kg) { let r = (kg - 20) / 2; const l = []; for (const [p] of PLACA) while (r >= p - .001 && l.length < 7) { l.push(p); r -= p; } return l; },
    erro(v) { querErro = v ? 1 : 0; },
    ver(a) { const v = a - giro; querGiro = giro + Math.atan2(Math.sin(v), Math.cos(v)); },
    folga(v) { folga = v; },
    tocar(v) { tocando = v; },
    parar(v) { parado = v; },
    // só para os testes: desenha um instante exato
    foto(t, e, g) { tempo = 0; const c = mov.ciclo; mov = { ...mov, ciclo: [[1, t, t, c[0][3]]] }; erro = querErro = e; if (g != null) giro = querGiro = g; dist = mov.dist; olho = mov.olho; alto = mov.alto || .15; quadro(0); }
  };
  requestAnimationFrame(t => { antes = t; laco(t); });
  return api;
};
}
