// O lado do personal, em quatro abas: Alunos (cadastro, senha e ficha de cada um), Fichas (as prontas, em fichas.js), Exercícios (a lista completa) e Perfil.
// O que ele marca aqui é tudo o que o aluno vê: base.js leva a ficha para as telas do aluno quando ele entra.
{
const { S, EX, $, tela, fmt, esc, minuscula, quantos, DIAS, zero, somaDias, iso, itensDe, JUNTOS, blocosDe, seguidos, juntos, musculosDe, minutosDe, unDe, seriesTxt, SEM_DIAS, fimDoMesQueVem, alunoDe, guardar, avisar, paginas, acoes, mudou, desenhar, ir, abrir, fechar, numero, ic, linha, foto, vazio } = MU;
const SEMANA = [1, 2, 3, 4, 5, 6, 0], LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', TOTAL = Object.keys(EX).length;
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const tempo = s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`;

const dia = a => new Date(`${a}T12:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

// ---------- Alunos
const temExercicio = a => a.treinos.some(t => (t.itens || t.etapas).length);
const situacao = a => {
  if (!temExercicio(a)) return 'Sem ficha ainda';
  const n = MU.acompanhar.treinou(a.id) || quantos(a.treinos.length, 'treino', 'treinos');
  return !a.ate ? n : `${n}, ${a.ate < iso(Date.now()) ? 'ficha venceu em' : 'ficha até'} ${dia(a.ate)}`;
};
// o código só vale alguma coisa se estiver fora deste celular: a lista lembra até a pessoa guardar
const lembrete = () => S.nuvem?.codigo && !S.nuvem.guardou ? `<button class="guarda" data-a="ir" data-v="copia"><span class="txt"><b>Guarde o seu código</b><small>Com ele, tudo volta se você trocar de celular</small></span>${ic('seta')}</button>` : '';
MU.situacao = situacao;
paginas.alunos = () => ({ depois: () => MU.acompanhar.olhar(), html: `<section class="bloco"><h1 tabindex="-1">Alunos</h1>${lembrete()}${S.alunos.length ? MU.atencao.entrada() + MU.feedback.entrada() : ''}
  ${S.alunos.length ? `<ul class="lista">${S.alunos.map(a => linha(`aluno:${a.id}`, MU.retrato('', a), esc(a.nome), situacao(a))).join('')}</ul>` : ''}</section>
  ${S.alunos.length ? '' : vazio('alunos', 'Nenhum aluno ainda', 'Cadastre o primeiro. O aplicativo cria a senha e você monta a ficha.')}`,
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
const cabe = t => t.etapas ? `${minutosDe(t)} min` : t.itens.length ? quantos(t.itens.length, 'exercício', 'exercícios') : 'sem exercícios ainda';
const quandoDe = (a, t) => { const d = diasDe(a, t); return d.length ? juntos(d.map((x, i) => i ? minuscula(DIAS[x]) : DIAS[x])) : t.grupo === 'extra' ? 'Treino extra' : 'Sem dia marcado'; };
const listaTreinos = (a, vazia) => {
  const l = a.treinos.map(t => { const l = letraNa(a, t); const m = musculosDe(t); return linha(`ficha:${a.id}/${t.id}`, l ? `<span class="foto letra" aria-hidden="true">${l}</span>` : m.length ? foto(m) : `<span class="foto">${ic('halter')}</span>`, esc(t.nome), `${quandoDe(a, t)}, ${cabe(t)}`); });
  return `${l.length ? `<ul class="lista">${l.join('')}</ul>` : `<p class="fraco">${vazia}</p>`}<button class="${l.length ? 'contorno' : 'grande'}" data-a="novoTreino" data-v="${a.id}">Novo treino</button>`;
};
paginas.aluno = id => {
  const a = alunoDe(id); if (!a) return null;
  return { titulo: esc(a.nome), depois() { MU.acompanhar.olhar(); MU.acompanhar.ver(a); }, html: `
    <section class="bloco"><div class="senha"><span class="txt"><small>Senha do aluno</small><b class="num${MU.nuvem.tem(a) ? '' : ' falta'}" id="a-senha" data-id="${a.id}">${MU.nuvem.senhaTxt(a)}</b></span><button class="contorno" id="a-copiar"${MU.nuvem.tem(a) ? '' : ' disabled'} data-a="copiarSenha" data-v="${a.id}">${ic('copiar')}Copiar</button></div>
      <p class="nota" id="a-estado" role="status">${MU.nuvem.estadoTxt(a)}</p>${MU.convite(a, temExercicio(a) && !MU.acompanhar.treinou(a.id) ? 'grande' : 'contorno')}${temExercicio(a) ? MU.acompanhar.entrada(a) : ''}</section>
    <section class="bloco"><h2>Sobre o aluno</h2><ul class="lista">${MU.cad.entradas(a)}${MU.avaliacao.entrada(a)}</ul></section>
    <section class="bloco"><h2>Ficha de treino</h2>${listaTreinos(a, 'Ainda não tem treino. Crie o primeiro e marque os exercícios que o aluno vai fazer.')}
      ${S.fichas.some(temExercicio) ? `<button class="contorno" data-a="usarPronta" data-v="${a.id}">Usar uma ficha pronta</button>` : ''}${temExercicio(a) ? `<button class="link so" data-a="salvarPronta" data-v="${a.id}">Salvar como ficha pronta</button>` : ''}</section>
    <section class="bloco"><h2>Período</h2><div class="dois"><label class="campo">Início<input type="date" id="a-desde" data-c="prazo" name="${a.id}" value="${a.desde || ''}"></label><label class="campo">Fim<input type="date" id="a-ate" data-c="prazo" name="${a.id}" value="${a.ate}"></label></div><p id="a-prazo" class="recado" role="alert"></p>
      <p class="nota">Salva sozinho. O aluno recebe um aviso uma semana antes do fim.</p><button class="link perigo so" data-a="excluirAluno" data-v="${a.id}">Excluir aluno</button></section>` };
};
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
  if (!alunoDe(id).exemplo) MU.nuvem.tirou(id); MU.acompanhar.esquece(id);
  S.alunos = S.alunos.filter(a => a.id !== id); delete S.guardados[id]; for (const k of Object.keys(S.analises)) if (k.startsWith(`${id}/`)) delete S.analises[k]; if (S.aluno === id) { S.aluno = null; Object.assign(S, MU.branco()); }
  fechar(); MU.aba('alunos'); avisar('Aluno excluído');
} });

