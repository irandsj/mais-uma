// A aba Treino: um exercício por tela. Um toque na tela passa para o próximo, como nos stories. Séries, descanso, cardio e resumo. No fim do arquivo, a partida do aplicativo.
{
const { S, EX, $, esc, app, tela, lim, fmt, relogio, minuscula, maiuscula, quantos, treinoDe, itensDe, minutosDe, contasDe, anterior, registrar, unDe, contagem, serieTxt, seriesTxt, ligarAudio, bip, avisar, paginas, acoes, mudou, topo, desenhar, abrir, fechar, numero, ic, folha } = MU;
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
  if (kg < 20) return 'Mais leve que a barra de 20 kg';
  if (kg === 20) return 'Só a barra de 20 kg';
  let r = (kg - 20) / 2; const l = []; for (const p of ANILHAS) while (r >= p - .001) { l.push(p); r -= p; }
  return r > .01 ? `${fmt((kg - 20) / 2)} kg de cada lado` : `De cada lado: ${l.map(p => fmt(p)).join(' + ')}`;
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
  if (!S.treino) return criar(id);
  abrir('Já tem um treino aberto', `<p>Você está no meio de <b>${treinoDe(S.treino.id).nome}</b>.</p><button class="grande" data-f="volta">Continuar esse treino</button><button class="contorno" data-f="troca">Sair dele e começar ${minuscula(treinoDe(id).nome)}</button><p class="nota">Se sair, as séries marcadas nele são perdidas.</p>`, { volta() { fechar(); MU.aba('hoje'); }, troca() { fechar(); criar(id); } });
};

// ---------- a aba Treino
MU.aoTrocarAba = () => { vendo = null; $('aviso').classList.remove('on'); };
paginas.hoje = () => S.treino ? ({ serie: exercicio, descanso: vendo == null ? descanso : exercicio, cardio, fim })[S.treino.fase]() : previa();
// marcas no alto, como nos stories: uma por exercício, cheia conforme as séries feitas
const fatias = (l, i, cheia) => `<div class="fatias" aria-hidden="true">${l.map((e, k) => `<span class="${k === i ? 'eh' : ''}"><i style="transform:scaleX(${cheia(e)})"></i></span>`).join('')}</div>`;
// quem usa teclado ou leitor de tela passa pelos botões; eles só aparecem com o foco
const passa = (l, i, d) => `<button class="passa" data-a="passo" data-v="${d}">${d < 0 ? 'Exercício anterior' : 'Próximo exercício'}${l[i + d] ? `: ${minuscula(l[i + d].nome)}` : ''}</button>`;
const alto = (l, i, nome, cheia) => `${fatias(l, i, cheia)}<div class="alto"><h1 tabindex="-1">${nome}</h1>${passa(l, i, -1)}${passa(l, i, 1)}<button id="onde" data-a="lista" aria-label="${i + 1} de ${l.length}. Ver todos os exercícios">${i + 1} de ${l.length}${ic('lista')}</button></div>`;
const progresso = e => lim(feitas(e).length / alvo(e), 0, 1);

