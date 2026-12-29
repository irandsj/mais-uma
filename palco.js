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
    escrever(errando ? EX[atual.ex].erro : q.fase || legenda);
  }
  function tocar(v) { tocando = v; fig?.tocar(v); botao('b-pausa', v ? 'pausa' : 'toca', v ? 'Pausar' : 'Mover'); }
  function erro(v) { errando = v; fig?.erro(v); if (v) tocar(true); $('b-erro').setAttribute('aria-pressed', v); caixa.dataset.erro = v ? 1 : 0; marca.hidden = !v; }
  function botao(id, icone, nome) { const b = $(id); b.innerHTML = ic(icone); b.title = nome; b.setAttribute('aria-label', nome); }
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
    const perto = !move && mus.length && !mus.some(m => PERNAS.includes(m)) ? 46 : undefined; // em pé, sem perna no treino: do joelho para cima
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
  botao('b-como', 'ajuda', 'Como fazer'); botao('b-erro', 'alerta', 'Erro comum'); botao('b-girar', 'girar', 'Virar'); botao('b-perto', 'lupa', 'Ver de perto'); botao('b-sair', 'x', 'Fechar'); tocar(tocando);
  return { mostrar, carga, figura: () => fig && !tela3d.hidden && !caixa.hidden ? fig : null, copiar: () => fig && !tela3d.hidden && !caixa.hidden ? fig.copiar() : null };
})();
