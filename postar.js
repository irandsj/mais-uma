// A tela de postar: a imagem do treino pronta para a rede social, com foto ou sem foto. A foto nunca sai do celular:
// a última fica guardada no aparelho por um dia (camera.js), e quem posta é o próprio aluno, pelo botão de compartilhar.
{
const { S, $, EX, esc, ic, paginas, acoes, mudou, avisar, desenhar, guardar, treinoDe, musculosDe, contasDe, fmt, lim } = MU, Z = MU.cartaz, { W, ALTURA, MODELOS, pintar, TEXTURAS, EFEITOS, FILTROS, BORDAS, WIDGETS } = Z, PRONTOS = MU.PRONTOS;
const PADRAO = { fundo: 'foto', modelo: 'rodape', formato: 'story', cor: '', tinta: '', letra: '', traco: '', filtro: '', forca: 1, efeito: '', textura: '', borda: '', frase: '', titulo: '', soltas: [], quis: {}, pronto: 'foto:classico', mostra: { nome: 1, kg: 1, tempo: 1, data: 1, personal: 1 } };
const DADOS = [['nome', 'Nome do treino', 'treinos'], ['kg', 'Quilos', 'halter'], ['tempo', 'Tempo', 'relogio'], ['data', 'Data', 'calendario'], ['personal', 'Personal', 'perfil'], ['series', 'Séries', 'lista'], ['reps', 'Repetições', 'girar'], ['subiu', 'Subi de carga', 'evolucao'], ['hora', 'Hora', 'relogio'], ['eu', 'Meu nome', 'eu']];
const FERRAMENTAS = [['prontos', 'Modelos', 'brilho'], ['fundo', 'Foto', 'camera'], ['filtros', 'Filtros', 'filtro'], ['pecas', 'Widgets', 'pecas'], ['dados', 'Mostrar', 'olho'], ['estilo', 'Cor', 'gota']];
const FUNDOS = [['cor', 'Cor'], ['claro', 'Claro'], ['escuro', 'Escuro'], ['nada', 'Sem fundo']], FORMATOS = [['story', 'Story'], ['post', 'Post'], ['quadrado', 'Quadrado']], TRACOS = [['', 'normal'], ['contorno', 'só o contorno'], ['sombra', 'com sombra'], ['inclinada', 'inclinada'], ['fundo', 'com fundo']];
const TEXTOS = ['Treino feito', 'Mais uma', 'Tá pago', 'Foco', 'Sem desculpa'], EMOJIS = ['💪', '🔥', '🏋️', '✅', '⚡', '😤', '🥵', '🏆', '❤️', '🎯'];
const cru = t => { const a = document.createElement('textarea'); a.innerHTML = t || ''; return a.value; }, copia = o => JSON.parse(JSON.stringify(o));
let qual = 'prontos', grupo = '', deQue = 'filtro', tipo = 'treino', sel = -1, painelDe = -1, noTexto = false, foto = null, donoDaFoto = 0, lugar = {}, onde = {}, logo = null, logoDe = '', fila = 0, minis = [], olheiro = null, passos = [], rolagem = {}, escolhida = {}, deNovo = false, deVivo = null, aberto = false;
// os widgets mais usados vêm primeiro em cada aba
const PRIMEIRO = ['resumo', 'km', 'ritmo', 'quilos', 'exercicios', 'anel', 'semana', 'contagem', 'folhinha', 'melhor', 'recorde', 'corpo', 'cargas', 'fita', 'medalha', 'estouro', 'assinatura'], vez = v => (PRIMEIRO.indexOf(v) + 1) || 99;

// o que foi guardado antes de os filtros existirem
// arruma no lugar, sem trocar a lista de peças por outra: quem chamou pode estar com ela na mão
const emDia = e => { if (/^sem:(boneco|figurinha)$/.test(e.pronto)) Object.assign(e, { fundo: 'foto', modelo: 'rodape', pronto: 'foto:classico' }); if (e.modelo === 'figurinha') Object.assign(e, { modelo: 'rodape', pronto: e.pronto === 'foto:boneco' ? 'foto:classico' : e.pronto }); if (e.modelo === 'serie') Object.assign(e, { modelo: 'sol', fundo: 'escuro', pronto: 'sem:sol' }); delete e.pose; delete e.comFoto; e.soltas ||= []; for (let i; (i = e.soltas.findIndex(p => p.t === 'bolha')) >= 0;) e.soltas.splice(i, 1); Z.filtroNovo(e); if (e.filtro && !FILTROS[e.filtro]) e.filtro = ''; if (e.efeito && !EFEITOS[e.efeito]) e.efeito = ''; return e; };
const escolhas = () => { const p = S.postar ||= {}; for (const k in PADRAO) p[k] ??= typeof PADRAO[k] === 'object' ? copia(PADRAO[k]) : PADRAO[k]; emDia(p); if (!MODELOS[p.modelo]) p.modelo = PADRAO.modelo; return p; };
const oFeito = data => S.historico.find(h => String(h.data) === String(data)), doTreino = () => oFeito($('po-tela')?.dataset.h);
const melhor = (h, id) => Math.max(0, ...(h.ex?.[id] || []).filter(Boolean).map(s => +s[0] || 0));

// o nome curto do exercício ("Supino reto com barra" vira "Supino reto"), o mais pesado do dia e o quanto o peso do corpo mudou
const curto = id => cru(EX[id].nome).split(/ (?:com|na|no|em|de frente) /)[0];
const doDia = h => { let m = null; for (const id in h.ex || {}) for (const s of h.ex[id]) { if (!s || !EX[id] || EX[id].tipo === 'corpo' || !(+s[0] > 0)) continue; if (!m || +s[0] > m.v || +s[0] === m.v && +s[1] > m.r) m = { v: +s[0], r: +s[1], id, seg: s[2] || EX[id].un }; } return m && { nome: curto(m.id), kg: fmt(m.v, 1), reps: m.seg ? `${m.r} s` : String(m.r) }; };
// só com o que a pessoa anotou: dois pesos ou mais, até o dia do treino
const noCorpo = h => { const l = (S.pesos || []).filter(p => p.data <= h.data + 864e5).sort((a, b) => a.data - b.data), d = l.length > 1 ? Math.round((l.at(-1).kg - l[0].kg) * 10) / 10 : 0; return d ? `${d > 0 ? '+' : '−'}${fmt(Math.abs(d), 1)}` : ''; };

// o que o treino tem para contar. Só entra o que o aluno deixou ligado
function contar(h, m, titulo = '') {
  const k = contasDe(h), t = treinoDe(h.id), dia = new Date(h.data), n = v => fmt(v, 0), antes = MU.feitos().filter(x => x.data < h.data);
  const [subiu, qualSubiu] = Object.keys(h.ex || {}).reduce((m, id) => { const a = Math.max(0, ...antes.map(x => melhor(x, id))), d = a && EX[id] && EX[id].tipo !== 'corpo' ? melhor(h, id) - a : 0; return d > m[0] ? [d, curto(id)] : m; }, [0, '']);
  // corrida anotada com km: a distância é o número grande, e a pé entra o ritmo
  const km = /^atv-/.test(h.id) && /, ([\d.,]+) km$/.exec(h.nome || '')?.[1] || '', kmN = +km.replace(/\./g, '').replace(',', '.'), passo = kmN > 0 && h.min && /^atv-[01]$/.test(h.id) ? Math.round(h.min * 60 / kmN) : 0;
  // treino feito só em parte: número miúdo ("1 série") envergonha, então nem aparece
  const vale = (v, minimo) => v && (!h.falta || v >= minimo) && v;
  const tudo = { km: kmN > 0 && [km, 'km', 'Distância'], ritmo: passo > 0 && [`${Math.floor(passo / 60)}:${String(passo % 60).padStart(2, '0')}`, '/km', 'Ritmo'], kg: vale(k.kg, 300) && [n(k.kg), 'kg', 'Quilos'], tempo: vale(h.min, 10) && [String(h.min), 'min', 'Minutos'], series: vale(k.series, 6) && [String(k.series), k.series === 1 ? 'série' : 'séries', 'Séries'], reps: vale(k.reps, 40) && [n(k.reps), 'reps', 'Repetições'], subiu: subiu > 0 && [`+${fmt(subiu, 1)}`, 'kg', `${qualSubiu} (kg)`, qualSubiu] };
  const stats = (kmN > 0 ? ['km', 'ritmo', 'tempo'] : ['kg', 'tempo', 'series', 'reps', 'subiu']).filter(x => (kmN > 0 ? m[x] !== 0 : m[x]) && tudo[x]).map(x => tudo[x]), p = S.personal;
  const puro = { nome: titulo.trim() || cru(t?.nome || h.nome).replace(kmN > 0 ? /, [\d.,]+ km$/ : '', ''), data: dia.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '').replace(' de ', ' '), hora: dia.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), eu: (S.perfil?.nome || MU.aluno?.()?.nome || '').split(' ')[0],
    melhor: doDia(h), corpo: noCorpo(h),
    personal: p ? { nome: MU.marca.nome(p), img: logo, logo: !!p.marca?.logo, ini: p.exemplo ? '' : MU.marca.nome(p).split(/\s+/).map(x => x[0]).filter((_, i, l) => !i || i === l.length - 1).join('').toUpperCase() } : null };
  const ini = new Date(dia.getFullYear(), dia.getMonth(), 1), mesmoMes = MU.feitos().filter(x => { const d = new Date(x.data); return x.data <= h.data && d.getMonth() === dia.getMonth() && d.getFullYear() === dia.getFullYear(); });
  // o número grande nunca é um que a pessoa tirou: aí mostra quantos treinos fez no mês
  const grande = stats[0] || m.kg !== 0 && tudo.kg || m.tempo !== 0 && tudo.tempo || [String(mesmoMes.length), mesmoMes.length === 1 ? 'treino' : 'treinos', 'No mês'];
  const seg = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate() - (dia.getDay() + 6) % 7), semana = Array(7).fill(false); for (const x of MU.feitos()) { const i = Math.floor((x.data - seg) / 864e5 + .05); if (x.data >= +seg && x.data <= h.data && i < 7) semana[i] = !x.falta || semana[i] === true || 'meio'; }
  const mes = ini.toLocaleDateString('pt-BR', { month: 'long' });
  return { tudo, puro, stats, grande, semana, corrida: kmN > 0, barras: [...antes.sort((a, b) => a.data - b.data), h].map(x => contasDe(x).kg).filter(Boolean).slice(-8), mes: { nome: mes[0].toUpperCase() + mes.slice(1), antes: (ini.getDay() + 6) % 7, dias: new Date(dia.getFullYear(), dia.getMonth() + 1, 0).getDate(), foi: [...new Set(mesmoMes.map(x => new Date(x.data).getDate()))], hoje: dia.getDate(), total: mesmoMes.length },
    nome: m.nome ? puro.nome : '', data: m.data ? puro.data : '', hora: m.hora ? puro.hora : '', eu: m.eu ? puro.eu : '', personal: m.personal ? puro.personal : null,
    exs: Object.keys(h.ex || {}).filter(id => EX[id] && h.ex[id].some(Boolean)).map(id => [EX[id].nome, melhor(h, id) ? `${fmt(melhor(h, id), 1)} kg` : `${Math.max(...h.ex[id].filter(Boolean).map(s => +s[1] || 0))}${EX[id].un || h.ex[id].some(s => s?.[2]) ? MU.unDe(EX[id].un ? EX[id] : { un: 'seg' }).curto : 'x'}`]) };
}

