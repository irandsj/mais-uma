// O desenho da imagem para postar. Recebe os dados do treino e as escolhas do aluno e pinta tudo num canvas de 1080 de largura.
// Cada modelo devolve um bloco { w, h, x, y, giro, pinta }: a tela mexe nele com o dedo (lugar e tamanho) sem saber o que tem dentro.
{
const { LETRAS, contraste, mistura, sobre } = MU.marca;
const W = 1080, M = 84, ALTURA = { story: 1920, post: 1350, quadrado: 1080 }, NOITE = '#141413', DIA = '#f1efe9';
let c, L, TR = '', SB = NOITE; // o contexto, a letra da vez, o jeito dela e a cor da sombra dura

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
// só o contorno da letra. Feito à parte e apagado por dentro: em várias letras de celular os traços se cruzam no meio
function oco(l, x, b, px, cor, ao = 'left', peso) {
  fonte(px, peso); const m = larg(l), e = Math.max(3, px * .03), f = Math.ceil(e + px * .1), t = document.createElement('canvas'), g = t.getContext('2d'); t.width = Math.ceil(m + 2 * f); t.height = Math.ceil(px * 1.6);
  g.font = c.font; if ('letterSpacing' in c) g.letterSpacing = c.letterSpacing; g.lineJoin = 'round'; g.lineWidth = e * 2; g.strokeStyle = cor; g.strokeText(l, f, px * 1.15); g.globalCompositeOperation = 'destination-out'; g.fillText(l, f, px * 1.15); c.drawImage(t, (ao === 'center' ? x - m / 2 : ao === 'right' ? x - m : x) - f, b - px * 1.15);
}
const JEITO = {
  contorno(l, x, b, px, cor, o) { if (px < 70) linhaDe(l, x, b, px, cor, o); else oco(l, x, b, px, cor, o.ao, o.peso); },
  sombra(l, x, b, px, cor, o) { const s = px * .05; linhaDe(l, x + s, b + s, px, contraste(SB, cor) < 1.6 ? sobre(cor) : SB, o); linhaDe(l, x, b, px, cor, o); },
  inclinada(l, x, b, px, cor, o) { c.save(); c.transform(1, 0, -.2, 1, .2 * b, 0); linhaDe(l, x, b, px, cor, o); c.restore(); },
  fundo(l, x, b, px, cor, o) { fonte(px, o.peso); const m = larg(l), g = px * .1; c.fillStyle = cor; c.fillRect((o.ao === 'center' ? x - m / 2 : o.ao === 'right' ? x - m : x) - g, b - px * .84, m + 2 * g, px * .99); linhaDe(l, x, b, px, sobre(cor), o); },
};
const bloco = (q, x, y, cor, ao = 'left', peso) => q.ls.forEach((l, i) => (JEITO[TR] || linhaDe)(l, x, y + q.px * (.76 + i * .98), q.px, cor, { ao, peso }));
const redondo = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); };
const canto = () => L[5] * 2.2;
const SIM = '-apple-system, system-ui, "Segoe UI", Roboto, sans-serif', MONO = LETRAS.maquina[1];

// números lado a lado: "42 min   5.840 kg". Quebra a linha se não couber
function numeros(l, w, px, cor, cor2, ao = 'left') {
  const com = ([, u, , de]) => de ? `${u} ${de}` : u; // no recorde, o nome do exercício vai junto do "kg"
  const mede = s => { const [n] = s, u = com(s); fonte(px); const a = larg(n); fonte(px * .46, 650, SIM); return a + (u ? larg(u) + px * .14 : 0); }, vao = px * .5, filas = [[]]; let x = 0;
  for (const s of l) { const m = mede(s); if (x && x + m > w) { filas.push([]); x = 0; } filas.at(-1).push([s, m]); x += m + vao; }
  return { h: filas.length * px * 1.04 - px * .26, pinta(x0, y) { filas.forEach((f, i) => { const t = f.reduce((a, [, m]) => a + m, 0) + vao * (f.length - 1); let x = ao === 'center' ? x0 + (w - t) / 2 : x0; const b = y + px * (.76 + i * 1.04);
    for (const [s, m] of f) { const [n] = s, u = com(s); linhaDe(n, x, b, px, cor); if (u) { fonte(px); const a = larg(n); linhaDe(u, x + a + px * .14, b, px * .46, cor2 || cor, { peso: 650, fam: SIM }); } x += m + vao; } }); } };
}
// a logo do personal; sem logo, a foto; sem foto, as iniciais
function selo(d, x, y, h) {
  const { img, logo, ini } = d.personal || {}; c.save(); redondo(x, y, h, h, logo ? Math.min(h * .28, canto()) : h);
  if (img) { c.fillStyle = '#fff'; if (logo) c.fill(); c.clip(); const q = (logo ? Math.min : Math.max)(h / img.width, h / img.height) * (logo ? .86 : 1); c.drawImage(img, x + (h - img.width * q) / 2, y + (h - img.height * q) / 2, img.width * q, img.height * q); }
  else { c.fillStyle = d.A; c.fill(); if (ini) linhaDe(ini, x + h / 2, y + h * .655, h * .42, d.O, { ao: 'center', peso: 800, fam: SIM }); else { c.fillStyle = d.O; c.fillRect(x + h * .42, y + h * .22, h * .16, h * .56); c.fillRect(x + h * .22, y + h * .42, h * .56, h * .16); } }
  c.restore();
}
// a assinatura: a logo e o nome do personal
function assina(d, h, cor) {
  if (!d.personal) return { w: 0, h: 0, pinta() {} };
  fonte(h * .54, 750); const nome = caixa(d.personal.nome), t = larg(nome);
  return { w: h * 1.28 + t, h, pinta(x, y) {
    selo(d, x, y, h); linhaDe(nome, x + h * 1.28, y + h * .69, h * .54, cor, { peso: 750 });
  } };
}
const juntas = d => [d.data, d.hora, d.eu].filter(Boolean).join('  •  ');
// empilha partes com espaços; cada parte é [altura, pinta(y), espaço antes]
const pilha = l => { l = l.filter(p => p && p[0] > 0); let h = 0; const ys = l.map(([a, , s = 0], i) => { h += i ? s : 0; const y = h; h += a; return y; }); return { h, pinta: () => l.forEach(([, f], i) => f(ys[i])) }; };
const junto = ([n, u, , de]) => `${de ? `${de} ` : ''}${n} ${u || ''}`.trim(), noLado = (f, x, s) => f && [f[0], y => { c.save(); c.translate(x, 0); f[1](y); c.restore(); }, s];
const frase = (d, w, px, cor, ao) => { if (!d.frase) return null; const q = quebra(d.frase, px, w, 3, 700); return [q.h + px * .2, y => bloco(q, ao === 'center' ? w / 2 : 0, y, cor, ao, 700)]; };

