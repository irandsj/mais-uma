// A tela de postar: a imagem do treino pronta para a rede social, com foto ou sem foto. A foto nunca sai do celular:
// ela fica só na memória enquanto a tela está aberta, e quem posta é o próprio aluno, pelo botão de compartilhar do aparelho.
{
const { S, $, EX, esc, ic, paginas, acoes, mudou, avisar, desenhar, guardar, treinoDe, musculosDe, contasDe, fmt, lim } = MU, Z = MU.cartaz, { W, ALTURA, MODELOS, pintar, TEXTURAS, EFEITOS, FILTROS, BORDAS, WIDGETS } = Z, PRONTOS = MU.PRONTOS;
const PADRAO = { fundo: 'cor', modelo: 'rodape', formato: 'story', pose: 'em-pe', comFoto: false, cor: '', tinta: '', letra: '', traco: '', filtro: '', forca: 1, efeito: '', textura: '', borda: '', frase: '', titulo: '', soltas: [], quis: {}, pronto: 'sem:boneco', mostra: { nome: 1, kg: 1, tempo: 1, data: 1, personal: 1 } };
const DADOS = [['nome', 'Nome do treino', 'treinos'], ['kg', 'Quilos', 'halter'], ['tempo', 'Tempo', 'relogio'], ['data', 'Data', 'calendario'], ['personal', 'Personal', 'perfil'], ['series', 'Séries', 'lista'], ['reps', 'Repetições', 'girar'], ['subiu', 'Subi de carga', 'evolucao'], ['hora', 'Hora', 'relogio'], ['eu', 'Meu nome', 'eu']];
const FERRAMENTAS = [['prontos', 'Prontos', 'brilho'], ['filtros', 'Filtros', 'filtro'], ['fundo', 'Fundo', 'camera'], ['pecas', 'Widgets', 'pecas'], ['dados', 'Mostrar', 'olho'], ['estilo', 'Estilo', 'gota'], ['boneco', 'Boneco', 'perfil']];
const FUNDOS = [['cor', 'Cor'], ['claro', 'Claro'], ['escuro', 'Escuro'], ['nada', 'Sem fundo']], FORMATOS = [['story', 'Story'], ['post', 'Post'], ['quadrado', 'Quadrado']], TRACOS = [['', 'normal'], ['contorno', 'só o contorno'], ['sombra', 'com sombra'], ['inclinada', 'inclinada'], ['fundo', 'com fundo']];
const TEXTOS = ['Treino feito', 'Mais uma', 'Tá pago', 'Foco', 'Sem desculpa'], EMOJIS = ['💪', '🔥', '🏋️', '✅', '⚡', '😤', '🥵', '🏆', '❤️', '🎯'];
const cru = t => { const a = document.createElement('textarea'); a.innerHTML = t || ''; return a.value; }, copia = o => JSON.parse(JSON.stringify(o));
let qual = 'prontos', grupo = '', deQue = 'filtro', tipo = 'treino', sel = -1, foto = null, donoDaFoto = 0, figuras = new Map(), lugar = {}, onde = {}, logo = null, logoDe = '', fila = 0, minis = [], olheiro = null, passos = [], rolagem = {}, escolhida = {};

// o que foi guardado antes de os filtros existirem
const emDia = e => { Z.filtroNovo(e); if (e.filtro && !FILTROS[e.filtro]) e.filtro = ''; if (e.efeito && !EFEITOS[e.efeito]) e.efeito = ''; return e; };
const escolhas = () => { const p = S.postar ||= {}; for (const k in PADRAO) p[k] ??= typeof PADRAO[k] === 'object' ? copia(PADRAO[k]) : PADRAO[k]; if (!MODELOS[p.modelo]) p.modelo = PADRAO.modelo; return emDia(p); };
const oFeito = data => S.historico.find(h => String(h.data) === String(data)), doTreino = () => oFeito($('po-tela')?.dataset.h);
const melhor = (h, id) => Math.max(0, ...(h.ex?.[id] || []).filter(Boolean).map(s => +s[0] || 0));
const animados = h => Object.keys(h.ex || {}).filter(id => EX[id] && window.Boneco?.MOV?.[id]);

// o que o treino tem para contar. Só entra o que o aluno deixou ligado
function contar(h, m, titulo = '') {
  const k = contasDe(h), t = treinoDe(h.id), dia = new Date(h.data), n = v => fmt(v, 0), antes = S.historico.filter(x => x.data < h.data);
  const subiu = Object.keys(h.ex || {}).map(id => { const a = Math.max(0, ...antes.map(x => melhor(x, id))); return a && EX[id]?.tipo !== 'corpo' ? melhor(h, id) - a : 0; }).reduce((a, b) => Math.max(a, b), 0);
  const tudo = { kg: k.kg && [n(k.kg), 'kg', 'Quilos'], tempo: h.min && [String(h.min), 'min', 'Minutos'], series: k.series && [String(k.series), k.series === 1 ? 'série' : 'séries', 'Séries'], reps: k.reps && [n(k.reps), 'reps', 'Repetições'], subiu: subiu > 0 && [`+${fmt(subiu, 1)}`, 'kg', 'Recorde'] };
  const stats = ['kg', 'tempo', 'series', 'reps', 'subiu'].filter(x => m[x] && tudo[x]).map(x => tudo[x]), p = S.personal;
  const puro = { nome: titulo.trim() || cru(t?.nome || h.nome), data: dia.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '').replace(' de ', ' '), hora: dia.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), eu: (S.perfil?.nome || MU.aluno?.()?.nome || '').split(' ')[0],
    personal: p ? { nome: p.nome, img: logo, logo: !!p.marca?.logo, ini: p.exemplo ? '' : p.nome.split(/\s+/).map(x => x[0]).filter((_, i, l) => !i || i === l.length - 1).join('').toUpperCase() } : null };
  const ini = new Date(dia.getFullYear(), dia.getMonth(), 1), mesmoMes = S.historico.filter(x => { const d = new Date(x.data); return x.data <= h.data && d.getMonth() === dia.getMonth() && d.getFullYear() === dia.getFullYear(); });
  // o número grande nunca é um que a pessoa tirou: aí mostra quantos treinos fez no mês
  const grande = stats[0] || m.kg !== 0 && tudo.kg || m.tempo !== 0 && tudo.tempo || [String(mesmoMes.length), mesmoMes.length === 1 ? 'treino' : 'treinos', 'No mês'];
  const seg = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate() - (dia.getDay() + 6) % 7), semana = Array(7).fill(false); for (const x of S.historico) { const i = Math.floor((x.data - seg) / 864e5 + .05); if (x.data >= +seg && x.data <= h.data && i < 7) semana[i] = true; }
  const mes = ini.toLocaleDateString('pt-BR', { month: 'long' });
  return { tudo, puro, stats, grande, semana, barras: [...antes.sort((a, b) => a.data - b.data), h].map(x => contasDe(x).kg).filter(Boolean).slice(-8), mes: { nome: mes[0].toUpperCase() + mes.slice(1), antes: (ini.getDay() + 6) % 7, dias: new Date(dia.getFullYear(), dia.getMonth() + 1, 0).getDate(), foi: [...new Set(mesmoMes.map(x => new Date(x.data).getDate()))], hoje: dia.getDate(), total: mesmoMes.length },
    nome: m.nome ? puro.nome : '', data: m.data ? puro.data : '', hora: m.hora ? puro.hora : '', eu: m.eu ? puro.eu : '', personal: m.personal ? puro.personal : null,
    exs: Object.keys(h.ex || {}).filter(id => EX[id] && h.ex[id].some(Boolean)).map(id => [EX[id].nome, melhor(h, id) ? `${fmt(melhor(h, id), 1)} kg` : `${Math.max(...h.ex[id].filter(Boolean).map(s => +s[1] || 0))}x`]) };
}

