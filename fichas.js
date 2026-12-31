// Fichas prontas do personal: ele monta uma vez, guarda e manda para quantos alunos quiser.
// Uma ficha pronta tem nome, treinos e agenda, como a do aluno; por isso as telas de treino de treinador.js servem para as duas.
// Mandar é copiar: mudar a ficha pronta depois não mexe em quem já recebeu. Para atualizar, é só mandar de novo.
{
const { S, tela, esc, dado, quantos, iso, SEM_DIAS, copia, fimDoMesQueVem, alunoDe, guardar, avisar, paginas, acoes, mudou, desenhar, ir, voltar, abrir, fechar, ic, linha, vazio } = MU;
const { novoId, juntos, temExercicio, situacao, listaTreinos, prontaDe, pedeNome, LETRAS } = MU.dasFichas;
const recebeu = (a, id) => !!a.prontas?.includes(id);
const marca = `<span class="foto">${ic('treinos')}</span>`;
const resumo = f => {
  if (!temExercicio(f)) return dado('halter', 'Vazia', 'olho');
  const n = S.alunos.filter(a => recebeu(a, f.id)).length;
  return dado('', quantos(f.treinos.length, 'treino', 'treinos')) + (n ? dado('alunos', n, '', `Com ${quantos(n, 'aluno', 'alunos')}`) : '');
};

// ---------- a lista
paginas.fichas = () => ({ html: `<section class="bloco"><h1 tabindex="-1">Fichas</h1>
  ${S.fichas.length ? `<ul class="lista">${S.fichas.map(f => linha(`pronta:${f.id}`, marca, esc(f.nome), resumo(f))).join('')}</ul>` : ''}</section>
  ${S.fichas.length ? '' : vazio('treinos', 'Nenhuma ficha pronta', 'Monte uma vez e mande para vários.')}${MU.fabrica.secao()}`,
  rodape: '<button class="grande" data-a="novaPronta">Nova ficha</button><button class="link so" data-a="ir" data-v="colarFicha">Colar ficha</button>' });
const cabe = () => S.fichas.length < 200 || (avisar('Cabem 200 fichas prontas. Apague uma antes.'), false);
acoes.novaPronta = () => cabe() && pedeNome({ titulo: 'Nova ficha', rotulo: 'Nome da ficha', exemplo: 'Iniciante, 3 dias', botao: 'Criar', falta: 'Escreva o nome da ficha.' }, nome => {
  const f = { id: novoId(), nome, treinos: [], agenda: { ...SEM_DIAS } }; S.fichas.push(f); ir(`pronta:${f.id}`);
});

// ---------- uma ficha pronta
// mudou depois de mandada? então quem recebeu ainda está com a anterior
const cara = f => MU.nuvem.marca([f.treinos, f.agenda]), velhos = f => f.foi && temExercicio(f) && f.foi !== cara(f) ? S.alunos.filter(a => recebeu(a, f.id)).length : 0;
acoes.mandarDeNovo = id => { envio = novoEnvio(id); envio.para = new Set(S.alunos.filter(a => recebeu(a, id)).map(a => a.id)); ir(`mandar:${id}`); };
paginas.pronta = id => {
  const f = prontaDe(id); if (!f) return null; const n = velhos(f);
  return { titulo: esc(f.nome), html: `
    <section class="bloco"><h2 class="oculto">Treinos</h2>${listaTreinos(f)}</section>
    <section class="bloco"><label class="campo">Nome<input data-c="nomePronta" name="${f.id}" autocomplete="off" maxlength="40" value="${esc(f.nome)}"></label>
      <p class="nota">${n ? `Você mudou esta ficha. ${n === 1 ? '1 aluno ainda está' : `${n} alunos ainda estão`} com a anterior.` : 'Quem já recebeu só muda se você mandar de novo.'}</p>
      <div class="dupla"><button class="contorno" data-a="duplicarPronta" data-v="${f.id}">Duplicar</button><button class="contorno perigo" data-a="apagarPronta" data-v="${f.id}">Apagar</button></div></section>`,
    rodape: !temExercicio(f) ? '' : n ? `<div class="dupla"><button class="contorno" data-a="mandar" data-v="${f.id}">Outros</button><button class="grande" data-a="mandarDeNovo" data-v="${f.id}">Mandar de novo</button></div>` : `<button class="grande" data-a="mandar" data-v="${f.id}">Mandar para alunos</button>` };
};
mudou.nomePronta = c => {
  const f = prontaDe(c.name), v = c.value.trim(); if (!v) { c.value = f.nome; return avisar('A ficha precisa de um nome'); }
  f.nome = v; const h = tela.querySelector('.barra h1'); if (h) h.textContent = v; avisar('Nome atualizado');
};
acoes.duplicarPronta = id => { if (!cabe()) return; // os treinos ganham identidade própria: a cópia e a original podem ir para o mesmo aluno
  const f = prontaDe(id), de = {}, treinos = copia(f.treinos).map(t => ({ ...t, id: de[t.id] = novoId() }));
  const nova = { id: novoId(), nome: `${f.nome.slice(0, 32)} (cópia)`, treinos, agenda: Object.fromEntries(Object.entries(f.agenda).map(([d, t]) => [d, de[t] || ''])) };
  S.fichas.splice(S.fichas.indexOf(f) + 1, 0, nova); S.pilha.pop(); ir(`pronta:${nova.id}`); avisar('Ficha duplicada');
};
acoes.apagarPronta = id => abrir('Apagar esta ficha pronta?', `<p><b>${esc(prontaDe(id).nome)}</b> sai da sua lista. Quem já recebeu continua com a ficha.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Apagar</button></div>`, { sim() {
  MU.nuvem.tirou(id); S.fichas = S.fichas.filter(f => f.id !== id); fechar(); MU.aba('fichas'); avisar('Ficha pronta apagada');
} });

// ---------- levar uma ficha pronta para um aluno
function trocar(a, f) { a.treinos = copia(f.treinos); a.agenda = { ...SEM_DIAS, ...f.agenda }; a.desde = iso(Date.now()); }
function juntar(a, f) { // o que já estava continua; o mesmo treino é atualizado no lugar dele, e os dias ocupados ficam como estão (na ficha colada, o dia escrito no texto vale)
  const fimDaSemana = () => a.treinos.findLastIndex(x => x.grupo === 'semana') + 1;
  for (const t of copia(f.treinos)) { const i = a.treinos.findIndex(x => x.id === t.id); if (i >= 0) a.treinos[i] = t; else a.treinos.splice(t.grupo === 'semana' ? fimDaSemana() : a.treinos.length, 0, t); }
  for (const d in f.agenda) if (f.agenda[d] && (f.diasDele || !a.agenda[d])) a.agenda[d] = f.agenda[d];
  a.treinos.filter(t => t.grupo === 'semana').forEach((t, i) => { if (/^Treino [A-Z]$/.test(t.nome) && LETRAS[i]) t.nome = `Treino ${LETRAS[i]}`; }); // dois "Treino A" viram A e B
}
const levar = (a, f, junta) => { (junta ? juntar : trocar)(a, f); a.prontas = [...new Set([...(junta ? a.prontas || [] : []), f.id])].filter(Boolean); };
// quem ainda não tem treino recebe direto; quem tem, o personal decide na hora se troca ou se junta
function comoLevar(alunos, feito, diasDele) {
  const tem = alunos.filter(temExercicio); if (!tem.length) return feito(false);
  const um = tem.length === 1, sim = junta => () => { fechar(); feito(junta); };
  abrir(um ? `${esc(tem[0].nome)} já tem ficha` : `${tem.length} alunos já têm ficha`, `${alunos.map(a => MU.cad.confira(a, alunos.length > 1 ? MU.primeiro(a) : '')).join('')}<p><b>Trocar:</b> sai a antiga, entra a nova.</p><p><b>Juntar:</b> ficam as duas. ${diasDele ? 'Nos dias marcados, entra a nova.' : 'A nova usa os dias livres.'}</p>
    <div class="dupla"><button class="contorno" data-f="junta">Juntar</button><button class="grande" data-f="troca">Trocar</button></div>`, { troca: sim(false), junta: sim(true) });
}

// ---------- mandar: escolher os alunos
let envio = null; const novoEnvio = id => ({ id, para: new Set(), ate: fimDoMesQueVem() });
acoes.mandar = id => { envio = novoEnvio(id); ir(`mandar:${id}`); };
const mandarTxt = () => envio.para.size ? `Mandar para ${quantos(envio.para.size, 'aluno', 'alunos')}` : 'Escolha os alunos';
const paraTodos = () => { const l = S.alunos.filter(a => !a.exemplo); return l.length ? l : S.alunos; }; // o aluno de exemplo só entra se a pessoa marcar
paginas.mandar = id => {
  const f = prontaDe(id); if (!f || !temExercicio(f)) return null; if (envio?.id !== id) envio = novoEnvio(id);
  const ja = S.alunos.filter(a => recebeu(a, id)).length, todos = paraTodos().every(a => envio.para.has(a.id));
  if (!S.alunos.length) return { titulo: 'Mandar ficha', html: vazio('alunos', 'Nenhum aluno ainda'), rodape: '<button class="grande" data-a="novoAluno">Novo aluno</button>' };
  return { titulo: 'Mandar ficha', html: `
    <section class="bloco"><div class="lado"><h2>${esc(f.nome)}</h2>${S.alunos.length > 1 ? `<button class="link" data-a="marcarAlunos" data-v="${todos ? '' : 'todos'}">${todos ? 'Nenhum' : 'Todos'}</button>` : ''}</div>
      ${ja && ja < S.alunos.length ? '<button class="contorno" data-a="marcarAlunos" data-v="ja">Marcar quem já recebeu</button>' : ''}
      <ul class="lista">${S.alunos.map(a => `<li><label class="linha">${MU.retrato('', a)}<span class="txt"><b>${esc(a.nome)}</b><small>${recebeu(a, id) ? dado('visto', 'Já recebeu', 'bom') : situacao(a)}</small>${MU.cad.confira(a)}</span><input type="checkbox" data-c="mandarPara" name="${a.id}"${envio.para.has(a.id) ? ' checked' : ''}></label></li>`).join('')}</ul><button class="link so" data-a="novoAluno">Novo aluno</button></section>
    <section class="bloco"><label class="campo">Vale até<input type="date" data-c="mandarAte" value="${envio.ate}"></label></section>`,
    rodape: `<button class="grande" data-a="mandarJa" id="m-mandar"${envio.para.size ? '' : ' disabled'}>${mandarTxt()}</button>` };
};
MU.marcaEnvio = id => envio?.para.add(id); // o aluno cadastrado a partir daqui já volta marcado
mudou.mandarPara = c => { envio.para[c.checked ? 'add' : 'delete'](c.name); desenhar(); tela.querySelector(`[name="${c.name}"]`)?.focus({ preventScroll: true }); };
mudou.mandarAte = c => { if (c.validity.valid) envio.ate = c.value; };
acoes.marcarAlunos = q => { envio.para = new Set((q === 'todos' ? paraTodos() : S.alunos).filter(a => q === 'todos' || q === 'ja' && recebeu(a, envio.id)).map(a => a.id)); desenhar(); };
acoes.mandarJa = () => {
  const f = prontaDe(envio.id), para = S.alunos.filter(a => envio.para.has(a.id));
  const dele = new Map(), vai = () => comoLevar(para, junta => { for (const a of para) { levar(a, dele.get(a) || f, junta); a.ate = envio.ate; MU.mandou(a); } f.foi = cara(f); envio = null; voltar(); avisar(para.length === 1 ? `Ficha mandada para ${para[0].nome}` : `Ficha mandada para ${para.length} alunos`); });
  // quem tem algum destes marcado para evitar: pergunta um aluno de cada vez
  const resta = para.map(a => [a, MU.evitar.naFicha({ evita: a.evita, treinos: f.treinos })]).filter(x => x[1].length);
  const proximo = () => { const x = resta.shift(); if (!x) return vai(); const s = MU.evitar.semEles(x[0], f); MU.evitar.pergunta(x[0], x[1], () => setTimeout(proximo), 'Mandar assim mesmo', s && (() => { dele.set(x[0], s); setTimeout(proximo); })); };
  proximo();
};

// ---------- na tela do aluno: usar uma pronta, ou guardar a dele como pronta
// pôr uma ficha no aluno, seja qual for a origem: confere o que evitar e, se ele já tem treino, pergunta se troca ou junta
const usaFicha = MU.usaFicha = (a, f, feito) => {
  const poe = x => () => comoLevar([a], junta => { levar(a, x, junta); feito(junta); }, x.diasDele), nao = MU.evitar.naFicha({ evita: a.evita, treinos: f.treinos }), s = nao.length && MU.evitar.semEles(a, f);
  if (!temExercicio(a)) fechar(); if (nao.length) MU.evitar.pergunta(a, nao, poe(f), 'Usar assim mesmo', s ? poe(s) : null); else poe(f)();
};
// três caminhos: uma ficha pronta dele, um modelo do aplicativo ou a ficha de outro aluno. Nada vai para o aluno antes do "Mandar".
acoes.usarPronta = id => {
  const a = alunoDe(id), l = S.fichas.filter(temExercicio), outros = S.alunos.filter(x => x.id !== id && !x.exemplo && temExercicio(x));
  const linhas = (l, faz, img, sub) => l.map(f => `<li><button class="linha" data-f="${faz}" data-v="${f.id}">${img(f)}<span class="txt"><b>${esc(f.nome)}</b><small>${sub(f)}</small></span><span class="fim">${ic('seta')}</span></button></li>`).join('');
  const usa = (f, nome) => usaFicha(a, f, junta => { desenhar(); avisar(junta ? 'Treinos somados à ficha' : `Copiada: ${nome}`); });
  // antes de copiar, ele vê o que tem dentro
  const ver = (f, nome, sub = '') => abrir(esc(MU.maiuscula(nome)), `${MU.cad.confira(a)}${sub && `<p>${sub}</p>`}${MU.fabrica.treinos(f)}<div class="base"><button class="grande" data-f="usar">Usar</button><button class="contorno" data-f="volta">Voltar</button></div>`, { usar() { usa(f, nome); }, volta() { acoes.usarPronta(id); } });
  const deOutro = x => { const de = {}, treinos = copia(x.treinos).map(t => ({ ...t, id: de[t.id] = novoId() })); return { id: '', treinos, agenda: Object.fromEntries(Object.entries(x.agenda).map(([d, t]) => [d, de[t] || ''])) }; };
  const partes = [l.length && ['Suas fichas', linhas(l, 'usa', () => marca, resumo)], outros.length && ['De outro aluno', linhas(outros, 'copiaDe', x => MU.retrato('', x), x => quantos(x.treinos.length, 'treino', 'treinos'))], ['Modelos', MU.fabrica.linhas('f')]].filter(Boolean);
  abrir('Usar qual ficha?', partes.map(([t, h]) => `${partes.length > 1 ? `<h3 class="nota">${t}</h3>` : ''}<ul class="lista">${h}</ul>`).join(''), {
    usa(v) { const f = prontaDe(v); ver(f, f.nome); }, copiaDe(v) { const x = alunoDe(v); ver(deOutro(x), `ficha de ${MU.primeiro(x)}`); }, verModelo(v) { const f = MU.fabrica.nova(v); ver({ ...f, id: '' }, f.nome, MU.fabrica.sub(v)); }
  });
};
acoes.salvarPronta = id => {
  const a = alunoDe(id); if (!cabe()) return;
  pedeNome({ titulo: 'Salvar como ficha pronta', rotulo: 'Nome da ficha', valor: `Ficha de ${a.nome}`.slice(0, 40), botao: 'Salvar', falta: 'Escreva o nome da ficha.' }, nome => {
    const f = { id: novoId(), nome, treinos: copia(a.treinos), agenda: { ...a.agenda } }; S.fichas.push(f); a.prontas = [...new Set([...(a.prontas || []), f.id])]; desenhar(); avisar('Ficha pronta salva');
  });
};
}
