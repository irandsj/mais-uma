// O cadastro do aluno, a anamnese e o bloqueio até ela ser respondida.
// O personal preenche o que sabe; o aluno completa ou corrige no celular dele. Dos dois lados vale o que foi escrito por último ("em").
{
const { S, $, esc, ic, iso, quando, maiuscula, minuscula, quantos, juntos, paginas, acoes, mudou, avisar, desenhar, guardar, ir, linha, opcoes, alunoDe, meuAluno, tela } = MU;
const UM = 1e12, NADA = { em: 0, email: '', zap: '', nasc: '', sexo: '', altura: 0, objetivo: '' };
const OBJETIVOS = ['Ganhar músculo', 'Perder gordura', 'Ganhar força', 'Melhorar o fôlego', 'Cuidar da saúde'];
const daqui = id => id === S.aluno ? S : S.guardados[id]; // o que o aluno anotou, quando ele usa este mesmo celular
const depoisDe = (...t) => Math.max(Date.now(), ...t.map(x => (x || 0) + 1)); // o relógio de um celular pode estar atrasado em relação ao do outro

// ---------- os dados de cada lado
const deUm = a => ({ ...NADA, ...a?.cad, nome: a?.nome || '' });
function meu() {
  const a = meuAluno(), c = deUm(a), r = S.meucad[0]; if (r && r.em > c.em) return { ...c, ...r };
  return a?.cad ? c : { ...c, nome: S.perfil.nome || c.nome, objetivo: S.perfil.objetivo };
}
// o aluno corrigiu alguma coisa: passa para o cadastro que fica com o personal
function juntar(a, r) {
  if (!r || r.em <= (a.cad?.em || 0)) return false;
  const { nome, data, ...cad } = r; a.cad = { ...NADA, ...cad }; if (nome) a.nome = nome; guardar(); return true;
}
const faltam = c => [/\S\s+\S/.test(c.nome) ? '' : 'nome completo', c.nasc ? '' : 'nascimento', c.zap ? '' : 'WhatsApp', c.email ? '' : 'e\u2011mail'].filter(Boolean);

// ---------- os campos, iguais para o personal e para o aluno
const nascTxt = v => v ? v.split('-').reverse().join('/') : '', barras = v => { const n = v.replace(/\D/g, '').slice(0, 8); return [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(Boolean).join('/'); };
const zapTxt = v => { const n = v.replace(/\D/g, '').replace(/^0+/, ''); return n.length === 11 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}` : n.length === 10 ? `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}` : v.trim(); };
const cru = c => ({ ...c, nasc: nascTxt(c.nasc), zap: zapTxt(c.zap), altura: c.altura ? String(c.altura) : '' });
const caixa = (v, k, rotulo, mais) => `<label class="campo">${rotulo}<input id="cd-${k}" name="${k}" data-c="cad" value="${esc(v[k] ?? '')}" aria-describedby="cd-${k}-erro" ${mais}></label><p id="cd-${k}-erro" class="recado" role="alert"></p>`;
const selecao = (v, k, rotulo, l) => `<label class="campo">${rotulo}<select id="cd-${k}" name="${k}" data-c="cad"><option value="">Escolher</option>${l.map(([id, n]) => `<option value="${id}"${id === v[k] ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
const contato = (v, eu) => `${caixa(v, 'nome', 'Nome completo', `maxlength="80" autocapitalize="words" autocomplete="${eu ? 'name' : 'off'}"`)}
  ${caixa(v, 'zap', 'WhatsApp, com DDD', `type="tel" inputmode="tel" maxlength="20" placeholder="(11) 98765-4321" autocomplete="${eu ? 'tel-national' : 'off'}"`)}
  ${caixa(v, 'email', 'E-mail', `type="email" inputmode="email" maxlength="120" autocapitalize="none" spellcheck="false" autocomplete="${eu ? 'email' : 'off'}"`)}
  ${caixa(v, 'nasc', 'Data de nascimento', `inputmode="numeric" maxlength="10" placeholder="DD/MM/AAAA" autocomplete="${eu ? 'bday' : 'off'}"`)}`;
const corpo = v => `<div class="dois">${selecao(v, 'sexo', 'Sexo', [['f', 'Mulher'], ['m', 'Homem']])}<div class="junto">${caixa(v, 'altura', 'Altura, em cm', 'inputmode="decimal" maxlength="5" placeholder="170" autocomplete="off"')}</div></div>
  ${selecao(v, 'objetivo', 'Objetivo', OBJETIVOS.map(x => [x, x]))}`;
const CONFERE = {
  nome: v => v.trim() ? { v: v.trim().replace(/\s+/g, ' ') } : { erro: 'Escreva o nome.' },
  zap: v => { const n = v.replace(/\D/g, '').replace(/^0+/, ''); return !n || n.length >= 10 && n.length <= 13 ? { v: n } : { erro: 'Confira o número, com o DDD.' }; },
  email: v => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? { v: v.trim() } : { erro: 'Confira o e-mail.' },
  nasc: v => {
    if (!v.trim()) return { v: '' }; const m = barras(v).match(/^(\d\d)\/(\d\d)\/(\d{4})$/), d = m && `${m[3]}-${m[2]}-${m[1]}`, t = d && new Date(`${d}T12:00`);
    return t && !isNaN(t) && iso(t) === d && d < iso(Date.now()) && m[3] > 1900 ? { v: d } : { erro: 'Use dia, mês e ano, como 25/04/1995.' };
  },
  altura: v => { if (!v.trim()) return { v: 0 }; let n = parseFloat(v.replace(',', '.')); if (n < 3) n *= 100; n = Math.round(n * 10) / 10; return n >= 90 && n <= 240 ? { v: n } : { erro: 'De 90 a 240 cm.' }; }
};
// lê a tela; se algo está errado, mostra embaixo do campo e devolve vazio
function lerTela() {
  const c = { sexo: $('cd-sexo').value, objetivo: $('cd-objetivo').value }; let primeiro = null;
  for (const k in CONFERE) { const el = $(`cd-${k}`), r = CONFERE[k](el.value); marcar(el, r.erro); if (r.erro) primeiro ??= el; else c[k] = r.v; }
  if (primeiro) { primeiro.focus(); primeiro.scrollIntoView({ block: 'center' }); return null; } return c;
}
const marcar = (el, erro = '') => { $(`${el.id}-erro`).textContent = erro; erro ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); };
const ligar = () => $('cd-nasc').addEventListener('input', ev => { if (!ev.inputType?.startsWith('delete')) ev.target.value = barras(ev.target.value); });
// o que está sendo preenchido fica guardado a cada campo: atender uma ligação no meio não apaga nada
const chave = () => MU.topo(), rasc = () => S.rascunhos[chave()];
mudou.cad = el => {
  (S.rascunhos[chave()] ??= {})[el.name] = el.type === 'checkbox' ? el.checked : el.value;
  if (el.name === 'zap') el.value = zapTxt(el.value); if (CONFERE[el.name]) marcar(el, CONFERE[el.name](el.value).erro);
};
const chaveia = (nome, titulo, sub, ligado, parado = false, c = 'cad') => `<li><label class="linha"><span class="txt"><b>${titulo}</b><small>${sub}</small></span><input type="checkbox" role="switch" data-c="${c}" name="${nome}"${ligado ? ' checked' : ''}${parado ? ' disabled' : ''}></label></li>`;

// ---------- o personal cadastra ou corrige
paginas.novoAluno = () => {
  const v = { inicio: iso(Date.now()), fim: MU.fimDoMesQueVem(), pede: true, trava: false, nota: '', ...rasc() };
  return { titulo: 'Novo aluno', depois() { ligar(); mudou.cadPede(document.querySelector('[name=pede]')); }, html: `<section class="bloco"><p class="fraco">Só o nome é obrigatório. O que faltar, o aplicativo pede ao aluno.</p>${contato(v)}</section>
    <section class="bloco"><h2>Período</h2><div class="dois"><label class="campo">Início<input type="date" id="cd-inicio" data-c="cad" name="inicio" value="${esc(v.inicio)}"></label><label class="campo">Fim<input type="date" id="cd-fim" data-c="cad" name="fim" value="${esc(v.fim)}"></label></div><p id="cd-fim-erro" class="recado" role="alert"></p></section>
    <section class="bloco"><h2>Anamnese</h2><ul class="lista">${chaveia('pede', 'Enviar a anamnese', 'Perguntas sobre saúde e rotina', v.pede, false, 'cadPede')}${chaveia('trava', 'Bloquear até responder', 'Sem a resposta, o aluno não vê os treinos', v.trava)}</ul></section>
    <section class="bloco"><h2>Para a avaliação física</h2>${corpo(v)}</section>
    <section class="bloco">${nota(v.nota)}</section>`, rodape: '<button class="grande" data-a="cadastrarAluno">Cadastrar</button>' };
};
const nota = v => `<label class="campo">Observação<textarea id="cd-nota" name="nota" data-c="cad" rows="3" maxlength="500">${esc(v)}</textarea></label><p class="nota">Só você vê a observação.</p>`;
mudou.cadPede = el => { const t = document.querySelector('[name=trava]'); if (!el || !t) return; t.disabled = !el.checked; if (!el.checked) t.checked = false; if (rasc() || !el.checked) Object.assign(S.rascunhos[chave()] ??= {}, { pede: el.checked, trava: t.checked }); };
acoes.novoAluno = () => { const tinha = S.rascunhos.novoAluno; ir('novoAluno'); if (tinha) avisar('Voltou o que você tinha começado', false, ['Limpar', () => { delete S.rascunhos.novoAluno; if (MU.topo() === 'novoAluno') desenhar(); }]); };
acoes.cadastrarAluno = () => {
  const c = lerTela(), i = $('cd-inicio').value, f = $('cd-fim').value, ruim = f && i && f < i; $('cd-fim-erro').textContent = ruim ? 'O fim precisa ser depois do início.' : '';
  if (!c) return; if (ruim) { $('cd-fim').focus(); return; }
  const { nome, ...cad } = c, t = Date.now(), pede = document.querySelector('[name=pede]').checked, obs = $('cd-nota').value.trim();
  const a = { id: MU.novoId(), nome, senha: '', treinos: [], agenda: { ...MU.SEM_DIAS }, ate: f, desde: i || iso(t), cad: { ...cad, em: t }, ...(pede ? { anam: { pede: t, trava: document.querySelector('[name=trava]').checked } } : {}), ...(obs ? { nota: obs } : {}) };
  S.alunos.push(a); delete S.rascunhos.novoAluno; S.pilha.pop(); ir(`aluno:${a.id}`); avisar('Aluno cadastrado');
};
paginas.cadastroDe = id => {
  const a = alunoDe(id); if (!a) return null; const v = { ...cru(deUm(a)), nota: a.nota || '', ...rasc() }, f = faltam(deUm(a));
  return { titulo: 'Cadastro', depois: ligar, html: `<section class="bloco">${f.length && !rasc() ? `<p class="fraco">Falta ${juntos(f)}. O aplicativo também pede ao aluno.</p>` : ''}${contato(v)}</section>
    <section class="bloco"><h2>Para a avaliação física</h2>${corpo(v)}</section><section class="bloco">${nota(v.nota)}</section>`, rodape: `<button class="grande" data-a="salvarCadastro" data-v="${id}">Salvar</button>` };
};
acoes.salvarCadastro = id => {
  const a = alunoDe(id), c = lerTela(); if (!c) return; const { nome, ...cad } = c, obs = $('cd-nota').value.trim();
  a.nome = nome; a.cad = { ...cad, em: depoisDe(a.cad?.em) }; if (obs) a.nota = obs; else delete a.nota; delete S.rascunhos[chave()]; MU.voltar(); avisar('Cadastro salvo');
};

// ---------- o aluno completa os dados dele
paginas.dados = () => {
  const c = meu(), v = { ...cru(c), ...rasc() }, f = faltam(c), R = S.recebida?.id === S.aluno ? S.recebida : null;
  return { titulo: 'Meus dados', depois: ligar, html: `<section class="bloco">${f.length && !rasc() ? `<p class="fraco">Falta ${juntos(f)}.</p>` : ''}${contato(v, true)}</section><section class="bloco"><h2>Seu corpo</h2>${corpo(v)}<p class="nota">Só você e seu personal veem estes dados.</p></section>
    ${R?.ia || S.autoriza[0]?.ok ? `<section class="bloco"><h2>Inteligência artificial</h2><ul class="lista">${chaveia('ia', 'Deixar a IA ajudar meu personal', 'Você pode desligar quando quiser', S.autoriza[0]?.ok, false, 'autoriza')}</ul><p class="nota">Seu personal poderá pedir à IA Claude, da Anthropic, uma análise e um recado sobre o seu progresso. Vão idade, sexo, altura, objetivo, medidas, treinos feitos e os dias da ficha. Nome, WhatsApp, e-mail e anamnese não vão.</p></section>` : ''}`, rodape: '<button class="grande" data-a="salvarDados">Salvar</button>' };
};
mudou.autoriza = el => { S.autoriza = [{ data: UM, em: Date.now(), ok: el.checked }]; avisar(el.checked ? 'Autorizado' : 'Autorização retirada'); };
acoes.salvarDados = () => {
  const c = lerTela(); if (!c) return; const a = meuAluno(); S.meucad = [{ ...c, data: UM, em: depoisDe(a?.cad?.em, S.meucad[0]?.em) }]; S.perfil.nome = c.nome; S.perfil.objetivo = c.objetivo;
  if (alunoDe(S.aluno)) juntar(alunoDe(S.aluno), S.meucad[0]); delete S.rascunhos[chave()]; MU.voltar(); avisar('Dados salvos');
};

// ---------- a anamnese
const sn = (id, p, d, medico = 0) => ({ id, p, d, medico }), um = (id, p, o) => ({ id, p, o }), escrito = (id, p) => ({ id, p, livre: 1 });
const ANAM = [
  ['Saúde', [sn('coracao', 'Algum médico já disse que você tem um problema no coração?', 'Qual problema?', 1), sn('peito', 'Você sente dor no peito quando faz esforço?', 'Conte como é', 1), sn('repouso', 'No último mês, sentiu dor no peito em repouso?', 'Conte como foi', 1),
    sn('tontura', 'Você já desmaiou ou teve tontura forte?', 'Conte como foi', 1), sn('osso', 'Tem dor ou problema em osso, coluna ou articulação que piora com exercício?', 'Onde dói?', 1), sn('pressao', 'Toma remédio para pressão ou para o coração?', 'Qual remédio?', 1), sn('gravidez', 'Está em gravidez ou fez cirurgia há pouco tempo?', 'Qual dos dois, e desde quando?', 1),
    sn('doenca', 'Tem alguma doença, como diabetes, asma ou colesterol alto?', 'Qual?'), sn('lesao', 'Já teve alguma lesão, fratura ou cirurgia?', 'Onde e quando?'), sn('remedio', 'Toma algum outro remédio ou suplemento?', 'Quais?'), sn('alergia', 'Tem alguma alergia?', 'A quê?')]],
  ['Rotina', [um('trabalho', 'Como é seu dia?', ['Quase todo sentado', 'Metade em pé', 'Quase todo em pé ou andando', 'Com esforço físico']), um('sono', 'Quantas horas você dorme por noite?', ['Menos de 5', '5 a 6', '7 a 8', '9 ou mais']), um('agua', 'Quanta água bebe por dia?', ['Menos de 1 litro', '1 a 2 litros', '2 a 3 litros', 'Mais de 3 litros']),
    sn('fumo', 'Você fuma?', 'Quanto por dia?'), um('alcool', 'Bebe álcool?', ['Não', 'De vez em quando', 'Toda semana', 'Quase todo dia']), sn('comida', 'Segue alguma dieta ou tem restrição alimentar?', 'Qual?')]],
  ['Treino', [um('pratica', 'Como está seu treino hoje?', ['Nunca treinei', 'Parei faz tempo', 'Treino há menos de 1 ano', 'Treino há mais de 1 ano']), um('dias', 'Quantos dias por semana consegue treinar?', ['1 ou 2', '3', '4', '5 ou mais']), um('tempo', 'Quanto tempo tem para cada treino?', ['Até 30 minutos', 'Até 45 minutos', 'Até 1 hora', 'Mais de 1 hora']),
    escrito('gosta', 'O que você gosta ou não gosta de fazer?'), escrito('mais', 'Algo mais que seu personal precisa saber?')]]
];
const TODAS = ANAM.flatMap(([, l]) => l), DE_UM = TODAS.filter(q => !q.livre), PRIMEIRAS = DE_UM.slice(0, 7);
// as respostas vão sendo guardadas em S.saude, só neste celular; só o que foi enviado chega ao personal
function rascunho() {
  const s = S.saude; s.d ??= {}; PRIMEIRAS.forEach((q, i) => { if (s.r[i]) { s.r[q.id] ??= s.r[i]; delete s.r[i]; } }); // até a 0.16 eram só sete perguntas, guardadas pela posição
  if (!Object.keys(s.r).length && S.anamnese[0]) Object.assign(s, { r: { ...S.anamnese[0].r }, d: { ...S.anamnese[0].d } }); return s;
}
const pedido = () => meuAluno()?.anam, enviada = () => S.anamnese[0]?.em || 0, deve = () => S.papel === 'aluno' && !!pedido()?.pede && enviada() < pedido().pede;
const presa = () => deve() && !!pedido().trava, medico = r => PRIMEIRAS.some(q => r[q.id] === 's'), quantas = s => DE_UM.filter(q => s.r[q.id]).length;
const progresso = s => `${quantas(s)} de ${DE_UM.length} respondidas`;
const pergunta = (q, s) => q.livre ? `<li id="an-${q.id}"><label class="campo">${q.p}<textarea data-c="anamD" name="${q.id}" rows="2" maxlength="300" placeholder="Se quiser">${esc(s.d[q.id] || '')}</textarea></label></li>`
  : q.o ? `<li id="an-${q.id}"><label class="campo">${q.p}<select data-c="anamR" name="${q.id}"><option value="">Escolher</option>${q.o.map(o => `<option${o === s.r[q.id] ? ' selected' : ''}>${o}</option>`).join('')}</select></label></li>`
  : `<li id="an-${q.id}"><p id="anq-${q.id}">${q.p}</p>${opcoes('anam', [[`${q.id}|s`, 'Sim'], [`${q.id}|n`, 'Não']], `${q.id}|${s.r[q.id]}`, `anq-${q.id}`)}${s.r[q.id] === 's' ? `<label class="campo">${q.d}<textarea data-c="anamD" name="${q.id}" rows="2" maxlength="300">${esc(s.d[q.id] || '')}</textarea></label>` : ''}</li>`;
paginas.anamnese = () => {
  const s = rascunho(), trancada = presa(), ja = enviada() && !deve(), aviso = medico(s.r) ? '<div class="erro" role="status"><b>Fale com um médico antes de treinar.</b>Você marcou sim em uma das primeiras perguntas de saúde.</div>' : '';
  const intro = trancada ? `<header class="titulo"><h1 tabindex="-1">Antes de começar, responda a anamnese</h1><p class="fraco">Seu personal libera os treinos assim que você enviar.</p></header>` : '';
  return { ...(trancada ? { semAbas: true } : { titulo: 'Anamnese' }), html: `${intro}<section class="bloco"><p class="fraco">${ja ? `Você enviou ${quando(enviada())}. Se algo mudou, corrija e envie de novo.` : 'Suas respostas vão para o seu personal quando você tocar em Enviar.'}</p></section>
    ${ANAM.map(([n, l], i) => `<section class="bloco"><h2>${n}</h2><ol class="perguntas">${l.map(q => pergunta(q, s)).join('')}</ol>${i ? '' : aviso}</section>`).join('')}
    <section class="bloco"><p class="nota">Só você e seu personal veem as respostas. Elas não substituem uma consulta.</p>${trancada ? `${MU.zap('contorno', `${ic('zap')}Falar com o personal`)}<button class="link so" data-a="sair">Sair</button>` : ''}</section>`,
    rodape: `<p class="nota meio" id="an-conta" role="status">${progresso(s)}</p><button class="grande" data-a="enviarAnam">${ja ? 'Enviar de novo' : 'Enviar'}</button>` };
};
const contou = () => { S.saude.data = Date.now(); if ($('an-conta')) $('an-conta').textContent = progresso(S.saude); };
acoes.anam = v => { const [id, r] = v.split('|'); S.saude.r[id] = r; contou(); desenhar(); };
mudou.anamR = el => { if (el.value) S.saude.r[el.name] = el.value; else delete S.saude.r[el.name]; contou(); $(`an-${el.name}`).classList.remove('falta'); };
mudou.anamD = el => { const v = el.value.trim(); if (v) S.saude.d[el.name] = v; else delete S.saude.d[el.name]; };
acoes.enviarAnam = () => {
  const s = S.saude, f = DE_UM.filter(q => !s.r[q.id]);
  if (f.length) { for (const q of f) $(`an-${q.id}`).classList.add('falta'); const p = $(`an-${f[0].id}`); p.scrollIntoView({ block: 'center' }); p.querySelector('button, select').focus({ preventScroll: true }); avisar(f.length === 1 ? 'Falta uma resposta' : `Faltam ${f.length} respostas`); return; }
  const tranca = presa(), r = Object.fromEntries(DE_UM.map(q => [q.id, s.r[q.id]])), d = Object.fromEntries(TODAS.filter(q => s.d[q.id] && (q.livre || r[q.id] === 's')).map(q => [q.id, s.d[q.id].slice(0, 300)]));
  S.anamnese = [{ data: UM, em: depoisDe(pedido()?.pede, enviada()), r, d }]; if (tranca) MU.aba('inicio'); else MU.voltar(); avisar('Anamnese enviada', true);
};

// o lado do personal
const recebida = a => { const v = a.exemplo ? null : MU.acompanhar.dados(a.id)?.anam, l = daqui(a.id)?.anamnese?.[0]; return !v || l && l.em > v.em ? l : v; };
const respondeu = a => Math.max(recebida(a)?.em || 0, a.exemplo ? 0 : MU.acompanhar.anam(a.id) || 0);
const situacao = a => { const em = respondeu(a); return a.anam?.pede > em ? `Esperando a resposta${a.anam.trava ? ', com bloqueio' : ''}` : em ? `Respondida ${quando(em)}` : 'Não enviada ainda'; };
const respostas = (x, l) => l.filter(q => x.r[q.id] || x.d[q.id]).map(q => `<li><div class="linha"><span class="txt"><small>${q.p}</small><b>${q.livre ? esc(x.d[q.id]) : q.o ? esc(x.r[q.id]) : x.r[q.id] === 's' ? 'Sim' : 'Não'}</b>${!q.livre && x.d[q.id] ? `<span>${esc(x.d[q.id])}</span>` : ''}</span></div></li>`).join('');
paginas.anamneseDe = id => {
  const a = alunoDe(id); if (!a) return null; const v = MU.acompanhar.ver(a, true), x = recebida(a), espera = a.anam?.pede > (x?.em || 0), nome = esc(MU.primeiro(a)), titulo = 'Anamnese';
  if (!v.pronto && !x && respondeu(a)) return { titulo, html: v.erro ? MU.acompanhar.falhou(a, v.erro) : MU.acompanhar.esperando(a, 'Buscando as respostas') };
  const trava = `<ul class="lista">${chaveia(id, 'Bloquear até responder', `Sem a resposta, ${nome} não vê os treinos`, a.anam?.trava, false, 'travaDe')}</ul>`, pontos = x && TODAS.filter(q => q.d && x.r[q.id] === 's');
  return { titulo, html: `<section class="bloco"><h2 class="nome">${esc(a.nome)}</h2>${espera ? `<p>Enviada ${quando(a.anam.pede)}. ${x ? 'Abaixo estão as respostas antigas.' : 'As respostas aparecem aqui.'}</p>${trava}<button class="link so" data-a="tirarAnam" data-v="${id}">Cancelar o pedido</button>`
      : x ? `<p class="fraco">Respondida ${quando(x.em)}.</p>` : `<p>São ${DE_UM.length} perguntas de marcar e ${TODAS.length - DE_UM.length} de escrever, sobre saúde, rotina e treino. ${nome} responde no celular e você vê aqui.</p>${trava.replace('data-c="travaDe"', 'id="an-trava"')}<button class="grande" data-a="pedirAnam" data-v="${id}">Enviar a anamnese</button>`}</section>
    ${x ? `<section class="bloco"><h2>Pontos de atenção</h2>${medico(x.r) ? '<div class="erro"><b>Peça a liberação de um médico.</b>Há um sim nas primeiras perguntas de saúde.</div>' : ''}${pontos.length ? `<ul class="lista">${respostas(x, pontos)}</ul>` : '<p class="fraco">Nenhum sim nas perguntas de saúde.</p>'}</section>
      ${ANAM.map(([n, l]) => [n, l.filter(q => !pontos.includes(q))]).filter(([, l]) => l.some(q => x.r[q.id] || x.d[q.id])).map(([n, l]) => `<section class="bloco"><h2>${n}</h2><ul class="lista">${respostas(x, l)}</ul></section>`).join('')}
      ${espera ? '' : `<section class="bloco"><button class="contorno" data-a="pedirAnam" data-v="${id}">Pedir de novo</button></section>`}` : ''}` };
};
acoes.pedirAnam = id => { const a = alunoDe(id), antes = a.anam; a.anam = { pede: depoisDe(respondeu(a)), trava: $('an-trava')?.checked || false }; desenhar(); avisar(`Anamnese enviada para ${MU.primeiro(a)}`, false, ['Desfazer', () => { if (antes) a.anam = antes; else delete a.anam; desenhar(); }]); };
acoes.tirarAnam = id => { const a = alunoDe(id), antes = a.anam; delete a.anam; desenhar(); avisar('Pedido cancelado', false, ['Desfazer', () => { a.anam = antes; desenhar(); }]); };
mudou.travaDe = el => { const a = alunoDe(el.name); a.anam = { ...a.anam, trava: el.checked }; avisar(el.checked ? 'Acesso bloqueado até a resposta' : 'Acesso liberado'); };

// ---------- o que falta, para as outras telas
const pendente = () => {
  if (S.papel !== 'aluno') return []; const a = meuAluno(), f = faltam(meu()), l = [], u = Math.max(0, ...(a?.avs || []).map(x => x.data));
  if (deve()) l.push({ id: `anamnese:${pedido().pede}`, icone: 'avaliacao', nome: 'Responda a anamnese', sub: 'Seu personal pediu. Leva uns 3 minutos.', a: 'ir', v: 'anamnese' });
  if (f.length && !a?.exemplo) l.push({ id: `cadastro:${f.length}`, icone: 'perfil', nome: 'Complete seu cadastro', sub: `Falta ${juntos(f)}.`, a: 'ir', v: 'dados' });
  if (u && Date.now() - u < 14 * 864e5) l.push({ id: `avaliacao:${u}`, icone: 'regua', nome: 'Sua avaliação chegou', sub: 'Toque para ver o resultado.', a: 'ir', v: `avaliacao:${S.aluno}/${u}` }); return l;
};
const lembrete = () => { const p = pendente().find(x => x.v === 'anamnese' || x.v === 'dados'); return p ? `<section class="bloco"><button class="guarda" data-a="ir" data-v="${p.v}"><span class="txt"><b>${p.nome}</b><small>${p.sub}</small></span>${ic('seta')}</button></section>` : ''; };
const entradas = a => { const f = faltam(deUm(a)); return linha(`cadastroDe:${a.id}`, `<span class="foto">${ic('perfil')}</span>`, 'Cadastro', f.length ? `Falta ${juntos(f)}` : 'Completo') + linha(`anamneseDe:${a.id}`, `<span class="foto">${ic('avaliacao')}</span>`, 'Anamnese', situacao(a)); };
MU.cad = { vazio: NADA, meu, deUm, juntar, faltam, presa, deve, pendente, lembrete, entradas, situacao, enviada, OBJETIVOS };
}