// ---------- o boneco recortado, na cor da marca. Cada pose é desenhada uma vez só
function figura(pose, h, cor) {
  const chave = [pose, h.id, cor].join(); if (figuras.has(chave)) return figuras.get(chave); let r = null;
  try {
    const t = treinoDe(h.id), e = EX[pose], mus = e ? e.mus : t ? musculosDe(t) : [...new Set(Object.keys(h.ex || {}).flatMap(id => EX[id]?.mus || []))];
    r = MU.estudio(e ? { id: pose, kg: melhor(h, pose), alvo: MU.palco.pintura(mus, e.mus2), forca: 1 } : { alvo: MU.palco.pintura(mus, []), giros: [MU.palco.giros(mus)[0]], folga: 4 }, MU.marca.paleta(cor).h);
  } catch (x) { console.warn('boneco', x); }
  figuras.set(chave, r); return r;
}
// enquanto não tem foto, o lugar dela aparece com uma pessoa de sombra
let sombra = null;
function semFoto() {
  if (sombra) return sombra; sombra = document.createElement('canvas'); sombra.width = 540; sombra.height = 960; const c = sombra.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, '#a3a098'); g.addColorStop(1, '#6f6c65'); c.fillStyle = g; c.fillRect(0, 0, 540, 960);
  c.fillStyle = '#57544e'; c.beginPath(); c.ellipse(270, 380, 84, 104, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(40, 960); c.bezierCurveTo(50, 640, 120, 560, 226, 536); c.lineTo(226, 460); c.lineTo(314, 460); c.lineTo(314, 536); c.bezierCurveTo(420, 560, 490, 640, 500, 960); c.fill(); sombra.sombra = true; return sombra;
}

// ---------- pintar a prévia e as miniaturas
const corDaMarca = () => { const m = S.personal?.marca?.cor; return MU.marca.valida(m) ? m : MU.marca.COR; };
const daVez = (extra = {}) => { const e = escolhas(); return { ...e, letra: e.letra || S.personal?.marca?.letra || 'forte', ...lugar, ...extra }; };
const poseDe = (h, p) => p === 'treino' ? animados(h)[0] || 'em-pe' : EX[p] && h.ex?.[p] ? p : 'em-pe';
function pecas(h, e, mini) { const cor = corDaMarca(), temFoto = e.fundo === 'foto', pose = e.modelo === 'figurinha' && !e.pose && !temFoto ? 'em-pe' : e.pose; return { foto: temFoto ? (mini ? foto?.pequena : foto) || semFoto() : null, corDaMarca: cor, figura: pose && !(temFoto && !e.comFoto) ? figura(poseDe(h, pose), h, e.cor || cor) : null, bolha: e.soltas.some(p => p.t === 'bolha') ? figura(poseDe(h, e.pose || 'em-pe'), h, e.cor || cor) : null }; }
const conta = (h, e) => ({ ...contar(h, e.mostra, e.titulo), frase: e.frase.trim() });
function pinta() { const t = $('po-tela'), h = doTreino(); if (!h) return; const e = daVez(); onde = pintar(t, conta(h, e), e, pecas(h, e)); marca(); }
function mostrar() { cancelAnimationFrame(fila); fila = requestAnimationFrame(pinta); }
// as miniaturas são pintadas quando aparecem: primeiro as da vista, as outras conforme a pessoa rola
const NADA = { nome: '', data: '', hora: '', eu: '', personal: null, stats: [], exs: [], frase: '', semana: [], barras: [], tudo: {}, puro: {}, grande: ['', '', ''] };
const mini = (extra, amostra = 0) => `<canvas data-mini="${minis.push([extra, amostra]) - 1}" aria-hidden="true"></canvas>`;
function umaMini(t, h) { const [extra, amostra] = minis[t.dataset.mini] || []; if (!extra || t.dataset.pronta) return; t.dataset.pronta = 1; const e = daVez({ naFoto: null, noTexto: null, noBoneco: null, soltas: [], ...(amostra ? { formato: amostra === 2 ? 'mini' : amostra === 3 ? 'post' : 'quadrado', modelo: 'livre', borda: '', efeito: '', textura: '' } : {}), ...(amostra === 2 ? { fundo: 'nada' } : amostra === 3 ? { fundo: 'foto' } : {}), ...extra }), p = pecas(h, amostra ? { ...e, pose: '' } : e, 1); pintar(t, amostra === 1 || amostra === 3 ? NADA : conta(h, e), e, { ...p, escala: amostra === 2 ? .26 : amostra === 1 ? .12 : .2 }); }
function miniaturas(h) {
  olheiro?.disconnect(); const q = document.querySelector('.po-painel'), l = [...document.querySelectorAll('canvas[data-mini]')]; if (!l.length) return; const v = q.getBoundingClientRect();
  olheiro = new IntersectionObserver(vs => vs.forEach(x => { if (x.isIntersecting) { olheiro.unobserve(x.target); umaMini(x.target, h); } }), { root: null, rootMargin: '0px 240px' });
  for (const t of l) { const b = t.getBoundingClientRect(); if (b.right > v.left && b.left < v.right) umaMini(t, h); else olheiro.observe(t); }
}

