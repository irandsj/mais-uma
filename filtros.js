// Os filtros da foto: luz, cor e definição, ponto a ponto. Não usa o filter do canvas, que o iPhone mais antigo não tem.
// A definição só realça a luz e a sombra que já estão na foto. Nada muda de forma, e a cor da pele fica com cara de pele.
{
const Z = MU.cartaz, lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const PR = .299, PG = .587, PB = .114;

// ---------- as receitas
// tom: a curva da luz, de 0 a 1 · def: quanto a definição cresce (1 = igual) · sat: cor de tudo · pele: cor da pele
// escuros, claros, meios: um tom por cima das sombras, das luzes e do meio [cor, força] · bronze: o tom só na pele
// pb: preto e branco, com quanto cada cor pesa · luz: quanto a foto escura ou clara demais é acertada antes
// vin: beirada escura · grao: grão de filme. "marca" no lugar da cor é a cor do personal
Z.FILTROS = {
  clarear: ['Clarear', { tom: [[0, .02], [.25, .32], [.5, .6], [.75, .82], [1, 1]], def: 1.15, sat: 1.04, luz: .75 }],
  definido: ['Definido', { tom: [[0, 0], [.22, .165], [.5, .485], [.78, .79], [1, .97]], def: 2.1, sat: .9, pele: .97, luz: .45, vin: .16 }],
  noir: ['Noir', { tom: [[0, 0], [.25, .115], [.5, .375], [.75, .69], [1, .94]], def: 1.9, sat: .4, pele: .8, luz: .62, escuros: ['#27313a', .1], vin: .38, grao: .1 }],
  bronze: ['Bronze', { tom: [[0, .005], [.25, .16], [.5, .43], [.75, .73], [1, .96]], def: 1.75, sat: .78, pele: 1.18, luz: .4, bronze: ['#b5651d', .1], escuros: ['#3a2412', .12], claros: ['#ffd9a0', .1], vin: .28 }],
  cinema: ['Cinema', { tom: [[0, .01], [.25, .17], [.5, .47], [.75, .79], [1, .97]], def: 1.45, sat: .82, pele: 1.12, luz: .4, escuros: ['#0b4a5c', .26], claros: ['#ffc58a', .16], vin: .26 }],
  pb: ['P&B forte', { pb: [.24, .58, .18], tom: [[0, 0], [.25, .13], [.5, .47], [.75, .82], [1, 1]], def: 2, luz: .6, vin: .24, grao: .1 }],
  raiz: ['Raiz', { tom: [[0, .055], [.25, .19], [.5, .45], [.75, .74], [1, .92]], def: 1.55, sat: .62, pele: .86, luz: .35, escuros: ['#1f4a2c', .3], meios: ['#5d7a3a', .07], claros: ['#f0eab0', .14], vin: .34, grao: .26 }],
  bruto: ['Bruto', { tom: [[0, .01], [.25, .215], [.5, .47], [.75, .71], [1, .93]], def: 2.75, sat: .5, pele: .72, luz: .5, vin: .36, grao: .12 }],
  sombra: ['Sombra', { tom: [[0, 0], [.2, .06], [.4, .245], [.6, .56], [.8, .875], [1, 1]], def: 1.55, sat: .84, pele: .98, luz: .75, vin: .3 }],
  gelo: ['Gelo', { tom: [[0, .015], [.25, .19], [.5, .49], [.75, .8], [1, .99]], def: 1.6, sat: .5, pele: .74, luz: .4, escuros: ['#12395f', .24], meios: ['#5f8fb8', .1], claros: ['#dcefff', .14], vin: .22 }],
  furia: ['Fúria', { tom: [[0, 0], [.25, .12], [.5, .41], [.75, .75], [1, .97]], def: 1.75, sat: .4, pele: .86, luz: .55, escuros: ['#7a0c12', .36], claros: ['#ffd2c0', .1], vin: .5 }],
  fosco: ['Fosco', { tom: [[0, .12], [.25, .24], [.5, .47], [.75, .7], [1, .9]], def: 1.45, sat: .62, pele: .82, luz: .35, vin: .12 }],
  noite: ['Madrugada', { tom: [[0, .01], [.25, .125], [.5, .38], [.75, .71], [1, .96]], def: 1.6, sat: .6, pele: .92, luz: .6, escuros: ['#1b1f66', .34], meios: ['#4a3f8f', .06], claros: ['#ffd3b0', .12], vin: .46, grao: .08 }],
  dourado: ['Dourado', { tom: [[0, .03], [.25, .23], [.5, .53], [.75, .81], [1, .99]], def: 1.3, sat: .84, pele: .98, luz: .5, meios: ['#c98a2e', .12], claros: ['#ffd27a', .25], escuros: ['#4a2a18', .12], vin: .14 }],
  areia: ['Areia', { tom: [[0, .06], [.25, .28], [.5, .56], [.75, .81], [1, .97]], def: 1.3, sat: .42, pele: .8, luz: .5, meios: ['#b08d62', .16], claros: ['#f0d9b4', .22], escuros: ['#43372a', .12], vin: .08 }],
  filme: ['Anos 90', { tom: [[0, .09], [.25, .255], [.5, .53], [.75, .79], [1, .95]], def: 1.3, sat: .82, pele: .92, luz: .45, escuros: ['#4b2a5a', .2], meios: ['#c07a5a', .06], claros: ['#fff0b8', .2], vin: .16, grao: .24 }],
  vivo: ['Vivo', { tom: [[0, 0], [.25, .225], [.5, .52], [.75, .81], [1, 1]], def: 1.5, sat: 1.6, pele: 1.14, luz: .55 }],
  limpo: ['Limpo', { tom: [[0, .035], [.25, .36], [.5, .66], [.75, .885], [1, 1]], def: 1.3, sat: .84, pele: .95, luz: .65, claros: ['#e4efff', .06] }],
  prata: ['P&B suave', { pb: [.34, .5, .16], tom: [[0, .1], [.25, .26], [.5, .52], [.75, .76], [1, .94]], def: 1.45, luz: .5, grao: .14, vin: .1 }],
  sepia: ['Ferrugem', { pb: [.28, .56, .16], tom: [[0, .02], [.25, .16], [.5, .45], [.75, .77], [1, .96]], def: 1.7, luz: .5, escuros: ['#5a2408', .3], meios: ['#b5602a', .2], claros: ['#ffe0b8', .2], vin: .32, grao: .14 }],
  cor: ['Na cor', { pb: [.28, .56, .16], tom: [[0, .02], [.25, .17], [.5, .45], [.75, .77], [1, .97]], def: 1.7, luz: .5, escuros: ['marca', .24], meios: ['marca', .15], claros: ['marca', .03], vin: .26 }],
};
// nomes de filtro de antes: quem escolheu um deles continua com um parecido
const VELHOS = { pb: 'pb', escura: 'noir', cor: 'cor', quente: 'bronze', forte: 'definido', antiga: 'raiz' };
Z.filtroNovo = e => { if (e && VELHOS[e.efeito]) { e.filtro = VELHOS[e.efeito]; e.forca = 1; e.efeito = ''; } return e; };

// ---------- preparar uma receita: tudo o que dá para calcular antes vira tabela
const N = 1024;
// uma curva lisa que passa pelos pontos e nunca volta para trás
function curva(p) {
  const n = p.length, m = Array(n), s = [], o = new Float32Array(N + 1); for (let i = 0; i < n - 1; i++) s[i] = (p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]);
  m[0] = s[0]; m[n - 1] = s[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : 2 / (1 / s[i - 1] + 1 / s[i]);
  for (let k = 0, i = 0; k <= N; k++) { const x = k / N; while (i < n - 2 && x > p[i + 1][0]) i++; const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, a = t * t, b = a * t; o[k] = (2 * b - 3 * a + 1) * p[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * p[i + 1][1] + (b - a) * h * m[i + 1]; }
  return o;
}
const cru = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// o tom de uma cor sem o claro e escuro dela, para tingir sem mexer na luz
const tom = ([h, f], marca) => { const [r, g, b] = cru(h === 'marca' ? marca : h), l = r * PR + g * PG + b * PB, k = h === 'marca' ? f * 1.5 / Math.max(.45, Math.max(r, g, b) - Math.min(r, g, b)) : f * 2.2; return [(r - l) * k, (g - l) * k, (b - l) * k]; };
const prontas = new Map();
function receita(id, marca) {
  const R = Z.FILTROS[id][1], daMarca = [R.escuros, R.meios, R.claros].some(x => x?.[0] === 'marca'), chave = daMarca ? id + marca : id; if (prontas.has(chave)) return prontas.get(chave);
  const T = [0, 1, 2].map(() => new Float32Array(N + 1)), e = R.escuros && tom(R.escuros, marca), m = R.meios && tom(R.meios, marca), l = R.claros && tom(R.claros, marca);
  for (let k = 0; k <= N; k++) { const x = k / N, we = Math.pow(1 - x, 2) * Math.min(1, .35 + x * 5), wm = 4 * x * (1 - x), wl = x * x * Math.min(1, (1.08 - x) * 4); for (let c = 0; c < 3; c++) T[c][k] = (e ? e[c] * we : 0) + (m ? m[c] * wm : 0) + (l ? l[c] * wl : 0); }
  const r = { R, T, curva: curva(R.tom), pele: R.bronze ? tom(R.bronze, marca) : [0, 0, 0], chave }; prontas.set(chave, r); return r;
}

// ---------- a forma da luz, num mapa pequeno que respeita as bordas: assim a definição não deixa auréola em volta do corpo
function janela(v, w, h, r) { // média numa janela, somando só o que entra e o que sai
  const t = new Float32Array(v.length), o = new Float32Array(v.length);
  for (let y = 0; y < h; y++) { let s = 0, n = 0; for (let x = 0; x < Math.min(r, w); x++) { s += v[y * w + x]; n++; } for (let x = 0; x < w; x++) { if (x + r < w) { s += v[y * w + x + r]; n++; } if (x - r - 1 >= 0) { s -= v[y * w + x - r - 1]; n--; } t[y * w + x] = s / n; } }
  for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let y = 0; y < Math.min(r, h); y++) { s += t[y * w + x]; n++; } for (let y = 0; y < h; y++) { if (y + r < h) { s += t[(y + r) * w + x]; n++; } if (y - r - 1 >= 0) { s -= t[(y - r - 1) * w + x]; n--; } o[y * w + x] = s / n; } }
  return o;
}
const papel = (w, h) => { const t = document.createElement('canvas'); t.width = Math.max(1, Math.round(w)); t.height = Math.max(1, Math.round(h)); return t; };
const mapas = new WeakMap();
function mapa(foto, pesos) {
  const chave = pesos.join(), da = mapas.get(foto) || {}; if (da[chave]) return da[chave]; mapas.set(foto, da);
  const q = Math.min(1, 256 / Math.max(foto.width, foto.height)); let de = foto; while (de.width * .5 > foto.width * q * 1.01 && de.width > 4) { const m = papel(de.width / 2, de.height / 2); m.getContext('2d').drawImage(de, 0, 0, m.width, m.height); de = m; } // de metade em metade, para o mapa não pegar ruído
  const t = papel(foto.width * q, foto.height * q), w = t.width, h = t.height, g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(de, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, n = w * h, L = new Float32Array(n), Q = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = (d[i * 4] * pesos[0] + d[i * 4 + 1] * pesos[1] + d[i * 4 + 2] * pesos[2]) / 255; Q[i] = L[i] * L[i]; }
  const r = Math.max(2, Math.round(Math.max(w, h) * .036)), M = janela(L, w, h, r), S = janela(Q, w, h, r), a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = Math.max(0, S[i] - M[i] * M[i]); a[i] = v / (v + .016); b[i] = M[i] * (1 - a[i]); }
  // a luz do meio da foto, onde a pessoa está: serve para acertar a foto escura ou clara demais
  const meio = []; for (let y = Math.floor(h * .12); y < h * .8; y++) for (let x = Math.floor(w * .2); x < w * .8; x++) meio.push(L[y * w + x]); meio.sort((p, k) => p - k);
  return da[chave] = { w, h, a: janela(a, w, h, r), b: janela(b, w, h, r), centro: meio[meio.length >> 1] || .5 };
}

