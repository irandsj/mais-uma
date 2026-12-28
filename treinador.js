// O lado do personal, em três abas: Alunos (cadastro, senha e ficha de cada um), Exercícios (a lista completa) e Perfil.
// O que ele marca aqui é tudo o que o aluno vê: base.js leva a ficha para as telas do aluno quando ele entra.
{
const { S, EX, $, tela, fmt, esc, minuscula, quantos, DIAS, zero, somaDias, iso, itensDe, musculosDe, minutosDe, unDe, seriesTxt, SEM_DIAS, fimDoMesQueVem, alunoDe, guardar, avisar, paginas, acoes, mudou, desenhar, ir, abrir, fechar, numero, ic, linha, foto, vazio } = MU;
const SEMANA = [1, 2, 3, 4, 5, 6, 0], LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', TOTAL = Object.keys(EX).length;
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const tempo = s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`;
const juntos = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`;
const dia = a => new Date(`${a}T12:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

// ---------- Alunos
const situacao = a => {
  if (!a.treinos.some(t => (t.itens || t.etapas).length)) return 'Sem ficha ainda';
  const n = quantos(a.treinos.length, 'treino', 'treinos');
  return !a.ate ? n : `${n}, ${a.ate < iso(Date.now()) ? 'ficha venceu em' : 'ficha até'} ${dia(a.ate)}`;
};
paginas.alunos = () => ({ html: `<section class="bloco"><h1 tabindex="-1">Alunos</h1>
  ${S.alunos.length ? `<ul class="lista">${S.alunos.map(a => linha(`aluno:${a.id}`, MU.retrato('', a), esc(a.nome), situacao(a))).join('')}</ul>` : ''}</section>
  ${S.alunos.length ? '' : vazio('alunos', 'Nenhum aluno ainda', 'Cadastre o primeiro. O aplicativo cria a senha e você monta a ficha.')}`,
  rodape: '<button class="grande" data-a="novoAluno">Novo aluno</button>' });
function novaSenha() { // seis números, fáceis de ditar, sem repetir a de outro aluno
  for (;;) { const s = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); if (!S.alunos.some(a => a.senha === s)) return s; }
}
acoes.novoAluno = () => {
  const criar = () => {
    const c = $('na-nome'), nome = c.value.trim(); if (!nome) { $('na-erro').textContent = 'Escreva o nome do aluno.'; c.setAttribute('aria-invalid', 'true'); setTimeout(() => c.focus()); return; }
    const a = { id: novoId(), nome, senha: novaSenha(), treinos: [], agenda: { ...SEM_DIAS }, ate: fimDoMesQueVem(), desde: iso(Date.now()) };
    S.alunos.push(a); fechar(); ir(`aluno:${a.id}`); avisar('Aluno cadastrado');
  };
  abrir('Novo aluno', '<label class="campo">Nome do aluno<input id="na-nome" autocomplete="off" autocapitalize="words" maxlength="40" enterkeyhint="done" aria-describedby="na-erro"></label><p id="na-erro" class="recado" role="alert"></p><button class="grande" data-f="criar">Cadastrar</button>', { criar });
  $('na-nome').addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); criar(); } }); $('na-nome').focus({ preventScroll: true });
};

// ---------- um aluno: a senha, os treinos e a validade
const diasDe = (a, t) => SEMANA.filter(d => a.agenda[d] === t.id);
const letraNa = (a, t) => { const i = a.treinos.filter(x => x.grupo === 'semana').indexOf(t); return i < 0 ? '' : LETRAS[i] || i + 1; };
const cabe = t => t.etapas ? `${minutosDe(t)} min` : t.itens.length ? quantos(t.itens.length, 'exercício', 'exercícios') : 'sem exercícios ainda';
const quandoDe = (a, t) => { const d = diasDe(a, t); return d.length ? juntos(d.map((x, i) => i ? minuscula(DIAS[x]) : DIAS[x])) : t.grupo === 'extra' ? 'Treino extra' : 'Sem dia marcado'; };
paginas.aluno = id => {
  const a = alunoDe(id); if (!a) return null;
  const treinos = a.treinos.map(t => { const l = letraNa(a, t); const m = musculosDe(t); return linha(`ficha:${a.id}/${t.id}`, l ? `<span class="foto letra" aria-hidden="true">${l}</span>` : m.length ? foto(m) : `<span class="foto">${ic('halter')}</span>`, esc(t.nome), `${quandoDe(a, t)}, ${cabe(t)}`); });
  return { titulo: esc(a.nome), html: `
    <section class="bloco"><div class="senha"><span class="txt"><small>Senha do aluno</small><b class="num">${a.senha.replace(/^(\d{3})(\d{3})$/, '$1 $2')}</b></span><button class="contorno" data-a="copiarSenha" data-v="${a.id}">${ic('copiar')}Copiar</button></div>
      <p class="nota">Versão de teste: por enquanto a senha só abre a ficha neste mesmo celular.</p></section>
    <section class="bloco"><h2>Ficha de treino</h2>${treinos.length ? `<ul class="lista">${treinos.join('')}</ul>` : '<p class="fraco">Ainda não tem treino. Crie o primeiro e marque os exercícios que o aluno vai fazer.</p>'}
      <button class="${treinos.length ? 'contorno' : 'grande'}" data-a="novoTreino" data-v="${a.id}">Novo treino</button></section>
    <section class="bloco"><label class="campo">A ficha vale até<input type="date" data-c="validade" name="${a.id}" value="${a.ate}"></label>
      <label class="campo">Nome do aluno<input data-c="nomeAluno" name="${a.id}" autocomplete="off" maxlength="40" value="${esc(a.nome)}"></label>
      <p class="nota">Salva sozinho.</p><button class="link perigo so" data-a="excluirAluno" data-v="${a.id}">Excluir aluno</button></section>` };
};
async function copiar(txt) {
  try { await navigator.clipboard.writeText(txt); return true; } catch { // dentro do APK não existe: copia do jeito antigo
    const c = document.createElement('textarea'); c.value = txt; c.className = 'oculto'; c.readOnly = true; MU.app.append(c); c.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* fica sem copiar */ } c.remove(); return ok;
  }
}
acoes.copiarSenha = async id => avisar(await copiar(alunoDe(id).senha) ? 'Senha copiada' : 'Não deu para copiar. Anote a senha.');
mudou.validade = c => { const a = alunoDe(c.name); if (!c.validity.valid) return; a.ate = c.value; avisar(c.value ? 'Validade atualizada' : 'Ficha sem data para vencer'); };
mudou.nomeAluno = c => {
  const a = alunoDe(c.name), v = c.value.trim(); if (!v) { c.value = a.nome; return avisar('O aluno precisa de um nome'); }
  a.nome = v; const h = tela.querySelector('.barra h1'); if (h) h.textContent = v; avisar('Nome atualizado');
};
acoes.excluirAluno = id => abrir('Excluir este aluno?', `<p>A ficha e os registros de <b>${esc(alunoDe(id).nome)}</b> saem deste celular e a senha para de funcionar. Não dá para desfazer.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Excluir</button></div>`, { sim() {
  S.alunos = S.alunos.filter(a => a.id !== id); delete S.guardados[id]; if (S.aluno === id) { S.aluno = null; Object.assign(S, MU.branco()); }
  fechar(); MU.aba('alunos'); avisar('Aluno excluído');
} });

// ---------- um treino da ficha: nome, dias e exercícios
const acha = arg => { const [al, tr] = String(arg).split('/'), a = alunoDe(al), t = a?.treinos.find(x => x.id === tr); return t ? { a, t } : null; };
const daTela = () => acha(MU.topo().split(':')[1]);
acoes.novoTreino = id => {
  const a = alunoDe(id), n = a.treinos.filter(t => t.grupo === 'semana').length, t = { id: novoId(), nome: `Treino ${LETRAS[n] || n + 1}`, grupo: 'semana', itens: [] };
  a.treinos.splice(n ? a.treinos.findLastIndex(x => x.grupo === 'semana') + 1 : 0, 0, t);
  const livre = [1, 2, 3, 4, 5].find(d => !a.agenda[d]); if (livre) a.agenda[livre] = t.id; // já nasce no próximo dia livre, para o treino não ficar esquecido fora da semana
  ir(`ficha:${a.id}/${t.id}`);
};
const cargaDita = e => e.tipo === 'corpo' ? '' : e.combinado ? `, ${fmt(e.combinado)} kg` : ', carga livre';
paginas.ficha = arg => {
  filtro = semFiltro();
  const f = acha(arg); if (!f) return null; const { a, t } = f;
  const itens = t.etapas ? t.etapas.map(([n, m], i) => `<li><button class="linha" data-a="etapa" data-v="${i}"><span class="txt"><b>${esc(n)}</b><small>${m} min</small></span><span class="fim">${ic('seta')}</span></button></li>`)
    : itensDe(t).map((e, i) => `<li><button class="linha" data-a="item" data-v="${i}">${foto(e.mus, e.mus2)}<span class="txt"><b>${e.nome}</b><small>${seriesTxt(e)}${cargaDita(e)}, descanso ${tempo(e.descanso)}</small></span><span class="fim">${ic('seta')}</span></button></li>`);
  return { titulo: esc(t.nome), html: `
    <section class="bloco"><p class="fraco">Ficha de ${esc(a.nome)}</p><label class="campo">Nome do treino<input data-c="nomeTreino" autocomplete="off" maxlength="40" value="${esc(t.nome)}"></label>
      <div class="campo" role="group" aria-labelledby="f-dias"><span id="f-dias">Dias da semana</span><div class="dias">${SEMANA.map(d => `<button data-a="diaTreino" data-v="${d}" aria-pressed="${a.agenda[d] === t.id}" aria-label="${DIAS[d]}">${DIAS[d].slice(0, 3)}</button>`).join('')}</div></div></section>
    <section class="bloco"><h2>${t.etapas ? 'Etapas' : 'Exercícios'}</h2>${itens.length ? `<ul class="lista">${itens.join('')}</ul><p class="nota">Toque em ${t.etapas ? 'uma etapa para mudar o tempo.' : 'um exercício para mudar séries, carga, descanso e ordem.'} Salva sozinho.</p>` : '<p class="fraco">Nenhum ainda. O aluno só vê este treino depois que ele tiver exercícios.</p>'}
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
acoes.apagarTreino = () => { const { a, t } = daTela(); abrir('Apagar este treino?', `<p><b>${esc(t.nome)}</b> sai da ficha de ${esc(a.nome)}. O que o aluno já treinou continua na evolução dele.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Apagar</button></div>`, { sim() {
  a.treinos = a.treinos.filter(x => x !== t); for (const d in a.agenda) if (a.agenda[d] === t.id) a.agenda[d] = ''; fechar(); MU.voltar(); avisar('Treino apagado');
} }); };

// ---------- um exercício da ficha: cada toque já vale
const campo = (id, nome, v, modo = 'numeric') => `<div class="ajuste"><label for="${id}">${nome}</label><div class="passo"><button data-f="${id}" data-v="-1" aria-label="Diminuir ${minuscula(nome)}">−</button><input id="${id}" inputmode="${modo}" autocomplete="off" value="${v}"><button data-f="${id}" data-v="1" aria-label="Aumentar ${minuscula(nome)}">+</button></div></div>`;
acoes.item = i => {
  const { t } = daTela(), it = t.itens[+i], e = itensDe(t)[+i], u = unDe(e), kg = e.tipo !== 'corpo';
  const campos = { 'i-series': [1, 1, 10, 1], 'i-reps': [2, 1, u.max, u.passo], 'i-kg': [4, 0, 500, e.passo || 2.5], 'i-desc': [3, 0, 600, 15] }; // posição no item, mínimo, máximo e passo
  const poe = (id, v) => { const [k, a, b] = campos[id]; it[k] = Math.min(b, Math.max(a, v)); $(id).value = fmt(it[k]); desenhar(); };
  const anda = id => d => { const [k, , , p] = campos[id]; poe(id, +d > 0 ? Math.floor(it[k] / p + 1e-6) * p + p : Math.ceil(it[k] / p - 1e-6) * p - p); };
  const lugar = d => () => { const j = t.itens.indexOf(it), k = j + d; if (k < 0 || k >= t.itens.length) return; t.itens.splice(j, 1); t.itens.splice(k, 0, it); desenhar(); lugares(); };
  const lugares = () => { const j = t.itens.indexOf(it); $('i-lugar').textContent = `${j + 1}º de ${t.itens.length}`; folhaBt('sobe').disabled = !j; folhaBt('desce').disabled = j === t.itens.length - 1; };
  const folhaBt = f => MU.folha.querySelector(`[data-f="${f}"]`);
  abrir(e.nome, `<div class="ajustes" id="i-campos">${campo('i-series', 'Séries', it[1])}${campo('i-reps', MU.maiuscula(u.mais), it[2])}${kg ? campo('i-kg', 'Carga (kg)', fmt(it[4] || 0), 'decimal') : ''}${campo('i-desc', 'Descanso (s)', it[3])}</div>
    ${kg ? '<p class="nota">Com a carga em 0, o aluno escolhe o peso.</p>' : ''}
    <div class="lugar"><span class="txt"><b>Ordem no treino</b><small id="i-lugar" aria-live="polite"></small></span><button class="icone" data-f="sobe" aria-label="Fazer antes">${ic('sobe')}</button><button class="icone" data-f="desce" aria-label="Fazer depois">${ic('desce')}</button></div>
    <button class="link perigo so" data-f="tira">Tirar da ficha</button><div class="base"><button class="grande" data-f="fechar">Pronto</button></div>`, {
    'i-series': anda('i-series'), 'i-reps': anda('i-reps'), 'i-kg': anda('i-kg'), 'i-desc': anda('i-desc'), sobe: lugar(-1), desce: lugar(1),
    tira() { guardou[`${t.id}/${it[0]}`] = it; t.itens.splice(t.itens.indexOf(it), 1); fechar(); desenhar(); avisar(`${e.nome} saiu da ficha`); }
  });
  lugares(); $('i-campos').addEventListener('change', ev => { const id = ev.target.id, [k, a, b] = campos[id]; poe(id, numero(id, a, b, k === 4 ? .25 : 1) ?? it[k]); });
  $('i-campos').addEventListener('focusin', ev => { if (ev.target.matches('input')) ev.target.select(); });
};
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
const TEXTO = Object.fromEntries(window.GRUPOS.flatMap(g => g.ids.map(id => [id, limpa(`${EX[id].nome} ${g.nome} ${EX[id].apar}`)])));
const semFiltro = () => ({ busca: '', grupo: '', apar: '' }); let filtro = semFiltro();
const passa = id => (!filtro.apar || EX[id].apar === filtro.apar) && limpa(filtro.busca).split(/\s+/).every(p => TEXTO[id].includes(p));
function achados(t) {
  let n = 0; const tem = t && new Set(t.itens.map(i => i[0]));
  const html = window.GRUPOS.filter(g => !filtro.grupo || g.nome === filtro.grupo).map(g => { const l = g.ids.filter(passa); n += l.length; return l.length ? `<section class="bloco"><h2>${g.nome}</h2><ul class="lista">${l.map(id => { const e = EX[id], img = foto(e.mus, e.mus2);
    return t ? `<li class="marcar"><button data-a="ir" data-v="exercicio:${id}" aria-label="Ver ${minuscula(e.nome)}">${img}</button><label class="linha"><span class="txt"><b>${e.nome}</b><small>${e.apar}</small></span><input type="checkbox" data-c="marcar" name="${id}"${tem.has(id) ? ' checked' : ''}></label></li>` : linha(`exercicio:${id}`, img, e.nome, e.apar); }).join('')}</ul></section>` : ''; }).join('');
  return { n, html: html || `${vazio('busca', 'Nada encontrado', 'Tente outra palavra ou outro filtro.')}<p class="bloco"><button class="contorno" data-a="limparBusca">Limpar a busca</button></p>` };
}
const opcao = (v, nome, atual) => `<option value="${esc(v)}"${v === atual ? ' selected' : ''}>${esc(nome)}</option>`;
const contaTxt = n => n === TOTAL ? `${TOTAL} exercícios` : `${quantos(n, 'exercício', 'exercícios')} de ${TOTAL}`;
const procura = (t, r) => `<div class="procura"><label class="busca">${ic('busca')}<span class="oculto">Procurar exercício</span><input id="p-busca" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Procurar" value="${esc(filtro.busca)}"></label>
  <div class="filtros"><select data-c="filtro" name="grupo" aria-label="Músculo">${opcao('', 'Músculo', filtro.grupo)}${window.GRUPOS.map(g => opcao(g.nome, g.nome, filtro.grupo)).join('')}</select><select data-c="filtro" name="apar" aria-label="Aparelho">${opcao('', 'Aparelho', filtro.apar)}${APAR.map(x => opcao(x, x, filtro.apar)).join('')}</select></div></div>
  <p class="nota conta" id="p-conta" role="status">${contaTxt(r.n)}</p><div id="p-lista">${r.html}</div>`;
const refaz = () => { const r = achados(daTela()?.t); $('p-lista').innerHTML = r.html; $('p-conta').textContent = contaTxt(r.n); const y = tela.querySelector('.procura').offsetTop; if (tela.scrollTop > y) tela.scrollTop = y; };
const ligaBusca = () => $('p-busca').addEventListener('input', ev => { filtro.busca = ev.target.value; refaz(); });
mudou.filtro = c => { filtro[c.name] = c.value; refaz(); };
acoes.limparBusca = () => { filtro = semFiltro(); desenhar(); };
paginas.pool = () => ({ html: `<section class="bloco"><h1 tabindex="-1">Exercícios</h1><p class="fraco">Toque em um para ver o movimento.</p></section>${procura(null, achados())}`, depois: ligaBusca });

const pronto = t => t.itens.length ? `Pronto, ${quantos(t.itens.length, 'exercício', 'exercícios')}` : 'Voltar para o treino';
acoes.adicionar = () => { filtro = semFiltro(); ir(`marcar:${MU.topo().split(':')[1]}`); };
paginas.marcar = arg => {
  const f = acha(arg); if (!f || !f.t.itens) return null;
  return { titulo: `Marcar em ${esc(f.t.nome)}`, html: `${procura(f.t, achados(f.t))}`, rodape: `<button class="grande" data-a="voltar" id="m-pronto">${pronto(f.t)}</button>`, depois: ligaBusca };
};
mudou.marcar = c => {
  const { t } = daTela(), id = c.name, i = t.itens.findIndex(x => x[0] === id), un = EX[id].un;
  if (c.checked && i < 0) t.itens.push(guardou[`${t.id}/${id}`] || [id, un === 'min' ? 1 : 3, un === 'min' ? 20 : un === 'seg' ? 30 : 12, 60, 0]);
  if (!c.checked && i >= 0) guardou[`${t.id}/${id}`] = t.itens.splice(i, 1)[0];
  $('m-pronto').textContent = pronto(t);
};

// ---------- Perfil do personal
paginas.eu = () => ({ html: `<section class="bloco"><h1 tabindex="-1">Perfil</h1><p class="fraco">É assim que os seus alunos veem você.</p>${MU.camposDele()}<p class="nota">Salva sozinho.</p></section>
  <section class="bloco"><ul class="lista">${linha('config', `<span class="foto">${ic('ajustes')}</span>`, 'Configurações', 'Tema, boneco 3D e seus dados')}</ul>
  <button class="link perigo so" data-a="sair">Sair</button><p class="nota meio">Mais Uma, versão ${MU.VERSAO}</p></section>` });
}