// ---------- desfazer: guarda como estava antes de cada mudança
const retrato = () => JSON.stringify([escolhas(), { ...lugar, naFoto: lugar.naFoto }]);
const antes = () => { const r = retrato(); if (passos.at(-1) !== r) passos.push(r); if (passos.length > 40) passos.shift(); };
const muda = (k, v) => { antes(); escolhas()[k] = v; guardar(); desenhar(); };

// ---------- as prontas
// o que o aluno liga e desliga com o dedo vale em todas elas: tirou o nome do treino, ele não volta sozinho
const mostraDe = e => ({ ...PADRAO.mostra, ...e.quis });
// mudou o formato: o conjunto inteiro encolhe ou cresce em volta do meio, sem abrir buraco entre as peças
const junto = (p, k) => { p.e = lim((p.e || 1) * k, .3, 4); p.fx = lim(.5 + (p.fx - .5) * k, .04, .96); return p; };
const doPronto = (g, x, e = escolhas()) => ({ ...copia({ tinta: '', letra: '', traco: '', textura: '', borda: '', soltas: [], fundo: g === 'foto' ? 'foto' : 'cor', pose: g === 'foto' ? '' : 'em-pe', comFoto: false, ...x[2] }), soltas: (x[2].soltas || []).filter(p => e.quis[p.t] !== 0).map(p => junto({ ...p }, ALTURA[e.formato] / ALTURA.story)), mostra: { ...mostraDe(e), ...Object.fromEntries(Object.entries(x[2].mostra || {}).filter(([k]) => !(k in e.quis))) }, pronto: `${g}:${x[0]}` });
// que widgets este treino consegue mostrar: pede todos ao motor, num papel minúsculo, e vê quais voltaram
// no modelo só de peças, o dado está na imagem quando tem a peça dele ou um widget que o usa
const naImagem = (e, v) => e.soltas.some(p => p.t === v) || e.quis[v] !== 0 && !!onde.usos?.has(v);
const temWidget = (h, tudo) => { const l = Object.keys(WIDGETS), e = daVez({ formato: 'mini', modelo: 'livre', fundo: 'nada', borda: '', ...(tudo ? { quis: {} } : {}), soltas: l.map(t => ({ t, fx: .5, fy: .5 })) }), r = pintar(document.createElement('canvas'), conta(h, e), e, { corDaMarca: corDaMarca(), bolha: document.createElement('canvas'), escala: .02 }).soltas; return l.filter((_, i) => r[i]); };
// o lugar vago para a peça que acabou de entrar: longe do rosto, do texto e das outras; se não couber, ela diminui
function vaga(p) {
  pinta(); const e = escolhas(), H = ALTURA[e.formato], q = onde.soltas.at(-1); if (!q) return; const temFoto = e.fundo === 'foto', margem = [50, H > 1500 ? 150 : 50, H > 1500 ? 130 : 50];
  const cheio = [...onde.soltas.slice(0, -1).filter(Boolean).map(s => [s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, 3]), ...(onde.texto && onde.texto.h > 20 ? [[onde.texto.x, onde.texto.y, onde.texto.w, onde.texto.h, 3]] : []), ...(temFoto ? [[W * .24, H * .1, W * .52, H * .36, 4]] : onde.boneco ? [[onde.boneco.x + onde.boneco.w * .2, onde.boneco.y, onde.boneco.w * .6, onde.boneco.h, 1.2]] : [])];
  let melhor = null; for (const k of [1, .8, .62]) { const z = Math.min(1, (W - 100) / q.w, H * .42 / q.h) * k, w = q.w * z, h = q.h * z, topo = margem[1] + h / 2, chao = H - margem[2] - h / 2;
    for (const [j, x] of (w > W * .55 ? [W / 2] : [60 + w / 2, W - 60 - w / 2, W / 2]).entries()) for (let i = 0; i <= 16; i++) { const y = chao < topo ? H / 2 : chao - (chao - topo) * i / 16, cobre = cheio.reduce((a, [bx, by, bw, bh, peso]) => a + peso * Math.max(0, Math.min(x + w / 2 + 14, bx + bw) - Math.max(x - w / 2 - 14, bx)) * Math.max(0, Math.min(y + h / 2 + 14, by + bh) - Math.max(y - h / 2 - 14, by)), 0) / (w * h), nota = cobre * 4 + i * .012 + j * .004 + (1 - k) * 1.4; if (!melhor || nota < melhor[0] - 1e-6) melhor = [nota, x, y, z]; } }
  p.fx = reto2(melhor[1] / W); p.fy = reto2(melhor[2] / H); p.e = reto2(melhor[3]);
}
const reto2 = v => Math.round(v * 1000) / 1000;
const cabeAqui = (h, x) => !(x === 'subida' && contar(h, {}).barras.length < 3);
const meus = () => { const l = S.postarMeus ||= []; for (const m of l) { m.e.filtro ??= ''; m.e.forca ??= 1; emDia(m.e); } return l; };
const fichinha = (a, v, nome, dentro, on, cl = '') => `<button class="po-op ${cl}" data-a="${a}" data-v="${v}" aria-pressed="${!!on}">${dentro}<span>${nome}</span></button>`;
const deFoto = (d = `<i>${ic('camera')}</i><span>Tirar foto</span>`, g = `<i>${ic('imagem')}</i><span>Galeria</span>`, cl = 'po-op') => `<label class="${cl}"><input type="file" accept="image/*" capture="environment" data-c="poFoto"${cl === 'po-op' ? '' : ' id="po-cam"'}>${d}</label><label class="${cl}"><input type="file" accept="image/*" data-c="poFoto">${g}</label>`;
// qualquer cor que a pessoa quiser, no seletor do próprio celular. A escolhida aparece no meio do arco-íris
const corLivre = (muda, v, l) => `<label class="po-cor livre" title="Qualquer cor" data-tem="${!!v && !l.some(x => x[2].toLowerCase() === v.toLowerCase())}" style="--c:${v || corDaMarca()}"><input type="color" data-c="${muda}" value="${v || corDaMarca()}" aria-label="Qualquer cor">${ic('mais')}</label>`;
// a cor de uma peça: primeiro a do personal (ou a que a pessoa deu para a imagem toda), depois qualquer uma, depois as prontas
function coresDaPeca(p, e) {
  const solto = !WIDGETS[p.t] && p.s !== 1, l = CORES(e).slice(1), v = p.c || '', bola = (k, n, c) => cor('poPecaCor', k, n, c, v === k);
  return `<span class="po-linha">${solto ? bola('', 'Automática', 'conic-gradient(#fff 0 50%, #161615 0)') : bola('', e.cor ? 'Da imagem' : 'Do personal', e.cor || corDaMarca())}${solto || e.cor ? bola(corDaMarca(), 'Do personal', corDaMarca()) : ''}${corLivre('poPecaLivre', v, [...l, ['', '', corDaMarca()]])}${l.filter(x => x[2] !== corDaMarca()).map(([, n, k]) => bola(k, n, k)).join('')}</span>`;
}
const CORES = e => [['', 'Do personal', corDaMarca()], ...MU.marca.CORES, ['branca', 'Branca', '#ffffff'], ['preta', 'Preta', '#161615']];

