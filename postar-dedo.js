// O dedo na imagem de postar: arrastar, aumentar e girar.
// A regra é uma só: quem está marcado é quem mexe. Tocou num widget (ou no texto), ele ganha o contorno e a foto trava,
// mesmo que os dedos caiam nela. Um toque na foto solta o widget, e só então ela anda e aumenta.
MU.dedo = (() => {
  const { $, lim } = MU, PI = Math.PI / 180;
  const MARGEM = 28, EM_VOLTA = 56, ANDA = 6, DEPOIS = 8, IMA = 10, IMA_GIRO = 5; // tudo em pixels da tela, menos o giro, em graus
  const LIMITE = { peca: [.3, 4], noTexto: [.35, 2.4] };
  const volta = r => ((r + 180) % 360 + 360) % 360 - 180, calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // o ímã puxa de leve para o meio, sem degrau: perto do meio a peça anda menos que o dedo, e na borda do ímã os dois se encontram
  const ima = (d, t) => Math.abs(d) < t ? Math.sign(d) * t * (Math.abs(d) / t) ** 3 : d, semIma = (d, t) => Math.abs(d) < t ? Math.sign(d) * t * Math.cbrt(Math.abs(d) / t) : d;
  // passou do tamanho permitido: segura aos poucos, em vez de parar seco
  const macio = (e, [a, b]) => e > b ? b * (e / b) ** .35 : e < a ? a * (e / a) ** .35 : e, semMacio = (e, [a, b]) => e > b ? b * (e / b) ** (1 / .35) : e < a ? a * (e / a) ** (1 / .35) : e;

  // o widget fica sempre inteiro dentro da imagem, mesmo girado: quanto encolher (k) e onde fica o meio
  const cabe = (c, r, W, H) => { const a = (r || 0) * PI, C = Math.abs(Math.cos(a)), S = Math.abs(Math.sin(a)), M = 8, w = c.w * C + c.h * S, h = c.w * S + c.h * C, k = Math.min(1, (W - 2 * M) / w, (H - 2 * M) / h), x = w * k / 2 + M, y = h * k / 2 + M; return { k, x: lim(c.x, x, W - x), y: lim(c.y, y, H - y) }; };
  let base = null; // tamanho do widget em 1x, medido quando o gesto começa
  const guarda = v => { if (alvo !== 'peca' || !base) return v; const H = o.onde().H, d = cabe({ x: v.fx * o.W, y: v.fy * H, w: base[0] * v.e, h: base[1] * v.e }, v.r, o.W, H); return { ...v, e: v.e * d.k, fx: d.x / o.W, fy: d.y / H }; };

  let o = null, palco = null, area = null, k = 1; // k = pixels da tela por unidade da imagem
  const dedos = new Map();
  let alvo = null, cand = null, anterior = null, ini = null, inicio = null, era = '', andou = false, decidido = false, pincou = false, espera = 0, quando = 0, longe = 0, naAlca = false, vivo = null, raf = 0, assentando = 0, girando = 0;

  const mede = () => { area = o.tela.getBoundingClientRect(); k = area.width / o.W; };
  const px = ev => ({ x: (ev.clientX - area.left) / k, y: (ev.clientY - area.top) / k });
  const caixa = (a, i) => { const on = o.onde(), t = on.texto; return a === 'peca' ? on.soltas?.[i] : a === 'noTexto' && t ? { ...t, x: t.x + t.w / 2, y: t.y + t.h / 2 } : null; };
  // quanto o ponto está fora da caixa girada (0 = dentro)
  const fora = (s, q) => { const a = -(s.r || 0) * PI, x = q.x - s.x, y = q.y - s.y, u = Math.abs(x * Math.cos(a) - y * Math.sin(a)) - s.w / 2, v = Math.abs(x * Math.sin(a) + y * Math.cos(a)) - s.h / 2; return Math.hypot(Math.max(u, 0), Math.max(v, 0)); };

  // o que está embaixo do ponto: primeiro o que já está marcado, depois a peça de cima, depois a mais perto, o texto e a foto
  function acha(q) {
    const l = o.onde().soltas || [], m = o.marcado() === 'peca' ? o.indice() : -1, em = i => l[i] ? fora(l[i], q) * k : 1e9, t = caixa('noTexto');
    if (m >= 0 && em(m) === 0) return { alvo: 'peca', i: m };
    for (let i = l.length - 1; i >= 0; i--) if (em(i) === 0) return { alvo: 'peca', i };
    if (m >= 0 && em(m) < MARGEM) return { alvo: 'peca', i: m };
    let perto = -1; l.forEach((_, i) => { if (em(i) < MARGEM && (perto < 0 || em(i) <= em(perto))) perto = i; });
    const noTexto = t && fora(t, q) * k; if (perto >= 0 && (em(perto) < 12 || noTexto !== 0)) return { alvo: 'peca', i: perto };
    if (t && noTexto < 10) return { alvo: 'noTexto', i: -1 };
    return { alvo: o.temFoto() && q.x >= 0 && q.x <= o.W && q.y >= 0 && q.y <= o.onde().H ? 'naFoto' : null, i: -1 };
  }
  // dois dedos em volta de uma peça pequena caem os dois na foto: vale a peça que está no meio deles
  function noMeio(a, b) {
    const l = o.onde().soltas || [], m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    for (let i = l.length - 1; i >= 0; i--) if (l[i] && fora(l[i], m) * k < MARGEM && fora(l[i], a) * k < EM_VOLTA && fora(l[i], b) * k < EM_VOLTA) return { alvo: 'peca', i };
    return null;
  }

  // ---------- o contorno do que está marcado, com a bolinha de aumentar num canto que apareça na tela
  const CANTOS = [['bd', 1, 1], ['be', -1, 1], ['cd', 1, -1], ['ce', -1, -1]];
  function contorno(q) {
    const s = $('po-sel'); if (!o || !s) return; q = q || o.marcado() && caixa(o.marcado(), o.indice()); s.hidden = !q; if (!q) return;
    const t = o.tela, z = t.clientWidth / o.W, w = q.w * z + 14, h = q.h * z + 14, x = t.offsetLeft + q.x * z, y = t.offsetTop + q.y * z, r = q.r || 0;
    s.style.width = `${w}px`; s.style.height = `${h}px`; s.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${r}deg)`;
    if (dedos.size && s.dataset.canto) return;
    const p = t.parentElement, b = p.querySelector('.po-volta'), livre = ([, a, c]) => { const u = a * w / 2, v = c * h / 2, X = x + u * Math.cos(r * PI) - v * Math.sin(r * PI), Y = y + u * Math.sin(r * PI) + v * Math.cos(r * PI); return X > 14 && X < p.clientWidth - 14 && Y > 14 && Y < p.clientHeight - 14 && !(b && !b.hidden && X > b.offsetLeft - 16 && Y > b.offsetTop - 16); };
    s.dataset.canto = (CANTOS.find(livre) || CANTOS[0])[0];
  }
  const mira = liga => $('po-mira')?.classList.toggle('on', !!liga);
  const pega = ev => { const a = $('po-alca')?.getBoundingClientRect(); if (!a || !a.width || !o.marcado()) return false; const d = Math.hypot(ev.clientX - a.left - a.width / 2, ev.clientY - a.top - a.height / 2), c = caixa(o.marcado(), o.indice()); return d < 27 && !(d > 16 && c && fora(c, px(ev)) === 0); };

  // ---------- a peça que anda sai da imagem para uma folha só dela, que o celular move sem pintar nada de novo
  function levanta() {
    const de = o.indice(), vai = c => { if (c?.alvo === 'peca') c.i = c.i === de ? o.indice() : c.i > de ? c.i - 1 : c.i; };
    o.sobe(); vai(cand); vai(anterior);
    const i = o.indice(), el = $('po-vivo'), g = o.pinta({ sem: i }).soltas[i], folga = 48; if (!g) return;
    const u = Math.min(2, k * Math.min(3, devicePixelRatio || 1) * 1.4, 2400 / (Math.max(g.w, g.h) + 2 * folga));
    o.pinta({ tela: el, so: { i, u, folga } }); el.style.width = `${(g.w + 2 * folga) * k}px`; el.style.height = `${(g.h + 2 * folga) * k}px`; vivo = { el, g }; quadroDaPeca(); el.hidden = false;
  }
  function quadroDaPeca() {
    const v = o.valor('peca'), { el, g } = vivo, x = v.fx * o.W, y = v.fy * o.onde().H, q = v.e / g.e;
    el.style.transform = `translate(${x * k}px, ${y * k}px) translate(-50%, -50%) rotate(${v.r || 0}deg) scale(${q})`; contorno({ x, y, w: g.w * q, h: g.h * q, r: v.r });
  }
  // a foto e o texto se misturam (o fundo escurece atrás do texto), então pinta tudo, só que no tamanho em que aparece na tela
  const miudo = () => Math.min(1, k * Math.min(3, devicePixelRatio || 1));
  function quadro() { raf = 0; if (!alvo) return; if (alvo === 'peca') { if (!vivo) levanta(); if (vivo) quadroDaPeca(); } else { o.pinta({ escala: miudo() }); contorno(); } }
  const pede = () => { raf = raf || requestAnimationFrame(quadro); };
  const baixa = () => { cancelAnimationFrame(raf); raf = 0; o.pinta(); if (vivo) { vivo.el.hidden = true; vivo = null; } contorno(); };

  // ---------- a conta do gesto: sempre a partir de onde começou, para não somar erro
  function meio() {
    const [a, b] = [...dedos.values()]; if (naAlca) { const c = ini?.c || caixa(alvo, o.indice()); return { x: c.x, y: c.y, d: Math.hypot(a.x - c.x, a.y - c.y), r: Math.atan2(a.y - c.y, a.x - c.x) / PI }; }
    return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), r: Math.atan2(b.y - a.y, b.x - a.x) / PI } : { ...a, d: 0, r: 0 };
  }
  function marco(m) {
    ini = null; m = m || meio(); ini = { m, giro: 0, ult: m.r, tira: null, c: naAlca ? { x: m.x, y: m.y } : null }; if (!alvo) return;
    const v = ini.v = o.valor(alvo), T = IMA / k;
    if (alvo === 'peca' && !base) { const c = caixa('peca', o.indice()); if (c) base = [c.w / (v.e || 1), c.h / (v.e || 1)]; }
    if (alvo === 'naFoto') { const l = MU.cartaz.lugarDaFoto(o.foto(), o.onde().area, v); Object.assign(ini, { x: l.cx, y: l.cy, z: v.z || 1 }); return; }
    const p = Math.round((v.r || 0) / 90) * 90; ini.r = p + semIma((v.r || 0) - p, IMA_GIRO); ini.e = semMacio(v.e, LIMITE[alvo]);
    if (alvo === 'peca') { ini.x = o.W / 2 + semIma(v.fx * o.W - o.W / 2, T); ini.y = v.fy * o.onde().H; } else { ini.x = semIma(v.x, T); ini.y = semIma(v.y, T); }
  }
  function mexe(m = meio()) {
    const H = o.onde().H, T = IMA / k, q = ini.m.d && m.d ? m.d / Math.max(ini.m.d, 20 / k) : 1, dx = m.x - ini.m.x, dy = m.y - ini.m.y;
    if (alvo === 'naFoto') { // aumenta em volta dos dedos
      let z = lim(ini.z * q, MU.cartaz.zMin(o.foto(), o.onde().area), 5); if (Math.abs(z - 1) < .05) z = 1; const f = z / ini.z, A = o.onde().area, l = MU.cartaz.lugarDaFoto(o.foto(), A, { x: 0, y: 0, z }), X = m.x + (ini.x - ini.m.x) * f - A[0] - A[2] / 2, Y = m.y + (ini.y - ini.m.y) * f - A[1] - A[3] / 2;
      o.poe('naFoto', { x: lim(X, -l.lx, l.lx), y: lim(Y, -l.ly, l.ly) - l.ly * .82, z }); return;
    }
    // girar só começa depois de uns graus: quem só quer aumentar não entorta a peça
    ini.giro += volta(m.r - ini.ult); ini.ult = m.r; const solta = naAlca ? 4 : 6; if (ini.tira === null && m.d && Math.abs(ini.giro) > solta) ini.tira = Math.sign(ini.giro) * solta;
    const g = ini.tira === null ? 0 : ini.giro - ini.tira, R = ini.r + g, p = Math.round(R / 90) * 90, v = { ...ini.v, e: macio(ini.e * q, LIMITE[alvo]), r: volta(p + ima(R - p, IMA_GIRO)) };
    if (alvo === 'peca') { delete v.a; delete v.m; v.fx = lim((o.W / 2 + ima(ini.x + dx - o.W / 2, T)) / o.W, .02, .98); v.fy = lim((ini.y + dy) / H, .02, .98); } else { v.x = lim(ima(ini.x + dx, T), -o.W, o.W); v.y = lim(ima(ini.y + dy, T), -H, H); }
    o.poe(alvo, guarda(v));
  }

  // ---------- os dedos
  const marcar = c => { const sim = c && (c.alvo === 'peca' || c.alvo === 'noTexto'); o.marcar(sim ? c.alvo : null, sim ? c.i : -1); contorno(); };
  // o gesto mudou de dono no começo (chegou o segundo dedo): o que tinha andado sem querer volta para o lugar
  function troca(c) { if (andou && alvo) { o.poe(alvo, inicio); baixa(); andou = false; } base = null; marcar(c.alvo === 'naFoto' ? null : c); alvo = c.alvo; inicio = alvo && o.valor(alvo); }

  function desce(ev) {
    if (ev.target.closest('button, label, input') || ev.pointerType === 'mouse' && ev.button || dedos.size > 1) return;
    if (assentando) { cancelAnimationFrame(assentando); assentando = 0; fecha(true); } if (girando) fimDaRoda();
    palco.setPointerCapture(ev.pointerId); mede(); const q = px(ev);
    if (!dedos.size) {
      era = o.retrato(); quando = Date.now(); andou = decidido = pincou = naAlca = false; longe = 0; espera = ANDA; alvo = null; vivo = null;
      anterior = o.marcado() ? { alvo: o.marcado(), i: o.indice() } : null; base = null; naAlca = pega(ev); dedos.set(ev.pointerId, q);
      if (naAlca) { cand = { ...anterior }; alvo = anterior.alvo; decidido = true; espera = 3; $('po-sel').classList.add('puxa'); }
      else { cand = acha(q); if (cand.alvo === 'peca' || cand.alvo === 'noTexto' && !anterior) { marcar(cand); alvo = cand.alvo; } else if (anterior && cand.alvo !== 'noTexto') { alvo = anterior.alvo; decidido = true; } }
      inicio = alvo && o.valor(alvo); marco(); return;
    }
    const a = [...dedos.values()][0]; dedos.set(ev.pointerId, q); naAlca = false; pincou = true; espera = 3;
    if (!(andou && longe > 20)) { // decide de quem é a pinça
      const outra = cand.alvo === 'peca' && anterior && !(anterior.alvo === 'peca' && anterior.i === cand.i), c2 = acha(q);
      const c = anterior ? (outra && fora(caixa('peca', cand.i), q) * k < EM_VOLTA ? cand : anterior) : cand.alvo === 'peca' ? cand : c2.alvo === 'peca' ? c2 : noMeio(a, q) || (cand.alvo === 'noTexto' ? cand : o.temFoto() ? { alvo: 'naFoto', i: -1 } : { alvo: o.onde().texto ? 'noTexto' : null, i: -1 });
      if (c.alvo !== alvo || c.alvo === 'peca' && c.i !== o.indice()) troca(c); decidido = true;
    }
    mira(alvo === 'naFoto'); marco();
  }
  function anda(ev) {
    if (!dedos.has(ev.pointerId)) return; dedos.set(ev.pointerId, px(ev)); let m = meio();
    if (espera) {
      const d = Math.hypot(m.x - ini.m.x, m.y - ini.m.y) * k, p = Math.max(Math.abs(m.d - ini.m.d) * k, m.d ? Math.abs(volta(m.r - ini.m.r)) / 2 : 0); if (Math.max(d, p) < espera) return; espera = 0;
      if (!decidido) { decidido = true; if (cand.alvo === 'naFoto') marcar(null); else if (cand.alvo === 'noTexto' && o.marcado() !== 'noTexto') marcar(cand); alvo = cand.alvo; inicio = alvo && o.valor(alvo); mira(alvo === 'naFoto'); }
      marco(); m = ini.m; // recomeça daqui: a peça não dá pulo
      if (alvo && !andou) { andou = true; o.comeca(); }
    }
    if (!alvo) return; if (dedos.size === 1 && !pincou) longe = Math.max(longe, Math.hypot(m.x - ini.m.x, m.y - ini.m.y) * k); mexe(m); pede();
  }
  function sobe(ev) {
    if (!dedos.delete(ev.pointerId)) return; if (dedos.size) { if (alvo) { marco(); espera = DEPOIS; } return; }
    naAlca = false; mira(false); $('po-sel')?.classList.remove('puxa'); delete $('po-sel')?.dataset.canto; if (andou && alvo) { assenta(); return; }
    o.acaba(''); contorno(); if (pincou || ev.type === 'pointercancel' || Date.now() - quando > 600) return;
    // só tocou: marca e abre as opções; na foto ou no vazio, solta o que estava marcado e mostra que a foto ficou livre
    marcar(cand); if (cand.alvo === 'naFoto' && anterior) { mira(true); setTimeout(() => { if (!dedos.size) mira(false); }, 420); } o.abre(cand.alvo, true);
  }
  // soltou maior ou menor do que pode: volta sozinho para o limite
  function assenta() {
    const l = LIMITE[alvo], v = o.valor(alvo), para = l ? lim(v.e, ...l) : 0; if (!l || Math.abs(para - v.e) < .001 || calmo()) return fecha();
    const t0 = performance.now(), passo = t => { const p = lim((t - t0) / 180, 0, 1); o.poe(alvo, guarda({ ...v, e: v.e + (para - v.e) * (1 - (1 - p) ** 3) })); quadro(); if (p < 1) assentando = requestAnimationFrame(passo); else { assentando = 0; fecha(); } }; assentando = requestAnimationFrame(passo);
  }
  function fecha(calado) { const l = LIMITE[alvo], a = alvo; if (l) { const v = o.valor(a); o.poe(a, guarda({ ...v, e: lim(v.e, ...l) })); } baixa(); o.acaba(era); andou = false; alvo = null; if (!calado) requestAnimationFrame(() => { if (!dedos.size) o.abre(a, false); }); }

  // no computador, a rodinha aumenta e diminui, com a mesma regra
  const fimDaRoda = () => { clearTimeout(girando); girando = 0; fecha(true); };
  function roda(ev) {
    ev.preventDefault(); if (dedos.size || assentando) return; mede(); const q = px(ev);
    if (!girando) { const c = o.marcado() ? { alvo: o.marcado(), i: o.indice() } : acha(q); if (!c.alvo) return; era = o.retrato(); if (c.alvo !== 'naFoto') marcar(c); alvo = c.alvo; base = null; o.comeca(); }
    naAlca = false; marco({ ...q, d: 200 / k, r: 0 }); mexe({ ...q, d: 200 / k * Math.exp(-ev.deltaY / 700), r: 0 }); pede(); clearTimeout(girando); girando = setTimeout(fimDaRoda, 500);
  }

  function ligar(n) {
    o = n; palco = o.tela.parentElement; dedos.clear(); clearTimeout(girando); cancelAnimationFrame(raf); cancelAnimationFrame(assentando); raf = girando = assentando = 0; alvo = cand = ini = vivo = null; andou = false;
    palco.onpointerdown = desce; palco.onpointermove = anda; palco.onpointerup = palco.onpointercancel = sobe; palco.onwheel = roda; contorno();
  }
  return { ligar, contorno, cabe };
})();
