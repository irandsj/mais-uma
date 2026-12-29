// O desenho da imagem para postar. Recebe os dados do treino e as escolhas do aluno e pinta tudo num canvas de 1080 de largura.
// Cada modelo devolve um bloco { w, h, x, y, giro, pinta }: a tela mexe nele com o dedo (lugar e tamanho) sem saber o que tem dentro.
{
const { LETRAS, contraste, mistura, sobre } = MU.marca;
const W = 1080, M = 84, ALTURA = { story: 1920, post: 1350, quadrado: 1080 }, NOITE = '#141413', DIA = '#f1efe9';
let c, L; // o contexto e a letra da vez

const fonte = (px, peso = L[2], fam = L[1]) => { c.font = `${peso} ${px}px ${fam}`; if ('letterSpacing' in c) c.letterSpacing = `${fam === L[1] ? parseFloat(L[3]) * px : 0}px`; };
const caixa = t => L[4] === 'uppercase' ? String(t).toUpperCase() : String(t);
const larg = t => c.measureText(t).width;
const linhaDe = (t, x, y, px, cor, { peso, fam, ao = 'left' } = {}) => { fonte(px, peso, fam); c.fillStyle = cor; c.textAlign = ao; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); };
// quebra em até n linhas, escolhendo a quebra que deixa a letra maior
function quebra(t, px, w, n = 2, peso) {
  const p = caixa(t).split(/\s+/); let melhor = null; fonte(px, peso);
  const tenta = ls => { if (ls.length > 1 && ls.some((l, i) => l.length < 3 || i < ls.length - 1 && / (e|de|do|da|com|no|na|em)$/i.test(l))) return; const m = Math.max(...ls.map(larg)), q = Math.min(px, px * w / m); if (!melhor || q > melhor.px * 1.12 || Math.abs(q - melhor.px) < .5 && ls.length < melhor.ls.length) melhor = { px: q, ls }; };
  tenta([p.join(' ')]); for (let i = 1; n > 1 && i < p.length; i++) { tenta([p.slice(0, i).join(' '), p.slice(i).join(' ')]); for (let j = i + 1; n > 2 && j < p.length; j++) tenta([p.slice(0, i).join(' '), p.slice(i, j).join(' '), p.slice(j).join(' ')]); }
  return { ...melhor, h: melhor.px * (.98 * (melhor.ls.length - 1) + .8) };
}
const bloco = (q, x, y, cor, ao = 'left', peso) => q.ls.forEach((l, i) => linhaDe(l, x, y + q.px * (.76 + i * .98), q.px, cor, { ao, peso }));
const redondo = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); };
const canto = () => L[5] * 2.2;
const SIM = '-apple-system, system-ui, "Segoe UI", Roboto, sans-serif', MONO = LETRAS.maquina[1];

