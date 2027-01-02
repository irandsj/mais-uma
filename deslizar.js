// Os gestos. Arrastar para o lado troca de aba; no treino, arrastar ou tocar na tela troca de exercício, como nos stories.
// A tela acompanha o dedo, sai na velocidade em que ele soltou e pode ser pega de novo no meio do caminho.
(() => {
  const { app, quadro, folha, S, calmo, desenhar } = MU, OMEGA = 18, FOLGA = 10;
  let dedo = null, toque = null, lado = null, x = 0, vel = 0, quadroRaf = 0, engole = false;
  const largura = () => app.clientWidth, anda = () => app.dataset.abas === '1' || MU.temPasso();
  const elastico = v => { const w = largura(); return v * w * .55 / (w + .55 * Math.abs(v)); };

  function por() {
    if (!lado) { quadro.style.transform = x ? `translate3d(${x}px,0,0)` : ''; return; }
    if (lado.nada) { quadro.style.transform = `translate3d(${elastico(x)}px,0,0)`; return; }
    lado.copia.style.transform = `translate3d(${x}px,0,0)`;
    quadro.style.transform = `translate3d(${x + lado.d * largura()}px,0,0)`;
  }
  // desenha a página do lado e deixa uma cópia parada da atual para sair com o dedo
  function abrirLado(d) {
    const p = MU.vizinha(d); if (!p) { lado = { d, nada: true }; return; }
    const copia = quadro.cloneNode(true), foto = MU.palco.copiar(), tela3d = copia.querySelector('#boneco');
    copia.inert = true; copia.setAttribute('aria-hidden', true);
    if (foto) { foto.id = 'boneco'; tela3d.replaceWith(foto); }
    quadro.after(copia); copia.scrollTop = quadro.scrollTop; copia.querySelector('#tela').scrollTop = MU.tela.scrollTop;
    lado = { d, copia, volta: p.volta, fase: S.treino?.fase }; MU.arrastando = true; p.vai(); desenhar(); MU.tela.scrollTop = 0;
  }
  function fecharLado(ficou) {
    const l = lado; lado = null; if (!l || l.nada) return;
    MU.arrastando = false; l.copia.remove();
    if (!ficou) { l.volta(); desenhar(); } else { if (S.treino?.fase !== l.fase) desenhar(); quadro.querySelector('h1')?.focus({ preventScroll: true }); }
  }
  function pousar(alvo) { cancelAnimationFrame(quadroRaf); quadroRaf = 0; fecharLado(alvo !== 0); x = vel = 0; por(); }
  // mola sem quique, partindo de onde a tela está e da velocidade do dedo
  function voar(alvo) {
    if (calmo.matches) return pousar(alvo);
    let antes = performance.now();
    const passo = agora => {
      const t = Math.min(.05, (agora - antes) / 1000), c = x - alvo, k = vel + OMEGA * c, e = Math.exp(-OMEGA * t), y = (c + k * t) * e; antes = agora;
      vel = (k - OMEGA * (c + k * t)) * e; x = alvo + y;
      if (Math.abs(y) < .5 && Math.abs(vel) < 30 || alvo && y * Math.sign(alvo) > 0) return pousar(alvo);
      por(); quadroRaf = requestAnimationFrame(passo);
    };
    quadroRaf = requestAnimationFrame(passo);
  }
  // um toque na tela do exercício: o terço da esquerda volta, o resto avança. Botões, campos e a faixa em volta deles ficam de fora
  const FORA = 'button, a, input, select, label, .ajustes, .series, .dupla, #controles, #rodape, #pe';
  function largarToque() { toque = null; delete quadro.dataset.toque; }
  function apertar(e) {
    largarToque(); const campo = document.activeElement?.matches('input, select');
    if (quadroRaf || MU.travado() || !MU.temPasso() || !quadro.contains(e.target) || e.target.closest(FORA)) return;
    if (campo) return document.activeElement.blur(); // com o teclado aberto, o toque só fecha o teclado
    toque = { t: e.timeStamp, d: e.clientX - app.getBoundingClientRect().left < largura() / 3 ? -1 : 1 }; quadro.dataset.toque = toque.d;
  }
  app.addEventListener('click', e => {
    const q = toque; largarToque(); if (q && e.timeStamp - q.t < 500 && !e.target.closest(FORA) && getSelection()?.isCollapsed !== false) MU.passo(q.d);
  });
  const alvoAtual = () => lado && !lado.nada && Math.abs(x) > largura() / 2 ? -lado.d * largura() : 0;

  app.addEventListener('pointerdown', e => {
    if (dedo || e.button || folha.open || MU.perto.aberto) return largarToque();
    engole = false; apertar(e);
    if (e.target.closest('#pe')) { if (quadroRaf) pousar(alvoAtual()); return; }
    if (quadroRaf) { cancelAnimationFrame(quadroRaf); quadroRaf = 0; dedo = { id: e.pointerId, x0: e.clientX, base: x, pontos: [], solto: true }; app.setPointerCapture(e.pointerId); engole = true; return; }
    if (S.pilha.length > 1 || !anda() || e.target.closest('input, select')) return;
    const fila = e.target.closest('[data-rola]'); if (fila && fila.scrollWidth > fila.clientWidth + 1) return; // arrastar uma fila anda a fila, não troca de aba
    dedo = { id: e.pointerId, x0: e.clientX, y0: e.clientY, base: 0, pontos: [], solto: false };
  });
  app.addEventListener('pointermove', e => {
    if (!dedo || e.pointerId !== dedo.id) return;
    if (!dedo.solto) {
      const dx = e.clientX - dedo.x0, dy = e.clientY - dedo.y0;
      if (Math.abs(dy) > FOLGA && Math.abs(dy) >= Math.abs(dx)) { dedo = null; largarToque(); return; }
      if (Math.abs(dx) <= FOLGA) return;
      largarToque(); dedo.solto = engole = true; dedo.x0 += Math.sign(dx) * FOLGA; app.setPointerCapture(e.pointerId); getSelection()?.removeAllRanges(); document.activeElement?.blur?.();
    }
    x = MU.lim(dedo.base + e.clientX - dedo.x0, -largura(), largura());
    const d = x < 0 ? 1 : -1; if (x && lado?.d !== d) { fecharLado(false); abrirLado(d); }
    dedo.pontos.push([e.timeStamp, e.clientX]); while (dedo.pontos.length > 2 && e.timeStamp - dedo.pontos[0][0] > 90) dedo.pontos.shift();
    por();
  });
  // um segundo dedo no boneco: quem manda agora é a pinça (perto.js), a não ser que a página já esteja andando
  MU.largarDedo = () => { if (dedo?.solto || quadroRaf || MU.arrastando) return false; dedo = null; largarToque(); return true; };
  function soltar(e) {
    if (e.type === 'pointercancel') largarToque(); else delete quadro.dataset.toque;
    if (!dedo || e.pointerId !== dedo.id) return;
    const { pontos: p, solto } = dedo; dedo = null; if (!solto) return;
    setTimeout(() => { engole = false; }, 60); // o clique que vem logo depois do arrasto não vale; os seguintes, sim
    const a = p[0], b = p.at(-1), parado = !b || e.timeStamp - b[0] > 80; vel = parado || b[0] === a[0] ? 0 : (b[1] - a[1]) / (b[0] - a[0]) * 1000;
    if (!lado || lado.nada) { if (lado) { x = elastico(x); lado = null; } return voar(0); }
    const fim = x + vel * .499, w = largura(), passa = e.type !== 'pointercancel' && fim * -lado.d > w / 2;
    voar(passa ? -lado.d * w : 0);
  }
  app.addEventListener('pointerup', soltar); app.addEventListener('pointercancel', soltar);
  app.addEventListener('click', e => { if (engole) { engole = false; e.stopPropagation(); e.preventDefault(); } }, true);
  addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' || e.ctrlKey || e.altKey || e.metaKey || folha.open || MU.perto.aberto || dedo || quadroRaf || !anda() || e.target.closest?.('input, select')) return;
    const d = e.key === 'ArrowRight' ? 1 : -1; if (MU.temPasso()) { e.preventDefault(); return MU.passo(d); }
    const p = MU.vizinha(d); if (p) { e.preventDefault(); p.vai(); desenhar({ foco: true }); }
  });
})();
