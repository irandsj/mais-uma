// O cadastro do aluno, a anamnese e o bloqueio até ela ser respondida.
// O personal preenche o que sabe; o aluno completa ou corrige no celular dele. Dos dois lados vale o que foi escrito por último ("em").
// O e-mail é só do aluno: ele escreve no primeiro acesso, e nada que o personal salve passa por cima.
{
const { S, $, esc, minuscula, ic, iso, quando, juntos, paginas, acoes, mudou, avisar, desenhar, guardar, ir, linha, opcoes, alunoDe, meuAluno, tela, dado, diaMes } = MU;
const UM = 1e12, NADA = { em: 0, email: '', zap: '', nasc: '', sexo: '', altura: 0, objetivo: '' };
const OBJETIVOS = ['Ganhar músculo', 'Perder gordura', 'Ganhar força', 'Melhorar o fôlego', 'Cuidar da saúde'];
const daqui = id => id === S.aluno ? S : S.guardados[id]; // o que o aluno anotou, quando ele usa este mesmo celular
const depoisDe = (...t) => Math.max(Date.now(), ...t.map(x => (x || 0) + 1)); // o relógio de um celular pode estar atrasado em relação ao do outro

// ---------- os dados de cada lado
const deUm = a => ({ ...NADA, ...a?.cad, nome: a?.nome || '' });
function meu() {
  const a = meuAluno(), c = deUm(a), r = S.meucad[0]; if (r && r.em > c.em) return { ...c, ...r };
  if (r?.email) c.email = r.email; return a?.cad ? c : { ...c, nome: S.perfil.nome || c.nome, objetivo: S.perfil.objetivo };
}
// o aluno corrigiu alguma coisa: passa para o cadastro que fica com o personal
function juntar(a, r) {
  if (!r) return false; if (r.em <= (a.cad?.em || 0)) { if (!r.email || r.email === a.cad.email) return false; a.cad = { ...a.cad, email: r.email }; guardar(); return true; }
  const { nome, data, ...cad } = r; a.cad = { ...NADA, ...cad }; if (nome) a.nome = nome; guardar(); return true;
}
const faltam = (c, eu) => [/\S\s+\S/.test(c.nome) ? '' : 'nome completo', c.nasc ? '' : 'nascimento', c.zap ? '' : 'WhatsApp', c.email || !eu ? '' : 'e\u2011mail'].filter(Boolean);

// ---------- os campos, iguais para o personal e para o aluno
const nascTxt = v => v ? v.split('-').reverse().join('/') : '', barras = v => { const n = v.replace(/\D/g, '').slice(0, 8); return [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(Boolean).join('/'); };
const zapTxt = MU.zapTxt;
const cru = c => ({ ...c, nasc: nascTxt(c.nasc), zap: zapTxt(c.zap), altura: c.altura ? String(c.altura) : '' });
const caixa = (v, k, rotulo, mais) => `<label class="campo">${rotulo}<input id="cd-${k}" name="${k}" data-c="cad" value="${esc(v[k] ?? '')}" aria-describedby="cd-${k}-erro" ${mais}></label><p id="cd-${k}-erro" class="recado" role="alert"></p>`;
const selecao = (v, k, rotulo, l) => `<label class="campo">${rotulo}<select id="cd-${k}" name="${k}" data-c="cad"><option value="">Escolher</option>${l.map(([id, n]) => `<option value="${id}"${id === v[k] ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
const contato = (v, eu) => `${caixa(v, 'nome', 'Nome completo', `maxlength="80" autocapitalize="words" autocomplete="${eu ? 'name' : 'off'}"`)}
  ${caixa(v, 'zap', 'WhatsApp, com DDD', `type="tel" inputmode="tel" maxlength="20" placeholder="(11) 98765-4321" autocomplete="${eu ? 'tel-national' : 'off'}"`)}
  ${eu ? caixa(v, 'email', 'E-mail', 'type="email" inputmode="email" maxlength="120" autocapitalize="none" spellcheck="false" autocomplete="email"') : ''}`;
const corpo = (v, eu) => `${caixa(v, 'nasc', 'Nascimento', `inputmode="numeric" maxlength="10" placeholder="DD/MM/AAAA" autocomplete="${eu ? 'bday' : 'off'}"`)}<div class="dois">${selecao(v, 'sexo', 'Sexo', [['f', 'Mulher'], ['m', 'Homem']])}<div class="junto">${caixa(v, 'altura', 'Altura, em cm', 'inputmode="decimal" maxlength="5" placeholder="170" autocomplete="off"')}</div></div>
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
  for (const k in CONFERE) { const el = $(`cd-${k}`); if (!el) continue; const r = CONFERE[k](el.value); marcar(el, r.erro); if (r.erro) primeiro ??= el; else c[k] = r.v; }
  if (primeiro) { const d = primeiro.closest('details'); if (d) d.open = true; primeiro.focus(); primeiro.scrollIntoView({ block: 'center' }); return null; } return c;
}
const marcar = (el, erro = '') => { $(`${el.id}-erro`).textContent = erro; erro ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); };
const ligar = () => $('cd-nasc').addEventListener('input', ev => { if (!ev.inputType?.startsWith('delete')) ev.target.value = barras(ev.target.value); });
// o que está sendo preenchido fica guardado a cada campo: atender uma ligação no meio não apaga nada
const chave = () => MU.topo(), rasc = () => S.rascunhos[chave()];
mudou.cad = el => {
  (S.rascunhos[chave()] ??= {})[el.name] = el.type === 'checkbox' ? el.checked : el.value;
  if (el.name === 'zap') el.value = zapTxt(el.value); if (CONFERE[el.name]) marcar(el, CONFERE[el.name](el.value).erro);
};
const chaveia = (nome, titulo, i, ligado, parado = false, c = 'cad') => `<li><label class="linha">${ic(i)}<span class="txt"><b>${titulo}</b></span><input type="checkbox" role="switch" data-c="${c}" name="${nome}"${ligado ? ' checked' : ''}${parado ? ' disabled' : ''}></label></li>`;

// ---------- o personal cadastra ou corrige
paginas.novoAluno = () => {
  const v = { inicio: iso(Date.now()), fim: MU.fimDoMesQueVem(), pede: true, trava: false, nota: '', ...rasc() };
  return { titulo: 'Novo aluno', depois() { ligar(); mudou.cadPede(document.querySelector('[name=pede]')); }, html: `<section class="bloco">${contato(v)}</section>
    <section class="bloco"><h2>Período</h2><div class="dois"><label class="campo">Início<input type="date" id="cd-inicio" data-c="cad" name="inicio" value="${esc(v.inicio)}"></label><label class="campo">Fim<input type="date" id="cd-fim" data-c="cad" name="fim" value="${esc(v.fim)}"></label></div><p id="cd-fim-erro" class="recado" role="alert"></p></section>
    <section class="bloco"><h2 class="oculto">Anamnese</h2><ul class="lista">${chaveia('pede', 'Enviar anamnese', 'avaliacao', v.pede, false, 'cadPede')}${chaveia('trava', 'Bloquear até responder', 'cadeado', v.trava)}</ul></section>
    <section class="bloco"><details class="grupo"${rasc()?.nasc || rasc()?.sexo || rasc()?.altura || rasc()?.objetivo || rasc()?.nota ? ' open' : ''}><summary><b>Mais dados</b>${ic('desce')}</summary>${corpo(v)}${nota(v.nota)}</details></section>`, rodape: '<button class="grande" data-a="cadastrarAluno">Cadastrar</button>' };
};
const nota = v => `<label class="campo"><span class="sinal">Observação <span class="dado">${ic('cadeado')}Só você vê</span></span><textarea id="cd-nota" name="nota" data-c="cad" rows="3" maxlength="500">${esc(v)}</textarea></label>`;
mudou.cadPede = el => { const t = document.querySelector('[name=trava]'); if (!el || !t) return; t.disabled = !el.checked; t.closest('li').hidden = !el.checked; if (!el.checked) t.checked = false; if (rasc() || !el.checked) Object.assign(S.rascunhos[chave()] ??= {}, { pede: el.checked, trava: t.checked }); };
acoes.novoAluno = () => { const tinha = S.rascunhos.novoAluno; ir('novoAluno'); if (tinha) avisar('Voltou o que você tinha começado', false, ['Limpar', () => { delete S.rascunhos.novoAluno; if (MU.topo() === 'novoAluno') desenhar(); }]); };
acoes.cadastrarAluno = () => {
  const c = lerTela(), i = $('cd-inicio').value, f = $('cd-fim').value, ruim = f && i && f < i; $('cd-fim-erro').textContent = ruim ? 'O fim precisa ser depois do início.' : '';
  if (!c) return; if (ruim) { $('cd-fim').focus(); return; }
  const { nome, ...cad } = c, t = Date.now(), pede = document.querySelector('[name=pede]').checked, obs = $('cd-nota').value.trim();
  const a = { id: MU.novoId(), nome, senha: '', treinos: [], agenda: { ...MU.SEM_DIAS }, ate: f, desde: i || iso(t), cad: { ...NADA, ...cad, em: t }, ...(pede ? { anam: { pede: t, trava: document.querySelector('[name=trava]').checked } } : {}), ...(obs ? { nota: obs } : {}) };
  S.alunos.push(a); delete S.rascunhos.novoAluno; S.pilha.pop(); ir(`aluno:${a.id}`); avisar('Aluno cadastrado');
};
paginas.cadastroDe = id => {
  const a = alunoDe(id); if (!a) return null; const v = { ...cru(deUm(a)), nota: a.nota || '', ...rasc() }, f = faltam(deUm(a));
  return { titulo: 'Cadastro', canto: MU.dono(a), depois() { ligar(); falta(); }, html: `<section class="bloco">${f.length && !rasc() ? `<p class="oculto">${MU.falta(f.length, juntos(f))}.</p>` : ''}${contato(v)}${a.cad?.email ? `<div class="campo so-ler">E-mail<span>${esc(a.cad.email).replace('@', '<wbr>@')}</span></div>` : '<p class="nota">O aluno coloca o e-mail no primeiro acesso.</p>'}</section>
    <section class="bloco">${corpo(v)}</section><section class="bloco">${nota(v.nota)}</section>`, rodape: `<button class="grande" data-a="salvarCadastro" data-v="${id}">Salvar</button>` };
};
// o que ainda está em branco fica marcado no próprio campo, e a marca sai quando a pessoa preenche
const falta = () => { for (const k of ['zap', 'email', 'nasc', 'sexo', 'altura', 'objetivo']) { const el = $(`cd-${k}`); if (!el) continue; const ve = () => el.closest('.campo').classList.toggle('vago', !el.value.trim()); ve(); el.addEventListener('input', ve); el.addEventListener('change', ve); } };
acoes.salvarCadastro = id => {
  const a = alunoDe(id), c = lerTela(); if (!c) return; const { nome, ...cad } = c, obs = $('cd-nota').value.trim();
  a.nome = nome; a.cad = { ...NADA, ...a.cad, ...cad, em: depoisDe(a.cad?.em) }; if (obs) a.nota = obs; else delete a.nota; delete S.rascunhos[chave()]; MU.voltar(); avisar('Cadastro salvo');
};

// ---------- o aluno completa os dados dele
paginas.dados = () => {
  const c = meu(), v = { ...cru(c), ...rasc() }, f = faltam(c, true), R = S.recebida?.id === S.aluno ? S.recebida : null;
  return { titulo: 'Meus dados', depois() { ligar(); falta(); }, html: `<section class="bloco">${f.length && !rasc() ? `<p class="oculto">${MU.falta(f.length, juntos(f))}.</p>` : ''}${contato(v, true)}${corpo(v, true)}<p class="nota sinal">${ic('cadeado')}Só você e seu personal veem</p></section>
    ${R?.ia || S.autoriza[0]?.ok ? `<section class="bloco"><ul class="lista">${chaveia('ia', 'IA ajuda meu personal', 'faisca', S.autoriza[0]?.ok, false, 'autoriza')}</ul><p class="nota">A IA Claude, da Anthropic, escreve para o seu personal uma análise e um recado sobre o seu progresso. Ela recebe idade, sexo, altura, objetivo, medidas, treinos e dias da ficha. Nome, contato e anamnese não vão. Desligue quando quiser.</p></section>` : ''}`, rodape: '<button class="grande" data-a="salvarDados">Salvar</button>' };
};
mudou.autoriza = el => { S.autoriza = [{ data: UM, em: Date.now(), ok: el.checked }]; avisar(el.checked ? 'Autorizado' : 'Autorização retirada'); };
acoes.salvarDados = () => {
  const c = lerTela(); if (!c) return; meus(c); S.perfil.nome = c.nome; S.perfil.objetivo = c.objetivo; delete S.rascunhos[chave()]; MU.voltar(); avisar('Dados salvos');
};
function meus(c) { S.meucad = [{ ...c, data: UM, em: depoisDe(meuAluno()?.cad?.em, S.meucad[0]?.em) }]; if (alunoDe(S.aluno)) juntar(alunoDe(S.aluno), S.meucad[0]); }

// ---------- acabou de entrar com a senha: falta só o e-mail, que o personal não tem como saber. Pergunta uma vez a cada entrada
let digitado = '';
const semEmail = () => { if (S.papel !== 'aluno' || S.pedeEmail !== S.aluno) return false; if (meu().email) S.pedeEmail = ''; return !!S.pedeEmail; }; // já tinha, ou chegou do servidor agora: não pergunta mais
const entrou = a => { digitado = ''; S.pedeEmail = a && !a.exemplo ? S.aluno : ''; };
const segue = () => { S.pedeEmail = digitado = ''; MU.aba('inicio'); };
paginas.seuEmail = () => semEmail() ? { semAbas: true, azul: true, html: `<form class="entrada" novalidate>
  <h1 tabindex="-1">Qual é o seu e-mail?</h1>
  ${MU.formulario.email(digitado, 'email')}${MU.formulario.ERRO}
  <button class="grande claro" type="submit">Continuar</button>
  <button class="link so" type="button" data-a="depoisEmail">Agora não</button>
  <p class="ve">${ic('olho')}Só você e seu personal veem.</p></form>`,
  depois() {
    $('k-email').addEventListener('input', ev => { digitado = ev.target.value; });
    MU.formulario.liga('Guardando…', false, async v => {
      await Promise.race([MU.registros.agora(), new Promise(r => setTimeout(r, 6000))]); // num celular novo, espera o que o aluno já tinha escrito para não passar por cima
      const { data, ...c } = meu(); meus({ ...c, email: v.email }); return { segue };
    });
  } } : null;
acoes.depoisEmail = segue;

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
  if (!Object.keys(s.r).length && S.anamnese[0]) { Object.assign(s, { r: { ...S.anamnese[0].r }, d: { ...S.anamnese[0].d } }); for (const q of TODAS) if (q.livre || s.r[q.id] === 's') s.d[q.id] ??= ''; } return s;
}
const pedido = () => meuAluno()?.anam, enviada = () => S.anamnese[0]?.em || 0, deve = () => S.papel === 'aluno' && !!pedido()?.pede && enviada() < pedido().pede;
const presa = () => deve() && !!pedido().trava, medico = r => PRIMEIRAS.some(q => r[q.id] === 's'), quantas = s => DE_UM.filter(q => s.r[q.id]).length;
// a conversa: uma pergunta por vez, e as respostas viram balões. Tocar numa resposta abre a mesma pergunta de novo
let mexe = '', chegou = '';
const passos = s => TODAS.flatMap(q => q.livre ? [{ q, c: 'd', p: q.p }] : [{ q, c: 'r', p: q.p }, ...(q.d && s.r[q.id] === 's' ? [{ q, c: 'd', p: q.d }] : [])]).map(x => ({ ...x, id: `${x.c}-${x.q.id}` }));
const dada = (x, s) => x.c === 'r' ? !!s.r[x.q.id] : s.d[x.q.id] !== undefined;
const dito = (x, s) => x.c === 'd' ? s.d[x.q.id] || 'Pulei' : { s: 'Sim', n: 'Não' }[s.r[x.q.id]] || s.r[x.q.id];
const daVez = s => { const l = passos(s); return l.find(x => x.id === mexe) || l.find(x => !dada(x, s)); };
const responder = (x, s) => x.c === 'd' ? `<div class="escreve"><button class="link" data-a="anamPula">Pular</button><input id="an-texto" type="text" maxlength="300" autocomplete="off" enterkeyhint="send" aria-label="${x.p}" value="${esc(s.d[x.q.id] || '')}"><button class="manda" data-a="anamTexto" aria-label="Responder">${ic('sobe')}</button></div>`
  : `<div class="balcao${x.q.o?.some(o => o.length > 16) ? ' alto' : ''}" role="group" aria-label="${x.p}">${(x.q.o || ['n', 's']).map(o => `<button data-a="anam" data-v="${x.q.id}|${o}"${s.r[x.q.id] === o ? ' aria-pressed="true"' : ''}>${{ s: 'Sim', n: 'Não' }[o] || o}</button>`).join('')}</div>`;
paginas.anamnese = () => {
  const s = rascunho(), trancada = presa(), ja = enviada() && !deve(), x = daVez(s), l = passos(s), feitas = l.filter(y => dada(y, s)).length, dele = S.personal;
  const fala = y => `<li class="ela${y.id === x?.id ? ' agora' : ''}" id="an-${y.id}">${y.p}</li>${dada(y, s) && y.id !== x?.id ? `<li class="eu${chegou === y.id ? ' chega' : ''}"><button data-a="anamTroca" data-v="${y.id}" aria-label="Sua resposta: ${esc(dito(y, s))}. Tocar para mudar">${esc(dito(y, s))}</button></li>` : ''}`;
  const alerta = medico(s.r) && PRIMEIRAS.every(q => s.r[q.id]) ? `<li class="nota-chat alerta" role="status">${ic('alerta')}<b>Fale com um médico antes de treinar.</b></li>` : '', ultima = PRIMEIRAS.at(-1).id;
  return { semAbas: true, sobre: `<header class="quem-chat">${trancada ? '' : `<button class="icone" data-a="voltar" aria-label="Voltar">${ic('voltar')}</button>`}${MU.marca.selo(dele)}<span class="txt"><h1 tabindex="-1">Perguntas de saúde</h1><small>${esc(dele.nome)}</small></span>${trancada ? `${MU.zap('icone', ic('zap'), 'Falar com o personal no WhatsApp')}<button class="link" data-a="sair">Sair</button>` : ''}</header>
      <div class="andou" role="progressbar" aria-label="Respostas" aria-valuemin="0" aria-valuemax="${l.length}" aria-valuenow="${feitas}"><i style="transform:scaleX(${(feitas / l.length).toFixed(3)})"></i></div>`,
    html: `<ol class="conversa" aria-live="polite">${ja ? `<li class="nota-chat">${ic('visto')}Enviado ${quando(enviada())}</li>` : trancada ? `<li class="nota-chat">${ic('cadeado')}Responda para liberar o treino</li>` : ''}<li class="nota-chat">${ic('olho')}Só você e seu personal veem</li>
      ${l.filter(y => dada(y, s) || y.id === x?.id).map(y => fala(y) + (y.q.id === ultima && (y.c === 'd' || s.r[ultima] !== 's') ? alerta : '')).join('')}
      ${x ? '' : '<li class="nota-chat" id="an-fim">Isto não substitui uma consulta médica.</li>'}</ol>`,
    rodape: x ? responder(x, s) : `<button class="grande" data-a="enviarAnam">${ja ? 'Enviar de novo' : 'Enviar'}</button>`,
    depois() {
      const f = $(x ? `an-${x.id}` : 'an-fim'), c = $('an-texto'); const te = $('tela'), livre = Math.max(0, te.getBoundingClientRect().bottom - $('rodape').getBoundingClientRect().top); te.querySelector('.conversa').style.paddingBottom = `${livre + 16}px`; if (mexe) f?.scrollIntoView({ block: 'center' }); else te.scrollTop = te.scrollHeight;
      if (c) { c.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); acoes.anamTexto(); } }; if (chegou && x.q.d) c.focus({ preventScroll: true }); }
      chegou = '';
    } };
};
const respondida = id => { S.saude.data = Date.now(); chegou = id; mexe = ''; desenhar(); };
acoes.anam = v => { const [id, r] = v.split('|'), antes = S.saude.r[id]; S.saude.r[id] = r; if (r !== antes) delete S.saude.d[id]; respondida(`r-${id}`); };
acoes.anamTexto = () => { const x = daVez(S.saude); if (!x || x.c !== 'd') return; S.saude.d[x.q.id] = $('an-texto').value.trim(); respondida(x.id); };
acoes.anamPula = () => { const x = daVez(S.saude); if (!x || x.c !== 'd') return; S.saude.d[x.q.id] = ''; respondida(x.id); };
acoes.anamTroca = id => { mexe = id; desenhar(); };
acoes.enviarAnam = () => {
  const s = S.saude; if (daVez(s)) return desenhar();
  const tranca = presa(), r = Object.fromEntries(DE_UM.map(q => [q.id, s.r[q.id]])), d = Object.fromEntries(TODAS.filter(q => s.d[q.id] && (q.livre || r[q.id] === 's')).map(q => [q.id, s.d[q.id].slice(0, 300)]));
  S.anamnese = [{ data: UM, em: depoisDe(pedido()?.pede, enviada()), r, d }]; if (tranca) MU.aba('inicio'); else MU.voltar(); avisar('Enviado', true);
};

// o lado do personal
const recebida = a => { const v = a.exemplo ? null : MU.acompanhar.dados(a.id)?.anam, l = daqui(a.id)?.anamnese?.[0]; return !v || l && l.em > v.em ? l : v; };
const respondeu = a => Math.max(recebida(a)?.em || 0, a.exemplo ? 0 : MU.acompanhar.anam(a.id) || 0);
const quadroAnam = a => {
  const em = respondeu(a), espera = a.anam?.pede > em, trava = espera && a.anam.trava;
  return [`anamneseDe:${a.id}`, 'avaliacao', 'Anamnese', espera ? dado(trava ? 'cadeado' : 'relogio', 'Esperando', 'olho') : em ? dado('visto', diaMes(em), 'bom') : dado('', 'Enviar'), espera ? `esperando a resposta${trava ? ', com bloqueio' : ''}` : em ? `respondida ${quando(em)}` : 'não enviada ainda'];
};
const respostas = (x, l) => l.filter(q => x.r[q.id] || x.d[q.id]).map(q => `<li><div class="linha"><span class="txt"><small>${q.p}</small><b>${q.livre ? esc(x.d[q.id]) : q.o ? esc(x.r[q.id]) : x.r[q.id] === 's' ? 'Sim' : 'Não'}</b>${!q.livre && x.d[q.id] ? `<span>${esc(x.d[q.id])}</span>` : ''}</span></div></li>`).join('');
paginas.anamneseDe = id => {
  const a = alunoDe(id); if (!a) return null; const v = MU.acompanhar.ver(a, true), x = recebida(a), espera = a.anam?.pede > (x?.em || 0), titulo = 'Anamnese', canto = MU.dono(a);
  if (!v.pronto && !x && respondeu(a)) return { titulo, canto, html: v.erro ? MU.acompanhar.falhou(a, v.erro) : MU.acompanhar.esperando(a, 'Buscando as respostas') };
  const trava = `<ul class="lista">${chaveia(id, 'Bloquear até responder', 'cadeado', a.anam?.trava, false, 'travaDe')}</ul>`, pontos = x && TODAS.filter(q => q.d && x.r[q.id] === 's');
  return { titulo, canto, html: `<section class="bloco">${espera ? `<p class="dados">${dado('relogio', 'Esperando a resposta', 'olho')}${dado('calendario', diaMes(a.anam.pede), '', `Enviada ${quando(a.anam.pede)}`)}</p>${trava}<button class="link so" data-a="tirarAnam" data-v="${id}">Cancelar o pedido</button>`
      : x ? `<p class="dados">${dado('visto', `Respondida ${quando(x.em)}`, 'bom')}</p>` : `${trava.replace('data-c="travaDe"', 'id="an-trava"')}<button class="grande" data-a="pedirAnam" data-v="${id}">Enviar anamnese</button>`}</section>
    ${x ? `<section class="bloco"><h2>${espera ? 'Resposta antiga' : 'Atenção'}</h2>${medico(x.r) ? '<div class="erro"><b>Peça a liberação de um médico</b></div>' : ''}${pontos.length ? `<ul class="lista">${respostas(x, pontos)}</ul>` : `<p>${dado('visto', 'Nada na saúde', 'bom', 'Nenhum sim nas perguntas de saúde')}</p>`}</section>
      ${ANAM.map(([n, l]) => [n, l.filter(q => !pontos.includes(q))]).filter(([, l]) => l.some(q => x.r[q.id] || x.d[q.id])).map(([n, l]) => `<section class="bloco"><h2>${n}</h2><ul class="lista">${respostas(x, l)}</ul></section>`).join('')}
      ${espera ? '' : `<section class="bloco"><button class="contorno" data-a="pedirAnam" data-v="${id}">Pedir de novo</button></section>`}` : ''}` };
};
acoes.pedirAnam = id => { const a = alunoDe(id), antes = a.anam; a.anam = { pede: depoisDe(respondeu(a)), trava: $('an-trava')?.checked || false }; desenhar(); avisar(`Anamnese enviada para ${MU.primeiro(a)}`, false, ['Desfazer', () => { if (antes) a.anam = antes; else delete a.anam; desenhar(); }]); };
acoes.tirarAnam = id => { const a = alunoDe(id), antes = a.anam; delete a.anam; desenhar(); avisar('Pedido cancelado', false, ['Desfazer', () => { a.anam = antes; desenhar(); }]); };
mudou.travaDe = el => { const a = alunoDe(el.name); a.anam = { ...a.anam, trava: el.checked }; avisar(el.checked ? 'Acesso bloqueado até a resposta' : 'Acesso liberado'); };

// ---------- o que falta, para as outras telas
const pendente = () => {
  if (S.papel !== 'aluno') return []; const a = meuAluno(), f = faltam(meu(), true), l = [], u = Math.max(0, ...(a?.avs || []).map(x => x.data));
  if (deve()) l.push({ id: `anamnese:${pedido().pede}`, icone: 'avaliacao', nome: 'Perguntas de saúde', sub: 'Seu personal pediu. Leva uns 3 minutos.', a: 'ir', v: 'anamnese' });
  if (f.length && !a?.exemplo) l.push({ id: `cadastro:${f.length}`, icone: 'perfil', nome: 'Complete seu cadastro', sub: `${MU.falta(f.length, juntos(f))}.`, a: 'ir', v: 'dados' });
  if (u && Date.now() - u < 14 * 864e5) l.push({ id: `avaliacao:${u}`, icone: 'regua', nome: 'Sua avaliação chegou', sub: 'Toque para ver o resultado.', a: 'ir', v: `avaliacao:${S.aluno}/${u}` }); return l;
};
const lembrete = () => { const p = pendente().find(x => x.v === 'anamnese' || x.v === 'dados'); return p ? `<section class="bloco"><button class="guarda" data-a="ir" data-v="${p.v}"><span class="txt"><b>${p.nome}</b><small>${p.sub}</small></span>${ic('seta')}</button></section>` : ''; };
const entradas = a => { const f = faltam(deUm(a)); return [[`cadastroDe:${a.id}`, 'perfil', 'Cadastro', f.length ? dado('', MU.falta(f.length), 'olho') : dado('visto', '', 'bom'), f.length ? minuscula(MU.falta(f.length, juntos(f))) : 'completo'], quadroAnam(a)]; };
MU.cad = { vazio: NADA, meu, entrou, semEmail, deUm, juntar, faltam, presa, deve, pendente, lembrete, entradas, enviada, OBJETIVOS };
}
