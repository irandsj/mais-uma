// O palco azul: o boneco 3D fazendo o exercício, ou em pé com os músculos piscando. Sem 3D, entra o desenho do corpo.
MU.palco = (() => {
  const { $, S, EX, ic, minuscula, nomes } = MU, caixa = $('palco'), tela3d = $('boneco'), mapa = $('mapa'), marca = $('marca');
  let fig, atual = null, chave = '', kgAtual = -1, errando = false, tocando = !MU.calmo.matches, legenda = '', escrito = '';
  const FRENTE = .36, NA_FIGURA = { abdomen: ['abdomen', 'obliquo'] }, ATRAS = ['costas', 'triceps', 'lombar', 'gluteo', 'posterior', 'trapezio', 'panturrilha'], PERNAS = ['quadriceps', 'adutores', 'posterior', 'gluteo', 'panturrilha'];

  function criar() {
    if (fig !== undefined) return;
    try { fig = window.criarFigura(tela3d, aoMudar); } catch { fig = null; }
  }
  function escrever(t) { if (t !== escrito) { escrito = t; $('fase').textContent = t; } }
  function aoMudar(q) {
    if (errando) marca.style.transform = `translate(${tela3d.offsetLeft + q.x * tela3d.clientWidth}px,${tela3d.offsetTop + q.y * tela3d.clientHeight}px)`;
    escrever(errando && EX[atual.ex].erro || q.fase || legenda);
  }
  function tocar(v) { tocando = v; fig?.tocar(v); botao('b-pausa', v ? 'pausa' : 'toca', v ? 'Pausar' : 'Mover'); }
  function erro(v) { errando = v; fig?.erro(v); if (v) tocar(true); $('b-erro').setAttribute('aria-pressed', v); caixa.dataset.erro = v ? 1 : 0; marca.hidden = !v; }
  function botao(id, icone, nome, escrito) { const b = $(id); b.innerHTML = ic(icone) + (escrito ? `<span>${nome}</span>` : ''); b.title = nome; b.setAttribute('aria-label', nome); }
  const pintura = (mus, mus2) => { const a = {}; for (const [l, v] of [[mus2, .5], [mus, 1]]) for (const m of l) for (const k of NA_FIGURA[m] || [m]) a[k] = v; return a; };
  // de que lado olhar: começa pelo lado do primeiro músculo e, se tem dos dois, vai alternando
  function giros(mus) { const l = [...new Set(mus.map(m => ATRAS.includes(m)))]; return (l.length ? l : [false]).map(tras => tras ? Math.PI + FRENTE : FRENTE); }

  // p: { ex, kg } para um exercício, { mus, mov } para outro movimento (caminhada), ou { mus } para o boneco em pé. pisca, legenda e como são opcionais. null esconde
  function mostrar(p) {
    if (!p) MU.perto.fechar(true);
    caixa.hidden = !p; if (!p) { fig?.parar(true); return; }
    const e = p.ex && EX[p.ex], mus = e ? e.mus : p.mus, mus2 = e ? e.mus2 : [], em3d = S.config.boneco && (criar(), fig), qual = p.ex || p.mov, move = !!(em3d && fig.tem(qual)), calmo = MU.calmo.matches;
    const pisca = (move || !!p.pisca) && !calmo, // fazendo o exercício, o músculo sempre acende na hora da força
      nova = JSON.stringify([qual, mus, pisca, !!em3d]);
    legenda = p.legenda ?? (e ? `${nomes(e.mus)}${e.mus2.length ? `, com ajuda de ${minuscula(nomes(e.mus2))}` : ''}` : '');
    const perto = !move && mus.length && !mus.some(m => PERNAS.includes(m)) ? p.perto || 46 : undefined; // em pé, sem perna no treino: do joelho para cima
    if (!em3d || nova !== chave) MU.perto.fechar(true);
    caixa.dataset.modo = em3d ? '3d' : 'mapa'; caixa.dataset.corta = perto ? 1 : 0; mapa.hidden = !!em3d; tela3d.hidden = !em3d; mapa.classList.toggle('pisca', pisca);
    $('b-como').hidden = !p.como; $('b-erro').hidden = !(move && e); $('b-pausa').hidden = !move; $('b-girar').hidden = $('b-perto').hidden = !em3d;
    if (!em3d) { fig?.parar(true); erro(false); if (nova !== chave) mapa.innerHTML = window.CORPO.inteiro(mus, mus2); mapa.setAttribute('aria-label', `Desenho do corpo${mus.length ? ` com ${minuscula(nomes(mus))} em destaque` : ''}`); chave = nova; escrever(legenda); return; }
    fig.parar(false); fig.girar(!!p.girar);
    if (nova !== chave) {
      chave = nova; atual = p; erro(false); fig.tocar(move ? tocando : !calmo);
      fig.usar(move ? { id: qual, kg: p.kg || 0, alvo: pintura(mus, mus2), pisca } : { alvo: pintura(mus, mus2), giros: giros(mus), pisca, perto, folga: e || perto ? 0 : 20 });
      tela3d.setAttribute('aria-label', move ? `Boneco 3D fazendo ${e ? minuscula(e.nome) : 'o treino'}` : `Boneco 3D em pé${mus.length ? ` com ${minuscula(nomes(mus))} em destaque` : ''}`);
      if (!move) escrever(legenda);
    } else if (move && kgAtual !== p.kg) fig.carga(p.kg || 0);
    kgAtual = p.kg;
  }
  const carga = kg => { if (fig && atual?.ex && kg !== kgAtual) { kgAtual = kg; fig.carga(kg); } };
  $('b-erro').addEventListener('click', () => erro(!errando));
  $('b-pausa').addEventListener('click', () => tocar(!tocando));
  $('b-girar').addEventListener('click', () => fig?.virar());
  botao('b-como', 'ajuda', 'Como fazer', true); botao('b-erro', 'alerta', 'Erro comum', true); botao('b-girar', 'girar', 'Virar'); botao('b-perto', 'lupa', 'Ver de perto'); botao('b-sair', 'x', 'Fechar'); tocar(tocando);
  return { PERNAS, pintura, giros, mostrar, carga, figura: () => fig && !tela3d.hidden && !caixa.hidden ? fig : null, copiar: () => fig && !tela3d.hidden && !caixa.hidden ? fig.copiar() : null };
})();

