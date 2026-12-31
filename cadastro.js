// O cadastro do aluno, a anamnese e o bloqueio até ela ser respondida.
// O personal preenche o que sabe; o aluno completa ou corrige no celular dele. Dos dois lados vale o que foi escrito por último ("em").
// O e-mail é só do aluno: ele escreve no primeiro acesso, e nada que o personal salve passa por cima.
{
const { S, $, esc, minuscula, ic, iso, quando, juntos, paginas, acoes, mudou, avisar, desenhar, guardar, ir, linha, opcoes, alunoDe, meuAluno, tela, dado, diaMes, quantos } = MU;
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
  const { nome, data, ...cad } = r, { pa, rem, sos } = a.cad || {}; a.cad = { ...NADA, ...(pa && { pa }), ...(rem && { rem }), ...(sos && { sos }), ...cad }; // o que é só do personal o aluno não tem: fica if (nome) a.nome = nome; guardar(); return true;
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
// gestante ou pós-parto: só o personal anota, e só como informação. A semana anda sozinha a partir do dia em que foi anotada
const diasDesde = d => Math.max(0, Math.round((new Date(`${iso(Date.now())}T12:00`) - new Date(`${d}T12:00`)) / 864e5));
const semanaDe = g => { const s = g?.s ? g.s + Math.floor(diasDesde(g.em) / 7) : 0; return s <= 42 ? s : 0; }; // passou de 42, o número já não vale
// entrou no 2º (semana 14) ou no 3º trimestre (semana 28) depois de anotado: diz qual e desde quando, para lembrar de rever a ficha
const trimestre = a => { const g = a?.gest; if (!g?.s || g.parto) return null; const s = semanaDe(g), n = s >= 28 ? 3 : s >= 14 ? 2 : 0, t = n === 3 ? 28 : 14; if (!n || g.s >= t || g.visto >= n) return null; const d = new Date(`${g.em}T00:00`); d.setDate(d.getDate() + (t - g.s) * 7); return { n, em: +d }; };
const gestTxt = a => {
  const g = a?.gest; if (!g) return ''; if (!g.parto) return semanaDe(g) ? `Gestante, ${quantos(semanaDe(g), 'semana', 'semanas')}` : 'Gestante';
  const n = diasDesde(g.parto); return n < 7 ? 'Pós-parto' : `Pós-parto, ${n < 84 ? quantos(Math.floor(n / 7), 'semana', 'semanas') : quantos(Math.floor(n / 30.4), 'mês', 'meses')}`;
};
const gestCru = g => g ? g.parto ? { gest: 'p', parto: nascTxt(g.parto) } : { gest: 'g', sem: String(semanaDe(g) || '') } : {};
const gestCampos = v => `<label class="campo">Gestação<select id="cd-gest" name="gest" data-c="cad"><option value="">Não</option><option value="g"${v.gest === 'g' ? ' selected' : ''}>Gestante</option><option value="p"${v.gest === 'p' ? ' selected' : ''}>Pós-parto</option></select></label>
  <div data-gest="g"${v.gest === 'g' ? '' : ' hidden'}>${caixa(v, 'sem', 'Semana', 'inputmode="numeric" maxlength="2" placeholder="22" autocomplete="off"')}<button class="link so" data-a="gestEvitar">Salvar e marcar o que evitar</button></div>
  <div data-gest="p"${v.gest === 'p' ? '' : ' hidden'}>${caixa(v, 'parto', 'Data do parto', 'inputmode="numeric" maxlength="10" placeholder="DD/MM/AAAA" autocomplete="off"')}</div>`;
const CONFERE_GEST = {
  sem: v => { if (!v.trim()) return { v: 0 }; const n = +v; return Number.isInteger(n) && n >= 1 && n <= 42 ? { v: n } : { erro: 'De 1 a 42.' }; },
  parto: v => {
    const m = barras(v).match(/^(\d\d)\/(\d\d)\/(\d{4})$/), d = m && `${m[3]}-${m[2]}-${m[1]}`, t = d && new Date(`${d}T12:00`);
    return t && !isNaN(t) && iso(t) === d && d <= iso(Date.now()) && m[3] > 2000 ? { v: d } : { erro: 'Use dia, mês e ano, como 25/04/2026.' };
  }
};
// o que guardar: null tira. Se a semana na tela é a mesma de hoje, fica a anotação antiga
function gestDe(c, antes) {
  if (c.gest === 'p') return { parto: c.parto }; if (c.gest !== 'g') return null;
  return antes && !antes.parto && semanaDe(antes) === c.sem ? antes : { s: c.sem, em: iso(Date.now()) };
}
const poeGest = (a, c) => { const g = gestDe(c, a.gest); if (g) a.gest = g; else delete a.gest; };
// lê a tela; se algo está errado, mostra embaixo do campo e devolve vazio
function lerTela() {
  const c = { sexo: $('cd-sexo').value, objetivo: $('cd-objetivo').value, gest: $('cd-gest')?.value || '' }; let primeiro = null;
  const campos = { ...CONFERE, ...(c.gest === 'g' ? { sem: CONFERE_GEST.sem } : c.gest === 'p' ? { parto: CONFERE_GEST.parto } : {}) };
  for (const k in campos) { const el = $(`cd-${k}`); if (!el) continue; const r = campos[k](el.value); marcar(el, r.erro); if (r.erro) primeiro ??= el; else c[k] = r.v; }
  if (primeiro) { const d = primeiro.closest('details'); if (d) d.open = true; primeiro.focus(); primeiro.scrollIntoView({ block: 'center' }); return null; } return c;
}
const marcar = (el, erro = '') => { $(`${el.id}-erro`).textContent = erro; erro ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); };
const ligar = () => { for (const k of ['nasc', 'parto']) $(`cd-${k}`)?.addEventListener('input', ev => { if (!ev.inputType?.startsWith('delete')) ev.target.value = barras(ev.target.value); }); };
// o que está sendo preenchido fica guardado a cada campo: atender uma ligação no meio não apaga nada
const chave = () => MU.topo(), rasc = () => S.rascunhos[chave()];
mudou.cad = el => {
  (S.rascunhos[chave()] ??= {})[el.name] = el.type === 'checkbox' ? el.checked : el.value;
  if (el.name === 'zap' || el.name === 'sosz') el.value = zapTxt(el.value); const confere = CONFERE[el.name] || CONFERE_GEST[el.name]; if (confere) marcar(el, confere(el.value).erro);
  if (el.name === 'gest') for (const d of document.querySelectorAll('[data-gest]')) d.hidden = d.dataset.gest !== el.value;
};
const chaveia = (nome, titulo, i, ligado, parado = false, c = 'cad') => `<li><label class="linha">${ic(i)}<span class="txt"><b>${titulo}</b></span><input type="checkbox" role="switch" data-c="${c}" name="${nome}"${ligado ? ' checked' : ''}${parado ? ' disabled' : ''}></label></li>`;