// ---------- foto escura é clareada antes do filtro, senão ele só escurece mais
const claras = new WeakMap();
function clara(foto) {
  let c = claras.get(foto); if (c) return c; const meio = mapa(foto, [PR, PG, PB]).centro; if (meio >= .34) return foto;
  const q = Math.min(1, X1 / Math.max(foto.width, foto.height)); c = papel(foto.width * q, foto.height * q); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(foto, 0, 0, c.width, c.height);
  const gama = lim(Math.log(.42) / Math.log(Math.max(meio, .06)), .5, 1), F = new Float32Array(256); for (let k = 0; k < 256; k++) { const x = Math.max(k, 6) / 255; F[k] = Math.min(3.2, Math.pow(x, gama) / x); }
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) { const k = F[(d[i] * PR + d[i + 1] * PG + d[i + 2] * PB) | 0]; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; }
  g.putImageData(im, 0, 0); c.escura = true; claras.set(foto, c); return c;
}

// ---------- revelar: devolve a foto inteira com o filtro
const ruido = new Float32Array(4096); for (let i = 0, s = 11; i < 4096; i++) { s = (s * 16807) % 2147483647; ruido[i] = (s % 1000) / 1000; }
const X0 = 2, X1 = 1920; // o lado maior da foto pronta: é o que a imagem usa
function revelar(original, id, marca) {
  const foto = clara(original), { R, T, curva: C, pele: P } = receita(id, marca), q = Math.min(1, X1 / Math.max(foto.width, foto.height)), t = papel(foto.width * q, foto.height * q), w = t.width, h = t.height, g = t.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(foto, 0, 0, w, h); const im = g.getImageData(0, 0, w, h), d = im.data, pesos = R.pb || [PR, PG, PB], [pr, pg, pb] = pesos, m = mapa(foto, pesos);
  // acerta a luz antes: metade do caminho até uma foto bem exposta, para o mesmo filtro servir em foto escura e em foto clara
  const alvo = Math.pow(.44, 1), cen = lim(m.centro, .08, .85), gama = lim(1 + (Math.log(alvo) / Math.log(cen) - 1) * (R.luz || 0), .62, 1.5), LUZ = new Float32Array(N + 1); for (let k = 0; k <= N; k++) LUZ[k] = C[Math.round(lim(Math.pow(k / N, gama)) * N)];
  const def = R.def || 1, sat = R.sat ?? 1, sp = R.pele ?? sat, mono = !!R.pb, tem = !mono, [T0, T1, T2] = T;
  const ix = new Int32Array(w), fx = new Float32Array(w); for (let x = 0; x < w; x++) { const u = lim((x + .5) * m.w / w - .5, 0, m.w - 1.001); ix[x] = u | 0; fx[x] = u - (u | 0); }
  const la = new Float32Array(m.w), lb = new Float32Array(m.w);
  for (let y = 0, i = 0; y < h; y++) {
    const v = lim((y + .5) * m.h / h - .5, 0, Math.max(0, m.h - 1.001)), j = v | 0, f = v - j, l0 = j * m.w, l1 = Math.min(m.h - 1, j + 1) * m.w; for (let x = 0; x < m.w; x++) { la[x] = m.a[l0 + x] + (m.a[l1 + x] - m.a[l0 + x]) * f; lb[x] = m.b[l0 + x] + (m.b[l1 + x] - m.b[l0 + x]) * f; }
    for (let x = 0; x < w; x++, i += 4) {
      const r = d[i] / 255, e = d[i + 1] / 255, b = d[i + 2] / 255, L = r * pr + e * pg + b * pb, k = ix[x], z = fx[x], k1 = k + 1 < m.w ? k + 1 : k;
      const B = lim((la[k] + (la[k1] - la[k]) * z) * L + lb[k] + (lb[k1] - lb[k]) * z), D = L - B, tb = LUZ[(B * N) | 0], aD = D < 0 ? -D : D;
      // nas sombras a definição acompanha a luz, o que é pequeno demais é ruído, não músculo, e escurece menos do que clareia, para o olho não afundar
      let prop = (tb + .06) / (B + .06); if (prop > 1.5) prop = 1.5; const ganho = 1 + (def - 1) * (aD < .03 ? .35 + aD * 21.6 : 1) * (D < 0 ? .76 : 1); let Y = tb + D * ganho * prop; if (Y < 0) Y = 0; else if (Y > 1) Y = 1;
      const n = (Y * N) | 0, rz = (ruido[(i >> 2) * 7 & 4095] - .5) / 255; let R1, G1, B1;
      if (mono) { R1 = Y + T0[n]; G1 = Y + T1[n]; B1 = Y + T2[n]; }
      else {
        let s = sat, wp = 0; if (tem && r > e && e >= b * .92) { const c = r - b, hue = c > 0 ? (e - b) / c : 0, cs = c / r; wp = lim((hue + .06) * 8) * lim((.86 - hue) * 6) * lim((cs - .08) * 9) * lim((r - .07) * 8); s += (sp - sat) * wp; }
        const tp = 1 - .58 * wp;
        let p = (Y + .03) / (L + .03); if (p > 1.9) p = 1.9; const cr = s * (.3 + .7 * p), vv = wp * Y * (1.35 - Y); R1 = Y + (r - L) * cr + T0[n] * tp + P[0] * vv; G1 = Y + (e - L) * cr + T1[n] * tp + P[1] * vv; B1 = Y + (b - L) * cr + T2[n] * tp + P[2] * vv;
      }
      // cor que não cabe perde cor, e não luz: assim a pele não estoura em laranja
      const mx = R1 > G1 ? R1 > B1 ? R1 : B1 : G1 > B1 ? G1 : B1, mn = R1 < G1 ? R1 < B1 ? R1 : B1 : G1 < B1 ? G1 : B1; if (mx > 1 || mn < 0) { let c = 1; if (mx > 1) c = (1 - Y) / (mx - Y); if (mn < 0) { const c2 = Y / (Y - mn); if (c2 < c) c = c2; } if (!(c >= 0)) c = 0; R1 = Y + (R1 - Y) * c; G1 = Y + (G1 - Y) * c; B1 = Y + (B1 - Y) * c; }
      d[i] = (R1 + rz) * 255 + .5; d[i + 1] = (G1 + rz) * 255 + .5; d[i + 2] = (B1 + rz) * 255 + .5;
    }
  }
  g.putImageData(im, 0, 0); t.escura = !!foto.escura; return t;
}
// cada foto guarda as últimas reveladas: arrastar, mexer na força e trocar de widget não revelam de novo
const guardadas = new WeakMap();
Z.revela = (foto, id, marca) => {
  if (!foto || !Z.FILTROS[id]) return null; const chave = receita(id, marca).chave, l = guardadas.get(foto) || new Map(); guardadas.set(foto, l); let t = l.get(chave); if (t) { l.delete(chave); l.set(chave, t); return t; }
  t = revelar(foto, id, marca); l.set(chave, t); const cabe = Math.max(foto.width, foto.height) > 1000 ? X0 : 26; while (l.size > cabe) { const v = l.keys().next().value; const velha = l.get(v); velha.width = velha.height = 0; l.delete(v); } return t;
};