const PAINEL = {
  prontos: (h, e) => {
    const g = grupo || (foto || e.fundo === 'foto' ? 'foto' : 'sem'), l = g === 'meus' ? meus() : PRONTOS[g].filter(x => cabeAqui(h, x[2].modelo));
    return `<div class="po-segs" role="tablist" aria-label="Quais prontos">${[['foto', 'Com foto'], ['sem', 'Sem foto'], ['meus', 'Meus']].map(([v, n]) => `<button role="tab" data-a="poGrupo" data-v="${v}" aria-selected="${g === v}">${n}</button>`).join('')}</div>
      <div class="po-fila" data-rola>${g === 'meus' ? `<button class="po-op po-alta" data-a="poGuarda"><i class="po-mais">${ic('mais')}</i><span>Guardar este</span></button>${l.map(m => fichinha('poMeu', m.id, 'Meu', mini({ ...m.e, ...m.lugar, soltas: m.e.soltas || [] }), e.pronto === `meu:${m.id}`, 'po-alta')).join('')}${l.some(m => e.pronto === `meu:${m.id}`) ? `<button class="po-op po-alta" data-a="poApaga"><i class="po-mais">${ic('lixo')}</i><span>Apagar</span></button>` : ''}`
        : l.map(x => fichinha('poPronto', `${g}:${x[0]}`, x[1], mini(doPronto(g, x, e)), e.pronto === `${g}:${x[0]}`, 'po-alta')).join('')}</div>`;
  },
  // filtro é a luz e a cor da foto; efeito é o desenho por cima. Um de cada, e os dois juntos também
  filtros: (h, e) => { if (!foto) return deFoto(); const F = deQue === 'filtro', de = F ? FILTROS : EFEITOS;
    return `<div class="po-segs" role="tablist" aria-label="Filtros ou efeitos">${[['filtro', 'Filtros'], ['efeito', 'Efeitos']].map(([v, n]) => `<button role="tab" data-a="poDeQue" data-v="${v}" aria-selected="${deQue === v}">${n}</button>`).join('')}</div>
      <div class="po-fila" data-rola>${[['', ['Normal']], ...Object.entries(de)].map(([v, [n]]) => fichinha(F ? 'poFiltro' : 'poEfeito', v, n, mini(F ? { filtro: v, forca: 1 } : { efeito: v }, 3), e.fundo === 'foto' && e[deQue] === v, 'po-alta')).join('')}</div>
      <label class="po-forca"${F ? '' : ' hidden'}><span>Força</span><input type="range" id="po-forca" min="0" max="100" value="${Math.round(e.forca * 100)}"${e.filtro && e.fundo === 'foto' ? '' : ' disabled'}><output>${Math.round(e.forca * 100)}</output></label>`; },
  fundo: (h, e) => `${deFoto()}${foto ? fichinha('poFundo', 'foto', 'Minha foto', '<i class="po-mini" id="po-mini"></i>', e.fundo === 'foto') : ''}${FUNDOS.map(([v, n]) => fichinha('poFundo', v, n, `<i class="po-f-${v}"${v === 'cor' ? ` style="background:${e.cor || corDaMarca()}"` : ''}></i>`, e.fundo === v)).join('')}
    ${e.fundo !== 'foto' && e.fundo !== 'nada' ? `<b class="po-corte"></b>${[['', ['Liso']], ...Object.entries(TEXTURAS)].map(([v, [n]]) => fichinha('poTextura', v, n, mini({ textura: v }, 1), e.textura === v)).join('')}` : ''}
    <b class="po-corte"></b>${[['', ['Sem borda']], ...Object.entries(BORDAS)].map(([v, [n]]) => fichinha('poBorda', v, n, mini({ borda: v }, 1), e.borda === v)).join('')}`,
  boneco: (h, e) => fichinha('poPose', '', 'Sem boneco', `<i>${ic('x')}</i>`, e.fundo === 'foto' ? !e.comFoto || !e.pose : !e.pose) + [['em-pe', 'Em pé'], ...animados(h).map(id => [id, EX[id].nome])].map(([v, n]) => fichinha('poPose', v, n, `<i>${v === 'em-pe' ? ic('eu') : MU.foto(EX[v].mus, EX[v].mus2)}</i>`, e.pose && poseDe(h, e.pose) === v && (e.fundo !== 'foto' || e.comFoto))).join(''),
  dados: (h, e) => { const { tudo, puro } = contar(h, {}); return DADOS.filter(([v]) => v in tudo ? tudo[v] : puro[v]).map(([v, n, i]) => fichinha('poDado', v, n, `<i>${ic(i)}</i>`, e.modelo === 'livre' ? naImagem(e, v) : e.mostra[v])).join(''); },
  pecas: (h, e) => {
    const p = e.soltas[sel], c = contar(h, {});
    const js = p ? Z.jeitosDe(p.t) : [], jv = p ? p.s ?? WIDGETS[p.t]?.s ?? 0 : 0; if (p) return `<span class="po-linha po-ajuda"><button class="po-letra nome" data-a="poLista" aria-label="Voltar aos widgets">${ic('voltar')}<span>Widgets</span></button><b></b>${[['tirar', 'Tirar', 'lixo'], ['menos', 'Diminuir', 'menos'], ['mais', 'Aumentar', 'mais'], ['gira', 'Girar', 'girar']].map(([v, n, i]) => `<button class="po-letra" data-a="poPeca" data-v="${v}" aria-label="${n}">${ic(i)}</button>`).join('')}</span>${js.length ? `<span class="po-linha">${js.map(([i, n]) => `<button class="po-letra nome" data-a="poJeito" data-v="${i}" aria-pressed="${jv === i}">${n}</button>`).join('')}</span>` : ''}${Z.semCor({ ...p, s: jv }) ? '' : coresDaPeca({ ...p, s: jv }, e)}`;
    const segs = `<div class="po-segs rola" role="tablist" aria-label="Quais widgets">${Z.GRUPOS.map(([v, n]) => `<button role="tab" data-a="poTipo" data-v="${v}" aria-selected="${tipo === v}">${n}</button>`).join('')}</div>`, tile = (v, n, dentro, on, cl = '') => `<button class="po-wid ${cl}" data-a="poPoe" data-v="${v}" aria-label="${n}" title="${n}"${on ? ' data-tem' : ''}>${dentro}</button>`;
    const agora = temWidget(h); if (tipo !== 'texto') return `${segs}<div class="po-grade" data-rola>${temWidget(h, 1).filter(v => WIDGETS[v].g === tipo).map(v => tile(v, WIDGETS[v].n, mini({ soltas: [{ t: v, fx: .5, fy: .5, e: 0 }], ...(agora.includes(v) ? {} : { quis: {} }) }, 2), e.soltas.some(x => x.t === v))).join('')}${tipo === 'adesivos' ? (c.puro.personal ? tile('personal', 'Personal', mini({ soltas: [{ t: 'personal', fx: .5, fy: .5, e: 0, s: 0 }] }, 2), e.soltas.some(x => x.t === 'personal')) : '') + EMOJIS.map(x => tile(`emoji:${x}`, x, x, false, 'emo')).join('') : ''}</div>`;
    const tem = [['nome', 'Nome do treino'], ['kg', 'Quilos'], ['tempo', 'Tempo'], ['series', 'Séries'], ['reps', 'Repetições'], ['subiu', 'Subi de carga'], ['data', 'Data'], ['hora', 'Hora'], ['eu', 'Meu nome']].filter(([t]) => t in c.tudo ? c.tudo[t] : c.puro[t]);
    return `${segs}<span class="po-linha"><button class="po-letra nome" data-a="poPoe" data-v="texto:">${ic('lapis')}Escrever</button>${TEXTOS.map(x => `<button class="po-letra nome" data-a="poPoe" data-v="texto:${x}">${x}</button>`).join('')}</span>
      <span class="po-linha">${tem.map(([t, n]) => `<button class="po-letra nome" data-a="poPoe" data-v="${t}">${ic(DADOS.find(d => d[0] === t)[2])}${n}</button>`).join('')}</span>`;
  },
  estilo: (h, e) => `<span class="po-linha">${cor('poCor', '', 'Do personal', corDaMarca(), !e.cor)}${corLivre('poCorLivre', e.cor, CORES(e))}${CORES(e).slice(1, -1).filter(x => x[2] !== corDaMarca()).map(([, n, c]) => cor('poCor', c, n, c, e.cor === c)).join('')}</span>
    <span class="po-linha">${Object.entries(MU.marca.LETRAS).map(([v, l]) => `<button class="po-letra" data-a="poLetra" data-v="${v}" aria-pressed="${daVez().letra === v}" aria-label="Letra ${l[0].toLowerCase()}" style="font-family:${esc(l[1])};font-weight:${l[2]};text-transform:${l[4]}">Aa</button>`).join('')}<b class="po-corte"></b>${TRACOS.map(([v, n]) => `<button class="po-letra j-${v || 'normal'}" data-a="poTraco" data-v="${v}" aria-pressed="${e.traco === v}" aria-label="Letra ${n}" title="Letra ${n}"><em>Aa</em></button>`).join('')}<b class="po-corte"></b>${[['', 'A', 'Texto automático'], ['claro', 'A', 'Texto claro'], ['escuro', 'A', 'Texto escuro']].map(([v, t, n]) => `<button class="po-letra t-${v || 'auto'}" data-a="poTinta" data-v="${v}" aria-pressed="${e.tinta === v}" aria-label="${n}" title="${n}">${v ? t : 'Auto'}</button>`).join('')}</span>`,
};
const cor = (a, v, n, c, on) => `<button class="po-cor" data-a="${a}" data-v="${v}" aria-pressed="${on}" aria-label="Cor ${n.toLowerCase()}" title="${n}" style="--c:${c}"></button>`;
const campo = (id, icone, rotulo, dica, valor, max) => `<label class="po-frase">${ic(icone)}<input type="text" maxlength="${max}" placeholder="${esc(dica)}" aria-label="${rotulo}" value="${esc(valor)}" id="${id}"></label>`;

