// O lado do personal, em quatro abas: Alunos (cadastro, senha e ficha de cada um), Fichas (as prontas, em fichas.js), Avaliações (em avaliacao.js) e Perfil. A lista completa de exercícios só abre de dentro de uma ficha.
// O que ele marca aqui é tudo o que o aluno vê: base.js leva a ficha para as telas do aluno quando ele entra.
{
const { S, EX, $, tela, fmt, esc, minuscula, quantos, DIAS, iso, itensDe, JUNTOS, juntoNome, blocosDe, seguidos, juntos, musculosDe, minutosDe, unDe, seriesTxt, alunoDe, guardar, avisar, paginas, acoes, mudou, desenhar, ir, abrir, fechar, numero, ic, linha, foto, vazio, dado, quadros, diaMes } = MU;
const SEMANA = [1, 2, 3, 4, 5, 6, 0], LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', LISTA0 = window.GRUPOS.flatMap(g => g.ids);
let LISTA = LISTA0, TOTAL = LISTA.length;
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const tempo = s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`;

const relogio = s => s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
// ---------- Alunos
const temExercicio = a => a.treinos.some(t => (t.itens || t.etapas).length);
const situacao = a => {
  if (!temExercicio(a)) return dado('fichas', 'Sem ficha', 'olho'); if (MU.temRascunho(a)) return dado('fichas', 'Falta mandar', 'olho');
  const venceu = a.ate < iso(Date.now()), d = a.ate && diaMes(`${a.ate}T12:00`);
  return MU.acompanhar.naLista(a) + (d ? dado('calendario', d, venceu ? 'ruim' : '', `${venceu ? 'Ficha venceu em' : 'Ficha até'} ${d}`) : '');
};
const linhaDe = a => linha(`aluno:${a.id}`, MU.retrato('', a), esc(a.nome), (MU.cad?.selo(a) || '') + situacao(a));
// sem e-mail, perder o celular é perder os alunos: a lista lembra quem começou antes de existir a conta
const lembrete = () => S.nuvem?.email ? '' : `<button class="guarda" data-a="ir" data-v="conta"><span class="txt"><b>Cadastre seu e-mail</b><small>Para não perder seus alunos</small></span>${ic('seta')}</button>`;
MU.situacao = situacao;
const temAluno = () => S.alunos.some(a => !a.exemplo), listaAlunos = () => `<ul class="lista">${S.alunos.map(linhaDe).join('')}</ul>`; // o aluno de exemplo não conta
// com muita gente, um campo para achar pelo nome; sem acento e sem maiúscula também acha
let procurado = '', digitou = 0;
const buscaAluno = () => S.alunos.length > 8 ? `<label class="busca">${ic('busca')}<span class="oculto">Procurar aluno</span><input id="a-busca" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Procurar" value="${esc(procurado)}"></label><p class="fraco" id="a-nada" role="status" hidden>Ninguém com esse nome</p>` : '';
const ligaAlunos = () => {
  const c = $('a-busca'); if (!c) return;
  const mostra = () => { const q = limpa(c.value.trim()); let n = 0; c.closest('section').querySelectorAll('.lista > li').forEach(li => { li.hidden = !limpa(li.querySelector('b').textContent).includes(q); n += !li.hidden; }); $('a-nada').hidden = !!n; };
  c.addEventListener('input', () => { procurado = c.value; digitou = Date.now(); mostra(); }); mostra();
  if (Date.now() - digitou < 2500) { c.focus({ preventScroll: true }); c.setSelectionRange(c.value.length, c.value.length); } // a lista se atualizou no meio da digitação
};
paginas.alunos = () => ({ depois() { MU.acompanhar.olhar(); ligaAlunos(); }, html: `<section class="bloco">${MU.chegada.personal()}${lembrete()}${temAluno() ? `${MU.atencao.inicio()}${MU.cobranca.entrada()}<div class="lado"><h2>Alunos</h2>${MU.botaoConvidarVarios()}</div>${buscaAluno()}${listaAlunos()}` : ''}</section>
  ${!temAluno() && S.alunos.length ? `<section class="bloco"><h2>Veja como fica</h2>${MU.botaoExemplo('personal', 'contorno')}${listaAlunos()}${quadros([MU.atencao.entrada(), MU.feedback.entrada()])}</section>` : ''}`,
  rodape: '<button class="grande" data-a="novoAluno">Novo aluno</button>' });
function pedeNome({ titulo, rotulo, valor = '', exemplo = '', botao, falta, nota = '' }, feito) {
  const criar = () => {
    const c = $('na-nome'), nome = c.value.trim(); if (!nome) { $('na-erro').textContent = falta; c.setAttribute('aria-invalid', 'true'); setTimeout(() => c.focus()); return; }
    fechar(); feito(nome);
  };
  abrir(titulo, `${nota && `<p>${nota}</p>`}<label class="campo">${rotulo}<input id="na-nome" autocomplete="off" autocapitalize="words" maxlength="40" enterkeyhint="done" aria-describedby="na-erro" value="${esc(valor)}" placeholder="${esc(exemplo)}"></label><p id="na-erro" class="recado" role="alert"></p><button class="grande" data-f="criar">${botao}</button>`, { criar });
  const c = $('na-nome'); c.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); criar(); } }); c.focus({ preventScroll: true }); if (valor) c.select();
}
// ---------- um aluno: a senha, os treinos e a validade
const diasDe = (a, t) => SEMANA.filter(d => a.agenda[d] === t.id);
const letraNa = (a, t) => { const i = a.treinos.filter(x => x.grupo === 'semana').indexOf(t); return i < 0 ? '' : LETRAS[i] || i + 1; };
const cabe = t => t.etapas ? dado('relogio', `${minutosDe(t)} min`) : t.itens.length ? dado('halter', t.itens.length, '', quantos(t.itens.length, 'exercício', 'exercícios')) : dado('halter', 'Vazio', 'olho');
const quandoDe = (a, t) => { const d = diasDe(a, t); return d.length ? dado('calendario', d.map(x => DIAS[x].slice(0, 3)).join(' '), '', juntos(d.map(x => DIAS[x]))) : t.grupo === 'extra' ? dado('mais', 'Extra') : dado('calendario', 'Sem dia', 'olho'); };
const listaTreinos = a => {
  const l = a.treinos.map(t => { const l = letraNa(a, t); const m = musculosDe(t); return linha(`ficha:${a.id}/${t.id}`, l ? `<span class="foto letra" aria-hidden="true">${l}</span>` : m.length ? foto(m) : `<span class="foto">${ic('halter')}</span>`, esc(t.nome), quandoDe(a, t) + cabe(t)); });
  return `${l.length ? `<ul class="lista">${l.join('')}</ul>` : ''}<button class="${l.length ? 'contorno' : 'grande'}" data-a="novoTreino" data-v="${a.id}">Novo treino</button>`;
};
paginas.aluno = id => {
  const a = alunoDe(id); if (!a) return null;
  const novo = !temExercicio(a), fichaDele = `<section class="bloco"><h2>Ficha</h2>${listaTreinos(a)}
      ${temExercicio(a) ? `<div class="dupla atalhos"><button class="contorno" data-a="verComoAluno" data-v="${a.id}">Ver como aluno</button><button class="contorno" data-a="fichaPdf" data-v="${a.id}">Baixar PDF</button><button class="contorno" data-a="usarPronta" data-v="${a.id}">Usar pronta</button><button class="contorno" data-a="salvarPronta" data-v="${a.id}">Salvar pronta</button></div>` : `<button class="contorno" data-a="usarPronta" data-v="${a.id}">Usar ficha pronta</button>`}<button class="link so" data-a="ir" data-v="colarFicha:${a.id}">Colar ficha</button></section>`; // sem ficha, é a primeira coisa da tela
  return { titulo: esc(a.nome), depois() { MU.acompanhar.olhar(); MU.acompanhar.ver(a); }, html: `${novo ? fichaDele : ''}
    <section class="bloco"><div class="senha"><span class="txt"><small>Senha</small><b class="num${MU.nuvem.tem(a) ? '' : ' falta'}" id="a-senha" data-id="${a.id}">${MU.nuvem.senhaTxt(a)}</b></span><button class="icone" id="a-copiar"${MU.nuvem.tem(a) ? '' : ' disabled'} data-a="copiarSenha" data-v="${a.id}" aria-label="Copiar a senha">${ic('copiar')}</button></div>
      <p class="nota" id="a-estado" role="status">${MU.nuvem.estadoTxt(a)}</p>${MU.convite(a, 'link so')}${quadros([MU.acompanhar.entrada(a), ...MU.cad.entradas(a), MU.avaliacao.entrada(a), MU.evitar.entrada(a)])}${MU.cobranca.linha(a)}</section>
    ${novo ? '' : fichaDele}
    <section class="bloco"><h2>Período</h2><div class="dois"><label class="campo">Início<input type="date" id="a-desde" data-c="prazo" name="${a.id}" value="${a.desde || ''}"></label><label class="campo">Fim<input type="date" id="a-ate" data-c="prazo" name="${a.id}" value="${a.ate}"></label></div><p id="a-prazo" class="recado" role="alert"></p>
      <button class="link perigo so" data-a="excluirAluno" data-v="${a.id}">Excluir aluno</button></section>`,
    rodape: MU.botaoMandar(a) };
};
// o que o personal monta fica com ele até este toque: o aluno só vê a ficha mandada
acoes.mandarFicha = id => { const a = alunoDe(id); if (!a) return; MU.mandou(a); guardar(); MU.nuvem.logo(0); desenhar(); avisar('Ficha enviada'); };
acoes.fichaPdf = id => MU.papel.ficha(alunoDe(id));
async function copiar(txt) {
  try { await navigator.clipboard.writeText(txt); return true; } catch { // dentro do APK não existe: copia do jeito antigo
    const c = document.createElement('textarea'); c.value = txt; c.className = 'oculto'; c.readOnly = true; MU.app.append(c); c.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* fica sem copiar */ } c.remove(); return ok;
  }
}
acoes.copiarSenha = async id => avisar(await copiar(alunoDe(id).senha) ? 'Senha copiada' : 'Não deu para copiar. Anote a senha.');
mudou.prazo = c => {
  const a = alunoDe(c.name), i = $('a-desde'), f = $('a-ate'); if (!i.validity.valid || !f.validity.valid) return; const ruim = i.value && f.value && f.value < i.value;
  $('a-prazo').textContent = ruim ? 'O fim precisa ser depois do início.' : ''; if (ruim) return;
  a.desde = i.value || a.desde; a.ate = f.value; avisar(c === f && !f.value ? 'Ficha sem data para vencer' : 'Período atualizado');
};
acoes.excluirAluno = id => abrir('Excluir este aluno?', `<p>A ficha e os registros de <b>${esc(alunoDe(id).nome)}</b> (cadastro, anamnese, avaliações, treinos feitos, peso e medidas) somem e a senha para de funcionar. Não dá para desfazer.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Excluir</button></div>`, { sim() {
  if (!alunoDe(id).exemplo) MU.nuvem.tirou(id); MU.acompanhar.esquece(id); MU.avaliacao.esquece(id);
  S.alunos = S.alunos.filter(a => a.id !== id); delete S.guardados[id]; for (const k of Object.keys(S.analises)) if (k.startsWith(`${id}/`)) delete S.analises[k]; if (S.aluno === id) { S.aluno = null; Object.assign(S, MU.branco()); }
  fechar(); MU.aba('alunos'); avisar('Aluno excluído');
} });