const MODELOS = {
  rodape: ['Rodapé', (d, H) => {
    // na corrida os km são o título grande, e o nome vai miúdo em cima
    const km = d.corrida && d.stats[0]?.[2] === 'Distância' && d.stats[0], l = km ? d.stats.slice(1) : d.stats;
    const w = W - 2 * M, n = km ? quebra(`${km[0]} ${km[1]}`, d.baixo ? 150 : 260, w, 1) : d.nome && quebra(d.nome, d.baixo ? 108 : 190, w, 2), s = l.length && numeros(l, w, d.baixo ? 64 : 92, d.T, d.T), a = assina(d, d.baixo ? 52 : 68, d.T), j = juntas(d), v = d.baixo ? .6 : 1;
    const p = pilha([km && d.nome && [d.baixo ? 40 : 56, y => linhaDe(d.nome, 0, y + (d.baixo ? 40 : 56), d.baixo ? 46 : 64, d.T, { peso: 650, fam: SIM }), 22 * v], n && [n.h, y => bloco(n, 0, y, d.T)], frase(d, w, d.baixo ? 42 : 58, d.T) && [...frase(d, w, d.baixo ? 42 : 58, d.T), 34 * v], s && [s.h, y => s.pinta(0, y), 46 * v], j && [30, y => linhaDe(j, 0, y + 30, d.baixo ? 34 : 40, d.T, { peso: 650, fam: SIM }), 40 * v], a.h && [a.h, y => a.pinta(0, y), 46 * v]]);
    return { w, h: p.h, x: M, y: H - p.h - (H > 1500 ? 190 : 84), pinta: p.pinta, escuro: 1 };
  }],
  quilos: ['Número gigante', (d, H) => {
    const lado = H < 1500 && d.figura && !d.temFoto, w = lado ? 520 : W - 2 * M, [g, u] = d.grande, q = quebra(g, lado ? 330 : d.baixo ? 230 : H < 1200 ? 430 : 620, w, d.stats.length ? 1 : 3), n = d.nome && d.stats.length && quebra(d.nome, d.baixo ? 68 : 104, w, 2), resto = d.stats.filter(s => s[0] !== g), s = resto.length && numeros(resto, w, d.baixo ? 56 : 72, d.T, d.T), a = assina(d, d.baixo ? 48 : 64, d.T), j = juntas(d);
    if (d.baixo) { const l2 = [...resto.map(junto), j, d.personal?.nome].filter(Boolean).join('  •  '), p = pilha([[q.h, y => { bloco(q, 0, y, d.D); if (u) { fonte(q.px); const m = larg(q.ls[0]); linhaDe(caixa(u), m + 18, y + q.h, 64, d.D); } }], n && [n.h, y => bloco(n, 0, y, d.T), 26], noLado(frase(d, w, 42, d.T), 0, 20), l2 && [34, y => { fonte(34, 650, SIM); linhaDe(l2, 0, y + 30, Math.min(36, 34 * w / larg(l2)), d.T, { peso: 650, fam: SIM }); }, 28]]); return { w, h: p.h, x: M, y: H - p.h - 60, pinta: p.pinta, escuro: 1 }; }
    const p = pilha([[q.h, y => bloco(q, 0, y, d.D)], u && [d.baixo ? 46 : 70, y => linhaDe(caixa(u), 0, y + (d.baixo ? 44 : 68), d.baixo ? 58 : 92, d.D), 18], n && [n.h, y => bloco(n, 0, y, d.T), d.baixo ? 24 : 40], frase(d, w, 52, d.T) && [...frase(d, w, 52, d.T), 30], s && [s.h, y => s.pinta(0, y), 36], j && [30, y => linhaDe(j, 0, y + 30, 40, d.T, { peso: 650, fam: SIM }), 36], a.h && [a.h, y => a.pinta(0, y), 44]]);
    return { w, h: p.h, x: M, y: lado ? (H - p.h) / 2 : H - p.h - (H > 1500 ? 190 : 84), pinta: p.pinta, escuro: lado ? 0 : 1, lado };
  }],
  moldura: ['Moldura', (d, H) => {
    const b = 52, w = W - 2 * b, dentro = w - 24, n = d.nome && quebra(d.nome, H < 1200 ? 92 : 150, dentro, H < 1200 ? 1 : 2), s = d.stats.length && numeros(d.stats, dentro, 78, d.O, d.O), a = assina({ ...d, A: d.O, O: d.A }, 60, d.O), j = juntas(d);
    const p = pilha([n && [n.h, y => bloco(n, 0, y, d.O)], frase(d, dentro, 50, d.O) && [...frase(d, dentro, 50, d.O), 28], s && [s.h, y => s.pinta(0, y), 38], j && [28, y => linhaDe(j, 0, y + 28, 38, d.O, { peso: 650, fam: SIM }), 34], a.h && [a.h, y => a.pinta(0, y), 38]]);
    const base = H > 1500 ? 150 : 62, y = H - p.h - base; return { w: dentro, h: p.h, x: b + 12, y, pinta: p.pinta, fixo: 1, janela: [b, H > 1500 ? 130 : b, w, y - 52 - (H > 1500 ? 130 : b)] };
  }],
  placar: ['Placar', (d, H) => {
    const w = 760, n = d.nome && quebra(d.nome, 84, w - 96, 2), cab = pilha([n && [n.h, y => bloco(n, 0, y, d.O)], noLado(frase(d, w - 96, 44, d.O), 0, 22)]), topo = cab.h ? cab.h + 76 : 30, l = [...d.stats, d.data && [d.data, '', 'Dia'], d.hora && [d.hora, '', 'Hora'], d.eu && [d.eu, '', 'Nome']].filter(Boolean); if (!l.length) l.push(['1', '', 'Treino']); const lh = d.baixo ? 92 : 128, k = lh / 128, a = assina(d, 56, '#161615'), h = topo + l.length * lh + (a.h ? 116 : 24);
    return { w, h, x: (W - w) / 2, y: H * .66 - h / 2, pinta() {
      c.save(); c.shadowColor = '#0005'; c.shadowBlur = 50; c.shadowOffsetY = 16; redondo(0, 0, w, h, canto()); c.fillStyle = '#ffffff'; c.fill(); c.restore();
      c.save(); redondo(0, 0, w, h, canto()); c.clip(); c.fillStyle = d.A; c.fillRect(0, 0, w, topo); c.restore(); if (cab.h) { c.save(); c.translate(48, 40); cab.pinta(); c.restore(); }
      l.forEach(([g, , nome], i) => { const y = topo + i * lh; if (i) { c.fillStyle = '#e4e2dc'; c.fillRect(48, y, w - 96, 3); } linhaDe(nome, 48, y + 80 * k, 46, '#5a5954', { peso: 650, fam: SIM }); linhaDe(g, w - 48, y + 90 * k, d.baixo ? 70 : 88, '#161615', { ao: 'right' }); });
      if (a.h) { c.fillStyle = '#e4e2dc'; c.fillRect(48, h - 114, w - 96, 3); a.pinta(48, h - 84); }
    } };
  }],
  lista: ['Lista', (d, H) => {
    const w = W - 2 * M, baixo = H < 1500, n = d.nome && quebra(d.nome, d.baixo ? 74 : baixo ? 96 : 132, w, baixo ? 1 : 2), px = d.baixo ? 40 : baixo ? 44 : d.exs.length > 6 ? 46 : 54, vao = px * (d.baixo ? 1.4 : 1.62), l = d.exs.slice(0, d.baixo ? H < 1200 ? 2 : 3 : H < 1200 ? 4 : baixo ? 6 : d.temFoto ? 6 : 9), s = d.stats.length && numeros(d.stats, w, d.baixo ? 54 : 72, d.T, d.T), a = assina(d, d.baixo ? 46 : 62, d.T), j = juntas(d);
    const p = pilha([n && [n.h, y => bloco(n, 0, y, d.D)], noLado(frase(d, w, 48, d.T), 0, 26), l.length && [l.length * vao, y => l.forEach(([nome, kg], i) => { const b = y + i * vao + vao * .66; fonte(px, 750, SIM); const m = kg ? larg(kg) + 36 : 0; linhaDe(kg, w, b, px, d.T, { ao: 'right', peso: 750, fam: SIM }); let t = nome; fonte(px, 600, SIM); while (larg(t) > w - m && t.length > 4) t = `${t.replace('…', '').slice(0, -1).trim()}…`; linhaDe(t, 0, b, px, d.T, { peso: 600, fam: SIM }); c.globalAlpha = .26; c.fillStyle = d.T; c.fillRect(0, y + (i + 1) * vao - 2, w, 2); c.globalAlpha = 1; }), 30], s && [s.h, y => s.pinta(0, y), 44], j && [30, y => linhaDe(j, 0, y + 30, 38, d.T, { peso: 650, fam: SIM }), 40], a.h && [a.h, y => a.pinta(0, y), 46]]);
    return { w, h: p.h, x: M, y: H - p.h - (H > 1500 ? 190 : 84), pinta: p.pinta, escuro: 1 };
  }],
  carimbo: ['Carimbo', (d, H) => {
    if (d.base === d.A && !d.temFoto) d = { ...d, A: d.O, O: d.A };
    const r = d.baixo ? 270 : 330, [g, u] = d.grande, roda0 = [d.nome, d.data].filter(Boolean).join(' • '), volta = `${(roda0 || d.personal?.nome || 'Mais uma').toUpperCase()} • `;
    // o que não cabe na roda vai numa etiqueta embaixo
    const tinta = '#161615', a = roda0 ? assina(d.base === d.A || contraste(d.A, '#ffffff') > 1.5 ? d : { ...d, A: d.O, O: d.A }, 52, tinta) : { h: 0 }, lw = 640, et = pilha([noLado(frase(d, lw, 46, tinta, 'center'), 0, 0), noLado(frase({ frase: [...d.stats.slice(1).map(junto), d.hora, d.eu].filter(Boolean).join('  •  ') }, lw, 42, tinta, 'center'), 0, 22), a.h && [a.h, y => a.pinta((lw - a.w) / 2, y), 26]]), eh = et.h ? et.h + 64 : 0;
    const lado = d.baixo && eh; return { w: lado ? r * 2 + lw + 100 : r * 2, h: lado ? r * 2 : r * 2 + (eh && eh + 20), x: lado ? (W - r * 2 - lw - 100) / 2 : (W - r * 2) / 2, y: H * .66 - r - eh * .75, giro: lado ? -3 : -12, pinta() {
      if (eh) { c.save(); c.shadowColor = '#0005'; c.shadowBlur = 40; c.shadowOffsetY = 12; const ex = lado ? r * 2 + 20 : r - lw / 2 - 40, ey = lado ? r - eh / 2 : r * 2 + 20; redondo(ex, ey, lw + 80, eh, canto()); c.fillStyle = '#ffffff'; c.fill(); c.shadowColor = 'transparent'; c.translate(ex + 40, ey + 32); et.pinta(); c.restore(); }
      c.save(); c.translate(r, r); c.fillStyle = d.A; c.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, q = r - (i % 2 ? 16 : 0); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill();
      c.strokeStyle = d.O; c.lineWidth = 5; for (const q of [r - 34, r - 112]) { c.beginPath(); c.arc(0, 0, q, 0, 7); c.stroke(); }
      const raio = r - 88; let px = 50; fonte(px, 800); if ('letterSpacing' in c) c.letterSpacing = '0px'; const roda = 2 * Math.PI * raio, vezes = Math.max(1, Math.floor(roda / larg(volta))), t = volta.repeat(vezes); if (larg(t) > roda) { px *= roda / larg(t); fonte(px, 800); if ('letterSpacing' in c) c.letterSpacing = '0px'; }
      const folga = (roda - larg(t)) / t.length; c.fillStyle = d.O; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; let a = -Math.PI / 2; for (const x of t) { const m = larg(x) + folga; a += m / 2 / raio; c.save(); c.rotate(a + Math.PI / 2); c.fillText(x, 0, -raio + 2); c.restore(); a += m / 2 / raio; }
      const q = quebra(g, 190, (r - 140) * 1.72, 1); bloco(q, 0, -q.h / 2 - (u ? 30 : 0), d.O, 'center'); if (u) linhaDe(caixa(u), 0, q.h / 2 + 40, 58, d.O, { ao: 'center', peso: 800 });
      c.restore();
    } };
  }],
  faixa: ['Faixa', (d, H) => {
    // cada fita leva um assunto inteiro: nada ligado fica escondido fora da imagem
    const une = l => `${l.map(caixa).join('   +   ')}   +   `, st = d.stats.map(junto), ex = [d.data, d.hora, d.eu, d.personal?.nome].filter(Boolean), g = d.nome ? [d.nome] : st.length ? st : ex.length ? ex : [d.frase || 'Mais uma'];
    const igual = d.base === d.A && !d.temFoto, clara = d.temFoto || igual || d.nada ? (d.O === '#ffffff') !== igual : d.base === NOITE, fino = [clara ? '#ffffff' : '#161615', clara ? '#161615' : '#ffffff'], forte = igual ? [d.O, d.A] : [d.A, d.O];
    const fitas = [d.frase && g[0] !== d.frase && [[d.frase], 68], g !== st && st.length && [st, 68], [g, 112], g !== ex && ex.length && [ex, 68]].filter(Boolean); if (fitas.length < 2) fitas.unshift([g, 68]);
    const z = d.baixo ? .66 : 1; let y = 0; const l = fitas.map(([x, px0], i) => { const px = px0 * z, t = une(x); fonte(px); const q = Math.max(px * .56, Math.min(px, px * W * .97 / larg(t))), grande = px0 > 100, alto = grande ? Math.max(130 * z, q * 1.57) : 116 * z; y += (i ? 62 * z : 0) + alto / 2; const f = { t, px: q, alto, y, giro: grande ? -5 : i % 2 ? 2 : 3, cor: grande ? forte : fino, dx: d.frase || !d.nome || grande ? 0 : 420 }; y += alto / 2; return f; });
    return { w: W, h: y, x: 0, y: d.temFoto ? H - y - (H > 1500 ? 170 : 48) : H * .72 - y / 2, preso: 1, pinta() {
      for (const f of l) { c.save(); c.translate(W / 2, f.y); c.rotate(f.giro * Math.PI / 180); c.shadowColor = '#0005'; c.shadowBlur = 30; c.shadowOffsetY = 8; c.fillStyle = f.cor[0]; c.fillRect(-W, -f.alto / 2, W * 2, f.alto); c.shadowColor = 'transparent'; fonte(f.px); const m = larg(f.t); for (let x = 40 - W * .5 - f.dx % m - m; x < W; x += m) linhaDe(f.t, x, f.px * .36, f.px, f.cor[1]); c.restore(); }
    } };
  }],
  vertical: ['De lado', (d, H) => {
    const alto = d.temFoto ? H * (H > 1500 ? .42 : .38) : Math.min(H * .7, 1240), q = quebra(d.nome || d.grande.slice(0, 2).join(' '), d.temFoto ? 110 : (d.nome || '').length > 22 ? 150 : 260, alto, d.temFoto || (d.nome || '').length > 22 ? 2 : 1), a = assina(d, 62, d.T), l = d.nome ? d.stats : d.stats.slice(1), h = alto, lado = q.h * 1.08, j = juntas(d), f = d.frase && quebra(d.frase, 48, W - 2 * M - lado - 40, 4, 700), k = Math.min(1, alto / ((a.h ? 110 : 0) + (j ? 70 : 0) + (f ? f.h + 50 : 0) + l.length * 168 + 1));
    return { w: W - 2 * M, h, x: M, y: d.temFoto ? H - alto - (H > 1500 ? 190 : 56) : (H - alto) / 2 + (H > 1500 ? 60 : 30), escuro: d.temFoto ? 1 : 'todo', preso: 1, pinta() {
      c.save(); c.translate(0, alto); c.rotate(-Math.PI / 2); bloco(q, 0, 0, d.D); c.restore(); const w = W - 2 * M; c.save(); c.translate(w * (1 - k), h * (1 - k)); c.scale(k, k);
      let y = h - (a.h ? 110 : 0); if (j) { linhaDe(j, w, y, 38, d.T, { ao: 'right', peso: 650, fam: SIM }); y -= 70; } if (f) { bloco(f, w, y - f.h, d.T, 'right', 700); y -= f.h + 50; } for (const [n, u, nome] of [...l].reverse()) { linhaDe(nome, w, y, 38, d.T, { ao: 'right', peso: 650, fam: SIM }); linhaDe(n, w, y - 46, 104, d.T, { ao: 'right' }); y -= 168; }
      if (a.h) a.pinta(Math.max(lado + 30, w - a.w), h - a.h); c.restore();
    } };
  }],
  recibo: ['Recibo', (d, H) => {
    const w = 660, b = 44, px = 34, l = d.exs.slice(0, d.baixo ? 0 : 8), dx = '#1b1b1a', par = [...l.map(([n, k]) => [n, k]), ...(d.baixo ? [] : [null]), ...d.stats.map(([n, u, nome]) => [nome, `${n}${u && !['h'].includes(u) ? ` ${u}` : ''}`])], fim = ['']; if (d.frase) { fonte(28, 700, MONO); for (const p of d.frase.toUpperCase().split(/\s+/)) { const x = `${fim.at(-1)} ${p}`.trim(); if (larg(x) > w - 2 * b && fim.at(-1)) fim.push(p); else fim[fim.length - 1] = x; } } else fim[0] = 'PAGO COM SUOR'; const sobe = (fim.length - 1) * 36, h = 250 + par.length * 54 + (d.baixo ? 60 : 190) + sobe;
    return { w, h, x: (W - w) / 2, y: Math.max(60, H * .56 - h / 2), giro: 2, pinta() {
      c.save(); c.shadowColor = '#0006'; c.shadowBlur = 50; c.shadowOffsetY = 18; c.fillStyle = '#fdfcf7'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h); for (let i = 1; i <= 22; i++) c.lineTo(w - i * 30, h + (i % 2 ? 18 : 0)); c.closePath(); c.fill(); c.restore();
      const o = { fam: MONO, peso: 700 }, cabe = (t, m) => { fonte(px, 600, MONO); while (larg(t) > m && t.length > 3) t = `${t.replace('…', '').slice(0, -1)}…`; return t; }, traco = y => { c.strokeStyle = dx; c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(b, y); c.lineTo(w - b, y); c.stroke(); c.setLineDash([]); };
      linhaDe(cabe((d.personal?.nome || 'Mais Uma').toUpperCase(), w - 2 * b), w / 2, 78, 40, dx, { ...o, ao: 'center' }); if (d.nome) linhaDe(cabe(d.nome.toUpperCase(), w - 2 * b), w / 2, 134, px, dx, { ...o, ao: 'center' }); linhaDe([d.data, d.hora, d.eu].filter(Boolean).join('  '), w / 2, d.nome ? 184 : 150, 30, dx, { fam: MONO, peso: 500, ao: 'center' }); traco(216);
      let y = 272; for (const p of par) { if (!p) { traco(y - 12); y += 54; continue; } fonte(px, 700, MONO); const m = larg(p[1] || ''); linhaDe(p[1] || '', w - b, y, px, dx, { ...o, ao: 'right' }); linhaDe(cabe(p[0], w - 2 * b - m - 20), b, y, px, dx, { fam: MONO, peso: 500 }); y += 54; }
      c.fillStyle = dx; let x = b, k = 7; while (!d.baixo && x < w - b - 8) { k = (k * 73 + 11) % 97; const g = 3 + k % 4 * 3; c.fillRect(x, h - 150 - sobe, Math.min(g, w - b - x), 84); x += g + 4 + k % 3 * 4; } fim.forEach((l, i) => linhaDe(l, w / 2, h - 24 - sobe + i * 36, 28, dx, { ...o, ao: 'center' }));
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
// lx e ly são o quanto ela pode andar para cada lado; quando sobra altura, mostra mais a parte de cima, onde fica o rosto
// dá para afastar até a foto caber inteira (zMin); a deitada já começa mais afastada, para a pessoa aparecer (zIni)
const sobraDe = (img, [, , w, h]) => img.width / img.height / (w / h), zMin = (img, a) => Math.min(sobraDe(img, a), 1 / sobraDe(img, a)), zIni = (img, a) => Math.min(1, Math.max(zMin(img, a), 1.5 / sobraDe(img, a)));
function lugarDaFoto(img, area, ajuste) {
  const [x, y, w, h] = area, { x: dx = 0, y: dy = 0, z = zIni(img, area) } = ajuste || {}, q = Math.max(w / img.width, h / img.height) * z, a = img.width * q, b = img.height * q, lx = Math.max(0, (a - w) / 2), ly = Math.max(0, (b - h) / 2);
  return { a, b, lx, ly, cx: x + w / 2 + Math.max(-lx, Math.min(lx, dx)), cy: b < h ? y + b / 2 + (h - b) * .25 : y + h / 2 + Math.max(-ly, Math.min(ly, dy + ly * .82)) }; // afastada, ela fica um pouco acima: o texto vem embaixo
}
// quando a foto não enche a área, atrás vai ela mesma, borrada e apagada: nunca sobra buraco
function atras(img, [x, y, w, h]) { const um = (de, n) => { const t = document.createElement('canvas'); t.width = n; t.height = Math.max(1, Math.round(n * h / w)); const g = t.getContext('2d'), dw = de.videoWidth || de.width, dh = de.videoHeight || de.height, q = Math.max(t.width / dw, t.height / dh); g.imageSmoothingQuality = 'high'; g.drawImage(de, (t.width - dw * q) / 2, (t.height - dh * q) / 2, dw * q, dh * q); return t; }; c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(um(um(um(img, 120), 24), 96), x, y, w, h); c.fillStyle = '#0006'; c.fillRect(x, y, w, h); c.restore(); }
function cobre(img, area, ajuste) { const { a, b, cx, cy } = lugarDaFoto(img, area, ajuste); if (a < area[2] - 1 || b < area[3] - 1) atras(img, area); c.drawImage(img, cx - a / 2, cy - b / 2, a, b); }
// as pontas da imagem escurecem (ou clareiam) para o texto de cima e de baixo aparecer sobre a foto
function pontas(H, claro) { const f = claro ? '#ffffff' : '#000000'; for (const [a, b, q] of [[0, H * .36, 'a6'], [H, H * .6, 'b3']]) { const g = c.createLinearGradient(0, a, 0, b); g.addColorStop(0, f + q); g.addColorStop(1, f + '00'); c.fillStyle = g; c.fillRect(0, Math.min(a, b), W, Math.abs(b - a)); } }
// só embaixo: a parte de cima fica limpa, porque é onde está o rosto
function fecho(H, claro, y) { const f = claro ? '#ffffff' : '#000000', g = c.createLinearGradient(0, y - 130, 0, y + 110); g.addColorStop(0, f + '00'); g.addColorStop(1, f + 'b8'); c.fillStyle = g; c.fillRect(0, y - 130, W, H - y + 130); }
// a foto desfocada atrás do cartão: encolhe bem e estica de volta, que todo celular sabe fazer
function borrada(img, H, rev, forca) { const t = document.createElement('canvas'); t.width = 18; t.height = Math.round(18 * H / W); const g = t.getContext('2d'), q = Math.max(t.width / img.width, t.height / img.height); g.imageSmoothingQuality = 'high'; const onde = [(t.width - img.width * q) / 2, (t.height - img.height * q) / 2, img.width * q, img.height * q]; g.drawImage(img, ...onde); if (rev) { g.globalAlpha = forca; g.drawImage(rev, ...onde); } c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(t, -40, -40, W + 80, H + 80); c.fillStyle = '#00000059'; c.fillRect(0, 0, W, H); }

// devolve onde ficou cada coisa que o dedo pode mexer
function pintar(tela, d0, e, { foto, corDaMarca, escala = 1, sem = -1, so }) {
  const Z = MU.cartaz, H = ALTURA[e.formato] || ALTURA.story; if (!so) { tela.width = W * escala; tela.height = H * escala; } c = tela.getContext('2d'); c.setTransform(escala, 0, 0, escala, 0, 0); L = LETRAS[e.letra] || LETRAS.forte; TR = e.traco || '';
  const t = tintas(e, corDaMarca), temFoto = e.fundo === 'foto' && !!foto, nada = e.fundo === 'nada', forca = e.forca ?? 1, rev = temFoto && forca && !foto.sombra ? Z.revela?.(foto, e.filtro, corDaMarca) : null, // a foto já com o filtro
    naArea = (a, m) => { const q = { ...e.naFoto, ...m }; if (!rev || forca < 1) cobre(foto, a, q); if (rev) { c.save(); c.globalAlpha *= forca; cobre(rev, a, q); c.restore(); Z.acaba(c, a, e.filtro, forca, rev.escura); } }, d = { ...d0, ...t, quis: e.quis, usos: new Set(), temFoto, nada, baixo: temFoto && H < 1500, caixas: () => (e.soltas || []).map(p => { const s = Z.solta?.(d, p), m = s ? s.h * (p.e || 1) / 2 : 0; return s ? [p.fy * H - m, p.fy * H + m] : [0, 0]; }), foto: temFoto ? foto : null, corte: naArea, filtra: (a, f = e.efeito) => { c.save(); Z.EFEITOS?.[f]?.[1](c, a, t); c.restore(); }, fecha: y => fecho(H, t.T === '#161615', y) }; SB = contraste(t.A, t.base) > 1.6 ? t.A : mistura(t.base, '#000000', .55);
  const b = (MODELOS[e.modelo] || MODELOS.rodape)[1](d, H), area = b.janela || [0, 0, W, H], [x, y, w, h] = area, dentro = b.janela && e.fundo === 'cor' ? mistura(t.A, '#ffffff', .82) : e.fundo === 'foto' ? NOITE : t.base;
  const liso = cor => { c.fillStyle = cor; c.fillRect(0, 0, W, H); const f = Z.TEXTURAS?.[e.textura]; if (f) { c.save(); f[1](c, H, cor, mistura(cor, sobre(cor), .11)); c.restore(); } };
  const sombreado = (k = escala) => { c.shadowColor = t.T === '#ffffff' ? '#0009' : '#fff9'; c.shadowBlur = 18 * k; }; // a sombra não encolhe junto com o desenho: o tamanho dela vai na mão
  // uma peça solta: mede, e pinta no meio de onde o lápis estiver
  const jeito = TR, peca = p => { TR = Z.WIDGETS?.[p.t] || p.s && p.s < 4 ? '' : jeito; const s = Z.solta?.(d, p); if (!s) return null; const q = p.e === 0 ? Math.min(W * .92 / s.w, H * .9 / s.h) : p.e || 1; return { w: s.w * q, h: s.h * q, e: q, pinta(k) { TR = Z.WIDGETS?.[p.t] || p.s && p.s < 4 ? '' : jeito; c.scale(q, q); c.translate(-s.w / 2, -s.h / 2); if ((temFoto || nada) && (s.sombra ?? !(p.s === 1 || p.s === 2))) sombreado(k); s.pinta(); } }; };
  // só uma peça, numa folha do tamanho dela: é a que anda com o dedo
  if (so) { const s = peca(e.soltas[so.i]); if (!s) { TR = jeito; return null; } tela.width = Math.ceil((s.w + 2 * so.folga) * so.u); tela.height = Math.ceil((s.h + 2 * so.folga) * so.u); c.setTransform(so.u, 0, 0, so.u, tela.width / 2, tela.height / 2); s.pinta(so.u); TR = jeito; return { w: s.w, h: s.h, e: s.e }; }
  // por fora do cartão ou da moldura
  if (b.papel) { if (temFoto) borrada(foto, H, rev, forca); else if (!nada) liso(t.base); b.papel(); } else if (b.janela && !(nada && b.fora)) { c.fillStyle = b.fora || t.A; c.fillRect(0, 0, W, H); }
  c.save(); if (b.janela) { redondo(...area, b.raio ?? canto()); c.clip(); }
  if (temFoto) { naArea(area); c.save(); Z.EFEITOS?.[e.efeito]?.[1](c, area, t); c.restore(); } else if (b.papel) { c.fillStyle = e.fundo === 'cor' ? dentro : mistura(t.A, '#ffffff', .82); c.fillRect(x, y, w, h); } else if (!nada) liso(dentro);
  if (temFoto && b.escuro === 'todo') { c.fillStyle = t.T === '#161615' ? '#ffffff80' : '#00000073'; c.fillRect(0, 0, W, H); } else if (temFoto && b.escuro === 'pontas') pontas(H, t.T === '#161615'); else if (temFoto && b.fecho) fecho(H, t.T === '#161615', b.fecho);
  b.antes?.();
  c.restore();
  const n = e.noTexto || {}, solto = temFoto && !b.fixo && b.escuro !== 'todo'; let cabeH = Math.min(1, solto ? Math.max(.58, H * .57 / Math.max(1, b.h)) : 1, (H - (H > 1500 ? 200 : 90)) / Math.max(1, b.h)), // com foto, o texto alto encolhe e desce: o rosto fica livre
    pe = solto && cabeH < 1 ? b.y + b.h * (1 - cabeH / 2) : b.y + b.h / 2, giro = Math.abs(Math.sin((b.giro || 0) * Math.PI / 180)) * (b.preso ? 0 : b.w), pede = b.h + giro, chao = H - (H > 1500 ? 170 : H > 1200 ? 60 : 48), teto = H * (H > 1500 ? .55 : .61);
  let desce = null; if (solto && b.h > 1 && pe - pede * cabeH / 2 < teto) { cabeH = Math.min(cabeH, (chao - teto) / pede); desce = chao - pede * cabeH / 2; }
  const k = (n.e || cabeH) * (e.borda === 'filme' && !b.fixo && b.w > W - 3 * M ? 1 - 80 / b.w : 1), bx = b.x + (solto && b.escuro === 1 ? b.w * cabeH : b.w) / 2 + (n.x || 0), sobra = b.h * cabeH / 2 + 44 + (b.fixo ? 0 : Math.abs(Math.sin((b.giro || 0) * Math.PI / 180)) * b.w * .3), by = (b.h < 1 || b.fixo ? b.y + b.h / 2 : desce !== null ? desce : sobra * 2 >= H ? H / 2 : Math.max(sobra, Math.min(H - sobra, pe))) + (n.y || 0); // o cartão que cresceu não sai da imagem
  if (b.escuro === 1 && b.h > 0 && !nada && temFoto) { // atrás do texto o fundo fecha, para sempre dar para ler
    const f = temFoto || e.fundo === 'foto' ? (t.T === '#161615' ? '#ffffff' : '#000000') : t.base, forte = temFoto ? .78 : 1, topo = by - b.h * k / 2, some = temFoto ? H > 1500 ? 200 : 110 : 300, a = Math.max(0, topo - some), z = by + b.h * k / 2 + 260, g = c.createLinearGradient(0, a, 0, Math.max(a + 1, z)), hx = q => f + Math.round(q * forte * 255).toString(16).padStart(2, '0');
    const m = some / Math.max(1, z - a); g.addColorStop(0, hx(0)); g.addColorStop(Math.min(.9, m * (temFoto ? 1 : .55)), hx(temFoto ? .72 : .55)); g.addColorStop(Math.min(.95, m * (temFoto ? 1.7 : 1.2)), hx(1)); g.addColorStop(1, hx(z >= H ? 1 : 0)); c.fillStyle = g; c.fillRect(0, a, W, Math.min(H, z) - a);
  }
  if (Z.BORDAS?.[e.borda]) { c.save(); Z.BORDAS[e.borda][1](c, H, t); c.restore(); }
  c.save(); c.translate(b.fixo ? b.x + b.w / 2 : bx, b.fixo ? b.y + b.h / 2 : by); if (!b.fixo) { c.rotate(((b.giro || 0) + (n.r || 0)) * Math.PI / 180); c.scale(k, k); } else if (b.giro) c.rotate(b.giro * Math.PI / 180); c.translate(-b.w / 2, -b.h / 2);
  if (nada && b.escuro || b.sombra && (temFoto || nada)) sombreado(); b.pinta(); c.restore();
  // as peças soltas ficam por cima de tudo, na ordem em que entraram
  const soltas = (e.soltas || []).map((p, i) => { const s = peca(p); if (!s) return null; const X = p.fx * W, Y = p.fy * H; if (i !== sem) { c.save(); c.translate(X, Y); c.rotate((p.r || 0) * Math.PI / 180); s.pinta(); c.restore(); } return { x: X, y: Y, w: s.w, h: s.h, e: s.e, r: p.r || 0 }; }); TR = jeito;
  return { H, livre: b.topo ?? (b.fixo || b.h < 1 ? b.fecho ?? (b.janela ? b.janela[1] + b.janela[3] : H * .72) : by - b.h * k / 2), cartao: b.ocupa ?? (b.fixo ? b.topo ?? b.fecho ?? (b.janela ? b.janela[1] + b.janela[3] : null) : null), texto: b.fixo || b.h < 1 ? null : { x: bx - b.w * k / 2, y: by - b.h * k / 2, w: b.w * k, h: b.h * k, e: n.e || cabeH, r: (b.giro || 0) + (n.r || 0) }, area, soltas, usos: d.usos };
}
MU.cartaz = { W, ALTURA, MODELOS, pintar, tintas, lugarDaFoto, zMin, zIni, kit: { get c() { return c; }, get L() { return L; }, M, SIM, MONO, DIA, NOITE, fonte, caixa, larg, linhaDe, quebra, bloco, redondo, canto, oco, numeros, assina, selo, juntas, pilha, frase, junto, noLado } };
}
