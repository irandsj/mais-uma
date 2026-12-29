// Fichas prontas do personal: ele monta uma vez, guarda e manda para quantos alunos quiser.
// Uma ficha pronta tem nome, treinos e agenda, como a do aluno; por isso as telas de treino de treinador.js servem para as duas.
// Mandar é copiar: mudar a ficha pronta depois não mexe em quem já recebeu. Para atualizar, é só mandar de novo.
{
const { S, tela, esc, quantos, iso, SEM_DIAS, copia, fimDoMesQueVem, alunoDe, guardar, avisar, paginas, acoes, mudou, desenhar, ir, voltar, abrir, fechar, ic, linha, vazio } = MU;
const { novoId, juntos, temExercicio, situacao, listaTreinos, prontaDe, pedeNome, LETRAS } = MU.dasFichas;
const recebeu = (a, id) => !!a.prontas?.includes(id);
const marca = `<span class="foto">${ic('treinos')}</span>`;
const resumo = f => {
  if (!temExercicio(f)) return 'Sem exercícios ainda';
  const n = S.alunos.filter(a => recebeu(a, f.id)).length;
  return quantos(f.treinos.length, 'treino', 'treinos') + (n ? `, já foi para ${quantos(n, 'aluno', 'alunos')}` : '');
};

// ---------- a lista
paginas.fichas = () => ({ html: `<section class="bloco"><h1 tabindex="-1">Fichas prontas</h1>
  ${S.fichas.length ? `<p class="fraco">Monte uma vez e mande para quantos alunos quiser.</p><ul class="lista">${S.fichas.map(f => linha(`pronta:${f.id}`, marca, esc(f.nome), resumo(f))).join('')}</ul>` : ''}</section>
  ${S.fichas.length ? '' : vazio('treinos', 'Nenhuma ficha pronta', 'Monte uma vez, guarde aqui e mande para quantos alunos quiser. A ficha de um aluno também pode virar ficha pronta.')}`,
  rodape: '<button class="grande" data-a="novaPronta">Nova ficha</button>' });
const cabe = () => S.fichas.length < 200 || (avisar('Cabem 200 fichas prontas. Apague uma antes.'), false);
acoes.novaPronta = () => cabe() && pedeNome({ titulo: 'Nova ficha', rotulo: 'Nome da ficha', exemplo: 'Iniciante, 3 dias', botao: 'Criar', falta: 'Escreva o nome da ficha.' }, nome => {
  const f = { id: novoId(), nome, treinos: [], agenda: { ...SEM_DIAS } }; S.fichas.push(f); ir(`pronta:${f.id}`);
});

// ---------- uma ficha pronta
paginas.pronta = id => {
  const f = prontaDe(id); if (!f) return null;
  return { titulo: esc(f.nome), html: `
    <section class="bloco"><h2>Treinos</h2>${listaTreinos(f, 'Ainda não tem treino. Crie o primeiro e marque os exercícios.')}</section>
    <section class="bloco"><label class="campo">Nome da ficha<input data-c="nomePronta" name="${f.id}" autocomplete="off" maxlength="40" value="${esc(f.nome)}"></label>
      <p class="nota">Salva sozinho. Mudar aqui não mexe na ficha de quem já recebeu. Para atualizar, mande de novo.</p>
      <div class="dupla"><button class="contorno" data-a="duplicarPronta" data-v="${f.id}">Duplicar</button><button class="contorno perigo" data-a="apagarPronta" data-v="${f.id}">Apagar</button></div></section>`,
    rodape: temExercicio(f) ? `<button class="grande" data-a="mandar" data-v="${f.id}">Mandar para alunos</button>` : '' };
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
function juntar(a, f) { // o que já estava continua; o mesmo treino é atualizado no lugar dele, e os dias ocupados ficam como estão
  const fimDaSemana = () => a.treinos.findLastIndex(x => x.grupo === 'semana') + 1;
  for (const t of copia(f.treinos)) { const i = a.treinos.findIndex(x => x.id === t.id); if (i >= 0) a.treinos[i] = t; else a.treinos.splice(t.grupo === 'semana' ? fimDaSemana() : a.treinos.length, 0, t); }
  for (const d in f.agenda) if (f.agenda[d] && !a.agenda[d]) a.agenda[d] = f.agenda[d];
  a.treinos.filter(t => t.grupo === 'semana').forEach((t, i) => { if (/^Treino [A-Z]$/.test(t.nome) && LETRAS[i]) t.nome = `Treino ${LETRAS[i]}`; }); // dois "Treino A" viram A e B
}
const levar = (a, f, junta) => { (junta ? juntar : trocar)(a, f); a.prontas = [...new Set([...(junta ? a.prontas || [] : []), f.id])]; };
// quem ainda não tem treino recebe direto; quem tem, o personal decide na hora se troca ou se junta
function comoLevar(alunos, feito) {
  const tem = alunos.filter(temExercicio); if (!tem.length) return feito(false);
  const um = tem.length === 1, sim = junta => () => { fechar(); feito(junta); };
  abrir(um ? `${esc(tem[0].nome)} já tem ficha` : `${tem.length} alunos já têm ficha`, `<p><b>Trocar:</b> a ficha nova entra no lugar da que ${um ? 'está lá' : 'cada um tem'}.</p><p><b>Juntar:</b> os treinos de agora continuam, e os novos entram nos dias livres.</p>
    <div class="dupla"><button class="contorno" data-f="junta">Juntar</button><button class="grande" data-f="troca">Trocar</button></div>`, { troca: sim(false), junta: sim(true) });
}

// ---------- mandar: escolher os alunos
let envio = null; const novoEnvio = id => ({ id, para: new Set(), ate: fimDoMesQueVem() });
acoes.mandar = id => { envio = novoEnvio(id); ir(`mandar:${id}`); };
const mandarTxt = () => envio.para.size ? `Mandar para ${quantos(envio.para.size, 'aluno', 'alunos')}` : 'Escolha os alunos';
paginas.mandar = id => {
  const f = prontaDe(id); if (!f || !temExercicio(f)) return null; if (envio?.id !== id) envio = novoEnvio(id);
  const ja = S.alunos.filter(a => recebeu(a, id)).length, todos = envio.para.size === S.alunos.length;
  if (!S.alunos.length) return { titulo: 'Mandar ficha', html: vazio('alunos', 'Nenhum aluno ainda', 'Cadastre um aluno e volte aqui para mandar a ficha.'), rodape: '<button class="grande" data-a="novoAluno">Novo aluno</button>' };
  return { titulo: 'Mandar ficha', html: `
    <section class="bloco"><p class="fraco">${esc(f.nome)}, ${quantos(f.treinos.length, 'treino', 'treinos')}</p>
      <div class="lado"><h2>Para quem?</h2>${S.alunos.length > 1 ? `<button class="link" data-a="marcarAlunos" data-v="${todos ? '' : 'todos'}">${todos ? 'Desmarcar todos' : 'Marcar todos'}</button>` : ''}</div>
      ${ja && ja < S.alunos.length ? '<button class="contorno" data-a="marcarAlunos" data-v="ja">Marcar quem já recebeu esta</button>' : ''}
      <ul class="lista">${S.alunos.map(a => `<li><label class="linha">${MU.retrato('', a)}<span class="txt"><b>${esc(a.nome)}</b><small>${recebeu(a, id) ? 'Já recebeu esta ficha' : situacao(a)}</small></span><input type="checkbox" data-c="mandarPara" name="${a.id}"${envio.para.has(a.id) ? ' checked' : ''}></label></li>`).join('')}</ul></section>
    <section class="bloco"><label class="campo">A ficha vale até<input type="date" data-c="mandarAte" value="${envio.ate}"></label></section>`,
    rodape: `<button class="grande" data-a="mandarJa" id="m-mandar"${envio.para.size ? '' : ' disabled'}>${mandarTxt()}</button>` };
};
mudou.mandarPara = c => { envio.para[c.checked ? 'add' : 'delete'](c.name); desenhar(); tela.querySelector(`[name="${c.name}"]`)?.focus({ preventScroll: true }); };
mudou.mandarAte = c => { if (c.validity.valid) envio.ate = c.value; };
acoes.marcarAlunos = q => { envio.para = new Set(S.alunos.filter(a => q === 'todos' || q === 'ja' && recebeu(a, envio.id)).map(a => a.id)); desenhar(); };
acoes.mandarJa = () => {
  const f = prontaDe(envio.id), para = S.alunos.filter(a => envio.para.has(a.id));
  comoLevar(para, junta => { for (const a of para) { levar(a, f, junta); a.ate = envio.ate; } envio = null; voltar(); avisar(para.length === 1 ? `Ficha mandada para ${para[0].nome}` : `Ficha mandada para ${para.length} alunos`); });
};

// ---------- na tela do aluno: usar uma pronta, ou guardar a dele como pronta
acoes.usarPronta = id => {
  const a = alunoDe(id), l = S.fichas.filter(temExercicio);
  abrir('Usar qual ficha?', `<ul class="lista">${l.map(f => `<li><button class="linha" data-f="usa" data-v="${f.id}">${marca}<span class="txt"><b>${esc(f.nome)}</b><small>${resumo(f)}</small></span><span class="fim">${ic('seta')}</span></button></li>`).join('')}</ul>`, { usa(v) {
    const f = prontaDe(v); if (!temExercicio(a)) fechar();
    comoLevar([a], junta => { levar(a, f, junta); desenhar(); avisar(junta ? 'Treinos somados à ficha' : `Ficha de ${a.nome}: ${f.nome}`); });
  } });
};
acoes.salvarPronta = id => {
  const a = alunoDe(id); if (!cabe()) return;
  pedeNome({ titulo: 'Salvar como ficha pronta', nota: 'Ela vai para a aba Fichas, e você pode mandar para outros alunos.', rotulo: 'Nome da ficha', valor: `Ficha de ${a.nome}`.slice(0, 40), botao: 'Salvar', falta: 'Escreva o nome da ficha.' }, nome => {
    const f = { id: novoId(), nome, treinos: copia(a.treinos), agenda: { ...a.agenda } }; S.fichas.push(f); a.prontas = [...new Set([...(a.prontas || []), f.id])]; desenhar(); avisar('Ficha pronta salva');
  });
};
}