// ---------- o personal cadastra ou corrige
paginas.novoAluno = () => {
  const v = { inicio: iso(Date.now()), fim: MU.fimDoMesQueVem(), pede: true, trava: false, nota: '', ...rasc() };
  return { titulo: 'Novo aluno', depois() { ligar(); mudou.cadPede(document.querySelector('[name=pede]')); }, html: `<section class="bloco"><button class="link so" data-a="ir" data-v="importar">Colar uma lista</button>${contato(v)}</section>
    <section class="bloco"><details class="grupo mais-dados"${['nasc', 'sexo', 'altura', 'objetivo', 'gest', 'nota', 'rem', 'sosn', 'sosz', 'inicio', 'fim', 'pede', 'trava'].some(k => rasc()?.[k] !== undefined && rasc()[k] !== '') ? ' open' : ''}><summary><b>Mais dados</b>${ic('desce')}</summary>${corpo(v)}${gestCampos(v)}<h2>Período</h2><div class="dois"><label class="campo">Início<input type="date" id="cd-inicio" data-c="cad" name="inicio" value="${esc(v.inicio)}"></label><label class="campo">Fim<input type="date" id="cd-fim" data-c="cad" name="fim" value="${esc(v.fim)}"></label></div><p id="cd-fim-erro" class="recado" role="alert"></p>
    <h2 class="oculto">Anamnese</h2><ul class="lista">${chaveia('pede', 'Enviar anamnese', 'avaliacao', v.pede, false, 'cadPede')}${chaveia('trava', 'Bloquear até responder', 'cadeado', v.trava)}</ul>${verPerguntas('an-ver')}${soMeu(v)}</details></section>`, rodape: '<button class="grande" data-a="cadastrarAluno">Cadastrar</button><button class="link so" data-a="cadastrarAluno" data-v="outro">Salvar e cadastrar outro</button>' };
};
// o que só o personal vê: observação, remédios e quem chamar numa emergência. Tudo opcional
const area = (v, k, rotulo, max) => `<label class="campo">${rotulo}<textarea id="cd-${k}" name="${k}" data-c="cad" rows="2" maxlength="${max}">${esc(v[k] || '')}</textarea></label>`;
const soMeu = v => `<p class="nota sinal">${ic('cadeado')}Só você vê</p>${area(v, 'nota', 'Observação', 500)}${area(v, 'rem', 'Remédios', 300)}${caixa(v, 'sosn', 'Emergência: quem chamar', 'maxlength="60" autocapitalize="words" autocomplete="off"')}${caixa(v, 'sosz', 'Emergência: telefone', 'type="tel" inputmode="tel" maxlength="20" autocomplete="off"')}`;
// os remédios que o aluno escreveu na anamnese: entram no campo do personal só quando ele está vazio
const tomados = (a, quais = ['pressao', 'remedio']) => { const x = recebida(a); return [...new Set(quais.filter(q => x?.r?.[q] === 's').map(q => (x.d?.[q] || '').trim()).filter(t => t && t !== FALAR))].join('; ').slice(0, 300); };
const doSos = a => ({ rem: a.cad?.rem || tomados(a), sosn: a.cad?.sos?.n || '', sosz: zapTxt(a.cad?.sos?.z || '') });
function poeSoMeu(a) {
  const t = k => $(`cd-${k}`)?.value.trim() || '', rem = t('rem'), n = t('sosn'), z = t('sosz').replace(/\D/g, '').slice(0, 15), obs = t('nota');
  if (obs) a.nota = obs; else delete a.nota;
  if (rem) a.cad.rem = rem; else delete a.cad.rem;
  if (n || z) a.cad.sos = { n, z }; else delete a.cad.sos;
}
mudou.cadPede = el => { const t = document.querySelector('[name=trava]'); if (!el || !t) return; if ($('an-ver')) $('an-ver').hidden = !el.checked; t.disabled = !el.checked; t.closest('li').hidden = !el.checked; if (!el.checked) t.checked = false; if (rasc() || !el.checked) Object.assign(S.rascunhos[chave()] ??= {}, { pede: el.checked, trava: t.checked }); };
acoes.novoAluno = () => { const tinha = S.rascunhos.novoAluno; ir('novoAluno'); if (tinha) avisar('Voltou o que você tinha começado', false, ['Limpar', () => { delete S.rascunhos.novoAluno; if (MU.topo() === 'novoAluno') desenhar(); }]); };
acoes.cadastrarAluno = outro => {
  const c = lerTela(), i = $('cd-inicio').value, f = $('cd-fim').value, ruim = f && i && f < i; $('cd-fim-erro').textContent = ruim ? 'O fim precisa ser depois do início.' : '';
  if (!c) return; if (ruim) { $('cd-fim').closest('details').open = true; $('cd-fim').focus(); return; }
  const { nome, gest, sem, parto, ...cad } = c, t = Date.now(), pede = document.querySelector('[name=pede]').checked;
  const a = { id: MU.novoId(), nome, senha: '', treinos: [], agenda: { ...MU.SEM_DIAS }, ate: f, desde: i || iso(t), cad: { ...NADA, ...cad, em: t }, ...(pede ? { anam: pedidoNovo(t, document.querySelector('[name=trava]').checked) } : {}) };
  poeSoMeu(a); poeGest(a, c); S.alunos.push(a); delete S.rascunhos.novoAluno;
  const deMandar = S.pilha[S.pilha.length - 2]?.startsWith('mandar:'); if (deMandar) MU.marcaEnvio(a.id); // veio de "Mandar ficha": volta para lá com ele marcado
  if (outro === 'outro') { desenhar(); $('tela').scrollTop = 0; $('cd-nome').focus({ preventScroll: true }); return avisar(`${MU.primeiro(a)} cadastrado. Pode pôr o próximo`); }
  if (deMandar) { MU.voltar(); return avisar(`Pronto. ${MU.primeiro(a)} já está na lista`); }
  S.pilha.pop(); ir(`aluno:${a.id}`); avisar('Aluno cadastrado');
};
// atalho para o personal decidir o que evitar com a gestante: guarda o que está na tela e abre a lista. O app não marca nada
// na volta da lista, o personal cai no cadastro, para terminar de preencher
acoes.gestEvitar = () => {
  if (!lerTela()) return; let id = MU.topo().split(':')[1];
  if (id) { const antes = MU.topo(); acoes.salvarCadastro(id); if (MU.topo() === antes) return; }
  else { const n = S.alunos.length; acoes.cadastrarAluno(); if (S.alunos.length === n) return; id = S.alunos.at(-1).id; }
  S.pilha.push(`cadastroDe:${id}`); ir(`evitar:${id}`);
};
paginas.cadastroDe = id => {
  const a = alunoDe(id); if (!a) return null; const v = { ...cru(deUm(a)), ...gestCru(a.gest), nota: a.nota || '', ...doSos(a), ...rasc() }, f = faltam(deUm(a));
  return { titulo: 'Cadastro', canto: MU.dono(a), depois() { ligar(); falta(); }, html: `<section class="bloco">${f.length && !rasc() ? `<p class="oculto">${MU.falta(f.length, juntos(f))}.</p>` : ''}${contato(v)}${a.cad?.email ? `<div class="campo so-ler">E-mail<span>${esc(a.cad.email).replace('@', '<wbr>@')}</span></div>` : '<p class="nota">O aluno coloca o e-mail no primeiro acesso.</p>'}</section>
    <section class="bloco">${corpo(v)}${gestCampos(v)}</section><section class="bloco">${soMeu(v)}</section>`, rodape: `<button class="grande" data-a="salvarCadastro" data-v="${id}">Salvar</button>` };
};
// o que ainda está em branco fica marcado no próprio campo, e a marca sai quando a pessoa preenche
const falta = () => { for (const k of ['zap', 'email', 'nasc', 'sexo', 'altura', 'objetivo']) { const el = $(`cd-${k}`); if (!el) continue; const ve = () => el.closest('.campo').classList.toggle('vago', !el.value.trim()); ve(); el.addEventListener('input', ve); el.addEventListener('change', ve); } };
acoes.salvarCadastro = id => {
  const a = alunoDe(id), c = lerTela(); if (!c) return; const { nome, gest, sem, parto, ...cad } = c; poeGest(a, c);
  a.nome = nome; a.cad = { ...NADA, ...a.cad, ...cad, em: depoisDe(a.cad?.em) }; poeSoMeu(a); delete S.rascunhos[chave()]; MU.voltar(); avisar('Cadastro salvo');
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
  <button class="contorno" type="button" data-a="depoisEmail">Agora não</button>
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
// as perguntas que o personal escreveu. Vêm depois das de risco; "e" é a de resposta escrita
const dele = perg => (perg || []).map(x => ({ id: x.id, p: esc(x.p), dele: 1, ...(x.e ? { livre: 1 } : {}) }));
const DEMAIS = TODAS.slice(PRIMEIRAS.length), essencial = q => !!q.dele || PRIMEIRAS.includes(q);
// quem está respondendo: o aluno no celular dele, ou o personal junto com o aluno, no celular do personal
const junta = () => { const [rota, id] = MU.topo().split(':'); return rota === 'anamneseJunto' ? alunoDe(id) : null; };
const guardaDe = () => junta() ? S.rascunhos[MU.topo()] : S.saude;
const pergDe = () => { const a = junta(); return dele(a ? (a.anam?.pede > respondeu(a) ? a.anam.perg : minhas()) : pedido()?.perg); };
// copia uma anamnese já respondida para a conversa. O que foi pulado conta como respondido
function copia(s, x) {
  s.r = { ...x.r }; s.d = { ...x.d }; const mais = DEMAIS.some(q => s.r[q.id] || s.d[q.id]);
  for (const q of TODAS) if (s.r[q.id] === 's' && q.d || q.livre && mais) s.d[q.id] ??= '';
}
// as respostas vão sendo guardadas em S.saude, só neste celular; só o que foi enviado chega ao personal
function rascunho() {
  const s = S.saude; s.d ??= {}; PRIMEIRAS.forEach((q, i) => { if (s.r[i]) { s.r[q.id] ??= s.r[i]; delete s.r[i]; } }); // até a 0.16 eram só sete perguntas, guardadas pela posição
  const j = meuAluno()?.junto; if (j && j.data > Math.max(S.anamnese[0]?.em || 0, s.data || 0)) { copia(s, j); s.data = j.data; s.pronta = 1; } // respondida junto com o personal
  if (!Object.keys(s.r).length && S.anamnese[0]) copia(s, S.anamnese[0]); return s;
}
const pedido = () => meuAluno()?.anam, enviada = () => Math.max(S.anamnese[0]?.em || 0, meuAluno()?.junto?.data || 0), deve = () => S.papel === 'aluno' && !!pedido()?.pede && enviada() < pedido().pede;
const presa = () => deve() && !!pedido().trava, medico = r => PRIMEIRAS.some(q => r[q.id] === 's');
// a conversa: uma pergunta por vez, e as respostas viram balões. Tocar numa resposta abre a mesma pergunta de novo
let mexe = '', chegou = '';
const passos = s => [...PRIMEIRAS, ...pergDe(), ...DEMAIS].flatMap(q => q.livre ? [{ q, c: 'd', p: q.p }] : [{ q, c: 'r', p: q.p }, ...(q.d && s.r[q.id] === 's' ? [{ q, c: 'd', p: q.d }] : [])]).map(x => ({ ...x, id: `${x.c}-${x.q.id}` }));
const dada = (x, s) => x.c === 'r' ? !!s.r[x.q.id] : s.d[x.q.id] !== undefined;
const dito = (x, s) => x.c === 'd' ? s.d[x.q.id] || 'Pulei' : { s: 'Sim', n: 'Não' }[s.r[x.q.id]] || s.r[x.q.id];
// só as sete de risco e as do personal são pedidas. O resto aparece para quem quiser contar mais
const contaMais = s => s.mais || DEMAIS.some(q => s.r[q.id] || s.d[q.id] !== undefined);
const daVez = s => { const l = passos(s); return l.find(x => x.id === mexe) || l.find(x => !dada(x, s) && (essencial(x.q) || contaMais(s) && (s.mais || !s.pronta))); };
const responder = (x, s) => x.c === 'd' ? `<div class="escreve"><button class="link" data-a="anamPula">Pular</button><input id="an-texto" type="text" maxlength="300" autocomplete="off" enterkeyhint="send" aria-label="${x.p}" value="${esc(s.d[x.q.id] || '')}"><button class="manda" data-a="anamTexto" aria-label="Responder">${ic('sobe')}</button></div>`
  : `<div class="balcao${x.q.o?.some(o => o.length > 16) ? ' alto' : ''}" role="group" aria-label="${x.p}">${(x.q.o || ['n', 's']).map(o => `<button data-a="anam" data-v="${x.q.id}|${o}"${s.r[x.q.id] === o ? ' aria-pressed="true"' : ''}>${{ s: 'Sim', n: 'Não' }[o] || o}</button>`).join('')}</div>`;
// a tela da conversa, igual para os dois
function conversa(s, { topoChat, antes, fim }) {
  const x = daVez(s), l = passos(s).filter(y => essencial(y.q) || contaMais(s) && (!s.pronta || s.mais || dada(y, s))), feitas = l.filter(y => dada(y, s)).length;
  const fala = y => `<li class="ela${y.id === x?.id ? ' agora' : ''}" id="an-${y.id}">${y.p}</li>${dada(y, s) && y.id !== x?.id ? `<li class="eu${chegou === y.id ? ' chega' : ''}"><button data-a="anamTroca" data-v="${y.id}" aria-label="Sua resposta: ${esc(dito(y, s))}. Tocar para mudar">${esc(dito(y, s))}</button></li>` : ''}`;
  const alerta = medico(s.r) && PRIMEIRAS.every(q => s.r[q.id]) ? `<li class="nota-chat alerta" role="status">${ic('alerta')}<b>Fale com um médico antes de treinar.</b></li>` : '', ultima = PRIMEIRAS.at(-1).id;
  return { semAbas: true, sobre: `<header class="quem-chat">${topoChat}</header>
      <div class="andou" role="progressbar" aria-label="Respostas" aria-valuemin="0" aria-valuemax="${l.length}" aria-valuenow="${feitas}"><i style="transform:scaleX(${(feitas / l.length).toFixed(3)})"></i></div>`,
    html: `<ol class="conversa" aria-live="polite">${antes}
      ${l.filter(y => dada(y, s) || y.id === x?.id).map(y => fala(y) + (y.q.id === ultima && (y.c === 'd' || s.r[ultima] !== 's') ? alerta : '')).join('')}
      ${x ? '' : '<li class="nota-chat" id="an-fim">Isto não substitui uma consulta médica.</li>'}</ol>`,
    rodape: x ? responder(x, s) : `${contaMais(s) && !s.pronta || s.mais ? '' : '<button class="contorno" data-a="anamMais">Contar mais</button>'}${fim}`,
    depois() {
      const f = $(x ? `an-${x.id}` : 'an-fim'), c = $('an-texto'); const te = $('tela'), livre = Math.max(0, te.getBoundingClientRect().bottom - $('rodape').getBoundingClientRect().top); te.querySelector('.conversa').style.paddingBottom = `${livre + 16}px`; if (mexe) f?.scrollIntoView({ block: 'center' }); else te.scrollTop = te.scrollHeight;
      if (c) { c.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); acoes.anamTexto(); } }; if (chegou && (x.q.d || x.q.dele)) c.focus({ preventScroll: true }); }
      chegou = '';
    } };
}
const volta = `<button class="icone" data-a="voltar" aria-label="Voltar">${ic('voltar')}</button>`;
const titulo = sub => `<span class="txt"><h1 tabindex="-1">Perguntas de saúde</h1><small>${sub}</small></span>`;
// o aluno responde numa tela só: marca o que for verdade. "Contar mais" abre a conversa com o resto, que é opcional
const FRASE = { coracao: 'Problema no coração', peito: 'Dor no peito ao fazer esforço', repouso: 'Dor no peito parado, no último mês', tontura: 'Desmaio ou tontura forte', osso: 'Lesão, mesmo antiga, ou dor em osso ou junta que piora com exercício', pressao: 'Remédio para pressão ou coração', gravidez: 'Gravidez ou cirurgia recente' };
const AUTORIZA = 'Só o seu personal vê. Ao enviar, você autoriza.';
const PRIVA = '<button class="link priva" data-a="privacidade">Privacidade</button>';
let contando = false;
paginas.anamnese = () => {
  const s = rascunho(), trancada = presa(), ja = enviada() && !deve(), p = S.personal, comEle = meuAluno()?.junto?.data === enviada();
  const topoChat = `${contando ? `<button class="icone" data-a="anamMenos" aria-label="Voltar">${ic('voltar')}</button>` : trancada ? '' : volta}${MU.marca.selo(p)}${titulo(esc(p.nome))}${trancada ? `${MU.zap('icone', ic('zap'), 'Falar com o personal no WhatsApp')}<button class="link" data-a="sair">Sair</button>` : ''}`;
  const estado = ja ? `${ic('visto')}${comEle ? 'Preenchida com o personal' : 'Enviado'} ${quando(enviada())}` : trancada ? `${ic('cadeado')}Responda para liberar o treino` : '';
  if (contando) return conversa(s, { topoChat, antes: `${estado ? `<li class="nota-chat">${estado}</li>` : ''}<li class="nota-chat">${ic('olho')}${AUTORIZA} ${PRIVA}</li>`, fim: `<button class="grande" data-a="enviarAnam">${ja ? 'Enviar de novo' : 'Enviar'}</button>` });
  const sim = PRIMEIRAS.some(q => s.r[q.id] === 's'), suas = pergDe();
  const escreva = (q, rotulo) => `<label class="campo">${rotulo}<input data-anam="${q.id}" maxlength="300" autocomplete="off" value="${esc(s.d[q.id] || '')}"></label>`;
  return { semAbas: true, sobre: `<header class="quem-chat">${topoChat}</header>`, html: `<section class="bloco saude">${estado ? `<p class="nota meio">${estado}</p>` : ''}<h2>Alguma destas é verdade para você?</h2><p class="nota">Seu personal pediu, para montar um treino seguro. Marque só o que for verdade. Se preferir, conte pessoalmente.</p>
      <ul>${PRIMEIRAS.map(q => `<li><button class="marcavel" data-a="anamMarca" data-v="${q.id}" aria-pressed="${s.r[q.id] === 's'}"><span aria-hidden="true">${ic('visto')}</span>${FRASE[q.id]}</button>${s.r[q.id] === 's' ? `${escreva(q, 'Quer contar? Se quiser')}<button class="link pessoalmente" data-a="anamFalar" data-v="${q.id}" aria-pressed="${s.d[q.id] === FALAR}">Prefiro falar pessoalmente</button>` : ''}</li>`).join('')}</ul>
      ${sim ? `<p class="erro" role="status"><b>Fale com um médico antes de treinar.</b></p>` : ''}</section>
    ${suas.length ? `<section class="bloco saude"><h2>Do seu personal</h2>${suas.map(q => q.livre ? escreva(q, q.p) : `<div class="campo" role="group" aria-label="${q.p}"><span>${q.p}</span><div class="escolhas">${['s', 'n'].map(o => `<button data-a="anam" data-v="${q.id}|${o}" aria-pressed="${s.r[q.id] === o}">${o === 's' ? 'Sim' : 'Não'}</button>`).join('')}</div></div>`).join('')}</section>` : ''}
    <section class="bloco"><button class="link so" data-a="anamContar">Contar mais</button><p class="nota meio">Isto não substitui uma consulta médica.</p></section>`,
    rodape: `<p class="nota meio">${AUTORIZA} ${PRIVA}</p><button class="grande" data-a="${sim ? 'anamEnvia' : 'anamNenhuma'}">${sim ? ja ? 'Enviar de novo' : 'Enviar' : 'Nenhuma'}</button>`,
    depois() { for (const c of tela.querySelectorAll('[data-anam]')) c.oninput = () => { s.d[c.dataset.anam] = c.value; s.data = Date.now(); }; } };
};
const FALAR = 'Prefere falar pessoalmente';
acoes.anamFalar = id => { const s = S.saude; if (s.d[id] === FALAR) delete s.d[id]; else s.d[id] = FALAR; s.data = Date.now(); desenhar(); };
const semMarca = s => PRIMEIRAS.forEach(q => { s.r[q.id] ||= 'n'; });
acoes.anamMarca = id => { const s = S.saude; if (s.r[id] === 's') { s.r[id] = 'n'; delete s.d[id]; } else s.r[id] = 's'; s.data = Date.now(); desenhar(); };
acoes.anamNenhuma = () => { const s = S.saude; for (const q of PRIMEIRAS) { s.r[q.id] = 'n'; delete s.d[q.id]; } s.data = Date.now(); acoes.anamEnvia(); };
acoes.anamEnvia = () => {
  const s = S.saude; semMarca(s);
  if (pergDe().some(q => !q.livre && !s.r[q.id])) { desenhar(); return avisar('Falta responder o que o seu personal perguntou'); }
  envia(s);
};
acoes.anamContar = () => { semMarca(S.saude); S.saude.mais = 1; delete S.saude.pronta; mexe = ''; contando = true; desenhar(); };
acoes.anamMenos = () => { contando = false; desenhar(); };
// o que vai é o mesmo de antes (sim ou não por pergunta), mais o dia em que ele autorizou
function envia(s) {
  for (const k in s.d) s.d[k] = s.d[k].trim();
  const tranca = presa(); contando = false; S.anamnese = [{ data: UM, em: depoisDe(pedido()?.pede, enviada()), ...fechada(s), ok: Date.now() }]; if (tranca) MU.aba('inicio'); else MU.voltar(); avisar('Enviado', 'topo');
}
// o personal preenche junto com quem não se dá bem com o celular. Fica na ficha do aluno (a.junto), não nas anotações do aluno
paginas.anamneseJunto = id => {
  const a = alunoDe(id); if (!a) return null; let s = S.rascunhos[`anamneseJunto:${id}`];
  if (!s) { s = S.rascunhos[`anamneseJunto:${id}`] = { r: {}, d: {} }; const x = recebida(a); if (x) { copia(s, x); s.pronta = 1; } }
  return conversa(s, {
    topoChat: `${volta}${MU.retrato('', a)}${titulo(`Com ${esc(MU.primeiro(a) || a.nome)}`)}`,
    antes: '', fim: `<button class="grande" data-a="salvarJunto" data-v="${id}">Salvar</button>`
  });
};
acoes.preencherJunto = id => { mexe = chegou = ''; ir(`anamneseJunto:${id}`); };
const respondida = id => { guardaDe().data = Date.now(); chegou = id; mexe = ''; desenhar(); };
acoes.anam = v => { const [id, r] = v.split('|'), s = guardaDe(), antes = s.r[id]; s.r[id] = r; if (r !== antes) delete s.d[id]; respondida(`r-${id}`); };
acoes.anamTexto = () => { const s = guardaDe(), x = daVez(s); if (!x || x.c !== 'd') return; s.d[x.q.id] = $('an-texto').value.trim(); respondida(x.id); };
acoes.anamPula = () => { const s = guardaDe(), x = daVez(s); if (!x || x.c !== 'd') return; s.d[x.q.id] = ''; respondida(x.id); };
acoes.anamMais = () => { const s = guardaDe(); s.mais = 1; delete s.pronta; desenhar(); };
acoes.anamTroca = id => { mexe = id; desenhar(); };
// o que vai: as respostas e, escrito, só o que tem texto
function fechada(s) {
  const p = pergDe(), r = Object.fromEntries([...DE_UM, ...p.filter(q => !q.livre)].filter(q => s.r[q.id]).map(q => [q.id, s.r[q.id]]));
  return { r, d: Object.fromEntries([...TODAS, ...p].filter(q => s.d[q.id] && (q.livre || r[q.id] === 's')).map(q => [q.id, s.d[q.id].slice(0, 300)])) };
}
acoes.enviarAnam = () => { if (daVez(S.saude)) return desenhar(); envia(S.saude); };
acoes.salvarJunto = id => {
  const a = alunoDe(id), s = guardaDe(); if (daVez(s)) return desenhar();
  a.junto = { ...fechada(s), data: depoisDe(a.anam?.pede, respondeu(a)) }; delete S.rascunhos[MU.topo()]; MU.voltar(); avisar('Anamnese salva');
};

