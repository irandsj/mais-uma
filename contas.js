// As contas da avaliação física. O servidor usa este mesmo arquivo, para o aplicativo e o resumo da IA nunca discordarem.
// Tudo aqui é estimativa: cada resultado diz por qual método saiu.
{
const MU = globalThis.MU ??= {};
// o que se mede, na ordem em que aparece na tela
const FITA = { pescoco: 'Pescoço', ombro: 'Ombros', torax: 'Tórax', cintura: 'Cintura', abdomen: 'Abdômen', quadril: 'Quadril', bracoD: 'Braço direito', bracoE: 'Braço esquerdo', antebracoD: 'Antebraço direito', antebracoE: 'Antebraço esquerdo', coxaD: 'Coxa direita', coxaE: 'Coxa esquerda', pantD: 'Panturrilha direita', pantE: 'Panturrilha esquerda' };
const DOBRAS = { peitoral: 'Peitoral', axilar: 'Axilar média', triceps: 'Tríceps', subescapular: 'Subescapular', abdominal: 'Abdominal', suprailiaca: 'Suprailíaca', coxa: 'Coxa' };
const BALANCA = { gordura: ['Gordura', '%', 1, 75], musculo: ['Massa muscular', 'kg', 1, 150], agua: ['Água', '%', 10, 85], visceral: ['Gordura visceral', 'nível', 0.5, 60], ossea: ['Massa óssea', 'kg', 0.3, 10], tmb: ['Metabolismo', 'kcal', 400, 6000], idade: ['Idade metabólica', 'anos', 5, 120] };
const TRES = { m: ['peitoral', 'abdominal', 'coxa'], f: ['triceps', 'suprailiaca', 'coxa'] };
const RITMO = [['Quase parado', 1.2], ['Treino leve, 1 a 3 dias', 1.375], ['Treino moderado, 3 a 5 dias', 1.55], ['Treino forte, 6 a 7 dias', 1.725], ['Treino pesado todo dia', 1.9]];

const idade = (nasc, em = Date.now()) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(nasc || '')) return 0;
  const [a, m, d] = nasc.split('-').map(Number), h = new Date(em); let n = h.getFullYear() - a; if (h.getMonth() + 1 < m || h.getMonth() + 1 === m && h.getDate() < d) n--; return n > 0 && n < 121 ? n : 0;
};
const siri = densidade => 495 / densidade - 450;
const crivel = g => Number.isFinite(g) && g >= 2 && g <= 70 ? g : 0; // fora disso alguma medida foi digitada errado
const soma = (o, l) => l.every(k => o?.[k] > 0) ? l.reduce((s, k) => s + o[k], 0) : 0;
// Jackson e Pollock, 7 e 3 dobras, com a equação de Siri
const dobras7 = (d, sexo, anos) => { const s = soma(d, Object.keys(DOBRAS)); return !s || !anos || !sexo ? 0 : crivel(siri(sexo === 'm' ? 1.112 - .00043499 * s + .00000055 * s * s - .00028826 * anos : 1.097 - .00046971 * s + .00000056 * s * s - .00012828 * anos)); };
const dobras3 = (d, sexo, anos) => { const s = sexo && soma(d, TRES[sexo]); return !s || !anos ? 0 : crivel(siri(sexo === 'm' ? 1.10938 - .0008267 * s + .0000016 * s * s - .0002574 * anos : 1.0994921 - .0009929 * s + .0000023 * s * s - .0001392 * anos)); };
// Marinha dos Estados Unidos, só com a fita. No homem vale a volta na altura do umbigo; na mulher, a cintura e o quadril
function fita(c, sexo, altura) {
  if (!c || !sexo || !altura || !c.pescoco) return 0; const volta = sexo === 'm' ? (c.abdomen || c.cintura || 0) - c.pescoco : c.cintura && c.quadril ? c.cintura + c.quadril - c.pescoco : 0; if (volta <= 0) return 0;
  return crivel(siri(sexo === 'm' ? 1.0324 - .19077 * Math.log10(volta) + .15456 * Math.log10(altura) : 1.29579 - .35004 * Math.log10(volta) + .221 * Math.log10(altura)));
}
const faixa = (v, l) => { const i = l.findIndex(([ate]) => v < ate); return l[i < 0 ? l.length - 1 : i].slice(1); };
const INF = Infinity;
// tom: 'bom', 'olho' (vale acompanhar) ou '' (só informação)
const doImc = (v, anos) => anos >= 60 ? faixa(v, [[22.0001, 'Baixo peso', 'olho'], [27, 'Adequado', 'bom'], [INF, 'Sobrepeso', 'olho']]) : anos && anos < 20 ? ['Use a curva da idade', ''] : faixa(v, [[18.5, 'Baixo peso', 'olho'], [25, 'Adequado', 'bom'], [30, 'Sobrepeso', 'olho'], [35, 'Obesidade grau 1', 'olho'], [40, 'Obesidade grau 2', 'olho'], [INF, 'Obesidade grau 3', 'olho']]);
const daGordura = (v, sexo) => faixa(v, sexo === 'm' ? [[6, 'Muito baixa', 'olho'], [14, 'De atleta', 'bom'], [18, 'Boa forma', 'bom'], [25, 'Na média', ''], [INF, 'Acima da média', 'olho']] : [[14, 'Muito baixa', 'olho'], [21, 'De atleta', 'bom'], [25, 'Boa forma', 'bom'], [32, 'Na média', ''], [INF, 'Acima da média', 'olho']]);

