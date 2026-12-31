// Mais modelos, fundos, filtros, bordas e peças soltas para a imagem do treino. Usa os pincéis do cartaz.js.
// Nenhum modelo inventa o nome do treino: se o aluno tirou o nome, o espaço dele some.
{
const { contraste, mistura, sobre } = MU.marca, Z = MU.cartaz, K = Z.kit, { W, MODELOS } = Z, { M, SIM, MONO, DIA, NOITE, fonte, caixa, larg, linhaDe, quebra, bloco, redondo, canto, numeros, assina, selo, juntas, pilha, frase, junto, noLado } = K;
const TINTA = '#161615', PAPEL = '#fdfcf8', leg = { peso: 650, fam: SIM }, baseY = H => H > 1500 ? 190 : 84;
const cabe = (t, m) => { while (larg(t) > m && t.length > 3) t = `${t.replace('…', '').slice(0, -1)}…`; return t; };
const sombreia = (f, cor = '#0005', b = 50, y = 16) => { const c = K.c; c.save(); c.shadowColor = cor; c.shadowBlur = b; c.shadowOffsetY = y; f(c); c.restore(); };
const alfa = (a, f) => { const c = K.c; c.save(); c.globalAlpha *= a; f(c); c.restore(); };
const invertido = d => ({ ...d, A: d.O, O: d.A }), mesmaCor = d => d.base === d.A && !d.temFoto;
const parte = (h, f, s) => h ? [h, f, s] : null;
const comum = (d, w, px, cor) => { const j = juntas(d), a = assina(d, 60, cor), s = d.stats.length && numeros(d.stats, w, px, cor, cor); return { j: j && [30, y => linhaDe(j, 0, y + 30, 38, cor, leg), 36], a: a.h && [a.h, y => a.pinta(0, y), 38], s: s && [s.h, y => s.pinta(0, y), 38] }; };

Object.assign(MODELOS, {
  discreto: ['Discreto', (d, H) => {
    const w = W - 2 * M, n = d.nome && quebra(d.nome, 78, w, 1), k = comum(d, w, 60, d.T), p = pilha([n && [n.h, y => bloco(n, 0, y, d.T)], k.s, frase(d, w, 52, d.T) && [...frase(d, w, 52, d.T), 26], k.j, k.a]);
    return { w, h: p.h, x: M, y: H - p.h - (H > 1500 ? 170 : 70), pinta: p.pinta, sombra: 1 };
  }],
  livre: ['Sem texto', (d, H) => { const w = W - 2 * M, f = frase(d, w, 64, d.T, 'center'); const meia = f ? f[0] / 2 + 26 : 0, cx = f && d.caixas ? d.caixas() : [], cobre = y => cx.reduce((n, [a, b]) => n + Math.max(0, Math.min(b, y * H + meia) - Math.max(a, y * H - meia)), 0);
    const l = [.78, .685, .6, .4, .07, .95, ...Array.from({ length: 45 }, (_, i) => .94 - i * .02)], p = d.temFoto ? l.filter(y => y >= .64) : l, y = p.find(y => !cobre(y)) ?? p.reduce((a, b) => cobre(b) < cobre(a) ? b : a); // a frase procura um lugar sem peça
    return f ? { w, h: f[0], x: M, y: H * y - f[0] / 2, sombra: 1, pinta: () => f[1](0) } : { w: 0, h: 0, x: W / 2, y: H / 2, pinta() {} }; }],
  frase: ['Frase', (d, H) => {
    const w = W - 2 * M, q = quebra(d.frase || 'Mais uma.', d.baixo ? 110 : H < 1200 ? 170 : 230, w, d.temFoto ? 2 : 3), k = comum(d, w, d.baixo ? 56 : 68, d.T), n = d.nome && quebra(d.nome, d.baixo ? 56 : 70, w, 1), p = pilha([[q.h, y => bloco(q, 0, y, d.D)], n && [n.h, y => bloco(n, 0, y, d.T), 60], k.s, k.j, k.a]);
    return { w, h: p.h, x: M, y: d.figura || d.temFoto ? H - p.h - baseY(H) : (H - p.h) / 2, pinta: p.pinta, escuro: d.figura || d.temFoto ? 1 : 'todo' };
  }],
  capa: ['Capa', (d, H) => {
    if (d.baixo) { const w = W - 120, t = quebra(d.nome || d.personal?.nome || 'Mais uma', 112, w, 2), k = comum(d, w, 60, d.T), p = pilha([[t.h, y => bloco(t, 0, y, d.D)], noLado(frase(d, w, 40, d.T), 0, 22), k.s && [...k.s.slice(0, 2), 28], k.j && [...k.j.slice(0, 2), 22], k.a && [...k.a.slice(0, 2), 24]]), y = H - p.h - (H > 1200 ? 60 : 48);
      return { w: W, h: H, x: 0, y: 0, fixo: 1, fecho: y, topo: y, pinta() { noLado([0, p.pinta], 60, 0); K.c.save(); K.c.translate(60, y); p.pinta(); K.c.restore(); } }; }
    const w = W - 120, q = quebra(d.nome || d.personal?.nome || 'Mais uma', H < 1200 ? 190 : 300, w, H > 1500 || (d.nome || '').length > 20 ? 2 : 1), a = d.nome ? assina(d, 60, d.T) : { h: 0 }, j = juntas(d), pe = H - (H > 1500 ? 190 : 70);
    // com foto o título desce: em cima fica o rosto
    const fr = frase(d, w, 50, d.T), fh = fr ? fr[0] + 34 : 0, fila = Math.ceil(d.stats.length / 2), topo = d.temFoto ? pe - (a.h || j ? 120 : 0) - (fila ? fila * 170 : 0) - q.h - fh - 10 : H > 1500 ? 140 : 60;
    return { w: W, h: H, x: 0, y: 0, fixo: 1, escuro: d.temFoto ? 0 : 'pontas', fecho: topo, topo: d.temFoto ? topo : null, boneco: [topo + (fh ? q.h + fh + 20 : q.h * .74), H - topo - (fh ? q.h + fh + 20 : q.h * .74) - (H > 1500 ? 60 : 20)], antes: () => bloco(q, 60, topo, d.D), pinta() {
      if (fr) noLado(fr, 60, 0)[1](topo + q.h + 30); let y = pe; if (a.h) { a.pinta(60, y - a.h); } if (j) linhaDe(j, W - 60, y - 18, 38, d.T, { ...leg, ao: 'right' }); if (a.h || j) y -= 120;
      fonte(104); const desce = Math.max(0, ...d.stats.map(s => K.c.measureText(s[0]).actualBoundingBoxDescent - 4)); d.stats.forEach(([n, , nome], i) => { const dir = i % 2, b = y - Math.floor(i / 2) * 170, x = dir ? W - 60 : 60, o = { ao: dir ? 'right' : 'left' }; linhaDe(nome, x, b, 38, d.T, { ...leg, ...o }); linhaDe(n, x, b - 46 - desce, 104, d.T, o); });
    } };
  }],
  polaroid: ['Polaroid', (d, H) => {
    const cw = H < 1200 ? 700 : H < 1500 ? 840 : 900, b = 44, f = cw - 2 * b, x = (W - cw) / 2, n = d.nome && quebra(d.nome, 88, f, 1), k = comum(d, f, 56, TINTA);
    const p = pilha([n && [n.h, y => bloco(n, 0, y, TINTA)], frase(d, f, 46, TINTA) && [...frase(d, f, 46, TINTA), 22], k.s && [...k.s.slice(0, 2), 28], ...(H > 1200 ? [k.j && [...k.j.slice(0, 2), 26], k.a && [...k.a.slice(0, 2), 30]] : [noLado(frase({ frase: [d.data, d.hora, d.eu, d.personal?.nome].filter(Boolean).join('  •  ') }, f, 36, TINTA), 0, 24)])]), alto = Math.min(f * (H > 1500 ? 1.2 : H < 1200 ? .98 : 1.04), H - 56 - b - 40 - p.h - 48), ch = b + alto + 40 + p.h + (p.h ? 48 : 90), y = (H - ch) / 2;
    return { w: f, h: p.h, x: x + b, y: y + b + alto + 40, fixo: 1, pinta: p.pinta, janela: [x + b, y + b, f, alto], raio: 4, papel: () => sombreia(c => { c.fillStyle = PAPEL; c.fillRect(x, y, cw, ch); }) };
  }],
  carta: ['Carta', (d, H) => {
    const ch = Math.min(H - 110, 1420), cw = Math.min(900, ch * .74), b = 30, x = (W - cw) / 2, y = (H - ch) / 2, w = cw - 2 * b - 48, [g, u] = d.grande, l = [...d.stats.filter(s => s[0] !== g), d.nome && d.data && [d.data, '', 'Dia'], d.hora && [d.hora, '', 'Hora'], d.eu && [d.eu, '', 'Nome']].filter(Boolean), linhas = Math.ceil(l.length / 2), a = assina(d, 50, TINTA), fr = frase(d, w, 42, TINTA), fh = fr ? fr[0] + 30 : 0, topo = 132, pe = linhas * 84 + fh + (a.h ? 92 : 0) + 26, jan = [x + b + 24, y + b + topo, w, ch - 2 * b - topo - pe];
    return { w, h: ch - 2 * b, x: x + b + 24, y: y + b, fixo: 1, janela: jan, raio: 14, papel() { sombreia(c => { redondo(x, y, cw, ch, canto() + b); c.fillStyle = mesmaCor(d) ? d.O : d.A; c.fill(); }); const c = K.c; redondo(x + b, y + b, cw - 2 * b, ch - 2 * b, Math.max(10, canto())); c.fillStyle = PAPEL; c.fill(); }, pinta() {
      fonte(92); const m = larg(g); linhaDe(u || '', w, 98, 38, TINTA, { ...leg, ao: 'right' }); fonte(38, 650, SIM); const mu = u ? larg(u) + 12 : 0; linhaDe(g, w - mu, 98, 92, TINTA, { ao: 'right' });
      const n = quebra(d.nome || d.data || 'Mais uma', 74, w - m - mu - 36, 2), q = Math.min(1, 96 / n.h); const c = K.c; c.save(); c.translate(0, 18 + (96 - n.h * q) / 2); c.scale(q, q); bloco(n, 0, 0, TINTA); c.restore();
      const y0 = topo + jan[3]; l.forEach(([v, un, nome], i) => { const cx = i % 2 ? w / 2 + 14 : 0, larguraC = l.length === 1 ? w : w / 2 - 14, by = y0 + 66 + Math.floor(i / 2) * 84; linhaDe(nome, cx, by, 34, '#5a5954', leg); linhaDe(v, cx + larguraC, by + 4, 56, TINTA, { ao: 'right' }); c.fillStyle = '#dddbd3'; c.fillRect(cx, by + 20, larguraC, 3); });
      if (fr) fr[1](y0 + linhas * 84 + 34); if (a.h) a.pinta(0, y0 + linhas * 84 + fh + 28);
    } };
  }],
  ingresso: ['Ingresso', (d, H) => {
    if (mesmaCor(d)) d = invertido(d);
    const w = 960, h = 440, ab = w - 236, tw = ab - 100, ti = d.nome || !d.stats.length && !d.frase && !d.personal && !d.eu && 'Mais uma', eu = noLado(frase({ frase: d.eu }, tw, 42, d.O), 0, 24), n = ti && quebra(ti, 116, tw, 2), s = d.stats.length && numeros(d.stats, tw, d.stats.length > 3 ? 54 : 66, d.O, d.O), a = assina(invertido(d), 50, d.O), p = pilha([n && [n.h, y => bloco(n, 0, y, d.O)], frase(d, tw, 46, d.O) && [...frase(d, tw, 46, d.O), 24], s && [s.h, y => s.pinta(0, y), 36], eu, a.h && [a.h, y => a.pinta(0, y), 34]]);
    return { w, h, x: (W - w) / 2, y: H * (d.temFoto || d.figura ? .72 : .5) - h / 2, giro: -4, pinta() {
      sombreia(c => { const r = 34; c.beginPath(); c.moveTo(r, 0); c.lineTo(ab - r, 0); c.arc(ab, 0, r, Math.PI, 0, true); c.lineTo(w - r, 0); c.arc(w, 0, r, Math.PI, Math.PI / 2, true); c.lineTo(w, h - r); c.arc(w, h, r, -Math.PI / 2, Math.PI, true); c.lineTo(ab + r, h); c.arc(ab, h, r, 0, Math.PI, true); c.lineTo(r, h); c.arc(0, h, r, 0, -Math.PI / 2, true); c.lineTo(0, r); c.arc(0, 0, r, Math.PI / 2, 0, true); c.closePath(); c.fillStyle = d.A; c.fill(); });
      const c = K.c, q = Math.min(1, (h - 90) / Math.max(1, p.h)); c.save(); c.translate(56, (h - p.h * q) / 2); c.scale(q, q); p.pinta(); c.restore();
      c.save(); c.strokeStyle = d.O; c.lineWidth = 4; c.setLineDash([4, 18]); c.lineCap = 'round'; c.beginPath(); c.moveTo(ab, 56); c.lineTo(ab, h - 50); c.stroke(); c.restore();
      c.save(); c.translate(ab + 44, h - 48); c.rotate(-Math.PI / 2); const dia = d.data || ''; if (dia) linhaDe(caixa(dia), 0, 34, 52, d.O); if (d.hora) linhaDe(d.hora, h - 96, 34, 40, d.O, { ...leg, ao: 'right' });
      c.fillStyle = d.O; let x = 0, k = 5; while (x < h - 100) { k = (k * 73 + 11) % 97; const g = 4 + k % 4 * 3; c.fillRect(x, 66, Math.min(g, h - 96 - x), 84); x += g + 5 + k % 3 * 4; } c.restore();
    } };
  }],
  mes: ['Mês', (d, H) => {
    const w = W - 2 * M, col = w / 7, alt = d.baixo ? 70 : d.temFoto ? 100 : H < 1200 ? 92 : H < 1500 ? 112 : 128, { nome, antes, dias, foi, hoje, total } = d.mes, filas = Math.ceil((antes + dias) / 7), t = quebra(nome, d.baixo ? 96 : H < 1200 ? 130 : 190, w, 1), n = d.nome && quebra(d.nome, 72, w, 1), k = comum(d, w, 64, d.T), igual = mesmaCor(d), F = igual ? d.O : d.A, Fo = igual ? d.A : d.O;
    const p = pilha([[t.h, y => bloco(t, 0, y, d.D)], [34, y => linhaDe(`${total} ${total === 1 ? 'treino' : 'treinos'}`, 0, y + 34, 46, d.T, leg), 30], [filas * alt, y => { const c = K.c, r = Math.min(col, alt) * .43; for (let i = 1; i <= dias; i++) { const z = antes + i - 1, x = (z % 7 + .5) * col, cy = y + (Math.floor(z / 7) + .5) * alt, on = foi.includes(i); if (on) { c.beginPath(); c.arc(x, cy, r, 0, 7); c.fillStyle = F; c.fill(); if (i === hoje) { c.beginPath(); c.arc(x, cy, r + 9, 0, 7); c.strokeStyle = d.T; c.lineWidth = 5; c.stroke(); } } alfa(on ? 1 : .6, () => linhaDe(String(i), x, cy + 15, 42, on ? Fo : d.T, { ...leg, ao: 'center' })); } }, 30], n && [n.h, y => bloco(n, 0, y, d.T), 36], noLado(frase(d, w, H < 1200 ? 40 : 46, d.T), 0, 24), ...(H > 1200 ? [k.s, k.j, k.a] : [noLado(frase({ frase: [...d.stats.map(junto), d.data, d.hora, d.eu, d.personal?.nome].filter(Boolean).join('  •  ') }, w, 38, d.T), 0, 24)])]);
    return { w, h: p.h, x: M, y: d.temFoto || d.figura ? H - p.h - baseY(H) : (H - p.h) / 2, pinta: p.pinta, escuro: 1 };
  }],
  subida: ['Evolução', (d, H) => {
    const w = W - 2 * M, l = d.barras, alto = d.baixo ? 150 : d.temFoto ? 360 : H < 1200 ? 300 : H < 1500 ? 420 : 620, max = Math.max(...l, 1), vao = 18, lb = Math.min(150, (w - vao * (l.length - 1)) / l.length), [g, u] = d.grande, q = quebra(`${g}`, d.baixo ? 130 : H < 1200 ? 170 : 260, w * .78, 1), n = d.nome && quebra(d.nome, 84, w, 1), k = comum({ ...d, stats: d.stats.filter(s => s[0] !== g) }, w, 64, d.T);
    const p = pilha([[q.h, y => { bloco(q, 0, y, d.D); fonte(q.px); const m = larg(q.ls[0]); if (u) linhaDe(u, m + 20, y + q.h - 2, 72, d.T, leg); }], [alto, y => l.forEach((v, i) => { const c = K.c, h = Math.max(20, v / max * alto), x = i * (lb + vao), fim = i === l.length - 1; alfa(fim ? 1 : .32, () => { redondo(x, y + alto - h, lb, h, [Math.min(18, canto())]); c.fillStyle = fim ? d.D : d.T; c.fill(); }); }), 60], n && [n.h, y => bloco(n, 0, y, d.T), 44], noLado(frase(d, w, 46, d.T), 0, 28), k.s, k.j, k.a]);
    return { w, h: p.h, x: M, y: d.temFoto || d.figura ? H - p.h - baseY(H) : (H - p.h) / 2, pinta: p.pinta, escuro: 1 };
  }],
  quadros: ['Quadros', (d, H) => {
    const w = W - 112, g = 20, [v, u] = d.grande, l = [...d.stats.filter(s => s[0] !== v).map(([n, , nome]) => ({ n, nome })), d.data ? { n: d.data, nome: d.hora || 'Dia' } : d.hora && { n: d.hora, nome: 'Hora' }, d.eu && { n: d.eu, nome: 'Atleta' }, d.personal && { selo: 1, nome: d.personal.nome }].filter(Boolean), h1 = d.baixo ? 250 : 380, h2 = d.baixo ? 180 : 250, igual = mesmaCor(d), F = igual ? d.O : d.A, Fo = igual ? d.A : d.O, n0 = d.nome && quebra(d.nome, 110, w - 96, 1), cab = pilha([n0 && [n0.h, y => bloco(n0, 0, y, TINTA)], noLado(frase(d, w - 96, 52, TINTA), 0, 26)]), n = cab.h ? cab : null;
    const cores = [['#ffffff', TINTA], ['#2b2a27', '#ffffff']], filas = Math.ceil(l.length / 2), h = (n ? n.h + 96 + g : 0) + h1 + filas * (h2 + g), q = Math.min(1, H * (d.temFoto || d.figura ? .5 : .86) / h);
    const peca = (x, y, w, h, f, cor, o) => { const c = K.c; redondo(x, y, w, h, canto()); c.fillStyle = f; c.fill(); if (o.selo) { selo(d, x + 40, y + (d.baixo ? 24 : 36), d.baixo ? 76 : 96); fonte(48, 750); linhaDe(cabe(caixa(o.nome), w - 80), x + 40, y + h - (d.baixo ? 28 : 42), 48, cor, { peso: 750 }); return; } const t = quebra(o.n, o.px || (d.baixo ? 74 : 120), w - 80 - (o.u ? 130 : 0), 1); bloco(t, x + 40, y + 40, cor); if (o.u) { fonte(t.px); linhaDe(o.u, x + 40 + larg(t.ls[0]) + 18, y + 40 + t.h, 72, cor, leg); } linhaDe(o.nome, x + 40, y + h - 42, 42, cor, leg); };
    return { w: w * q, h: h * q, x: (W - w * q) / 2, y: d.temFoto || d.figura ? H - h * q - (H > 1500 ? 170 : 56) : (H - h * q) / 2, pinta() {
      const c = K.c; c.save(); c.scale(q, q); let y = 0; if (n) { redondo(0, 0, w, n.h + 96, canto()); c.fillStyle = '#ffffff'; c.fill(); c.save(); c.translate(48, 48); n.pinta(); c.restore(); y = n.h + 96 + g; }
      peca(0, y, w, h1, F, Fo, { n: v, u, nome: d.stats.find(s => s[0] === v)?.[2] || d.grande[2], px: d.baixo ? 150 : 240 }); y += h1 + g;
      l.forEach((o, i) => { const so = i === l.length - 1 && !(i % 2), m = (w - g) / 2, [f, cor] = cores[(i + (i >> 1)) % 2]; peca(i % 2 ? m + g : 0, y + (i >> 1) * (h2 + g), so ? w : m, h2, f, cor, o); }); c.restore();
    } };
  }],
  repete: ['Repetido', (d, H) => {
    // com foto as linhas ficam só embaixo, para não cobrir o rosto
    if (d.temFoto) { const longo = (d.nome || '').length > 20, q = quebra(longo ? d.nome.split(/,| e /)[0] : d.nome || d.frase || 'Mais uma', d.baixo ? 150 : 210, W - 70, 1), passo = q.px * .94, n = d.baixo ? 2 : 3, w = W - 2 * M, k = comum(d, w, d.baixo ? 54 : 76, d.T), t = longo && quebra(d.nome, d.baixo ? 46 : 64, w, 2), p = pilha([t && [t.h, y => bloco(t, 0, y, d.T), 30], k.s, d.nome && frase(d, w, 52, d.T) && [...frase(d, w, 52, d.T), 28], k.j, k.a]), alto = n * passo + (p.h ? 40 + p.h : 0);
      return { w, h: alto, x: M, y: H - alto - baseY(H), escuro: 1, pinta() { const c = K.c; for (let i = 0; i < n; i++) { const b = i * passo + q.px * .8; if (i === n - 1) linhaDe(q.ls[0], w / 2, b, q.px, d.D, { ao: 'center' }); else alfa(.3 + .6 * i / n, () => K.oco(q.ls[0], w / 2, b, q.px, d.T, 'center')); } if (p.h) { c.translate(0, n * passo + 40); p.pinta(); } } }; }
    const longo = (d.nome || '').length > 20, q = quebra(longo ? d.nome.split(/,| e /)[0] : d.nome || d.frase || 'Mais uma', 340, W - 70, 1), passo = q.px * .94, w = W - 2 * M, k = comum(d, w, 76, d.T), t = longo && quebra(d.nome, 64, w, 2), p = pilha([t && [t.h, y => bloco(t, 0, y, d.T), 30], k.s, d.nome && frase(d, w, 52, d.T) && [...frase(d, w, 52, d.T), 28], k.j, k.a]), y = H - p.h - baseY(H), n = Math.max(1, Math.floor(((p.h ? y - 40 : H - 40) - 40) / passo)), sobra = ((p.h ? y - 40 : H) - n * passo) / 2, meio = Math.floor(n / 2);
    return { w, h: p.h, x: M, y, pinta: p.pinta, escuro: d.figura || d.temFoto ? 1 : 0, antes() { const c = K.c; for (let i = 0; i < n; i++) { const b = sobra + i * passo + q.px * .8; if (i === meio) linhaDe(q.ls[0], W / 2, b, q.px, d.D, { ao: 'center' }); else alfa(.75, () => K.oco(q.ls[0], W / 2, b, q.px, d.T, 'center')); } } };
  }],
  cinema: ['Cinema', (d, H) => {
    const barra = H > 1500 ? 270 : H < 1200 ? 130 : 180, kg = d.stats.find(s => s[1] === 'kg'), min = d.stats.find(s => s[1] === 'min'), auto = [kg && `${kg[0]} kg`, min && `${kg ? 'em ' : ''}${min[0]} minutos`].filter(Boolean).join(' '), fala = d.frase || (auto && `${auto}.`), q = fala && quebra2(fala, 60, W - 180), cred = [d.nome, ...d.stats.filter(s => d.frase || s !== kg && s !== min).map(junto), d.data, d.hora, d.eu, d.personal?.nome].filter(Boolean).join('   ');
    return { w: W, h: H, x: 0, y: 0, fixo: 1, janela: [0, barra, W, H - 2 * barra], raio: 0, fora: '#000000', pinta() {
      const c = K.c; if (q) q.forEach((l, i) => { const y = H - barra - 60 - (q.length - 1 - i) * 74; fonte(60, 650, SIM); c.textAlign = 'center'; c.lineWidth = 12; c.lineJoin = 'round'; c.strokeStyle = '#000000'; c.strokeText(l, W / 2, y); linhaDe(l, W / 2, y, 60, '#ffe45c', { ...leg, ao: 'center' }); });
      if (cred) { fonte(34, 600, SIM); const px = Math.max(25, Math.min(34, 34 * (W - 120) / larg(cred))); fonte(px, 600, SIM); linhaDe(cabe(cred, W - 120), W / 2, H - barra / 2 + 12, px, '#e9e7e1', { peso: 600, fam: SIM, ao: 'center' }); }
    } };
  }],
  aviso: ['Tela do celular', (d, H) => {
    const w = W - 80, st = d.stats.map(([n, u, , de]) => `${de ? `${de} ` : ''}${n} ${u}`), t1 = d.nome || st.shift() || 'Treino feito', cards = [[t1, st.join('  •  ')], d.frase && [d.frase, '']].filter(Boolean), alto = 208, y0 = H - (H > 1500 ? 210 : 70) - cards.length * (alto + 20), quem = d.personal?.nome || 'Mais Uma';
    const px = H < 1200 ? 170 : 250, hora = d.baixo ? '' : d.hora, ty = d.temFoto ? y0 - (d.baixo ? 36 : 50 + (hora ? px * .9 : 0)) : H > 1500 ? 250 : 110; // com foto, a data desce para cima do aviso e o rosto fica livre
    return { w: W, h: H, x: 0, y: 0, fixo: 1, escuro: d.temFoto ? 0 : 'pontas', fecho: ty, topo: d.temFoto ? ty - 50 : null, pinta() {
      const c = K.c; const dia = [d.data, d.baixo && d.hora, d.eu].filter(Boolean).join('  •  '); if (dia) linhaDe(dia, W / 2, ty, d.baixo ? 40 : 52, d.T, { ...leg, ao: 'center' }); if (hora) linhaDe(hora, W / 2, ty + px * .88, px, d.T, { ao: 'center' });
      cards.forEach(([a, b], i) => { const y = y0 + i * (alto + 20); sombreia(() => { redondo(40, y, w, alto, 52); c.fillStyle = '#fffffff0'; c.fill(); }, '#0004', 40, 10); selo(d, 76, y + 48, 112); const x = 226, m = w - 270; fonte(36, 600, SIM); linhaDe(cabe(quem, m - 120), x, y + 66, 36, '#5a5954', { peso: 600, fam: SIM }); linhaDe('agora', 40 + w - 44, y + 66, 34, '#5a5954', { peso: 500, fam: SIM, ao: 'right' }); fonte(48, 750, SIM); linhaDe(cabe(a, m), x, y + (b ? 124 : 138), 48, TINTA, { peso: 750, fam: SIM }); if (b) { fonte(40, 500, SIM); const px = Math.max(26, Math.min(40, 40 * m / larg(b))); fonte(px, 500, SIM); linhaDe(cabe(b, m), x, y + 174, px, TINTA, { peso: 500, fam: SIM }); } });
    } };
  }],
  musica: ['Música', (d, H) => {
    const cheio = !d.temFoto && H > 1200, w = cheio ? 860 : 920, arte = cheio ? (H > 1500 ? 860 : 560) : 210, igual = mesmaCor(d), F = cheio ? null : igual ? d.O : d.A, cor = cheio ? d.T : igual ? d.A : d.O, min = d.stats.find(s => s[1] === 'min'), tit = d.nome || d.frase || d.grande.slice(0, 2).join(' '), sub = [d.personal?.nome, d.eu, ...d.stats.filter(s => s !== min).map(junto), d.data, d.hora].filter(Boolean).join('  •  '), pad = cheio ? 0 : 44, tx = cheio ? 0 : pad + arte + 36, tw = w - tx - pad, lin = [d.nome && d.frase, sub].filter(Boolean).flatMap(x => quebra2(x, 36, tw)), t = quebra(tit, cheio ? 92 : 72, tw, cheio || lin.length > 1 ? 1 : 2), y0 = cheio ? arte + 48 : pad + 14, by = Math.max(cheio ? arte + 256 : pad + arte + 42, y0 + t.h + 66 + lin.length * 48), h = by + (cheio ? 214 : 184);
    return { w, h, x: (W - w) / 2, y: cheio ? (H - h) / 2 : H * .74 - h / 2, comBoneco: 1, pinta() {
      const c = K.c; if (F) sombreia(() => { redondo(0, 0, w, h, canto() + 20); c.fillStyle = F; c.fill(); });
      c.save(); redondo(pad, pad, cheio ? w : arte, arte, Math.max(16, canto())); c.clip(); c.fillStyle = cheio && d.base === DIA ? '#dddad0' : DIA; c.fillRect(pad, pad, cheio ? w : arte, arte); const aw = cheio ? w : arte;
      if (d.figura) { const f = d.figura, q = Math.max(arte * .9 / f.height, Math.min(aw * .7 / f.width, arte * 1.5 / f.height)); c.drawImage(f, pad + (aw - f.width * q) / 2, pad + arte * .06, f.width * q, f.height * q); } else selo(d, pad + (aw - arte * .5) / 2, pad + arte * .25, arte * .5); c.restore();
      bloco(t, tx, y0, cor); lin.forEach((l, i) => linhaDe(l, tx, y0 + t.h + 58 + i * 48, 36, cor, leg));
      const bw = w - 2 * pad; alfa(.3, () => { redondo(pad, by, bw, 12, 6); c.fillStyle = cor; c.fill(); }); redondo(pad, by, bw * .94, 12, 6); c.fillStyle = cor; c.fill(); c.beginPath(); c.arc(pad + bw * .94, by + 6, 18, 0, 7); c.fill(); linhaDe('0:00', pad, by + 62, 32, cor, leg); linhaDe(min ? `${min[0]}:00` : '1:00', pad + bw, by + 62, 32, cor, { ...leg, ao: 'right' });
      const cy = by + (cheio ? 146 : 96), tri = (x, s) => { c.beginPath(); c.moveTo(x - s * 26, cy - 28); c.lineTo(x + s * 22, cy); c.lineTo(x - s * 26, cy + 28); c.closePath(); c.fill(); c.fillRect(x + (s > 0 ? 22 : -30), cy - 28, 8, 56); }; c.fillStyle = cor; tri(w / 2 - 170, -1); tri(w / 2 + 170, 1); redondo(w / 2 - 28, cy - 38, 20, 76, 5); c.fill(); redondo(w / 2 + 8, cy - 38, 20, 76, 5); c.fill();
    } };
  }],
});
// legenda de filme: até duas linhas, sem mexer no tamanho da letra
function quebra2(t, px, w) { fonte(px, 650, SIM); const l = ['']; for (const p of t.split(/\s+/)) { const x = `${l.at(-1)} ${p}`.trim(); if (larg(x) > w && l.at(-1)) l.push(p); else l[l.length - 1] = x; } if (l.length > 2) { l.length = 2; l[1] = cabe(`${l[1]}…`, w); } return l; }

// ---------- fundos: a textura vai por cima da cor escolhida, sempre bem de leve, para o texto continuar lendo
Z.TEXTURAS = {
  degrade: ['Degradê', (c, H, b) => { const g = c.createLinearGradient(0, 0, W * .5, H); g.addColorStop(0, mistura(b, '#ffffff', .1)); g.addColorStop(1, mistura(b, '#000000', contraste(b, '#ffffff') < 1.6 ? .14 : .4)); c.fillStyle = g; c.fillRect(0, 0, W, H); }],
  listras: ['Listras', (c, H, b, k) => { c.strokeStyle = k; c.lineWidth = 46; for (let x = -H; x < W + H; x += 130) { c.beginPath(); c.moveTo(x, H + 60); c.lineTo(x + H + 60, 0); c.stroke(); } }],
  pontos: ['Pontos', (c, H, b, k) => { c.fillStyle = k; for (let y = 0, i = 0; y < H + 40; y += 44, i++) for (let x = i % 2 ? 22 : 0; x < W + 30; x += 44) { const r = 3 + 15 * Math.abs(y / H - .5) * 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }],
  grade: ['Caderno', (c, H, b, k) => { c.fillStyle = k; for (let x = 54; x < W; x += 54) c.fillRect(x, 0, 3, H); for (let y = 54; y < H; y += 54) c.fillRect(0, y, W, 3); }],
  raios: ['Raios', (c, H, b, k) => { c.fillStyle = k; const R = H * 1.2, n = 18; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; c.beginPath(); c.moveTo(W / 2, H * .42); c.arc(W / 2, H * .42, R, a, a + Math.PI / n); c.closePath(); c.fill(); } }],
  aneis: ['Anéis', (c, H, b, k) => { c.strokeStyle = k; c.lineWidth = 34; for (let r = 90; r < H; r += 110) { c.beginPath(); c.arc(W * .82, H * .2, r, 0, 7); c.stroke(); } }],
  corte: ['Corte', (c, H, b, k) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, H * .62); c.lineTo(W, H * .4); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill(); }],
  onda: ['Ondas', (c, H, b, k) => { c.strokeStyle = k; c.lineWidth = 14; for (let y = 0; y < H + 60; y += 64) { c.beginPath(); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, y + Math.sin(x / 90 + y / 130) * 24); c.stroke(); } }],
};
// ---------- efeitos da foto, só com misturas que todo celular sabe fazer. Os filtros de luz e cor ficam no filtros.js
const camada = (c, [x, y, w, h], modo, cor, a = 1) => { c.save(); c.globalCompositeOperation = modo; c.globalAlpha = a; c.fillStyle = cor; c.fillRect(x, y, w, h); c.restore(); };
let grao = null; const areia = () => { if (grao) return grao; grao = document.createElement('canvas'); grao.width = grao.height = 160; const g = grao.getContext('2d'), i = g.createImageData(160, 160); for (let k = 0, s = 7; k < i.data.length; k += 4) { s = (s * 16807) % 2147483647; const v = s % 256; i.data[k] = i.data[k + 1] = i.data[k + 2] = v; i.data[k + 3] = 255; } g.putImageData(i, 0, 0); return grao; };
Z.EFEITOS = {
  grao: ['Granulada', (c, a) => { camada(c, a, 'saturation', '#808080'); c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .34; c.fillStyle = c.createPattern(areia(), 'repeat'); c.fillRect(...a); c.restore(); }],
};
Z.BORDAS = {
  linha: ['Linha', (c, H, t) => { c.strokeStyle = t.T; c.lineWidth = 6; redondo(36, 36, W - 72, H - 72, canto()); c.stroke(); }],
  grossa: ['Grossa', (c, H, t) => { const igual = t.base === t.A; c.strokeStyle = igual ? t.O : t.A; c.lineWidth = 72; c.strokeRect(0, 0, W, H); }],
  branca: ['Branca', (c, H) => { c.strokeStyle = '#ffffff'; c.lineWidth = 80; c.strokeRect(0, 0, W, H); }],
  cantos: ['Cantos', (c, H, t) => { c.strokeStyle = t.T; c.lineWidth = 12; const b = 48, l = 120; for (const [x, y, sx, sy] of [[b, b, 1, 1], [W - b, b, -1, 1], [b, H - b, 1, -1], [W - b, H - b, -1, -1]]) { c.beginPath(); c.moveTo(x + sx * l, y); c.lineTo(x, y); c.lineTo(x, y + sy * l); c.stroke(); } }],
  filme: ['Filme', (c, H) => { c.fillStyle = '#0d0d0c'; c.fillRect(0, 0, 78, H); c.fillRect(W - 78, 0, 78, H); c.fillStyle = '#f1efe9'; for (let y = 22; y < H; y += 74) for (const x of [20, W - 58]) { redondo(x, y, 38, 46, 8); c.fill(); } }],
};