// ---------- as perguntas do personal: até 15, as mesmas para todos os alunos
const MAX_PERG = 15;
// prontas, é só ligar. O nome fixo faz a resposta antiga continuar valendo se desligar e ligar de novo
const PRONTAS = [['pr_cirurgia', 'Cirurgias', 'Já fez alguma cirurgia? Qual e quando?', 1], ['pr_lesao', 'Lesões', 'Tem ou já teve alguma lesão? Onde?', 1], ['pr_remedio', 'Remédios', 'Toma algum remédio? Qual?', 1], ['pr_gravidez', 'Gravidez', 'Está grávida ou teve bebê há menos de um ano?', 0], ['pr_sono', 'Sono', 'Quantas horas você dorme por noite?', 1]];
// num celular novo a lista volta do último pedido enviado
const minhas = () => S.treinador?.perguntas ?? [...S.alunos].filter(a => a.anam?.perg?.length).sort((a, b) => b.anam.pede - a.anam.pede)[0]?.anam.perg ?? [];
const pedidoNovo = (pede, trava) => ({ pede, trava, ...(minhas().length ? { perg: minhas().slice(0, MAX_PERG) } : {}) });
const verPerguntas = (id = '') => `<button class="link so"${id ? ` id="${id}"` : ''} data-a="ir" data-v="perguntas">Ver as perguntas</button>`;
// vale também para quem recebeu o pedido e ainda não respondeu
function guardaPerg(l) {
  S.treinador.perguntas = l;
  for (const a of S.alunos) if (a.anam?.pede > respondeu(a)) { if (l.length) a.anam = { ...a.anam, perg: l }; else delete a.anam.perg; }
  MU.fechar(); desenhar();
}
paginas.perguntas = () => {
  const todas = minhas(), l = todas.filter(q => !PRONTAS.some(p => p[0] === q.id)), cheio = todas.length >= MAX_PERG, lista = q => `<ol class="perg-fixas">${q.map(x => `<li>${x.p}</li>`).join('')}</ol>`;
  return { titulo: 'Perguntas', html: `<section class="bloco"><h2>Suas perguntas</h2>${l.length ? `<ul class="lista">${l.map(x => `<li><button class="linha" data-a="editaPergunta" data-v="${x.id}"><span class="txt"><b>${esc(x.p)}</b><small>${x.e ? 'Resposta escrita' : 'Sim ou não'}</small></span>${ic('seta')}</button></li>`).join('')}</ul>` : ''}
      ${cheio ? '' : '<button class="contorno" data-a="editaPergunta" data-v="">Criar pergunta</button>'}<p class="nota">Até ${MAX_PERG}. Vão depois das de saúde.</p></section>
    <section class="bloco"><h2>Prontas</h2><ul class="lista">${PRONTAS.map(([id, nome]) => { const tem = todas.some(q => q.id === id); return chaveia(id, nome, 'avaliacao', tem, !tem && cheio, 'pronta'); }).join('')}</ul></section>
    <section class="bloco"><h2>Saúde</h2>${lista(PRIMEIRAS)}</section>
    <section class="bloco"><details class="grupo"><summary><b>Se quiser contar mais</b>${ic('desce')}</summary>${lista(DEMAIS)}</details></section>` };
};
mudou.pronta = el => { const [id, , p, e] = PRONTAS.find(q => q[0] === el.name), l = minhas().filter(q => q.id !== id); guardaPerg(el.checked ? [...l, { id, p, ...(e ? { e: 1 } : {}) }] : l); };
acoes.editaPergunta = id => {
  const x = minhas().find(q => q.id === id); let escrita = !!x?.e;
  MU.abrir(x ? 'Mudar pergunta' : 'Nova pergunta', `<label class="campo">Pergunta<input id="pg-p" maxlength="120" autocomplete="off" value="${esc(x?.p || '')}" aria-describedby="pg-erro"></label><p id="pg-erro" class="recado" role="alert"></p>
    <div class="escolhas" role="group" aria-label="Tipo de resposta">${[['', 'Sim ou não'], ['1', 'Resposta escrita']].map(([v, n]) => `<button data-f="tipo" data-v="${v}" aria-pressed="${!!v === escrita}">${n}</button>`).join('')}</div>
    <button class="grande" data-f="salvar">Salvar</button>${x ? '<button class="link perigo so" data-f="apagar">Apagar</button>' : ''}`, {
    tipo(v, b) { escrita = !!v; for (const o of b.parentNode.children) o.setAttribute('aria-pressed', o === b); },
    salvar() {
      const p = $('pg-p').value.trim().replace(/\s+/g, ' '); if (!p) { $('pg-erro').textContent = 'Escreva a pergunta.'; return $('pg-p').focus(); }
      const mesma = x && x.p === p && !!x.e === escrita, q = { id: mesma ? x.id : `p${MU.novoId()}`, p, ...(escrita ? { e: 1 } : {}) }; // mudou o texto: é outra pergunta, a resposta antiga não vale para ela
      guardaPerg(x ? minhas().map(o => o.id === x.id ? q : o) : [...minhas(), q].slice(0, MAX_PERG));
    },
    apagar() { guardaPerg(minhas().filter(o => o.id !== x.id)); }
  });
};