paginas.postar = data => {
  const h = oFeito(data); if (!h) return null; const e = escolhas(); if (donoDaFoto !== h.data) { donoDaFoto = h.data; foto = null; lugar = {}; passos = []; rolagem = {}; figuras.clear(); qual = 'prontos'; grupo = ''; sel = -1; e.titulo = ''; }
  if (qual !== 'pecas') sel = -1; if (!e.soltas[sel]) sel = -1; minis = [];
  const fmtAgora = FORMATOS.find(f => f[0] === e.formato), lista = qual === 'pecas' && !e.soltas[sel], dois = qual === 'estilo' || qual === 'pecas' && !lista, falta = e.fundo === 'foto' && !foto, solta = e.soltas[sel], nomeReal = contar(h, {}).puro.nome;
  return { semAbas: true, fase: 'postar', html: `<div class="post"><header><button class="icone" data-a="voltar" aria-label="Fechar">${ic('x')}</button><h1 class="oculto" tabindex="-1">Postar o treino</h1><button class="po-formato" data-a="poFormato" aria-label="Formato: ${fmtAgora[1]}. Tocar para mudar"><i data-f="${e.formato}"></i>${fmtAgora[1]}</button><button class="icone" data-a="poSalvar" aria-label="Salvar a imagem">${ic('baixar')}</button><button class="po-ir" data-a="poPostar">Postar</button></header>
      <div class="po-palco"><canvas id="po-tela" data-h="${h.data}" role="img" aria-label="Prévia da imagem do treino" class="${e.fundo === 'nada' ? 'xadrez' : ''}" style="aspect-ratio:${W}/${ALTURA[e.formato]}"></canvas><i class="po-sel" id="po-sel" hidden></i>${falta ? `<div class="po-falta">${deFoto(`${ic('camera')}<span>Tirar foto</span>`, `${ic('imagem')}<span>Galeria</span>`, 'po-chama')}</div>` : ''}<button class="po-volta" data-a="poVolta" aria-label="Desfazer"${passos.length ? '' : ' hidden'}>${ic('desfazer')}</button></div>
      <div class="po-painel${dois ? ' dois' : ''}${qual === 'prontos' || qual === 'filtros' && foto || lista ? ' segs' : ''}" data-rola role="group" aria-label="${FERRAMENTAS.find(f => f[0] === qual)[1]}">${PAINEL[qual](h, e)}</div>${qual === 'dados' ? `<div class="po-campos">${campo('po-titulo', 'lapis', 'Nome do treino', nomeReal, e.titulo, 40)}${campo('po-frase', 'conversa', 'Frase', 'Sua frase', e.frase, 80)}</div>` : solta?.t === 'texto' ? campo('po-texto', 'lapis', 'Texto da peça', 'Escreva aqui', solta.txt, 60) : ''}
      <div class="po-ferr" role="tablist" aria-label="O que mudar">${FERRAMENTAS.map(([v, n, i]) => `<button role="tab" data-a="poFerr" data-v="${v}" aria-selected="${qual === v}">${ic(i)}<span>${n}</span></button>`).join('')}</div></div>`,
    depois() {
      const t = $('po-tela'), p = S.personal, src = p?.marca?.logo || p?.foto || ''; if (src !== logoDe) { logoDe = src; logo = null; if (src) { const i = new Image(); i.onload = () => { logo = i; mostrar(); }; i.src = src; } }
      pinta(); dedo(t);
      const escreve = (id, f) => { const i = $(id); if (!i) return; i.onfocus = () => antes(); i.oninput = () => { f(i.value); mostrar(); guardar(); }; }; escreve('po-frase', v => e.frase = v); escreve('po-titulo', v => { e.titulo = v; if (v.trim() && !e.mostra.nome) { e.mostra.nome = e.quis.nome = 1; document.querySelector('[data-a=poDado][data-v=nome]')?.setAttribute('aria-pressed', true); } }); const f = $('po-forca'); if (f) { const cheio = () => { f.style.setProperty('--v', f.value / 100); f.nextElementSibling.textContent = f.value; }; let mexendo = false; cheio(); f.oninput = () => { if (!mexendo) { antes(); mexendo = true; const b = document.querySelector('.po-volta'); if (b) b.hidden = false; } e.forca = f.value / 100; cheio(); mostrar(); }; f.onchange = () => { mexendo = false; guardar(); }; }
      escreve('po-texto', v => { const q = e.soltas[sel]; if (q) q.txt = v; });
      if (foto && $('po-mini')) $('po-mini').style.backgroundImage = `url(${foto.mini})`;
      // cada painel volta para onde a pessoa tinha rolado; na primeira vez, mostra o que está ligado
      document.querySelectorAll('.po-painel[data-rola], .po-fila, .po-grade, .po-linha, .po-segs.rola').forEach((q, i) => { const k = [qual, grupo, qual === 'pecas' ? tipo : '', sel >= 0, i].join(), on = q.querySelector(q.matches('.rola') ? '[aria-selected=true]' : '[aria-pressed=true], .livre[data-tem=true]'), meio = on ? on.offsetLeft - q.clientWidth / 2 + on.clientWidth / 2 : 0, v = on ? on.dataset.v ?? 'livre' : ''; q.scrollLeft = rolagem[k] ?? meio; if (on && escolhida[k] !== v) { const a = on.getBoundingClientRect(), b = q.getBoundingClientRect(); if (a.left < b.left || a.right > b.right) q.scrollLeft = rolagem[k] = meio; } escolhida[k] = v; q.onscroll = () => { rolagem[k] = q.scrollLeft; }; });
      miniaturas(h);
    } };
};