// números lado a lado: "42 min   5.840 kg". Quebra a linha se não couber
function numeros(l, w, px, cor, cor2, ao = 'left') {
  const mede = ([n, u]) => { fonte(px); const a = larg(n); fonte(px * .46, 650, SIM); return a + (u ? larg(u) + px * .14 : 0); }, vao = px * .5, filas = [[]]; let x = 0;
  for (const s of l) { const m = mede(s); if (x && x + m > w) { filas.push([]); x = 0; } filas.at(-1).push([s, m]); x += m + vao; }
  return { h: filas.length * px * 1.04 - px * .26, pinta(x0, y) { filas.forEach((f, i) => { const t = f.reduce((a, [, m]) => a + m, 0) + vao * (f.length - 1); let x = ao === 'center' ? x0 + (w - t) / 2 : x0; const b = y + px * (.76 + i * 1.04);
    for (const [[n, u], m] of f) { linhaDe(n, x, b, px, cor); if (u) { fonte(px); const a = larg(n); linhaDe(u, x + a + px * .14, b, px * .46, cor2 || cor, { peso: 650, fam: SIM }); } x += m + vao; } }); } };
}
// a assinatura: logo (ou foto, ou iniciais) e o nome do personal
function assina(d, h, cor) {
  if (!d.personal) return { w: 0, h: 0, pinta() {} };
  fonte(h * .54, 750); const nome = caixa(d.personal.nome), t = larg(nome);
  return { w: h * 1.28 + t, h, pinta(x, y) {
    const { img, logo, ini } = d.personal; c.save(); redondo(x, y, h, h, logo ? Math.min(h * .28, canto()) : h);
    if (img) { c.fillStyle = '#fff'; if (logo) c.fill(); c.clip(); const q = (logo ? Math.min : Math.max)(h / img.width, h / img.height) * (logo ? .86 : 1); c.drawImage(img, x + (h - img.width * q) / 2, y + (h - img.height * q) / 2, img.width * q, img.height * q); }
    else { c.fillStyle = d.A; c.fill(); if (ini) linhaDe(ini, x + h / 2, y + h * .655, h * .42, d.O, { ao: 'center', peso: 800, fam: SIM }); else { c.fillStyle = d.O; c.fillRect(x + h * .42, y + h * .22, h * .16, h * .56); c.fillRect(x + h * .22, y + h * .42, h * .56, h * .16); } }
    c.restore(); linhaDe(nome, x + h * 1.28, y + h * .69, h * .54, cor, { peso: 750 });
  } };
}
const juntas = d => [d.data, d.hora, d.eu].filter(Boolean).join('  •  ');
// empilha partes com espaços; cada parte é [altura, pinta(y), espaço antes]
const pilha = l => { l = l.filter(p => p && p[0] > 0); let h = 0; const ys = l.map(([a, , s = 0], i) => { h += i ? s : 0; const y = h; h += a; return y; }); return { h, pinta: () => l.forEach(([, f], i) => f(ys[i])) }; };
const frase = (d, w, px, cor, ao) => { if (!d.frase) return null; const q = quebra(d.frase, px, w, 3, 700); return [q.h + px * .2, y => bloco(q, ao === 'center' ? w / 2 : 0, y, cor, ao, 700)]; };