// enquanto não tem foto, a imagem é o visor da câmera: escuro, com uma luz no meio
let visor = null;
function semFoto() {
  if (visor) return visor; visor = document.createElement('canvas'); visor.width = 540; visor.height = 960; const c = visor.getContext('2d'), g = c.createRadialGradient(270, 350, 30, 270, 420, 700); g.addColorStop(0, '#55524c'); g.addColorStop(.5, '#33312d'); g.addColorStop(1, '#191816'); c.fillStyle = g; c.fillRect(0, 0, 540, 960); visor.sombra = true; return visor;
}

// ---------- pintar a prévia e as miniaturas
const corDaMarca = () => { const m = S.personal?.marca?.cor; return MU.marca.valida(m) ? m : MU.marca.COR; };
// o texto que ainda está vazio aparece com um exemplo, para dar para ver onde ele está; ao postar, sai
const daVez = (extra = {}) => { const e = escolhas(); return { ...e, soltas: e.soltas.map(p => p.t === 'texto' && !p.txt.trim() ? { ...p, txt: 'Seu texto' } : p), letra: e.letra || S.personal?.marca?.letra || 'forte', ...lugar, ...extra }; };
const pecas = (e, mini) => ({ foto: e.fundo === 'foto' ? (mini ? foto?.pequena : foto) || semFoto() : null, corDaMarca: corDaMarca() });
const conta = (h, e) => ({ ...contar(h, e.mostra, e.titulo), frase: e.frase.trim() });
function pinta() { const t = $('po-tela'), h = doTreino(); if (!h) return; deVivo = null; if (MU.camera.viva()) return; const e = daVez(); onde = pintar(t, conta(h, e), e, pecas(e)); marca(); }
function mostrar() { cancelAnimationFrame(fila); fila = requestAnimationFrame(pinta); }
// as miniaturas são pintadas quando aparecem: primeiro as da vista, as outras conforme a pessoa rola
const NADA = { nome: '', data: '', hora: '', eu: '', personal: null, stats: [], exs: [], frase: '', semana: [], barras: [], tudo: {}, puro: {}, grande: ['', '', ''] };
const mini = (extra, amostra = 0) => `<canvas data-mini="${minis.push([extra, amostra]) - 1}" width="${W}" height="${amostra === 2 ? 810 : amostra === 3 ? ALTURA.post : amostra ? ALTURA.quadrado : ALTURA[escolhas().formato]}" aria-hidden="true"></canvas>`;
function umaMini(t, h) { const [extra, amostra] = minis[t.dataset.mini] || []; if (!extra || t.dataset.pronta) return; t.dataset.pronta = 1; const q = amostra === 2 && extra.soltas?.[0], da = q && !q.fixo && WIDGETS[q.t] ? { soltas: [{ ...nova(q.t), ...(escolhas().soltas.some(x => x.t === q.t) ? { sem: escolhas().soltas.find(x => x.t === q.t).sem } : semDe(q.t)) }] } : {}, e = daVez({ naFoto: null, noTexto: null, soltas: [], ...(amostra ? { formato: amostra === 2 ? 'mini' : amostra === 3 ? 'post' : 'quadrado', modelo: 'livre', borda: '', efeito: '', textura: '' } : {}), ...(amostra === 2 ? { fundo: 'nada' } : amostra === 3 ? { fundo: 'foto' } : {}), ...extra, ...da }), p = pecas(e, 1); pintar(t, amostra === 1 || amostra === 3 ? NADA : conta(h, e), e, { ...p, escala: amostra === 2 ? .26 : amostra === 1 ? .12 : .2 }); }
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
// quem fez o primeiro treino ainda não tem gráfico: no lugar dele entra a lista do que fez
const noComeco = l => { const h = doTreino(); return h && contar(h, {}).barras.length < 2 ? l.map(p => p.t === 'cargas' ? { ...p, t: 'exercicios', e: 1.1 } : p) : l; };
// primeiro treino ou treino curto: a peça que ficaria vazia dá a vez a uma que tem o que mostrar
const cheias = l => { const h = doTreino(); if (!h || !l.length) return l; const ha = temWidget(h), usadas = new Set(l.map(p => p.t)); return l.map(p => { if (ha.includes(p.t)) return p; const t = ['km', 'ritmo', 'contagem', 'folhinha', 'dia', 'exercicios'].find(t => ha.includes(t) && !usadas.has(t)); if (!t) return null; usadas.add(t); return { ...p, t, s: WIDGETS[t].s, e: 1 }; }).filter(Boolean); };
const doPronto = (g, x, e = escolhas()) => ({ ...copia({ tinta: '', letra: '', traco: '', textura: '', borda: '', soltas: [], fundo: g === 'foto' ? 'foto' : 'cor', ...x[2] }), soltas: cheias(noComeco(x[2].soltas || [])).filter(p => e.quis[p.t] !== 0).map(p => junto({ ...p, m: 1 }, ALTURA[e.formato] / ALTURA.story)), mostra: { ...mostraDe(e), ...Object.fromEntries(Object.entries(x[2].mostra || {}).filter(([k]) => !(k in e.quis))) }, pronto: `${g}:${x[0]}` });
// que widgets este treino consegue mostrar: pede todos ao motor, num papel minúsculo, e vê quais voltaram
// no modelo só de peças, o dado está na imagem quando tem a peça dele ou um widget que o usa
const naImagem = (e, v) => e.soltas.some(p => p.t === v) || e.quis[v] !== 0 && !!onde.usos?.has(v);
// o que já está escrito na imagem: o texto do modelo e o que os outros widgets leem
const DITOS = ['km', 'ritmo', 'nome', 'data', 'kg', 'tempo', 'series', 'reps', 'subiu', 'eu', 'hora'];
const lidos = (soltas, quis) => { const e = daVez({ soltas, modelo: 'livre', ...(quis ? { quis } : {}) }); return pintar(document.createElement('canvas'), conta(doTreino(), e), e, { ...pecas(e, 1), escala: .02 }); };
// o widget entra igual à miniatura. O que ele mostra e está escrito no texto do modelo sai do texto; o que outro widget já diz,
// ele nem mostra (se ainda sobra o que mostrar), e a miniatura já é pintada assim
const nova = t => ({ t, s: WIDGETS[t].s, fx: .5, fy: .5, e: 0 });
const semDe = t => { const outros = escolhas().soltas.filter(x => x.t !== t); if (!outros.length) return {}; const dito = lidos(outros).usos, ja = DITOS.filter(k => dito.has(k)), so = lidos([nova(t)]), q = so.soltas[0] ? undefined : {}, meu = (q ? lidos([nova(t)], q) : so).usos; return ja.some(k => meu.has(k)) && lidos([{ ...nova(t), sem: ja }], q).soltas[0] ? { sem: ja } : {}; };
// o texto do modelo da vez escreve mesmo este dado? compara o cartaz com e sem ele
const dizNoTexto = k => { const e = daVez({ soltas: [] }); if (e.mostra[k] === 0) return false; const f = q => { const c = document.createElement('canvas'); pintar(c, conta(doTreino(), q), q, { ...pecas(q, 1), escala: .08 }); return c.toDataURL(); }; return f(e) !== f({ ...e, mostra: { ...e.mostra, [k]: 0 } }); };
function semRepetir(p) {
  const e = escolhas(); if (p.t !== 'personal') Object.assign(p, semDe(p.t));
  // tirar um dado pode fazer o texto pôr outro no lugar: olha de novo até não repetir
  const meu = lidos([p]).usos, sai = []; let k;
  while ((k = [...DITOS, 'personal'].find(k => meu.has(k) && !sai.includes(k) && dizNoTexto(k)))) { sai.push(k); e.mostra[k] = 0; }
  if (sai.length) p.tirou = sai;
}
// tirou o widget: o texto do modelo recebe o dado de volta
const volta = p => { const e = escolhas(); for (const k of p.tirou || []) e.mostra[k] = mostraDe(e)[k]; };
const temWidget = (h, tudo) => { const l = Object.keys(WIDGETS), e = daVez({ formato: 'mini', modelo: 'livre', fundo: 'nada', borda: '', ...(tudo ? { quis: {} } : {}), soltas: l.map(t => ({ t, fx: .5, fy: .5 })) }), r = pintar(document.createElement('canvas'), conta(h, e), e, { corDaMarca: corDaMarca(), escala: .02 }).soltas; return l.filter((_, i) => r[i]); };
// o lugar vago para a peça que acabou de entrar: longe do rosto, do texto e das outras; se não couber, ela diminui
// quanto cada pedacinho da imagem tem para se ver: contorno e cor de pele (rosto e corpo) pesam, parede lisa não
function ocupado(e, area) {
  const l = escolhas().soltas, v = document.createElement('canvas'), ev = daVez({ soltas: l.slice(0, -1) }); pintar(v, conta(doTreino(), ev), ev, { ...pecas(ev), escala: 54 / W });
  const w = v.width, h = v.height, d = v.getContext('2d').getImageData(0, 0, w, h).data, m = new Float32Array(w * h), L = i => d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const i = y * w + x, r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], pele = r > 60 && r > g && g >= b * .9 && r - b > 18 && r - g < 90; m[i] = Math.min(1, (Math.abs(L(i) - L(i + 1)) + Math.abs(L(i) - L(i + w))) / 70) + (pele ? .9 * (1.3 - y / h) : 0); }
  const nota = (x0, y0, x1, y1) => { let s = 0, n = 0; for (let y = Math.max(0, y0 * w / W | 0); y < Math.min(h, y1 * w / W); y++) for (let x = Math.max(0, x0 * w / W | 0); x < Math.min(w, x1 * w / W); x++) { s += m[y * w + x]; n++; } return n ? s / n : 0; };
  if (!foto || !area) return { nota, cabeca: null };
  // procura a cabeça na foto limpa: widget laranja parece pele, e filtro preto e branco apaga a cor dela
  const v2 = document.createElement('canvas'), so = daVez({ soltas: [], filtro: '', efeito: '' }); pintar(v2, conta(doTreino(), so), so, { ...pecas(so), escala: 54 / W });
  return { nota, cabeca: achaCabeca(v2.getContext('2d').getImageData(0, 0, w, h).data, w, h, Z.lugarDaFoto(foto, area, ev.naFoto), W / w) };
}
// a cabeça é um quadro cheio de pele, com pouca pele dos lados e em cima. Só olha dentro da foto. `certo` cai quando a pele pode ser ombro (pessoa de costas)
function achaCabeca(d, w, h, f, k) {
  const X0 = Math.max(0, (f.cx - f.a / 2) / k | 0), X1 = Math.min(w, Math.ceil((f.cx + f.a / 2) / k)), Y0 = Math.max(0, (f.cy - f.b / 2) / k | 0), Y1 = Math.min(h, Math.ceil((f.cy + f.b / 2) / k)), larg = X1 - X0, alto = Y1 - Y0, n = w + 1, soma = new Float32Array(n * (h + 1));
  for (let y = 0; y < h; y++) for (let x = 0, l = 0; x < w; x++) { const i = (y * w + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2]; if (x >= X0 && x < X1 && y >= Y0 && y < Y1 && r > 45 && r > g && g >= b * .88 && r - b > 18 && r - b > r * .16 && r - g > 6 && r - g < 90) l++; soma[(y + 1) * n + x + 1] = soma[y * n + x + 1] + l; }
  const pele = (x0, y0, x1, y1) => { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const A = (x1 - x0) * (y1 - y0); x0 = lim(x0, 0, w); x1 = lim(x1, 0, w); y0 = lim(y0, 0, h); y1 = lim(y1, 0, h); return A > 0 ? (soma[y1 * n + x1] - soma[y0 * n + x1] - soma[y1 * n + x0] + soma[y0 * n + x0]) / A : 0; };
  let m = null; for (const p of [.13, .17, .2, .26]) { const L = Math.max(4, Math.round(larg * p)), A = L * 1.25, q = L * .45;
    for (let y = Y0 + 1; y < Y0 + alto * .62; y++) for (let x = X0 + larg * .12 | 0; x < X1 - larg * .12 - L; x++) { const c = pele(x, y, x + L, y + A); if (c < .6) continue;
      const nota = c - .55 * (pele(x - q - 1, y, x - 1, y + A * .75) + pele(x + L + 1, y, x + L + q + 1, y + A * .75)) - .7 * pele(x, y - q - 1, x + L, y - 1) - .5 * Math.abs((x + L / 2 - X0) / larg - .5) - .25 * (y - Y0) / alto + p * .65; if (!m || nota > m[0]) m = [nota, x, y, L]; } }
  if (!m) return null; const [nota, x, y, L] = m; return { x: (x - L * .2) * k, y: (y - L * .45) * k, w: L * 1.4 * k, h: L * 2 * k, certo: nota > .94 };
}
// a menor letra escrita pelo widget em 1x, em pontos da imagem. Numa tela de 360 a imagem aparece 3 vezes menor: 33 aqui são 11 lá
function menorLetra(p) {
  const P = CanvasRenderingContext2D.prototype, { fillText, strokeText } = P, k = .2; let m = 1e9;
  const anota = (c, t) => { if (!/[\p{L}\p{N}]/u.test(t)) return; const q = c.getTransform(); m = Math.min(m, parseFloat(/([\d.]+)px/.exec(c.font)?.[1]) * Math.hypot(q.a, q.b) / k); };
  P.fillText = function (t, ...a) { anota(this, t); return fillText.call(this, t, ...a); }; P.strokeText = function (t, ...a) { anota(this, t); return strokeText.call(this, t, ...a); };
  try { const e = daVez({ soltas: [{ ...p, e: 1, fx: .5, fy: .5, r: 0 }], modelo: 'livre', fundo: 'nada', borda: '', efeito: '', textura: '' }); pintar(document.createElement('canvas'), conta(doTreino(), e), e, { ...pecas(e, 1), escala: k }); } finally { Object.assign(P, { fillText, strokeText }); }
  return m;
}
function vaga(p) {
  pinta(); const e = escolhas(), H = ALTURA[e.formato], q = onde.soltas.at(-1); if (!q) return; const temFoto = e.fundo === 'foto', margem = [50, H > 1500 ? 150 : 50, H > 1500 ? 130 : 50];
  const olho = temFoto ? ocupado(e, onde.area) : null, cena = olho?.nota, c = olho?.cabeca;
  // o que não pode cobrir: os outros widgets e o texto; na foto, a cabeça (muito) e o corpo embaixo dela (um pouco)
  const cheio = [...onde.soltas.slice(0, -1).filter(Boolean).map(s => [s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, 6]), ...(onde.texto && onde.texto.h > 20 ? [[onde.texto.x, onde.texto.y, onde.texto.w, onde.texto.h, 5]] : []), ...(onde.cartao != null && onde.cartao < H ? [[0, onde.cartao, W, H - onde.cartao, 5]] : []), ...(!temFoto ? [] : [...(c ? [[c.x, c.y, c.w, c.h, 8], [c.x - c.w * .35, c.y + c.h, c.w * 1.7, H - c.y - c.h, .1]] : []), ...(c?.certo ? [] : [[W * .34, H * .04, W * .32, H * .31, 4]])])];
  // texto e emoji são pequenos de nascença: começam maiores, para ler de longe
  const base = p.t === 'texto' ? lim(580 / q.w, 1, 1.9) : p.t === 'emoji' ? 1.2 : 1;
  // nasce grande, para ler de longe; só encolhe quando não tem espaço
  // nunca menor do que dá para ler no celular; se não couber folgado, vai até quase a largura toda
  const minimo = 33 / menorLetra(p), ks = temFoto ? [1.15, 1, .9, .8, .7, .6, .5] : [1.5, 1.25, 1.1, 1, .9, .8, .7, .62];
  let tamanhos = ks.map(k => [k, Math.min(k * base, (W - 100) / q.w, H * .42 / q.h)]).filter(t => t[1] >= minimo);
  if (!tamanhos.length) tamanhos = [[1.15, Math.min(minimo || 1, (W - 40) / q.w, (H - 120) / q.h)]];
  let melhor = null; for (const [k, z] of tamanhos) { const w = q.w * z, h = q.h * z, topo = margem[1] + h / 2, chao = H - margem[2] - h / 2;
    for (const [j, x] of (w > W * .55 ? [W / 2, w / 2 + 20, W - w / 2 - 20] : [60 + w / 2, W - 60 - w / 2, W / 2, W * .3, W * .7]).entries()) for (let i = 0; i <= 16; i++) { const y = chao < topo ? H / 2 : chao - (chao - topo) * i / 16, cobre = cheio.reduce((a, [bx, by, bw, bh, peso]) => a + peso * Math.max(0, Math.min(x + w / 2 + 40, bx + bw) - Math.max(x - w / 2 - 40, bx)) * Math.max(0, Math.min(y + h / 2 + 40, by + bh) - Math.max(y - h / 2 - 40, by)), 0) / (w * h), bate = cheio.reduce((a, [bx, by, bw, bh, peso]) => peso > 4 && x + w / 2 + 12 > bx && x - w / 2 - 12 < bx + bw && y + h / 2 + 12 > by && y - h / 2 - 12 < by + bh ? Math.max(a, peso > 7 ? 40 : 20) : a, 0), nota = bate + cobre * 4 + (cena ? cena(x - w / 2, y - h / 2, x + w / 2, y + h / 2) * 3 - Math.hypot((x / W - .5), (y / H - .45)) * 1.6 + (1.15 - k) * 2 : i * .012 + (1.5 - k) * .9) + j * .004; if (!melhor || nota < melhor[0] - 1e-6) melhor = [nota, x, y, z]; } }
  p.a = 1; p.fx = reto2(melhor[1] / W); p.fy = reto2(melhor[2] / H); p.e = reto2(melhor[3]);
}
// o que o app pôs sozinho (p.a) procura lugar de novo quando o formato ou a foto muda. O que a pessoa mexeu fica onde ela deixou
function arruma(e) {
  const l = e.soltas, soltos = l.filter(p => p.a), quem = l[sel]; if (!soltos.length) return;
  e.soltas = l.filter(p => !p.a); for (const p of soltos) { p.e = 1; p.fx = p.fy = .5; e.soltas.push(p); vaga(p); } sel = quem ? e.soltas.indexOf(quem) : -1;
}
const reto2 = v => Math.round(v * 1000) / 1000;
const cabeAqui = (h, x) => !(x === 'subida' && contar(h, {}).barras.length < 3);
const meus = () => { const l = S.postarMeus ||= []; for (const m of l) { m.e.filtro ??= ''; m.e.forca ??= 1; emDia(m.e); } return l; };
const fichinha = (a, v, nome, dentro, on, cl = '') => `<button class="po-op ${cl}" data-a="${a}" data-v="${v}" aria-pressed="${!!on}">${dentro}<span>${nome}</span></button>`;
const deFoto = () => `${MU.camera.dentro() ? `<button class="po-op" data-a="poDeNovo"><i>${ic('camera')}</i><span>Tirar foto</span></button>` : `<label class="po-op"><input type="file" accept="image/*" capture="environment" data-c="poFoto"><i>${ic('camera')}</i><span>Tirar foto</span></label>`}<label class="po-op"><input type="file" accept="image/*" data-c="poFoto"><i>${ic('imagem')}</i><span>Galeria</span></label>`;
// qualquer cor que a pessoa quiser, no seletor do próprio celular. A escolhida aparece no meio do arco-íris
const corLivre = (muda, v, l) => `<label class="po-cor livre" title="Qualquer cor" data-n="Outra" data-tem="${!!v && !l.some(x => x[2].toLowerCase() === v.toLowerCase())}" style="--c:${v || corDaMarca()}"><input type="color" data-c="${muda}" value="${v || corDaMarca()}" aria-label="Qualquer cor">${ic('mais')}</label>`;
// a cor de uma peça: primeiro a do personal (ou a que a pessoa deu para a imagem toda), depois qualquer uma, depois as prontas
function coresDaPeca(p, e) {
  const solto = !WIDGETS[p.t] && p.s !== 1, l = CORES(e).slice(1), v = p.c || '', bola = (k, n, c) => cor('poPecaCor', k, n, c, v === k);
  return `<span class="po-linha">${solto ? bola('', 'Automática', 'conic-gradient(#fff 0 50%, #161615 0)') : bola('', e.cor ? 'Da imagem' : 'Do personal', e.cor || corDaMarca())}${solto || e.cor ? bola(corDaMarca(), 'Do personal', corDaMarca()) : ''}${corLivre('poPecaLivre', v, [...l, ['', '', corDaMarca()]])}${l.filter(x => x[2] !== corDaMarca()).map(([, n, k]) => bola(k, n, k)).join('')}</span>`;
}
const CORES = e => [['', 'Do personal', corDaMarca()], ...MU.marca.CORES, ['branca', 'Branca', '#ffffff'], ['preta', 'Preta', '#161615']];