// antes de começar: dá para passar por todos os exercícios de hoje
function previa() {
  const h = MU.hoje(), t = h.t, extra = MU.TR.some(x => x.grupo !== 'semana') ? '<button class="link so" data-a="ir" data-v="extras">Fazer um treino extra</button>' : '';
  if (!MU.fila().length && !(h.estado === 'fazer')) return { azul: true, cheio: true, palco: { mus: h.mus, legenda: '' }, html: `<section class="chamada"><p class="em">${h.em}</p><h1 tabindex="-1">${h.nome}</h1><p>${h.sub}</p><button class="grande claro" data-a="${h.bt[0]}" data-v="${h.bt[1]}">${h.bt[2]}</button>${h.estado === 'livre' ? '' : extra}</section>` };
  const comecar = `<button class="grande" data-a="comecar" data-v="${t.id}">Começar treino</button>`;
  if (t.etapas) return { azul: true, cheio: true, sobre: `<div class="alto"><h1 tabindex="-1">${t.nome}</h1></div>`, palco: { mus: h.mus, mov: t.id, pisca: true, legenda: 'Pernas e fôlego' }, html: `<section class="painel"><ol class="lista curta">${t.etapas.map(([n, m]) => `<li><b>${n}</b><span class="num">${m} min</span></li>`).join('')}</ol></section>`, rodape: comecar };
  const l = MU.fila(), i = lim(vendo ?? 0, 0, l.length - 1), e = l[i];
  if (h.feito) { // já treinou: os mesmos cartões, agora com o que foi feito em cada um
    const de = x => (h.feito.ex[x.id] || []).filter(Boolean), s = de(e);
    return { fase: 'previa', azul: true, cheio: true, sobre: alto(l, i, e.nome, x => de(x).length ? 1 : 0), palco: { ex: e.id, kg: s[0]?.[0] || 0, pisca: false, como: true }, html: `
    <section class="painel"><p class="em feito">${s.length ? h.em : 'Este ficou sem fazer'}</p>${s.length ? `<ol class="marcas">${s.map((x, k) => `<li><small>${k + 1}ª</small><b>${e.tipo === 'corpo' ? e.un ? `${x[1]}${unDe(e).curto}` : quantos(x[1], 'vez', 'vezes') : serieTxt(e, x)}</b></li>`).join('')}</ol>` : ''}${extra}</section>`, rodape: `<button class="contorno" data-a="ir" data-v="${h.bt[1]}">${h.bt[2]}</button>` };
  }
  const ant = anterior(e.id), kg = ant?.[0] ?? e.combinado;
  return { fase: 'previa', azul: true, cheio: true, sobre: alto(l, i, e.nome, () => 0), palco: { ex: e.id, kg, pisca: true, como: true }, html: `
    <section class="painel"><div class="numeros"><p><b>${e.series}</b>${e.series === 1 ? 'série' : 'séries'}</p><p><b>${e.reps}</b>${e.reps === 1 ? unDe(e).um : unDe(e).mais}</p>${e.tipo === 'corpo' ? '<p><b>Livre</b>peso do corpo</p>' : `<p><b>${kg ? `${fmt(kg)} kg` : 'Livre'}</b>${!kg ? 'você escolhe o peso' : ant ? 'da última vez' : 'combinado'}</p>`}</div>
    <p class="nota meio">${e.junto.length > 1 ? `Alternado com ${MU.juntos(e.junto.filter(x => x !== e).map(x => minuscula(x.nome)))}, sem descanso entre ${e.junto.length === 2 ? 'os dois' : 'os três'}` : i < l.length - 1 ? `Toque na tela para ver o próximo: ${minuscula(l[i + 1].nome)}` : 'Este é o último exercício de hoje'}</p></section>`, rodape: comecar };
}
function exercicio() {
  const T = S.treino, l = itens(), k = naTela(), e = l[k], f = feitas(e), n = f.length, kg = cargaDe(e), ant = anterior(e.id, n), resta = pendente(l), ha = falta(e);
  const bolas = Array.from({ length: alvo(e) }, (_, i) => f[i]
    ? `<li><button class="feita" data-a="corrigir" data-v="${i}" aria-label="Série ${i + 1} feita: ${serieTxt(e, f[i])}. Tocar para corrigir">${ic('visto')}<small>${e.tipo === 'corpo' ? `${f[i][1]}${unDe(e).curto}` : `${fmt(f[i][0])}×${f[i][1]}`}</small></button></li>`
    : `<li><span class="${i === n ? 'agora' : ''}"${i === n ? ' aria-current="step"' : ''}>${i + 1}</span></li>`).join('');
  const passo = (id, nome, v, modo, d) => `<div class="ajuste"><label for="${id}">${nome}</label><div class="passo"><button data-a="${id}" data-v="-1" aria-label="Diminuir ${minuscula(nome)}">−</button><input id="${id}" data-c="${id}" inputmode="${modo}" autocomplete="off" value="${v}"><button data-a="${id}" data-v="1" aria-label="Aumentar ${minuscula(nome)}">+</button></div>${d}</div>`;
  const depois = ha && e.junto.length > 1 && daVolta(e, 1), volta = ha > 1 || e.junto.some(x => x !== e && falta(x));
  return { fase: 'serie', azul: true, cheio: true, sobre: alto(l, k, e.nome, progresso), palco: { ex: e.id, kg, pisca: true, como: true }, html: `
    <section class="painel sessao">
      ${ha && e.junto.length > 1 ? `<p class="rotulo"><b>Alternado ${e.junto.indexOf(e) + 1} de ${e.junto.length}</b> ${depois ? `Depois, sem descanso: ${minuscula(depois.nome)}` : volta ? 'Depois, descanso e outra volta' : 'Última série dos alternados'}</p>` : ''}
      <ol class="series" aria-label="Séries">${bolas}</ol>
      ${ha ? `<div class="ajustes${e.tipo === 'corpo' ? ' um' : ''}">${e.tipo === 'corpo' ? '' : passo('kg', 'Carga, em kg', fmt(kg), 'decimal', `<p class="dica" id="dica">${dica(e, kg)}</p>`)}${passo('reps', maiuscula(unDe(e).mais), repsDe(e), 'numeric', `<p class="dica">${ant ? `Última vez: ${e.tipo === 'corpo' ? ant[1] : serieTxt(e, ant)}` : `Combinado: ${e.reps}`}</p>`)}</div>`
      : `<p class="frase"><b>Exercício completo.</b> Toque em uma série se quiser corrigir.</p><button class="contorno" data-a="mais">Fazer mais uma série</button>`}
    </section>`,
    rodape: ha ? `<button class="grande" data-a="concluir">Concluir série ${n + 1}</button>` : resta === undefined ? '<button class="grande" data-a="resumo">Terminar treino</button>' : `<button class="grande" data-a="pular" data-v="${resta}">Ir para ${minuscula(l[resta].nome)}</button>` };
}
function descanso() {
  const T = S.treino, l = itens(), e = l[T.i], n = feitas(e).length, seg = Math.max(0, Math.ceil((T.ate - Date.now()) / 1000));
  return { fase: 'descanso', sobre: alto(l, T.i, 'Descanso', progresso), html: `
    <section class="pausa"><p class="relogio" id="relogio" role="timer">${relogio(seg)}</p>
      <div class="trilho"><i id="trilho" style="transform:scaleX(${lim(seg / T.total, 0, 1)})"></i></div>
      <div class="dupla"><button class="contorno" data-a="tempo" data-v="-15">−15 s</button><button class="contorno" data-a="tempo" data-v="15">+15 s</button></div>
      <div class="proxima">${window.CORPO.recorte(e.mus, e.mus2)}<p>A seguir<b>${e.nome}</b>Série ${n + 1} de ${alvo(e)}${e.tipo === 'corpo' ? '' : cargaDe(e) ? `, ${fmt(cargaDe(e))} kg` : ''}${e.junto.length > 1 ? `<br>Alternado com ${MU.juntos(e.junto.filter(x => x !== e).map(x => minuscula(x.nome)))}` : ''}</p></div></section>`,
    rodape: '<button class="grande" data-a="pularDescanso">Pular descanso</button>' };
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
// arrastar para o lado troca de aba. null é a ponta; no resumo também não sai, porque ele ainda não foi salvo
MU.vizinha = d => {
  const a = topo(), l = MU.abas(), outra = l[l.indexOf(a) + d]; if (!outra || !l.includes(a) || a === 'hoje' && S.treino?.fase === 'fim') return null;
  const olhava = vendo;
  return { vai() { S.pilha = [outra]; vendo = null; }, volta() {
    S.pilha = [a]; if (S.treino?.fase === 'serie') { if (olhava != null) S.treino.i = olhava; } else vendo = olhava; // o descanso pode ter acabado durante o arrasto
  } };
};

// ---------- cardio
const andou = () => { const T = S.treino; return T.soma + (T.parado ? 0 : Date.now() - T.desde); };
function etapaDe(ms) { let r = ms / 1000; const l = treinoDe(S.treino.id).etapas; for (let i = 0; i < l.length; i++) { const d = l[i][1] * 60; if (r < d) return { i, nome: l[i][0], resta: Math.ceil(d - r), l }; r -= d; } return { i: l.length, nome: '', resta: 0, l }; }
function cardio() {
  const T = S.treino, t = treinoDe(T.id), ms = andou(), e = etapaDe(ms), prox = e.l[e.i + 1];
  return { fase: 'cardio', sobre: `<div class="alto"><h1 tabindex="-1">${t.nome}</h1></div>`, html: `
    <section class="bloco cardio"><p class="etapa">${e.nome || 'Completo'}</p><p class="relogio" id="relogio" role="timer">${relogio(e.resta)}</p>
      <div class="etapas" aria-hidden="true">${e.l.map((x, i) => `<div style="flex:${x[1]}"><i id="et${i}" style="transform:scaleX(${i < e.i ? 1 : i > e.i ? 0 : 1 - e.resta / (x[1] * 60)})"></i></div>`).join('')}</div>
      <p class="fraco">${prox ? `Depois: ${minuscula(prox[0])}, ${prox[1]} min` : 'Última parte'}</p>
      <button class="contorno" data-a="pausar">${T.parado ? 'Voltar a contar' : 'Pausar'}</button><p class="nota">Total: <span id="total">${relogio(Math.floor(ms / 1000))}</span> de ${minutosDe(t)} min</p></section>`,
    rodape: '<button class="grande" data-a="resumo">Terminar treino</button>' };
}
acoes.pausar = () => { const T = S.treino; if (T.parado) { T.parado = false; T.desde = Date.now(); } else { T.soma = andou(); T.parado = true; } desenhar(); };

// ---------- resumo
function fim() {
  const T = S.treino, t = treinoDe(T.id), c = contas(), l = itens(), feitos = l.filter(e => feitas(e).length).length, faltam = t.etapas ? 0 : l.reduce((s, e) => s + falta(e), 0);
  const vazio = !t.etapas && !c.series;
  return { fase: 'fim', semAbas: true, azul: true, html: `
    <section class="heroi fim"><p>${vazio ? 'Nenhuma série marcada' : faltam || (t.etapas && T.min < t.etapas.reduce((n, x) => n + x[1], 0)) ? 'Treino encerrado' : 'Treino completo'}</p><h1 tabindex="-1">${t.nome}</h1>${window.CORPO.inteiro(MU.musculosDe(t))}</section>
    <section class="bloco">${vazio ? '<p class="fraco">Marque pelo menos uma série para salvar este treino.</p>' : MU.numeros([c.kg && [fmt(c.kg, 0), 'kg no total'], !c.kg && c.reps && [c.reps, c.reps === 1 ? 'repetição' : 'repetições'], c.series && [c.series, c.series === 1 ? 'série' : 'séries'], [T.min, T.min === 1 ? 'minuto' : 'minutos']])}
      ${faltam && !vazio ? `<p class="frase">Você fez ${feitos} de ${quantos(l.length, 'exercício', 'exercícios')}. ${faltam === 1 ? 'Faltou 1 série' : `Faltaram ${faltam} séries`}.</p>` : ''}
      ${vazio ? '' : `<div class="humor"><h2>Como foi?</h2><div class="opcoes" role="group" aria-label="Como foi o treino">${HUMOR.map(h => `<button data-a="humor" data-v="${h}" aria-pressed="${T.humor === h}">${h}</button>`).join('')}</div><label class="campo">Quer contar algo ao seu personal?<textarea id="t-obs" rows="2" maxlength="300" placeholder="Ex.: senti o ombro no supino">${esc(T.obs || '')}</textarea></label></div>`}
      ${vazio || faltam || t.etapas ? `<button class="contorno" data-a="retomar">Voltar para o treino</button>` : ''}
      <button class="link perigo so" data-a="descartar">Descartar treino</button></section>`,
    rodape: vazio ? '' : '<button class="grande" data-a="salvar">Salvar treino</button>',
    depois() { const c = $('t-obs'); let r; if (c) c.oninput = () => { T.obs = c.value; clearTimeout(r); r = setTimeout(MU.guardar, 400); }; } };
}
acoes.resumo = () => { const T = S.treino, t = treinoDe(T.id), ms = t.etapas ? andou() : Date.now() - T.inicio; if (t.etapas) { T.soma = ms; T.parado = true; } T.min = lim(Math.round(ms / 60000), 1, 600); T.fase = 'fim'; if (folha.open) fechar(); desenhar({ sentido: 1, foco: true }); };
acoes.humor = h => { S.treino.humor = S.treino.humor === h ? '' : h; desenhar(); };
acoes.retomar = () => { const T = S.treino; if (treinoDe(T.id).etapas) { T.fase = 'cardio'; T.parado = false; T.desde = Date.now(); } else { T.fase = 'serie'; T.i = pendente(itens()) ?? T.i; } desenhar({ sentido: -1, foco: true }); };
acoes.salvar = () => { const T = S.treino, h = { data: T.inicio, id: T.id, min: T.min, ex: T.feitas }; if (T.humor) h.humor = T.humor; const obs = (T.obs || '').trim().slice(0, 300); if (obs) h.obs = obs; registrar(h); S.treino = null; MU.aba('trilha'); avisar('Treino salvo'); };
acoes.descartar = () => abrir('Descartar este treino?', '<p>O que você marcou nele não vai para a sua evolução.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Descartar</button></div>', { sim() { S.treino = null; fechar(); MU.aba('inicio'); avisar('Treino descartado'); } });

// ---------- série
const atual = () => itens()[naTela()];
function porCarga(v) { const e = atual(), kg = lim(Math.round(v * 100) / 100, 0, 500); S.treino.carga[e.id] = kg; $('kg').value = fmt(kg); $('dica').textContent = dica(e, kg); MU.palco.carga(kg); MU.guardar(); }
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
setInterval(contar, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { contar(); MU.acesa(); } });

