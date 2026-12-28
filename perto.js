// Ver o boneco de perto. Abrir os dedos em cima dele, ou o botão da lupa, leva o boneco para a tela inteira: aí um dedo gira e inclina, e dois dedos aproximam e mudam o lugar.
// De longe, arrastar continua trocando de aba (deslizar.js). Para sair: o X, juntar os dedos, Voltar no Android ou Esc. As contas da câmera ficam em figura.js.
MU.perto = (() => {
  const { $, app, quadro, S, calmo, folha, guardar } = MU, palco = $('palco'), tela3d = $('boneco'), dica = $('dica'), dedos = new Map();
  const ENTRA = 320, SAI = 210, CURVA = 'cubic-bezier(.32, .72, 0, 1)', FOLGA = 8, JANELA = 90;
  let aberto = false, saindo = false, vaga = null, sobra = null, gesto = null, corte = null, toque = null, foco = null;
  const fig = () => MU.palco.figura(), fora = () => [...quadro.children, $('pe')].filter(n => n !== palco);
  const pedaco = r => { const a = app.getBoundingClientRect(); return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }; };
  const recorte = r => { const a = app.getBoundingClientRect(); return `inset(${r.top - a.top}px ${a.right - r.right}px ${a.bottom - r.bottom}px ${r.left - a.left}px)`; };
  function situar() { const a = app.getBoundingClientRect(); Object.assign(palco.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, borderRadius: getComputedStyle(app).borderRadius }); }

  // ---------- entrar e sair: o palco cresce do lugar em que estava até a tela toda e volta pelo mesmo caminho
  function abrir(puxando) {
    if (aberto || !fig() || MU.arrastando) return false;
    const p = palco.getBoundingClientRect(), b = tela3d.getBoundingClientRect(), de = recorte(p), r = pedaco(b); sobra = { y: b.top - p.top, h: p.height - b.height };
    vaga = document.createElement('div'); vaga.id = 'vaga'; palco.before(vaga);
    aberto = true; foco = document.activeElement; palco.dataset.perto = ''; situar();
    palco.setAttribute('role', 'dialog'); palco.setAttribute('aria-modal', 'true'); for (const n of fora()) n.inert = true;
    dica.textContent = S.config.girou ? '' : matchMedia('(pointer: fine)').matches ? 'Arraste para girar. Use a roda do mouse para chegar mais perto.' : 'Arraste para girar. Abra os dedos para chegar mais perto.'; dica.hidden = !dica.textContent; delete dica.dataset.some;
    const alto = $('b-sair').getBoundingClientRect().bottom - palco.getBoundingClientRect().top;
    fig().abrir(r, alto + 6, 26, calmo.matches ? 0 : ENTRA, puxando);
    corte = calmo.matches ? palco.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 150 }) : palco.animate([{ clipPath: de }, { clipPath: 'inset(0px)' }], { duration: ENTRA, easing: CURVA });
    palco.tabIndex = -1; palco.focus({ preventScroll: true }); return true;
  }
  // ja: sem animação, porque a página vai mudar
  function fechar(ja) {
    if (!aberto) return false; if (saindo) { if (ja) encerrar(); return true; }
    saindo = true; dedos.clear(); gesto = toque = null; dica.dataset.some = '';
    if (ja || calmo.matches || !fig()) { encerrar(); return true; }
    const de = getComputedStyle(palco).clipPath, v = vaga.getBoundingClientRect(), b = { left: v.left, top: v.top + sobra.y, width: v.width, height: v.height - sobra.h };
    fig().recolher(pedaco(b), SAI); corte?.cancel();
    corte = palco.animate([{ clipPath: de === 'none' ? 'inset(0px)' : de }, { clipPath: recorte(v) }], { duration: SAI, easing: CURVA, fill: 'forwards' }); corte.onfinish = encerrar; return true;
  }
  function encerrar() {
    if (!aberto) return; corte?.cancel(); corte = null; aberto = saindo = false; vaga.remove(); vaga = null; delete palco.dataset.perto;
    for (const n of ['left', 'top', 'width', 'height', 'borderRadius']) palco.style[n] = '';
    palco.removeAttribute('role'); palco.removeAttribute('aria-modal'); palco.removeAttribute('tabindex'); for (const n of fora()) n.inert = false;
    fig()?.prender(); MU.travar(250); if (foco?.isConnected) foco.focus({ preventScroll: true }); foco = null;
  }
  function usou() { if (!dica.hidden && dica.dataset.some == null) { dica.dataset.some = ''; S.config.girou = true; guardar(); } }

  // ---------- os dedos
  const par = () => { const [a, b] = [...dedos.values()]; return { d: Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  const girarCom = (q, t, folga) => { gesto = { x0: q.x, y0: q.y, t, folga, pontos: [] }; };
  palco.addEventListener('pointerdown', e => {
    if (e.button || dedos.size > 1 || palco.dataset.modo !== '3d' || e.target.closest('button')) return;
    if (saindo) return e.stopPropagation();
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); const dois = dedos.size === 2;
    if (!aberto) { if (dois && MU.largarDedo()) { e.stopPropagation(); gesto = { pinca: true, d0: par().d, ...par() }; } return; }
    palco.setPointerCapture(e.pointerId); fig().segurar();
    if (dois) { toque = null; gesto = { pinca: true, total: 1, ...par() }; } else girarCom(dedos.get(e.pointerId), e.timeStamp, FOLGA);
  });
  palco.addEventListener('pointermove', e => {
    const q = dedos.get(e.pointerId); if (!q) return; const ax = q.x, ay = q.y; q.x = e.clientX; q.y = e.clientY; const g = gesto; if (!g || saindo) return;
    if (g.pinca) {
      if (dedos.size < 2) return; const n = par();
      if (!aberto) { // de longe: só abre quando os dedos se afastam de verdade
        if (n.d > g.d0 * 1.07 && n.d - g.d0 > 14 && abrir(true)) { for (const id of dedos.keys()) palco.setPointerCapture(id); fig().segurar(); g.abriu = true; g.total = 1; }
      } else { fig().pincar(n.d / g.d, g.x, g.y, n.x, n.y); g.total *= n.d / g.d; }
      Object.assign(g, n); return;
    }
    if (!aberto) return;
    if (!g.solto) {
      const dx = Math.abs(q.x - g.x0), dy = Math.abs(q.y - g.y0); if (Math.hypot(dx, dy) < g.folga) return;
      g.solto = true; g.eixo = dx > dy * 1.4 ? 'x' : dy > dx * 1.4 ? 'y' : ''; g.x0 = q.x; g.y0 = q.y; toque = null; fig().segurar(); usou(); return;
    }
    // quem começou para o lado só gira, até o dedo subir ou descer bastante; o contrário também
    if (g.eixo && Math.abs(g.eixo === 'x' ? q.y - g.y0 : q.x - g.x0) > 48) g.eixo = '';
    fig().arrastar(g.eixo === 'y' ? 0 : q.x - ax, g.eixo === 'x' ? 0 : q.y - ay);
    g.pontos.push([e.timeStamp, q.x, q.y]); while (g.pontos.length > 2 && e.timeStamp - g.pontos[0][0] > JANELA) g.pontos.shift();
  });
  function soltou(e) {
    if (!dedos.delete(e.pointerId) || !gesto) return; const g = gesto, cancelou = e.type === 'pointercancel'; gesto = null; if (!aberto || saindo) return;
    if (g.pinca) {
      if (g.abriu ? g.total < .97 : fig().afastou()) return void fechar();
      fig().largar(); const resto = [...dedos.values()][0]; if (resto) girarCom(resto, -1e9, 18); return;
    }
    if (g.solto) {
      const a = g.pontos[0], b = g.pontos.at(-1), t = b ? b[0] - a[0] : 0, para = cancelou || calmo.matches || !t || e.timeStamp - b[0] > 80;
      return fig().largar(para || g.eixo === 'y' ? 0 : (b[1] - a[1]) / t * 1000, para || g.eixo === 'x' ? 0 : (b[2] - a[2]) / t * 1000);
    }
    fig().largar(); if (cancelou || e.timeStamp - g.t > 300) { toque = null; return; }
    if (toque && e.timeStamp - toque.t < 320 && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 44) { toque = null; fig().alternar(e.clientX, e.clientY); } else toque = { t: e.timeStamp, x: e.clientX, y: e.clientY };
  }
  addEventListener('pointerup', soltou, true); addEventListener('pointercancel', soltou, true);
  // com dois dedos no boneco, o navegador não pode rolar nem dar zoom na página
  palco.addEventListener('touchstart', e => { if (e.touches.length > 1 && palco.dataset.modo === '3d' && e.cancelable) e.preventDefault(); }, { passive: false });
  palco.addEventListener('touchmove', e => { if ((aberto || e.touches.length > 1) && palco.dataset.modo === '3d' && e.cancelable) e.preventDefault(); }, { passive: false });
  palco.addEventListener('gesturestart', e => e.preventDefault());

  // ---------- botões, roda do mouse e teclado
  $('b-perto').addEventListener('click', () => abrir()); $('b-sair').addEventListener('click', () => fechar());
  palco.addEventListener('wheel', e => { if (!aberto) return; e.preventDefault(); if (!saindo) { fig().zoom(Math.exp(-MU.lim(e.deltaY, -240, 240) * (e.ctrlKey ? .01 : .0018)), e.clientX, e.clientY); usou(); } }, { passive: false });
  const TECLAS = { ArrowLeft: f => f.dar(-.26, 0), ArrowRight: f => f.dar(.26, 0), ArrowUp: f => f.dar(0, -10), ArrowDown: f => f.dar(0, 10), '+': f => f.zoom(1.3), '=': f => f.zoom(1.3), '-': f => f.zoom(1 / 1.3), 0: f => f.inteiro() };
  addEventListener('keydown', e => { if (!aberto || saindo || folha.open || e.ctrlKey || e.altKey || e.metaKey) return; if (e.key === 'Escape') { e.preventDefault(); fechar(); } else if (TECLAS[e.key]) { e.preventDefault(); TECLAS[e.key](fig()); usou(); } });
  addEventListener('resize', () => { if (aberto) situar(); });
  return { abrir, fechar, get aberto() { return aberto; } };
})();
