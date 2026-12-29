// As telas do aluno. São quatro abas: Hoje (o boneco e o treino do dia), Ficha (um quadro por treino), Evolução e Perfil.
// O treino em si ocupa a tela toda (treino.js). As outras telas abrem a partir delas.
{
const { S, EX, TR, $, tela, fmt, esc, minuscula, maiuscula, quantos, DIAS, zero, somaDias, iso, diaMes, quando, diaLongo, treinoDe, itensDe, nomes, musculosDe, minutosDe, resumoDe, letraDe, contasDe, frase, horario, vezes, comExercicio, anterior, registrar, cargaTxt, unDe, contagem, serieTxt, seriesTxt, semana, avisos, avisar, paginas, acoes, mudou, desenhar, ir, abrir, fechar, numero, ic, treinoFeito } = MU;
const seta = ic('seta'), foto = (m, m2) => `<span class="foto">${window.CORPO.recorte(m, m2)}</span>`;
const linha = (rota, img, nome, sub, fim = seta, classe = '') => `<li><button class="linha ${classe}" data-a="ir" data-v="${rota}">${img}<span class="txt"><b>${nome}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="fim">${fim}</span></button></li>`;
const temExemplo = () => S.historico.some(h => h.exemplo) || S.pesos.some(p => p.exemplo) || S.medidas.some(m => m.exemplo);
const avisoExemplo = () => temExemplo() ? `<p class="faixa"><span>Dados de exemplo</span><button class="link" data-a="limparExemplos">Apagar</button></p>` : '';
const vazio = (icone, nome, txt) => `<section class="vazio"><span class="foto">${ic(icone)}</span><h2>${nome}</h2>${txt ? `<p class="fraco">${txt}</p>` : ''}</section>`;
const linhaFeita = h => linha(`feito:${h.data}`, foto(musculosDe(treinoFeito(h))), treinoFeito(h).nome, `${diaLongo(h.data)}, ${S.respostas[h.data]?.nova ? 'seu personal respondeu' : frase(h)}`);

const porTipo = tipo => TR.filter(t => tipo === 'semana' ? t.grupo === 'semana' : t.grupo !== 'semana');

// ---------- Hoje: o boneco grande, o nome do treino e um botão só
// o dia de hoje em poucas palavras. Serve esta tela e a do treino
function hoje() {
  const dias = semana(), d = dias.find(x => x.hoje);
  if (S.treino) { const t = treinoDe(S.treino.id); return { estado: 'andando', t, em: 'Em andamento', nome: t.nome, bt: ['aba', 'hoje', 'Continuar', 'toca'], mus: musculosDe(t), pisca: true }; }
  if (d.feito) { const t = treinoFeito(d.feito); return { estado: 'feito', t, feito: d.feito, em: `${ic('visto')}Feito`, nome: t.nome, bt: ['ir', `feito:${d.feito.data}`, 'Ver treino', ''], mais: ['ir', `postar:${d.feito.data}`, 'Postar', 'imagem'], mus: musculosDe(t) }; }
  const extra = porTipo('extra').length ? ['ir', 'extras', 'Treino extra', 'mais'] : null;
  if (d.treino) { const t = d.treino; return { estado: 'fazer', t, nome: t.nome, bt: ['comecar', t.id, 'Começar', 'toca'], mus: musculosDe(t), pisca: true }; }
  for (let i = 1; i < 8; i++) { const q = somaDias(Date.now(), i), t = treinoDe(S.agenda[q.getDay()]); if (t) return { estado: 'descanso', t, em: `${ic('lua')}Hoje`, nome: 'Descanso', quando: i === 1 ? 'Amanhã' : DIAS[q.getDay()], bt: ['ir', `treino:${t.id}`, `${i === 1 ? 'Amanhã' : DIAS[q.getDay()]}: ${minuscula(t.nome)}`, ''], calmo: true, mais: extra, mus: [] }; }
  if (!TR.length) return { estado: 'livre', nome: 'Quase lá', sub: 'Seu personal está montando sua ficha.', bt: ['ir', 'personal', 'Meu personal', ''], mus: [] };
  return { estado: 'livre', nome: 'Semana livre', bt: ['ir', 'dias', 'Escolher dias', 'calendario'], mais: extra, mus: [] };
}
MU.hoje = hoje;
const dados = t => `${ic('relogio')}<b>${minutosDe(t)} min</b>${t.itens ? `${ic('halter')}<b><span class="so-voz">, </span>${t.itens.length}<span class="so-voz"> exercícios</span></b>` : ''}`;
paginas.inicio = () => {
  const h = hoje(), [a, v, nome, icone] = h.bt, mostra = h.estado === 'fazer' || h.estado === 'andando';
  return { azul: true, cheio: true, sobre: cabeca() + dias7(), palco: { mus: h.mus, pisca: h.pisca, legenda: '', perto: 74 }, html: `
    <section class="agora-hoje">${h.em ? `<p class="em">${h.em}</p>` : ''}<h1 class="letra" id="nome-hoje" tabindex="-1">${h.nome}</h1>
      ${mostra ? `<button class="dados" data-a="${S.treino ? 'ir' : 'aba'}" data-v="${S.treino ? `treino:${h.t.id}` : 'hoje'}" aria-label="Ver o treino: ${minutosDe(h.t)} minutos${h.t.itens ? `, ${quantos(h.t.itens.length, 'exercício', 'exercícios')}` : ''}">${dados(h.t)}${seta}</button>` : h.sub ? `<p>${h.sub}</p>` : ''}
      <div class="par"><button class="${h.calmo ? 'contorno' : 'grande'} alta" data-a="${a}" data-v="${v}">${icone ? ic(icone, icone === 'toca' ? 'cheio' : '') : ''}<span>${nome}</span>${h.estado === 'andando' ? '<i id="conta" hidden></i>' : ''}</button>${h.mais ? `<button class="contorno alta curta" data-a="${h.mais[0]}" data-v="${h.mais[1]}" aria-label="${h.mais[2]}" title="${h.mais[2]}">${ic(h.mais[3])}</button>` : ''}</div></section>`,
    depois() { MU.marca.cabe($('nome-hoje'), 60, 26); } };
};
// a semana em sete bolinhas: feito, hoje e os outros. Tocar abre o treino do dia
function dias7() {
  return `<ol class="dias7" aria-label="Sua semana">${semana().map(d => {
    const n = DIAS[d.data.getDay()], t = d.feito ? treinoFeito(d.feito) : d.treino, falta = t && !d.feito && d.passou;
    const dito = `${d.hoje ? 'Hoje, ' : ''}${d.hoje ? minuscula(n) : n}: ${t ? t.nome : 'descanso'}${d.feito ? ', feito' : falta ? ', sem registro' : ''}`, bola = `<span>${d.feito ? ic('visto') : n[0]}</span>`;
    const [a, v] = d.feito ? ['ir', `feito:${d.feito.data}`] : d.hoje ? ['aba', 'hoje'] : ['ir', `treino:${t?.id}`];
    return `<li class="${d.feito ? 'foi' : falta ? 'falta' : t ? '' : 'livre'}${d.hoje ? ' eh' : ''}"${d.hoje ? ' aria-current="date"' : ''}>${t ? `<button data-a="${a}" data-v="${v}" aria-label="${dito}">${bola}</button>` : `<div role="img" aria-label="${dito}">${bola}</div>`}</li>`;
  }).join('')}</ol>`;
}
// a marca do personal, o WhatsApp e os avisos
function cabeca() {
  const novos = avisos().filter(a => !S.vistos.includes(a.id)).length;
  return `<header class="quem"><button data-a="ir" data-v="personal" aria-label="Meu personal: ${esc(S.personal.nome)}">${MU.marca.selo()}<b class="letra">${esc(S.personal.nome)}</b></button>
    ${MU.zap('icone', ic('conversa'), 'Chamar no WhatsApp')}
    <button class="icone" data-a="ir" data-v="avisos" aria-label="Avisos${novos ? `, ${quantos(novos, 'novo', 'novos')}` : ''}">${ic('sino')}${novos ? `<i>${novos}</i>` : ''}</button></header>`;
}
// ---------- Ficha: um quadro por treino, com o de hoje em destaque
const CURTO = d => DIAS[d.data.getDay()].slice(0, 3);
paginas.trilha = () => {
  const dias = semana(), h = hoje(), lembra = MU.cad.lembrete(), extras = porTipo('extra').length, ate = S.ficha.ate && new Date(`${S.ficha.ate}T12:00`), venceu = ate && ate < zero(Date.now());
  if (!TR.length && !dias.some(d => d.feito)) return { html: `<header class="titulo"><h1 class="letra" tabindex="-1">Ficha</h1></header>${lembra}${vazio('treinos', 'Quase lá', 'Seu personal está montando sua ficha.')}` };
  const l = dias.filter(d => d.treino || d.feito).map(d => ({ d, t: d.feito ? treinoFeito(d.feito) : d.treino })), usados = new Set(l.map(x => x.d.treino?.id));
  const eh = l.find(x => x.d.hoje) || l.find(x => !x.d.passou && !x.d.feito) || (h.estado === 'descanso' ? { t: h.t, quando: h.quando } : null);
  const resto = [...l.filter(x => x !== eh), ...porTipo('semana').filter(t => !usados.has(t.id) && t.id !== eh?.t.id).map(t => ({ t }))];
  const quadro = x => { const { d, t } = x, foi = d?.feito, falta = d && !foi && d.passou && d.treino, a = foi ? `feito:${foi.data}` : `treino:${t.id}`, dito = [t.nome, d ? DIAS[d.data.getDay()].toLowerCase() : '', foi ? 'feito' : falta ? 'sem registro' : ''].filter(Boolean).join(', ');
    return `<li><button class="quadro-treino${foi ? ' foi' : ''}" data-a="ir" data-v="${a}" aria-label="${dito}">${retrato(t)}<b>${t.nome}</b><span class="dia">${foi ? ic('visto') : d ? CURTO(d) : ''}</span></button></li>`; };
  const grande = () => { const { d, t } = eh, foi = d?.feito, vai = S.treino?.id === t.id && d?.hoje, dia = d?.hoje ? 'Hoje' : eh.quando || (+d.data - +zero(Date.now()) < 1.5 * 864e5 ? 'Amanhã' : DIAS[d.data.getDay()]);
    return `<div class="quadro-hoje">${retrato(t)}<button class="abre" data-a="ir" data-v="${foi ? `feito:${foi.data}` : `treino:${t.id}`}"><b class="letra">${t.nome}</b><small>${vai ? 'Em andamento' : foi ? 'Feito hoje' : dia}</small></button>${foi ? `<span class="toca">${ic('visto')}</span>` : `<button class="toca" data-a="comecar" data-v="${t.id}" aria-label="${vai ? 'Continuar' : 'Começar'} ${minuscula(t.nome)}">${ic('toca', 'cheio')}</button>`}</div>`; };
  const atalho = (rota, icone, nome) => `<button data-a="ir" data-v="${rota}">${ic(icone)}<span>${nome}</span></button>`;
  return { html: `<header class="titulo"><h1 class="letra" tabindex="-1">Ficha</h1>${ate ? `<button class="ate${venceu ? ' venceu' : ''}" data-a="ir" data-v="personal">${ic(venceu ? 'alerta' : 'calendario')}${venceu ? 'Venceu' : 'até'} ${diaMes(ate)}</button>` : ''}</header>${lembra}
    <section class="quadros-ficha">${eh ? grande() : ''}${resto.length ? `<ul>${resto.map(quadro).join('')}</ul>` : ''}<nav class="atalhos" aria-label="Ver também">${atalho('dias', 'calendario', 'Dias')}${TR.some(t => t.itens) ? atalho('exercicios', 'halter', 'Exercícios') : ''}${extras ? atalho('extras', 'mais', 'Extras') : ''}</nav></section>`,
    depois() { MU.bonecos(tela); } };
};
// o lugar do boneco no quadro: o desenho 3D entra depois, um por vez (palco.js)
const retrato = t => `<span class="retrato-treino" aria-hidden="true" data-boneco="${esc(musculosDe(t).join())}" data-pose="${t.itens?.[0]?.[0] || ''}"></span>`;
// avisos: a lista vem de base.js. Abrir a tela já conta como visto
paginas.avisos = () => {
  const l = avisos();
  return { titulo: 'Avisos', html: l.length ? `<section class="bloco"><ul class="lista">${l.map(a => `<li><button class="linha" data-a="${a.a}" data-v="${a.v}"><span class="foto">${ic(a.icone)}</span><span class="txt"><b>${a.nome}</b><small>${a.sub}</small></span><span class="fim">${seta}</span></button></li>`).join('')}</ul></section>`
    : vazio('sino', 'Nenhum aviso'), depois() { S.vistos = l.map(a => a.id); } };
};

paginas.extras = () => ({ titulo: 'Treinos extras', html: `<section class="bloco"><ul class="lista">${porTipo('extra').map(t => linha(`treino:${t.id}`, foto(musculosDe(t)), t.nome, resumoDe(t))).join('')}</ul></section>` });
// o aluno só vê o que o personal marcou; a lista completa fica em treinador.js
paginas.exercicios = () => { const meus = window.GRUPOS.flatMap(g => g.ids).filter(id => TR.some(t => t.itens?.some(i => i[0] === id))); return { titulo: 'Exercícios da ficha', html: MU.porMusculo(meus).map(([m, l]) => `<section class="bloco"><h2>${MU.nomeRegiao(m)}</h2><ul class="lista">${l.map(id => [id, EX[id]]).map(([id, e]) => linha(`exercicio:${id}`, foto(e.mus, e.mus2), e.nome, '')).join('')}</ul></section>`).join('') || vazio('halter', 'Nenhum exercício ainda') }; };
const opcoes = (acao, l, v, rotulo = '') => `<div class="opcoes" role="group"${rotulo ? ` aria-labelledby="${rotulo}"` : ''}>${l.map(([id, n]) => `<button data-a="${acao}" data-v="${id}" aria-pressed="${id === v}">${n}</button>`).join('')}</div>`;

// ---------- um treino
paginas.treino = id => {
  const t = treinoDe(id); if (!t) return null;
  const l = vezes(id), mus = musculosDe(t), aqui = S.treino?.id === id;
  const corpo = t.etapas
    ? `<ol class="lista">${t.etapas.map(([n, m]) => `<li><div class="linha"><span class="txt"><b>${n}</b></span><span class="fim num">${m} min</span></div></li>`).join('')}</ol>`
    : `<ol class="lista">${MU.porJunto(itensDe(t), e => linha(`exercicio:${e.id}`, foto(e.mus, e.mus2), e.nome, seriesTxt(e), `<span class="num">${cargaTxt(e, anterior(e.id)?.[0] ?? e.combinado)}</span>${seta}`), g => `<p class="rotulo"><b>Alternados</b> Descanso só no fim.</p>`)}</ol>`;
  return { titulo: '', html: `
    <section class="bloco capa"><div><h1 class="nome" tabindex="-1">${t.nome}</h1><p class="dados-treino">${dados(t)}</p></div>${window.CORPO.inteiro(mus)}</section>
    <section class="bloco">${corpo}</section>
    ${l.length ? `<section class="bloco"><h2>Últimas vezes</h2><ul class="lista">${l.slice(0, 4).map(h => linha(`feito:${h.data}`, '', diaLongo(h.data), `${frase(h)}${h.exemplo ? ', exemplo' : ''}`)).join('')}</ul></section>` : ''}
    <section class="bloco"><button class="contorno" data-a="esquecido" data-v="${id}">Anotar treino feito</button></section>`,
    rodape: `<button class="grande" data-a="comecar" data-v="${id}">${aqui ? 'Continuar' : 'Começar'}</button>` };
};

// ---------- um exercício
paginas.exercicio = id => {
  const e = EX[id]; if (!e) return null; const aluno = S.papel === 'aluno', u = aluno && anterior(id);
  return { azul: true, sobre: `<header class="barra"><button class="icone" data-a="voltar" aria-label="Voltar">${ic('voltar')}</button></header>`, palco: { ex: id, kg: u ? u[0] : 20, pisca: true, girar: true }, html: `
    <section class="bloco"><div><h1 tabindex="-1">${e.nome}</h1>${musculos(e)}</div>
      <ol class="passos">${e.passos.map(p => `<li>${p}</li>`).join('')}</ol>
      <div class="erro"><b>Erro comum: ${minuscula(e.erro)}</b>${e.correcao}</div>
      ${u ? `<ul class="lista">${linha(`carga:${id}`, '', 'Sua evolução', e.tipo === 'corpo' ? contagem(e, u[1]) : `${fmt(u[0])} kg, ${contagem(e, u[1])}`)}</ul>` : ''}
      <p class="nota">${aluno ? 'Se sentir dor, pare e fale com seu personal.' : `Aparelho: ${minuscula(e.apar)}`}</p></section>` };
};
const musculos = e => `<p class="fraco"><b class="forte">${nomes(e.mus)}</b>${e.mus2.length ? `, com ajuda de ${minuscula(nomes(e.mus2))}` : ''}</p>`;
MU.musculos = musculos;

// ---------- um treino que já foi feito
paginas.feito = data => {
  const h = S.historico.find(x => x.data === +data); if (!h) return null;
  const t = treinoFeito(h);
  return { titulo: 'Treino feito', html: feitoHtml(h, { nome: t.nome, mus: t.etapas ? null : musculosDe(t) }, `${diaLongo(h.data)}${h.depois ? ', anotado depois' : ''}${h.exemplo ? ', exemplo' : ''}`, h.humor ? `Você achou ${minuscula(h.humor)}` : '', `<button class="link perigo so" data-a="apagarFeito" data-v="${h.data}">Apagar</button>`, MU.feedback.dele(h)), rodape: `<button class="grande" data-a="postar" data-v="${h.data}">${ic('camera')}Postar</button>`, depois() { delete S.respostas[h.data]?.nova; } };
};
// o mesmo resumo para o aluno e para o personal. mus vazio: treino de cardio, sem séries
const feitoHtml = (h, t, dia, humor, fim = '', falas = '') => { const c = contasDe(h); return `
    <section class="bloco capa"><div><h2 class="nome">${t.nome}</h2><p class="fraco">${dia}</p>${horario(h) ? `<p class="fraco">${horario(h)}</p>` : ''}${humor ? `<p class="fraco">${humor}</p>` : ''}</div>${window.CORPO.inteiro(t.mus || musculosDe({}))}</section>${falas}
    <section class="bloco">${numeros([c.kg && [fmt(c.kg, 0), 'kg'], !c.kg && c.reps && [c.reps, c.reps === 1 ? 'repetição' : 'repetições'], c.series && [c.series, c.series === 1 ? 'série' : 'séries'], h.min && [h.min, h.min === 1 ? 'minuto' : 'minutos']])}
    ${!t.mus ? '' : `<ul class="lista">${Object.entries(h.ex || {}).filter(([id, s]) => EX[id] && s.some(Boolean)).map(([id, s]) => linha(`exercicio:${id}`, foto(EX[id].mus, EX[id].mus2), EX[id].nome, s.filter(Boolean).map(x => EX[id].tipo === 'corpo' ? `${x[1]}${unDe(EX[id]).curto}` : serieTxt(EX[id], x)).join(', '))).join('')}</ul>`}
    ${fim}</section>`; };
MU.feitoHtml = feitoHtml;
const numeros = l => `<div class="numeros">${l.filter(Boolean).map(([n, t]) => `<p><b>${n}</b>${t}</p>`).join('')}</div>`;
MU.numeros = numeros;
acoes.apagarFeito = data => abrir('Apagar este registro?', '<p>Ele sai do calendário e da sua evolução. Não dá para desfazer.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Apagar</button></div>', { sim() { S.historico = S.historico.filter(h => h.data !== +data); delete S.respostas[data]; fechar(); MU.voltar(); avisar('Registro apagado'); } });

// ---------- Evolução: três quadros. As semanas seguidas, a carga que mais subiu e o peso; embaixo, o mês em bolinhas
const segunda = d => { const z = zero(d); return +somaDias(z, -((z.getDay() + 6) % 7)); };
// semanas seguidas com pelo menos um treino. A desta semana só entra depois do primeiro treino, sem quebrar a conta
function seguidas() {
  const tem = new Set(S.historico.map(h => segunda(h.data))); let s = segunda(Date.now()), n = 0;
  if (!tem.has(s)) s = segunda(somaDias(s, -3));
  while (tem.has(s)) { n++; s = segunda(somaDias(s, -3)); }
  return n;
}
// a comparação é justa: este mês até hoje contra o mês passado até o mesmo dia
function doMes(k) { const h = new Date(), a = new Date(h.getFullYear(), h.getMonth() + k, 1), b = new Date(h.getFullYear(), h.getMonth() + k + 1, 1), l = S.historico.filter(x => x.data >= +a && x.data < +b); return { a, l, dias: Math.round((b - a) / 864e5), nome: a.toLocaleDateString('pt-BR', { month: 'long' }), ate: l.filter(x => new Date(x.data).getDate() <= h.getDate()).length }; }
// a linha dos quadros: só o desenho da subida ou da descida
function curva(v) {
  if (v.length < 2) return '<span class="curva"></span>'; const a = Math.min(...v), b = Math.max(...v), P = v.map((x, i) => [5 + i / (v.length - 1) * 130, b === a ? 32 : 58 - (x - a) / (b - a) * 52]), u = P[P.length - 1];
  return `<svg class="curva" viewBox="0 0 142 64" aria-hidden="true"><path d="M${P.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}"/><circle cx="${u[0]}" cy="${u[1].toFixed(1)}" r="6"/></svg>`;
}
paginas.evolucao = () => {
  const n = seguidas(), l = cargas().filter(x => !x.corpo), c = l.filter(x => x.dif > 0).sort((a, b) => b.dif - a.dif || b.ate - a.ate)[0] || l.sort((a, b) => b.p.length - a.p.length)[0], pesos = pesosEmOrdem(), peso = pesos[pesos.length - 1];
  const m = doMes(0), a = doMes(-1), dif = m.l.length - a.ate, fez = new Set(m.l.map(x => new Date(x.data).getDate())), eh = new Date().getDate(), qtd = m.l.length;
  const num = (v, un) => `<span class="num-quadro"><b>${v}</b><small>${un}</small></span>`;
  return { semVolta: true, html: `<header class="titulo"><h1 class="letra" tabindex="-1">Evolução</h1></header>${avisoExemplo()}
    <section class="quadros-evo">
      <div class="quadro-semanas">${ic('fogo', 'cheio')}${S.historico.length ? `<p><b class="letra">${n}</b><span>${n === 1 ? 'semana<br>seguida' : 'semanas<br>seguidas'}</span></p>` : '<p><span class="letra">Falta o primeiro treino</span></p>'}</div>
      <button class="quadro-evo" data-a="ir" data-v="cargas" aria-label="Carga${c ? `: ${c.dif > 0 ? `${EX[c.id].nome}, subiu ${fmt(c.dif)} kg` : `${EX[c.id].nome}, ${fmt(c.ate)} kg`}` : ', nada anotado'}"><span class="nome-quadro">Carga</span>${curva(c ? c.p.map(x => x.v) : [])}${c ? num(c.dif > 0 ? `+${fmt(c.dif)}` : fmt(c.ate), 'kg') : num('–', '')}${c ? `<small class="qual">${EX[c.id].nome}</small>` : ''}</button>
      <button class="quadro-evo" data-a="ir" data-v="corpo" aria-label="Peso${peso ? `: ${fmt(peso.kg, 1)} kg, ${quando(peso.data)}` : ', nada anotado'}"><span class="nome-quadro">Peso</span>${curva(pesos.slice(-12).map(p => p.kg))}${peso ? num(fmt(peso.kg, 1), 'kg') : num('–', '')}${peso ? `<small class="qual">${maiuscula(quando(peso.data))}</small>` : ''}</button>
      <button class="quadro-evo mes-evo" data-a="ir" data-v="calendario" aria-label="${maiuscula(m.nome)}: ${quantos(qtd, 'treino', 'treinos')}${a.l.length && dif ? `, ${Math.abs(dif)} a ${dif > 0 ? 'mais' : 'menos'} que em ${a.nome} até o dia ${eh}` : ''}. Abrir calendário"><span class="nome-quadro">${maiuscula(m.nome)}</span><b class="quantos">${a.l.length && dif ? `<span class="sobe-desce">${dif > 0 ? '↑' : '↓'} ${Math.abs(dif)}</span>` : ''}${quantos(qtd, 'treino', 'treinos')}</b>
        <span class="bolinhas" aria-hidden="true">${'<i class="nada"></i>'.repeat((m.a.getDay() + 6) % 7)}${Array.from({ length: m.dias }, (_, i) => `<i class="${fez.has(i + 1) ? 'fez' : ''}${i + 1 === eh ? ' eh' : ''}"></i>`).join('')}</span></button>
    </section>` };
};
let mes = 0;
paginas.calendario = () => {
  const h = new Date(), ini = new Date(h.getFullYear(), h.getMonth() + mes, 1), fim = new Date(ini.getFullYear(), ini.getMonth() + 1, 0).getDate(), vazios = (ini.getDay() + 6) % 7;
  const doMes = S.historico.filter(x => { const d = new Date(x.data); return d.getMonth() === ini.getMonth() && d.getFullYear() === ini.getFullYear(); }), por = Object.fromEntries(doMes.map(x => [new Date(x.data).getDate(), x])), nome = ini.toLocaleDateString('pt-BR', { month: 'long' });
  return { titulo: 'Calendário de treinos', html: `${avisoExemplo()}<section class="bloco"><div class="topo meio"><button class="icone" data-a="mes" data-v="-1" aria-label="Mês anterior">${ic('voltar')}</button><h2 aria-live="polite">${maiuscula(nome)} ${ini.getFullYear()}</h2><button class="icone" data-a="mes" data-v="1" aria-label="Próximo mês"${mes >= 0 ? ' disabled' : ''}>${seta}</button></div>
    <div class="mes">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(d => `<span class="cab" aria-hidden="true">${d}</span>`).join('')}${'<span></span>'.repeat(vazios)}${Array.from({ length: fim }, (_, i) => { const d = i + 1, x = por[d], eh = !mes && d === h.getDate() ? ' eh' : ''; return x ? `<button class="fez${eh}" data-a="ir" data-v="feito:${x.data}" aria-label="Dia ${d}: ${treinoFeito(x).nome}">${d}</button>` : `<span class="${eh}">${d}</span>`; }).join('')}</div>
    <p class="frase">${doMes.length ? `<b>${quantos(doMes.length, 'treino', 'treinos')}</b>` : 'Nenhum treino'}</p></section>
  ${S.historico.length ? `<section class="bloco"><h2>Últimos treinos</h2><ul class="lista">${S.historico.slice(0, 6).map(linhaFeita).join('')}</ul></section>` : ''}` };
};
acoes.mes = v => { mes = Math.min(0, mes + +v); desenhar(); };
const maior = s => s.filter(Boolean).reduce((a, b) => b[0] > a[0] || b[0] === a[0] && b[1] > a[1] ? b : a);
const pontosDe = id => comExercicio(id).slice(0, 12).reverse().map(h => { const m = maior(h.ex[id]), corpo = EX[id].tipo === 'corpo'; return { t: h.data, v: corpo ? m[1] : m[0], txt: serieTxt(EX[id], m) }; });
const cargas = () => Object.keys(EX).map(id => ({ id, p: pontosDe(id) })).filter(x => x.p.length).map(({ id, p }) => ({ id, p, corpo: EX[id].tipo === 'corpo', t: p[0].t, de: p[0].v, ate: p[p.length - 1].v, dif: p[p.length - 1].v - p[0].v }));
paginas.cargas = () => {
  const l = cargas();
  return { titulo: 'Todas as cargas', html: l.length ? `<section class="bloco"><ul class="lista">${l.map(x => { const u = unDe(EX[x.id]), un = x.corpo ? u.curto : ' kg'; return linha(`carga:${x.id}`, '', EX[x.id].nome, x.dif ? MU.dado('', `${x.dif > 0 ? '+' : '−'}${fmt(Math.abs(x.dif))}${un || ' rep.'}`, x.dif > 0 ? 'sobe' : 'desce', `${x.dif > 0 ? 'Subiu' : 'Baixou'} ${fmt(Math.abs(x.dif))}${un || (Math.abs(x.dif) === 1 ? ' repetição' : ' repetições')} desde ${diaMes(x.t)}`) : '', `${risco(x.p)}<span class="num largo">${fmt(x.ate)}${un || ' rep.'}</span>`); }).join('')}</ul></section>` : vazio('halter', 'Nenhuma carga ainda', 'As cargas aparecem aqui depois do seu primeiro treino.') };
};
function risco(p) { if (p.length < 2) return ''; const v = p.map(x => x.v), a = Math.min(...v), b = Math.max(...v), y = x => b === a ? 12 : 21 - (x - a) / (b - a) * 18; return `<svg class="risco" viewBox="0 0 56 24" aria-hidden="true"><path d="M${v.map((x, i) => `${(3 + i / (v.length - 1) * 50).toFixed(1)} ${y(x).toFixed(1)}`).join('L')}"/><circle cx="53" cy="${y(v[v.length - 1]).toFixed(1)}" r="3"/></svg>`; }
paginas.carga = id => {
  const e = EX[id]; if (!e) return null; const p = pontosDe(id); if (!p.length) return null;
  return { titulo: e.nome, html: `<section class="bloco"><p class="fraco">${e.tipo === 'corpo' ? `Mais ${unDe(e).mais} em uma série` : `Maior carga do treino${e.tipo === 'halter' ? ', em cada mão' : ''}`}</p>${grafico(p, e.tipo === 'corpo' ? unDe(e).curto : ' kg')}</section>
    <section class="bloco"><h2>Treino por treino</h2><ul class="lista">${[...p].reverse().map(x => `<li><div class="linha"><span class="txt">${diaLongo(x.t)}</span><span class="fim num">${x.txt}</span></div></li>`).join('')}</ul></section>
    <section class="bloco"><button class="contorno" data-a="ir" data-v="exercicio:${id}">Ver como se faz</button></section>`, depois: ligarGrafico };
};
// peso e medidas
const pesosEmOrdem = () => [...S.pesos].sort((a, b) => a.data - b.data), MEDIDAS = { cintura: 'Cintura', quadril: 'Quadril', braco: 'Braço', coxa: 'Coxa' };
// quanto mudou: seta e número. Quem usa leitor de tela ouve a frase inteira
const mudanca = (dif, un, t) => dif ? MU.dado('', `${dif > 0 ? '↑' : '↓'} ${fmt(Math.abs(dif), 1)}${/^(pontos|níveis)$/.test(un) ? '' : ` ${un}`}`, dif > 0 ? 'sobe' : 'desce', `${dif > 0 ? 'Subiu' : 'Baixou'} ${fmt(Math.abs(dif), 1)} ${un} desde ${diaMes(t)}`) : MU.dado('', '=', 'sobe', `Igual a ${diaMes(t)}`);
paginas.corpo = () => {
  const l = pesosEmOrdem(), u = l[l.length - 1], m = [...S.medidas].sort((a, b) => a.data - b.data);
  return { titulo: 'Peso e medidas', html: `${avisoExemplo()}<section class="bloco"><h2>Peso</h2>${u ? pesoHtml(l) : ''}<button class="contorno" data-a="peso">Anotar peso</button></section>
    <section class="bloco"><h2>Medidas</h2>${m.length ? medidasHtml(m) : ''}<button class="contorno" data-a="medir">Anotar medidas</button>${m.length ? `<button class="link so" data-a="apagarMedida">Apagar a última</button>` : ''}</section>
    ${u ? `<section class="bloco"><h2>Pesos anotados</h2><ul class="lista">${[...l].reverse().slice(0, 12).map(p => `<li><div class="linha"><span class="txt">${diaLongo(p.data)}</span><span class="fim num">${fmt(p.kg, 1)} kg</span><button class="icone" data-a="apagarPeso" data-v="${p.data}" aria-label="Apagar ${fmt(p.kg, 1)} kg de ${diaMes(p.data)}">${ic('x')}</button></div></li>`).join('')}</ul></section>` : ''}`, depois: ligarGrafico };
};
// servem também para o personal, que vê os do aluno (acompanhar.js)
function pesoHtml(l) {
  l = [...l].sort((a, b) => a.data - b.data); const u = l[l.length - 1];
  return `<div class="destaque"><p class="valor">${fmt(u.kg, 1)}<small> kg</small></p><p class="dados">${MU.dado('calendario', maiuscula(quando(u.data)))}${l.length > 1 ? mudanca(u.kg - l[0].kg, 'kg', l[0].data) : ''}</p></div>
    ${grafico(l.slice(-12).map(p => ({ t: p.data, v: p.kg, txt: `${fmt(p.kg, 1)} kg` })), ' kg', '&nbsp;')}`;
}
function medidasHtml(m) {
  m = [...m].sort((a, b) => a.data - b.data);
  return `<ul class="lista">${Object.entries(MEDIDAS).map(([k, n]) => { const v = m.filter(x => x[k]); if (!v.length) return ''; const f = v[v.length - 1]; return `<li><div class="linha"><span class="txt"><b>${n}</b><small>${v.length > 1 ? mudanca(f[k] - v[0][k], 'cm', v[0].data) : maiuscula(quando(f.data))}</small></span><span class="fim num largo">${fmt(f[k], 1)} cm</span></div></li>`; }).join('')}</ul>`;
}
Object.assign(MU, { pesoHtml, medidasHtml, ligarGrafico, grafico, mudanca, opcoes });
acoes.medir = () => {
  const m = [...S.medidas].sort((a, b) => b.data - a.data), ult = k => m.find(x => x[k])?.[k];
  abrir('Anotar medidas', `<p class="fraco">Em centímetros. Deixe em branco o que não mediu.</p><div class="dois">${Object.entries(MEDIDAS).map(([k, n]) => `<label class="campo">${n}<input id="m-${k}" inputmode="decimal" autocomplete="off" placeholder="${ult(k) ? `Antes: ${fmt(ult(k), 1)}` : ''}"></label>`).join('')}</div><p id="m-erro" class="erro" role="alert" hidden>Escreva pelo menos uma medida, entre 10 e 250 cm.</p><button class="grande" data-f="salvar">Salvar</button>`, { salvar() {
    const n = {}; let ruim = false; for (const k in MEDIDAS) { if (!$(`m-${k}`).value.trim()) continue; const v = numero(`m-${k}`, 0, 999, .1); if (v === null || v < 10 || v > 250) ruim = true; else n[k] = Math.round(v * 10) / 10; }
    if (ruim || !Object.keys(n).length) { $('m-erro').hidden = false; return; }
    const hoje = S.medidas.find(x => iso(x.data) === iso(Date.now())); S.medidas = [...S.medidas.filter(x => x !== hoje), { ...(hoje?.exemplo ? {} : hoje), ...n, data: Date.now() }]; fechar(); desenhar(); avisar('Medidas anotadas');
  } });
};
acoes.apagarMedida = () => { const u = [...S.medidas].sort((a, b) => b.data - a.data)[0]; abrir('Apagar as últimas medidas?', `<p>${diaLongo(u.data)}: ${Object.entries(MEDIDAS).filter(([k]) => u[k]).map(([k, n]) => `${minuscula(n)} ${fmt(u[k], 1)} cm`).join(', ')}. Não dá para desfazer.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Apagar</button></div>`, { sim() { S.medidas = S.medidas.filter(x => x !== u); fechar(); desenhar(); avisar('Medidas apagadas'); } }); };
acoes.peso = () => { const u = [...S.pesos].sort((a, b) => b.data - a.data)[0]; abrir('Anotar peso', `<label class="campo">Peso de hoje, em kg<input id="peso-kg" inputmode="decimal" autocomplete="off" value="${u ? fmt(u.kg, 1) : ''}"></label><p id="peso-erro" class="erro" role="alert" hidden>Escreva um peso entre 20 e 400 kg.</p><button class="grande" data-f="salvar">Salvar</button>`, { salvar() { const v = numero('peso-kg', 0, 999, .1); if (v === null || v < 20 || v > 400) { $('peso-erro').hidden = false; return; } S.pesos = [...S.pesos.filter(p => iso(p.data) !== iso(Date.now())), { data: Date.now(), kg: Math.round(v * 10) / 10 }]; fechar(); desenhar(); avisar('Peso anotado'); } }); $('peso-kg').select(); };
acoes.apagarPeso = d => { const antes = S.pesos; S.pesos = S.pesos.filter(p => p.data !== +d); desenhar(); avisar(antes.length === S.pesos.length ? '' : 'Peso apagado'); };
acoes.limparExemplos = () => { for (const h of S.historico) if (h.exemplo) delete S.respostas[h.data]; S.historico = S.historico.filter(h => !h.exemplo); S.pesos = S.pesos.filter(p => !p.exemplo); S.medidas = S.medidas.filter(m => !m.exemplo); desenhar(); avisar('Exemplos apagados'); };

// gráfico de linha: uma série só, um eixo só. Tocar mostra o valor do dia
let pontosNaTela = [];
function grafico(p, un, convite) {
  const v = p.map(x => x.v), a = Math.min(...v), b = Math.max(...v), passo = [.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100].find(s => (b - a) / s <= 3) || 200;
  let lo = Math.floor(a / passo) * passo, hi = Math.ceil(b / passo) * passo; if (hi === lo) { hi += passo; lo = Math.max(0, lo - passo); }
  const L = 40, R = 316, T = 14, B = 144, t0 = p[0].t, t1 = p[p.length - 1].t, X = t => t1 === t0 ? (L + R) / 2 : L + 8 + (t - t0) / (t1 - t0) * (R - L - 16), Y = y => B - (y - lo) / (hi - lo) * (B - T), n = Math.round((hi - lo) / passo);
  pontosNaTela = p.map(x => ({ ...x, x: X(x.t), y: Y(x.v) })); const u = pontosNaTela[pontosNaTela.length - 1];
  return `<figure class="grafico"><p id="leitura" aria-live="polite">${convite || `<b>${u.txt}</b> ${quando(u.t)}`}</p><svg id="linha" viewBox="0 0 324 168" role="img" aria-label="De ${fmt(p[0].v)}${un} em ${diaMes(t0)} a ${fmt(u.v)}${un} em ${diaMes(t1)}. A lista abaixo tem todos os valores.">
    ${Array.from({ length: n + 1 }, (_, i) => { const y = lo + i * passo; return `<path class="grade" d="M${L} ${Y(y).toFixed(1)}H${R}"/><text x="${L - 8}" y="${(Y(y) + 4).toFixed(1)}" text-anchor="end">${fmt(y)}</text>`; }).join('')}
    <text x="${L}" y="163">${diaMes(t0)}</text>${t1 !== t0 ? `<text x="${R}" y="163" text-anchor="end">${diaMes(t1)}</text>` : ''}
    <path class="mira" id="mira" d="M${u.x} ${T}V${B}"/><path class="traco" d="M${pontosNaTela.map(q => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L')}"/>${pontosNaTela.map((q, i) => `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="4.500"${i === p.length - 1 ? ' class="aqui"' : ''}/>`).join('')}</svg></figure>`;
}
function ligarGrafico() {
  const s = $('linha'); if (!s) return;
  const ler = ev => { const r = s.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 324; let k = 0; pontosNaTela.forEach((q, i) => { if (Math.abs(q.x - x) < Math.abs(pontosNaTela[k].x - x)) k = i; }); const q = pontosNaTela[k]; $('leitura').innerHTML = `<b>${q.txt}</b> ${quando(q.t)}`; $('mira').setAttribute('d', `M${q.x} 14V144`); s.querySelectorAll('circle').forEach((c, i) => c.classList.toggle('aqui', i === k)); };
  s.addEventListener('pointerdown', ler); s.addEventListener('pointermove', ler);
}

// ---------- Perfil: onde fica o resto?
paginas.perfil = () => {
  const p = S.perfil, breve = MU.dado('', 'Em breve'), falta = MU.cad.faltam(MU.cad.meu()).length;
  return { semVolta: true, html: `<header class="titulo"><h1 class="letra" tabindex="-1">${p.nome ? esc(p.nome) : 'Perfil'}</h1></header>${MU.cad.lembrete()}
    <section class="bloco">${MU.quadros([
      ['personal', 'conversa', 'Meu personal'],
      ['dados', 'perfil', 'Meus dados', falta ? MU.dado('alerta', '', 'olho', 'Falta completar') : ''],
      ['avaliacoes', 'avaliacao', 'Avaliações'],
      ['config', 'ajustes', 'Ajustes'],
      ['mensalidade', 'recibo', 'Mensalidade', breve],
      ['arquivos', 'arquivo', 'Arquivos', breve]])}</section>
    <section class="bloco"><button class="contorno" data-a="sair">Sair</button><p class="nota meio">Mais Uma ${MU.VERSAO}, teste</p></section>` };
};
paginas.arquivos = () => ({ titulo: 'Arquivos', html: vazio('arquivo', 'Em breve', 'Dieta e exames do seu personal.') });

const escolha = (c, nome, l, v) => `<select data-c="${c}" name="${nome}">${l.map(([id, n]) => `<option value="${id}"${id === v ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
mudou.dia = el => { S.agenda[el.name] = el.value; avisar('Semana atualizada'); };
paginas.dias = () => ({ titulo: 'Dias de treino', html: !TR.length ? vazio('calendario', 'Quase lá', 'Seu personal está montando sua ficha.') : `<section class="bloco"><ul class="lista">${[1, 2, 3, 4, 5, 6, 0].map(d => `<li><label class="linha"><span class="txt"><b>${DIAS[d]}</b></span>${escolha('dia', d, [['', 'Descanso'], ...TR.map(t => [t.id, t.nome])], S.agenda[d])}</label></li>`).join('')}</ul></section>` });
paginas.mensalidade = () => {
  const v = i => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + i, 10); }, prox = v(new Date().getDate() > 10 ? 1 : 0);
  return { titulo: 'Mensalidade', html: `<p class="faixa"><span>Exemplo. Ainda não funciona.</span></p><section class="bloco"><div class="destaque"><p class="valor">R$ 150</p><p class="fraco">Vence em ${prox.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}</p></div></section>
    <section class="bloco"><h2>Pagamentos</h2><ul class="lista">${[1, 2, 3].map(i => { const d = new Date(prox.getFullYear(), prox.getMonth() - i, 10); return `<li><div class="linha"><span class="txt"><b>${maiuscula(d.toLocaleDateString('pt-BR', { month: 'long' }))}</b><small>R$ 150</small></span><span class="fim"><span class="ok">${ic('visto')}Pago</span></span></div></li>`; }).join('')}</ul></section>` };
};
const chave = (k, nome, icone) => `<li><label class="linha"><span class="foto">${ic(icone)}</span><span class="txt"><b>${nome}</b></span><input type="checkbox" role="switch" data-c="chave" name="${k}"${S.config[k] ? ' checked' : ''}></label></li>`;
mudou.chave = el => { S.config[el.name] = el.checked; };
acoes.temaCor = v => { S.config.tema = v; MU.tema(); desenhar(); };
acoes.testarSom = () => { MU.ligarAudio(); MU.bip(); avisar(S.config.som || MU.vibra && S.config.vibrar ? 'Assim avisa o fim do descanso' : `Som${MU.vibra ? ' e vibração estão desligados' : ' desligado'}`); };
paginas.config = () => S.papel === 'personal' ? { titulo: 'Ajustes', html: `
  <section class="bloco"><h2>Tema</h2>${opcoes('temaCor', [['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']], S.config.tema)}</section>
  <section class="bloco"><h2>Exercícios</h2><ul class="lista">${chave('boneco', 'Boneco 3D', 'girar')}</ul></section>
  <section class="bloco"><h2>Seus dados</h2><button class="contorno perigo" data-a="zerar">Apagar tudo e recomeçar</button><p class="nota">Guardado no seu código.</p></section>` } : ({ titulo: 'Ajustes', html: `
  <section class="bloco"><h2>Tema</h2>${opcoes('temaCor', [['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']], S.config.tema)}</section>
  <section class="bloco"><h2>No treino</h2><ul class="lista">
    ${chave('som', 'Som do descanso', 'som')}${MU.vibra ? chave('vibrar', 'Vibração', 'treme') : ''}${chave('tela', 'Tela sempre acesa', 'sol')}${chave('boneco', 'Boneco 3D', 'girar')}</ul>
    <button class="contorno" data-a="testarSom">Testar som${MU.vibra ? ' e vibração' : ''}</button>${MU.vibra ? '' : '<p class="nota">No iPhone, tire do silencioso para ouvir.</p>'}</section>
  <section class="bloco"><h2>Seus dados</h2>${temExemplo() ? '<button class="contorno" data-a="limparExemplos">Apagar só os exemplos</button>' : ''}<button class="contorno perigo" data-a="zerar">Apagar meus registros</button>${MU.registros.tem() ? `${S.leva?.chave && MU.registros.outras().length ? '<button class="contorno" data-a="deOutraFicha">Trazer registros de outra ficha</button>' : ''}<p class="nota">${MU.registros.estadoTxt()} Trocou de celular? Entre com a mesma senha.</p>` : '<p class="nota">Seus treinos, pesos e medidas ficam guardados só neste aparelho.</p>'}</section>` });
