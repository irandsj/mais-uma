// As telas do aplicativo. São quatro abas: Início (o boneco e o treino de hoje), Treino (em treino.js, um exercício por tela),
// Trilha (a semana, dia por dia) e Perfil (o resto). As outras telas abrem a partir delas.
{
const { S, EX, TR, $, tela, fmt, esc, minuscula, maiuscula, quantos, DIAS, zero, somaDias, iso, diaMes, quando, diaLongo, treinoDe, itensDe, nomes, musculosDe, minutosDe, resumoDe, letraDe, contasDe, frase, horario, vezes, comExercicio, anterior, registrar, cargaTxt, unDe, contagem, serieTxt, seriesTxt, semana, avisos, avisar, paginas, acoes, mudou, desenhar, ir, abrir, fechar, numero, ic, treinoFeito } = MU;
const seta = ic('seta'), foto = (m, m2) => `<span class="foto">${window.CORPO.recorte(m, m2)}</span>`;
const linha = (rota, img, nome, sub, fim = seta, classe = '') => `<li><button class="linha ${classe}" data-a="ir" data-v="${rota}">${img}<span class="txt"><b>${nome}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="fim">${fim}</span></button></li>`;
const temExemplo = () => S.historico.some(h => h.exemplo) || S.pesos.some(p => p.exemplo) || S.medidas.some(m => m.exemplo);
const avisoExemplo = () => temExemplo() ? `<p class="faixa"><span>Tem registros de exemplo aqui, só para você ver como fica.</span><button class="link" data-a="limparExemplos">Apagar</button></p>` : '';
const vazio = (icone, nome, txt) => `<section class="vazio"><span class="foto">${ic(icone)}</span><h2>${nome}</h2><p class="fraco">${txt}</p></section>`;
const linhaFeita = h => linha(`feito:${h.data}`, foto(musculosDe(treinoFeito(h))), treinoFeito(h).nome, `${diaLongo(h.data)}, ${S.respostas[h.data]?.nova ? 'seu personal respondeu' : frase(h)}`);

// ---------- Início: o boneco com os músculos de hoje, e um botão só
// o dia de hoje em uma frase. Serve o Início e a aba Treino
function hoje() {
  const dias = semana(), d = dias.find(x => x.hoje), nomeDia = minuscula(DIAS[d.data.getDay()]);
  if (S.treino) { const t = treinoDe(S.treino.id); return { estado: 'andando', t, em: 'Treino em andamento', nome: t.nome, sub: resumoDe(t), bt: ['aba', 'hoje', 'Continuar treino'], mus: musculosDe(t), pisca: true }; }
  if (d.feito) { const t = treinoFeito(d.feito); return { estado: 'feito', t, feito: d.feito, em: `${ic('visto')}Feito ${minuscula(diaLongo(d.feito.data))}`, nome: t.nome, sub: frase(d.feito), bt: ['ir', `feito:${d.feito.data}`, 'Ver o que você fez'], mus: musculosDe(t) }; }
  if (d.treino) { const t = d.treino; return { estado: 'fazer', t, em: `Treino de hoje, ${nomeDia}`, nome: t.nome, sub: resumoDe(t), bt: ['comecar', t.id, 'Começar treino'], mus: musculosDe(t), pisca: true }; }
  for (let i = 1; i < 8; i++) { const q = somaDias(Date.now(), i), t = treinoDe(S.agenda[q.getDay()]); if (t) return { estado: 'descanso', t, em: `Hoje, ${nomeDia}`, nome: 'Dia de descanso', sub: `${i === 1 ? 'Amanhã' : maiuscula(minuscula(DIAS[q.getDay()]))}: ${minuscula(t.nome)}`, bt: ['ir', `treino:${t.id}`, 'Ver o próximo treino'], mus: [] }; }
  if (!TR.length) return { estado: 'livre', em: 'Ficha em preparo', nome: 'Seu treino está a caminho', sub: 'Assim que seu personal marcar os exercícios, eles aparecem aqui.', bt: ['ir', 'personal', 'Ver meu personal'], mus: [] };
  return { estado: 'livre', em: 'Sua semana está livre', nome: 'Nenhum treino marcado', sub: 'Escolha os dias em que você treina.', bt: ['ir', 'dias', 'Montar a semana'], mus: [] };
}
MU.hoje = hoje;
paginas.inicio = () => {
  const h = hoje();
  return { azul: true, cheio: true, sobre: cabeca(), palco: { mus: h.mus, pisca: h.pisca, legenda: '' }, html: `
    <section class="chamada"><p class="em">${h.em}</p><h1 tabindex="-1">${h.nome}</h1><p>${h.sub}</p><button class="grande claro" data-a="${h.bt[0]}" data-v="${h.bt[1]}">${h.bt[2]}</button></section>` };
};
// quem acompanha você, o WhatsApp e os avisos
function cabeca() {
  const novos = avisos().filter(a => !S.vistos.includes(a.id)).length;
  return `<header class="quem"><button data-a="ir" data-v="personal">${MU.retrato()}<span class="txt"><b>${esc(S.personal.nome)}</b><small>Seu personal</small></span></button>
    ${MU.zap('icone', ic('zap'), 'Chamar no WhatsApp')}
    <button class="icone" data-a="ir" data-v="avisos" aria-label="Avisos${novos ? `, ${quantos(novos, 'novo', 'novos')}` : ''}">${ic('sino')}${novos ? `<i>${novos}</i>` : ''}</button></header>`;
}
// ---------- Trilha: a semana como um caminho, um dia por parada
const ALTURA = 96, PASSOS = [48, 80, 104, 80, 48, 80, 104]; // onde cai o centro de cada parada, em px
const caminho = (de, ate) => { let d = ''; for (let i = de; i <= ate; i++) { const x = PASSOS[i], y = ALTURA * (i + .5); d += i === de ? `M${x} ${y}` : `C${PASSOS[i - 1]} ${y - ALTURA / 2} ${x} ${y - ALTURA / 2} ${x} ${y}`; } return d; };
paginas.trilha = () => {
  const dias = semana(), total = dias.filter(d => d.treino).length, feitos = dias.filter(d => d.feito).length, i = dias.findIndex(d => d.hoje);
  const fins = `<section class="bloco"><ul class="lista">${linha('treinos', `<span class="foto">${ic('treinos')}</span>`, 'Ficha completa', 'Todos os treinos que seu personal montou')}${linha('dias', `<span class="foto">${ic('calendario')}</span>`, 'Dias de treino', 'Mudar o treino de cada dia')}</ul></section>`;
  if (!TR.length && !feitos) return { html: vazio('trilha', 'Sua ficha está a caminho', 'Assim que seu personal marcar os exercícios, a sua semana aparece aqui.') };
  if (!total && !feitos) return { html: `${vazio('trilha', 'Sua semana está vazia', 'Escolha os dias em que você treina e a trilha aparece aqui.')}${fins}` };
  return { html: `<header class="titulo junto"><h1 tabindex="-1">Sua semana</h1><p class="fraco">${total && feitos >= total ? 'Semana completa' : `${feitos} de ${quantos(total, 'treino feito', 'treinos feitos')}`}, ${diaMes(dias[0].data)} a ${diaMes(dias[6].data)}</p></header>
    <div class="trilha"><svg width="152" height="${ALTURA * 7}" aria-hidden="true"><path d="${caminho(0, 6)}"/>${i ? `<path class="andado" d="${caminho(0, i)}"/>` : ''}</svg><ol>${dias.map(parada).join('')}</ol></div>${fins}`,
    depois() { if (!tela.scrollTop) tela.querySelector('.parada.eh')?.scrollIntoView({ block: 'nearest' }); } };
};
function parada(d, i) {
  const n = DIAS[d.data.getDay()], t = d.feito ? treinoFeito(d.feito) : d.treino, falta = !d.feito && d.passou;
  const cl = `parada${d.hoje ? ' eh' : ''}${d.feito ? ' foi' : falta ? ' falta' : ''}${t ? '' : ' livre'}`;
  const bola = `<span class="bola" style="left:calc(${PASSOS[i]}px * var(--passo))">${d.feito ? ic('visto') : t ? window.CORPO.recorte(musculosDe(t)) : ic('lua')}</span>`;
  const sub = !t ? '' : d.feito ? frase(d.feito) : falta ? 'Sem registro' : S.treino?.id === t.id && d.hoje ? 'Em andamento' : resumoDe(t);
  const txt = `<span class="txt"><small>${d.hoje ? `Hoje, ${minuscula(n)}` : n}</small><b>${t ? t.nome : 'Descanso'}</b>${sub ? `<small>${sub}</small>` : ''}</span>`;
  if (!t) return `<li><div class="${cl}">${bola}${txt}</div></li>`;
  const [a, v] = d.feito ? ['ir', `feito:${d.feito.data}`] : d.hoje ? ['aba', 'hoje'] : ['ir', `treino:${t.id}`];
  return `<li><button class="${cl}" data-a="${a}" data-v="${v}"${d.hoje ? ' aria-current="date"' : ''}>${bola}${txt}<span class="fim">${seta}</span></button></li>`;
}
// avisos: a lista vem de base.js. Abrir a tela já conta como visto
paginas.avisos = () => {
  const l = avisos();
  return { titulo: 'Avisos', html: l.length ? `<section class="bloco"><ul class="lista">${l.map(a => `<li><button class="linha" data-a="${a.a}" data-v="${a.v}"><span class="foto">${ic(a.icone)}</span><span class="txt"><b>${a.nome}</b><small>${a.sub}</small></span><span class="fim">${seta}</span></button></li>`).join('')}</ul></section>`
    : vazio('sino', 'Nenhum aviso', 'Aqui aparece quando seu personal responde, quando um treino fica sem registro, quando a ficha está para vencer e quando faz tempo que você não anota o peso.'), depois() { S.vistos = l.map(a => a.id); } };
};

// ---------- Ficha: qual é o meu plano completo?
const porTipo = tipo => TR.filter(t => tipo === 'semana' ? t.grupo === 'semana' : t.grupo !== 'semana');
paginas.treinos = () => {
  if (!TR.length) return { titulo: 'Ficha completa', html: vazio('treinos', 'Sua ficha está a caminho', 'Seu personal ainda não marcou os exercícios.') };
  const extras = porTipo('extra'), n = S.personal.nome, ate = S.ficha.ate && new Date(`${S.ficha.ate}T12:00`), vale = ate ? `${ate < zero(Date.now()) ? 'venceu em' : 'vale até'} ${ate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}` : '';
  return { titulo: 'Ficha completa', html: `<header class="titulo colado"><p class="fraco">${[n ? `Montada por ${esc(n)}` : 'Ficha de exemplo', vale].filter(Boolean).join(', ')}</p></header>
    <section class="bloco"><ol class="lista">${porTipo('semana').map(t => linha(`treino:${t.id}`, `<span class="foto letra">${letraDe(t)}</span>`, t.nome, resumoDe(t))).join('')}</ol></section>
    <section class="bloco"><h2>Ver também</h2><ul class="lista">
      ${extras.length ? linha('extras', `<span class="foto">${ic('mais')}</span>`, 'Treinos extras', extras.length > 2 ? quantos(extras.length, 'treino', 'treinos') : extras.map((t, i) => i ? minuscula(t.nome) : t.nome).join(' e ')) : ''}
      ${linha('exercicios', `<span class="foto">${ic('halter')}</span>`, 'Exercícios da ficha', 'Veja como se faz cada um')}</ul></section>` };
};
paginas.extras = () => ({ titulo: 'Treinos extras', html: `<section class="bloco"><p class="fraco">Para um dia sem academia ou para somar na semana.</p><ul class="lista">${porTipo('extra').map(t => linha(`treino:${t.id}`, foto(musculosDe(t)), t.nome, resumoDe(t))).join('')}</ul></section>` });
// o aluno só vê o que o personal marcou; a lista completa fica em treinador.js
paginas.exercicios = () => { const meus = window.GRUPOS.flatMap(g => g.ids).filter(id => TR.some(t => t.itens?.some(i => i[0] === id))); return { titulo: 'Exercícios da ficha', html: MU.porMusculo(meus).map(([m, l]) => `<section class="bloco"><h2>${MU.nomeRegiao(m)}</h2><ul class="lista">${l.map(id => [id, EX[id]]).map(([id, e]) => linha(`exercicio:${id}`, foto(e.mus, e.mus2), e.nome, e.mus2.length ? `Ajudam: ${minuscula(nomes(e.mus2))}` : '')).join('')}</ul></section>`).join('') || vazio('halter', 'Nenhum exercício ainda', 'Os exercícios que seu personal marcar aparecem aqui.') }; };
const opcoes = (acao, l, v, rotulo = '') => `<div class="opcoes" role="group"${rotulo ? ` aria-labelledby="${rotulo}"` : ''}>${l.map(([id, n]) => `<button data-a="${acao}" data-v="${id}" aria-pressed="${id === v}">${n}</button>`).join('')}</div>`;

// ---------- um treino
paginas.treino = id => {
  const t = treinoDe(id); if (!t) return null;
  const l = vezes(id), mus = musculosDe(t), aqui = S.treino?.id === id;
  const corpo = t.etapas
    ? `<h2>Como vai ser</h2><ol class="lista">${t.etapas.map(([n, m]) => `<li><div class="linha"><span class="txt"><b>${n}</b></span><span class="fim num">${m} min</span></div></li>`).join('')}</ol>`
    : `<h2>Exercícios</h2><ol class="lista">${MU.porJunto(itensDe(t), e => linha(`exercicio:${e.id}`, foto(e.mus, e.mus2), e.nome, seriesTxt(e), `<span class="num">${cargaTxt(e, anterior(e.id)?.[0] ?? e.combinado)}</span>${seta}`), g => `<p class="rotulo"><b>Alternados</b> Faça os ${g.length} em seguida e descanse só no fim.</p>`)}</ol>`;
  return { titulo: '', html: `
    <section class="bloco capa"><div><h1 class="nome" tabindex="-1">${t.nome}</h1><p class="fraco">${resumoDe(t)}</p>${t.etapas ? '<p class="fraco">Pernas e fôlego</p>' : nomes(mus).toLowerCase() === t.nome.toLowerCase() ? '' : `<p class="fraco">${nomes(mus)}</p>`}</div>${window.CORPO.inteiro(mus)}</section>
    <section class="bloco">${corpo}</section>
    ${l.length ? `<section class="bloco"><h2>Últimas vezes</h2><ul class="lista">${l.slice(0, 4).map(h => linha(`feito:${h.data}`, '', diaLongo(h.data), `${frase(h)}${h.exemplo ? ', exemplo' : ''}`)).join('')}</ul></section>` : ''}
    <section class="bloco"><button class="contorno" data-a="esquecido" data-v="${id}">Anotar um treino que já fiz</button></section>`,
    rodape: `<button class="grande" data-a="comecar" data-v="${id}">${aqui ? 'Continuar treino' : 'Começar treino'}</button>` };
};

// ---------- um exercício
paginas.exercicio = id => {
  const e = EX[id]; if (!e) return null; const aluno = S.papel === 'aluno', u = aluno && anterior(id);
  return { azul: true, sobre: `<header class="barra"><button class="icone" data-a="voltar" aria-label="Voltar">${ic('voltar')}</button></header>`, palco: { ex: id, kg: u ? u[0] : 20, pisca: true, girar: true }, html: `
    <section class="bloco"><div><h1 tabindex="-1">${e.nome}</h1>${musculos(e)}</div>
      <ol class="passos">${e.passos.map(p => `<li>${p}</li>`).join('')}</ol>
      <div class="erro"><b>Erro comum: ${minuscula(e.erro)}</b>${e.correcao}</div>
      ${u ? `<ul class="lista">${linha(`carga:${id}`, '', 'Sua evolução', e.tipo === 'corpo' ? `Última vez: ${contagem(e, u[1])}` : `Última vez: ${fmt(u[0])} kg, ${contagem(e, u[1])}`)}</ul>` : ''}
      <p class="nota">${aluno ? 'Se sentir dor, pare e fale com seu personal.' : `Aparelho: ${minuscula(e.apar)}`}</p></section>` };
};
const musculos = e => `<p class="fraco"><b class="forte">${nomes(e.mus)}</b>${e.mus2.length ? `, com ajuda de ${minuscula(nomes(e.mus2))}` : ''}</p>`;
MU.musculos = musculos;

// ---------- um treino que já foi feito
paginas.feito = data => {
  const h = S.historico.find(x => x.data === +data); if (!h) return null;
  const t = treinoFeito(h);
  return { titulo: 'Treino feito', html: feitoHtml(h, { nome: t.nome, mus: t.etapas ? null : musculosDe(t) }, `${diaLongo(h.data)}${h.depois ? ', anotado depois' : ''}${h.exemplo ? ', exemplo' : ''}`, h.humor ? `Você achou ${minuscula(h.humor)}` : '', `<button class="link perigo so" data-a="apagarFeito" data-v="${h.data}">Apagar este registro</button>`, MU.feedback.dele(h)), depois() { delete S.respostas[h.data]?.nova; } };
};
// o mesmo resumo para o aluno e para o personal. mus vazio: treino de cardio, sem séries
const feitoHtml = (h, t, dia, humor, fim = '', falas = '') => { const c = contasDe(h); return `
    <section class="bloco capa"><div><h2 class="nome">${t.nome}</h2><p class="fraco">${dia}</p>${horario(h) ? `<p class="fraco">${horario(h)}</p>` : ''}${humor ? `<p class="fraco">${humor}</p>` : ''}</div>${window.CORPO.inteiro(t.mus || musculosDe({}))}</section>${falas}
    <section class="bloco">${numeros([c.kg && [fmt(c.kg, 0), 'kg no total'], !c.kg && c.reps && [c.reps, c.reps === 1 ? 'repetição' : 'repetições'], c.series && [c.series, c.series === 1 ? 'série' : 'séries'], h.min && [h.min, h.min === 1 ? 'minuto' : 'minutos']])}
    ${!t.mus ? '' : `<ul class="lista">${Object.entries(h.ex || {}).filter(([id, s]) => EX[id] && s.some(Boolean)).map(([id, s]) => linha(`exercicio:${id}`, foto(EX[id].mus, EX[id].mus2), EX[id].nome, s.filter(Boolean).map(x => EX[id].tipo === 'corpo' ? `${x[1]}${unDe(EX[id]).curto}` : serieTxt(EX[id], x)).join(', '))).join('')}</ul>`}
    ${fim}</section>`; };
MU.feitoHtml = feitoHtml;
const numeros = l => `<div class="numeros">${l.filter(Boolean).map(([n, t]) => `<p><b>${n}</b>${t}</p>`).join('')}</div>`;
MU.numeros = numeros;
acoes.apagarFeito = data => abrir('Apagar este registro?', '<p>Ele sai do calendário e da sua evolução. Não dá para desfazer.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Apagar</button></div>', { sim() { S.historico = S.historico.filter(h => h.data !== +data); delete S.respostas[data]; fechar(); MU.voltar(); avisar('Registro apagado'); } });

// ---------- Evolução: estou melhorando? Primeiro a resposta, depois os detalhes
paginas.evolucao = () => {
  const l = cargas(), sobe = l.filter(x => x.dif > 0 && !x.corpo).sort((a, b) => b.dif - a.dif || b.ate - a.ate), desce = l.filter(x => x.dif < 0 && !x.corpo), peso = pesosEmOrdem().pop();
  return { titulo: 'Evolução', html: `${avisoExemplo()}
    <section class="bloco">${resposta()}</section>
    ${l.length ? `<section class="bloco"><h2>${!sobe.length ? 'Suas cargas' : sobe.length >= desce.length ? 'Você está pegando mais peso' : 'Cargas que subiram'}</h2>
      ${sobe.length ? `<ul class="lista">${sobe.slice(0, 3).map(x => linha(`carga:${x.id}`, '', EX[x.id].nome, `Desde ${diaMes(x.t)}`, `<span class="num largo"><span aria-hidden="true">${fmt(x.de)} → ${fmt(x.ate)} kg</span><span class="oculto">de ${fmt(x.de)} para ${fmt(x.ate)} kg</span></span>${seta}`)).join('')}</ul>` : '<p class="fraco">Quando você aumentar o peso de um exercício, ele aparece aqui.</p>'}<button class="link so" data-a="ir" data-v="cargas">Ver todas as cargas</button></section>` : ''}
    <section class="bloco"><h2>Ver também</h2><ul class="lista">
      ${linha('corpo', `<span class="foto">${ic('regua')}</span>`, 'Peso e medidas', peso ? `${fmt(peso.kg, 1)} kg, ${quando(peso.data)}` : 'Nada anotado ainda')}
      ${linha('calendario', `<span class="foto">${ic('calendario')}</span>`, 'Calendário de treinos', 'Os dias em que você treinou')}</ul></section>` };
};
// a comparação é justa: este mês até hoje contra o mês passado até o mesmo dia
function resposta() {
  const h = new Date(), dia = h.getDate(), doMes = k => { const a = new Date(h.getFullYear(), h.getMonth() + k, 1), b = new Date(h.getFullYear(), h.getMonth() + k + 1, 1); return { nome: a.toLocaleDateString('pt-BR', { month: 'long' }), l: S.historico.filter(x => x.data >= +a && x.data < +b) }; };
  const m = doMes(0), a = doMes(-1), n = m.l.length, antes = a.l.filter(x => new Date(x.data).getDate() <= dia).length, dif = n - antes;
  if (!S.historico.length) return '<div class="resposta"><div><b>Falta o primeiro treino</b><p>Quando você terminar um, a resposta aparece aqui.</p></div></div>';
  const sub = !a.l.length ? (n ? 'É o seu primeiro mês anotado aqui.' : 'Hoje é um bom dia para voltar.') : dif ? `${Math.abs(dif)} a ${dif > 0 ? 'mais' : 'menos'} que em ${a.nome} até o dia ${dia}` : `Igual a ${a.nome} até o dia ${dia}`;
  return `<div class="resposta${n && (dif >= 0 || !a.l.length) ? ' boa' : ''}">${ic(dif > 0 ? 'evolucao' : 'calendario')}<div><b>${n ? quantos(n, 'treino', 'treinos') : 'Nenhum treino'} em ${m.nome}</b><p>${sub}</p></div></div>`;
}
let mes = 0;
paginas.calendario = () => {
  const h = new Date(), ini = new Date(h.getFullYear(), h.getMonth() + mes, 1), fim = new Date(ini.getFullYear(), ini.getMonth() + 1, 0).getDate(), vazios = (ini.getDay() + 6) % 7;
  const doMes = S.historico.filter(x => { const d = new Date(x.data); return d.getMonth() === ini.getMonth() && d.getFullYear() === ini.getFullYear(); }), por = Object.fromEntries(doMes.map(x => [new Date(x.data).getDate(), x])), nome = ini.toLocaleDateString('pt-BR', { month: 'long' });
  return { titulo: 'Calendário de treinos', html: `${avisoExemplo()}<section class="bloco"><div class="topo meio"><button class="icone" data-a="mes" data-v="-1" aria-label="Mês anterior">${ic('voltar')}</button><h2 aria-live="polite">${maiuscula(nome)} ${ini.getFullYear()}</h2><button class="icone" data-a="mes" data-v="1" aria-label="Próximo mês"${mes >= 0 ? ' disabled' : ''}>${seta}</button></div>
    <div class="mes">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(d => `<span class="cab" aria-hidden="true">${d}</span>`).join('')}${'<span></span>'.repeat(vazios)}${Array.from({ length: fim }, (_, i) => { const d = i + 1, x = por[d], eh = !mes && d === h.getDate() ? ' eh' : ''; return x ? `<button class="fez${eh}" data-a="ir" data-v="feito:${x.data}" aria-label="Dia ${d}: ${treinoFeito(x).nome}">${d}</button>` : `<span class="${eh}">${d}</span>`; }).join('')}</div>
    <p class="frase">${doMes.length ? `<b>${quantos(doMes.length, 'treino', 'treinos')}</b> em ${nome}. Toque em um dia azul para ver.` : `Nenhum treino em ${nome}.`}</p></section>
  <section class="bloco"><h2>Últimos treinos</h2>${S.historico.length ? `<ul class="lista">${S.historico.slice(0, 6).map(linhaFeita).join('')}</ul>` : '<p class="fraco">Quando você terminar um treino, ele aparece aqui.</p>'}</section>` };
};
acoes.mes = v => { mes = Math.min(0, mes + +v); desenhar(); };
const maior = s => s.filter(Boolean).reduce((a, b) => b[0] > a[0] || b[0] === a[0] && b[1] > a[1] ? b : a);
const pontosDe = id => comExercicio(id).slice(0, 12).reverse().map(h => { const m = maior(h.ex[id]), corpo = EX[id].tipo === 'corpo'; return { t: h.data, v: corpo ? m[1] : m[0], txt: serieTxt(EX[id], m) }; });
const cargas = () => Object.keys(EX).map(id => ({ id, p: pontosDe(id) })).filter(x => x.p.length).map(({ id, p }) => ({ id, p, corpo: EX[id].tipo === 'corpo', t: p[0].t, de: p[0].v, ate: p[p.length - 1].v, dif: p[p.length - 1].v - p[0].v }));
paginas.cargas = () => {
  const l = cargas();
  return { titulo: 'Todas as cargas', html: l.length ? `<section class="bloco"><p class="fraco">A maior carga de cada treino. Toque para ver o gráfico.</p><ul class="lista">${l.map(x => { const u = unDe(EX[x.id]), un = x.corpo ? u.curto : ' kg'; return linha(`carga:${x.id}`, '', EX[x.id].nome, x.dif ? `${x.dif > 0 ? 'Subiu' : 'Baixou'} ${fmt(Math.abs(x.dif))}${un || (Math.abs(x.dif) === 1 ? ' repetição' : ' repetições')} desde ${diaMes(x.t)}` : x.p.length < 2 ? 'Primeiro registro' : 'Igual desde o começo', `${risco(x.p)}<span class="num largo">${fmt(x.ate)}${un || ' rep.'}</span>`); }).join('')}</ul></section>` : vazio('halter', 'Nenhuma carga ainda', 'As cargas aparecem aqui depois do seu primeiro treino.') };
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
const mudanca = (dif, un, t) => dif ? `${dif > 0 ? 'Subiu' : 'Baixou'} ${fmt(Math.abs(dif), 1)} ${un} desde ${diaMes(t)}` : `Igual a ${diaMes(t)}`;
paginas.corpo = () => {
  const l = pesosEmOrdem(), u = l[l.length - 1], m = [...S.medidas].sort((a, b) => a.data - b.data);
  return { titulo: 'Peso e medidas', html: `${avisoExemplo()}<section class="bloco"><h2>Peso</h2>${u ? pesoHtml(l) : '<p class="fraco">Anote de vez em quando para ver a linha aqui.</p>'}<button class="contorno" data-a="peso">Anotar peso</button></section>
    <section class="bloco"><h2>Medidas</h2>${m.length ? medidasHtml(m) : '<p class="fraco">Com uma fita métrica dá para ver mudanças que a balança não mostra.</p>'}<button class="contorno" data-a="medir">Anotar medidas</button>${m.length ? `<button class="link so" data-a="apagarMedida">Apagar a última anotação</button>` : ''}</section>
    ${u ? `<section class="bloco"><h2>Pesos anotados</h2><ul class="lista">${[...l].reverse().slice(0, 12).map(p => `<li><div class="linha"><span class="txt">${diaLongo(p.data)}</span><span class="fim num">${fmt(p.kg, 1)} kg</span><button class="icone" data-a="apagarPeso" data-v="${p.data}" aria-label="Apagar ${fmt(p.kg, 1)} kg de ${diaMes(p.data)}">${ic('x')}</button></div></li>`).join('')}</ul></section>` : ''}`, depois: ligarGrafico };
};
// servem também para o personal, que vê os do aluno (acompanhar.js)
function pesoHtml(l) {
  l = [...l].sort((a, b) => a.data - b.data); const u = l[l.length - 1];
  return `<div class="destaque"><p class="valor">${fmt(u.kg, 1)}<small> kg</small></p><p class="fraco">${maiuscula(quando(u.data))}${l.length > 1 ? `. ${mudanca(u.kg - l[0].kg, 'kg', l[0].data)}` : ''}</p></div>
    ${grafico(l.slice(-12).map(p => ({ t: p.data, v: p.kg, txt: `${fmt(p.kg, 1)} kg` })), ' kg', 'Toque na linha para ver cada dia.')}`;
}
function medidasHtml(m) {
  m = [...m].sort((a, b) => a.data - b.data);
  return `<ul class="lista">${Object.entries(MEDIDAS).map(([k, n]) => { const v = m.filter(x => x[k]); if (!v.length) return ''; const f = v[v.length - 1]; return `<li><div class="linha"><span class="txt"><b>${n}</b><small>${v.length > 1 ? mudanca(f[k] - v[0][k], 'cm', v[0].data) : maiuscula(quando(f.data))}</small></span><span class="fim num largo">${fmt(f[k], 1)} cm</span></div></li>`; }).join('')}</ul>`;
}
Object.assign(MU, { pesoHtml, medidasHtml, ligarGrafico });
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
  const p = S.perfil, n = Object.values(S.agenda).filter(Boolean).length, item = (rota, icone, nome, sub) => linha(rota, `<span class="foto">${ic(icone)}</span>`, nome, sub);
  return { html: `<header class="titulo junto"><h1 tabindex="-1">${p.nome ? esc(p.nome) : 'Perfil'}</h1>${p.objetivo ? `<p class="fraco">Objetivo: ${esc(minuscula(p.objetivo))}</p>` : ''}</header>
    <section class="bloco"><h2>Seu treino</h2><ul class="lista">
      ${item('treinos', 'treinos', 'Ficha completa', 'Todos os treinos da semana')}
      ${item('evolucao', 'evolucao', 'Evolução', 'Cargas, peso e calendário')}
      ${item('dias', 'calendario', 'Dias de treino', quantos(n, 'dia por semana', 'dias por semana'))}</ul></section>
    <section class="bloco"><h2>Sua conta</h2><ul class="lista">
      ${item('dados', 'perfil', 'Meus dados', p.nome ? 'Nome e objetivo' : 'Coloque seu nome')}
      ${item('personal', 'conversa', 'Meu personal', esc(S.personal.nome))}
      ${item('avaliacoes', 'avaliacao', 'Avaliações', 'Saúde, peso e medidas')}
      ${item('mensalidade', 'recibo', 'Mensalidade', 'Exemplo de como vai ficar')}
      ${item('arquivos', 'arquivo', 'Arquivos', 'Ainda não funciona')}
    </ul></section>
    <section class="bloco"><h2>Aplicativo</h2><ul class="lista">
      ${item('config', 'ajustes', 'Configurações', `Tema, som${MU.vibra ? ', vibração' : ''} e boneco`)}</ul><button class="contorno" data-a="sair">Sair</button><p class="nota">Mais Uma ${MU.VERSAO}, versão de teste.</p></section>` };
};
paginas.arquivos = () => ({ titulo: 'Arquivos', html: vazio('arquivo', 'Nenhum arquivo', 'Aqui vai ficar o que seu personal mandar, como dieta e exames. Essa parte ainda não funciona nesta versão.') });

// avaliações: um questionário curto de saúde, para mostrar ao personal, e o caminho para as medidas
const PERGUNTAS = ['Algum médico já disse que você tem um problema no coração?', 'Você sente dor no peito quando faz esforço?', 'No último mês, sentiu dor no peito em repouso?', 'Você já desmaiou ou teve tontura forte?', 'Tem dor ou problema em osso, coluna ou articulação que piora com exercício?', 'Toma remédio para pressão ou para o coração?', 'Está em gravidez ou fez cirurgia há pouco tempo?'];
const respondeu = () => PERGUNTAS.every((_, i) => S.saude.r[i]);
paginas.avaliacoes = () => { const m = [...S.medidas].sort((a, b) => b.data - a.data)[0]; return { titulo: 'Avaliações', html: `<section class="bloco"><ul class="lista">
  ${linha('saude', `<span class="foto">${ic('avaliacao')}</span>`, 'Questionário de saúde', respondeu() ? `Respondido ${quando(S.saude.data)}` : `${PERGUNTAS.length} perguntas de sim ou não`)}
  ${linha('corpo', `<span class="foto">${ic('regua')}</span>`, 'Peso e medidas', m ? `Última medida: ${quando(m.data)}` : 'Nenhuma medida ainda')}</ul></section>` }; };
paginas.saude = () => {
  const sim = PERGUNTAS.some((_, i) => S.saude.r[i] === 's');
  return { titulo: 'Questionário de saúde', html: `<section class="bloco"><p class="fraco">Responda e mostre ao seu personal antes de começar.</p><ol class="perguntas">${PERGUNTAS.map((p, i) => `<li><p id="q${i}">${p}</p>${opcoes('saude', [[`${i}|s`, 'Sim'], [`${i}|n`, 'Não']], `${i}|${S.saude.r[i]}`, `q${i}`)}</li>`).join('')}</ol>
    <div role="status">${respondeu() ? (sim ? '<div class="erro"><b>Fale com um médico antes de treinar.</b>Você marcou pelo menos um sim. Mostre estas respostas ao médico e ao seu personal.</div>' : '<p class="frase"><b>Você marcou não em tudo.</b> Se algo mudar, volte aqui e responda de novo.</p>') : ''}</div>
    <p class="nota">Este questionário não substitui uma consulta. As respostas ficam só neste aparelho.</p></section>` };
};
acoes.saude = v => { const [i, r] = v.split('|'); S.saude.r[i] = r; S.saude.data = Date.now(); desenhar(); };
const campo = (k, rotulo, mais = '') => `<label class="campo">${rotulo}<input data-c="perfil" name="${k}" autocomplete="off" value="${esc(S.perfil[k])}" ${mais}></label>`;
const escolha = (c, nome, l, v) => `<select data-c="${c}" name="${nome}">${l.map(([id, n]) => `<option value="${id}"${id === v ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
mudou.perfil = el => { S.perfil[el.name] = el.value.trim(); };
paginas.dados = () => ({ titulo: 'Meus dados', html: `<section class="bloco">${campo('nome', 'Nome', 'maxlength="40"')}
  <label class="campo">Objetivo${escolha('perfil', 'objetivo', [['', 'Escolher'], ...['Ganhar músculo', 'Perder gordura', 'Ganhar força', 'Cuidar da saúde'].map(x => [x, x])], S.perfil.objetivo)}</label>
  <p class="nota">Salva sozinho. O peso fica em Evolução, em Peso e medidas.</p></section>` });
mudou.dia = el => { S.agenda[el.name] = el.value; avisar('Semana atualizada'); };
paginas.dias = () => ({ titulo: 'Dias de treino', html: !TR.length ? vazio('calendario', 'Sua ficha está a caminho', 'Os dias aparecem aqui quando seu personal marcar os exercícios.') : `<section class="bloco"><p class="fraco">Escolha o treino de cada dia. A tela Início segue o que você marcar aqui.</p><ul class="lista">${[1, 2, 3, 4, 5, 6, 0].map(d => `<li><label class="linha"><span class="txt"><b>${DIAS[d]}</b></span>${escolha('dia', d, [['', 'Descanso'], ...TR.map(t => [t.id, t.nome])], S.agenda[d])}</label></li>`).join('')}</ul></section>` });
paginas.mensalidade = () => {
  const v = i => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + i, 10); }, prox = v(new Date().getDate() > 10 ? 1 : 0);
  return { titulo: 'Mensalidade', html: `<p class="faixa"><span>Tela de exemplo. O pagamento ainda não funciona pelo aplicativo.</span></p><section class="bloco"><div class="destaque"><p class="valor">R$ 150</p><p class="fraco">Vence em ${prox.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}</p></div></section>
    <section class="bloco"><h2>Pagamentos</h2><ul class="lista">${[1, 2, 3].map(i => { const d = new Date(prox.getFullYear(), prox.getMonth() - i, 10); return `<li><div class="linha"><span class="txt"><b>${maiuscula(d.toLocaleDateString('pt-BR', { month: 'long' }))}</b><small>R$ 150</small></span><span class="fim"><span class="ok">${ic('visto')}Pago</span></span></div></li>`; }).join('')}</ul></section>` };
};
const chave = (k, nome, sub) => `<li><label class="linha"><span class="txt"><b>${nome}</b><small>${sub}</small></span><input type="checkbox" role="switch" data-c="chave" name="${k}"${S.config[k] ? ' checked' : ''}></label></li>`;
mudou.chave = el => { S.config[el.name] = el.checked; };
acoes.temaCor = v => { S.config.tema = v; MU.tema(); desenhar(); };
acoes.testarSom = () => { MU.ligarAudio(); MU.bip(); avisar(S.config.som || MU.vibra && S.config.vibrar ? 'Assim avisa o fim do descanso' : `Som${MU.vibra ? ' e vibração estão desligados' : ' desligado'}`); };
paginas.config = () => S.papel === 'personal' ? { titulo: 'Configurações', html: `
  <section class="bloco"><h2>Tema</h2>${opcoes('temaCor', [['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']], S.config.tema)}</section>
  <section class="bloco"><h2>Exercícios</h2><ul class="lista">${chave('boneco', 'Boneco 3D', 'Desligado, mostra o desenho dos músculos')}</ul></section>
  <section class="bloco"><h2>Seus dados</h2><button class="contorno perigo" data-a="zerar">Apagar tudo e recomeçar</button><p class="nota">Seu cadastro, os alunos e as fichas também ficam no servidor: é assim que a senha abre no celular de cada um e que o seu código traz tudo de volta.</p></section>` } : ({ titulo: 'Configurações', html: `
  <section class="bloco"><h2>Tema</h2>${opcoes('temaCor', [['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']], S.config.tema)}</section>
  <section class="bloco"><h2>Durante o treino</h2><ul class="lista">
    ${chave('som', 'Som', 'Toca quando o descanso acaba')}${MU.vibra ? chave('vibrar', 'Vibração', 'Vibra quando o descanso acaba') : ''}${chave('tela', 'Tela sempre acesa', 'O celular não apaga no meio do treino')}${chave('boneco', 'Boneco 3D', 'Desligado, mostra o desenho dos músculos')}</ul>
    <button class="contorno" data-a="testarSom">Testar som${MU.vibra ? ' e vibração' : ''}</button>${MU.vibra ? '' : '<p class="nota">No iPhone, tire do modo silencioso para ouvir. Ele não deixa este tipo de aplicativo vibrar.</p>'}</section>
  <section class="bloco"><h2>Seus dados</h2>${temExemplo() ? '<button class="contorno" data-a="limparExemplos">Apagar só os exemplos</button>' : ''}<button class="contorno perigo" data-a="zerar">Apagar meus registros</button>${MU.registros.tem() ? `${S.leva?.chave && MU.registros.outras().length ? '<button class="contorno" data-a="deOutraFicha">Trazer registros de outra ficha</button>' : ''}<p class="nota">${MU.registros.estadoTxt()} Treinos feitos, peso e medidas ficam ligados à sua senha, e o seu personal acompanha. Se trocar de celular, entre com ela e tudo volta.</p>` : '<p class="nota">Seus treinos, pesos e medidas ficam guardados só neste aparelho.</p>'}</section>` });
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