// "Treino em andamento": nas abas, um sinal no botão Treino; nas telas de dentro, uma barra que leva de volta
MU.andamento = () => {
  const T = S.personal && S.treino, b = $('andamento'), c = $('conta'), resta = T && T.fase === 'descanso' ? relogio(Math.max(0, Math.ceil((T.ate - Date.now()) / 1000))) : '';
  c.hidden = !T || resta && topo() === 'hoje' && vendo == null && S.pilha.length === 1; c.dataset.so = resta ? 0 : 1; if (c.textContent !== resta) c.textContent = resta;
  const mostra = T && S.pilha.length > 1 && topo() !== `treino:${T.id}`; b.hidden = !mostra; if (!mostra) return;
  const txt = resta ? `Descanso ${resta}` : T.fase === 'cardio' ? relogio(Math.floor(andou() / 1000)) : T.fase === 'fim' ? 'Falta salvar' : 'Treino em andamento';
  const h = `<b>${treinoDe(T.id).nome}</b><small>${txt}</small>`; if (b.dataset.h !== h) { b.dataset.h = h; $('andamento-txt').innerHTML = h; }
};

// ---------- partida
const medida = new ResizeObserver(() => { app.style.setProperty('--abas', `${$('pe').offsetHeight}px`); app.style.setProperty('--pe', `${$('pe').offsetHeight + $('rodape').offsetHeight}px`); }); medida.observe($('pe')); medida.observe($('rodape'));
document.querySelectorAll('#abas button').forEach(b => { b.insertAdjacentHTML('afterbegin', ic(b.dataset.v)); });
function comecar(dados) {
  if (window.faltou) return; // faltou um arquivo: a página recarrega sozinha, e meio aplicativo na tela só daria botão que não funciona
  if (MU.valido(dados)) MU.trocarTudo(dados); else { const d = MU.ler(); if (MU.valido(d)) { MU.trocarTudo(d); S.pilha = [MU.casa()]; } } // abre sempre na primeira aba
  MU.tema(); desenhar(); MU.nuvem.ligar(); MU.registros.ligar(); MU.abrirConvite();
}
const quente = window.claude?.hot; quente?.snapshot?.(() => S);
if (quente?.ready) quente.ready(comecar); else comecar(quente?.data ?? {});
}