const PAINEL = {
  prontos: (h, e) => {
    const g = grupo || (foto || e.fundo === 'foto' ? 'foto' : 'sem'), l = g === 'meus' ? meus() : PRONTOS[g].filter(x => cabeAqui(h, x[2].modelo));
    const vai = (v, n, i) => `<button class="po-op po-alta" data-a="poGrupo" data-v="${v}"><i class="po-mais">${ic(i)}</i><span>${n}</span></button>`;
    return `<div class="po-fila modelos" data-rola>${g === 'meus' ? `<button class="po-op po-alta" data-a="poGuarda"><i class="po-mais">${ic('mais')}</i><span>Guardar este</span></button>${l.map(m => fichinha('poMeu', m.id, 'Meu', mini({ ...m.e, ...m.lugar, soltas: m.e.soltas || [] }), e.pronto === `meu:${m.id}`, 'po-alta sem-nome')).join('')}${l.some(m => e.pronto === `meu:${m.id}`) ? `<button class="po-op po-alta" data-a="poApaga"><i class="po-mais">${ic('lixo')}</i><span>Apagar</span></button>` : ''}${vai(e.fundo === 'foto' ? 'foto' : 'sem', 'Voltar', 'voltar')}`
        : l.map(x => fichinha('poPronto', `${g}:${x[0]}`, x[1], mini(doPronto(g, x, e)), e.pronto === `${g}:${x[0]}`, 'po-alta sem-nome')).join('') + (g === 'foto' ? vai('sem', 'Sem foto', 'semcamera') : vai('foto', 'Com foto', 'camera')) + vai('meus', 'Meus', 'eu')}</div>`;
  },
  // filtro é a luz e a cor da foto; efeito é o desenho por cima. Um de cada, e os dois juntos também
  filtros: (h, e) => { if (!foto) return deFoto(); const F = deQue === 'filtro', de = F ? FILTROS : EFEITOS;
    return `<div class="po-segs" role="tablist" aria-label="Filtros ou efeitos">${[['filtro', 'Filtros'], ['efeito', 'Efeitos']].map(([v, n]) => `<button role="tab" data-a="poDeQue" data-v="${v}" aria-selected="${deQue === v}">${n}</button>`).join('')}</div>
      <div class="po-fila" data-rola>${[['', ['Normal']], ...Object.entries(de)].map(([v, [n]]) => fichinha(F ? 'poFiltro' : 'poEfeito', v, n, mini(F ? { filtro: v, forca: 1 } : { efeito: v }, 3), e.fundo === 'foto' && e[deQue] === v, 'po-alta')).join('')}</div>
      <label class="po-forca"${F ? '' : ' hidden'}><span>Força</span><input type="range" id="po-forca" min="0" max="100" value="${Math.round(e.forca * 100)}"${e.filtro && e.fundo === 'foto' ? '' : ' disabled'}><output>${Math.round(e.forca * 100)}</output></label>`; },
  fundo: (h, e) => `${deFoto()}${foto ? fichinha('poFundo', 'foto', 'Minha foto', '<i class="po-mini" id="po-mini"></i>', e.fundo === 'foto') : ''}${FUNDOS.map(([v, n]) => fichinha('poFundo', v, n, `<i class="po-f-${v}"${v === 'cor' ? ` style="background:${e.cor || corDaMarca()}"` : ''}></i>`, e.fundo === v)).join('')}
    ${e.fundo !== 'foto' && e.fundo !== 'nada' ? `<b class="po-corte"></b>${[['', ['Liso']], ...Object.entries(TEXTURAS)].map(([v, [n]]) => fichinha('poTextura', v, n, mini({ textura: v }, 1), e.textura === v)).join('')}` : ''}
    <b class="po-corte"></b>${[['', ['Sem borda']], ...Object.entries(BORDAS)].map(([v, [n]]) => fichinha('poBorda', v, n, mini({ borda: v }, 1), e.borda === v)).join('')}`,
  dados: (h, e) => { const { tudo, puro } = contar(h, {}); return DADOS.filter(([v]) => v in tudo ? tudo[v] : puro[v]).map(([v, n, i]) => fichinha('poDado', v, n, `<i>${ic(i)}</i>`, e.modelo === 'livre' ? naImagem(e, v) : e.mostra[v])).join(''); },
  pecas: (h, e) => {
    const p = e.soltas[sel], c = contar(h, {});
    const js = p ? Z.jeitosDe(p.t) : [], jv = p ? p.s ?? WIDGETS[p.t]?.s ?? 0 : 0; if (p) return `<span class="po-linha po-ajuda"><button class="po-letra nome" data-a="poLista" aria-label="Voltar aos widgets">${ic('voltar')}<span>Widgets</span></button><b></b>${[['tirar', 'Tirar', 'lixo'], ['menos', 'Diminuir', 'menos'], ['mais', 'Aumentar', 'mais'], ['gira', 'Girar', 'girar']].map(([v, n, i]) => `<button class="po-letra" data-a="poPeca" data-v="${v}" aria-label="${n}">${ic(i)}</button>`).join('')}</span>${js.length ? `<span class="po-linha">${js.map(([i, n]) => `<button class="po-letra nome" data-a="poJeito" data-v="${i}" aria-pressed="${jv === i}">${n}</button>`).join('')}</span>` : ''}${Z.semCor({ ...p, s: jv }) ? '' : coresDaPeca({ ...p, s: jv }, e)}`;
    const segs = `<div class="po-segs rola" role="tablist" aria-label="Quais widgets">${Z.GRUPOS.map(([v, n]) => `<button role="tab" data-a="poTipo" data-v="${v}" aria-selected="${tipo === v}">${n}</button>`).join('')}</div>`, tile = (v, n, dentro, on, cl = '') => `<button class="po-wid ${cl}" data-a="poPoe" data-v="${v}" aria-label="${n}" title="${n}"${on ? ' data-tem' : ''}>${dentro}</button>`;
    const agora = temWidget(h); if (tipo !== 'texto') return `${segs}<div class="po-grade" data-rola>${temWidget(h, 1).filter(v => WIDGETS[v].g === tipo).sort((a, b) => vez(a) - vez(b)).map(v => tile(v, WIDGETS[v].n, mini({ soltas: [{ t: v, fx: .5, fy: .5, e: 0 }], ...(agora.includes(v) ? {} : { quis: {} }) }, 2), e.soltas.some(x => x.t === v))).join('')}${tipo === 'adesivos' ? (c.puro.personal ? tile('personal', 'Personal', mini({ soltas: [{ t: 'personal', fx: .5, fy: .5, e: 0, s: 0 }] }, 2), e.soltas.some(x => x.t === 'personal')) : '') + EMOJIS.map(x => tile(`emoji:${x}`, x, x, false, 'emo')).join('') : ''}</div>${tipo === 'evolucao' ? semEvolucao(c, agora) : ''}`;
    const tem = [['nome', 'Nome do treino'], ['kg', 'Quilos'], ['tempo', 'Tempo'], ['series', 'Séries'], ['reps', 'Repetições'], ['subiu', 'Subi de carga'], ['data', 'Data'], ['hora', 'Hora'], ['eu', 'Meu nome']].filter(([t]) => t in c.tudo ? c.tudo[t] : c.puro[t]);
    return `${segs}<span class="po-linha"><button class="po-letra nome" data-a="poPoe" data-v="texto:">${ic('lapis')}Escrever</button>${TEXTOS.map(x => `<button class="po-letra nome" data-a="poPoe" data-v="texto:${x}">${x}</button>`).join('')}</span>
      <span class="po-linha">${tem.map(([t, n]) => `<button class="po-letra nome" data-a="poPoe" data-v="${t}">${ic(DADOS.find(d => d[0] === t)[2])}${n}</button>`).join('')}</span>`;
  },
  estilo: (h, e) => `<span class="po-linha">${cor('poCor', '', 'Do personal', corDaMarca(), !e.cor)}${corLivre('poCorLivre', e.cor, CORES(e))}${CORES(e).slice(1, -1).filter(x => x[2] !== corDaMarca()).map(([, n, c]) => cor('poCor', c, n, c, e.cor === c)).join('')}</span>
    <span class="po-linha">${Object.entries(MU.marca.LETRAS).map(([v, l]) => `<button class="po-letra" data-a="poLetra" data-v="${v}" aria-pressed="${daVez().letra === v}" aria-label="Letra ${l[0].toLowerCase()}" style="font-family:${esc(l[1])};font-weight:${l[2]};text-transform:${l[4]}">Aa</button>`).join('')}<b class="po-corte"></b>${TRACOS.map(([v, n]) => `<button class="po-letra j-${v || 'normal'}" data-a="poTraco" data-v="${v}" aria-pressed="${e.traco === v}" aria-label="Letra ${n}" title="Letra ${n}"><em>Aa</em></button>`).join('')}<b class="po-corte"></b>${[['', 'A', 'Texto automático'], ['claro', 'A', 'Texto claro'], ['escuro', 'A', 'Texto escuro']].map(([v, t, n]) => `<button class="po-letra t-${v || 'auto'}" data-a="poTinta" data-v="${v}" aria-pressed="${e.tinta === v}" aria-label="${n}" title="${n}">${v ? t : 'Auto'}</button>`).join('')}</span>`,
};
// sem gráfico ainda: diz quando aparece; sem nada para mostrar, leva para os widgets do treino
const semEvolucao = (c, ha) => ha.some(v => ['cargas', 'linha', 'antes'].includes(v)) ? '' : `<p class="po-vazio">${c.barras.length < 2 ? 'Gráficos aparecem quando você tiver 2 treinos.' : 'Gráficos aparecem quando você anotar a carga.'}${ha.some(v => WIDGETS[v].g === 'evolucao') ? '' : ` <button class="po-letra nome" data-a="poTipo" data-v="treino">Ver os do treino</button>`}</p>`;
// o nome curto que vai embaixo de cada cor
const CURTOS = { 'Do personal': 'Personal', 'Da imagem': 'Imagem', 'Automática': 'Auto', 'Verde-água': 'Água' };
const cor = (a, v, n, c, on) => `<button class="po-cor" data-a="${a}" data-v="${v}" aria-pressed="${on}" aria-label="Cor ${n.toLowerCase()}" title="${n}" data-n="${CURTOS[n] || n}" style="--c:${c}"></button>`;
const campo = (id, icone, rotulo, dica, valor, max) => `<label class="po-frase">${ic(icone)}<input type="text" maxlength="${max}" placeholder="${esc(dica)}" aria-label="${rotulo}" value="${esc(valor)}" id="${id}"></label>`;