// ---------- um treino da ficha: nome, dias e exercícios
const prontaDe = id => S.fichas.find(f => f.id === id), donoDe = id => alunoDe(id) || prontaDe(id); // aluno ou ficha pronta: os dois têm nome, treinos e agenda
const acha = arg => { const [al, tr] = String(arg).split('/'), a = donoDe(al), t = a?.treinos.find(x => x.id === tr); return t ? { a, t } : null; };
const daTela = () => acha(MU.topo().split(':')[1]);
// o personal escolhe os dias na hora; um dia que já tem treino mostra a letra dele e, se for tocado, passa para o novo
acoes.novoTreino = id => {
  const a = donoDe(id), n = a.treinos.filter(t => t.grupo === 'semana').length, nome = `Treino ${LETRAS[n] || n + 1}`, dias = new Set();
  abrir(nome, `<div class="campo" role="group" aria-labelledby="n-dias"><span id="n-dias">Em que dias?</span><div class="dias">${SEMANA.map(d => { const t = a.treinos.find(x => x.id === a.agenda[d]), l = t ? letraNa(a, t) : ''; return `<button data-f="dia" data-v="${d}" aria-pressed="false" aria-label="${DIAS[d]}${t ? `, hoje ${esc(t.nome)}` : ''}">${DIAS[d].slice(0, 3)}${l ? `<small>${l}</small>` : ''}</button>`; }).join('')}</div></div><div class="base"><button class="grande" data-f="cria">Criar</button></div>`, {
    dia(d, b) { dias[dias.has(d) ? 'delete' : 'add'](d); b.setAttribute('aria-pressed', dias.has(d)); },
    cria() {
      const t = { id: novoId(), nome, grupo: 'semana', itens: [] }; a.treinos.splice(n ? a.treinos.findLastIndex(x => x.grupo === 'semana') + 1 : 0, 0, t);
      for (const d of dias) a.agenda[d] = t.id; fechar(); ir(`ficha:${a.id}/${t.id}`);
    }
  });
};
mudou.cargaLinha = c => { // a carga ajustada na própria linha, sem abrir o exercício
  const { t } = daTela(), it = t.itens[+c.name], v = c.value.trim().replace(',', '.'), n = v === '' ? 0 : Number(v);
  if (Number.isFinite(n) && n >= 0) it[4] = Math.min(500, Math.round(n * 4) / 4); else avisar('Escreva só o número');
  c.value = it[4] ? fmt(it[4]) : '';
};
paginas.ficha = arg => {
  filtro = semFiltro();
  const f = acha(arg); if (!f) return null; const { a, t } = f;
  const itens = t.etapas ? t.etapas.map(([n, m], i) => `<li><button class="linha" data-a="etapa" data-v="${i}"><span class="txt"><b>${esc(n)}</b><small>${m} min</small></span><span class="fim">${ic('seta')}</span></button></li>`)
    : itensDe(t).length ? [MU.porJunto(itensDe(t), (e, i) => `<li class="ex"><button class="linha" data-a="item" data-v="${i}">${foto(e.mus, e.mus2)}<span class="txt"><b>${e.nome}</b><small>${dado('lapis', MU.serieTxtFicha(e), 'muda')}${e.junto.length > 1 ? '' : dado('relogio', relogio(e.descanso), '', `Descanso de ${tempo(e.descanso)}`)}${e.drop ? dado('', 'Drop-set') : ''}${e.cadencia ? dado('', esc(e.cadencia), '', `Cadência ${esc(e.cadencia)}`) : ''}${MU.evitar.evita(a, e.id) ? MU.evitar.aviso() : ''}</small></span>${e.tipo === 'corpo' || e.varia ? `<span class="fim">${ic('seta')}</span>` : ''}</button>${e.tipo === 'corpo' || e.varia ? '' : `<label class="kg-linha"><input data-c="cargaLinha" name="${i}" inputmode="decimal" autocomplete="off" enterkeyhint="done" maxlength="6" placeholder="livre" aria-label="Carga em quilos de ${e.nome}. Vazio: o aluno escolhe" value="${e.combinado ? fmt(e.combinado) : ''}"><small>kg</small></label>`}</li>`, g => `<div class="lado"><p class="rotulo"><b>${juntoNome(g)}</b>${MU.circuito(g) ? ` ${MU.circTxt(g) || quantos(g[0].series, 'volta', 'voltas')}` : ''} ${dado('relogio', relogio(g[g.length - 1].descanso), '', `Descanso de ${tempo(g[g.length - 1].descanso)} no fim`)}</p><button class="link" data-a="separar" data-v="${itensDe(t).findIndex(e => e.id === g[0].id)}" aria-label="Separar estes exercícios">Separar</button></div>`)] : [];
  return { titulo: esc(t.nome), canto: prontaDe(a.id) ? '' : MU.dono(a), html: `
    ${cuidadosDe(a)}<section class="bloco"><label class="campo">Nome<input data-c="nomeTreino" autocomplete="off" maxlength="40" value="${esc(t.nome)}"></label>
      <div class="campo" role="group" aria-labelledby="f-dias"><span id="f-dias">Dias</span><div class="dias">${SEMANA.map(d => `<button data-a="diaTreino" data-v="${d}" aria-pressed="${a.agenda[d] === t.id}" aria-label="${DIAS[d]}">${DIAS[d].slice(0, 3)}</button>`).join('')}</div></div></section>
    <section class="bloco"><h2>${t.etapas ? 'Etapas' : 'Exercícios'}</h2>${itens.length ? `<ul class="lista">${itens.join('')}</ul>${t.itens?.length ? `${t.itens.length > 1 ? `<div class="dupla"><button class="contorno" data-a="alternar">Alternar</button><button class="contorno" data-a="circuito">${ic('volta')}Circuito</button></div>` : ''}<button class="contorno" data-a="tabela">Em tabela</button>${semReserva(a, t).length ? `<button class="contorno" data-a="sugerirReservas">${ic('relogio')}Sugerir reservas</button>` : ''}` : ''}` : '<p class="fraco">Nenhum ainda</p>'}
      <button class="link perigo so" data-a="apagarTreino">Apagar treino</button></section>`,
    rodape: itens.length ? `<div class="dupla"><button class="contorno" data-a="${t.etapas ? 'etapa' : 'adicionar'}" data-v="">Adicionar</button><button class="grande" data-a="voltar">Pronto</button></div>` : t.etapas ? '<button class="grande" data-a="etapa" data-v="">Adicionar etapa</button>' : '<button class="grande" data-a="adicionar">Adicionar exercícios</button>' };
};
mudou.nomeTreino = c => {
  const { t } = daTela(), v = c.value.trim(); if (!v) { c.value = t.nome; return avisar('O treino precisa de um nome'); }
  t.nome = v; const h = tela.querySelector('.barra h1'); if (h) h.textContent = v; avisar('Nome atualizado');
};
acoes.diaTreino = d => {
  const { a, t } = daTela(), era = a.treinos.find(x => x.id === a.agenda[d]); a.agenda[d] = era === t ? '' : t.id; desenhar();
  if (era && era !== t) avisar(`${DIAS[d]} era do treino ${era.nome}`);
};
acoes.apagarTreino = () => { const { a, t } = daTela(); abrir('Apagar este treino?', `<p><b>${esc(t.nome)}</b> sai ${prontaDe(a.id) ? `da ficha pronta ${esc(a.nome)}. Quem já recebeu a ficha continua com o treino.` : `da ficha de ${esc(a.nome)}. O que o aluno já treinou continua na evolução dele.`}</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Apagar</button></div>`, { sim() {
  a.treinos = a.treinos.filter(x => x !== t); for (const d in a.agenda) if (a.agenda[d] === t.id) a.agenda[d] = ''; fechar(); MU.voltar(); avisar('Treino apagado');
} }); };

