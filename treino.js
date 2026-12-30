// A aba Treino: um exercício por tela. Um toque na tela passa para o próximo, como nos stories. Séries, descanso, cardio e resumo. No fim do arquivo, a partida do aplicativo.
{
const { S, EX, $, esc, iso, app, tela, lim, fmt, relogio, minuscula, maiuscula, quantos, treinoDe, itensDe, minutosDe, contasDe, anterior, registrar, unDe, contagem, serieTxt, seriesTxt, ligarAudio, bip, avisar, paginas, acoes, mudou, topo, desenhar, abrir, fechar, numero, ic, folha } = MU;
const ANILHAS = [25, 20, 15, 10, 5, 2.5, 1.25], HUMOR = ['Leve', 'Na medida', 'Pesado'];

let vendo = null; // exercício na tela quando não é o atual: antes de começar, ou espiando outro durante o descanso
const itens = () => itensDe(treinoDe(S.treino.id));
const naTela = () => S.treino.fase === 'descanso' && vendo != null ? vendo : S.treino.i;
const feitas = e => S.treino.feitas[e.id] || [];
const alvo = e => e.series + (S.treino.extra[e.id] || 0);
const falta = e => Math.max(0, alvo(e) - feitas(e).length);
// alternados: quem vem depois deste, sem descanso, para fechar a volta. Nada quer dizer "agora descansa"
const daVolta = (e, mais = 0) => { const n = x => feitas(x).length + (x === e ? mais : 0), r = e.junto.filter(x => alvo(x) > n(x)).sort((a, b) => n(a) - n(b))[0]; return r && n(r) < n(e) ? r : null; };
const pendente = l => { const i = S.treino.i, g = l[i].junto.filter(falta).sort((a, b) => feitas(a).length - feitas(b).length)[0]; if (g) return l.indexOf(g); return [...l.keys()].map(k => (i + k) % l.length).find(k => falta(l[k])); }; // o próximo com série faltando, começando pelo atual
const contas = () => contasDe({ ex: S.treino.feitas });
const cargaDe = e => { const f = feitas(e); return e.tipo === 'corpo' ? 0 : S.treino.carga[e.id] ?? f[f.length - 1]?.[0] ?? anterior(e.id, f.length)?.[0] ?? e.combinado; };
const repsDe = e => S.treino.reps[e.id] ?? e.reps;

function dica(e, kg) {
  if (e.tipo === 'halter') return 'Em cada mão';
  if (e.tipo === 'um') return 'Peso do halter';
  if (e.so) return 'Só as anilhas';
  if (e.tipo === 'maquina' || e.apar === 'Máquina') return 'Peso total';
  if (kg < 20) return 'Barra leve';
  if (kg === 20) return 'Só a barra';
  let r = (kg - 20) / 2; const l = []; for (const p of ANILHAS) while (r >= p - .001) { l.push(p); r -= p; }
  return r > .01 ? `${fmt((kg - 20) / 2)} kg por lado` : `${l.map(p => fmt(p)).join(' + ')} por lado`;
}

// ---------- começar, continuar, trocar
function criar(id) {
  const t = treinoDe(id), agora = Date.now();
  S.treino = { id, inicio: agora, i: 0, feitas: {}, carga: {}, reps: {}, extra: {}, fase: t.etapas ? 'cardio' : 'serie', soma: 0, desde: agora, molde: MU.molde(t) };
  const de = vendo || 0; MU.aba('hoje'); if (!t.etapas && MU.hoje().t?.id === id && de) { S.treino.i = de; desenhar(); }
}
acoes.comecar = id => {
  ligarAudio();
  if (S.treino?.id === id) return MU.aba('hoje');
  if (!MU.podeHoje(id)) return avisar(MU.porQueNao(id)); // vale para qualquer botão, de qualquer tela
  if (!S.treino) return criar(id);
  abrir('Já tem um treino aberto', `<p>Você está no meio de <b>${treinoDe(S.treino.id).nome}</b>.</p><button class="grande" data-f="volta">Continuar esse treino</button><button class="contorno" data-f="troca">Sair dele e começar ${minuscula(treinoDe(id).nome)}</button><p class="nota">Se sair, as séries marcadas nele são perdidas.</p>`, { volta() { fechar(); MU.aba('hoje'); }, troca() { fechar(); criar(id); } });
};

// ---------- a tela do treino: ocupa tudo, sem as abas. O X volta para Hoje e o treino continua aberto
MU.aoTrocarAba = () => { vendo = null; $('aviso').classList.remove('on'); };
MU.temTreino = () => !!S.treino || MU.hoje().estado === 'fazer' || MU.fila().length > 0;
paginas.hoje = () => ({ semAbas: true, azul: true, ...(S.treino ? ({ serie: exercicio, descanso: vendo == null ? descanso : exercicio, cardio, fim })[S.treino.fase]() : previa()) });
// marcas no alto, como nos stories: uma por exercício, cheia conforme as séries feitas
const fatias = (l, i, cheia) => `<div class="fatias" aria-hidden="true">${l.map((e, k) => `<span class="${k === i ? 'eh' : ''}"><i style="transform:scaleX(${cheia(e)})"></i></span>`).join('')}</div>`;
// quem usa teclado ou leitor de tela passa pelos botões; eles só aparecem com o foco
const passa = (l, i, d) => `<button class="passa" data-a="passo" data-v="${d}">${d < 0 ? 'Exercício anterior' : 'Próximo exercício'}${l[i + d] ? `: ${minuscula(l[i + d].nome)}` : ''}</button>`;
const alto = (l, i, nome, cheia) => `${fatias(l, i, cheia)}<div class="alto"><h1 tabindex="-1">${nome}</h1>${passa(l, i, -1)}${passa(l, i, 1)}<button id="onde" data-a="lista" aria-label="${i + 1} de ${l.length}. Ver todos os exercícios">${i + 1}/${l.length}${ic('lista')}</button>${xis()}</div>`;
const xis = () => `<button class="icone" data-a="aba" data-v="inicio" aria-label="${S.treino ? 'Sair. O treino continua aberto' : 'Voltar'}">${ic('x')}</button>`;
const progresso = e => lim(feitas(e).length / alvo(e), 0, 1);

const vezes = (e, q = 2) => e.un ? (q === 1 ? unDe(e).um : unDe(e).mais) : q === 1 ? 'vez' : 'vezes';

// antes de começar: dá para passar por todos os exercícios de hoje
function previa() {
  const h = MU.hoje(), t = h.t, comecar = `<button class="grande fiz" data-a="comecar" data-v="${t.id}">${ic('toca', 'cheio')}Começar</button>`;
  if (t.etapas) return { fase: 'previa', cheio: true, sobre: `<div class="alto"><h1 tabindex="-1">${t.nome}</h1>${xis()}</div>`, palco: { mus: h.mus, mov: t.id, pisca: true, legenda: '' }, html: `<section class="painel"><ol class="lista curta">${t.etapas.map(([n, m]) => `<li><b>${n}</b><span class="num">${m} min</span></li>`).join('')}</ol></section>`, rodape: comecar };
  const l = MU.fila(), i = lim(vendo ?? 0, 0, l.length - 1), e = l[i];
  if (h.feito) { // já treinou: os mesmos cartões, agora com o que foi feito em cada um
    const de = x => (h.feito.ex[x.id] || []).filter(Boolean), s = de(e);
    return { fase: 'previa', cheio: true, sobre: alto(l, i, e.nome, x => de(x).length ? 1 : 0), palco: { ex: e.id, kg: s[0]?.[0] || 0, pisca: false, como: true }, html: `
    <section class="painel">${s.length ? `<ol class="marcas" aria-label="O que você fez">${s.map((x, k) => `<li><small>${k + 1}ª</small><b>${e.tipo === 'corpo' ? e.un ? `${x[1]}${unDe(e).curto}` : quantos(x[1], 'vez', 'vezes') : serieTxt(e, x)}</b></li>`).join('')}</ol>` : '<p class="em">Não fez este</p>'}</section>`, rodape: `<button class="grande fiz" data-a="ir" data-v="${h.bt[1]}">${h.bt[2]}</button>` };
  }
  const ant = anterior(e.id), kg = ant?.[0] ?? e.combinado, n = (v, txt) => `<p><b>${v}</b>${txt}</p>`;
  return { fase: 'previa', cheio: true, sobre: alto(l, i, e.nome, () => 0), palco: { ex: e.id, kg, pisca: true, como: true }, html: `
    <section class="painel">${junto(e, l)}<div class="trio">${n(e.series, e.series === 1 ? 'série' : 'séries')}${n(e.reps, vezes(e, e.reps))}${e.tipo === 'corpo' || !kg ? '' : n(fmt(kg), 'kg')}</div></section>`, rodape: comecar };
}
// exercícios alternados: em que ponto da volta está e o que vem logo depois
const junto = (e, l) => { if (e.junto.length < 2) return ''; const d = S.treino ? falta(e) && daVolta(e, 1) : e.junto[e.junto.indexOf(e) + 1]; return `<p class="junto">${ic('volta')}<b>${e.junto.indexOf(e) + 1}/${e.junto.length}</b><span>${d ? `depois, ${minuscula(d.nome)}` : 'depois, descanso'}</span></p>`; };
function exercicio() {
  const T = S.treino, l = itens(), k = naTela(), e = l[k], f = feitas(e), n = f.length, kg = cargaDe(e), resta = pendente(l), ha = falta(e);
  const bolas = Array.from({ length: alvo(e) }, (_, i) => f[i]
    ? `<li><button class="feita" data-a="corrigir" data-v="${i}" aria-label="Série ${i + 1} feita: ${serieTxt(e, f[i])}. Tocar para corrigir">${ic('visto')}</button></li>`
    : `<li><span class="${i === n ? 'agora' : ''}"${i === n ? ' aria-current="step"' : ''}>${i + 1}</span></li>`).join('');
  const conta = (id, nome, dito, v, modo, d) => `<div class="conta ${id}"><label for="${id}"><span class="so-voz">${dito}: </span>${nome}</label><input id="${id}" data-c="${id}" inputmode="${modo}" autocomplete="off" value="${v}">${d}<div><button data-a="${id}" data-v="-1" aria-label="Diminuir ${dito}">−</button><button data-a="${id}" data-v="1" aria-label="Aumentar ${dito}">+</button></div></div>`;
  return { fase: 'serie', cheio: true, sobre: alto(l, k, e.nome, progresso), palco: { ex: e.id, kg, pisca: true, como: true }, html: `
    <section class="painel sessao">
      ${ha ? junto(e, l) : ''}
      ${ha ? `<div class="contas${e.tipo === 'corpo' ? ' uma' : ''}">${e.tipo === 'corpo' ? '' : conta('kg', 'kg', 'carga em quilos', fmt(kg), 'decimal', `<p class="dica" id="anilhas">${dica(e, kg)}</p>`)}${conta('reps', vezes(e), unDe(e).mais, repsDe(e), 'numeric', '')}</div>` : `<p class="pronto">${ic('visto')}Completo</p>`}
      <ol class="series" aria-label="Séries">${bolas}${ha ? '' : `<li><button class="mais" data-a="mais" aria-label="Fazer mais uma série">+</button></li>`}</ol>
    </section>`,
    rodape: ha ? `<button class="grande fiz" data-a="concluir" aria-label="Fiz a série ${n + 1} de ${alvo(e)}">${ic('visto')}Fiz</button>` : resta === undefined ? '<button class="grande fiz" data-a="resumo">Terminar</button>' : `<button class="grande fiz" data-a="pular" data-v="${resta}" aria-label="Próximo: ${minuscula(l[resta].nome)}">Próximo${ic('seta')}</button>` };
}
function descanso() {
  const T = S.treino, l = itens(), e = l[T.i], n = feitas(e).length, seg = Math.max(0, Math.ceil((T.ate - Date.now()) / 1000));
  return { fase: 'descanso', cor: true, sobre: alto(l, T.i, 'Descanso', progresso), html: `
    <section class="pausa"><p class="relogio" id="relogio" role="timer">${relogio(seg)}</p>
      <div class="trilho"><i id="trilho" style="transform:scaleX(${lim(seg / T.total, 0, 1)})"></i></div>
      <div class="dupla"><button class="contorno" data-a="tempo" data-v="-15">−15 s</button><button class="contorno" data-a="tempo" data-v="15">+15 s</button></div>
      <div class="proxima"><span class="retrato-treino" aria-hidden="true" data-boneco="${e.mus.join()}" data-exercicio="${e.id}" data-kg="${cargaDe(e) || 0}"></span><p><b>${e.nome}</b>${n + 1}ª de ${alvo(e)}${e.tipo !== 'corpo' && cargaDe(e) ? ` · ${fmt(cargaDe(e))} kg` : ''}</p></div></section>`,
    rodape: '<button class="grande fiz" data-a="pularDescanso">Pular</button>', depois() { MU.bonecos(tela); } };
}

// os exercícios que dá para passar na aba Treino antes de começar ou depois de terminar
MU.fila = () => { const h = MU.hoje(); return (h.estado === 'fazer' || h.estado === 'feito') && !h.t.etapas ? itensDe(h.t) : []; };
// tocar na tela, como nos stories: vai para o exercício seguinte ou volta para o anterior
const naFila = () => topo() !== 'hoje' ? [] : !S.treino ? MU.fila() : ['serie', 'descanso'].includes(S.treino.fase) ? itens() : [];
MU.temPasso = () => naFila().length > 0;
MU.passo = d => {
  const l = naFila(), T = S.treino, j = (T ? naTela() : vendo ?? 0) + d; if (!l.length) return;
  if (j < 0 || j >= l.length) return avisar(d < 0 ? 'Este é o primeiro exercício' : 'Este é o último exercício');
  if (T && T.fase === 'serie') T.i = j; else vendo = T && j === T.i ? null : j;
  $('aviso').classList.remove('on'); desenhar(); tela.scrollTop = MU.quadro.scrollTop = 0; MU.travar(0);
};
acoes.passo = v => MU.passo(+v);
// arrastar para o lado troca de aba; dentro do treino, troca de exercício. null é a ponta
MU.vizinha = d => {
  const a = topo(), l = MU.abas(), outra = l[l.indexOf(a) + d], fila = naFila();
  if (fila.length) {
    const T = S.treino, i = T?.i, olhava = vendo, j = (T ? naTela() : vendo ?? 0) + d; if (j < 0 || j >= fila.length) return null;
    return { vai() { if (T?.fase === 'serie') T.i = j; else vendo = T && j === T.i ? null : j; MU.travar(0); },
      volta() { if (S.treino?.fase === 'serie') { S.treino.i = olhava ?? i; vendo = null; } else vendo = olhava; } }; // o descanso pode ter acabado durante o arrasto
  }
  return outra && l.includes(a) ? { vai() { S.pilha = [outra]; vendo = null; }, volta() { S.pilha = [a]; } } : null;
};

// ---------- cardio
const andou = () => { const T = S.treino; return T.soma + (T.parado ? 0 : Date.now() - T.desde); };
function etapaDe(ms) { let r = ms / 1000; const l = treinoDe(S.treino.id).etapas; for (let i = 0; i < l.length; i++) { const d = l[i][1] * 60; if (r < d) return { i, nome: l[i][0], resta: Math.ceil(d - r), l }; r -= d; } return { i: l.length, nome: '', resta: 0, l }; }
function cardio() {
  const T = S.treino, t = treinoDe(T.id), ms = andou(), e = etapaDe(ms), prox = e.l[e.i + 1];
  return { fase: 'cardio', cheio: true, sobre: `<div class="alto"><h1 tabindex="-1">${t.nome}</h1>${xis()}</div>`, palco: { mus: MU.musculosDe(t), mov: t.id, pisca: !T.parado, legenda: '' }, html: `
    <section class="painel cardio"><p class="etapa">${e.nome || 'Completo'}</p><p class="relogio" id="relogio" role="timer">${relogio(e.resta)}</p>
      <div class="etapas" aria-hidden="true">${e.l.map((x, i) => `<div style="flex:${x[1]}"><i id="et${i}" style="transform:scaleX(${i < e.i ? 1 : i > e.i ? 0 : 1 - e.resta / (x[1] * 60)})"></i></div>`).join('')}</div>
      <p class="fraco"><span id="total">${relogio(Math.floor(ms / 1000))}</span> de ${minutosDe(t)} min${prox ? `. Depois, ${minuscula(prox[0])}` : ''}</p></section>`,
    rodape: `<div class="par"><button class="grande fiz" data-a="resumo">Terminar</button><button class="contorno alta curta" data-a="pausar" aria-label="${T.parado ? 'Continuar' : 'Pausar'}">${ic(T.parado ? 'toca' : 'pausa', T.parado ? 'cheio' : '')}</button></div>` };
}
acoes.pausar = () => { const T = S.treino; if (T.parado) { T.parado = false; T.desde = Date.now(); } else { T.soma = andou(); T.parado = true; } desenhar(); };

// ---------- fim: a festa, os números e três carinhas
const ROSTOS = ['rosto1', 'rosto2', 'rosto3'];
let festejou = 0, contando = 0; // contando: o recado para o personal está aberto
// o maior aumento de peso deste treino em relação à última vez
const ganho = l => l.map(e => { const f = feitas(e), antes = MU.ultimaVez(e.id); return e.tipo === 'corpo' || !f.length || !antes ? null : { e, kg: Math.max(...f.map(x => x[0])) - Math.max(...antes.map(x => x[0])) }; }).filter(x => x?.kg > 0).sort((a, b) => b.kg - a.kg)[0];
function fim() {
  const T = S.treino, t = treinoDe(T.id), c = contas(), l = itens(), faltam = t.etapas ? 0 : l.reduce((s, e) => s + falta(e), 0), vazio = !t.etapas && !c.series, g = !vazio && !t.etapas && ganho(l), n = (v, txt, dito = '') => `<p${dito ? ` aria-label="${dito}"` : ''}><b>${v}</b>${txt}</p>`;
  const curto = t.etapas && T.min < t.etapas.reduce((s, x) => s + x[1], 0);
  return { fase: 'fim', cor: !vazio, cheio: true, sobre: `<div class="festa"><h1 class="letra" id="festa" tabindex="-1">${vazio ? 'Nada feito' : 'Feito!'}</h1></div>`, palco: { mus: vazio ? [] : MU.musculosDe(t), legenda: '', perto: 74 }, html: `
    <section class="painel fim">${vazio ? '<p class="fraco meio">Marque uma série para salvar o treino.</p>' : `<div class="trio">${n(T.min, 'min')}${c.kg ? n(fmt(c.kg, 0), 'kg') : c.reps ? n(c.reps, 'vezes') : ''}${g ? n(`+${fmt(g.kg)}`, 'kg a mais', `${fmt(g.kg)} kg a mais em ${minuscula(g.e.nome)}`) : c.series ? n(c.series, c.series === 1 ? 'série' : 'séries') : ''}</div>
      <div class="rostos" role="group" aria-label="Como foi o treino?">${HUMOR.map((h, i) => `<button data-a="humor" data-v="${h}" aria-pressed="${T.humor === h}">${ic(ROSTOS[i])}${h}</button>`).join('')}</div>
      ${contando === T.inicio || T.obs ? `<textarea id="t-obs" rows="2" maxlength="300" aria-label="Recado para o seu personal" placeholder="Ex.: senti o ombro">${esc(T.obs || '')}</textarea>` : ''}`}
      <div class="outros">${vazio || contando === T.inicio || T.obs ? '' : `<button data-a="recado">${ic('conversa')}Recado</button>`}${vazio || faltam || curto ? `<button data-a="retomar">${ic('voltar')}${faltam && !vazio ? `Faltou ${faltam}` : 'Voltar'}</button>` : ''}<button data-a="descartar">${ic('lixo')}Apagar</button></div></section>`,
    rodape: vazio ? '<button class="grande fiz" data-a="retomar">Continuar treino</button>' : `<div class="par"><button class="grande fiz" data-a="salvar">Pronto</button><button class="contorno alta curta" data-a="salvar" data-v="postar" aria-label="Salvar e fazer a imagem para postar" title="Postar">${ic('imagem')}</button></div>`,
    depois() {
      MU.marca.cabe($('festa'), 88, 36); const c = $('t-obs'); let r; if (c) c.oninput = () => { T.obs = c.value; clearTimeout(r); r = setTimeout(MU.guardar, 400); };
      if (festejou !== T.inicio && !vazio) { festejou = T.inicio; if (!matchMedia('(prefers-reduced-motion:reduce)').matches) $('festa').animate([{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'scale(1.03)', offset: .6 }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)' }); }
    } };
}
acoes.recado = () => { contando = S.treino.inicio; desenhar(); $('t-obs')?.focus(); };
acoes.resumo = () => { const T = S.treino, t = treinoDe(T.id), ms = t.etapas ? andou() : Date.now() - T.inicio; if (t.etapas) { T.soma = ms; T.parado = true; } T.min = lim(Math.round(ms / 60000), 1, 600); T.fase = 'fim'; if (folha.open) fechar(); desenhar({ sentido: 1, foco: true }); };
acoes.humor = h => { S.treino.humor = S.treino.humor === h ? '' : h; desenhar(); };
acoes.retomar = () => { const T = S.treino; if (treinoDe(T.id).etapas) { T.fase = 'cardio'; T.parado = false; T.desde = Date.now(); } else { T.fase = 'serie'; T.i = pendente(itens()) ?? T.i; } desenhar({ sentido: -1, foco: true }); };
acoes.salvar = v => { const T = S.treino, h = { data: T.inicio, id: T.id, min: T.min, ex: T.feitas }; if (T.humor) h.humor = T.humor; const obs = (T.obs || '').trim().slice(0, 300); if (obs) h.obs = obs; registrar(h); S.treino = null; vendo = null; if (v !== 'postar') return MU.aba('inicio'); S.pilha = ['inicio']; MU.ir(`postar:${h.data}`); };
acoes.descartar = () => abrir('Apagar este treino?', '<div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Apagar</button></div>', { sim() { S.treino = null; fechar(); MU.aba('inicio'); avisar('Treino apagado'); } });

// ---------- série
const atual = () => itens()[naTela()];
function porCarga(v) { const e = atual(), kg = lim(Math.round(v * 100) / 100, 0, 500); S.treino.carga[e.id] = kg; $('kg').value = fmt(kg); $('anilhas').textContent = dica(e, kg); MU.palco.carga(kg); MU.guardar(); }
function porReps(v) { const e = atual(), r = lim(Math.round(v), 1, unDe(e).max); S.treino.reps[e.id] = r; $('reps').value = r; MU.guardar(); }
const lerCampo = el => { const v = parseFloat(el.value.replace(',', '.')); return Number.isFinite(v) ? v : null; };
acoes.kg = v => { const e = atual(), kg = cargaDe(e); porCarga(kg + v * e.passo); };
acoes.reps = v => { const e = atual(); porReps(repsDe(e) + v * unDe(e).passo); };
mudou.kg = el => porCarga(lerCampo(el) ?? cargaDe(atual()));
mudou.reps = el => porReps(lerCampo(el) ?? repsDe(atual()));
acoes.concluir = () => {
  ligarAudio(); const T = S.treino, l = itens(), e = l[naTela()]; T.i = naTela(); vendo = null;
  T.feitas[e.id] = [...feitas(e), [cargaDe(e), repsDe(e)]]; delete T.reps[e.id];
  const p = pendente(l); if (p === undefined) return acoes.resumo();
  T.i = p; if (daVolta(e) === l[p]) { T.fase = 'serie'; return desenhar({ sentido: 1, foco: true }); }
  T.ate = Date.now() + e.descanso * 1000; T.total = e.descanso; T.fase = 'descanso'; desenhar({ foco: true });
};
acoes.pular = i => { vendo = null; if (!S.treino) { vendo = +i; fechar(); desenhar({ sentido: 1, foco: true }); return; } S.treino.i = +i; S.treino.fase = 'serie'; if (folha.open) fechar(); desenhar({ sentido: 1, foco: true }); };
acoes.mais = () => { const T = S.treino, e = atual(); T.extra[e.id] = feitas(e).length + 1 - e.series; desenhar(); };
acoes.pularDescanso = () => { S.treino.fase = 'serie'; desenhar({ foco: true }); };
acoes.tempo = v => { const T = S.treino; T.ate = Math.max(Date.now(), T.ate + v * 1000); T.total = Math.max(T.total, (T.ate - Date.now()) / 1000); contar(); MU.guardar(); };
acoes.como = () => { const e = S.treino ? atual() : itensDe(MU.hoje().t)[vendo ?? 0]; abrir(e.nome, `${MU.musculos(e)}<ol class="passos">${e.passos.map(p => `<li>${p}</li>`).join('')}</ol><div class="erro"><b>Erro comum: ${minuscula(e.erro)}</b>${e.correcao}</div><p class="nota">Se sentir dor, pare e fale com seu personal.</p>`); };
acoes.corrigir = i => {
  const e = atual(), s = feitas(e)[i];
  abrir(`Série ${+i + 1}`, `<p class="fraco">${e.nome}</p><div class="dois">${e.tipo === 'corpo' ? '' : `<label class="campo">Carga, em kg<input id="c-kg" inputmode="decimal" autocomplete="off" value="${fmt(s[0])}"></label>`}<label class="campo">${maiuscula(unDe(e).mais)}<input id="c-r" inputmode="numeric" autocomplete="off" value="${s[1]}"></label></div><button class="grande" data-f="ok">Salvar</button><button class="link perigo so" data-f="tirar">Apagar esta série</button>`, {
    ok() { feitas(e)[i] = [e.tipo === 'corpo' ? 0 : numero('c-kg', 0, 500, .25) ?? s[0], numero('c-r', 1, unDe(e).max) ?? s[1]]; fechar(); desenhar(); avisar('Série corrigida'); },
    tirar() { S.treino.feitas[e.id] = feitas(e).filter((_, k) => k !== +i); if (S.treino.extra[e.id]) S.treino.extra[e.id]--; fechar(); desenhar(); avisar('Série apagada'); }
  });
};
acoes.lista = () => {
  const T = S.treino, t = T ? treinoDe(T.id) : MU.hoje().t, l = itensDe(t), i = T ? naTela() : vendo ?? 0;
  const estado = (e, k) => T && !falta(e) ? `<span class="ok">${ic('visto')}Feito</span>` : k === i ? '<span class="selo">Aqui</span>' : ic('seta');
  abrir(t.nome, `<ol class="lista">${MU.porJunto(l, (e, k) => `<li><button class="linha${k === i ? ' hoje' : ''}" data-f="vai" data-v="${k}"><span class="foto">${window.CORPO.recorte(e.mus, e.mus2)}</span><span class="txt"><b>${e.nome}</b><small>${T ? `${feitas(e).length} de ${quantos(alvo(e), 'série', 'séries')}` : seriesTxt(e)}</small></span><span class="fim">${estado(e, k)}</span></button></li>`, () => '<p class="rotulo"><b>Alternados</b> Descanso só no fim.</p>')}</ol>${T ? '<div class="base"><button class="contorno" data-f="fim">Terminar treino agora</button></div>' : ''}`, { vai: acoes.pular, fim: acoes.resumo });
};

// ---------- relógio: conta pela hora marcada, então continua certo depois de a tela apagar
let etapaAntes = -1;
function contar() {
  const T = S.treino; if (!T || !S.personal) return;
  const aqui = topo() === 'hoje' && vendo == null;
  if (T.fase === 'descanso') {
    const resto = T.ate - Date.now(), seg = Math.max(0, Math.ceil(resto / 1000));
    if (resto <= 0) { if (resto > -5000) bip(); T.fase = 'serie'; if (vendo != null) { T.i = vendo; vendo = null; } if (resto > -5000 && !aqui) avisar('O descanso acabou'); if (topo() === 'hoje' && !MU.arrastando) desenhar({ foco: aqui && !folha.open }); else { MU.andamento(); MU.guardar(); } return; }
    if (aqui && $('relogio')) { $('relogio').textContent = relogio(seg); $('trilho').style.transform = `scaleX(${lim(resto / 1000 / T.total, 0, 1)})`; }
  } else if (T.fase === 'cardio' && !T.parado) {
    const ms = andou(), e = etapaDe(ms);
    if (etapaAntes >= 0 && e.i !== etapaAntes) { bip(); etapaAntes = e.i; if (e.i >= e.l.length) { if (aqui) acoes.resumo(); return; } if (aqui) desenhar(); return; }
    etapaAntes = e.i; if (e.i >= e.l.length) { if (aqui) acoes.resumo(); return; }
    if (aqui && $('relogio')) { $('relogio').textContent = relogio(e.resta); $('total').textContent = relogio(Math.floor(ms / 1000)); $(`et${e.i}`).style.transform = `scaleX(${1 - e.resta / (e.l[e.i][1] * 60)})`; }
  } else return;
  if (!aqui) MU.andamento();
}
// treino aberto em outro dia não continua hoje: fica guardado só o que já estava marcado. Quem vira a meia-noite treinando tem 4 horas
function fecharVelho() {
  const T = S.papel === 'aluno' && S.treino; if (!T || Date.now() - T.inicio < 4 * 36e5 || iso(T.inicio) === iso(Date.now())) return;
  const nome = treinoDe(T.id)?.nome, ex = Object.fromEntries(Object.entries(T.feitas || {}).filter(([, s]) => s?.some?.(Boolean))), vale = Object.keys(ex).length || T.fase === 'fim';
  if (vale) registrar({ data: T.inicio, id: T.id, min: T.min || 0, ex });
  S.treino = null; vendo = null; if (folha.open) fechar(); desenhar(); if (nome && vale) avisar(`${nome}: guardei o que estava marcado`);
}
setInterval(() => { fecharVelho(); contar(); }, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { contar(); MU.acesa(); } });

// treino em andamento: fora da tela Hoje, uma barra que leva de volta
MU.andamento = () => {
  const T = S.personal && S.treino, b = $('andamento'), c = $('conta'), resta = T && T.fase === 'descanso' ? relogio(Math.max(0, Math.ceil((T.ate - Date.now()) / 1000))) : '';
  if (c) { c.hidden = !resta; if (c.textContent !== resta) c.textContent = resta; } // na tela Hoje, o descanso conta dentro do botão
  const mostra = T && S.papel === 'aluno' && !['hoje', 'inicio', `treino:${T.id}`].includes(topo()); b.hidden = !mostra; if (!mostra) return;
  const txt = resta ? `Descanso ${resta}` : T.fase === 'cardio' ? relogio(Math.floor(andou() / 1000)) : T.fase === 'fim' ? 'Falta salvar' : 'Treino em andamento';
  const h = `<b>${treinoDe(T.id).nome}</b><small>${txt}</small>`; if (b.dataset.h !== h) { b.dataset.h = h; $('andamento-txt').innerHTML = h; }
};

// ---------- partida
const medida = new ResizeObserver(() => { app.style.setProperty('--abas', `${$('pe').offsetHeight}px`); app.style.setProperty('--pe', `${$('pe').offsetHeight + $('rodape').offsetHeight}px`); }); medida.observe($('pe')); medida.observe($('rodape'));
document.querySelectorAll('#abas button').forEach(b => { b.insertAdjacentHTML('afterbegin', ic(b.dataset.v === 'trilha' ? 'calendario' : b.dataset.v)); });
function comecar(dados) {
  if (window.faltou) return; // faltou um arquivo: a página recarrega sozinha, e meio aplicativo na tela só daria botão que não funciona
  if (MU.valido(dados)) MU.trocarTudo(dados); else { const d = MU.ler(); if (MU.valido(d)) { MU.trocarTudo(d); S.pilha = !MU.dentro() && S.troca?.ate > Date.now() ? ['comeco', 'login', 'codigo'] : [MU.casa()]; } } // abre sempre na primeira aba; quem saiu para ler o código no e-mail volta para onde estava
  MU.tema(); desenhar(); MU.nuvem.ligar(); MU.registros.ligar(); MU.abrirConvite(); window.abertura?.();
}
const quente = window.claude?.hot; quente?.snapshot?.(() => S);
if (quente?.ready) quente.ready(comecar); else comecar(quente?.data ?? {});
}
