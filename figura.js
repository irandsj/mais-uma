// O manequim dentro do palco: escolhe o movimento, anda com o tempo, gira com o dedo e avisa a frase e o lugar do erro.
// O corpo e os aparelhos estão em boneco.js; as poses de cada exercício, em movimentos.js.
window.criarFigura = (canvas, aoMudar) => {
  const { MOV, anilhas, criar } = window.Boneco, mix = (a, b, k) => a + (b - a) * k, suave = x => x * x * (3 - 2 * x), PAR = ['braco', 'ante', 'mao', 'coxa', 'perna', 'pe'];
  const fig = criar(canvas);
  let mov = MOV.parado, atual = null, tempo = 0, erro = 0, querErro = 0, giro = 0, querGiro = 0, vista = null, folga = 0, tocando = true, parado = false, preso = false, girar = true, piscando = false, relogio = 0, viradas = null, fase = '';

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
    let pulso = 1;
    if (piscando) { // acende rápido, fica aceso e apaga devagar; a cada quatro piscadas vira, se tem músculo dos dois lados
      relogio += dt; const f = relogio % 1.3 / 1.3; if (relogio) pulso = .14 + .86 * suave(f < .3 ? f / .3 : f < .55 ? 1 : 1 - (f - .55) / .45);
      if (viradas && !preso) { const v = viradas[Math.floor(relogio / 5.2) % 2]; if (v !== viradas.agora) { viradas.agora = v; api.ver(v); } }
    }
    const k = 1 - Math.exp(-dt * 7); erro = Math.abs(erro - querErro) < .002 ? querErro : mix(erro, querErro, k); if (preso === false) giro = mix(giro, querGiro, k);
    const total = mov.ciclo.reduce((s, c) => s + c[0], 0); let r = tempo % total, t = 0, f = '';
    for (const [d, a, b, frase] of mov.ciclo) { if (r <= d) { t = mix(a, b, mov.gira ? r / d : suave(r / d)); f = frase; break; } r -= d; }
    fig.por(t, erro);
    const v = fig.enquadra(giro, mov.cima, folga / Math.max(1, canvas.clientHeight)); if (!vista || !dt) vista = v; else for (const n in v) vista[n] = mix(vista[n], v[n], k);
    fig.camera(giro, mov.cima, vista).desenha(tempo, pulso);
    if (quieto) return;
    const [x, y] = mov.marca ? fig.tela(fig.onde(mov.marca + (PAR.includes(mov.marca) ? (Math.sin(giro) > 0 ? 'D' : 'E') : ''))) : [0, 0]; // braço ou perna: marca o que está mais perto
    aoMudar({ fase: f, trocou: f !== fase, erro: querErro, x, y }); fase = f;
  }
  let antes = 0;
  function laco(agora) { requestAnimationFrame(laco); const passou = (agora - antes) / 1000; antes = agora; if (document.hidden || parado || !atual) return; ritmo(passou); quadro(Math.min(.05, passou)); }

  let x0 = 0, g0 = 0;
  canvas.addEventListener('pointerdown', ev => { if (preso !== false || !girar) return; preso = ev.pointerId; x0 = ev.clientX; g0 = giro; canvas.setPointerCapture(ev.pointerId); });
  canvas.addEventListener('pointermove', ev => { if (preso === ev.pointerId) giro = querGiro = g0 + (ev.clientX - x0) * .011; });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, ev => { if (preso === ev.pointerId) preso = false; });
  new ResizeObserver(() => { medir(); if (atual && !parado && canvas.clientWidth) quadro(0, true); }).observe(canvas); medir();

  const api = {
    // o que mostrar. c: { id, kg, alvo, giros, pisca, folga, perto }. id sem movimento usa o manequim em pé. alvo: músculos acesos, de 0 a 1. perto: altura em cm onde o quadro começa
    usar(c) {
      atual = c; mov = MOV[c.id] || MOV.parado; tempo = relogio = 0; preso = false; querErro = erro = 0; folga = c.folga || 0; vista = null;
      const g = c.giros || [mov.giro * Math.PI / 180]; giro = querGiro = g[0]; viradas = c.pisca && g[1] != null ? Object.assign([...g], { agora: g[0] }) : null; piscando = !!c.pisca;
      fig.usar(mov, c.perto).carga(c.kg || 0).acender(c.alvo || {});
      if (canvas.clientWidth) { medir(); quadro(0, true); }
    },
    // uma cópia parada do que está na tela agora, para a página que sai enquanto o dedo arrasta
    copiar() { const f = document.createElement('canvas'); quadro(0, true); f.width = canvas.width; f.height = canvas.height; f.getContext('2d').drawImage(canvas, 0, 0); return f; },
    tem: id => id !== 'parado' && !!MOV[id],
    girar(v) { girar = v; },
    virar() { viradas = null; api.ver(querGiro + Math.PI); },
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