const MODELOS = {
  rodape: ['Rodapé', (d, H) => {
    const w = W - 2 * M, n = d.nome && quebra(d.nome, 190, w, 2), s = d.stats.length && numeros(d.stats, w, 92, d.T, d.T), a = assina(d, 68, d.T), j = juntas(d);
    const p = pilha([n && [n.h, y => bloco(n, 0, y, d.T)], frase(d, w, 58, d.T) && [...frase(d, w, 58, d.T), 34], s && [s.h, y => s.pinta(0, y), 46], j && [30, y => linhaDe(j, 0, y + 30, 40, d.T, { peso: 650, fam: SIM }), 40], a.h && [a.h, y => a.pinta(0, y), 46]]);
    return { w, h: p.h, x: M, y: H - p.h - (H > 1500 ? 190 : 84), pinta: p.pinta, escuro: 1 };
  }],
  quilos: ['Número gigante', (d, H) => {
    const lado = H < 1500 && d.figura && !d.temFoto, w = lado ? 520 : W - 2 * M, [g, u] = d.grande, q = quebra(g, lado ? 330 : H < 1200 ? 430 : 620, w, 1), n = d.nome && quebra(d.nome, 104, w, 2), resto = d.stats.filter(s => s[0] !== g), s = resto.length && numeros(resto, w, 72, d.T, d.T), a = assina(d, 64, d.T), j = juntas(d);
    const p = pilha([[q.h, y => bloco(q, 0, y, d.D)], u && [70, y => linhaDe(caixa(u), 0, y + 68, 92, d.D), 18], n && [n.h, y => bloco(n, 0, y, d.T), 40], frase(d, w, 52, d.T) && [...frase(d, w, 52, d.T), 30], s && [s.h, y => s.pinta(0, y), 36], j && [30, y => linhaDe(j, 0, y + 30, 40, d.T, { peso: 650, fam: SIM }), 36], a.h && [a.h, y => a.pinta(0, y), 44]]);
    return { w, h: p.h, x: M, y: lado ? (H - p.h) / 2 : H - p.h - (H > 1500 ? 190 : 84), pinta: p.pinta, escuro: lado ? 0 : 1, lado };
  }],
  moldura: ['Moldura', (d, H) => {
    const b = 52, w = W - 2 * b, dentro = w - 24, n = d.nome && quebra(d.nome, H < 1200 ? 92 : 150, dentro, H < 1200 ? 1 : 2), s = d.stats.length && numeros(d.stats, dentro, 78, d.O, d.O), a = assina({ ...d, A: d.O, O: d.A }, 60, d.O), j = juntas(d);
    const p = pilha([n && [n.h, y => bloco(n, 0, y, d.O)], frase(d, dentro, 50, d.O) && [...frase(d, dentro, 50, d.O), 28], s && [s.h, y => s.pinta(0, y), 38], j && [28, y => linhaDe(j, 0, y + 28, 38, d.O, { peso: 650, fam: SIM }), 34], a.h && [a.h, y => a.pinta(0, y), 38]]);
    const base = H > 1500 ? 150 : 62, y = H - p.h - base; return { w: dentro, h: p.h, x: b + 12, y, pinta: p.pinta, fixo: 1, janela: [b, H > 1500 ? 130 : b, w, y - 52 - (H > 1500 ? 130 : b)] };
  }],
  figurinha: ['Figurinha', (d, H) => {
    const w = 860, h = 460, f = d.figura, tx = f ? 372 : 56, tw = w - tx - 48, n = quebra(d.nome || 'Treino feito', 104, tw, 3), s = d.stats[0], a = assina({ ...d, A: d.O, O: d.A }, 52, d.O);
    return { w, h, x: (W - w) / 2, y: H * (d.temFoto ? .64 : .5) - h / 2, giro: -4, pinta() {
      c.save(); c.shadowColor = '#0006'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = '#fff'; redondo(-14, -14, w + 28, h + 28, canto() + 14); c.fill(); c.restore();
      redondo(0, 0, w, h, canto()); c.fillStyle = d.A; c.fill();
      if (f) { c.save(); redondo(18, 18, 324, h - 36, Math.max(8, canto() - 18)); c.fillStyle = d.O === '#ffffff' ? '#ffffff' : DIA; c.fill(); c.clip(); const q = Math.min(300 / f.width, (h - 60) / f.height) * (f.width / f.height < .5 ? 1.5 : 1); c.drawImage(f, 180 - f.width * q / 2, 44, f.width * q, f.height * q); c.restore(); }
      const p = pilha([[n.h, y => { c.save(); c.translate(tx, 0); bloco(n, 0, y, d.O); c.restore(); }], s && [70, y => { fonte(80); const m = larg(s[0]); linhaDe(s[0], tx, y + 66, 80, d.O); linhaDe(s[1], tx + m + 12, y + 66, 40, d.O, { peso: 650, fam: SIM }); }, 34], a.h && [a.h, y => a.pinta(tx, y), 34]]);
      const q = Math.min(1, (h - 64) / p.h); c.save(); c.translate(tx * (1 - q), (h - p.h * q) / 2); c.scale(q, q); p.pinta(); c.restore();
    } };
  }],
  placar: ['Placar', (d, H) => {
    const w = 760, n = quebra(d.nome || 'Treino', 84, w - 96, 2), topo = n.h + 76, l = d.stats.length ? d.stats : [d.grande], a = assina(d, 56, '#161615'), h = topo + l.length * 128 + (a.h ? 116 : 24);
    return { w, h, x: (W - w) / 2, y: H * .66 - h / 2, pinta() {
      c.save(); c.shadowColor = '#0005'; c.shadowBlur = 50; c.shadowOffsetY = 16; redondo(0, 0, w, h, canto()); c.fillStyle = '#ffffff'; c.fill(); c.restore();
      c.save(); redondo(0, 0, w, h, canto()); c.clip(); c.fillStyle = d.A; c.fillRect(0, 0, w, topo); c.restore(); c.save(); c.translate(48, 0); bloco(n, 0, 40, d.O); c.restore();
      l.forEach(([g, , nome], i) => { const y = topo + i * 128; if (i) { c.fillStyle = '#e4e2dc'; c.fillRect(48, y, w - 96, 3); } linhaDe(nome, 48, y + 80, 46, '#5a5954', { peso: 650, fam: SIM }); linhaDe(g, w - 48, y + 90, 88, '#161615', { ao: 'right' }); });
      if (a.h) { c.fillStyle = '#e4e2dc'; c.fillRect(48, h - 114, w - 96, 3); a.pinta(48, h - 84); }
    } };
  }],
  lista: ['Lista', (d, H) => {
    const w = W - 2 * M, baixo = H < 1500, n = d.nome && quebra(d.nome, baixo ? 96 : 132, w, baixo ? 1 : 2), px = baixo ? 44 : d.exs.length > 6 ? 46 : 54, vao = px * 1.62, l = d.exs.slice(0, H < 1200 ? 4 : baixo ? 6 : 9), s = d.stats.length && numeros(d.stats, w, 72, d.T, d.T), a = assina(d, 62, d.T);
    const p = pilha([n && [n.h, y => bloco(n, 0, y, d.D)], l.length && [l.length * vao, y => l.forEach(([nome, kg], i) => { const b = y + i * vao + vao * .66; fonte(px, 750, SIM); const m = kg ? larg(kg) + 36 : 0; linhaDe(kg, w, b, px, d.T, { ao: 'right', peso: 750, fam: SIM }); let t = nome; fonte(px, 600, SIM); while (larg(t) > w - m && t.length > 4) t = `${t.replace('…', '').slice(0, -1).trim()}…`; linhaDe(t, 0, b, px, d.T, { peso: 600, fam: SIM }); c.globalAlpha = .26; c.fillStyle = d.T; c.fillRect(0, y + (i + 1) * vao - 2, w, 2); c.globalAlpha = 1; }), 30], s && [s.h, y => s.pinta(0, y), 44], a.h && [a.h, y => a.pinta(0, y), 46]]);
    return { w, h: p.h, x: M, y: H - p.h - (H > 1500 ? 190 : 84), pinta: p.pinta, escuro: 1 };
  }],
  carimbo: ['Carimbo', (d, H) => {
    if (d.base === d.A && !d.temFoto) d = { ...d, A: d.O, O: d.A };
    const r = 330, [g, u] = d.grande, volta = `${caixa(d.nome || 'Treino feito').toUpperCase()} • ${(d.data || 'FEITO').toUpperCase()} • `;
    return { w: r * 2, h: r * 2, x: (W - r * 2) / 2, y: H * .66 - r, giro: -12, pinta() {
      c.save(); c.translate(r, r); c.fillStyle = d.A; c.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, q = r - (i % 2 ? 16 : 0); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill();
      c.strokeStyle = d.O; c.lineWidth = 5; for (const q of [r - 34, r - 112]) { c.beginPath(); c.arc(0, 0, q, 0, 7); c.stroke(); }
      const raio = r - 88; let px = 50; fonte(px, 800); if ('letterSpacing' in c) c.letterSpacing = '0px'; const roda = 2 * Math.PI * raio, vezes = Math.max(1, Math.floor(roda / larg(volta))), t = volta.repeat(vezes); if (larg(t) > roda) { px *= roda / larg(t); fonte(px, 800); if ('letterSpacing' in c) c.letterSpacing = '0px'; }
      const folga = (roda - larg(t)) / t.length; c.fillStyle = d.O; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; let a = -Math.PI / 2; for (const x of t) { const m = larg(x) + folga; a += m / 2 / raio; c.save(); c.rotate(a + Math.PI / 2); c.fillText(x, 0, -raio + 2); c.restore(); a += m / 2 / raio; }
      const q = quebra(g, 190, (r - 140) * 1.72, 1); bloco(q, 0, -q.h / 2 - (u ? 30 : 0), d.O, 'center'); if (u) linhaDe(caixa(u), 0, q.h / 2 + 40, 58, d.O, { ao: 'center', peso: 800 });
      c.restore();
    } };
  }],
  faixa: ['Faixa', (d, H) => {
    const t = `${[d.nome || 'Treino feito', ...d.stats.map(([n, u]) => `${n} ${u}`), d.personal?.nome].filter(Boolean).map(caixa).join('   +   ')}   +   `, h = 400;
    return { w: W, h, x: 0, y: H * .72 - h / 2, pinta() {
      const tira = (y, alto, giro, fundo, cor, px, dx) => { c.save(); c.translate(W / 2, y); c.rotate(giro * Math.PI / 180); c.shadowColor = '#0005'; c.shadowBlur = 30; c.shadowOffsetY = 8; c.fillStyle = fundo; c.fillRect(-W, -alto / 2, W * 2, alto); c.shadowColor = 'transparent'; fonte(px); const m = larg(t); for (let x = -W * .5 - dx; x < W; x += m) linhaDe(t, x, px * .36, px, cor); c.restore(); };
      const claro = d.O === '#ffffff', igual = d.base === d.A && !d.temFoto; tira(110, 124, 5, claro !== igual ? '#ffffff' : '#161615', claro !== igual ? '#161615' : '#ffffff', 74, 420); tira(238, 176, -6, igual ? d.O : d.A, igual ? d.A : d.O, 112, 0);
    } };
  }],
  vertical: ['De lado', (d, H) => {
    const alto = Math.min(H * .7, 1240), q = quebra(d.nome || 'Treino', 260, alto, 1), a = assina(d, 62, d.T), l = d.stats, h = alto, lado = q.px * .86;
    return { w: W - 2 * M, h, x: M, y: (H - alto) / 2 + (H > 1500 ? 60 : 30), escuro: 'todo', pinta() {
      c.save(); c.translate(0, alto); c.rotate(-Math.PI / 2); bloco(q, 0, 0, d.D); c.restore(); const w = W - 2 * M;
      let y = h - (a.h ? 110 : 0); for (const [n, u, nome] of [...l].reverse()) { linhaDe(nome, w, y, 38, d.T, { ao: 'right', peso: 650, fam: SIM }); linhaDe(n, w, y - 46, 104, d.T, { ao: 'right' }); y -= 168; }
      if (a.h) a.pinta(Math.max(lado + 30, w - a.w), h - a.h);
    } };
  }],
  recibo: ['Recibo', (d, H) => {
    const w = 660, b = 44, px = 34, l = d.exs.slice(0, 8), dx = '#1b1b1a', par = [...l.map(([n, k]) => [n, k]), null, ...d.stats.map(([n, u, nome]) => [nome, `${n}${u && !['h'].includes(u) ? ` ${u}` : ''}`])], h = 250 + par.length * 54 + 190;
    return { w, h, x: (W - w) / 2, y: Math.max(60, H * .56 - h / 2), giro: 2, pinta() {
      c.save(); c.shadowColor = '#0006'; c.shadowBlur = 50; c.shadowOffsetY = 18; c.fillStyle = '#fdfcf7'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h); for (let i = 1; i <= 22; i++) c.lineTo(w - i * 30, h + (i % 2 ? 18 : 0)); c.closePath(); c.fill(); c.restore();
      const o = { fam: MONO, peso: 700 }, cabe = (t, m) => { fonte(px, 600, MONO); while (larg(t) > m && t.length > 3) t = `${t.replace('…', '').slice(0, -1)}…`; return t; }, traco = y => { c.strokeStyle = dx; c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(b, y); c.lineTo(w - b, y); c.stroke(); c.setLineDash([]); };
      linhaDe(cabe((d.personal?.nome || 'Mais Uma').toUpperCase(), w - 2 * b), w / 2, 78, 40, dx, { ...o, ao: 'center' }); linhaDe(cabe((d.nome || 'Treino').toUpperCase(), w - 2 * b), w / 2, 134, px, dx, { ...o, ao: 'center' }); linhaDe([d.data, d.hora].filter(Boolean).join(' '), w / 2, 184, 30, dx, { fam: MONO, peso: 500, ao: 'center' }); traco(216);
      let y = 272; for (const p of par) { if (!p) { traco(y - 12); y += 54; continue; } fonte(px, 700, MONO); const m = larg(p[1] || ''); linhaDe(p[1] || '', w - b, y, px, dx, { ...o, ao: 'right' }); linhaDe(cabe(p[0], w - 2 * b - m - 20), b, y, px, dx, { fam: MONO, peso: 500 }); y += 54; }
      c.fillStyle = dx; let x = b, k = 7; while (x < w - b - 8) { k = (k * 73 + 11) % 97; const g = 3 + k % 4 * 3; c.fillRect(x, h - 150, Math.min(g, w - b - x), 84); x += g + 4 + k % 3 * 4; } linhaDe('PAGO COM SUOR', w / 2, h - 24, 28, dx, { ...o, ao: 'center' });
    } };
  }],
};