// o lado do personal
// a mais nova entre a que o aluno mandou e a preenchida junto com o personal
const recebida = a => {
  const v = a.exemplo ? null : MU.acompanhar.dados(a.id)?.anam, l = daqui(a.id)?.anamnese?.[0], x = !v || l && l.em > v.em ? l : v, j = a.junto;
  return j && !(x?.em > j.data) ? { em: j.data, r: j.r || {}, d: j.d || {}, junto: true } : x;
};
const respondeu = a => Math.max(recebida(a)?.em || 0, a.exemplo ? 0 : MU.acompanhar.anam(a.id) || 0);
const quadroAnam = a => {
  const em = respondeu(a), espera = a.anam?.pede > em, trava = espera && a.anam.trava;
  return [`anamneseDe:${a.id}`, 'avaliacao', 'Anamnese', espera ? trava ? dado('cadeado', 'Esperando', 'olho') : dado('relogio', 'Opcional') : em ? dado('visto', diaMes(em), 'bom') : dado('', 'Opcional'), espera ? `esperando a resposta${trava ? ', com bloqueio' : ', opcional'}` : em ? `respondida ${quando(em)}` : 'opcional, não enviada ainda'];
};
const respostas = (x, l) => l.filter(q => x.r[q.id] || x.d[q.id]).map(q => `<li><div class="linha"><span class="txt"><small>${q.p}</small><b>${q.livre ? esc(x.d[q.id]) : q.o ? esc(x.r[q.id]) : x.r[q.id] === 's' ? 'Sim' : 'Não'}</b>${!q.livre && x.d[q.id] ? `<span>${esc(x.d[q.id])}</span>` : ''}</span></div></li>`).join('');
paginas.anamneseDe = id => {
  const a = alunoDe(id); if (!a) return null; const v = MU.acompanhar.ver(a, true), x = recebida(a), espera = a.anam?.pede > (x?.em || 0), titulo = 'Anamnese', canto = MU.dono(a);
  if (!v.pronto && respondeu(a) > (x?.em || 0)) return { titulo, canto, html: v.erro ? MU.acompanhar.falhou(a, v.erro) : MU.acompanhar.esperando(a, 'Buscando as respostas') };
  const trava = `<ul class="lista">${chaveia(id, 'Bloquear até responder', 'cadeado', a.anam?.trava, false, 'travaDe')}</ul>`, pontos = x && TODAS.filter(q => q.d && x.r[q.id] === 's');
  const suas = dele([...new Map([...(a.anam?.perg || []), ...minhas()].map(q => [q.id, q])).values()]).filter(q => x?.r[q.id] || x?.d[q.id]);
  const junto = nome => `<button class="contorno" data-a="preencherJunto" data-v="${id}">${nome}</button>`;
  return { titulo, canto, html: `<section class="bloco">${espera ? `<p class="dados">${dado('relogio', 'Esperando a resposta', 'olho')}${dado('calendario', diaMes(a.anam.pede), '', `Enviada ${quando(a.anam.pede)}`)}</p>${trava}<button class="link so" data-a="tirarAnam" data-v="${id}">Cancelar o pedido</button>${junto('Preencher junto')}${verPerguntas()}`
      : x ? `<p class="dados">${x.junto ? dado('visto', 'Preenchida com o personal', 'bom') + dado('calendario', diaMes(x.em), '', `em ${diaMes(x.em)}`) : dado('visto', `Respondida ${quando(x.em)}`, 'bom') + (x.ok ? dado('cadeado', `Autorizado em ${new Date(x.ok).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`) : '')}</p>` : `${trava.replace('data-c="travaDe"', 'id="an-trava"')}<button class="grande" data-a="pedirAnam" data-v="${id}">Enviar anamnese</button>${junto('Preencher junto')}${verPerguntas()}`}</section>
    ${x ? `<section class="bloco"><h2>${espera ? 'Resposta antiga' : 'Atenção'}</h2>${medico(x.r) ? '<div class="erro"><b>Peça a liberação de um médico</b></div>' : ''}${pontos.length ? `<ul class="lista">${respostas(x, pontos)}</ul>` : `<p>${dado('visto', 'Nada na saúde', 'bom', 'Nenhum sim nas perguntas de saúde')}</p>`}</section>
      ${suas.length ? `<section class="bloco"><h2>Suas perguntas</h2><ul class="lista">${respostas(x, suas)}</ul></section>` : ''}
      ${ANAM.map(([n, l]) => [n, l.filter(q => !pontos.includes(q))]).filter(([, l]) => l.some(q => x.r[q.id] || x.d[q.id])).map(([n, l]) => `<section class="bloco"><h2>${n}</h2><ul class="lista">${respostas(x, l)}</ul></section>`).join('')}
      ${espera ? '' : `<section class="bloco">${junto('Preencher junto')}<button class="contorno" data-a="pedirAnam" data-v="${id}">Pedir de novo</button>${verPerguntas()}</section>`}` : ''}` };
};
acoes.pedirAnam = id => { const a = alunoDe(id), antes = a.anam; a.anam = pedidoNovo(depoisDe(respondeu(a)), $('an-trava')?.checked || false); desenhar(); avisar(`Anamnese enviada para ${MU.primeiro(a)}`, false, ['Desfazer', () => { if (antes) a.anam = antes; else delete a.anam; desenhar(); }]); };
acoes.tirarAnam = id => { const a = alunoDe(id), antes = a.anam; delete a.anam; desenhar(); avisar('Pedido cancelado', false, ['Desfazer', () => { a.anam = antes; desenhar(); }]); };
mudou.travaDe = el => { const a = alunoDe(el.name); a.anam = { ...a.anam, trava: el.checked }; avisar(el.checked ? 'Acesso bloqueado até a resposta' : 'Acesso liberado'); };