// ---------- a câmera: sem foto ainda, a tela é só isto: o visor, o botão de tirar, a galeria e a saída para postar sem foto
const MIRA = '<div class="po-mira" id="po-mira" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';
// as escolhas de quando não tinha foto ficam guardadas: "Sem foto" devolve a imagem como estava
const guardaSem = () => { const e = escolhas(); if (!foto && e.fundo !== 'foto') S.postarSem = copia(e); };
const camera = (h, e) => ({ semAbas: true, fase: 'camera', html: `<div class="post camera"><header><button class="icone" data-a="${foto ? 'poFica' : 'voltar'}" aria-label="Fechar">${ic('x')}</button><h1 class="oculto" tabindex="-1">Tirar a foto do treino</h1>${MU.camera.topo()}</header>
      <div class="po-palco"><canvas id="po-tela" data-h="${h.data}" role="img" aria-label="Como a imagem vai ficar" style="aspect-ratio:${W}/${ALTURA[e.formato]}"></canvas>${MIRA}${MU.camera.dentro() ? '<button class="po-pose" data-a="poDispara">Faz a pose</button>' : '<label class="po-pose" for="po-cam">Faz a pose</label>'}<b class="po-conta" id="po-conta" role="status" hidden></b></div>${MU.camera.filtro()}
      <div class="po-botoes"><label class="po-lado"><input type="file" accept="image/*" data-c="poFoto"><i>${ic('imagem')}</i><span>Galeria</span></label>${MU.camera.disparo() || `<label class="po-disparo"><input type="file" accept="image/*" capture="environment" data-c="poFoto" id="po-cam"><i></i><span>Tirar foto</span></label>`}<button class="po-lado" data-a="poSem"><i>${ic('semcamera')}</i><span>Sem foto</span></button></div></div>`,
  depois() { trazLogo(); pinta(); enquadra(); MU.camera.entra(); } });