// ---------- o boneco como figura parada, para os quadros da ficha e para a imagem de postar
{
// um segundo boneco, fora da tela, só para tirar retratos. c é o que figura.usar recebe; h é o tom da marca
let estudio;
MU.estudio = (c, h) => {
  estudio ??= (() => { const t = document.createElement('canvas'); t.className = 'estudio'; t.setAttribute('aria-hidden', 'true'); t.style.cssText = 'position:fixed;left:-2000px;top:0;width:400px;height:800px;pointer-events:none'; document.body.append(t); const f = window.criarFigura(t, () => {}); f.parar(true); f.semChao(); return f; })();
  estudio.usar(c); return recortar(estudio.copiar(), h);
};
// tira a sobra em volta e gira só a cor do músculo (o cinza não muda)
function recortar(tela, h) {
  const c = tela.getContext('2d', { willReadFrequently: true }), { width: w, height: a } = tela, im = c.getImageData(0, 0, w, a), p = im.data, g = h == null ? 0 : (h - 16) * Math.PI / 180, s = Math.sin(g), k = Math.cos(g); let x0 = w, x1 = 0, y0 = a, y1 = 0;
  const m = [.213 + k * .787 - s * .213, .715 - k * .715 - s * .715, .072 - k * .072 + s * .928, .213 - k * .213 + s * .143, .715 + k * .285 + s * .140, .072 - k * .072 - s * .283, .213 - k * .213 - s * .787, .715 - k * .715 + s * .715, .072 + k * .928 + s * .072];
  for (let i = 0, y = 0; y < a; y++) for (let x = 0; x < w; x++, i += 4) { if (p[i + 3] < 200) { if (p[i + 3] < 12) continue; } else { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (g) { const r = p[i], v = p[i + 1], b = p[i + 2]; if (Math.max(r, v, b) - Math.min(r, v, b) > 14) { p[i] = m[0] * r + m[1] * v + m[2] * b; p[i + 1] = m[3] * r + m[4] * v + m[5] * b; p[i + 2] = m[6] * r + m[7] * v + m[8] * b; } } }
  if (g) c.putImageData(im, 0, 0); if (x1 <= x0) return null;
  const f = document.createElement('canvas'); f.width = x1 - x0 + 1; f.height = y1 - y0 + 1; f.getContext('2d').drawImage(tela, -x0, -y0); return f;
}
// preenche os quadros da tela, um por vez para não travar. Sem 3D, entra o desenho do corpo
const prontos = new Map(), calma = () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 200 }) : setTimeout(r, 30)));
function retrato(mus, pose, h, ex, kg) {
  if (ex) { const e = MU.EX[ex], k = ['ex', ex, h].join('|'); if (!prontos.has(k)) prontos.set(k, MU.estudio({ id: ex, kg, alvo: MU.palco.pintura(e.mus, e.mus2), forca: 1 }, h)); return prontos.get(k); }
  const { PERNAS, pintura, giros } = MU.palco, perna = mus.some(m => PERNAS.includes(m)), chave = [mus, perna && pose, h].join('|'); if (prontos.has(chave)) return prontos.get(chave);
  const e = perna && MU.EX[pose], q = e ? MU.estudio({ id: pose, kg: 0, alvo: pintura(mus, []), forca: 1 }, h) : MU.estudio({ alvo: pintura(mus, []), giros: [giros(mus)[0]], folga: 4 }, h); if (!q) return null;
  const alto = perna ? q.height : Math.round(q.height * .5), k = Math.min(1, 440 / alto), f = document.createElement('canvas'); f.width = Math.round(q.width * k); f.height = Math.round(alto * k); f.getContext('2d').drawImage(q, 0, 0, q.width, alto, 0, 0, f.width, f.height);
  prontos.set(chave, f); return f;
}
MU.bonecos = async (raiz, cor = MU.S.personal?.marca?.cor) => {
  const h = MU.marca.paleta(MU.marca.valida(cor) ? cor : MU.marca.COR).h;
  for (const el of raiz.querySelectorAll('[data-boneco]')) {
    const mus = el.dataset.boneco.split(',').filter(Boolean); let f = null;
    if (MU.S.config.boneco) try { await calma(); if (!el.isConnected) return; f = retrato(mus, el.dataset.pose, h, el.dataset.exercicio, +el.dataset.kg || 0); } catch (x) { console.warn('boneco', x); }
    if (!f) { el.innerHTML = window.CORPO.inteiro(mus); continue; }
    const c = document.createElement('canvas'); c.width = f.width; c.height = f.height; c.getContext('2d').drawImage(f, 0, 0); el.classList.toggle('perna', !!el.dataset.exercicio || mus.some(m => MU.palco.PERNAS.includes(m))); el.replaceChildren(c);
  }
};
}