// ---------- o que falta, para as outras telas
const pendente = () => {
  if (S.papel !== 'aluno') return []; const a = meuAluno(), f = faltam(meu(), true), l = [], u = Math.max(0, ...(a?.avs || []).map(x => x.data));
  if (deve()) l.push({ id: `anamnese:${pedido().pede}`, icone: 'avaliacao', nome: 'Perguntas de saúde', sub: 'Seu personal pediu. Leva 1 minuto.', a: 'ir', v: 'anamnese' });
  if (f.length && !a?.exemplo) l.push({ id: `cadastro:${f.length}`, icone: 'perfil', nome: 'Complete seu cadastro', sub: `${MU.falta(f.length, juntos(f))}.`, a: 'ir', v: 'dados' });
  if (u && Date.now() - u < 14 * 864e5) l.push({ id: `avaliacao:${u}`, icone: 'regua', nome: 'Sua avaliação chegou', sub: 'Toque para ver o resultado.', a: 'ir', v: `avaliacao:${S.aluno}/${u}` }); return l;
};
const lembrete = () => { const p = pendente().find(x => x.v === 'anamnese' || x.v === 'dados'); return p ? `<section class="bloco"><button class="guarda" data-a="ir" data-v="${p.v}"><span class="txt"><b>${p.nome}</b><small>${p.sub}</small></span>${ic('seta')}</button></section>` : ''; };
const entradas = a => { const f = faltam(deUm(a)); return [[`cadastroDe:${a.id}`, 'perfil', 'Cadastro', f.length ? dado('', 'Opcional') : dado('visto', '', 'bom'), f.length ? `opcional, ${minuscula(MU.falta(f.length, juntos(f)))}` : 'completo'], quadroAnam(a)]; };
// ---------- o que o personal precisa lembrar ao montar o treino. Só informação, sem conselho
const CURTO = { coracao: 'Problema no coração', peito: 'Dor no peito no esforço', repouso: 'Dor no peito em repouso', tontura: 'Desmaio ou tontura forte', osso: 'Dor em osso ou articulação', pressao: 'Remédio para pressão ou coração', gravidez: 'Gravidez ou cirurgia recente' };
function lembrar(a) {
  if (!a?.agenda) return [];
  if (!a.exemplo && MU.acompanhar.anam(a.id)) MU.acompanhar.ver(a); // o aluno respondeu: busca as respostas, que ficam só na memória
  const x = recebida(a), g = gestTxt(a), l = g ? [['', g]] : [];
  if (x) for (const q of PRIMEIRAS) if (x.r[q.id] === 's') l.push(['alerta', `${CURTO[q.id]}${x.d[q.id] ? `: ${x.d[q.id]}` : ''}`]);
  const rem = a.cad?.rem || tomados(a, ['remedio']); if (rem) l.push(['cadeado', `Remédios: ${rem}`]);
  if (a.nota) l.push(['cadeado', a.nota]);
  return l;
}
const cuidados = a => lembrar(a).map(x => x[1]); // texto puro: quem mostrar passa por esc()
const selo = a => { const t = gestTxt(a); return t ? `<span class="selo-gest">${t}</span>` : ''; };
// na hora de mandar ou colocar uma ficha: só lembra, sem opinar. quem: o nome, quando são vários alunos
const confira = (a, quem = '') => { const t = gestTxt(a); return t ? `<p class="lembra-gest">${quem ? `${esc(quem)}: ` : ''}${t}. Confira a ficha.</p>` : ''; };
// no perfil do aluno, os cuidados aparecem no alto, sem abrir nada
const perfil = paginas.aluno;
// quem chamar numa emergência: um toque liga
const emergencia = a => { const s = a.cad?.sos; if (!s?.n && !s?.z) return ''; const t = `Emergência: ${esc(s.n || '')}${s.n && s.z ? ', ' : ''}${s.z ? `<span class="junto">${esc(zapTxt(s.z))}</span>` : ''}`;
  return `<li>${s.z ? `<a class="ligar" href="tel:${s.z.length === 10 || s.z.length === 11 ? '+55' : ''}${s.z}">${ic('alerta')}<span>${t}</span><b>Ligar</b></a>` : `${ic('alerta')}<span>${t}</span>`}</li>`; };
paginas.aluno = id => {
  const p = perfil(id), a = p && alunoDe(id), l = a ? lembrar(a) : [], sos = a ? emergencia(a) : '';
  if (l.length || sos) p.html = `<section class="bloco"><h2 class="oculto">Cuidados</h2><ul class="cuidados">${l.map(([i, t]) => `<li>${i ? `${ic(i)}<span>${esc(t)}</span>` : `<span class="selo-gest">${esc(t)}</span>`}</li>`).join('')}${sos}</ul></section>${p.html}`;
  return p;
};
MU.cad = { trimestre, marcou: () => medico(S.anamnese?.[0]?.r || {}), cuidados, selo, confira, pedidoNovo, vazio: NADA, meu, entrou, semEmail, deUm, juntar, faltam, presa, deve, pendente, lembrete, entradas, enviada, OBJETIVOS };
}
