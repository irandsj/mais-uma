// A aba Treino: um exercício por tela. Um toque na tela passa para o próximo, como nos stories. Séries, descanso, cardio e resumo. No fim do arquivo, a partida do aplicativo.
{
const { S, EX, $, esc, iso, app, tela, lim, fmt, relogio, minuscula, maiuscula, quantos, treinoDe, itensDe, minutosDe, contasDe, anterior, registrar, unDe, contagem, serieTxt, seriesTxt, ligarAudio, bip, avisar, paginas, acoes, mudou, topo, desenhar, abrir, fechar, numero, ic, folha } = MU;
const ANILHAS = [25, 20, 15, 10, 5, 2.5, 1.25], HUMOR = ['Leve', 'Na medida', 'Pesado'];

let vendo = null; // exercício na tela quando não é o atual: antes de começar, ou espiando outro durante o descanso
// se o aparelho estava ocupado, entra no lugar o exercício que o personal deixou de reserva
const itens = () => { const l = itensDe(treinoDe(S.treino.id)), q = S.treino.troca || {}; for (const e of l) { const id = q[e.id], n = EX[id], de = e.id; if (!n) continue; for (const k in EX[de]) delete e[k]; Object.assign(e, n, { id, de, combinado: 0, nota: '', reserva: '', varia: e.varia && e.varia.map(x => [x[0], 0]) }); } return l; };
const naTela = () => S.treino.fase === 'descanso' && vendo != null ? vendo : S.treino.i;
const feitas = e => S.treino.feitas[e.id] || [], porSegundos = e => !!e.porTempo && !EX[e.id].un;
// circuito por tempo do relógio (máximo de voltas ou a cada minuto): vale como um só, feito quando as voltas são salvas
const doBloco = e => e.amrap || e.emom, blocoFeito = e => S.treino.circ?.[e.junto[0].id];
const alvo = e => doBloco(e) ? blocoFeito(e) ? Math.max(1, feitas(e).length) : 1 : e.series + (S.treino.extra[e.id] || 0);
const falta = e => doBloco(e) ? blocoFeito(e) && !S.treino.pulou?.[e.id] ? 0 : 1 : Math.max(0, alvo(e) - feitas(e).length);
const serieDe = (e, n = feitas(e).length) => e.varia?.[Math.min(n, e.varia.length - 1)]; // séries diferentes: a reps e a carga da vez
const evitado = e => S.nao?.includes(e.id);
// alternados: quem vem depois deste, sem descanso, para fechar a volta. Nada quer dizer "agora descansa"
const daVolta = (e, mais = 0) => { const n = x => feitas(x).length + (x === e ? mais : 0), r = e.junto.filter(x => alvo(x) > n(x) && !pulado(x)).sort((a, b) => n(a) - n(b))[0]; return r && n(r) < n(e) ? r : null; };
const pulado = e => !!S.treino.pulou?.[e.id]; // saiu por dor: não volta sozinho, mas continua contando como não feito
const quer = e => falta(e) && !pulado(e);
const pendente = l => { const i = S.treino.i, g = l[i].junto.filter(quer).sort((a, b) => feitas(a).length - feitas(b).length)[0]; if (g) return l.indexOf(g); return [...l.keys()].map(k => (i + k) % l.length).find(k => quer(l[k])); }; // o próximo com série faltando, começando pelo atual
MU.doTreino = { itens: () => itens(), naTela: () => naTela(), falta: e => falta(e), reps: e => repsDe(e) }; // o que o tempo.js precisa daqui
const contas = () => contasDe({ ex: S.treino.feitas });
const cargaDe = e => { const f = feitas(e); return e.tipo === 'corpo' ? 0 : S.treino.carga[e.id] ?? (serieDe(e)?.[1] || undefined) ?? f[f.length - 1]?.[0] ?? anterior(e.id, f.length)?.[0] ?? e.combinado; };
const repsDe = e => S.treino.reps[e.id] ?? serieDe(e)?.[0] ?? e.reps;

function dica(e, kg) {
  if (e.tipo === 'halter') return 'Em cada mão';
  if (e.tipo === 'um') return 'Peso do halter';
  if (e.so) return 'Só as anilhas';
  if (e.tipo === 'maquina' || e.apar === 'Máquina') return 'Peso total';
  if (kg < 20) return 'Barra leve';
  if (kg === 20) return 'Só a barra, sem anilha';
  let r = (kg - 20) / 2; const l = []; for (const p of ANILHAS) while (r >= p - .001) { l.push(p); r -= p; }
  return `Barra 20 kg. Por lado:\n${r > .01 ? fmt((kg - 20) / 2) : l.map(p => fmt(p)).join(' + ')} kg`;
}

// ---------- começar, continuar, trocar
let doeuHoje = {}; // o que doeu e foi pulado hoje continua pulado se o treino for aberto de novo
function criar(id) {
  const t = treinoDe(id), agora = Date.now();
  S.treino = { id, inicio: agora, i: 0, feitas: {}, carga: {}, reps: {}, extra: {}, fase: t.etapas ? 'cardio' : 'serie', soma: 0, desde: agora, molde: MU.molde(t), ...(doeuHoje.dia === iso(agora) ? { dor: [...doeuHoje.ids], pulou: Object.fromEntries(doeuHoje.ids.map(x => [x, 1])) } : {}) };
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
const xis = () => `<button class="icone" ${S.treino ? 'data-a="fechaTreino" aria-label="Sair ou terminar o treino"' : 'data-a="aba" data-v="inicio" aria-label="Voltar"'}>${ic('x')}</button>`;
acoes.fechaTreino = () => abrir('Sair do treino?', `<p class="fraco">O que você fez fica guardado.</p><button class="grande" data-f="deixa">Continuar depois</button><button class="contorno" data-f="fim">Terminar agora</button>`, { deixa() { fechar(); MU.aba('inicio'); }, fim: () => acoes.resumo() });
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
  const ant = anterior(e.id), kg = e.varia?.[0][1] || (ant?.[0] ?? e.combinado), n = (v, txt) => `<p><b>${v}</b>${txt}</p>`;
  return { fase: 'previa', cheio: true, sobre: alto(l, i, e.nome, () => 0), palco: { ex: e.id, kg, pisca: true, como: true }, html: `
    <section class="painel">${junto(e, l)}<div class="trio${e.varia?.length > 4 ? ' muitas' : ''}">${doBloco(e) ? n(e.amrap || e.emom, 'min') : n(e.series, e.series === 1 ? 'série' : 'séries')}${e.falha ? n('Até', 'falhar') : n(e.varia ? e.varia.map(x => x[0]).join('/') : e.ate ? `${e.reps}–${e.ate}` : e.reps, vezes(e, e.ate || e.reps))}${e.tipo === 'corpo' || !kg ? '' : n(e.varia?.some(x => x[1] !== e.varia[0][1]) ? e.varia.map(x => x[1] ? fmt(x[1]) : '–').join('/') : fmt(kg), 'kg')}</div>${MU.tempo.modo(e)}${pede(e)}${evitado(e) ? `<p class="pede dor">${ic('alerta')}<span>Seu personal pediu para evitar.</span></p>` : ''}</section>`, rodape: comecar };
}
// o que fez neste exercício da última vez, para comparar na hora
const antes = e => { const l = MU.ultimaVez(e.id)?.filter(x => !!x[2] === porSegundos(e)); if (!l?.length) return ''; const m = Math.max(...l.map(x => x[0])), k = l.filter(x => x[0] === m).map(x => x[1]), r = Math.max(...k); return e.tipo === 'corpo' ? contagem(e, r) : `${fmt(m)} kg × ${r}${unDe(e).curto}`; };
// exercícios alternados: em que ponto da volta está e o que vem logo depois
const junto = (e, l) => { if (e.junto.length < 2) return ''; if (doBloco(e)) return `<p class="junto">${ic('volta')}<span>${e.amrap ? 'Máximo de voltas' : 'A cada minuto'}</span></p>`; const d = S.treino ? falta(e) && daVolta(e, 1) : e.junto[e.junto.indexOf(e) + 1]; return `<p class="junto">${ic('volta')}<b>${e.junto.indexOf(e) + 1}/${e.junto.length}</b><span>${d ? `depois, ${minuscula(d.nome)}` : 'depois, descanso'}</span></p>`; };
// o que o personal escreveu para este exercício
const pede = e => e.nota ? `<p class="pede">${ic('conversa')}<span>${esc(e.nota)}</span></p>` : '';
const sentiu = e => { const x = (S.treino?.dor || []).filter(i => EX[i]).reverse().find(i => i === e.id || EX[i].mus.some(m => e.mus.includes(m))); return x ? `<p class="pede dor">${ic('alerta')}<span>${x === e.id ? 'Você sentiu dor aqui.' : `Doeu em ${EX[x].nome}.`} Se doer, pare.</span></p>` : ''; };
function exercicio() {
  const T = S.treino, l = itens(), k = naTela(), e = l[k], f = feitas(e), n = f.length, kg = cargaDe(e), resta = pendente(l), ha = falta(e);
  if (doBloco(e)) return telaBloco(l, k, e, resta);
  const bolas = Array.from({ length: alvo(e) }, (_, i) => f[i]
    ? `<li><button class="feita" data-a="corrigir" data-v="${i}" aria-label="Série ${i + 1} feita: ${serieTxt(e, f[i])}. Tocar para corrigir">${ic('visto')}</button></li>`
    : `<li><span class="${i === n ? 'agora' : ''}"${i === n ? ' aria-current="step"' : ''}>${i + 1}</span></li>`).join('');
  const conta = (id, nome, dito, v, modo, d) => `<div class="conta ${id}"><label for="${id}"><span class="so-voz">${dito}: </span>${nome}</label><input id="${id}" data-c="${id}" inputmode="${modo}" autocomplete="off" value="${v}">${d}<div><button data-a="${id}" data-v="-1" aria-label="Diminuir ${dito}">−</button><button data-a="${id}" data-v="1" aria-label="Aumentar ${dito}">+</button></div></div>`;
  return { fase: 'serie', cheio: true, sobre: alto(l, k, e.nome, progresso), palco: { ex: e.id, kg, pisca: true, como: true }, html: `
    <section class="painel sessao">
      ${ha ? junto(e, l) : ''}
      ${ha && MU.tempo.contando(e) ? MU.tempo.painel(e) : ha ? `<div class="contas${e.tipo === 'corpo' ? ' uma' : ''}">${e.tipo === 'corpo' ? '' : conta('kg', 'kg', 'carga em quilos', fmt(kg), 'decimal', `<p class="dica" id="anilhas">${dica(e, kg)}</p>`)}${conta('reps', vezes(e), unDe(e).mais, repsDe(e), 'numeric', e.falha || e.ate ? `<p class="dica">${e.falha ? 'até falhar' : `${e.reps} a ${e.ate}`}</p>` : e.varia ? `<p class="dica">${e.varia.map((x, i) => i === Math.min(n, e.varia.length - 1) ? `<b>${x[0]}</b>` : x[0]).join(' · ')}</p>` : '')}</div>${evitado(e) ? `<p class="pede dor">${ic('alerta')}<span>Seu personal pediu para evitar</span><button class="link" data-a="pulaEvitado">Pular</button></p>` : ''}${sentiu(e)}${MU.tempo.modo(e)}${pede(e)}` : `<p class="pronto">${ic('visto')}Completo</p>`}
      <ol class="series" aria-label="Séries">${bolas}${ha ? '' : `<li><button class="mais" data-a="mais" aria-label="Fazer mais uma série">+</button></li>`}</ol>
      <div class="outros da-serie">${antes(e) ? `<p>Última vez<b>${antes(e)}</b></p>` : ''}${ha && e.tipo !== 'corpo' && !n && !MU.tempo.contando(e) && cargaDe(e) && (!antes(e) || voltou()) ? '<p>Pesado? Toque no −</p>' : ''}${ha ? `<button data-a="ocupado">${ic('relogio')}Ocupado</button>` : ''}${e.link ? `<a href="${e.link}" target="_blank" rel="noopener noreferrer">${ic('toca')}Vídeo</a>` : ''}<button data-a="dizer">${ic('conversa')}Recado</button></div>
    </section>`,
    rodape: ha ? MU.tempo.rodape(e, n, alvo(e)) || `<button class="grande fiz" data-a="concluir" aria-label="Fiz a série ${n + 1} de ${alvo(e)}">${ic('visto')}Fiz</button>` : resta === undefined ? '<button class="grande fiz" data-a="resumo">Terminar</button>' : `<button class="grande fiz" data-a="pular" data-v="${resta}" aria-label="Próximo: ${minuscula(l[resta].nome)}">Próximo${ic('seta')}</button>` };
}
// a última série feita, com o jeito de corrigir sem sair do descanso
const ultima = () => { const T = S.treino, e = T.ult && itens().find(x => x.id === T.ult), f = e && feitas(e); return f?.length ? `<button class="ultima" data-a="corrigir" data-v="${f.length - 1}:${e.id}">${ic('visto')}<span>Feito: <b>${serieTxt(e, f[f.length - 1])}</b></span><i>Corrigir</i></button>` : ''; };
function descanso() {
  const T = S.treino, l = itens(), e = l[T.i], n = feitas(e).length, seg = Math.max(0, Math.ceil((T.ate - Date.now()) / 1000));
  return { fase: 'descanso', cor: true, sobre: alto(l, T.i, 'Descanso', progresso), html: `
    <section class="pausa"><p class="relogio" id="relogio" role="timer">${relogio(seg)}</p>
      <div class="trilho"><i id="trilho" style="transform:scaleX(${lim(seg / T.total, 0, 1)})"></i></div>
      <div class="dupla"><button class="contorno" data-a="tempo" data-v="-15">−15 s</button><button class="contorno" data-a="tempo" data-v="15">+15 s</button></div>
      <div class="proxima"><span class="retrato-treino" aria-hidden="true" data-boneco="${e.mus.join()}" data-exercicio="${e.id}" data-kg="${cargaDe(e) || 0}"></span><p><b>${e.nome}</b>${n + 1}ª de ${alvo(e)}${e.tipo !== 'corpo' && cargaDe(e) ? ` · ${fmt(cargaDe(e))} kg` : ''}</p></div>${ultima()}${T.recorde ? `<p class="subiu recorde">${ic('sobe')}<span><b>Recorde</b> · +${fmt(T.recorde)} kg</span></p>` : ''}<p class="resta">${faltaTudo() ? `Falta${faltaTudo() > 1 ? 'm' : ''} ${quantos(faltaTudo(), 'série', 'séries')}, uns ${restaMin()} min` : ''}</p></section>`,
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
    const T = S.treino, i = T?.i, olhava = vendo, a0 = fila[T ? naTela() : vendo ?? 0]; let j = (T ? naTela() : vendo ?? 0) + d;
    if (T && a0 && doBloco(a0)) while (fila[j]?.junto?.[0]?.id === a0.junto[0].id) j += d; // o circuito do relógio é uma tela só
    if (j < 0 || j >= fila.length) return null;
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
    rodape: `<div class="par"><button class="grande fiz" data-a="parar">Terminar</button><button class="contorno alta curta" data-a="pausar" aria-label="${T.parado ? 'Continuar' : 'Pausar'}">${ic(T.parado ? 'toca' : 'pausa', T.parado ? 'cheio' : '')}</button></div>` };
}
acoes.pausar = () => { const T = S.treino; if (T.parado) { T.parado = false; T.desde = Date.now(); } else { T.soma = andou(); T.parado = true; } desenhar(); };

// ---------- fim: a festa, os números e três carinhas
const ROSTOS = ['rosto1', 'rosto2', 'rosto3'];
let festejou = 0, contando = 0; // contando: o recado para o personal está aberto
// o que mudou na carga: contra a última vez; no primeiro treino, contra o combinado na ficha. Até três linhas, recorde primeiro
const mudancas = l => l.map(e => {
  const f = feitas(e); if (e.tipo === 'corpo' || !f.length) return null;
  const maior = s => Math.max(...s.map(x => x[0])), agora = maior(f), u = MU.ultimaVez(e.id);
  const naFicha = e.varia ? Math.max(...e.varia.map(x => x[1])) : e.combinado;
  if (!u?.length) return naFicha && agora > naFicha ? { e, d: agora - naFicha, txt: `<b>${fmt(naFicha)} kg</b> na ficha, você fez <b>${fmt(agora)}</b>` } : null;
  const d = agora - maior(u), rec = agora > maior(S.historico.flatMap(h => (h.ex?.[e.id] || []).filter(Boolean)));
  return d > 0 && maior(u) ? { e, d, rec, txt: `<b>${d > 0 ? '+' : '−'}${fmt(Math.abs(d))} kg</b>${rec ? ' · Recorde' : ''}` } : null;
}).filter(Boolean).sort((a, b) => !!b.rec - !!a.rec || Math.abs(b.d) - Math.abs(a.d)).slice(0, 3);
const jaFez = id => S.historico.flatMap(h => (h.ex?.[id] || []).filter(Boolean)).map(x => x[0]);
const voltou = () => { const u = MU.feitos().find(h => h.data !== S.treino?.inicio); return !!u && MU.distancia(u.data) >= 14; };
const semanaCheia = id => { const l = MU.semana().filter(d => d.treino); return l.length > 1 && l.every(d => d.feito && !d.feito.falta || d.hoje && d.treino.id === id); };
const fogos = () => { // só no treino inteiro, uma vez, e nunca para quem pediu menos movimento
  const c = document.createElement('div'); c.className = 'fogos'; c.setAttribute('aria-hidden', 'true'); app.append(c);
  for (let i = 0; i < 26; i++) { const p = document.createElement('i'), a = Math.PI * (1.1 + .8 * Math.random()), f = 130 + 170 * Math.random(), x = Math.cos(a) * f, y = Math.sin(a) * f; p.style.left = '50%'; p.style.top = '34%'; if (i % 3) p.className = i % 3 === 1 ? 'claro' : 'redondo'; c.append(p);
    p.animate([{ transform: 'translate(0,0) rotate(0) scale(.6)', opacity: 1, easing: 'cubic-bezier(.16,1,.3,1)' }, { transform: `translate(${x}px,${y}px) rotate(${200 * Math.random()}deg) scale(1)`, opacity: 1, offset: .45, easing: 'cubic-bezier(.45,0,.75,.6)' }, { transform: `translate(${x * 1.25}px,${y + 260}px) rotate(${420 * Math.random()}deg) scale(.9)`, opacity: 0 }], { duration: 1200 + 500 * Math.random(), fill: 'both' }); }
  setTimeout(() => c.remove(), 1800);
};
function fim() {
  const T = S.treino, t = treinoDe(T.id), c = contas(), l = itens(), faltam = t.etapas ? 0 : faltaTudo(), vazio = !t.etapas && !c.series, g = !vazio && !t.etapas ? mudancas(l) : [], n = (v, txt, dito = '') => `<p${dito ? ` aria-label="${dito}"` : ''}><b>${v}</b>${txt}</p>`;
  const curto = t.etapas && faltaTudo() > 0, ganhou = vazio ? null : MU.conquistas.nova({ data: T.inicio, id: T.id, ex: T.feitas, ...(faltam || curto ? { falta: 1 } : {}) });
  return { fase: 'fim', cor: !vazio, cheio: true, sobre: `<div class="festa"><h1 class="letra" id="festa" tabindex="-1">${vazio ? 'Nada feito' : faltam || curto ? 'Valeu!' : 'Feito!'}</h1></div>`, palco: { mus: vazio ? [] : MU.musculosDe(t), legenda: '', perto: 74 }, html: `
    <section class="painel fim">${vazio ? '<p class="fraco meio">Marque uma série para salvar o treino.</p>' : `<div class="trio">${n(T.min, 'min')}${c.kg ? n(fmt(c.kg, 0), 'kg') : c.reps ? n(c.reps, 'vezes') : ''}${c.series ? n(faltam ? `${c.series}/${c.series + faltam}` : c.series, c.series === 1 && !faltam ? 'série' : 'séries', faltam ? `${c.series} de ${quantos(c.series + faltam, 'série', 'séries')}` : '') : ''}</div>${faltam && !t.etapas ? MU.faltouHtml(l.filter(falta).map(e => [e.nome, falta(e)]), faltam) : ''}${voltasTxt({ circ: listaCirc() })}${g.map(x => `<p class="subiu">${x.d > 0 ? ic('sobe') : ''}<span>${esc(x.e.nome)}: ${x.txt}</span></p>`).join('')}${ganhou && !curto ? `<p class="subiu ganhou">${ganhou.selo}<span>Conquista<b>${ganhou.nome}</b></span></p>` : ''}${voltou() ? '<p class="subiu"><span>Que bom que você voltou</span></p>' : !faltam && !curto && semanaCheia(T.id) ? `<p class="subiu">${ic('visto')}<span><b>Semana completa</b></span></p>` : ''}
      <div class="rostos" role="group" aria-label="Como foi o treino?">${HUMOR.map((h, i) => `<button data-a="humor" data-v="${h}" aria-pressed="${T.humor === h}">${ic(ROSTOS[i])}${h}</button>`).join('')}</div>
      ${contando === T.inicio || T.obs ? `<textarea id="t-obs" rows="2" maxlength="300" aria-label="Recado para o seu personal" placeholder="Ex.: senti o ombro">${esc(T.obs || '')}</textarea>` : ''}`}
      <div class="outros">${vazio || contando === T.inicio || T.obs ? '' : `<button data-a="recado">${ic('conversa')}Recado</button>`}${vazio || faltam || curto ? `<button data-a="retomar">${ic('voltar')}${vazio ? 'Voltar' : 'Fazer o resto'}</button>` : ''}${vazio && T.obs ? `<button data-a="salvar">${ic('conversa')}Enviar o recado</button>` : ''}</div><button class="link apaga-treino" data-a="descartar">Não guardar</button></section>`,
    rodape: vazio ? '<button class="grande fiz" data-a="retomar">Continuar treino</button>' : `<div class="par"><button class="grande fiz" data-a="salvar">Pronto</button><button class="contorno alta posta" data-a="salvar" data-v="postar" aria-label="Salvar e fazer a imagem para postar">${ic('imagem')}<span>Postar</span></button></div>`,
    depois() {
      MU.marca.cabe($('festa'), 88, 36); const c = $('t-obs'); let r; if (c) c.oninput = () => { T.obs = c.value; clearTimeout(r); r = setTimeout(MU.guardar, 400); };
      if (festejou !== T.inicio && !vazio) { festejou = T.inicio; if (!matchMedia('(prefers-reduced-motion:reduce)').matches) $('festa').animate([{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'scale(1.03)', offset: .6 }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)' }), !faltam && !curto && fogos(); }
    } };
}
// quanto ficou por fazer: séries na musculação, minutos no cardio. Um minuto a menos no cardio é só arredondamento
const faltaTudo = () => { const T = S.treino, t = treinoDe(T.id); if (!t.etapas) return itens().reduce((s, e) => s + falta(e), 0); const n = t.etapas.reduce((s, x) => s + x[1], 0) - (T.fase === 'fim' ? T.min : Math.round(andou() / 60000)); return n > 1 ? n : 0; };
acoes.parar = () => {
  const n = faltaTudo(), t = treinoDe(S.treino.id); if (!n || !t.etapas && !contas().series) return acoes.resumo();
  const quais = t.etapas ? [] : itens().filter(e => falta(e)).map(e => e.nome), l = quais.length > 3 ? `${quais.slice(0, 2).join(', ')} e mais ${quais.length - 2}` : quais.join(quais.length === 2 ? ' e ' : ', ');
  abrir(t.etapas ? `Faltam ${n} min` : `${n > 1 ? 'Faltam' : 'Falta'} ${quantos(n, 'série', 'séries')}`, `${l ? `<p>${l}.</p>` : ''}<div class="dupla"><button class="contorno" data-f="sim">Terminar assim</button><button class="grande" data-f="fechar">Continuar</button></div>`, { sim: acoes.resumo });
};
const restaMin = () => Math.max(1, Math.round(itens().reduce((s, e) => s + falta(e) * ((e.un === 'min' ? e.reps * 60 : e.un === 'seg' ? e.reps : 45) + (e.junto[e.junto.length - 1] === e ? e.descanso : 10)), 0) / 60));
// aparelho ocupado: faz a reserva que o personal deixou, ou deixa este para depois
acoes.ocupado = () => {
  const e = atual(), l = itens(), i = S.treino.i, outro = [...l.keys()].map(k => (i + 1 + k) % l.length).find(k => k !== i && quer(l[k]) && !e.junto.includes(l[k])), nova = !feitas(e).length && EX[e.reserva];
  abrir('Aparelho ocupado?', `${nova ? `<button class="grande" data-f="troca">Fazer ${minuscula(nova.nome)}</button>` : ''}${outro === undefined ? '' : `<button class="${nova ? 'contorno' : 'grande'}" data-f="depois">Deixar para depois</button><p class="nota">Agora: ${minuscula(l[outro].nome)}.</p>`}${e.de && !feitas(e).length ? `<button class="contorno" data-f="volta">Voltar para ${minuscula(EX[e.de].nome)}</button>` : ''}${nova ? '' : `<button class="contorno" data-f="pede">Pedir troca</button>`}<button class="link so" data-f="pula">Pular este exercício</button>`, {
    pula() { pulaEste(e); },
    pede() { anota(`${e.nome}: aparelho ocupado, pode me dar uma troca?`); fechar(); desenhar(); avisar('Pedido vai junto com o treino', true); },
    troca() { (S.treino.troca ||= {})[e.id] = e.reserva; fechar(); desenhar({ foco: true }); },
    volta() { delete S.treino.troca[e.de]; fechar(); desenhar({ foco: true }); },
    depois() { (S.treino.depois ||= {})[e.id] = 1; acoes.pular(outro); }
  });
};
// o WhatsApp do personal já com o começo da conversa escrito
const zapDe = (classe, miolo, e, rotulo) => MU.zap(classe, miolo, rotulo).replace(/(href="https:\/\/wa\.me\/\d+)"/, (_, u) => `${u}?text=${encodeURIComponent(`Oi! Sobre ${/^\S+(a|ão)\b/i.test(e.nome) ? 'a' : 'o'} ${e.nome} do meu treino de hoje: `)}"`);
// não faz este hoje: vai para o próximo que falta, ou termina se era o último
function pulaEste(e) { const T = S.treino, l = itens(); T.i = naTela(); (T.pulou ||= {})[e.id] = 1; const p = pendente(l); return p === undefined ? acoes.resumo() : acoes.pular(p); }
// depois de "Senti dor": avisa claro que foi anotado e deixa a pessoa decidir
function doeu(e) {
  const desde = Date.now(), vale = () => Date.now() - desde > 400; // o segundo toque de um toque duplo não escolhe nada
  abrir('Anotado. Seu personal vai ver.', `<p class="fraco">${e.nome}</p><button class="grande" data-f="pula">Pular este exercício</button>${zapDe('contorno', 'Falar com o personal', e)}<button class="contorno" data-f="segue">Seguir</button>`, {
    pula() { if (!vale()) return; const dia = iso(Date.now()); doeuHoje = { dia, ids: [...new Set([...(doeuHoje.dia === dia ? doeuHoje.ids : []), e.id])] }; pulaEste(e); },
    segue() { if (vale()) { fechar(); desenhar(); } }
  });
}
// um recado no meio do treino: fica guardado e vai junto com ele
const anota = (nova, tira) => { const T = S.treino, antes = (T.obs || '').trim().split('\n').filter(x => x && x !== tira && x !== nova); T.obs = [...antes, nova].join('\n').slice(-300); MU.guardar(); };
// depois de "Senti dor": onde foi. Já fica anotado antes de responder; a resposta só completa
const ONDE = ['Ombro', 'Costas', 'Lombar', 'Quadril', 'Joelho', 'Outro'];
function ondeDoeu(e) {
  const T = S.treino, base = `${e.nome}: senti dor`, desde = Date.now();
  abrir('Onde doeu?', `<div class="escolhas">${ONDE.map(x => `<button data-f="onde" data-v="${x}">${x}</button>`).join('')}</div>`, { onde(v) { if (Date.now() - desde < 400) return; (T.onde ||= {})[e.id] = v; anota(v === 'Outro' ? base : `${base} (${minuscula(v)})`, base); doeu(e); } });
}
acoes.dizer = () => {
  const e = atual(), T = S.treino, guarda = txt => { txt = txt.trim(); if (!txt) return $('d-txt').focus(); anota(`${e.nome}: ${minuscula(txt)}`); if (txt === 'Senti dor') { T.dor = [...(T.dor || []).filter(x => x !== e.id), e.id]; MU.guardar(); return ondeDoeu(e); } fechar(); desenhar(); avisar(txt === 'Muito pesado' && e.tipo !== 'corpo' ? 'Anotado. Para baixar a carga, toque no −' : 'Vai junto com o treino', true); };
  abrir('Recado', `<div class="escolhas">${['Senti dor', 'Muito pesado', 'Muito leve', 'Não entendi'].map(x => `<button data-f="diz" data-v="${x}">${x}</button>`).join('')}</div><label class="campo">Ou escreva<input id="d-txt" maxlength="160" autocomplete="off" enterkeyhint="done"></label><p class="nota">Vai para o seu personal quando o treino acabar.</p><div class="dupla">${zapDe('contorno', `${ic('conversa')}WhatsApp`, e, 'Mandar agora pelo WhatsApp')}<button class="grande" data-f="manda">Guardar</button></div>`, { diz: v => { if (v !== 'Não entendi') return guarda(v); const c = $('d-txt'); c.value = `${v} `; c.focus(); c.dispatchEvent(new Event('input')); }, manda: () => guarda($('d-txt').value) }); // "Não entendi" pede o resto da frase
  const z = folha.querySelector('a[href*="wa.me"]'), base = z?.href; if (z) $('d-txt').oninput = ev => { z.href = base + encodeURIComponent(ev.target.value.trim()); };
};
acoes.recado = () => { contando = S.treino.inicio; desenhar(); $('t-obs')?.focus(); };
acoes.resumo = () => { if (S.treino.b) fechaBloco(); const T = S.treino, t = treinoDe(T.id), ms = t.etapas ? andou() : Date.now() - T.inicio; if (t.etapas) { T.soma = ms; T.parado = true; } T.min = lim(Math.round(ms / 60000), 1, 600); T.fase = 'fim'; if (folha.open) fechar(); desenhar({ sentido: 1, foco: true }); };
acoes.humor = h => { S.treino.humor = S.treino.humor === h ? '' : h; desenhar(); };
acoes.retomar = () => { const T = S.treino; T.pulou = Object.fromEntries((T.dor || []).filter(id => T.pulou?.[id]).map(id => [id, 1])); if (treinoDe(T.id).etapas) { T.fase = 'cardio'; T.parado = false; T.desde = Date.now(); } else { T.fase = 'serie'; T.i = pendente(itens()) ?? T.i; } desenhar({ sentido: -1, foco: true }); };
acoes.salvar = v => { const T = S.treino, h = { data: T.inicio, id: T.id, min: T.min, ex: T.feitas }; if (T.humor) h.humor = T.humor; if (T.circ) h.circ = listaCirc(); if (T.dor?.length) h.dor = T.dor.map(id => [id, T.onde?.[id] || '']); const obs = (T.obs || '').trim().slice(0, 300); if (obs) h.obs = obs; const f = faltaTudo(); if (!treinoDe(T.id)?.etapas && !contas().series) { h.ex = {}; h.min = 0; h.aviso = 1; } else if (f) h.falta = f; registrar(h); if (h.aviso) { S.treino = null; vendo = null; MU.aba('inicio'); return avisar('Recado guardado para o seu personal'); } S.treino = null; vendo = null; if (v !== 'postar') return MU.aba('inicio'); S.pilha = ['inicio']; MU.ir(`postar:${h.data}`); };
acoes.descartar = () => abrir('Não guardar este treino?', '<p class="fraco">Some do seu histórico.</p><div class="dupla"><button class="contorno perigo" data-f="sim">Não guardar</button><button class="grande" data-f="fechar">Guardar</button></div>', { sim() { S.treino = null; fechar(); MU.aba('inicio'); avisar('Treino não guardado'); } });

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
  const kg = cargaDe(e), ref = Math.max(0, e.combinado || 0, ...(e.varia || []).map(x => x[1]), ...(MU.ultimaVez(e.id) || []).map(x => x[0])), chave = `${e.id}:${kg}`; // mais que o dobro do de sempre: pode ser dedo errado
  if (e.tipo !== 'corpo' && ref && kg > ref * 2 && kg - ref >= 10 && !T.certo?.includes(chave)) return abrir(`${fmt(kg)} kg, é isso mesmo?`, `<p class="fraco">${e.nome}</p><div class="dupla"><button class="contorno" data-f="corrige">Corrigir</button><button class="grande" data-f="sim">Sim</button></div>`, { sim() { (T.certo ||= []).push(chave); fechar(); acoes.concluir(); }, corrige() { fechar(); $('kg')?.focus(); $('kg')?.select(); } });
  delete T.depois?.[e.id]; delete T.pulou?.[e.id];
  T.feitas[e.id] = [...feitas(e), [kg, repsDe(e), ...(porSegundos(e) ? [1] : [])]]; delete T.reps[e.id]; if (e.varia) delete T.carga[e.id]; T.ult = e.id; const ja = e.tipo === 'corpo' ? [] : jaFez(e.id), sobe = ja.length ? kg - Math.max(...ja, ...feitas(e).slice(0, -1).map(x => x[0])) : 0; T.recorde = sobe > 0 ? sobe : 0; parou = Date.now();
  const p = pendente(l); if (p === undefined) return acoes.resumo();
  T.i = p; const volta = daVolta(e) === l[p], pausa = !volta ? e.descanso : MU.tempo.conduz(e) ? 0 : e.pausa; // no meio da volta, só a troca que o personal pediu
  if (volta && !pausa) { T.fase = 'serie'; return desenhar({ sentido: 1, foco: true }); }
  T.ate = Date.now() + pausa * 1000; T.total = pausa; T.fase = 'descanso'; desenhar({ foco: true });
};
acoes.pular = i => { vendo = null; if (!S.treino) { vendo = +i; fechar(); desenhar({ sentido: 1, foco: true }); return; } S.treino.i = +i; S.treino.fase = 'serie'; if (folha.open) fechar(); desenhar({ sentido: 1, foco: true }); };
acoes.mais = () => { const T = S.treino, e = atual(); T.extra[e.id] = feitas(e).length + 1 - e.series; desenhar(); };
let parou = 0; // Fiz e Pular ficam no mesmo lugar: o segundo toque de um toque duplo não pula o descanso
acoes.pularDescanso = (v, b) => { if (b && Date.now() - parou < 900) return; S.treino.fase = 'serie'; desenhar({ foco: true }); };
acoes.tempo = v => { const T = S.treino; T.ate = Math.max(Date.now(), T.ate + v * 1000); T.total = Math.max(T.total, (T.ate - Date.now()) / 1000); contar(); MU.guardar(); };
// quem pode ficar preso embaixo da barra lê antes como sair dela
const comSeguro = e => { const h = MU.meusEx.comoFazer(e), s = EX[e.id]?.seguro; return !s || h.includes('class="seguro"') ? h : `<p class="seguro"><b>Segurança</b>${s}</p>${h}`; };
acoes.como = () => { const e = S.treino ? atual() : itensDe(MU.hoje().t)[vendo ?? 0]; abrir(e.nome, `${MU.musculos(e)}${comSeguro(e)}<p class="nota">Se sentir dor, pare e fale com seu personal.</p>`); };
acoes.corrigir = v => {
  const [i, id] = `${v}`.split(':'), e = itens().find(x => x.id === id) || atual(), s = feitas(e)[i]; if (!s) return;
  abrir(`Série ${+i + 1}`, `<p class="fraco">${e.nome}</p><div class="dois">${e.tipo === 'corpo' ? '' : `<label class="campo">Carga, em kg<input id="c-kg" inputmode="decimal" autocomplete="off" value="${fmt(s[0])}"></label>`}<label class="campo">${maiuscula(unDe(e).mais)}<input id="c-r" inputmode="numeric" autocomplete="off" value="${s[1]}"></label></div><button class="grande" data-f="ok">Salvar</button><button class="link perigo so" data-f="tirar">Apagar esta série</button>`, {
    ok() { const kg = e.tipo === 'corpo' ? 0 : numero('c-kg', 0, 500, .25) ?? s[0]; if (kg !== s[0] && cargaDe(e) === s[0]) S.treino.carga[e.id] = kg; feitas(e)[i] = [kg, numero('c-r', 1, unDe(e).max) ?? s[1], ...(s[2] ? [1] : [])]; // a feita por tempo continua sendo por tempo
      fechar(); desenhar(); avisar('Série corrigida'); },
    tirar() { S.treino.feitas[e.id] = feitas(e).filter((_, k) => k !== +i); if (S.treino.extra[e.id]) S.treino.extra[e.id]--; fechar(); desenhar(); avisar('Série apagada'); }
  });
};
acoes.lista = () => {
  const T = S.treino, t = T ? treinoDe(T.id) : MU.hoje().t, l = T ? itens() : itensDe(t), i = T ? naTela() : vendo ?? 0;
  const estado = (e, k) => T && !falta(e) ? `<span class="ok">${ic('visto')}Feito</span>` : k === i ? '<span class="selo">Aqui</span>' : T && (pulado(e) || T.depois?.[e.id]) ? `<span class="selo adiado">${pulado(e) ? 'Pulado' : 'Ficou para depois'}</span>` : ic('seta');
  abrir(t.nome, `<ol class="lista">${MU.porJunto(l, (e, k) => `<li><button class="linha${k === i ? ' hoje' : ''}" data-f="vai" data-v="${k}"><span class="foto">${window.CORPO.recorte(e.mus, e.mus2)}</span><span class="txt"><b>${e.nome}</b><small>${T && !doBloco(e) ? `${feitas(e).length} de ${quantos(alvo(e), 'série', 'séries')}` : T && blocoFeito(e) ? quantos(blocoFeito(e).n, 'volta', 'voltas') : seriesTxt(e)}</small></span><span class="fim">${estado(e, k)}</span></button></li>`, MU.topoJunto)}</ol>${T ? `<div class="base">${l[i] && falta(l[i]) ? `<button class="contorno" data-f="pula">Pular ${minuscula(l[i].nome)}</button>` : ''}<button class="contorno" data-f="fim">Terminar treino agora</button></div>` : ''}`, { vai: acoes.pular, fim: acoes.parar, pula() { pulaEste(l[i]); } });
};

// ---------- máximo de voltas (AMRAP) e a cada minuto (EMOM). Tudo pela hora marcada e guardado no treino: fechar o app no meio não perde nada
const grupoDe = id => itens().find(e => e.junto[0].id === id)?.junto;
const listaCirc = () => Object.entries(S.treino.circ || {}).map(([id, c]) => [id, c.n, c.em, c.min]);
const voltasTxt = h => (h.circ || []).map(([, n, em, min]) => `<p class="subiu">${ic('volta')}<span>${em ? 'A cada minuto' : 'Máximo de voltas'}: <b>${em ? `${n} de ${min} min` : `${quantos(n, 'volta', 'voltas')} em ${min} min`}</b></span></p>`).join('');
MU.voltasTxt = voltasTxt;
function telaBloco(l, k, e, resta) {
  const T = S.treino, g = e.junto, b = T.b?.id === g[0].id ? T.b : null, c = blocoFeito(e), em = !!e.emom, min = e.amrap || e.emom, seg = b && !b.fim ? Math.max(0, Math.ceil((b.ate - Date.now()) / 1000)) : min * 60;
  const lista = `<ul class="lista curta circ">${g.map(x => `<li><b>${x.nome}${evitado(x) ? pulado(x) ? '<small class="evite">Pulado</small>' : `<small class="evite">${ic('alerta')}Seu personal pediu para evitar <button class="link" data-a="blocoSem" data-v="${x.id}">Pular</button></small>` : ''}</b><span class="num">${x.un ? contagem(x, x.reps) : `${x.reps}×`}${x.tipo !== 'corpo' && cargaDe(x) ? ` · ${fmt(cargaDe(x))} kg` : ''}</span></li>`).join('')}</ul>`;
  const passo = (v, n, dito) => `<button class="contorno" data-a="blocoMais" data-v="${v}" aria-label="${dito}">${n}</button>`;
  const meio = c ? `<p class="pronto">${ic('visto')}${em ? `${c.n} de ${min} min` : quantos(c.n, 'volta', 'voltas')}</p><button class="link so" data-a="blocoCorrige">Corrigir</button>`
    : b?.fim ? `<p class="etapa">Tempo!</p><div class="voltas">${passo(-1, '−', 'Tirar uma')}<p><b>${b.voltas}</b>${em ? 'minutos feitos' : b.voltas === 1 ? 'volta' : 'voltas'}</p>${passo(1, '+', 'Somar uma')}</div>`
    : `<p class="etapa">${em ? b ? `Minuto ${b.m + 1} de ${min}` : `A cada minuto, ${min} min` : b ? 'Máximo de voltas' : `Máximo de voltas, ${min} min`}</p><p class="relogio" id="bloco-t" role="timer">${relogio(b && em ? seg % 60 || 60 : seg)}</p>`;
  const fora = !b && !c ? `<button data-a="blocoPula">Pular</button>` : b && !b.fim && !em ? `<button data-a="blocoMais" data-v="-1">Tirar uma volta</button><button data-a="blocoPara">Terminar</button>` : '';
  return { fase: 'serie', cheio: true, sobre: alto(l, k, 'Circuito', progresso), palco: { ex: e.id, kg: cargaDe(e), pisca: true, como: true }, html: `<section class="painel sessao bloco-t">${meio}${lista}<div class="outros da-serie">${fora}<button data-a="dizer">${ic('conversa')}Recado</button></div></section>`,
    rodape: c ? resta === undefined ? '<button class="grande fiz" data-a="resumo">Terminar</button>' : `<button class="grande fiz" data-a="pular" data-v="${resta}">Próximo${ic('seta')}</button>`
      : !b ? `<button class="grande fiz" data-a="blocoVai">${ic('toca', 'cheio')}Começar</button>` : b.fim ? '<button class="grande fiz" data-a="blocoSalva">Salvar</button>' : em ? '<button class="grande" data-a="blocoPara">Parar</button>' : `<button class="grande fiz volta-mais" data-a="blocoMais" data-v="1" aria-label="Mais uma volta. Voltas: ${b.voltas}"><b>${b.voltas}</b><span>+1 volta</span></button>` };
}
acoes.blocoVai = () => { const T = S.treino, e = atual(), min = e.amrap || e.emom; if (T.b && T.b.id !== e.junto[0].id) return avisar('Termine o outro circuito antes'); ligarAudio(); T.i = naTela(); vendo = null; T.fase = 'serie'; const ini = Date.now(); T.b = { id: e.junto[0].id, em: e.emom ? 1 : 0, min, ini, ate: ini + min * 60000, m: 0, voltas: 0 }; bip(); MU.guardar(); desenhar(); };
let tocou = 0;
acoes.blocoMais = v => { const b = S.treino.b; if (!b || Date.now() - tocou < 250) return; tocou = Date.now(); b.voltas = lim(b.voltas + +v, 0, b.em ? b.min : 60); if (S.config.vibrar) navigator.vibrate?.(60); MU.guardar(); desenhar(); };
acoes.blocoPara = () => { const b = S.treino.b; if (!b) return; b.fim = 1; if (b.em) b.voltas = Math.min(b.min, Math.floor((Date.now() - b.ini) / 60000)); MU.guardar(); desenhar(); };
// as voltas viram as séries de cada exercício do circuito, para o histórico e a evolução
function fechaBloco() {
  const T = S.treino, b = T.b, g = grupoDe(b.id), n = b.em && !b.fim ? b.m : b.voltas; delete T.b; if (!g || !n) return;
  for (const e of g) if (!pulado(e)) T.feitas[e.id] = Array.from({ length: n }, () => [cargaDe(e), e.reps, ...(porSegundos(e) ? [1] : [])]);
  (T.circ ||= {})[b.id] = { n, em: b.em, min: b.min };
}
acoes.blocoSalva = () => { const T = S.treino, n = T.b?.voltas; fechaBloco(); MU.guardar(); if (!n) { desenhar(); return avisar('Nenhuma volta marcada'); } const l = itens(), p = pendente(l); if (p === undefined) return acoes.resumo(); acoes.pular(p); };
acoes.blocoCorrige = () => { const T = S.treino, e = atual(), id = e.junto[0].id, c = T.circ?.[id]; if (!c) return; for (const x of e.junto) delete T.feitas[x.id]; delete T.circ[id]; T.b = { id, em: c.em, min: c.min, ini: 0, ate: 0, m: c.n, voltas: c.n, fim: 1 }; MU.guardar(); desenhar(); };
acoes.blocoPula = () => { const T = S.treino, e = atual(), l = itens(); T.i = naTela(); for (const x of e.junto) (T.pulou ||= {})[x.id] = 1; const p = pendente(l); return p === undefined ? acoes.resumo() : acoes.pular(p); };
acoes.pulaEvitado = () => pulaEste(atual());
acoes.blocoSem = id => { (S.treino.pulou ||= {})[id] = 1; MU.guardar(); desenhar(); };
// apita a cada minuto e no fim; quem ficou com o app fechado confere o número antes de salvar
function contaBloco() {
  const T = S.treino, b = T.b, agora = Date.now(), aqui = topo() === 'hoje' && $('bloco-t');
  if (agora >= b.ate) { b.fim = 1; if (b.em) b.voltas = b.min; if (agora - b.ate < 5000) bip(); MU.guardar(); if (topo() === 'hoje' && !MU.arrastando) desenhar(); else avisar('O tempo do circuito acabou'); return; }
  const m = Math.floor((agora - b.ini) / 60000);
  if (b.em && m !== b.m) { b.m = m; b.voltas = m; bip(); MU.guardar(); if (aqui && !folha.open) desenhar(); return; }
  if (aqui) { const s = Math.ceil((b.ate - agora) / 1000); $('bloco-t').textContent = relogio(b.em ? s % 60 || 60 : s); }
}

// ---------- relógio: conta pela hora marcada, então continua certo depois de a tela apagar
let etapaAntes = -1;
function contar() {
  const T = S.treino; if (!T || !S.personal) return;
  if (T.b && !T.b.fim && T.fase !== 'fim') contaBloco();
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
  if (T.b) fechaBloco(); // o circuito que ficou aberto guarda as voltas contadas
  const nome = treinoDe(T.id)?.nome, ex = Object.fromEntries(Object.entries(T.feitas || {}).filter(([, s]) => s?.some?.(Boolean))), obs = (T.obs || '').trim().slice(0, 300), vale = Object.keys(ex).length || T.fase === 'fim' || obs;
  const aviso = !Object.keys(ex).length && !treinoDe(T.id)?.etapas, falta = vale && !aviso ? faltaTudo() : 0; if (vale && (!aviso || obs)) registrar({ data: T.inicio, id: T.id, min: aviso ? 0 : T.min || 0, ex, ...(T.circ ? { circ: listaCirc() } : {}), ...(T.dor?.length ? { dor: T.dor.map(id => [id, T.onde?.[id] || '']) } : {}), ...(aviso ? { aviso: 1 } : {}), ...(falta ? { falta } : {}), ...(obs ? { obs } : {}) });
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
