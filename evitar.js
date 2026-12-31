// ---------- exercícios que o personal quer evitar com um aluno. Só ele vê; o aplicativo avisa, quem decide é ele
{
const { S, EX, $, esc, ic, quantos, dado, alunoDe, guardar, avisar, paginas, acoes, mudou, abrir, fechar, foto, minuscula } = MU;
const limpa = v => v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const lista = a => (a?.evita || []).filter(id => EX[id]), evita = (a, id) => !!a?.evita?.includes(id);
const naFicha = a => { const l = new Set(lista(a)); return l.size ? [...new Set((a.treinos || []).flatMap(t => (t.itens || []).map(i => i[0])).filter(id => l.has(id)))] : []; };
const total = a => { const n = lista(a).length; return n ? quantos(n, 'exercício', 'exercícios') : 'Nenhum'; };
let busca = '';
const linhas = a => { // os marcados primeiro, para ele ver o que já escolheu; depois, só o que a busca achar ou tudo por ordem
  const b = limpa(busca.trim()), tem = new Set(lista(a)), l = Object.keys(EX).filter(id => !EX[id].fora && (!b || limpa(`${EX[id].nome} ${EX[id].apar} ${EX[id].mus.concat(EX[id].mus2 || []).map(m => window.MUSCULOS[m]?.nome || MU.MUS?.[m] || m).join(' ')} ${EX[id].busca || ''}`).includes(b)))
    .sort((x, y) => tem.has(y) - tem.has(x) || EX[x].nome.localeCompare(EX[y].nome));
  return l.map(id => `<li class="marcar"><label class="linha">${foto(EX[id].mus, EX[id].mus2)}<span class="txt"><b>${EX[id].nome}</b><small>${EX[id].apar}</small></span><input type="checkbox" data-c="evitar" name="${id}"${tem.has(id) ? ' checked' : ''}></label></li>`).join('') || '<li class="nota">Nada encontrado.</li>';
};
// atalhos para marcar de uma vez os de um movimento. Só marcam; quem escolhe o que evitar é o personal
const MOVIMENTOS = Object.entries({
  'Agachar': 'agachamento livre goblet agachamento-frontal hack agachamento-smith sumo bulgaro afundo passada subida parede agachamento-bola levantar-sentar leg burpee',
  'Impacto': 'polichinelo burpee corda-pular esteira escalador',
  'Acima da cabeça': 'desenvolvimento desenvolvimento-barra desenvolvimento-maquina arnold frances frances-polia pullover puxada puxada-triangulo puxada-supinada pulldown barra-fixa graviton pernas-barra polichinelo burpee roda super-homem inseto quatro-braco-perna',
  'Peso na coluna': 'agachamento agachamento-frontal agachamento-smith hack terra terra-sumo romeno stiff stiff-halteres stiff-unilateral bom-dia remada remada-supinada remada-halteres cavalinho desenvolvimento-barra desenvolvimento arnold encolhimento-barra encolhimento remada-alta inverso lombar-banco goblet sumo bulgaro afundo passada',
  'Barriga para baixo': 'flexora super-homem prancha flexao flexao-joelhos flexao-inclinada flexao-fechada lombar-banco escalador roda burpee gluteo-maquina',
  'Deitado de costas': 'supino supino-barra supino-fechado supino-smith declinado crucifixo pullover testa abdominal infra pernas obliquo bicicleta-solo remador inseto ponte ponte-unilateral respiracao-deitado'
}).map(([n, l]) => [n, l.split(' ').filter(id => EX[id] && !EX[id].fora)]);
const todos = (a, l) => l.every(id => evita(a, id));
const atalhos = a => MOVIMENTOS.map(([n, l], i) => `<button data-a="evitarMov" data-v="${i}" aria-pressed="${todos(a, l)}">${n}</button>`).join('');
const poeAtalhos = a => { $('v-mov').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', todos(a, MOVIMENTOS[i][1]))); };
acoes.evitarMov = i => {
  const a = alunoDe(MU.topo().split(':')[1]); if (!a) return; const [, ids] = MOVIMENTOS[+i], l = new Set(lista(a)), tira = todos(a, ids);
  for (const id of ids) if (tira) l.delete(id); else l.add(id);
  if (l.size) a.evita = [...l]; else delete a.evita; guardar(); repinta(a);
};
const repinta = a => { poeAtalhos(a); $('v-total').textContent = total(a); $('v-salva').hidden = !lista(a).length; $('v-lista').innerHTML = linhas(a); };
// Minhas listas: marcações que o personal guardou com um nome, para usar em outro aluno. Vão com a conta para outro celular; o app não sugere nenhuma
const minhas = () => S.listasEvitar || [];
const blocoListas = () => minhas().length ? `<p class="rotulo">Minhas listas</p><div class="escolhas" role="group" aria-label="Minhas listas">${minhas().map((x, i) => `<button data-a="usaLista" data-v="${i}">${esc(x.nome)}</button>`).join('')}</div><button class="link so" data-a="editaListas">Apagar uma lista</button>` : '';
// soma ao que já está marcado: nunca desmarca o que era deste aluno
function usa(id, i, depois) {
  const a = alunoDe(id), x = minhas()[i]; if (!a || !x) return;
  const antes = a.evita, novos = x.l.filter(e => EX[e] && !evita(a, e));
  if (!novos.length) return avisar('Já estavam marcados');
  a.evita = [...(a.evita || []), ...novos]; guardar(); depois(a);
  avisar(`${quantos(novos.length, 'exercício marcado', 'exercícios marcados')}${MU.primeiro(a) ? ` para ${MU.primeiro(a)}` : ''}`, false, ['Desfazer', () => { const q = alunoDe(id); if (!q) return; if (antes) q.evita = antes; else delete q.evita; guardar(); depois(q); }]);
}
const naTela = a => { if (MU.topo() === `evitar:${a.id}`) repinta(a); };
acoes.usaLista = i => usa(MU.topo().split(':')[1], +i, naTela);
acoes.listasDe = id => {
  const a = alunoDe(id); if (!a) return;
  abrir(`Evitar com ${esc(MU.primeiro(a) || a.nome)}`, `<p class="nota">Marca os exercícios da lista. O que já estava marcado continua.</p><ul class="lista">${minhas().map((x, i) => `<li><button class="linha" data-f="usa" data-v="${i}"><span class="txt"><b>${esc(x.nome)}</b><small>${quantos(x.l.length, 'exercício', 'exercícios')}</small></span></button></li>`).join('')}</ul><button class="link so" data-f="ver">Ver os marcados</button>`,
    { usa(i) { fechar(); usa(id, +i, naTela); }, ver() { fechar(); MU.ir(`evitar:${id}`); } });
};
acoes.salvaLista = () => {
  const a = alunoDe(MU.topo().split(':')[1]); if (!a || !lista(a).length) return;
  abrir('Salvar lista', `<label class="campo">Nome<input id="ls-nome" maxlength="40" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Ex.: joelho"></label><p id="ls-erro" class="recado" role="alert"></p><button class="grande" data-f="salvar">Salvar</button>`, { salvar() {
    const nome = $('ls-nome').value.trim(); if (!nome) { $('ls-erro').textContent = 'Escreva o nome.'; return; }
    const outras = minhas().filter(x => limpa(x.nome) !== limpa(nome)); if (outras.length >= 20) { $('ls-erro').textContent = 'Já são 20 listas. Apague uma.'; return; }
    S.listasEvitar = [...outras, { nome, l: lista(a) }]; guardar(); fechar(); $('v-minhas').innerHTML = blocoListas(); avisar('Lista salva');
  } });
};
acoes.editaListas = () => {
  const poe = l => { S.listasEvitar = l; guardar(); if ($('v-minhas')) $('v-minhas').innerHTML = blocoListas(); };
  abrir('Apagar uma lista', `<ul class="lista">${minhas().map((x, i) => `<li class="cuidar"><span class="linha"><span class="txt"><b>${esc(x.nome)}</b><small>${quantos(x.l.length, 'exercício', 'exercícios')}</small></span></span><button class="link perigo" data-f="apaga" data-v="${i}" aria-label="Apagar ${esc(x.nome)}">Apagar</button></li>`).join('')}</ul>`, { apaga(i) {
    const antes = minhas(); fechar(); poe(antes.filter((_, k) => k !== +i)); avisar('Lista apagada', false, ['Desfazer', () => poe(antes)]);
  } });
};
paginas.evitar = id => {
  const a = alunoDe(id); if (!a) return null; busca = '';
  return { titulo: 'Evitar', html: `<section class="bloco"><p class="nota">Marque o que ${esc(MU.primeiro(a))} não deve fazer. O aluno não vê a lista, só o aviso se um deles estiver na ficha.</p>
    <ul class="lista"><li><label class="linha">${ic('cadeado')}<span class="txt"><b>Travar na ficha</b><small>Sem isso, o app só avisa</small></span><input type="checkbox" role="switch" data-c="evitarTrava"${a.barra ? ' checked' : ''}></label></li></ul>
    <div id="v-minhas">${blocoListas()}</div>
    <div class="escolhas movimentos" id="v-mov" role="group" aria-label="Marcar por movimento">${atalhos(a)}</div>
    <label class="busca">${ic('busca')}<span class="oculto">Procurar exercício</span><input id="v-busca" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Nome ou músculo"></label><p class="nota" id="v-total" role="status">${total(a)}</p><button class="link so" id="v-salva" data-a="salvaLista"${lista(a).length ? '' : ' hidden'}>Salvar como lista</button><ul class="lista" id="v-lista">${linhas(a)}</ul></section>`,
    rodape: '<button class="grande" data-a="voltar">Pronto</button>', depois() { $('v-busca').addEventListener('input', ev => { busca = ev.target.value; $('v-lista').innerHTML = linhas(a); }); } };
};
mudou.evitarTrava = c => { const a = alunoDe(MU.topo().split(':')[1]); if (!a) return; if (c.checked) a.barra = 1; else delete a.barra; guardar(); };
mudou.evitar = c => {
  const a = alunoDe(MU.topo().split(':')[1]); if (!a) return; const l = new Set(lista(a)); if (c.checked) l.add(c.name); else l.delete(c.name);
  if (l.size) a.evita = [...l]; else delete a.evita; guardar(); $('v-total').textContent = total(a); $('v-salva').hidden = !l.size; poeAtalhos(a);
};
// antes de pôr na ficha um que ele marcou para evitar: pergunta, sem proibir
const pergunta = (a, ids, sim, botao = 'Colocar assim mesmo', sem) => a.barra ? abrir(`Travado com ${esc(MU.primeiro(a))}`, `<p><b>${ids.map(id => EX[id].nome).join(', ')}</b>: você travou, não entra na ficha.</p>${sem === undefined ? '' : MU.cad.confira(a)}<div class="base">${sem ? `<button class="grande" data-f="sem">Colocar sem ${ids.length > 1 ? 'eles' : 'ele'}</button><button class="link so" data-f="fechar">Não colocar</button>` : '<button class="grande" data-f="fechar">Entendi</button>'}</div>`, { sem() { fechar(); sem(); } }) : abrir(`Evitar com ${esc(MU.primeiro(a))}`, `<p>Você marcou para evitar: <b>${ids.map(id => EX[id].nome).join(', ')}</b>.</p>${sem === undefined ? '' : MU.cad.confira(a)}<div class="base">${sem ? `<button class="grande" data-f="sem">Colocar sem ${ids.length > 1 ? 'eles' : 'ele'}</button><button class="contorno" data-f="sim">${botao}</button><button class="link so" data-f="fechar">Não colocar</button>` : `<button class="contorno" data-f="sim">${botao}</button><button class="grande" data-f="fechar">Não colocar</button>`}</div>`, { sim() { fechar(); sim(); }, sem() { fechar(); sem(); } });
// a ficha sem os marcados: treino que fica vazio não entra; alternados, circuito e reserva continuam certos. null: não sobrou nada
const semEles = (a, f) => {
  const nao = new Set(lista(a)), treinos = MU.copia(f.treinos).flatMap(t => {
    if (!t.itens?.length) return [t];
    for (const i of t.itens) if (nao.has(i[6]?.t)) delete i[6].t;
    const b = MU.blocosDe(t.itens).map(g => g.filter(i => !nao.has(i[0]))).filter(g => g.length); if (!b.length) return [];
    t.itens = MU.seguidos(b); return [t];
  });
  if (!treinos.some(t => (t.itens || t.etapas)?.length)) return null;
  const tem = new Set(treinos.map(t => t.id)); let n = 0;
  for (const t of treinos) if (t.grupo === 'semana') { if (/^Treino [A-Z]$/.test(t.nome) && treinos.length < f.treinos.length) t.nome = `Treino ${String.fromCharCode(65 + n)}`; n++; }
  return { ...f, treinos, agenda: Object.fromEntries(Object.entries(f.agenda).map(([d, t]) => [d, tem.has(t) ? t : ''])) };
};
MU.evitar = { lista, evita, naFicha, pergunta, semEles, entrada: a => [`evitar:${a.id}`, 'alerta', 'Evitar', dado('', lista(a).length || 'Nenhum'), lista(a).length ? `evitar ${lista(a).map(id => minuscula(EX[id].nome)).join(', ')}` : 'nenhum exercício'], aviso: () => dado('alerta', 'Evitar', 'ruim') };
}