// de uma avaliação e do cadastro saem todos os números que dá para calcular. O que falta fica de fora
function analisar(av, cad = {}) {
  const sexo = cad.sexo, anos = idade(cad.nasc, av.data), altura = av.altura || cad.altura || 0, m = altura / 100, kg = av.peso || 0, c = av.fita || {}, d = av.dobras || {}, b = av.balanca || {}, r = { anos, altura, kg };
  if (kg && m) { r.imc = kg / (m * m); r.imcTxt = doImc(r.imc, anos); if (!(anos && anos < 20)) r.pesoBom = (anos >= 60 ? [22, 27] : [18.5, 24.9]).map(x => x * m * m); }
  r.metodos = [['Dobras (7)', dobras7(d, sexo, anos)], ['Dobras (3)', dobras3(d, sexo, anos)], ['Balança', crivel(b.gordura)], ['Fita métrica', fita(c, sexo, altura)]].filter(x => x[1]);
  if (r.metodos.length) {
    [r.metodo, r.gordura] = r.metodos[0]; if (sexo) r.gorduraTxt = daGordura(r.gordura, sexo);
    if (kg) { r.gorda = kg * r.gordura / 100; r.magra = kg - r.gorda; if (m) r.ffmi = r.magra / (m * m); if (av.meta && av.meta < 60) r.pesoMeta = r.magra / (1 - av.meta / 100); }
  }
  if (b.tmb) [r.tmb, r.tmbDe] = [b.tmb, 'Balança'];
  else if (r.magra) [r.tmb, r.tmbDe] = [370 + 21.6 * r.magra, 'Katch-McArdle'];
  else if (kg && altura && anos && sexo) [r.tmb, r.tmbDe] = [10 * kg + 6.25 * altura - 5 * anos + (sexo === 'm' ? 5 : -161), 'Mifflin-St Jeor'];
  if (r.tmb && RITMO[av.ritmo]) r.gasto = r.tmb * RITMO[av.ritmo][1];
  if (c.cintura && c.quadril) { r.rcq = c.cintura / c.quadril; if (sexo) r.rcqTxt = r.rcq >= (sexo === 'm' ? .9 : .85) ? ['Risco aumentado', 'olho'] : ['Dentro do esperado', 'bom']; }
  if (c.cintura && altura) { r.rce = c.cintura / altura; r.rceTxt = r.rce >= .5 ? ['Risco aumentado', 'olho'] : ['Dentro do esperado', 'bom']; }
  if (c.bracoD && d.triceps) r.musculoBraco = c.bracoD - Math.PI * d.triceps / 10;
  r.lados = [['Braço', 'bracoD', 'bracoE'], ['Antebraço', 'antebracoD', 'antebracoE'], ['Coxa', 'coxaD', 'coxaE'], ['Panturrilha', 'pantD', 'pantE']].filter(([, x, y]) => c[x] && c[y]).map(([n, x, y]) => [n, c[x] - c[y]]);
  if (anos) { r.fcMax = 208 - .7 * anos; r.zonas = [['Bem leve', .5, .6], ['Leve', .6, .7], ['Moderado', .7, .8], ['Forte', .8, .9], ['Máximo', .9, 1]].map(([n, x, y]) => [n, Math.round(r.fcMax * x), Math.round(r.fcMax * y)]); }
  return r;
}
// o CREF como a pessoa digitar ("cref 12345 g sp", "012345-G/SP") vira sempre 012345-G/SP. Vazio quando não dá para entender
const UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
const cref = v => {
  const m = String(v ?? '').toUpperCase().trim().match(/^(?:CREF\s*:?\s*(?:\d{1,2}(?=[\s/-]))?[\s/-]*([A-Z]{2})?[\s/:-]*)?(\d{1,3}\.?\d{0,3})[\s/-]*([GP])[\s/-]*(S?)[\s/-]*([A-Z]{2})?$/), uf = m && (m[5] || m[1]);
  return UFS.includes(uf) && +m[2].replace('.', '') ? `${m[2].replace('.', '').padStart(6, '0')}-${m[3]}${m[4]}/${uf}` : '';
};
const crefTemBusca = c => /\/(GO|TO|BA)$/.test(c); // os estados que o servidor consulta sozinho (servidor/src/conselho.js)
MU.contas = { cref, crefTemBusca, FITA, DOBRAS, BALANCA, TRES, RITMO, idade, analisar };
}
// ---------- o protocolo que o personal escolheu manda na conta. Fica aqui para o resumo da IA, no servidor, seguir igual
{ const C = MU.contas; if (!C.GUEDES) {
  const antes = C.analisar, NOME = { p7: 'Dobras (7)', p3: 'Dobras (3)', g3: 'Guedes (3)', bio: 'Balança' };
  C.GUEDES = { m: ['triceps', 'suprailiaca', 'abdominal'], f: ['subescapular', 'suprailiaca', 'coxa'] };
  C.analisar = (av, cad = {}) => {
    const r = antes(av, cad), l = av.protocolo === 'g3' && C.GUEDES[cad.sexo];
    if (l && l.every(k => av.dobras?.[k] > 0)) { // Guedes (1985): densidade pelo logaritmo da soma das 3 dobras, e Siri
      const [a, b] = cad.sexo === 'm' ? [1.1714, .0671] : [1.1665, .0706], g = 495 / (a - b * Math.log10(l.reduce((s, k) => s + av.dobras[k], 0))) - 450; if (g >= 2 && g <= 70) r.metodos.push(['Guedes (3)', g]);
    }
    const m = r.metodos.find(m => m[0] === NOME[av.protocolo]);
    if (m && r.metodo !== m[0]) { // o que depende da gordura sai de novo, com a do método escolhido
      const t = antes({ ...av, dobras: {}, balanca: { ...av.balanca, gordura: m[1] } }, cad); for (const k of ['gordura', 'gorduraTxt', 'gorda', 'magra', 'ffmi', 'pesoMeta', 'tmb', 'tmbDe', 'gasto']) r[k] = t[k];
      r.metodo = m[0]; r.metodos = [m, ...r.metodos.filter(x => x !== m)];
    }
    return r;
  };
} }

// cargas antigas (anotadas pelo aluno em Evolução): valem de "última vez" enquanto não há treino daquele exercício. Só no aplicativo: o servidor não tem MU.anterior
if (globalThis.MU?.anterior) {
  const MU = globalThis.MU, { anterior, ultimaVez } = MU, velha = id => (MU.S.perfil.antigas || []).filter(x => x.ex === id).sort((a, b) => b.data - a.data)[0];
  MU.anterior = (id, i) => anterior(id, i) || (v => v && [v.kg, v.reps])(velha(id));
  MU.ultimaVez = id => ultimaVez(id) || (v => v && [[v.kg, v.reps]])(velha(id));
}