// a cor de cada coisa em cima do fundo escolhido. A = cor da marca, O = letra sobre ela, T = letra solta, D = destaque
// a cor da marca, clareada ou escurecida só o quanto precisa para ler em cima daquele fundo
function legivel(cor, fundo, alvo, rumo) { for (let k = 0; k <= 1; k += .06) { const x = mistura(cor, rumo, k); if (contraste(x, fundo) >= alvo) return x; } return rumo; }
function tintas(e, corDaMarca) {
  const A = e.cor || corDaMarca, O = sobre(A), base = e.fundo === 'cor' ? A : e.fundo === 'claro' ? DIA : e.fundo === 'escuro' ? NOITE : '#26241f';
  const T = e.tinta === 'claro' ? '#ffffff' : e.tinta === 'escuro' ? '#161615' : e.fundo === 'cor' ? O : e.fundo === 'claro' ? '#161615' : '#ffffff';
  const D = e.fundo === 'cor' || contraste(A, base) < (e.fundo === 'foto' ? 5 : 3) ? (e.fundo === 'cor' ? T : e.fundo === 'claro' ? T : A) : A;
  return { A, O, T, D: e.fundo === 'foto' || e.fundo === 'escuro' || e.fundo === 'nada' ? (T === '#161615' ? legivel(A, '#d9d6cf', 4.5, '#000000') : legivel(A, base, e.fundo === 'escuro' ? 4 : 5.5, '#ffffff')) : D, base };
}
// foto: preenche a área, com zoom e lugar do dedo. ajuste = { x, y, z }
function cobre(img, [x, y, w, h], ajuste) {
  const { x: dx = 0, y: dy = 0, z = 1 } = ajuste || {}, q = Math.max(w / img.width, h / img.height) * z, a = img.width * q, b = img.height * q, lx = (a - w) / 2, ly = (b - h) / 2;
  c.drawImage(img, x + (w - a) / 2 + Math.max(-lx, Math.min(lx, dx)), y + (h - b) / 2 + Math.max(-ly, Math.min(ly, dy)), a, b);
}
// devolve onde ficou cada coisa que o dedo pode mexer
function pintar(tela, d0, e, { foto, figura, corDaMarca, escala = 1 }) {
  const H = ALTURA[e.formato] || ALTURA.story; tela.width = W * escala; tela.height = H * escala; c = tela.getContext('2d'); c.setTransform(escala, 0, 0, escala, 0, 0);
  L = LETRAS[e.letra] || LETRAS.forte; const t = tintas(e, corDaMarca), temFoto = e.fundo === 'foto' && !!foto, d = { ...d0, ...t, figura, temFoto }, nada = e.fundo === 'nada', b = (MODELOS[e.modelo] || MODELOS.rodape)[1](d, H), area = b.janela || [0, 0, W, H];
  if (b.janela) { c.fillStyle = t.A; c.fillRect(0, 0, W, H); }
  c.save(); if (b.janela) { redondo(...area, canto()); c.clip(); } const [x, y, w, h] = area;
  if (temFoto) {
    cobre(foto, area, e.naFoto);
    if (e.efeito === 'pb' || e.efeito === 'cor') { c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(x, y, w, h); }
    if (e.efeito === 'cor') { c.globalCompositeOperation = 'color'; c.fillStyle = t.A; c.fillRect(x, y, w, h); }
    c.globalCompositeOperation = 'source-over'; if (e.efeito === 'escura') { c.fillStyle = '#0008'; c.fillRect(x, y, w, h); }
  } else if (!nada) { c.fillStyle = b.janela && e.fundo === 'cor' ? mistura(t.A, '#ffffff', .82) : e.fundo === 'foto' ? NOITE : t.base; c.fillRect(x, y, w, h); }
  // o boneco: atrás do texto, em pé no espaço que sobra
  let boneco = null; if (figura && e.modelo !== 'figurinha') {
    const livre = b.janela ? h - 60 : b.lado ? h * .86 : b.escuro === 1 ? Math.min(h * .8, Math.max(b.y - 130, h * .62)) : h * (b.escuro ? .7 : .8), q = Math.min(livre / figura.height, w * (b.janela ? .8 : b.lado ? .4 : .94) / figura.width) * (e.noBoneco?.e || 1), a = figura.width * q, z = figura.height * q;
    const alto = b.janela ? 30 : b.lado ? h * .07 : H > 1500 ? 150 : 60, vao = b.escuro === 1 ? Math.min(livre, b.y - alto) : livre; // deitado ele é baixo: fica no meio do espaço, não colado em cima
    const cx = x + w * (b.lado ? .785 : .5) + (e.noBoneco?.x || 0), topo = y + alto + Math.max(0, (vao - z) / 2) + (e.noBoneco?.y || 0);
    if (e.fundo === 'cor' && b.lado) { c.fillStyle = contraste(t.A, DIA) < 1.5 ? NOITE : DIA; c.fillRect(W * .57, 0, W, H); }
    else if (e.fundo === 'cor' && !b.janela) { c.fillStyle = contraste(t.A, DIA) < 1.5 ? NOITE : DIA; c.beginPath(); c.arc(cx, topo + z * .3, Math.min(a * .62, z * .34), 0, 7); c.fill(); } // no fundo da cor da marca, o músculo da mesma cor precisa de um claro atrás
    c.drawImage(figura, cx - a / 2, topo, a, z); boneco = { x: cx - a / 2, y: topo, w: a, h: z };
  }
  c.restore();
  const n = e.noTexto || {}, k = n.e || 1, bx = b.x + b.w / 2 + (n.x || 0), by = b.y + b.h / 2 + (n.y || 0);
  if (b.escuro === 'todo' && temFoto) { c.fillStyle = t.T === '#161615' ? '#ffffff80' : '#00000073'; c.fillRect(0, 0, W, H); }
  if (b.escuro === 1 && !nada && (temFoto || boneco)) { // atrás do texto o fundo fecha, para sempre dar para ler
    const f = temFoto || e.fundo === 'foto' ? (t.T === '#161615' ? '#ffffff' : '#000000') : t.base, forte = temFoto ? .78 : 1, a = Math.max(0, by - b.h * k / 2 - 300), z = by + b.h * k / 2 + 260, g = c.createLinearGradient(0, a, 0, Math.max(a + 1, z)), hx = q => f + Math.round(q * forte * 255).toString(16).padStart(2, '0');
    const m = 300 / Math.max(1, z - a); g.addColorStop(0, hx(0)); g.addColorStop(Math.min(.9, m * .55), hx(.55)); g.addColorStop(Math.min(.95, m * 1.2), hx(1)); g.addColorStop(1, hx(z >= H ? 1 : 0)); c.fillStyle = g; c.fillRect(0, a, W, Math.min(H, z) - a);
  }
  c.save(); c.translate(b.fixo ? b.x + b.w / 2 : bx, b.fixo ? b.y + b.h / 2 : by); if (b.giro) c.rotate(b.giro * Math.PI / 180); if (!b.fixo) c.scale(k, k); c.translate(-b.w / 2, -b.h / 2);
  if (nada && b.escuro) { c.shadowColor = t.T === '#ffffff' ? '#0009' : '#fff9'; c.shadowBlur = 18; } b.pinta(); c.restore();
  return { H, texto: b.fixo ? null : { x: bx - b.w * k / 2, y: by - b.h * k / 2, w: b.w * k, h: b.h * k }, boneco, area };
}
MU.cartaz = { W, ALTURA, MODELOS, pintar, tintas };
}