acoes.poDeNovo = () => { antes(); deNovo = true; const e = escolhas(); if (e.fundo !== 'foto') { guardaSem(); e.fundo = 'foto'; } desenhar(); };
acoes.poFica = () => { deNovo = false; desenhar(); };
acoes.poSem = () => { deNovo = false; MU.camera.para(); const e = escolhas(), g = S.postarSem; Object.assign(e, g && g.fundo !== 'foto' && MODELOS[g.modelo] ? { ...copia(g), titulo: e.titulo, quis: e.quis } : doPronto('sem', PRONTOS.sem[0], e)); lugar = {}; passos = []; qual = 'prontos'; grupo = 'sem'; sel = -1; noTexto = false; guardar(); desenhar(); };
// os cantos do visor ficam em volta da imagem, que muda de tamanho com o formato
const enquadra = () => { const t = $('po-tela'); for (const m of [$('po-mira'), $('po-janela')]) if (m) m.style.cssText = `left:${t.offsetLeft}px;top:${t.offsetTop}px;width:${t.clientWidth}px;height:${t.clientHeight}px`; const v = document.querySelector('.po-volta'), c = v?.offsetParent; if (c) { v.style.right = `${Math.max(8, c.clientWidth - t.offsetLeft - t.clientWidth + 10)}px`; v.style.bottom = `${Math.max(8, c.clientHeight - t.offsetTop - t.clientHeight + 10)}px`; } };
addEventListener('resize', () => { if ($('po-mira')) { enquadra(); marca(); } });
const trazLogo = () => { const p = S.personal, src = p?.marca?.logo || p?.foto || ''; if (src === logoDe) return; logoDe = src; logo = null; if (src) { const i = new Image(); i.onload = () => { logo = i; mostrar(); }; i.src = src; } };

