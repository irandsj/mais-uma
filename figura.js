// O manequim dentro do palco: escolhe o movimento, anda com o tempo, gira com o dedo e avisa a frase e o lugar do erro.
// O corpo e os aparelhos estão em boneco.js; as poses de cada exercício, em movimentos.js.
// Em que ponto do movimento ele está neste instante, e quanto cada lado do corpo faz de força: luz = [esquerdo, direito], de 0 (solto) a 1 (contraído).
// Acende cedo, quando a força começa, fica aceso enquanto segura e apaga junto com a volta.
window.Boneco.passo = (mov, tempo) => {
  const lim = x => Math.max(0, Math.min(1, x)), suave = x => x * x * (3 - 2 * x), total = mov.ciclo.reduce((s, c) => s + c[0], 0);
  const feito = t => mov.vaivem ? Math.abs(2 * t - 1) : mov.metades ? 1 - Math.abs(4 * (t % .5) - 1) : t; // quanto da contração já foi feito
  let r = tempo % total, t = 0, frase = '', vai = 0;
  for (const [d, a, b, f] of mov.ciclo) { if (r <= d) { t = a + (b - a) * (mov.gira ? r / d : suave(r / d)); frase = f; vai = Math.sign(b - a); break; } r -= d; }
  const vezes = mov.vaivem || mov.metades ? 2 : 1, piso = total / vezes < 1.3 ? .35 : 0; // repete muito depressa: varia menos, para não virar pisca-pisca
  const clara = x => piso + (1 - piso) * x;
  if (mov.passos != null) { const l = x => clara(.5 + .5 * Math.cos(2 * Math.PI * (t - mov.passos - x))); return { t, frase, luz: mov.juntos ? [l(0), l(0)] : [l(0), l(.5)] }; }
  const u = feito(t), sobe = vai && feito(lim(t + vai * .001)) > u, x = clara(sobe ? suave(lim(u / .75)) : u ** 1.4);
  const lado = mov.lado || (mov.metades ? (t < .5 ? 'D' : 'E') : '');
  return { t, frase, luz: [lado === 'D' ? piso : x, lado === 'E' ? piso : x] };
};
window.criarFigura = (canvas, aoMudar) => {
  const { MOV, anilhas, criar } = window.Boneco, mix = (a, b, k) => a + (b - a) * k, suave = x => x * x * (3 - 2 * x), PAR = ['braco', 'ante', 'mao', 'coxa', 'perna', 'pe'];
  const fig = criar(canvas);
  let mov = MOV.parado, atual = null, tempo = 0, erro = 0, querErro = 0, giro = 0, querGiro = 0, vista = null, folga = 0, tocando = true, parado = false, preso = false, girar = true, piscando = false, relogio = 0, luz = null, viradas = null, fase = '';
  let solta = null, ponte = null, olho = null, inc = 0, querInc = 0, taxa = 7, mao = false; // ver de perto: explicado lá embaixo

  // nitidez: desenha sempre com pelo menos 2 pontos por pixel (até 3 nas telas que têm), para as fibras não borrarem. Se o celular não acompanha, baixa; se baixar não ajudou, volta e não mexe mais
  const NITIDEZ = [...new Set([Math.max(2, Math.min(3, devicePixelRatio || 1)), 2, 1.5, 1])];
  let nivel = 0, quadros = 0, soma = 0, lento = 0, ajusta = true;
  function ritmo(dt) {
    if (!ajusta || dt > .1) return;
    soma += dt; if (++quadros < 50) return;
    const media = soma / quadros; quadros = soma = 0;
    if (lento) { if (media > lento * .87) { nivel--; ajusta = false; medir(); } lento = 0; return; }
    if (media > .024 && nivel < NITIDEZ.length - 1) { lento = media; nivel++; medir(); }
  }
  function medir() { const w = canvas.clientWidth, h = canvas.clientHeight; if (w && h) fig.tamanho(w, h, NITIDEZ[nivel]); }

  function quadro(dt, quieto) {
    if (tocando) tempo += dt;
    const p = window.Boneco.passo(mov, tempo); let quer = piscando ? p.luz : [1, 1];
    if (piscando && mov.parado) { // em pé: contrai e solta sem sair do lugar. A cada duas vezes vira, se tem músculo dos dois lados
      relogio += dt; const f = relogio % 2.6; quer = Array(2).fill(suave(f < .7 ? f / .7 : f < 1.1 ? 1 : f < 2.1 ? 2.1 - f : 0));
      if (viradas && !preso && !solta) { const v = viradas[Math.floor(relogio / 5.2) % 2]; if (v !== viradas.agora) { viradas.agora = v; api.ver(v); } }
    }
    const k = 1 - Math.exp(-dt * 7); erro = Math.abs(erro - querErro) < .002 ? querErro : mix(erro, querErro, k); if (preso === false && !mao) { const g = 1 - Math.exp(-dt * taxa); giro = mix(giro, querGiro, g); inc = mix(inc, querInc, g); }
    luz = luz ? luz.map((x, i) => mix(x, quer[i], 1 - Math.exp(-dt * 18))) : quer;
    const f = p.frase; fig.por(p.t, erro);
    fig.camera(giro, mov.cima + inc, olhar(dt, k)).desenha(tempo, luz);
    if (quieto) return;
    const [x, y] = mov.marca ? fig.tela(fig.onde(mov.marca + (PAR.includes(mov.marca) ? (Math.sin(giro) > 0 ? 'D' : 'E') : ''))) : [0, 0]; // braço ou perna: marca o que está mais perto
    aoMudar({ fase: f, trocou: f !== fase, erro: querErro, x, y }); fase = f;
  }
  // de onde a câmera olha: o enquadramento automático, ou a vista solta quando se vê de perto. Na passagem de um para o outro, vai do lugar em que o boneco está até o novo
  function olhar(dt, k) {
    const c = mov.cima + inc, r = solta?.sai; let v;
    if (solta && !r) {
      if (!mao) { const j = 1 - Math.exp(-dt * 9), q = solta.quer; solta.dist = mix(solta.dist, q.dist, j); solta.alvo = solta.alvo.map((x, i) => mix(x, q.alvo[i], j)); }
      v = livre();
    } else {
      const q = fig.enquadra(giro, c, folga / Math.max(1, r ? r.h : canvas.clientHeight), 1, r ? r.w / r.h : undefined);
      if (r) v = dentro(q, r); else { if (!vista || !dt) vista = q; else for (const n in q) vista[n] = mix(vista[n], q[n], k); v = vista; }
    }
    if (ponte) { ponte.t += dt; const p = Math.min(1, ponte.t / ponte.dura), s = 1 - (1 - p) ** 3, de = ponte.de; v = { ...v }; for (const n in de) v[n] = mix(de[n], v[n], s); if (p === 1) ponte = null; }
    return olho = v;
  }
  let antes = 0;
  function laco(agora) { requestAnimationFrame(laco); const passou = (agora - antes) / 1000; antes = agora; if (document.hidden || parado || !atual) return; ritmo(passou); quadro(Math.min(.05, passou)); }

  let x0 = 0, g0 = 0;
  canvas.addEventListener('pointerdown', ev => { if (solta || preso !== false || !girar) return; preso = ev.pointerId; x0 = ev.clientX; g0 = giro; canvas.setPointerCapture(ev.pointerId); });
  canvas.addEventListener('pointermove', ev => { if (preso === ev.pointerId) giro = querGiro = g0 + (ev.clientX - x0) * .011; });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, ev => { if (preso === ev.pointerId) preso = false; });
  new ResizeObserver(() => { medir(); if (solta) caber(); if (atual && !parado && canvas.clientWidth) quadro(0, true); }).observe(canvas); medir();

  // ---------- ver de perto: a câmera anda solta em volta de um ponto do corpo (alvo), a uma distância (dist, em cm) e com uma inclinação a mais (inc, em graus).
  // Com o dedo na tela, tudo anda junto com ele; ao soltar, cada valor desliza até o seu "quer". bruto é o que o dedo pediu, antes da resistência nos limites
  const PERTO = 130, BAIXO = -4, ALTO = 80, lim = (v, a, b) => Math.max(a, Math.min(b, v)), soma3 = (e, p) => e[0] * p[0] + e[1] * p[1] + e[2] * p[2];
  const elastico = (v, a, b, d) => { const o = v < a ? v - a : v > b ? v - b : 0; return lim(v, a, b) + o * d * .55 / (d + .55 * Math.abs(o)); };
  const eixos = (g = giro, c = mov.cima + inc) => { const r = Math.PI / 180, cg = Math.cos(g), sg = Math.sin(g), cc = Math.cos(c * r), sc = Math.sin(c * r); return { x: [cg, -sg, 0], y: [sg * sc, cg * sc, cc], z: [-sg * cc, -cg * cc, sc] }; };
  const livre = () => { const e = eixos(), { alvo, dist, sy } = solta; return { cx: soma3(e.x, alvo), cy: soma3(e.y, alvo), d: dist + soma3(e.z, alvo), meia: fig.MEIA, sx: 0, sy }; };
  // o enquadramento de um pedaço da tela (r, em pixels), escrito como se fosse da tela inteira: a imagem fica idêntica
  const dentro = (q, r) => { const w = canvas.clientWidth, h = canvas.clientHeight; return { cx: q.cx, cy: q.cy - q.d * fig.MEIA * (q.folga || 0), d: q.d, meia: fig.MEIA * h / r.h, sx: (r.x * 2 + r.w) / w - 1, sy: 1 - (r.y * 2 + r.h) / h }; };
  const cmPorPx = d => d * 2 * fig.MEIA / Math.max(1, canvas.clientHeight), passoGiro = () => lim(cmPorPx(solta.dist) / 20, .003, .011); // a pele da frente anda junto com o dedo
  const limInc = v => lim(v, BAIXO - mov.cima, ALTO - mov.cima);
  // até onde dá para afastar (o corpo inteiro aparece de qualquer lado) e onde ele fica, entre a frase de cima e os botões de baixo
  function caber() {
    const s = solta, w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const f = (s.topo + s.baixo) / h; s.sy = (s.baixo - s.topo) / h;
    const longe = g => (fig.enquadra(g, mov.cima, f, 1, w / h, s.corpo.pontos).d - soma3(eixos(g, mov.cima).z, s.corpo.centro)) * 1.05;
    s.inteiro = longe(giro); s.max = s.inteiro; for (let i = 0; i < 8; i++) s.max = Math.max(s.max, longe(i * Math.PI / 4)); s.quer.dist = Math.min(s.quer.dist, s.max);
  }
  // quanto mais longe, menos o corpo pode sair do meio
  const perto3 = (alvo, dist) => { const { centro, meio } = solta.corpo, f = lim((1 - dist / solta.max) * 1.6, 0, 1); return alvo.map((v, i) => lim(v, centro[i] - meio[i] * f, centro[i] + meio[i] * f)); };
  const doMeio = (x, y) => { const r = canvas.getBoundingClientRect(); return [x - r.left - r.width / 2, r.top + r.height * (1 - solta.sy) / 2 - y]; };
  // muda a distância deixando parado o ponto que está debaixo do dedo. a e b: onde ele estava e onde está, a partir do meio da tela
  const levar = (alvo, antes, depois, a, b) => { const e = eixos(), u = cmPorPx(antes), v = cmPorPx(depois), dx = a[0] * u - b[0] * v, dy = a[1] * u - b[1] * v; return alvo.map((p, i) => p + e.x[i] * dx + e.y[i] * dy); };

  const api = {
    // abre a vista solta. r: o pedaço da tela em que o boneco estava. puxando: aberta pelos dedos, começa do mesmo tamanho e no mesmo lugar
    abrir(r, topo, baixo, dura, puxando) {
      const de = dentro(vista || fig.enquadra(giro, mov.cima, 0, 1, r.w / r.h), r), corpo = fig.corpo;
      preso = mao = false; taxa = 7; solta = { corpo, topo, baixo, casa: viradas ? viradas.agora : querGiro, nitidez: [nivel, ajusta], alvo: corpo.centro, quer: { dist: 1e9, alvo: corpo.centro } };
      ajusta = true; lento = quadros = soma = 0; medir(); caber();
      const s = solta; s.dist = s.quer.dist = s.inteiro; s.teto = s.max;
      if (puxando) {
        const e = eixos(), z = de.d - soma3(e.z, corpo.centro); s.dist = z * canvas.clientHeight / r.h; s.teto = Math.max(s.max, s.dist * 1.2); const u = cmPorPx(s.dist), f = canvas.clientHeight / 2;
        const px = [(soma3(e.x, corpo.centro) - de.cx) / cmPorPx(s.dist) + de.sx * canvas.clientWidth / 2, (soma3(e.y, corpo.centro) - de.cy) / u + (de.sy - s.sy) * f];
        s.alvo = corpo.centro.map((p, i) => p - e.x[i] * px[0] * u - e.y[i] * px[1] * u); s.quer = { dist: s.dist, alvo: s.alvo };
      }
      ponte = dura ? { de, t: 0, dura: dura / 1000 } : null; quadro(0, true);
    },
    // volta para o pedaço r da tela; prender() encerra, quando a página já voltou
    recolher(r, dura) { ponte = { de: olho, t: 0, dura: dura / 1000 }; mao = false; solta.sai = r; taxa = 14; querInc = 0; api.ver(solta.casa); },
    prender() { if (!solta) return; [nivel, ajusta] = solta.nitidez; if (!solta.sai) { querInc = 0; api.ver(solta.casa); giro = querGiro; } inc = querInc = 0; lento = quadros = soma = 0; solta = ponte = vista = null; mao = false; taxa = 7; medir(); if (atual && canvas.clientWidth) quadro(0, true); },
    segurar() { mao = true; querGiro = giro; querInc = inc; solta.quer = { dist: solta.dist, alvo: solta.alvo }; solta.bruto = { inc, dist: solta.dist }; },
    arrastar(dx, dy) { const p = passoGiro(), b = solta.bruto; giro = querGiro = giro + dx * p; b.inc += dy * p * 46; inc = querInc = elastico(b.inc, BAIXO - mov.cima, ALTO - mov.cima, 30); },
    pincar(razao, x0, y0, x1, y1) {
      const s = solta, b = s.bruto, antes = s.dist; b.dist = lim(b.dist / razao, 60, s.teto * 4); s.dist = elastico(b.dist, PERTO, s.teto, b.dist > PERTO ? s.teto * .5 : 60);
      const { centro, meio } = s.corpo; s.alvo = levar(s.alvo, antes, s.dist, doMeio(x0, y0), doMeio(x1, y1)).map((v, i) => s.teto > s.max ? v : lim(v, centro[i] - meio[i] * 1.15, centro[i] + meio[i] * 1.15));
    },
    // vx e vy: velocidade do dedo ao soltar, em pixels por segundo; o giro continua dela e vai parando
    largar(vx = 0, vy = 0) {
      const p = passoGiro(), s = solta; mao = false; taxa = 3.2; s.teto = s.max; querGiro = giro + vx * p / taxa; querInc = limInc(inc + vy * p * 46 / taxa);
      const dist = lim(s.dist, PERTO, s.max); s.quer = { dist, alvo: perto3(s.alvo, dist) };
    },
    afastou: () => !!solta?.bruto && solta.bruto.dist > solta.max * 1.12,
    zoom(fator, x, y) { const s = solta, q = s.quer, dist = lim(q.dist / fator, PERTO, s.max), m = x == null ? [0, 0] : doMeio(x, y); mao = false; s.quer = { dist, alvo: perto3(levar(q.alvo, q.dist, dist, m, m), dist) }; },
    // dois toques: chega perto do lugar tocado ou, se já está perto, mostra o corpo inteiro de novo
    alternar(x, y) { if (solta.quer.dist < solta.inteiro * .8) api.inteiro(); else api.zoom(2.2, x, y); },
    inteiro() { mao = false; taxa = 7; querInc = 0; solta.quer = { dist: solta.inteiro, alvo: solta.corpo.centro }; },
    dar(g, i) { mao = false; taxa = 14; querGiro += g; querInc = limInc(querInc + i); },
    // o que mostrar. c: { id, kg, alvo, giros, pisca, folga, perto }. id sem movimento usa o manequim em pé. alvo: músculos acesos, de 0 a 1. perto: altura em cm onde o quadro começa
    usar(c) {
      atual = c; mov = MOV[c.id] || MOV.parado; tempo = relogio = 0; luz = null; preso = false; querErro = erro = 0; folga = c.folga || 0; vista = solta = ponte = null; mao = false; inc = querInc = 0; taxa = 7;
      const g = c.giros || [mov.giro * Math.PI / 180]; giro = querGiro = g[0]; viradas = c.pisca && g[1] != null ? Object.assign([...g], { agora: g[0] }) : null; piscando = !!c.pisca;
      fig.usar(mov, c.perto).carga(c.kg || 0).acender(c.alvo || {});
      if (c.forca) { let m = -1; for (let t = 0; t < 8; t += .1) { const l = window.Boneco.passo(mov, t).luz, v = l[0] + l[1]; if (v > m + .01) { m = v; tempo = t; } } } // parado no ponto de mais força, para a foto
      if (canvas.clientWidth) { medir(); quadro(0, true); }
    },
    // uma cópia parada do que está na tela agora, para a página que sai enquanto o dedo arrasta
    copiar() { const f = document.createElement('canvas'); quadro(0, true); f.width = canvas.width; f.height = canvas.height; f.getContext('2d').drawImage(canvas, 0, 0); return f; },
    semChao() { fig.semChao(); },
    tem: id => id !== 'parado' && !!MOV[id],
    girar(v) { girar = v; },
    virar() { if (!solta) viradas = null; mao = false; taxa = 7; api.ver(querGiro + Math.PI); },
    carga(kg) { if (atual) atual.kg = kg; fig.carga(kg); },
    anilhas,
    erro(v) { querErro = v ? 1 : 0; },
    ver(a) { const v = a - giro; querGiro = giro + Math.atan2(Math.sin(v), Math.cos(v)); },
    folga(v) { folga = v; },
    tocar(v) { tocando = v; },
    parar(v) { parado = v; },
    // só para os testes: desenha um instante exato
    foto(t, e = 0, g) { mov = { ...mov, ciclo: [[1, t, t, mov.ciclo[0][3]]] }; erro = querErro = e; if (g != null) giro = querGiro = g; vista = null; quadro(0); }
  };
  requestAnimationFrame(t => { antes = t; laco(t); });
  return api;
};