// ---------- um treino da ficha: nome, dias e exercícios
const prontaDe = id => S.fichas.find(f => f.id === id), donoDe = id => alunoDe(id) || prontaDe(id); // aluno ou ficha pronta: os dois têm nome, treinos e agenda
const acha = arg => { const [al, tr] = String(arg).split('/'), a = donoDe(al), t = a?.treinos.find(x => x.id === tr); return t ? { a, t } : null; };
const daTela = () => acha(MU.topo().split(':')[1]);
acoes.novoTreino = id => {
  const a = donoDe(id), n = a.treinos.filter(t => t.grupo === 'semana').length, t = { id: novoId(), nome: `Treino ${LETRAS[n] || n + 1}`, grupo: 'semana', itens: [] };
  a.treinos.splice(n ? a.treinos.findLastIndex(x => x.grupo === 'semana') + 1 : 0, 0, t);
  const livre = [1, 2, 3, 4, 5].find(d => !a.agenda[d]); if (livre) a.agenda[livre] = t.id; // já nasce no próximo dia livre, para o treino não ficar esquecido fora da semana
  ir(`ficha:${a.id}/${t.id}`);
};
const cargaDita = e => e.tipo === 'corpo' ? '' : e.combinado ? `, ${fmt(e.combinado)} kg` : ', carga livre';
paginas.ficha = arg => {
  filtro = semFiltro();
  const f = acha(arg); if (!f) return null; const { a, t } = f;
  const itens = t.etapas ? t.etapas.map(([n, m], i) => `<li><button class="linha" data-a="etapa" data-v="${i}"><span class="txt"><b>${esc(n)}</b><small>${m} min</small></span><span class="fim">${ic('seta')}</span></button></li>`)
    : itensDe(t).length ? [MU.porJunto(itensDe(t), (e, i) => `<li><button class="linha" data-a="item" data-v="${i}">${foto(e.mus, e.mus2)}<span class="txt"><b>${e.nome}</b><small>${seriesTxt(e)}${cargaDita(e)}${e.junto.length > 1 ? '' : `, descanso ${tempo(e.descanso)}`}</small></span><span class="fim">${ic('seta')}</span></button></li>`, g => `<div class="lado"><p class="rotulo"><b>Alternados</b> Descanso de ${tempo(g[g.length - 1].descanso)} no fim</p><button class="link" data-a="separar" data-v="${itensDe(t).findIndex(e => e.id === g[0].id)}" aria-label="Separar estes alternados">Separar</button></div>`)] : [];
  return { titulo: esc(t.nome), html: `
    <section class="bloco"><p class="fraco">${prontaDe(a.id) ? 'Ficha pronta:' : 'Ficha de'} ${esc(a.nome)}</p><label class="campo">Nome do treino<input data-c="nomeTreino" autocomplete="off" maxlength="40" value="${esc(t.nome)}"></label>
      <div class="campo" role="group" aria-labelledby="f-dias"><span id="f-dias">Dias da semana</span><div class="dias">${SEMANA.map(d => `<button data-a="diaTreino" data-v="${d}" aria-pressed="${a.agenda[d] === t.id}" aria-label="${DIAS[d]}">${DIAS[d].slice(0, 3)}</button>`).join('')}</div></div></section>
    <section class="bloco"><h2>${t.etapas ? 'Etapas' : 'Exercícios'}</h2>${itens.length ? `<ul class="lista">${itens.join('')}</ul>${t.itens?.length > 1 ? '<button class="contorno" data-a="alternar">Alternar exercícios</button>' : ''}<p class="nota">Toque em ${t.etapas ? 'uma etapa para mudar o tempo.' : 'um exercício para mudar séries, carga, descanso e ordem.'} Salva sozinho.</p>` : `<p class="fraco">Nenhum ainda.${prontaDe(a.id) ? '' : ' O aluno só vê este treino depois que ele tiver exercícios.'}</p>`}
      <button class="link perigo so" data-a="apagarTreino">Apagar treino</button></section>`,
    rodape: t.etapas ? '<button class="grande" data-a="etapa" data-v="">Adicionar etapa</button>' : '<button class="grande" data-a="adicionar">Adicionar exercícios</button>' };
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
acoes.item = i => {
  const { a: dono, t } = daTela(), it = t.itens[+i], e = itensDe(t)[+i], u = unDe(e), kg = e.tipo !== 'corpo', com = () => blocosDe(t.itens).find(b => b.includes(it)), n = com().length;
  const campos = { 'i-series': [1, 1, 10, 1], 'i-reps': [2, 1, u.max, u.passo], 'i-kg': [4, 0, 500, e.passo || 2.5], 'i-desc': [3, 0, 600, 15] }; // posição no item, mínimo, máximo e passo
  const poe = (id, v) => { const [k, a, b] = campos[id]; it[k] = Math.min(b, Math.max(a, v)); if (k === 1 || k === 3) for (const x of com()) x[k] = it[k]; $(id).value = fmt(it[k]); desenhar(); };
  const anda = id => d => { const [k, , , p] = campos[id]; poe(id, +d > 0 ? Math.floor(it[k] / p + 1e-6) * p + p : Math.ceil(it[k] / p - 1e-6) * p - p); };
  const lugar = d => () => { // dentro dos alternados, troca de vez com o vizinho; na beirada, os alternados andam todos juntos
    const b = blocosDe(t.itens), n = b.findIndex(x => x.includes(it)), g = b[n], p = g.indexOf(it), q = p + d;
    if (g[q]) [g[p], g[q]] = [g[q], g[p]]; else if (b[n + d]) [b[n], b[n + d]] = [b[n + d], b[n]]; else return;
    t.itens = seguidos(b); desenhar(); lugares();
  };
  const lugares = () => { const j = t.itens.indexOf(it); $('i-lugar').textContent = `${j + 1}º de ${t.itens.length}`; folhaBt('sobe').disabled = !j; folhaBt('desce').disabled = j === t.itens.length - 1; };
  const folhaBt = f => MU.folha.querySelector(`[data-f="${f}"]`);
  abrir(e.nome, `<div class="ajustes" id="i-campos">${campo('i-series', 'Séries', it[1])}${campo('i-reps', MU.maiuscula(u.mais), it[2])}${kg ? campo('i-kg', 'Carga (kg)', fmt(it[4] || 0), 'decimal') : ''}${campo('i-desc', 'Descanso (s)', it[3])}</div>
    ${kg ? '<p class="nota">Com a carga em 0, o aluno escolhe o peso.</p>' : ''}${n > 1 ? `<p class="nota">Séries e descanso valem para os ${n} alternados.</p>` : ''}
    <div class="lugar"><span class="txt"><b>Ordem no treino</b><small id="i-lugar" aria-live="polite"></small></span><button class="icone" data-f="sobe" aria-label="Fazer antes">${ic('sobe')}</button><button class="icone" data-f="desce" aria-label="Fazer depois">${ic('desce')}</button></div>
    ${n > 1 ? '<button class="contorno" data-f="solta">Tirar dos alternados</button>' : t.itens.length > 1 ? '<button class="contorno" data-f="alterna">Alternar com outro exercício</button>' : ''}
    <button class="link perigo so" data-f="tira">Tirar da ficha</button><div class="base"><button class="grande" data-f="fechar">Pronto</button></div>`, {
    alterna() { acoes.alternar(t.itens.indexOf(it)); },
    solta() { t.itens = seguidos(blocosDe(t.itens).flatMap(b => b.includes(it) ? [b.filter(x => x !== it), [it]] : [b])); fechar(); desenhar(); avisar(`${e.nome} ficou separado`); },
    'i-series': anda('i-series'), 'i-reps': anda('i-reps'), 'i-kg': anda('i-kg'), 'i-desc': anda('i-desc'), sobe: lugar(-1), desce: lugar(1),
    tira() { guardou[`${dono.id}/${t.id}/${it[0]}`] = it; t.itens = semEle(t, it); it.length = 5; fechar(); desenhar(); avisar(`${e.nome} saiu da ficha`); }
  });
  lugares(); $('i-campos').addEventListener('change', ev => { const id = ev.target.id, [k, a, b] = campos[id]; poe(id, numero(id, a, b, k === 4 ? .25 : 1) ?? it[k]); });
  $('i-campos').addEventListener('focusin', ev => { if (ev.target.matches('input')) ev.target.select(); });
};
// ---------- alternados: marcar dois ou três da ficha, em qualquer lugar dela
acoes.alternar = i => {
  const { t } = daTela(), l = t.itens, quais = new Set(i === undefined ? [] : [l[+i]]);
  const confere = () => {
    const n = quais.size, b = MU.folha.querySelector('[data-f="junta"]'); b.disabled = n < 2; b.textContent = n < 2 ? 'Escolha 2 ou 3' : `Alternar estes ${n}`;
    MU.folha.querySelectorAll('#a-quais input').forEach(c => { c.disabled = n >= JUNTOS && !c.checked; });
  };
  abrir('Alternar quais?', `<p>O aluno faz um atrás do outro e só descansa no fim da volta.</p><ul class="lista" id="a-quais">${itensDe(t).map((e, k) => `<li class="marcar"><label class="linha">${foto(e.mus, e.mus2)}<span class="txt"><b>${e.nome}</b><small>${e.junto.length > 1 ? `Já alterna com ${juntos(e.junto.filter(x => x !== e).map(x => minuscula(x.nome)))}` : seriesTxt(e)}</small></span><input type="checkbox" name="${k}"${quais.has(l[k]) ? ' checked' : ''}></label></li>`).join('')}</ul><div class="base"><button class="grande" data-f="junta"></button></div>`, { junta() {
    const g = l.filter(x => quais.has(x)), fora = b => b.filter(x => !quais.has(x)), [um] = g; if (g.length < 2) return;
    for (const x of g) { x[1] = um[1]; x[3] = um[3]; }
    t.itens = seguidos(blocosDe(l).flatMap(b => { const p = b.indexOf(um); return p < 0 ? [fora(b)] : [fora(b.slice(0, p)), g, fora(b.slice(p))]; }));
    fechar(); desenhar(); avisar(`${g.length} exercícios alternados, ${quantos(um[1], 'série', 'séries')} de cada`);
  } });
  confere(); $('a-quais').addEventListener('change', ev => { const it = l[+ev.target.name]; if (ev.target.checked) quais.add(it); else quais.delete(it); confere(); });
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

// ---------- a lista completa, para olhar (aba Exercícios) ou para marcar na ficha
const guardou = {}; // o que saiu da ficha volta com as mesmas séries e carga se for marcado de novo
const limpa = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const APAR = [...new Set(Object.values(EX).map(e => e.apar))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
const LISTA = window.GRUPOS.flatMap(g => g.ids), regiao = m => m === 'adutores' ? 'Adutores' : MU.nomeRegiao(m);
const TAMBEM = { quadriceps: 'coxa perna', posterior: 'perna', adutores: 'adutores perna', panturrilha: 'perna', gluteo: 'perna', biceps: 'braco', triceps: 'braco', antebraco: 'braco', abdomen: 'barriga' }; // outros nomes que o personal pode digitar
const TEXTO = Object.fromEntries(window.GRUPOS.flatMap(g => g.ids.map(id => [id, limpa(`${EX[id].nome} ${g.nome} ${EX[id].apar} ${MU.regioesDe(id).map(m => `${MU.nomeRegiao(m)} ${TAMBEM[m] || ''}`).join(' ')}`)])));
// músculo e aparelho são livres: quantos o personal quiser, na combinação que quiser
const FILTROS = {
  mus: { nome: 'Músculo', mais: 'músculos', titulo: 'Quais músculos?', de: regiao, partes: MU.PARTES },
  apar: { nome: 'Aparelho', mais: 'aparelhos', titulo: 'Quais aparelhos?', de: x => x, partes: [['', APAR]] }
};
const semFiltro = () => ({ busca: '', mus: [], apar: [] }); let filtro = semFiltro();
const passa = id => (!filtro.apar.length || filtro.apar.includes(EX[id].apar)) && limpa(filtro.busca).split(/\s+/).every(p => TEXTO[id].includes(p));
function achados(t) {
  let n = 0; const tem = t && new Set(t.itens.map(i => i[0]));
  const html = MU.porMusculo(LISTA.filter(passa), filtro.mus).map(([m, l]) => { n += l.length; return `<section class="bloco"><h2>${regiao(m)}</h2><ul class="lista">${l.map(id => { const e = EX[id], img = foto(e.mus, e.mus2);
    return t ? `<li class="marcar"><button data-a="ir" data-v="exercicio:${id}" aria-label="Ver ${minuscula(e.nome)}">${img}</button><label class="linha"><span class="txt"><b>${e.nome}</b><small>${e.apar}</small></span><input type="checkbox" data-c="marcar" name="${id}"${tem.has(id) ? ' checked' : ''}></label></li>` : linha(`exercicio:${id}`, img, e.nome, e.apar); }).join('')}</ul></section>`; }).join('');
  return { n, html: html || `${vazio('busca', 'Nada encontrado', 'Tente outra palavra ou outro filtro.')}<p class="bloco"><button class="contorno" data-a="limparBusca">Mostrar todos</button></p>` };
}
const escolhidos = q => { const f = FILTROS[q], l = filtro[q]; return l.length > 2 ? `${l.length} ${f.mais}` : juntos(l.map((v, i) => i ? minuscula(f.de(v)) : f.de(v))); };
const filtrando = () => !!(filtro.busca.trim() || filtro.mus.length || filtro.apar.length);
const contaTxt = n => n === TOTAL ? `${TOTAL} exercícios` : `${quantos(n, 'exercício', 'exercícios')} de ${TOTAL}`;
const procura = (t, r) => `<div class="procura"><label class="busca">${ic('busca')}<span class="oculto">Procurar exercício</span><input id="p-busca" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Procurar" value="${esc(filtro.busca)}"></label>
  <div class="filtros">${Object.keys(FILTROS).map(q => `<button data-a="filtrar" data-v="${q}" aria-haspopup="dialog"><span></span>${ic('abre')}</button>`).join('')}</div></div>
  <div class="conta"><p class="nota" id="p-conta" role="status">${contaTxt(r.n)}</p><button class="link" data-a="limparBusca" id="p-limpa" hidden>Limpar</button></div><div id="p-lista">${r.html}</div>`;
const mostraFiltros = () => { // muda só o texto dos botões, para o foco não se perder
  for (const b of tela.querySelectorAll('.filtros button')) { const f = FILTROS[b.dataset.v], txt = escolhidos(b.dataset.v); b.firstElementChild.textContent = txt || f.nome; b.setAttribute('aria-label', `${f.nome}: ${txt || 'todos'}`); b.toggleAttribute('data-tem', !!txt); }
  $('p-limpa').hidden = !filtrando();
};
const refaz = () => { const r = achados(daTela()?.t); $('p-lista').innerHTML = r.html; $('p-conta').textContent = contaTxt(r.n); mostraFiltros(); const y = tela.querySelector('.procura').offsetTop; if (tela.scrollTop > y) tela.scrollTop = y; return r.n; };
const ligaBusca = () => { mostraFiltros(); $('p-busca').addEventListener('input', ev => { filtro.busca = ev.target.value; refaz(); }); };
acoes.filtrar = q => {
  const f = FILTROS[q], botao = nome => MU.folha.querySelector(`[data-f="${nome}"].${nome === 'limpar' ? 'link' : 'grande'}`);
  const mostra = n => {
    MU.folha.querySelectorAll('.escolhas button').forEach(b => b.setAttribute('aria-pressed', filtro[q].includes(b.dataset.v)));
    botao('fechar').textContent = n ? `Ver ${quantos(n, 'exercício', 'exercícios')}` : 'Nenhum exercício com essa escolha'; botao('limpar').disabled = !filtro[q].length;
  };
  abrir(f.titulo, `<p class="fraco">Escolha um ou vários, na combinação que quiser.</p>${f.partes.map(([nome, l], i) => `<div role="group" aria-label="${nome || f.nome}">${nome && `<h3 class="nota">${nome}</h3>`}<div class="escolhas">${l.map(v => `<button data-f="escolhe" data-v="${esc(v)}">${esc(f.de(v))}</button>`).join('')}</div></div>`).join('')}
    <div class="base com-limpar"><button class="link" data-f="limpar">Limpar</button><button class="grande" data-f="fechar"></button></div>`, {
    escolhe(v) { const l = filtro[q], ordem = f.partes.flatMap(p => p[1]); filtro[q] = l.includes(v) ? l.filter(x => x !== v) : ordem.filter(x => x === v || l.includes(x)); mostra(refaz()); },
    limpar() { filtro[q] = []; mostra(refaz()); }
  });
  mostra(refaz());
};
acoes.limparBusca = () => { filtro = semFiltro(); desenhar(); };
paginas.pool = () => ({ html: `<section class="bloco"><h1 tabindex="-1">Exercícios</h1><p class="fraco">Toque em um para ver o movimento.</p></section>${procura(null, achados())}`, depois: ligaBusca });

const pronto = t => t.itens.length ? `Pronto, ${quantos(t.itens.length, 'exercício', 'exercícios')}` : 'Voltar para o treino';
acoes.adicionar = () => { filtro = semFiltro(); ir(`marcar:${MU.topo().split(':')[1]}`); };
paginas.marcar = arg => {
  const f = acha(arg); if (!f || !f.t.itens) return null;
  return { titulo: `Marcar em ${esc(f.t.nome)}`, html: `${procura(f.t, achados(f.t))}`, rodape: `<button class="grande" data-a="voltar" id="m-pronto">${pronto(f.t)}</button>`, depois: ligaBusca };
};
mudou.marcar = c => {
  const { a, t } = daTela(), id = c.name, volta = `${a.id}/${t.id}/${id}`, i = t.itens.findIndex(x => x[0] === id), un = EX[id].un;
  if (c.checked && i < 0) t.itens.push(guardou[volta] || [id, un === 'min' ? 1 : 3, un === 'min' ? 20 : un === 'seg' ? 30 : 12, 60, 0]);
  if (!c.checked && i >= 0) { const it = guardou[volta] = t.itens[i]; t.itens = semEle(t, it); it.length = 5; }
  $('m-pronto').textContent = pronto(t);
};
MU.novoId = novoId; MU.dasFichas = { novoId, juntos, temExercicio, situacao, listaTreinos, prontaDe, pedeNome, LETRAS };

// ---------- Perfil do personal
paginas.eu = () => ({ html: `<section class="bloco"><h1 tabindex="-1">Perfil</h1><p class="fraco">É assim que os seus alunos veem você.</p>${MU.camposDele()}<p class="nota">Salva sozinho.</p></section>
  <section class="bloco"><ul class="lista">${linha('copia', `<span class="foto">${ic('arquivo')}</span>`, 'Cópia de segurança', S.nuvem?.codigo && !S.nuvem.guardou ? 'Guarde o seu código' : 'Para quando você trocar de celular')}${linha('config', `<span class="foto">${ic('ajustes')}</span>`, 'Configurações', 'Tema, boneco 3D e seus dados')}</ul>
  <button class="link perigo so" data-a="sair">Sair</button><p class="nota meio">Mais Uma, versão ${MU.VERSAO}</p></section>` });

// ---------- a cópia de segurança: o código que traz tudo em outro celular
paginas.copia = () => ({ titulo: 'Cópia de segurança', html: `<section class="bloco"><p class="fraco">Trocou de celular? No novo, toque em Sou personal, depois em Já tenho cadastro, e digite este código.</p>
  <div class="senha"><span class="txt"><small>Seu código</small><b class="codigo${S.nuvem?.codigo ? '' : ' falta'}" id="c-codigo">${MU.nuvem.codigoTxt()}</b></span></div>
  <p class="nota" id="c-estado" aria-live="polite">${esc(MU.nuvem.copiaTxt())}</p>
  <button class="grande" id="c-copiar"${S.nuvem?.codigo ? '' : ' disabled'} data-a="copiarCodigo">Copiar código</button>
  ${S.nuvem?.codigo && !S.nuvem.guardou ? '<button class="contorno" data-a="guardouCodigo">Já anotei</button>' : ''}
  <p class="nota">Cole numa conversa sua no WhatsApp ou anote num papel. Não passe para ninguém: quem tem o código abre o seu cadastro.</p></section>
  <section class="bloco"><h2>Mais opções</h2><button class="contorno" data-a="trocarCodigo"${S.nuvem?.codigo ? '' : ' disabled'}>Criar outro código</button><button class="contorno" data-a="outraConta">Trazer cadastro de outro celular</button>
  <p class="nota">O que os alunos anotam nos treinos fica só no celular deles e não entra nesta cópia.</p></section>` });
acoes.copiarCodigo = async () => { const ok = await copiar(MU.nuvem.codigoTxt()); if (ok) { S.nuvem.guardou = true; desenhar(); } avisar(ok ? 'Código copiado. Agora cole num lugar seguro' : 'Não deu para copiar. Anote o código.'); };
acoes.guardouCodigo = () => { S.nuvem.guardou = true; desenhar(); avisar('Certo. O código fica sempre aqui'); };
acoes.trocarCodigo = () => abrir('Criar outro código?', `<p>O código de agora deixa de valer. Faça isso se alguém viu o seu.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno" data-f="sim">Criar outro</button></div>`, { async sim(_, b) {
  if (b.disabled) return; b.disabled = true; b.textContent = 'Criando…'; const e = await MU.nuvem.trocarCodigo(); if (e === 'outro') return;
  if (b.isConnected) fechar(); if (!e) desenhar(); avisar(e ? 'Não deu para criar agora. O código de antes continua valendo.' : 'Código novo criado. Guarde este');
} });
}