// ---------- o dedo: arrasta, aumenta e gira o que estiver debaixo dele: uma peça, o texto, o boneco ou a foto
// o contorno da peça escolhida é só da tela, não sai na imagem
function marca() { const b = $('po-sel'), t = $('po-tela'), s = onde.soltas?.[sel]; if (!b) return; b.hidden = !s; if (!s) return; const k = t.clientWidth / W, f = 10; b.style.cssText = `width:${s.w * k + 2 * f}px;height:${s.h * k + 2 * f}px;left:${t.offsetLeft + s.x * k}px;top:${t.offsetTop + s.y * k}px;transform:translate(-50%,-50%) rotate(${s.r}deg)`; }
const naPeca = q => { const l = onde.soltas || []; for (let i = l.length - 1; i >= 0; i--) { const s = l[i]; if (!s) continue; const a = -s.r * Math.PI / 180, x = q.x - s.x, y = q.y - s.y, u = x * Math.cos(a) - y * Math.sin(a), v = x * Math.sin(a) + y * Math.cos(a); if (Math.abs(u) < Math.max(s.w / 2, 60) + 16 && Math.abs(v) < Math.max(s.h / 2, 60) + 16) return i; } return -1; };
const reto = r => { r = ((r + 180) % 360 + 360) % 360 - 180; const p = Math.round(r / 90) * 90; return Math.abs(r - p) < 4 ? p : r; };
function dedo(t) {
  const dedos = new Map(); let alvo = null, ini = null, andou = false, quando = 0, qualPeca = -1, foto0 = ''; const px = ev => { const r = t.getBoundingClientRect(), k = W / r.width; return { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * k }; };
  const dentro = (r, q, s = 30) => r && q.x > r.x - s && q.x < r.x + r.w + s && q.y > r.y - s && q.y < r.y + r.h + s, meio = () => { const l = [...dedos.values()]; return { x: l.reduce((a, p) => a + p.x, 0) / l.length, y: l.reduce((a, p) => a + p.y, 0) / l.length, d: l[1] ? Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) : 0, r: l[1] ? Math.atan2(l[1].y - l[0].y, l[1].x - l[0].x) * 180 / Math.PI : 0 }; };
  const acha = q => (qualPeca = naPeca(q)) >= 0 ? 'peca' : dentro(onde.texto, q) ? 'noTexto' : dentro(onde.boneco, q, 0) ? 'noBoneco' : escolhas().fundo === 'foto' ? 'naFoto' : null;
  const valor = () => alvo === 'peca' ? escolhas().soltas[qualPeca] : lugar[alvo] || { x: 0, y: 0, e: 1, z: 1, r: 0 }, marco = () => { ini = { m: meio(), v: { ...valor() } }; };
  const mexe = (dx, dy, k, r) => { const v = ini.v; if (alvo === 'peca') { const p = escolhas().soltas[qualPeca]; if (!p) return; let fx = lim(v.fx + dx / W, .02, .98); if (Math.abs(fx - .5) < .012) fx = .5; Object.assign(p, { fx, fy: lim(v.fy + dy / onde.H, .02, .98), e: lim((v.e || 1) * k, .3, 4), r: r ? reto((v.r || 0) + r) : v.r || 0 }); }
    else { const foi = alvo === 'naFoto'; lugar[alvo] = { x: lim(v.x + dx, -W, W), y: lim(v.y + dy, -onde.H, onde.H), e: foi ? 1 : lim((v.e || 1) * k, .35, 2.4), z: foi ? lim((v.z || 1) * k, 1, 5) : 1, r: alvo === 'noTexto' && r ? reto((v.r || 0) + r) : v.r || 0 }; } mostrar(); };
  t.onpointerdown = ev => { t.setPointerCapture(ev.pointerId); dedos.set(ev.pointerId, px(ev)); if (dedos.size === 1) { andou = false; quando = Date.now(); foto0 = retrato(); const q = px(ev); alvo = acha(q) || (onde.texto ? 'noTexto' : onde.boneco ? 'noBoneco' : null); ev.target.dataset.vazio = acha(q) ? '' : 1; if (alvo === 'peca') { sel = qualPeca; marca(); } } if (alvo) marco(); };
  t.onpointermove = ev => { if (!dedos.has(ev.pointerId) || !alvo) return; dedos.set(ev.pointerId, px(ev)); const m = meio(), dx = m.x - ini.m.x, dy = m.y - ini.m.y; if (!andou) { if (dedos.size < 2 && Math.hypot(dx, dy) < 14) return; andou = true; } mexe(dx, dy, ini.m.d ? m.d / ini.m.d : 1, ini.m.d ? m.r - ini.m.r : 0); };
  t.onpointerup = t.onpointercancel = ev => {
    if (!dedos.delete(ev.pointerId)) return; if (dedos.size) { marco(); return; }
    if (andou) { passos.push(foto0); guardar(); const b = document.querySelector('.po-volta'); if (b) b.hidden = false; if (alvo === 'peca' && qual !== 'pecas') { qual = 'pecas'; desenhar(); } return; }
    // só tocou: abre as opções do que foi tocado
    if (Date.now() - quando > 600 || ev.type === 'pointercancel') return; const era = qual;
    if (alvo === 'peca') { qual = 'pecas'; desenhar(); } else if (t.dataset.vazio || alvo === 'naFoto') { if (sel >= 0) { sel = -1; desenhar(); } } else { sel = -1; qual = alvo === 'noTexto' ? 'dados' : 'boneco'; if (era !== qual || era === 'pecas') desenhar(); }
  };
  let roda = 0; t.onwheel = ev => { ev.preventDefault(); alvo = acha(px(ev)); if (!alvo) return; if (Date.now() - roda > 600) { passos.push(retrato()); const b = document.querySelector('.po-volta'); if (b) b.hidden = false; } roda = Date.now(); ini = { v: { ...valor() } }; mexe(0, 0, Math.exp(-ev.deltaY / 700), 0); };
}