// a câmera ao vivo pinta sempre na mesma folha: o que se sabia dela não vale mais
Z.larga = foto => { mapas.delete(foto); claras.delete(foto); guardadas.get(foto)?.forEach(t => { t.width = t.height = 0; }); guardadas.delete(foto); };

// ---------- o acabamento, que é da imagem e não da foto: beirada escura e grão
let filme = null; const graos = () => { if (filme) return filme; const n = 256, a = papel(n, n), g = a.getContext('2d'), i = g.createImageData(n, n); let s = 23; const sorte = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < i.data.length; k += 4) { const v = 128 + (sorte() + sorte() + sorte() - 1.5) * 118; i.data[k] = i.data[k + 1] = i.data[k + 2] = v; i.data[k + 3] = 255; } g.putImageData(i, 0, 0); return filme = a; };
Z.acaba = (c, [x, y, w, h], id, forca = 1, escura = false) => {
  const R = Z.FILTROS[id]?.[1]; if (!R || !forca) return;
  if (R.vin) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x + w / 2, y + h * .46); c.scale(w / 2, h / 2); const g = c.createRadialGradient(0, 0, .55, 0, 0, 1.5), a = R.vin * forca * (escura ? .35 : 1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.45, `rgba(0,0,0,${a * .45})`); g.addColorStop(1, `rgba(0,0,0,${Math.min(.95, a * 1.35)})`); c.fillStyle = g; c.fillRect(-1.2, -1.2, 2.4, 2.4); c.restore(); }
  if (R.grao) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = R.grao * forca; c.translate(x, y); c.scale(1.5, 1.5); c.fillStyle = c.createPattern(graos(), 'repeat'); c.fillRect(0, 0, w / 1.5, h / 1.5); c.restore(); }
};
}