// ---------- peças soltas: cada uma tem o seu lugar, tamanho, giro, jeito e cor
const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
Z.JEITOS = [['Solta'], ['Cheia'], ['Branca'], ['Contorno'], ['Grande']];
Z.solta = (d, p) => {
  const c = K.c, s = p.s || 0, num = d.tudo[p.t], bg = s === 1 ? p.c || (mesmaCor(d) ? d.O : d.A) : s === 2 ? '#ffffff' : null, cor = s === 1 ? sobre(bg) : s === 2 ? (p.c && contraste(p.c, '#ffffff') >= 3 ? p.c : TINTA) : p.c || d.T;
  const veste = (w, h, px, py, f) => { const a = w + 2 * px, b = h + 2 * py; return { w: a, h: b, pinta() { if (bg) sombreia(() => { redondo(0, 0, a, b, Math.min(b / 2, canto() * 1.4)); c.fillStyle = bg; c.fill(); }, '#0004', 30, 8); if (s === 3) { redondo(4, 4, a - 8, b - 8, Math.min(b / 2, canto() * 1.4)); c.strokeStyle = cor; c.lineWidth = 7; c.stroke(); } c.save(); c.translate(px, py); if (!bg && d.temFoto) { c.shadowColor = contraste(cor, '#000000') > 6 ? '#0009' : '#fff9'; c.shadowBlur = 16; } f(); c.restore(); } }; };
  const px = s && s < 4 ? 44 : 6, py = s && s < 4 ? 30 : 6;
  if (p.t === 'emoji') { c.font = `210px ${EMOJI}`; if ('letterSpacing' in c) c.letterSpacing = '0px'; const w = larg(p.txt); return { w, h: 230, pinta() { c.font = `210px ${EMOJI}`; if ('letterSpacing' in c) c.letterSpacing = '0px'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#000'; c.fillText(p.txt, 0, 190); } }; }
  if (p.t === 'personal') { if (!d.puro.personal) return null; const o = { ...d, personal: d.puro.personal, A: s === 1 ? sobre(bg) : d.A, O: s === 1 ? bg : d.O }; if (s === 4) return { w: 240, h: 240, pinta: () => selo(o, 0, 0, 240) }; const a = assina(o, 84, cor); return veste(a.w, a.h, px, py - (s ? 6 : 0), () => a.pinta(0, 0)); }
  if (p.t === 'semana') { const r = s === 4 ? 56 : 40, vao = r * 2.4, w = vao * 6 + r * 2, on = s === 1 ? cor : p.c || (s === 2 || !mesmaCor(d) ? (p.c || d.A) : d.O); return veste(w, r * 2, px, py, () => d.semana.forEach((f, i) => { const x = r + i * vao; c.beginPath(); c.arc(x, r, r - 3, 0, 7); if (f === true) { c.fillStyle = on; c.fill(); } else { c.strokeStyle = cor; c.lineWidth = 5; c.stroke(); if (f) { c.fillStyle = on; redondo(x - r * .55, r - r * .13, r * 1.1, r * .26, r * .13); c.fill(); } } if (f !== 'meio') linhaDe('STQQSSD'[i], x, r * 1.36, r * .96, f ? sobre(on) : cor, { peso: 700, fam: SIM, ao: 'center' }); })); }
  if (num) {
    const [n, u, nome] = num, g = s === 4 ? 250 : 120, m = (fonte(g), larg(n)), mu = u ? (fonte(g * .44, 650, SIM), larg(u) + g * .12) : 0; if (s !== 4) return veste(m + mu, g * .76, px, py, () => { linhaDe(n, 0, g * .75, g, cor); if (u) linhaDe(u, m + g * .12, g * .75, g * .44, cor, leg); });
    const ml = (fonte(56, 650, SIM), larg(nome)); return veste(Math.max(m, ml), g * .76 + 76, 6, 6, () => { linhaDe(n, 0, g * .75, g, cor); linhaDe(nome, 6, g * .76 + 68, 56, cor, leg); });
  }
  const t = p.t === 'texto' ? p.txt : d.puro[p.t]; if (!t) return null; const q = quebra(t, s === 4 ? 190 : 92, s === 4 ? 900 : 780, s === 4 ? 3 : 2), w = (fonte(q.px), Math.max(...q.ls.map(larg)));
  return veste(w, q.h, px, py, () => bloco(q, s ? w / 2 : 0, 0, cor, s ? 'center' : 'left'));
};
}