paginas.postar = data => {
  if (!$('po-tela')) { aberto = false; qual = 'prontos'; } // entrou agora: começa simples
  const h = oFeito(data); if (!h) return null; const e = escolhas(); if (donoDaFoto !== h.data) { donoDaFoto = h.data; foto = null; deNovo = false; devolve(h.data); lugar = {}; passos = []; rolagem = {}; qual = 'prontos'; grupo = ''; sel = -1; noTexto = false; e.titulo = ''; if (e.fundo !== 'foto') { guardaSem(); Object.assign(e, doPronto('foto', PRONTOS.foto[0], e)); } }
  if (qual !== 'pecas') sel = -1; if (!e.soltas[sel]) sel = -1; painelDe = sel; minis = [];
  if (e.fundo === 'foto' && (!foto || deNovo)) return camera(h, e);
  const fmtAgora = FORMATOS.find(f => f[0] === e.formato), lista = qual === 'pecas' && !e.soltas[sel], dois = qual === 'estilo' || qual === 'pecas' && !lista, solta = e.soltas[sel], nomeReal = contar(h, {}).puro.nome;
  return { semAbas: true, fase: 'postar', html: `<div class="post"><header><button class="icone" data-a="voltar" aria-label="Fechar">${ic('x')}</button><h1 class="oculto" tabindex="-1">Postar o treino</h1><button class="po-formato" data-a="poFormato" aria-label="Formato: ${fmtAgora[1]}. Tocar para mudar"><i data-f="${e.formato}"></i>${fmtAgora[1]}</button></header>
      <div class="po-palco"><canvas id="po-tela" data-h="${h.data}" role="img" aria-label="Prévia da imagem do treino" class="${e.fundo === 'nada' ? 'xadrez' : ''}" style="aspect-ratio:${W}/${ALTURA[e.formato]}"></canvas><div class="po-janela" id="po-janela" aria-hidden="true"><canvas id="po-vivo" hidden></canvas></div><div class="po-sel" id="po-sel" hidden><i></i><i></i><i></i><b id="po-alca"></b></div>${MIRA}<button class="po-volta" data-a="poVolta" aria-label="Desfazer"${passos.length ? '' : ' hidden'}>${ic('desfazer')}</button></div>
      <div class="po-baixo${qual === 'prontos' ? ' curto' : ''}"><div class="po-painel${dois ? ' dois' : ''}${qual === 'filtros' && foto || lista ? ' segs' : ''}" data-rola role="group" aria-label="${FERRAMENTAS.find(f => f[0] === qual)[1]}">${PAINEL[qual](h, e)}</div>${qual === 'dados' ? `<div class="po-campos">${campo('po-titulo', 'lapis', 'Nome do treino', nomeReal, e.titulo, 40)}${campo('po-frase', 'conversa', 'Frase', 'Sua frase', e.frase, 80)}</div>` : solta?.t === 'texto' ? campo('po-texto', 'lapis', 'Texto da peça', 'Escreva aqui', solta.txt, 60) : ''}</div>
      <div class="po-ferr" role="tablist" aria-label="O que mudar"${aberto ? '' : ' hidden'}>${FERRAMENTAS.map(([v, n, i]) => `<button role="tab" data-a="poFerr" data-v="${v}" aria-selected="${qual === v}">${ic(i)}<span>${n}</span></button>`).join('')}</div>
      <div class="po-fim"><button class="po-editar" data-a="poEditar" aria-expanded="${aberto}">${ic(aberto ? 'visto' : 'lapis')}${aberto ? 'Pronto' : 'Editar'}</button><button class="po-guarda" data-a="poGuardar">${ic('baixar')}Salvar</button><button class="po-ir" data-a="poPostar">Postar</button></div></div>`,
    depois() {
      trazLogo(); pinta(); enquadra(); mexer();
      const escreve = (id, f) => { const i = $(id); if (!i) return; i.onfocus = () => antes(); i.oninput = () => { f(i.value); mostrar(); guardar(); }; }; escreve('po-frase', v => e.frase = v); escreve('po-titulo', v => { e.titulo = v; if (v.trim() && !e.mostra.nome) { e.mostra.nome = e.quis.nome = 1; document.querySelector('[data-a=poDado][data-v=nome]')?.setAttribute('aria-pressed', true); } }); const f = $('po-forca'); if (f) { const cheio = () => { f.style.setProperty('--v', f.value / 100); f.nextElementSibling.textContent = f.value; }; let mexendo = false; cheio(); f.oninput = () => { if (!mexendo) { antes(); mexendo = true; const b = document.querySelector('.po-volta'); if (b) b.hidden = false; } e.forca = f.value / 100; cheio(); mostrar(); }; f.onchange = () => { mexendo = false; guardar(); }; }
      escreve('po-texto', v => { const q = e.soltas[sel]; if (q) q.txt = v; });
      if (foto && $('po-mini')) $('po-mini').style.backgroundImage = `url(${foto.mini})`;
      // cada painel volta para onde a pessoa tinha rolado; na primeira vez, mostra o que está ligado
      document.querySelectorAll('.po-painel[data-rola], .po-fila, .po-grade, .po-linha, .po-segs.rola').forEach((q, i) => { const k = [qual, grupo, qual === 'pecas' ? tipo : '', sel >= 0, i].join(), on = q.querySelector(q.matches('.rola') ? '[aria-selected=true]' : '[aria-pressed=true], .livre[data-tem=true]'), meio = on ? on.offsetLeft - q.clientWidth / 2 + on.clientWidth / 2 : 0, v = on ? on.dataset.v ?? 'livre' : ''; q.scrollLeft = rolagem[k] ?? meio; if (on && escolhida[k] !== v) { const a = on.getBoundingClientRect(), b = q.getBoundingClientRect(); if (a.left < b.left || a.right > b.right) q.scrollLeft = rolagem[k] = meio; } escolhida[k] = v; rolagem[k] = q.scrollLeft; q.onscroll = () => { rolagem[k] = q.scrollLeft; }; });
      miniaturas(h);
    } };
};