// ---------- um exercício da ficha: cada toque já vale
const campo = (id, nome, v, modo = 'numeric') => `<div class="ajuste"><label for="${id}">${nome}</label><div class="passo"><button data-f="${id}" data-v="-1" aria-label="Diminuir ${minuscula(nome)}">−</button><input id="${id}" inputmode="${modo}" autocomplete="off" value="${v}"><button data-f="${id}" data-v="1" aria-label="Aumentar ${minuscula(nome)}">+</button></div></div>`;
const semEle = (t, it) => seguidos(blocosDe(t.itens).map(b => b.filter(x => x !== it)));
// quem pode entrar no lugar: trabalha o mesmo músculo, conta do mesmo jeito e ainda não está neste treino
const cuidadosDe = a => { // o que o aluno contou na anamnese e o que evitar, à vista na hora de montar. Muitos para evitar ficam numa linha que abre
  if (prontaDe(a.id)) return '';
  const nao = MU.evitar.lista(a).map(id => minuscula(EX[id].nome)), curto = nao.length < 4, l = [...MU.cad?.cuidados?.(a) || [], ...(nao.length && curto ? [`evitar ${nao.join(', ')}`] : [])];
  if (!l.length && curto) return '';
  return `<div class="cuidado-dele">${ic('alerta')}<span>${l.map(esc).join(' · ')}${curto ? '' : `<details class="ver-evitar"><summary>Evitar ${nao.length} exercícios ${ic('desce')}</summary>${esc(nao.join(', '))}</details>`}</span></div>`;
};
const reservas = (t, id) => { const e = EX[id]; return Object.keys(EX).filter(x => x !== id && !EX[x].fora && EX[x].mus[0] === e.mus[0] && EX[x].un === e.un && !t.itens.some(i => i[0] === x)).sort((a, b) => EX[a].nome.localeCompare(EX[b].nome)); };
// "Ocupado": para quem ainda não tem troca, uma parecida (mesmo músculo principal, fora do "Evitar" e do treino). Nada vale antes de o personal salvar
const parecidas = (a, t, id) => { const e = EX[id], nota = x => (EX[x].apar === e.apar ? 2 : 0) - (EX[x].mus2 || []).filter(m => e.mus2?.includes(m)).length / 10; return reservas(t, id).filter(x => !MU.evitar.evita(a, x)).sort((x, y) => nota(x) - nota(y)); };
const semReserva = (a, t) => (t.itens || []).filter(it => !it[6]?.t && EX[it[0]] && EX[it[0]].un !== 'min' && parecidas(a, t, it[0]).length);
acoes.sugerirReservas = () => {
  const { a, t } = daTela(), usadas = new Set(t.itens.map(x => x[6]?.t)), linhas = semReserva(a, t).map(it => { const l = parecidas(a, t, it[0]), s = l.find(x => !usadas.has(x)) || l[0]; usadas.add(s); return { it, l, s }; });
  abrir('Reservas', `<p>Se estiver ocupado, o aluno faz:</p>${linhas.map(({ it, l, s }, n) => `<label class="campo">${EX[it[0]].nome}<select id="r-${n}"><option value="">Nenhum outro</option>${l.map(x => `<option value="${x}"${x === s ? ' selected' : ''}>${EX[x].nome}</option>`).join('')}</select></label>`).join('')}<div class="base"><button class="grande" data-f="salva">Salvar</button></div>`, {
    salva() {
      let n = 0; linhas.forEach(({ it }, i) => { const v = $(`r-${i}`).value; if (v) { (it[6] ||= (it[5] ||= 0, {})).t = v; n++; } });
      guardar(); fechar(); desenhar(); avisar(n ? quantos(n, 'reserva salva', 'reservas salvas') : 'Nenhuma reserva');
    }
  });
};
acoes.item = i => {
  const { a: dono, t } = daTela(), it = t.itens[+i], e = itensDe(t)[+i], u = unDe(e), kg = e.tipo !== 'corpo', com = () => blocosDe(t.itens).find(b => b.includes(it)), n = com().length, roda = MU.circuito(e.junto);
  const campos = { 'i-series': [1, 1, 12, 1], 'i-reps': [2, 1, u.max, u.passo], 'i-kg': [4, 0, 500, e.passo || 2.5], 'i-desc': [3, 0, 600, 15] }; // posição no item, mínimo, máximo e passo
  const poe = (id, v) => { const [k, a, b] = campos[id]; it[k] = Math.min(b, Math.max(a, v)); if (k === 1 || k === 3) for (const x of com()) x[k] = it[k]; $(id).value = fmt(it[k]); if (k === 1) { for (const x of com()) ajustaSeries(x); listaSeries(); } desenhar(); };
  // séries diferentes: extra.s = [[reps, carga]]. Os campos de sempre ficam com a primeira, que é o que o app antigo mostra
  const ajustaSeries = x => { const s = x[6]?.s; if (!s) return; if (x[1] < 2) { delete x[6].s; return; } while (s.length < x[1]) s.push([...s[s.length - 1]]); s.length = x[1]; };
  const listaSeries = () => { const l = $('i-proprias'); if (l) l.innerHTML = `<div class="serie cab" aria-hidden="true"><b></b><small>${MU.maiuscula(u.mais)}</small>${kg ? '<small>Carga (kg)</small>' : ''}</div>` + (it[6]?.s || []).map(([r, k], n) => `<div class="serie"><b>${n + 1}</b><input inputmode="numeric" autocomplete="off" data-n="${n}" data-k="0" value="${r}" aria-label="${MU.maiuscula(u.mais)} da série ${n + 1}">${kg ? `<input inputmode="decimal" autocomplete="off" data-n="${n}" data-k="1" value="${k ? fmt(k) : ''}" placeholder="kg livre" aria-label="Carga em quilos da série ${n + 1}">` : ''}</div>`).join(''); };
  const relogioDe = () => it[6]?.am ? 'am' : it[6]?.em ? 'em' : ''; // como o circuito é contado
  const anda = id => d => { const [k, , , p] = campos[id]; poe(id, +d > 0 ? Math.floor(it[k] / p + 1e-6) * p + p : Math.ceil(it[k] / p - 1e-6) * p - p); };
  const lugar = d => () => { // dentro dos alternados, troca de vez com o vizinho; na beirada, os alternados andam todos juntos
    const b = blocosDe(t.itens), n = b.findIndex(x => x.includes(it)), g = b[n], p = g.indexOf(it), q = p + d;
    if (g[q]) [g[p], g[q]] = [g[q], g[p]]; else if (b[n + d]) [b[n], b[n + d]] = [b[n + d], b[n]]; else return;
    t.itens = seguidos(b); desenhar(); lugares();
  };
  const lugares = () => { const j = t.itens.indexOf(it); $('i-lugar').textContent = `${j + 1}º de ${t.itens.length}`; folhaBt('sobe').disabled = !j; folhaBt('desce').disabled = j === t.itens.length - 1; };
  const folhaBt = f => MU.folha.querySelector(`[data-f="${f}"]`);
  // repetições de três jeitos: um número, uma faixa (8 a 12) ou até falhar
  const tem = id => MU.evitar.evita(dono, id);
  const extra = () => it[6] ||= (it[5] ||= 0, {}), modo = () => it[6]?.f ? 'falha' : it[6]?.a ? 'faixa' : 'fixa', enxuga = () => { if (it[6] && !Object.keys(it[6]).length) { it.length = it[5] ? 6 : 5; } };
  const mostra = () => { const m = modo(), s = !!it[6]?.s, t = relogioDe(), some = (id, v) => { const c = $(id)?.closest('.ajuste'); if (c) c.hidden = v; }; MU.folha.querySelector('[data-f="modo"]').parentElement.hidden = e.porTempo || s || !!t; some('i-reps', s || m === 'falha'); some('i-ate', s || m !== 'faixa'); some('i-kg', s); some('i-series', !!t); some('i-desc', false); some('i-entre', !!t); some('i-min', !t); if (t) $('i-min').value = it[6][t]; MU.folha.querySelectorAll('[data-f="conta"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === t));
    const bt = folhaBt('proprias'); if (bt) { bt.hidden = !!t; bt.textContent = s ? 'Séries iguais' : 'Séries diferentes'; } if ($('i-proprias')) $('i-proprias').hidden = !s || !!t; MU.folha.querySelectorAll('[data-f="modo"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === m)); if (m === 'faixa') $('i-ate').value = it[6].a; };
  const muda = (m, ate) => { const x = extra(); delete x.f; delete x.a; if (m === 'falha') x.f = 1; if (m === 'faixa') x.a = Math.min(u.max, Math.max(it[2] + u.passo, ate || it[2] + 4 * u.passo)); enxuga(); mostra(); desenhar(); };
  const errou = txt => { $('i-erro').textContent = txt; $('i-erro').hidden = !txt; };
  const reabre = () => { desenhar(); acoes.item(t.itens.indexOf(it)); };
  abrir(e.nome, `<button class="contorno com-icone" data-f="outro">${ic('volta')}Trocar por outro</button>${n > 1 ? `<div class="campo" role="group" aria-label="Como contar o circuito"><span>${roda ? 'Circuito' : 'Juntos'}</span><div class="escolhas"><button data-f="conta" data-v="">Voltas</button><button data-f="conta" data-v="am">Máximo de voltas (AMRAP)</button><button data-f="conta" data-v="em">A cada minuto (EMOM)</button></div></div>` : ''}${EX[it[0]].un ? '' : `<div class="opcoes" role="group" aria-label="Contar por"><button data-f="por" data-v="" aria-pressed="${!e.porTempo}">Repetições</button><button data-f="por" data-v="u" aria-pressed="${e.porTempo}">Segundos</button></div>`}<div class="opcoes" role="group" aria-label="${MU.maiuscula(u.mais)}"><button data-f="modo" data-v="fixa">Fixas</button><button data-f="modo" data-v="faixa">De… até</button><button data-f="modo" data-v="falha">Até falhar</button></div>
    <div class="ajustes" id="i-campos">${campo('i-series', roda ? 'Voltas' : 'Séries', it[1])}${campo('i-reps', MU.maiuscula(u.mais), it[2], 'text')}${campo('i-ate', 'Até', it[6]?.a || '')}${kg ? campo('i-kg', 'Carga (kg)', fmt(it[4] || 0), 'decimal') : ''}${campo('i-desc', 'Descanso (s)', it[3])}${n > 1 ? campo('i-entre', 'Troca (s)', it[6]?.d || 0) : ''}${n > 1 ? campo('i-min', 'Minutos', '') : ''}</div>${e.un === 'min' ? '' : `<div class="series-proprias" id="i-proprias"></div><button class="contorno" data-f="proprias">Séries diferentes</button>`}${roda && (e.porTempo || e.un === 'seg') ? '<button class="contorno" data-f="todos">Usar em todos do circuito</button>' : ''}${kg ? '<p class="nota">Carga 0: o aluno escolhe.</p>' : ''}<p class="erro" id="i-erro" role="alert" hidden></p>
    <label class="campo">Se estiver ocupado, fazer<select id="i-troca"><option value="">Nenhum outro</option>${reservas(t, it[0]).map(x => `<option value="${x}"${it[6]?.t === x ? ' selected' : ''}>${EX[x].nome}</option>`).join('')}</select></label>
    <label class="campo">Recado para o aluno<textarea id="i-nota" rows="2" maxlength="140" autocomplete="off" enterkeyhint="done" placeholder="Ex.: desça devagar">${esc(it[6]?.n || '')}</textarea></label>
    ${e.un === 'min' ? '' : `<div class="dois"><label class="marcar"><input type="checkbox" id="i-dp"${it[6]?.dp ? ' checked' : ''}><span>Drop-set na última</span></label><label class="campo">Cadência<input id="i-cad" maxlength="12" autocomplete="off" enterkeyhint="done" placeholder="3-1-1" value="${esc(it[6]?.c || '')}"></label></div>`}
    ${n > 1 ? `<p class="nota">${roda ? 'Voltas' : 'Séries'}, descanso e troca valem para os ${n}.</p>` : ''}
    <div class="lugar"><span class="txt"><b>Ordem</b><small id="i-lugar" aria-live="polite"></small></span><button class="icone" data-f="sobe" aria-label="Fazer antes">${ic('sobe')}</button><button class="icone" data-f="desce" aria-label="Fazer depois">${ic('desce')}</button></div>
    ${n > 1 ? `<button class="contorno" data-f="solta">Tirar do${roda ? ' circuito' : 's alternados'}</button>` : t.itens.length > 1 ? '<button class="contorno" data-f="alterna">Alternar com outro</button>' : ''}
    <button class="link perigo so" data-f="tira">Tirar da ficha</button><div class="base"><button class="grande" data-f="fechar">Pronto</button></div>`, {
    alterna() { acoes.alternar(t.itens.indexOf(it)); },
    outro() { trocar(dono, t, it); },
    por(v) { // por tempo os números são segundos: faixa e falha saem, e a quantidade volta ao comum de cada jeito
      if (!v === !it[6]?.u) return; const x = extra(); delete x.a; delete x.f; delete x.s; if (v) { x.u = 1; it[2] = 30; } else { delete x.u; it[2] = 12; } enxuga(); reabre();
    },
    'i-entre': d => entre((it[6]?.d || 0) + +d * 5),
    todos() { // o tempo de trabalho e a troca deste passam a valer no circuito inteiro (esteira e afins, em minutos, ficam de fora)
      for (const x of com()) { if (x === it || EX[x[0]].un === 'min') continue; const o = { ...x[6] }; delete o.a; delete o.f; delete o.d; delete o.s; if (!EX[x[0]].un) o.u = 1; if (it[6]?.d) o.d = it[6].d; x[2] = it[2]; x[5] ||= 0; if (Object.keys(o).length) x[6] = o; else x.length = 6; }
      desenhar(); avisar(`${it[2]} s em todos do circuito`);
    },
    proprias() {
      const x = extra(); if (x.s) delete x.s; else { delete x.a; delete x.f; if (it[1] < 2) { it[1] = 3; for (const y of com()) y[1] = 3; $('i-series').value = 3; } x.s = Array.from({ length: Math.min(12, it[1]) }, () => [it[2], it[4]]); it[1] = x.s.length; }
      enxuga(); listaSeries(); mostra(); desenhar();
    },
    conta(v) { for (const y of com()) { const o = y[6] ||= (y[5] ||= 0, {}); delete o.am; delete o.em; if (v) { o[v] = 10; delete o.s; } if (!Object.keys(o).length) y.length = y[5] ? 6 : 5; } reabre(); },
    'i-min': d => minutos((it[6]?.[relogioDe()] || 10) + +d),
    solta() { for (const y of com()) if (y === it && y[6]) { delete y[6].am; delete y[6].em; } enxuga(); t.itens = seguidos(blocosDe(t.itens).flatMap(b => b.includes(it) ? [b.filter(x => x !== it), [it]] : [b])); fechar(); desenhar(); avisar(`${e.nome} ficou separado`); },
    modo: v => muda(v), 'i-ate'(d) { it[6].a = Math.min(u.max, Math.max(it[2] + 1, it[6].a + +d * u.passo)); mostra(); desenhar(); },
    'i-series': anda('i-series'), 'i-reps': anda('i-reps'), 'i-kg': anda('i-kg'), 'i-desc': anda('i-desc'), sobe: lugar(-1), desce: lugar(1),
    tira() { guardou[`${dono.id}/${t.id}/${it[0]}`] = it; t.itens = semEle(t, it); MU.soltar(it); fechar(); desenhar(); avisar(`${e.nome} saiu da ficha`); }
  });
  const minutos = v => { const k = relogioDe(), m = Math.min(60, Math.max(1, Math.round(v) || 10)); if (!k) return; for (const y of com()) (y[6] ||= (y[5] ||= 0, {}))[k] = m; $('i-min').value = m; desenhar(); };
  listaSeries(); lugares(); mostra();
  $('i-proprias')?.addEventListener('change', ev => {
    const c = ev.target, n = +c.dataset.n, k = +c.dataset.k, s = it[6]?.s; if (!s?.[n]) return; const v = Number(c.value.trim().replace(',', '.') || 0); errou('');
    if (!Number.isFinite(v) || v < 0 || (!k && v < 1)) errou('Escreva só o número.'); else s[n][k] = k ? Math.min(500, Math.round(v * 4) / 4) : Math.min(u.max, Math.round(v));
    it[2] = s[0][0]; it[4] = s[0][1]; c.value = k ? s[n][k] ? fmt(s[n][k]) : '' : s[n][k]; desenhar();
  });
  $('i-proprias')?.addEventListener('focusin', ev => ev.target.select?.());
  const guarda = (k, v, x = it) => { if (v) (x[6] ||= (x[5] ||= 0, {}))[k] = v; else if (x[6]) { delete x[6][k]; if (!Object.keys(x[6]).length) x.length = x[5] ? 6 : 5; } };
  const entre = v => { const s = Math.min(600, Math.max(0, Math.round(v) || 0)); for (const x of com()) guarda('d', s, x); $('i-entre').value = s; desenhar(); };
  $('i-troca').addEventListener('change', ev => { const id = ev.target.value, poe = () => { guarda('t', id); desenhar(); }; if (!tem(id)) return poe(); MU.evitar.pergunta(dono, [id], () => { poe(); reabre(); }); });
  $('i-nota').addEventListener('change', ev => { guarda('n', ev.target.value.replace(/\s+/g, ' ').trim()); desenhar(); });
  $('i-dp')?.addEventListener('change', ev => { guarda('dp', ev.target.checked ? 1 : 0); desenhar(); MU.guardar(); });
  $('i-cad')?.addEventListener('change', ev => { guarda('c', ev.target.value.trim()); desenhar(); });
  $('i-campos').addEventListener('change', ev => {
    const id = ev.target.id, v = ev.target.value.trim().toLowerCase(); errou('');
    if (id === 'i-entre') return entre(+v.replace(',', '.'));
    if (id === 'i-min') return minutos(+v);
    if (id === 'i-ate') { const n = numero(id, it[2] + 1, u.max); if (n) it[6].a = n; mostra(); return desenhar(); }
    const [k, a, b] = campos[id], faixa = id === 'i-reps' && v.match(/^(\d+)\s*(?:-|–|a|até|\/)\s*(\d+)$/);
    if (faixa && +faixa[2] > +faixa[1]) { poe(id, +faixa[1]); return muda('faixa', +faixa[2]); }
    if (id === 'i-reps' && /falh|max|máx/.test(v)) { ev.target.value = it[2]; return muda('falha'); }
    if (!/^\d+([.,]\d+)?$/.test(v)) errou(id === 'i-reps' ? 'Escreva um número, como 10, ou uma faixa, como 8-12.' : 'Escreva só o número.');
    poe(id, /^\d+([.,]\d+)?$/.test(v) ? numero(id, a, b, k === 4 ? .25 : 1) ?? it[k] : it[k]); if (k === 2 && it[6]?.a && it[6].a <= it[2]) muda('faixa');
  });
  $('i-campos').addEventListener('focusin', ev => { if (ev.target.matches('input')) ev.target.select(); });
};
// ---------- trocar um exercício por outro: fica tudo (séries, repetições, descanso, recado e posição), menos a carga, que era do antigo
function trocar(dono, t, it) {
  comMeus(); const de = EX[it[0]], usados = new Set(t.itens.map(x => x[0])), igual = id => EX[id].mus[0] === de.mus[0] ? 0 : 1;
  const l = LISTA.filter(id => !usados.has(id) && !EX[id].fora).sort((a, b) => igual(a) - igual(b) || EX[a].nome.localeCompare(EX[b].nome, 'pt-BR'));
  const linhas = q => l.filter(id => limpa(q).split(/\s+/).every(p => TEXTO[id].includes(p))).map(id => `<li><button class="linha" data-f="vai" data-v="${id}">${foto(EX[id].mus, EX[id].mus2)}<span class="txt"><b>${EX[id].nome}</b><small>${EX[id].apar}</small>${MU.evitar.evita(dono, id) ? `<small>${MU.evitar.aviso()}</small>` : ''}</span></button></li>`).join('') || '<li class="nota">Nada encontrado.</li>';
  const faz = id => {
    const novo = EX[id], x = { ...it[6] }, porTempo = x.u || de.un === 'seg'; delete x.t; delete x.u; if (x.s) { if (novo.un || de.un) delete x.s; else x.s = x.s.map(r => [r[0], 0]); }
    if (novo.un === 'min' || de.un === 'min') { if (novo.un !== de.un) { it[2] = novoItem(id)[2]; delete x.a; delete x.f; } } else if (porTempo && !novo.un) x.u = 1; else if (!porTempo && novo.un === 'seg') { it[2] = 30; delete x.a; }
    it[0] = id; it[4] = 0; if (Object.keys(x).length) { it[5] ||= 0; it[6] = x; } else it.length = it[5] ? 6 : 5;
    guardar(); fechar(); desenhar(); avisar(`Trocado por ${minuscula(novo.nome)}`);
  };
  abrir('Trocar por qual?', `<label class="busca">${ic('busca')}<span class="oculto">Procurar exercício</span><input id="q-busca" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Procurar"></label><ul class="lista" id="q-lista">${linhas('')}</ul>`,
    { vai(id) { if (!MU.evitar.evita(dono, id)) return faz(id); MU.evitar.pergunta(dono, [id], () => faz(id)); } });
  $('q-busca').addEventListener('input', ev => { $('q-lista').innerHTML = linhas(ev.target.value); });
}
// circuito por tempo: o personal confere as voltas, os segundos e a troca (o app dá pelo menos 5 s, como em tempo.js)
MU.circTxt = g => { if (g[0].amrap) return `máximo de voltas em ${g[0].amrap} min`; if (g[0].emom) return `a cada minuto, por ${g[0].emom} min`; const e = MU.circuito(g) && g.find(x => x.porTempo); return e ? `${quantos(g[0].series, 'volta', 'voltas')} · ${Math.max(5, e.pausa)} s entre eles` : ''; };
MU.serieTxtFicha = e => MU.circuito(e.junto) && e.porTempo ? `${e.reps} s` : seriesTxt(e); // no circuito, seriesTxt já diz voltas
// ---------- alternados e circuito: marcar na ficha quem é feito junto, em qualquer lugar dela
acoes.alternar = i => juntar(i);
acoes.circuito = () => juntar(undefined, true);
function juntar(i, circuito) {
  const { t } = daTela(), l = t.itens, quais = new Set(i !== undefined ? [l[+i]] : circuito ? l.slice(0, JUNTOS) : []);
  let porTempo = false; const v = { voltas: l[0][1], seg: 30, entre: 10 }, LIM = { voltas: [1, 10, 1], seg: [5, 600, 5], entre: [0, 600, 5] };
  const confere = () => {
    const n = quais.size, b = MU.folha.querySelector('[data-f="junta"]'); b.disabled = n < 2; b.textContent = n < 2 ? 'Escolha 2 ou mais' : circuito || n > 3 ? `Circuito com ${n}` : `Alternar estes ${n}`;
    MU.folha.querySelectorAll('#a-quais input').forEach(c => { c.disabled = n >= JUNTOS && !c.checked; });
    $('a-circ').hidden = n < (circuito ? 2 : 4); $('a-tempos').hidden = !porTempo; MU.folha.querySelectorAll('[data-f="como"]').forEach(x => x.setAttribute('aria-pressed', !!x.dataset.v === porTempo));
  };
  const poeV = (k, x) => { const [a, b] = LIM[k]; v[k] = Math.min(b, Math.max(a, Math.round(x) || 0)); $(`c-${k}`).value = v[k]; };
  abrir(circuito ? 'Circuito com quais?' : 'Alternar quais?', `<p>Um atrás do outro. Só descansa no fim da volta.</p><ul class="lista" id="a-quais">${itensDe(t).map((e, k) => `<li class="marcar"><label class="linha">${foto(e.mus, e.mus2)}<span class="txt"><b>${e.nome}</b><small>${e.junto.length > 1 ? `Já alterna com ${juntos(e.junto.filter(x => x !== e).map(x => minuscula(x.nome)))}` : seriesTxt(e)}</small></span><input type="checkbox" name="${k}"${quais.has(l[k]) ? ' checked' : ''}></label></li>`).join('')}</ul>
    <div id="a-circ"><div class="opcoes" role="group" aria-label="Como contar"><button data-f="como" data-v="">Como está</button><button data-f="como" data-v="t">Tudo por tempo</button></div><div class="ajustes">${campo('c-voltas', 'Voltas', v.voltas)}</div><div class="ajustes" id="a-tempos">${campo('c-seg', 'Segundos cada', v.seg)}${campo('c-entre', 'Troca (s)', v.entre)}</div></div>
    <div class="base"><button class="grande" data-f="junta"></button></div>`, { como(x) { porTempo = !!x; confere(); }, 'c-voltas': d => poeV('voltas', v.voltas + +d), 'c-seg': d => poeV('seg', v.seg + +d * 5), 'c-entre': d => poeV('entre', v.entre + +d * 5), junta() {
    const g = l.filter(x => quais.has(x)), fora = b => b.filter(x => !quais.has(x)), [um] = g; if (g.length < 2) return;
    const circ = circuito || g.length > 3 || g.every(x => x[6]?.u);
    for (const x of g) {
      x[1] = circ ? v.voltas : um[1]; x[3] = um[3];
      const m = { ...x[6] }; delete m.o; if (circuito && g.length < 4) m.o = 1; // de 2 ou 3, só a marca diz que é circuito
      if (Object.keys(m).length) { x[5] ||= 0; x[6] = m; } else if (x[6]) x.length = 6;
      if (circ && porTempo && EX[x[0]].un !== 'min') { const e = { ...x[6], d: v.entre }; delete e.a; delete e.f; if (!EX[x[0]].un) e.u = 1; if (!e.d) delete e.d; x[2] = v.seg; x[5] ||= 0; if (Object.keys(e).length) x[6] = e; else x.length = 6; }
    }
    t.itens = seguidos(blocosDe(l).flatMap(b => { const p = b.indexOf(um); return p < 0 ? [fora(b)] : [fora(b.slice(0, p)), g, fora(b.slice(p))]; }));
    fechar(); desenhar(); avisar(circ ? `Circuito com ${g.length}, ${quantos(um[1], 'volta', 'voltas')}` : `${g.length} exercícios alternados, ${quantos(um[1], 'série', 'séries')} de cada`);
  } });
  confere(); $('a-circ').addEventListener('change', ev => { const k = ev.target.id.slice(2); if (LIM[k]) poeV(k, +ev.target.value); });
  $('a-quais').addEventListener('change', ev => { const it = l[+ev.target.name]; if (ev.target.checked) quais.add(it); else quais.delete(it); confere(); });
};
acoes.separar = i => { const { t } = daTela(), it = t.itens[+i]; t.itens = seguidos(blocosDe(t.itens).flatMap(b => b.includes(it) ? b.map(x => [x]) : [b])); desenhar(); avisar('Exercícios separados'); };
acoes.etapa = i => {
  const { t } = daTela(), nova = i === '', et = nova ? ['', 5] : t.etapas[+i];
  const poe = v => { $('e-min').value = Math.min(180, Math.max(1, v)); };
  abrir(nova ? 'Nova etapa' : 'Etapa', `<label class="campo">Nome<input id="e-nome" autocomplete="off" maxlength="40" value="${esc(et[0])}" placeholder="Caminhar leve"></label>${campo('e-min', 'Minutos', et[1])}<p id="e-erro" class="recado" role="alert"></p>
    ${nova || t.etapas.length < 2 ? '' : '<button class="link perigo so" data-f="tira">Tirar da ficha</button>'}<button class="grande" data-f="salva">${nova ? 'Adicionar' : 'Salvar'}</button>`, {
    'e-min': d => poe((numero('e-min', 1, 180) ?? et[1]) + +d),
    tira() { t.etapas.splice(+i, 1); fechar(); desenhar(); avisar('Etapa retirada'); },
    salva() { const n = $('e-nome').value.trim(); if (!n) { $('e-erro').textContent = 'Escreva o nome da etapa.'; $('e-nome').focus(); return; } et[0] = n; et[1] = numero('e-min', 1, 180) ?? et[1]; if (nova) t.etapas.push(et); fechar(); desenhar(); }
  });
};

// ---------- a lista completa, para marcar na ficha
const abertos = new Set(); // grupos que ele abriu
const contaGrupos = () => tela.querySelectorAll('#p-lista details').forEach(d => { const m = d.querySelectorAll('input:checked').length; d.querySelector('.marcados').textContent = m ? quantos(m, 'marcado', 'marcados') : ''; });
const guardou = {}; // o que saiu da ficha volta com as mesmas séries e carga se for marcado de novo
const limpa = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const APAR = [...new Set(Object.values(EX).map(e => e.apar))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
const regiao = m => m === 'adutores' ? 'Adutores' : MU.nomeRegiao(m);
const TAMBEM = { quadriceps: 'coxa perna', posterior: 'perna', adutores: 'adutores perna', panturrilha: 'perna', gluteo: 'perna', biceps: 'braco', triceps: 'braco', antebraco: 'braco', abdomen: 'barriga' }; // outros nomes que o personal pode digitar
const textoDe = (id, grupo = 'meus seus') => limpa(`${EX[id].nome} ${grupo} ${EX[id].apar} ${MU.regioesDe(id).map(m => `${MU.nomeRegiao(m)} ${TAMBEM[m] || ''}`).join(' ')} ${EX[id].busca || ''}`);
const TEXTO = Object.fromEntries(window.GRUPOS.flatMap(g => g.ids.map(id => [id, textoDe(id, g.nome)])));
const APAR_MEU = { halter: ['Halteres'], barra: ['Barra', 'Barra alta'], maquina: ['Máquina', 'Polia'], corpo: ['Sem aparelho'] }; // onde um exercício do personal entra no filtro
const comMeus = () => { const l = MU.meusEx.lista(); for (const id of l) TEXTO[id] = textoDe(id); LISTA = [...l, ...LISTA0]; TOTAL = LISTA.length; };
// músculo e aparelho são livres: quantos o personal quiser, na combinação que quiser
const FILTROS = {
  mus: { nome: 'Músculo', mais: 'músculos', titulo: 'Quais músculos?', de: regiao, partes: MU.PARTES },
  apar: { nome: 'Aparelho', mais: 'aparelhos', titulo: 'Quais aparelhos?', de: x => x, partes: [['', APAR]] }
};
const semFiltro = () => ({ busca: '', mus: [], apar: [] }); let filtro = semFiltro();
const passa = id => (!filtro.apar.length || (EX[id].meu ? APAR_MEU[EX[id].tipo] : [EX[id].apar]).some(x => filtro.apar.includes(x))) && limpa(filtro.busca).split(/\s+/).every(p => TEXTO[id].includes(p));
function achados(t) {
  comMeus(); let n = 0; const tem = new Set(t.itens.map(i => i[0])), livre = !filtrando();
  const marcaveis = l => l.map(id => { const e = EX[id], img = foto(e.mus, e.mus2);
    return `<li class="marcar"><button data-a="ir" data-v="exercicio:${id}" aria-label="Ver ${minuscula(e.nome)}">${img}</button><label class="linha"><span class="txt"><b>${e.nome}</b>${limpa(e.nome).includes(limpa(e.apar).slice(0, 5)) ? '' : `<small>${e.apar}</small>`}${MU.evitar.evita(a, id) ? `<small>${MU.evitar.aviso()}</small>` : ''}</span><input type="checkbox" data-c="marcar" name="${id}"${tem.has(id) ? ' checked' : ''}></label></li>`; }).join('');
  const grupo = (nome, l) => { n += l.length; return `<section class="bloco"><h2>${nome}</h2><ul class="lista">${marcaveis(l)}</ul></section>`; };
  // sem busca nem filtro, a lista começa fechada: toca no grupo e abre os exercícios dele
  const fechado = (chave, nome, l) => { const m = l.filter(id => tem.has(id)).length; return `<details class="grupo" data-g="${chave}"${abertos.has(chave) ? ' open' : ''}><summary><span class="txt">${nome}</span><small class="marcados">${m ? quantos(m, 'marcado', 'marcados') : ''}</small>${ic('desce')}</summary><ul class="lista">${marcaveis(l)}</ul></details>`; };
  const usos = {}; if (livre) for (const d of [...S.alunos, ...S.fichas]) for (const x of d.treinos) if (x !== t) for (const [id] of x.itens || []) if (EX[id] && !EX[id].fora) usos[id] = (usos[id] || 0) + 1;
  const usados = Object.keys(usos).sort((a, b) => usos[b] - usos[a]).slice(0, 8), a = daTela().a, resto = id => !usados.includes(id);
  const vale = id => (livre || resto(id)) && passa(id); // nos grupos fechados os usados aparecem também no músculo deles
  const meus = LISTA.filter(id => EX[id].meu && vale(id) && (!filtro.mus.length || MU.regioesDe(id).some(m => filtro.mus.includes(m)))), deles = MU.porMusculo(LISTA0.filter(vale), filtro.mus);
  const criar = `<li><button class="linha" data-a="criarExercicio" data-v="${esc(filtro.busca.trim().slice(0, 60))}"><span class="foto">${ic('mais')}</span><span class="txt"><b>Criar exercício</b></span></button></li>`;
  if (livre) return { n: TOTAL, html: `<section class="bloco"><h2 class="oculto">Grupos</h2>${usados.length ? fechado('usados', 'Usados por você', usados) : ''}${meus.length ? fechado('meus', 'Seus exercícios', meus) : ''}<ul class="lista">${criar}</ul>${deles.map(([m, l]) => fechado(m, regiao(m), l)).join('')}</section>` };
  const html = (usados.length ? grupo('Usados por você', usados) : '') + (meus.length ? grupo('Seus exercícios', meus) : '') + deles.map(([m, l]) => grupo(regiao(m), l)).join('');
  return { n, html: n ? html + `<section class="bloco"><ul class="lista">${criar}</ul></section>` : `${vazio('busca', 'Nada encontrado')}<section class="bloco"><button class="grande" data-a="criarExercicio" data-v="${esc(filtro.busca.trim().slice(0, 60))}">Criar exercício</button><button class="contorno" data-a="limparBusca">Mostrar todos</button></section>` };
}
const escolhidos = q => { const f = FILTROS[q], l = filtro[q]; return l.length > 2 ? `${l.length} ${f.mais}` : juntos(l.map((v, i) => i ? minuscula(f.de(v)) : f.de(v))); };
const filtrando = () => !!(filtro.busca.trim() || filtro.mus.length || filtro.apar.length);
const contaTxt = n => n === TOTAL ? `${TOTAL} exercícios` : `${quantos(n, 'exercício', 'exercícios')} de ${TOTAL}`;
const procura = (t, r) => `<div class="procura"><label class="busca">${ic('busca')}<span class="oculto">Procurar exercício</span><input id="p-busca" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Procurar" value="${esc(filtro.busca)}"></label>
  <div class="filtros">${Object.keys(FILTROS).map(q => `<button data-a="filtrar" data-v="${q}" aria-haspopup="dialog"><span></span>${ic('abre')}</button>`).join('')}</div></div>
  <div class="achou"><p class="nota" id="p-conta" role="status">${contaTxt(r.n)}</p><button class="link" data-a="limparBusca" id="p-limpa" hidden>Limpar filtros</button></div><div id="p-lista">${r.html}</div>`;
const mostraFiltros = () => { // muda só o texto dos botões, para o foco não se perder
  for (const b of tela.querySelectorAll('.filtros button')) { const f = FILTROS[b.dataset.v], txt = escolhidos(b.dataset.v); b.firstElementChild.textContent = txt || f.nome; b.setAttribute('aria-label', `${f.nome}: ${txt || 'todos'}`); b.toggleAttribute('data-tem', !!txt); }
  const f = filtrando(); $('p-limpa').hidden = !f; $('p-conta').parentElement.classList.toggle('oculto', !f);
};
const refaz = () => { const r = achados(daTela().t); $('p-lista').innerHTML = r.html; $('p-conta').textContent = contaTxt(r.n); mostraFiltros(); const y = tela.querySelector('.procura').offsetTop; if (tela.scrollTop > y) tela.scrollTop = y; return r.n; };
const ligaBusca = () => { mostraFiltros(); $('p-lista').addEventListener('toggle', ev => { const d = ev.target; if (d.dataset.g) abertos[d.open ? 'add' : 'delete'](d.dataset.g); }, true); $('p-busca').addEventListener('input', ev => { filtro.busca = ev.target.value; refaz(); }); };
acoes.filtrar = q => {
  const f = FILTROS[q], botao = nome => MU.folha.querySelector(`[data-f="${nome}"].${nome === 'limpar' ? 'link' : 'grande'}`);
  const mostra = n => {
    MU.folha.querySelectorAll('.escolhas button').forEach(b => b.setAttribute('aria-pressed', filtro[q].includes(b.dataset.v)));
    botao('fechar').textContent = n ? `Ver ${quantos(n, 'exercício', 'exercícios')}` : 'Nenhum exercício com essa escolha'; botao('limpar').disabled = !filtro[q].length;
  };
  abrir(f.titulo, `${f.partes.map(([nome, l], i) => `<div role="group" aria-label="${nome || f.nome}">${nome && `<h3 class="nota">${nome}</h3>`}<div class="escolhas">${l.map(v => `<button data-f="escolhe" data-v="${esc(v)}">${esc(f.de(v))}</button>`).join('')}</div></div>`).join('')}
    <div class="base com-limpar"><button class="link" data-f="limpar">Limpar</button><button class="grande" data-f="fechar"></button></div>`, {
    escolhe(v) { const l = filtro[q], ordem = f.partes.flatMap(p => p[1]); filtro[q] = l.includes(v) ? l.filter(x => x !== v) : ordem.filter(x => x === v || l.includes(x)); mostra(refaz()); },
    limpar() { filtro[q] = []; mostra(refaz()); }
  });
  mostra(refaz());
};
acoes.limparBusca = () => { filtro = semFiltro(); desenhar(); };

const pronto = t => t.itens.length ? `Pronto, ${quantos(t.itens.length, 'exercício', 'exercícios')}` : 'Voltar para o treino';
acoes.adicionar = () => { filtro = semFiltro(); abertos.clear(); ir(`marcar:${MU.topo().split(':')[1]}`); };
paginas.marcar = arg => {
  const f = acha(arg); if (!f || !f.t.itens) return null;
  return { titulo: `Marcar em ${esc(f.t.nome)}`, html: `${cuidadosDe(f.a)}${procura(f.t, achados(f.t))}`, rodape: `<button class="grande" data-a="voltar" id="m-pronto">${pronto(f.t)}</button>`, depois: ligaBusca };
};
const novoItem = id => { const un = EX[id].un; return [id, un === 'min' ? 1 : 3, un === 'min' ? 20 : un === 'seg' ? 30 : 12, 60, 0]; };
const poeNaFicha = id => { if (!MU.topo().startsWith('marcar:')) return; const { t } = daTela(); if (!t.itens.some(x => x[0] === id)) t.itens.push(novoItem(id)); filtro = semFiltro(); abertos.add('meus'); guardar(); }; // o que ele acabou de criar já entra marcado
acoes.tabela = () => ir(`tabela:${MU.topo().split(':')[1]}`);
mudou.marcar = c => {
  const { a, t } = daTela(), id = c.name, volta = `${a.id}/${t.id}/${id}`, i = t.itens.findIndex(x => x[0] === id);
  if (c.checked && i < 0) {
    const poe = () => { t.itens.push(guardou[volta] || novoItem(id)); c.checked = true; repete(c); $('m-pronto').textContent = pronto(t); guardar(); };
    if (!MU.evitar.evita(a, id)) return poe(); c.checked = false; return MU.evitar.pergunta(a, [id], poe);
  }
  if (!c.checked && i >= 0) { const it = guardou[volta] = t.itens[i]; t.itens = semEle(t, it); MU.soltar(it); }
  repete(c); $('m-pronto').textContent = pronto(t);
};
// o mesmo exercício pode estar em dois grupos ("Usados" e o músculo): as duas caixas andam juntas
const repete = c => { tela.querySelectorAll(`#p-lista input[name="${c.name}"]`).forEach(x => { x.checked = c.checked; }); contaGrupos(); };
MU.novoId = novoId; MU.dasFichas = { acha, cuidadosDe, poeNaFicha, novoId, juntos, temExercicio, situacao, linhaDe, listaTreinos, prontaDe, pedeNome, LETRAS };

// ---------- Perfil do personal
paginas.eu = () => ({ html: `<section class="bloco"><h1 tabindex="-1">Perfil</h1>${MU.camposDele()}${MU.letraHtml()}</section>
  <section class="bloco"><ul class="lista">${linha('marca', `<span class="foto cor-dele">${ic('imagem')}</span>`, 'Sua marca')}${linha('conta', `<span class="foto">${ic('cadeado')}</span>`, 'E-mail e senha', S.nuvem?.email ? '' : dado('alerta', 'Falta cadastrar', 'olho'))}${linha('mensalidades', `<span class="foto">${ic('recibo')}</span>`, 'Mensalidades')}${S.alunos.some(a => !a.exemplo) ? `<li><button class="linha" data-a="planilhaMes"><span class="foto">${ic('calendario')}</span><span class="txt"><b>Planilha do mês</b></span></button></li>` : ''}${linha('estudio', `<span class="foto">${ic('alunos')}</span>`, 'Estúdio')}${linha('config', `<span class="foto">${ic('ajustes')}</span>`, 'Ajustes')}${linha('ajuda', `<span class="foto">${ic('ajuda')}</span>`, 'Ajuda')}</ul>${MU.botaoExemplo('personal')}
  <button class="link perigo so" data-a="sair">Sair</button><p class="nota meio">Mais Uma ${MU.VERSAO}</p></section>` });
}