acoes.deOutraFicha = () => MU.registros.perguntar();
const apagar = (titulo, txt, sim) => abrir(titulo, `<p>${txt} Não dá para desfazer.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Apagar</button></div>`, { sim() { sim(); fechar(); MU.aba(MU.casa()); } });
acoes.zerar = () => S.papel === 'personal'
  ? apagar('Apagar tudo?', 'Seus alunos, as fichas e o seu cadastro somem deste celular e do servidor. As senhas dos alunos e o seu código param de funcionar.', () => { const fins = MU.nuvem.fins(); MU.trocarTudo({}); S.fins = fins; MU.tema(); avisar('Tudo como no começo'); })
  : apagar('Apagar meus registros?', MU.registros.tem() ? 'Treinos feitos, pesos, medidas e seus dados saem deste celular e do servidor, e o seu personal deixa de ver. A ficha continua.' : 'Treinos feitos, pesos, medidas e seus dados saem deste celular. A ficha do seu personal continua.', () => { const { leva } = S; Object.assign(S, MU.branco(MU.meuAluno()), { leva }); MU.sincronizar(); // com a lista do que o servidor tem, tudo some de lá também
 avisar('Registros apagados'); });

// ---------- anotar um treino que já foi feito
acoes.esquecido = v => { // "treino" ou "treino|dia"
  const [id, dia] = v.split('|'), t = treinoDe(id), l = itensDe(t), ontem = dia || iso(somaDias(Date.now(), -1)), hoje = iso(Date.now());
  abrir('Anotar treino', `<p class="fraco">${t.nome}</p><label class="campo">Quando foi?<input type="date" id="eq-data" value="${ontem}" max="${hoje}"></label>
    ${t.etapas ? `<label class="campo">Quantos minutos?<input id="eq-min" inputmode="numeric" autocomplete="off" value="${minutosDe(t)}"></label>` : `<div><div class="reg cab" aria-hidden="true"><span></span><b>Exercício</b><span>Carga</span><span>Reps</span></div>${l.map(e => { const kg = anterior(e.id)?.[0] ?? e.combinado, n = minuscula(e.nome); return `<div class="reg"><input type="checkbox" id="eq-${e.id}" checked aria-label="Fiz ${n}"><label for="eq-${e.id}">${e.nome}<small>${quantos(e.series, 'série', 'séries')}${e.un ? `, em ${unDe(e).mais}` : ''}</small></label>${e.tipo === 'corpo' ? '<span></span>' : `<input id="eq-kg-${e.id}" inputmode="decimal" autocomplete="off" aria-label="Carga em ${n}, em kg" value="${fmt(kg)}">`}<input id="eq-r-${e.id}" inputmode="numeric" autocomplete="off" aria-label="${maiuscula(unDe(e).mais)} em ${n}" value="${e.reps}"></div>`; }).join('')}</div>`}
    <p id="eq-erro" class="erro" role="alert" hidden></p><button class="grande" data-f="salvar">Salvar treino</button>`, {
    salvar() {
      const d = $('eq-data').value, data = +new Date(`${d}T12:00`), falha = x => { $('eq-erro').textContent = x; $('eq-erro').hidden = false; };
      if (!d || !Number.isFinite(data)) return falha('Escolha o dia do treino.');
      if (d > hoje) return falha('Esse dia ainda não chegou. Escolha hoje ou antes.');
      const ex = {}; for (const e of l) if ($(`eq-${e.id}`).checked) ex[e.id] = Array.from({ length: e.series }, () => [e.tipo === 'corpo' ? 0 : numero(`eq-kg-${e.id}`, 0, 500, .25) ?? e.combinado, numero(`eq-r-${e.id}`, 1, unDe(e).max) ?? e.reps]);
      if (!t.etapas && !Object.keys(ex).length) return falha('Marque pelo menos um exercício.');
      let quandoFoi = Math.min(data, Date.now()); while (S.historico.some(h => h.data === quandoFoi)) quandoFoi--;
      registrar({ data: quandoFoi, id, min: t.etapas ? numero('eq-min', 1, 600) ?? minutosDe(t) : 0, ex, depois: true }); fechar(); desenhar(); avisar('Treino anotado');
    }
  });
};
Object.assign(MU, { linha, foto, vazio }); // treinador.js usa as mesmas peças
}