// ---------- o dedo: a conta dos gestos mora em postar-dedo.js; aqui fica o que cada coisa marcada tem para mexer
const reto = r => { r = ((r + 180) % 360 + 360) % 360 - 180; const p = Math.round(r / 90) * 90; return Math.abs(r - p) < 4 ? p : r; };
const marcado = () => sel >= 0 && escolhas().soltas[sel] ? 'peca' : noTexto && onde.texto ? 'noTexto' : null;
let doGesto = null; // enquanto o dedo mexe, as contas do treino não são refeitas a cada quadro
const marca = () => MU.dedo.contorno();
const mexer = () => MU.dedo.ligar({
  W, tela: $('po-tela'), onde: () => onde, marcado, indice: () => sel, temFoto: () => escolhas().fundo === 'foto' && !!foto,
  marcar(alvo, i = -1) { sel = alvo === 'peca' ? i : -1; noTexto = alvo === 'noTexto'; },
  valor(alvo) { if (alvo === 'naFoto') return { x: 0, y: 0, z: foto && onde.area ? Z.zIni(foto, onde.area) : 1, ...lugar.naFoto }; if (alvo === 'noTexto') return { x: 0, y: 0, r: 0, ...lugar.noTexto, e: lugar.noTexto?.e || onde.texto?.e || 1 }; const p = escolhas().soltas[sel]; return { ...p, e: p.e || onde.soltas[sel]?.e || 1 }; },
  poe(alvo, v) { if (alvo === 'peca') Object.assign(escolhas().soltas[sel], v); else lugar[alvo] = v; },
  foto: () => foto,
  // a peça tocada vai para cima das outras, e sai da imagem parada para uma folha só dela
  sobe() { const l = escolhas().soltas, mesma = painelDe === sel; l.push(...l.splice(sel, 1)); sel = l.length - 1; if (mesma) painelDe = sel; },
  comeca() { const h = doTreino(), e = escolhas(); doGesto = conta(h, e); },
  pinta(o = {}) { const h = doTreino(); if (!h) return; const e = daVez(), r = pintar(o.tela || $('po-tela'), doGesto || conta(h, e), e, { ...pecas(e), ...o }); if (!o.so) onde = r; return r; },
  retrato, acaba(era) { doGesto = null; if (!era) return; const p = sel >= 0 && escolhas().soltas[sel], a = p && JSON.parse(era)[0].soltas[sel]; if (a && p.e > (a.e || 1) * 1.02) { dentro(p); pinta(); } passos.push(era); if (passos.length > 40) passos.shift(); guardar(); const b = document.querySelector('.po-volta'); if (b) b.hidden = false; },
  // soltou ou tocou: se o painel de baixo é de outra coisa, ele troca
  abre(alvo, tocou) { const era = qual, foi = sel !== painelDe; if (!aberto) { if (!tocou || alvo !== 'peca' && alvo !== 'noTexto') return; aberto = true; qual = alvo === 'peca' ? 'pecas' : 'dados'; return desenhar(); } if (alvo === 'peca') { qual = 'pecas'; if (era !== qual || foi) desenhar(); } else if (alvo === 'noTexto') { if (tocou) qual = 'dados'; if (era !== qual || era === 'pecas' && foi) desenhar(); } else if (era === 'pecas' && foi) desenhar(); },
});

// ---------- escolhas
acoes.postar = v => MU.ir(`postar:${v}`);
acoes.poEditar = () => { aberto = !aberto; if (!aberto) { qual = 'prontos'; sel = -1; noTexto = false; } desenhar(); };
acoes.poFerr = v => { aberto = true; if (qual === v && v === 'pecas') sel = -1; if (v !== 'dados') noTexto = false; qual = v; desenhar(); };
acoes.poGrupo = v => { grupo = v; desenhar(); };
acoes.poPronto = v => { antes(); const [g, id] = v.split(':'), x = PRONTOS[g]?.find(x => x[0] === id); if (!x) return; const e = escolhas(); if (g === 'foto') guardaSem(); Object.assign(e, doPronto(g, x, e)); lugar = { naFoto: lugar.naFoto }; noTexto = false; grupo = g; sel = -1; guardar(); desenhar(); };
// os do aluno: guarda as escolhas e o lugar de cada coisa, nunca a foto
acoes.poGuarda = () => { const l = meus(), e = copia(escolhas()), { naFoto, ...onde } = lugar; if (l.length >= 12) return avisar('Já são 12. Apague um para guardar outro', true); for (const k of ['titulo', 'quis', 'pronto']) delete e[k]; const id = Date.now().toString(36); l.unshift({ id, e, lugar: copia(onde) }); escolhas().pronto = `meu:${id}`; grupo = 'meus'; rolagem = {}; guardar(); desenhar(); avisar('Guardado', true); };
acoes.poMeu = id => { const m = meus().find(x => x.id === id); if (!m) return; antes(); if (m.e.fundo === 'foto') guardaSem(); Object.assign(escolhas(), copia(m.e), { pronto: `meu:${id}` }); lugar = { naFoto: lugar.naFoto, ...copia(m.lugar) }; sel = -1; guardar(); desenhar(); };
acoes.poApaga = () => { const id = escolhas().pronto.slice(4), l = meus(), i = l.findIndex(x => x.id === id); if (i < 0) return; const [m] = l.splice(i, 1); escolhas().pronto = ''; guardar(); desenhar(); avisar('Apagado', true, ['Desfazer', () => { meus().splice(i, 0, m); escolhas().pronto = `meu:${id}`; guardar(); desenhar(); }]); };
// escolheu um filtro com outro fundo ligado: a foto volta, porque é nela que ele aparece
const naFoto = o => { antes(); const e = escolhas(); if (e.fundo !== 'foto') { guardaSem(); e.fundo = 'foto'; } Object.assign(e, o); guardar(); desenhar(); };
acoes.poFundo = v => muda('fundo', v); acoes.poEfeito = v => naFoto({ efeito: v }); acoes.poFiltro = v => naFoto({ filtro: v, forca: 1 }); acoes.poDeQue = v => { deQue = v; desenhar(); }; acoes.poTextura = v => muda('textura', v); acoes.poBorda = v => muda('borda', v); acoes.poCor = (v, b) => { muda('cor', v); dizCor(b); }; acoes.poLetra = v => muda('letra', v); acoes.poTraco = v => muda('traco', v); acoes.poTinta = v => muda('tinta', v);
acoes.poDado = v => {
  const e = escolhas(), m = e.mostra;
  if (e.modelo === 'livre') { // aqui não tem texto pronto: ligar põe a peça, desligar tira
    const tem = naImagem(e, v); if (tem) { antes(); e.soltas = e.soltas.filter(p => p.t !== v); m[v] = e.quis[v] = 0; }
    else { antes(); m[v] = e.quis[v] = 1; pinta(); if (!onde.usos.has(v)) { passos.pop(); const n = e.soltas.length; e.quis[v] = 0; acoes.poPoe(v); if (e.soltas.length === n) return; m[v] = e.quis[v] = 1; } }
    sel = -1; guardar(); return desenhar();
  }
  antes(); m[v] = e.quis[v] = m[v] ? 0 : 1; guardar(); desenhar(); };
