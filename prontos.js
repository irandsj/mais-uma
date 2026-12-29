// As imagens prontas: cada uma é um conjunto de escolhas. Tocou, usou; depois dá para mexer em tudo.
// Poucas e boas: para o resto existem os widgets. Só diz o que muda do ponto de partida, e o que o aluno mandou tirar fica de fora em todas.
{
// um widget no lugar: tipo, onde (0 a 1, medido no story), jeito e tamanho; no formato mais baixo tudo encolhe junto
const p = (t, fx, fy, s, e = 1, r = 0, mais) => ({ t, fx, fy, s, e, r, ...mais });
MU.PRONTOS = {
  foto: [
    ['classico', 'Clássico', { modelo: 'rodape' }],
    ['mosaico', 'Mosaico', { modelo: 'livre', soltas: [p('quilos', .276, .669, 1, 1.12), p('anel', .724, .669, 3, 1.067), p('semana', .5, .867, 3, 1.165)] }],
    ['numero', 'Só o número', { modelo: 'quilos' }],
    ['rasgado', 'Papel rasgado', { modelo: 'rasgado' }],
    ['vidro', 'Vidro', { modelo: 'vidro' }],
    ['etiquetas', 'Etiquetas', { modelo: 'blocos' }],
    ['equivale', 'Peso de quê?', { modelo: 'equivale' }],
    ['capa', 'Capa', { modelo: 'capa', letra: 'classica' }],
    ['polaroid', 'Polaroid', { modelo: 'polaroid', letra: 'maquina' }],
    ['assina', 'Assinatura', { modelo: 'assinatura', letra: 'classica' }],
    ['boneco', 'Com boneco', { modelo: 'figurinha', pose: 'em-pe', comFoto: true }],
    ['limpa', 'Só a foto', { modelo: 'livre' }],
  ],
  sem: [
    ['boneco', 'Boneco', { modelo: 'rodape' }],
    ['mosaico', 'Mosaico', { modelo: 'livre', pose: '', fundo: 'claro', soltas: [p('quilos', .276, .244, 1, 1.12), p('anel', .724, .244, 0, 1.067), p('semana', .5, .442, 2, 1.165), p('cargas', .5, .698, 0, 1.456)] }],
    ['sol', 'Sol', { modelo: 'sol', fundo: 'escuro' }],
    ['ficha', 'Ficha técnica', { modelo: 'ficha', fundo: 'escuro' }],
    ['serie', 'Série', { modelo: 'serie', pose: 'treino' }],
    ['medalha', 'Medalha', { modelo: 'medalha', pose: '', letra: 'estreita', fundo: 'escuro' }],
    ['retro', 'Anos 70', { modelo: 'retro', fundo: 'claro' }],
    ['mes', 'Mês', { modelo: 'mes', pose: '' }],
    ['subida', 'Evolução', { modelo: 'subida', pose: '', fundo: 'escuro' }],
    ['figurinha', 'Figurinha', { modelo: 'figurinha', fundo: 'nada' }],
    ['vazio', 'Em branco', { modelo: 'livre', pose: '' }],
  ],
};
}
