// Modelos de ficha que já vêm no aplicativo: um ponto de partida para o personal copiar e mudar. O aluno nunca vê esta lista.
{
const { EX, SEM_DIAS, esc, ic, quantos, paginas, acoes, abrir, fechar, avisar, ir, S, DIAS, juntos } = MU, { novoId } = MU.dasFichas;
// cada exercício: nome no aplicativo, séries, repetições (8-12 é faixa; f é até falhar) e descanso em segundos
const M = [
  ['iniciante', 'Iniciante, 3 dias', 'Corpo todo, com máquinas', [
    ['Treino A', [1], 'leg 3 12 60|supino-maquina 3 12 60|puxada 3 12 60|cadeira-flexora 3 12 60|elevacao 2 12 60|abdominal 3 15 45'],
    ['Treino B', [3], 'extensora 3 12 60|remada 3 12 60|voador 3 12 60|panturrilha 3 15 45|rosca 2 12 60|prancha 3 20 45'],
    ['Treino C', [5], 'goblet 3 12 60|desenvolvimento-maquina 3 12 60|remada-maquina 3 12 60|abdutora 3 15 45|polia 2 12 60|infra 3 12 45']]],
  ['abc', 'ABC', 'Empurrar, puxar e pernas', [
    ['Treino A', [1], 'supino-barra 4 8-12 90|inclinado 3 8-12 75|voador 3 12-15 60|desenvolvimento 3 8-12 75|elevacao 3 12-15 45|corda 3 10-15 60'],
    ['Treino B', [3], 'puxada 4 8-12 90|remada 3 8-12 75|serrote 3 8-12 75|face-pull 3 12-15 45|rosca-barra 3 8-12 60|martelo 3 10-12 60'],
    ['Treino C', [5], 'agachamento 4 8-12 120|leg 3 10-12 90|extensora 3 12-15 60|stiff 3 8-12 90|flexora 3 10-12 60|panturrilha 4 12-15 45']]],
  ['abcd', 'ABCD', 'Quatro dias na semana', [
    ['Treino A', [1], 'supino-barra 4 8-12 90|inclinado 3 8-12 75|crossover 3 12-15 60|polia 3 10-12 60|frances 3 10-12 60'],
    ['Treino B', [2], 'puxada 4 8-12 90|remada-supinada 3 8-12 90|remada 3 10-12 75|rosca-barra 3 8-12 60|scott 3 10-12 60'],
    ['Treino C', [4], 'agachamento 4 8-12 120|leg 3 10-12 90|extensora 3 12-15 60|stiff 3 8-12 90|cadeira-flexora 3 10-12 60|panturrilha 4 12-15 45'],
    ['Treino D', [5], 'desenvolvimento 4 8-12 90|elevacao 4 12-15 45|inverso 3 12-15 45|encolhimento 3 10-12 60|abdominal-polia 3 12-15 45|prancha 3 40 45']]],
  ['gluteo', 'Glúteos e pernas', 'Três dias, com um para o tronco', [
    ['Treino A', [1], 'pelvica 4 8-12 90|agachamento 3 8-12 90|bulgaro 3 10-12 75|abdutora 3 15-20 45|gluteo-polia 3 12-15 45'],
    ['Treino B', [3], 'puxada 3 10-12 60|supino-maquina 3 10-12 60|remada 3 10-12 60|elevacao 3 12-15 45|abdominal 3 15 45|prancha 3 30 45'],
    ['Treino C', [5], 'stiff 4 8-12 90|leg 3 10-12 90|flexora 3 10-12 60|terra-sumo 3 8-12 90|gluteo-maquina 3 12-15 45|panturrilha 3 15 45']]],
  ['casa', 'Em casa, sem aparelho', 'Só o peso do corpo', [
    ['Treino A', [1], 'livre 3 15 60|flexao-joelhos 3 10 60|ponte 3 15 45|prancha 3 20 45|polichinelo 3 30 45'],
    ['Treino B', [3], 'afundo 3 10 60|flexao-inclinada 3 10 60|super-homem 3 12 45|abdominal 3 15 45|escalador 3 20 45'],
    ['Treino C', [5], 'sumo 3 15 60|quatro-apoios 3 15 45|mergulho 3 10 60|prancha-lateral 3 20 45|inseto 3 10 45']]],
  ['tempo', 'Pouco tempo', 'Dois dias, uns 30 minutos', [
    ['Treino A', [2], 'agachamento-smith 3 10-12 60|supino-maquina 3 10-12 60|puxada 3 10-12 60|abdominal 3 15 45'],
    ['Treino B', [4], 'leg 3 10-12 60|remada-maquina 3 10-12 60|desenvolvimento-maquina 3 10-12 60|prancha 3 30 45']]],
  ['idoso', 'Idoso', 'Dois dias leves. Ajuste para o seu aluno.', [
    ['Treino A', [2], 'marcha-sentada 2 60 45|levantar-sentar 2 10 60|remada-maquina 2 12 60|supino-maquina 2 12 60|cadeira-flexora 2 12 60|inseto 2 8 45'],
    ['Treino B', [4], 'bicicleta 1 10 60|extensora 2 12 60|puxada 2 12 60|abdutora 2 12 60|levantar-sentar 2 10 60|rotacao-sentado 2 8 45']]],
  ['gestante', 'Gestante', 'Só com liberação médica. Ajuste para a sua aluna.', [
    ['Treino A', [2], 'respiracao-sentado 2 60 30|assoalho-pelvico 2 8 45|marcha-sentada 2 60 45|agachamento-bola 2 10 60|gato-camelo 2 8 45|concha 2 10 45'],
    ['Treino B', [4], 'respiracao-sentado 2 60 30|assoalho-pelvico 2 8 45|quatro-braco-perna 2 8 45|abducao-deitado 2 10 45|rotacao-sentado 2 8 45|alongamento-quadril 2 20 30']]],
  ['posparto', 'Pós-parto', 'Só com liberação médica. Ajuste para a sua aluna.', [
    ['Treino A', [2], 'respiracao-deitado 2 60 30|assoalho-pelvico 2 8 45|ponte 2 10 45|concha 2 10 45|gato-camelo 2 8 45'],
    ['Treino B', [4], 'respiracao-deitado 2 60 30|assoalho-pelvico 2 8 45|agachamento-bola 2 10 60|quatro-braco-perna 2 8 45|alongamento-quadril 2 20 30']]]
];
// uma linha para cada: para quem é e por que foi montada assim
const QUANDO = {
  iniciante: 'Para quem está começando. Três dias separados, o corpo todo em cada um.',
  abc: 'Para quem já treina. Cada dia junta os músculos que trabalham juntos.',
  abcd: 'Para quem tem quatro dias. Menos músculos por dia, mais exercícios em cada.',
  gluteo: 'Para quem quer foco em pernas. Dois dias de pernas e um de tronco.',
  casa: 'Para treinar em casa. Exercícios que só usam o peso do corpo.',
  tempo: 'Para agenda curta. Poucos exercícios grandes em dois dias.',
  idoso: 'Máquinas, apoio e equilíbrio. É só um ponto de partida.',
  gestante: 'Dois dias leves: respiração, assoalho pélvico e mobilidade. Nada deitado de costas.',
  posparto: 'Dois dias leves. Ponte e agachamento só depois das primeiras semanas.'
};
const item = txt => { const [id, s, r, d] = txt.split(' '), [de, ate] = r.split('-').map(Number); return ate ? [id, +s, de, +d, 0, 0, { a: ate }] : [id, +s, de, +d, 0]; };
const acha = id => M.find(m => m[0] === id);
// cada cópia nasce com identidade própria, para dois modelos conviverem na mesma ficha
const nova = id => {
  const m = acha(id); if (!m) return null; const agenda = { ...SEM_DIAS };
  const treinos = m[3].map(([nome, dias, l]) => { const t = { id: novoId(), nome, grupo: 'semana', itens: l.split('|').map(item) }; for (const d of dias) agenda[d] = t.id; return t; });
  return { id: novoId(), nome: m[1], treinos, agenda };
};
const marca = `<span class="foto">${ic('copiar')}</span>`;
const linhas = f => M.map(([id, nome, sub]) => `<li><button class="linha" data-${f}="verModelo" data-v="${id}">${marca}<span class="txt"><b>${nome}</b><small>${sub}</small></span><span class="fim">${ic('seta')}</span></button></li>`).join('');
const secao = () => `<section class="bloco"><h2>Modelos</h2><p class="nota">Copie e mude o que quiser.</p><ul class="lista">${linhas('a')}</ul></section>`;
// o que há dentro de uma ficha, para conferir antes de usar
const treinos = f => f.treinos.map(t => `<h3>${esc(t.nome)} <small class="fraco">${juntos(Object.keys(f.agenda).filter(d => f.agenda[d] === t.id).map(d => DIAS[d]))}</small></h3><ul class="miudos">${t.etapas ? t.etapas.map(([n, m]) => `<li><span>${esc(n)}</span><small>${m} min</small></li>`).join('') : MU.itensDe(t).map(e => `${e.junto.length > 1 && e === e.junto[0] ? `<li class="topo-junto"><b>${MU.juntoNome(e.junto)}</b><small>${MU.circTxt(e.junto)}</small></li>` : ''}<li><span>${e.nome}</span><small>${MU.serieTxtFicha(e)}</small></li>`).join('')}</ul>`).join('');
acoes.verModelo = id => {
  const m = acha(id), f = nova(id);
  abrir(m[1], `<p>${m[2]}</p><p class="nota">${QUANDO[id]}</p>${treinos(f)}<div class="base"><button class="grande" data-f="copia">Copiar para as minhas fichas</button></div>`, { copia() {
    if (S.fichas.length >= 200) return avisar('Cabem 200 fichas prontas. Apague uma antes.');
    fechar(); S.fichas.push(f); ir(`pronta:${f.id}`); avisar('Modelo copiado');
  } });
};
MU.fabrica = { nova, secao, linhas, treinos, sub: id => acha(id)[2], M };
}