acoes.poFormato = () => { antes(); const i = FORMATOS.findIndex(f => f[0] === escolhas().formato); const e = escolhas(), de = ALTURA[e.formato]; lugar = { naFoto: lugar.naFoto }; noTexto = false; e.formato = FORMATOS[(i + 1) % FORMATOS.length][0]; const ponta = Math.max(1, ...(onde?.soltas || []).filter(Boolean).map(o => Math.abs(o.x - W / 2) + o.w / 2)), k = ALTURA[e.formato] / de, vai = k > 1 ? Math.min(k, Math.max(1, (W / 2 - 10) / ponta)) : k; for (const p of e.soltas) if (!p.a) junto(p, vai); arruma(e); guardar(); desenhar(); };
acoes.poVolta = () => { const r = passos.pop(); if (!r) return; const [e, l] = JSON.parse(r); S.postar = e; lugar = l; if (!e.soltas[sel]) sel = -1; guardar(); desenhar(); };
// as peças soltas
// pôs um widget de um dado que estava desligado em "Mostrar": liga só esse dado, o resto continua fora
// a miniatura de um widget sem dado ligado é pintada com todos: ao entrar, liga os que ele usa
const religa = e => { pinta(); if (onde.soltas.at(-1)) return; const meu = lidos([{ ...e.soltas.at(-1) }], {}).usos; for (const k of DITOS) if (meu.has(k) && e.quis[k] === 0) e.quis[k] = e.mostra[k] = 1; };
acoes.poPoe = v => {
  const e = escolhas(), l = e.soltas, i = v.indexOf(':'), t = i < 0 ? v : v.slice(0, i), ja = i < 0 ? l.findIndex(p => p.t === t) : -1, w = WIDGETS[t]; if (ja >= 0) { sel = ja; return desenhar(); } if (l.length >= 14) return avisar('Já tem bastante coisa aí', true);
  antes(); l.push({ t, ...(i < 0 ? {} : { txt: v.slice(i + 1) }), s: w ? w.s : t === 'emoji' || t === 'texto' || t === 'personal' ? 0 : 1, fx: .5, fy: .5, e: 1, r: 0 }); sel = l.length - 1; if (w) religa(e); if (w || t === 'personal') semRepetir(l[sel]); if (l[sel].tirou) avisar('Este dado saiu do texto e foi para o widget', true); vaga(l[sel]); guardar(); desenhar(); if (v === 'texto:') $('po-texto')?.focus();
};
acoes.poTipo = v => { tipo = v; desenhar(); };
acoes.poLista = () => { sel = -1; desenhar(); };
acoes.poPeca = v => { const l = escolhas().soltas, p = l[sel]; if (!p) return; antes(); delete p.a; delete p.m; if (v === 'tirar') { l.splice(sel, 1); sel = -1; } else if (v === 'gira') p.r = reto((p.r || 0) + 15); else p.e = lim((p.e || 1) * (v === 'mais' ? 1.2 : 1 / 1.2), .3, 4); if (v === 'tirar') volta(p); else dentro(p); guardar(); desenhar(); };
const dentro = p => { pinta(); const q = onde.soltas[sel], H = ALTURA[escolhas().formato]; if (!q) return; const d = MU.dedo.cabe(q, q.r, W, H); if (d.k < 1) p.e = Math.floor((p.e || 1) * d.k * 100) / 100; p.fx = d.x / W; p.fy = d.y / H; };
acoes.poJeito = v => { const p = escolhas().soltas[sel]; if (p) { antes(); p.s = +v; if (Z.largaCor(p.t)) p.c = ''; dentro(p); guardar(); desenhar(); } };
const dizCor = b => { if (b?.title) avisar(b.title, true); };
acoes.poPecaCor = (v, b) => { dizCor(b); const p = escolhas().soltas[sel]; if (p) { antes(); p.c = v; if (WIDGETS[p.t] && v) p.s = Z.jeitoComCor(p.t, p.s ?? WIDGETS[p.t].s); guardar(); desenhar(); } };
mudou.poPecaLivre = el => acoes.poPecaCor(el.value);
mudou.poCorLivre = el => muda('cor', el.value);
const menor = (de, lado) => { const w = de.naturalWidth || de.width, h = de.naturalHeight || de.height, q = Math.min(1, lado / Math.max(w, h)), t = document.createElement('canvas'); t.width = Math.round(w * q); t.height = Math.round(h * q); t.getContext('2d').drawImage(de, 0, 0, t.width, t.height); return t; };
const abreFoto = async b => { const url = URL.createObjectURL(b); try { const i = new Image(); await new Promise((a, n) => { i.onload = a; i.onerror = n; i.src = url; }); return menor(i, 2400); } finally { URL.revokeObjectURL(url); } };
// a foto que chegou, da câmera ou da galeria
function usa(t, volta) {
  const e = escolhas();
  // os widgets de uma pronta "Sem foto" ocupam a imagem toda e cobririam o rosto: com a foto, entra uma pronta de foto. O que a pessoa acrescentou continua, e o que ela arrumou com o dedo não muda
  if (!volta && e.fundo !== 'foto' && e.soltas.some(p => p.m) && e.soltas.every(p => p.m || p.a)) { antes(); guardaSem(); const seus = e.soltas.filter(p => p.a), novo = doPronto('foto', PRONTOS.foto[0], e); Object.assign(e, novo, { soltas: [...novo.soltas, ...seus] }); lugar = {}; sel = -1; noTexto = false; }
  t.pequena = menor(t, 480); t.mini = menor(t, 220).toDataURL('image/jpeg', .7); foto = t; deNovo = false; lugar.naFoto = null; e.fundo = 'foto';
  if (!volta) { grupo = 'foto'; if (qual !== 'fundo' && qual !== 'filtros') qual = 'prontos'; MU.camera.guarda(t, donoDaFoto); } guardar(); MU.camera.para(); desenhar();
  if (!volta && $('po-tela') && e.soltas.some(p => p.a)) { arruma(e); guardar(); desenhar(); }
}
// fechou o app sem querer: a foto deste treino ainda está aqui
async function devolve(data) { const b = await MU.camera.busca(data); if (!b) return; try { const t = await abreFoto(b); if (!foto && donoDaFoto === data && $('po-tela') && escolhas().fundo === 'foto') usa(t, true); } catch { MU.camera.esquece(); } }
mudou.poFoto = async el => {
  const arq = el.files?.[0]; if (!arq) return;
  try { usa(await abreFoto(arq)); } catch { avisar('Não deu para abrir essa foto', true); } finally { el.value = ''; } // vazio de novo: a mesma foto pode ser escolhida outra vez
};

// ---------- sair daqui: pelo compartilhar do aparelho; onde não tem, a imagem é salva
// escolheu uma pronta com foto e ainda não tirou: em vez de postar a sombra, abre a câmera
const pronta = () => { const e = escolhas(); if (e.fundo === 'foto' && !foto) { $('po-cam')?.click(); return false; } sel = -1; noTexto = false; e.soltas = e.soltas.filter(p => p.t !== 'texto' || p.txt.trim()); pinta(); return true; };
// a imagem que sai é desenhada de novo, sem a frase de exemplo dos textos vazios
const arquivo = async () => { const t = document.createElement('canvas'), h = doTreino(), e = daVez({ soltas: escolhas().soltas.filter(p => p.t !== 'texto' || p.txt.trim()) }), nada = e.fundo === 'nada'; pintar(t, conta(h, e), e, pecas(e)); const tipo = nada ? 'image/png' : 'image/jpeg', b = await new Promise(r => t.toBlob(r, tipo, .93)); return new File([b], `treino-${new Date(+$('po-tela').dataset.h).toLocaleDateString('sv')}.${nada ? 'png' : 'jpg'}`, { type: tipo }); };
const emTexto = f => new Promise(r => { const l = new FileReader(); l.onload = () => r(l.result.split(',')[1]); l.readAsDataURL(f); });
const baixa = f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
// salva direto no celular. Mandar ao personal é um toque no aviso, para ninguém mandar sem querer
acoes.poSalvar = async () => {
  if (!pronta()) return; const f = await arquivo(), dia = $('po-tela').dataset.h, manda = S.personal && ['Mandar ao personal', () => { if ($('po-tela')?.dataset.h === dia) compartilha('Imagem salva. Agora é só mandar'); }];
  if (!window.Aparelho?.imagem) baixa(f); else if (!window.Aparelho.imagem(await emTexto(f), f.name, f.type, false)) return avisar('Não deu para salvar', true);
  avisar('Imagem salva', true, manda);
};
const compartilha = async depois => {
  if (!pronta()) return; const f = await arquivo(); if (window.Aparelho?.imagem) { if (!window.Aparelho.imagem(await emTexto(f), f.name, f.type, true)) avisar('Não deu para abrir', true); return; }
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (x) { if (x.name !== 'AbortError') { baixa(f); avisar(depois, true); } } return; }
  baixa(f); avisar(depois, true);
};
acoes.poPostar = () => compartilha('Imagem salva. Agora é só postar');
acoes.poGuardar = () => acoes.poSalvar();
// para o teste: a miniatura do widget que está na foto, pintada do jeito que ele entrou
const comoEntrou = t => { const p = escolhas().soltas.find(x => x.t === t), c = document.createElement('canvas'); c.dataset.mini = minis.push([{ soltas: [{ t, s: p.s, sem: p.sem, fx: .5, fy: .5, e: 0, fixo: 1 }] }, 2]) - 1; umaMini(c, doTreino()); return c.toDataURL(); };
MU.postar = { comoEntrou, usa, aoVivo(t, escala) { const c = $('po-tela'), h = doTreino(); if (!c || !h) return; deVivo ||= conta(h, escolhas()); const r = pintar(c, deVivo, daVez(), { foto: t, corDaMarca: corDaMarca(), escala }), k = $('po-conta'); if (k && !k.hidden) { k.style.top = c.offsetTop + 'px'; k.style.bottom = 'auto'; k.style.height = c.offsetHeight * r.livre / r.H + 'px'; } }, contar, escolhas, pinta, foto: () => foto, onde: () => onde, lugar: () => lugar, marcado: () => [marcado(), sel] };
}