// ---------- escolhas
acoes.postar = v => MU.ir(`postar:${v}`);
acoes.poFerr = v => { if (qual === v && v === 'pecas') sel = -1; qual = v; desenhar(); };
acoes.poGrupo = v => { grupo = v; desenhar(); };
acoes.poPronto = v => { antes(); const [g, id] = v.split(':'), x = PRONTOS[g]?.find(x => x[0] === id); if (!x) return; const e = escolhas(); Object.assign(e, doPronto(g, x, e)); lugar = { naFoto: lugar.naFoto }; grupo = g; sel = -1; guardar(); desenhar(); };
// os do aluno: guarda as escolhas e o lugar de cada coisa, nunca a foto
acoes.poGuarda = () => { const l = meus(), e = copia(escolhas()), { naFoto, ...onde } = lugar; if (l.length >= 12) return avisar('Já são 12. Apague um para guardar outro', true); for (const k of ['titulo', 'quis', 'pronto']) delete e[k]; const id = Date.now().toString(36); l.unshift({ id, e, lugar: copia(onde) }); escolhas().pronto = `meu:${id}`; grupo = 'meus'; rolagem = {}; guardar(); desenhar(); avisar('Guardado', true); };
acoes.poMeu = id => { const m = meus().find(x => x.id === id); if (!m) return; antes(); Object.assign(escolhas(), copia(m.e), { pronto: `meu:${id}` }); lugar = { naFoto: lugar.naFoto, ...copia(m.lugar) }; sel = -1; guardar(); desenhar(); };
acoes.poApaga = () => { const id = escolhas().pronto.slice(4), l = meus(), i = l.findIndex(x => x.id === id); if (i < 0) return; const [m] = l.splice(i, 1); escolhas().pronto = ''; guardar(); desenhar(); avisar('Apagado', true, ['Desfazer', () => { meus().splice(i, 0, m); escolhas().pronto = `meu:${id}`; guardar(); desenhar(); }]); };
// escolheu um filtro com outro fundo ligado: a foto volta, porque é nela que ele aparece
const naFoto = o => { antes(); const e = escolhas(); if (e.fundo !== 'foto') { e.fundo = 'foto'; e.comFoto = false; } Object.assign(e, o); guardar(); desenhar(); };
acoes.poFundo = v => muda('fundo', v); acoes.poEfeito = v => naFoto({ efeito: v }); acoes.poFiltro = v => naFoto({ filtro: v, forca: 1 }); acoes.poDeQue = v => { deQue = v; desenhar(); }; acoes.poTextura = v => muda('textura', v); acoes.poBorda = v => muda('borda', v); acoes.poCor = v => muda('cor', v); acoes.poLetra = v => muda('letra', v); acoes.poTraco = v => muda('traco', v); acoes.poTinta = v => muda('tinta', v);
acoes.poPose = v => { antes(); const e = escolhas(); lugar.noBoneco = null; e.comFoto = !!v; if (v || e.fundo !== 'foto') e.pose = v; guardar(); desenhar(); };
acoes.poDado = v => {
  const e = escolhas(), m = e.mostra;
  if (e.modelo === 'livre') { // aqui não tem texto pronto: ligar põe a peça, desligar tira
    const tem = naImagem(e, v); if (tem) { antes(); e.soltas = e.soltas.filter(p => p.t !== v); m[v] = e.quis[v] = 0; }
    else { antes(); m[v] = e.quis[v] = 1; pinta(); if (!onde.usos.has(v)) { passos.pop(); const n = e.soltas.length; e.quis[v] = 0; acoes.poPoe(v); if (e.soltas.length === n) return; m[v] = e.quis[v] = 1; } }
    sel = -1; guardar(); return desenhar();
  }
  antes(); m[v] = e.quis[v] = m[v] ? 0 : 1; guardar(); desenhar(); };
acoes.poFormato = () => { antes(); const i = FORMATOS.findIndex(f => f[0] === escolhas().formato); const e = escolhas(), de = ALTURA[e.formato]; lugar = { naFoto: lugar.naFoto }; e.formato = FORMATOS[(i + 1) % FORMATOS.length][0]; const ponta = Math.max(1, ...(onde?.soltas || []).filter(Boolean).map(o => Math.abs(o.x - W / 2) + o.w / 2)), k = ALTURA[e.formato] / de, vai = k > 1 ? Math.min(k, Math.max(1, (W / 2 - 10) / ponta)) : k; for (const p of e.soltas) junto(p, vai); guardar(); desenhar(); };
acoes.poVolta = () => { const r = passos.pop(); if (!r) return; const [e, l] = JSON.parse(r); S.postar = e; lugar = l; if (!e.soltas[sel]) sel = -1; guardar(); desenhar(); };
// as peças soltas
// pôs um widget de um dado que estava desligado em "Mostrar": liga só esse dado, o resto continua fora
const religa = e => { pinta(); if (onde.soltas.at(-1)) return; for (const [k] of DADOS) if (e.quis[k] === 0) { e.quis[k] = 1; pinta(); if (onde.soltas.at(-1)) { e.mostra[k] = 1; return; } e.quis[k] = 0; } };
acoes.poPoe = v => {
  const e = escolhas(), l = e.soltas, i = v.indexOf(':'), t = i < 0 ? v : v.slice(0, i), ja = i < 0 ? l.findIndex(p => p.t === t) : -1, w = WIDGETS[t]; if (ja >= 0) { sel = ja; return desenhar(); } if (l.length >= 14) return avisar('Já tem bastante coisa aí', true);
  antes(); l.push({ t, ...(i < 0 ? {} : { txt: v.slice(i + 1) }), s: w ? w.s : t === 'emoji' || t === 'texto' || t === 'personal' ? 0 : 1, fx: .5, fy: .5, e: 1, r: 0 }); sel = l.length - 1; if (w) religa(e); vaga(l[sel]); guardar(); desenhar(); if (v === 'texto:') $('po-texto')?.focus();
};
acoes.poTipo = v => { tipo = v; desenhar(); };
acoes.poLista = () => { sel = -1; desenhar(); };
acoes.poPeca = v => { const l = escolhas().soltas, p = l[sel]; if (!p) return; antes(); if (v === 'tirar') { l.splice(sel, 1); sel = -1; } else if (v === 'gira') p.r = reto((p.r || 0) + 15); else p.e = lim((p.e || 1) * (v === 'mais' ? 1.2 : 1 / 1.2), .3, 4); guardar(); desenhar(); };
const dentro = p => { pinta(); const q = onde.soltas[sel], H = ALTURA[escolhas().formato]; if (!q) return; const k = Math.min(1, (W - 40) / q.w, (H - 40) / q.h), a = q.w * k / 2 + 20, b = q.h * k / 2 + 20; p.e = reto2((p.e || 1) * k); p.fx = reto2(lim(q.x, a, W - a) / W); p.fy = reto2(lim(q.y, b, H - b) / H); };
acoes.poJeito = v => { const p = escolhas().soltas[sel]; if (p) { antes(); p.s = +v; if (Z.largaCor(p.t)) p.c = ''; dentro(p); guardar(); desenhar(); } };
acoes.poPecaCor = v => { const p = escolhas().soltas[sel]; if (p) { antes(); p.c = v; if (WIDGETS[p.t] && v) p.s = Z.jeitoComCor(p.t, p.s ?? WIDGETS[p.t].s); guardar(); desenhar(); } };
mudou.poPecaLivre = el => acoes.poPecaCor(el.value);
mudou.poCorLivre = el => muda('cor', el.value);
mudou.poFoto = async el => {
  const arq = el.files?.[0]; if (!arq) return; const url = URL.createObjectURL(arq);
  try {
    const i = new Image(); await new Promise((a, b) => { i.onload = a; i.onerror = b; i.src = url; }); const menor = (de, lado) => { const w = de.naturalWidth || de.width, h = de.naturalHeight || de.height, q = Math.min(1, lado / Math.max(w, h)), t = document.createElement('canvas'); t.width = Math.round(w * q); t.height = Math.round(h * q); t.getContext('2d').drawImage(de, 0, 0, t.width, t.height); return t; };
    const t = menor(i, 2400); t.pequena = menor(t, 480); t.mini = menor(t, 220).toDataURL('image/jpeg', .7);
    foto = t; lugar.naFoto = null; const e = escolhas(); if (e.fundo !== 'foto') { e.fundo = 'foto'; e.comFoto = false; } grupo = 'foto'; if (qual !== 'fundo' && qual !== 'filtros') qual = 'prontos'; desenhar();
  } catch { avisar('Não deu para abrir essa foto', true); } finally { URL.revokeObjectURL(url); }
};

// ---------- sair daqui: pelo compartilhar do aparelho; onde não tem, a imagem é salva
// escolheu uma pronta com foto e ainda não tirou: em vez de postar a sombra, abre a câmera
const pronta = () => { const e = escolhas(); if (e.fundo === 'foto' && !foto) { $('po-cam')?.click(); return false; } sel = -1; e.soltas = e.soltas.filter(p => p.t !== 'texto' || p.txt.trim()); pinta(); return true; };
const arquivo = async () => { const t = $('po-tela'), nada = escolhas().fundo === 'nada', tipo = nada ? 'image/png' : 'image/jpeg', b = await new Promise(r => t.toBlob(r, tipo, .93)); return new File([b], `treino-${new Date(+t.dataset.h).toLocaleDateString('sv')}.${nada ? 'png' : 'jpg'}`, { type: tipo }); };
const emTexto = f => new Promise(r => { const l = new FileReader(); l.onload = () => r(l.result.split(',')[1]); l.readAsDataURL(f); });
const baixa = f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
acoes.poSalvar = async () => { if (!pronta()) return; const f = await arquivo(); if (window.Aparelho?.imagem) { avisar(window.Aparelho.imagem(await emTexto(f), f.name, f.type, false) ? 'Salva na galeria' : 'Não deu para salvar', true); return; } baixa(f); avisar('Imagem salva', true); };
acoes.poPostar = async () => {
  if (!pronta()) return; const f = await arquivo(); if (window.Aparelho?.imagem) { if (!window.Aparelho.imagem(await emTexto(f), f.name, f.type, true)) avisar('Não deu para abrir', true); return; }
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (x) { if (x.name !== 'AbortError') { baixa(f); avisar('Imagem salva. Agora é só postar', true); } } return; }
  baixa(f); avisar('Imagem salva. Agora é só postar', true);
};
MU.postar = { contar, escolhas, pinta, bolha: h => figura('em-pe', h, corDaMarca()), foto: () => foto, onde: () => onde, lugar: () => lugar };
}
