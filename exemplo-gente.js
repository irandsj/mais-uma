// A gente inventada do modo exemplo, as respostas que viriam do servidor e a faixa do alto. Só é chamado com ?exemplo=… (ver exemplo.js).
// Tudo é contado a partir de hoje, para a tela estar cheia em qualquer dia. Recarregar a página começa de novo.
{
const { S, copia, iso, zero, somaDias, minutosDe, treinoDe, EX, ic, paginas, acoes, avisar } = MU, PAPEL = window.EXEMPLO.papel;
const base = copia(S.alunos[0]), HOJE = zero(Date.now()), SEMANA = HOJE.getDay(), DIA = 864e5;
const ha = n => somaDias(HOJE, -n), nasceu = (ano, n) => { const d = ha(n); return `${ano}-${iso(d).slice(5)}`; };
const as = (n, h, m = 12) => { const d = ha(n); d.setHours(h, m, 0, 0); return n ? +d : Math.max(+HOJE + 6e4, Math.min(+d, Date.now() - 6e5)); }; // nunca no futuro

// ---------- as pessoas. dias: há quantos dias cada treino cai (0 é hoje, 7 é a semana que vem de novo); força: o quanto levanta perto da ficha modelo
const GENTE = [
  { id: 'ex-bruno', nome: 'Bruno Teles', dias: { 0: 'peito', 1: 'inteiro', 3: 'ombros', 5: 'pernas', 6: 'costas' }, hora: 18, forca: 1, desde: 68, ate: 24, cad: base.cad, avs: base.avs, pag: [18000, 10, 1], ditos: { 1: ['Na medida', 'Consegui todas as séries!', 'Mandou bem, Bruno! No próximo a gente sobe um pouco a carga.'], 3: ['Pesado', 'A última série saiu no limite.', 'É isso aí. Descansa bem hoje.'] } },
  { id: 'ex-livia', nome: 'Lívia Maia', dias: { 0: 'pernas', 2: 'costas', 4: 'inteiro' }, hoje: 1, hora: 7, forca: .6, desde: 90, ate: 31, cad: ['f', 166, '1998-03-14', 'Ganhar músculo'], av: [[84, 58.4, 70, 96, 26, 54, 19, 17, 25], [21, 59.6, 69, 97.5, 27, 55.5, 17, 15, 23]], pag: [20000, 5, 1], ditos: { 0: ['Na medida', 'Subi a carga no agachamento e deu certo!'] } },
  { id: 'ex-otavio', nome: 'Otávio Prado', dias: { 0: 'costas', 1: 'ombros', 3: 'pernas', 5: 'peito' }, hoje: 1, hora: 8, forca: 1.15, desde: 120, ate: 18, cad: ['m', 183, '1989-11-02', 'Ganhar força'], av: [[110, 88.2, 92, 103, 36, 59, 14, 23, 16], [40, 89.5, 90, 103, 37, 60.5, 12, 20, 15]], pag: [18000, 15, 1], ditos: { 1: ['Pesado', 'Senti o ombro no desenvolvimento. Parei na segunda série.'] }, dor: [1, 'desenvolvimento', 'Ombro'] },
  { id: 'ex-marina', nome: 'Marina Lopes', dias: { 0: 'inteiro', 2: 'pernas', 5: 'ombros' }, hoje: 1, hora: 9, forca: .55, desde: 45, ate: 40, cad: ['f', 161, nasceu(1996, 0), 'Perder gordura'], av: [[41, 71.3, 82, 104, 29, 59, 26, 25, 33], [9, 69.4, 79, 102, 28.5, 58, 24, 22, 31]], pag: [20000, 20, 1], ditos: { 2: ['Leve', 'Hoje foi tranquilo. Dá para aumentar?'] } },
  { id: 'ex-renan', nome: 'Renan Couto', dias: { 0: 'ombros', 2: 'peito', 4: 'costas' }, hora: 19, forca: .9, desde: 57, ate: 4, cad: ['m', 175, '2001-07-21', 'Ganhar músculo'], pag: [18000, 8, 1], ditos: {} },
  { id: 'ex-celia', nome: 'Célia Brito', dias: { 1: 'casa', 4: 'caminhada' }, hora: 8, forca: .4, desde: 75, ate: 22, cad: ['f', 158, '1962-09-30', 'Cuidar da saúde'], av: [[70, 66.8, 86, 102, 28, 53, 25, 24, 30]], ditos: { 4: ['Leve', 'Caminhei ouvindo música. Adorei!', 'Que bom, Célia! Semana que vem tem mais.'] } },
  { id: 'ex-igor', nome: 'Igor Pacheco', dias: { 2: 'peito', 4: 'pernas', 6: 'costas' }, parou: 11, hora: 20, forca: .95, desde: 80, ate: 15, cad: ['m', 179, '1993-01-17', 'Perder gordura'], pag: [18000, 12, 1], ditos: {} },
  { id: 'ex-bruna', nome: 'Bruna Rezende', dias: { 1: 'pernas', 3: 'costas', 5: 'inteiro' }, hora: 17, forca: .6, desde: 62, ate: 27, cad: ['f', 170, '1995-05-26', 'Melhorar o fôlego'], av: [[55, 63.9, 74, 99, 27, 56, 21, 19, 28], [12, 62.8, 72, 98, 27.5, 56, 19, 17, 27]], pag: [20000, 1, 0], ditos: { 3: ['Na medida', 'O treino ficou mais rápido, gostei.'] } },
  { id: 'ex-thiago', nome: 'Thiago Sena', dias: { 1: 'inteiro', 4: 'casa' }, nunca: 1, hora: 18, forca: .8, desde: 9, ate: 36, cad: ['m', 172, '1999-12-08', 'Ganhar músculo'], ditos: {} }
];
const PERSONAL = { nome: MU.PERSONAL_EXEMPLO.nome, zap: '11900000000', foto: MU.PERSONAL_EXEMPLO.foto, cref: '000000-G/SP', verificado: true, crefEstado: 'ok' }; // este CREF e este WhatsApp não existem

const treinosDe = g => copia(base.treinos).map(t => { for (const i of t.itens || []) { const p = EX[i[0]]?.passo || 1; if (i[4]) i[4] = Math.max(p, Math.round(i[4] * g.forca / p) * p); } return t; });
const agendaDe = g => { const a = { ...MU.SEM_DIAS }; for (const [n, t] of Object.entries(g.dias)) a[(SEMANA - n + 7) % 7] = t; return a; };
const mes = n => iso(new Date(HOJE.getFullYear(), HOJE.getMonth() + n, 15, 12)).slice(0, 7);
function aluno(g) {
  const c = Array.isArray(g.cad) ? { sexo: g.cad[0], altura: g.cad[1], nasc: g.cad[2], objetivo: g.cad[3] } : g.cad, a = { id: g.id, nome: g.nome, senha: String(10000001 + GENTE.indexOf(g) * 1111111), treinos: treinosDe(g), agenda: agendaDe(g), desde: iso(ha(g.desde)), ate: iso(somaDias(HOJE, g.ate)), cad: { em: 1, zap: '', ...c, email: `${g.id.slice(3)}@example.com` } };
  if (g.avs) a.avs = copia(g.avs);
  if (g.av) a.avs = g.av.map(([n, peso, cintura, quadril, bracoD, coxaD, ...d]) => ({ data: +ha(n), peso, altura: a.cad.altura, fita: { pescoco: a.cad.sexo === 'f' ? 32 : 38, cintura, quadril, bracoD, coxaD }, dobras: Object.fromEntries((a.cad.sexo === 'f' ? ['triceps', 'suprailiaca', 'coxa'] : ['peitoral', 'abdominal', 'coxa']).map((k, i) => [k, d[i]])), balanca: {}, ritmo: 2, txt: '' }));
  if (!g.nunca) a.entrou = true; // senão a tela pede para convidar quem já treina
  if (g.pag) { const [v, dia, pagou] = g.pag, ok = {}; for (const n of [-2, -1, ...(pagou ? [0] : [])]) ok[mes(n)] = Math.max(+new Date(HOJE.getFullYear(), HOJE.getMonth() + n, 1, 10), +ha(1) + n * 30 * DIA); // o deste mês já entrou, para a tela de mensalidades não abrir zerada
    a.pag = { v, dia, desde: mes(-2), ok }; }
  return { ...a, mandada: { em: +ha(g.desde), igual: 1 } };
}
// os treinos feitos, do mais novo para o mais antigo: a carga sobe devagar e um ou outro dia falta
function feitos(g, a) {
  const l = []; if (g.nunca) return l;
  for (let n = g.hoje ? 0 : 1; n <= Math.min(g.desde, 68); n++) {
    const t = a.treinos.find(x => x.id === g.dias[n % 7]); if (!t || n < (g.parou || 0) || n > 7 && (n * 7 + g.nome.length) % 11 === 0) continue;
    const ex = {}; for (const e of MU.itensDe(t)) { const kg = Math.max(0, e.combinado - (e.passo || 0) * Math.min(3, n / 16 | 0)); ex[e.id] = Array.from({ length: e.series }, (_, i) => [kg, e.reps - (i === e.series - 1 ? n % 3 : 0)]); }
    const d = n <= 7 && g.ditos[n], data = as(n, g.hora, 10 + n % 4 * 9);
    l.push({ resposta: d?.[2] || '', h: { data, id: t.id, nome: t.nome, min: minutosDe(t) + (t.itens ? n % 5 * 2 - 3 : 0), ex, ...(d ? { humor: d[0], obs: d[1] } : {}), ...(g.dor?.[0] === n ? { dor: [[g.dor[1], g.dor[2]]] } : {}) } });
  }
  return l;
}
const TODOS = GENTE.map(g => { const a = aluno(g); return { g, a, l: feitos(g, a) }; }), BRUNO = TODOS[0];
const PESOS = S.pesos.map(({ data, kg }) => ({ data, kg })), MEDIDAS = S.medidas.map(({ exemplo, ...m }) => m);

// ---------- o que o aplicativo acha guardado quando abre
const d = MU.novo(); Object.assign(d, { historico: [], pesos: [], medidas: [], aluno: null, alunos: [] });
if (PAPEL === 'personal') Object.assign(d, {
  papel: 'personal', pilha: ['alunos'], treinador: { ...PERSONAL }, alunos: TODOS.map(x => x.a), nuvem: { chave: 'exemplo', cadastro: '', email: 'caio@example.com', alunos: Object.fromEntries(GENTE.map(g => [g.id, '-'])), prontas: {}, apagar: [] },
  fichas: [{ id: 'ex-cinco', nome: 'Hipertrofia, 5 dias', treinos: copia(base.treinos), agenda: { ...MU.SEM_DIAS, 1: 'peito', 2: 'costas', 3: 'pernas', 4: 'ombros', 5: 'inteiro' } }, { id: 'ex-tres', nome: 'Começando, 3 dias', treinos: copia(base.treinos).filter(t => ['inteiro', 'casa', 'caminhada'].includes(t.id)), agenda: { ...MU.SEM_DIAS, 1: 'inteiro', 3: 'casa', 5: 'caminhada' } }]
}); else {
  const { a, l } = BRUNO, { mandada, pag, ...f } = a, ultima = l[0].h.data;
  Object.assign(d, {
    papel: 'aluno', pilha: ['inicio'], aluno: a.id, recebida: { chave: 'exemplo', senha: a.senha, id: a.id, a: 1, p: 1, passou: 0, personal: { ...PERSONAL }, aluno: f, ia: false },
    historico: l.map(x => x.h), pesos: PESOS, medidas: MEDIDAS, respostas: Object.fromEntries(l.filter(x => x.resposta).map(x => [x.h.data, { txt: x.resposta, ...(x.h.data === ultima ? { nova: true } : {}) }])),
    perfil: { nome: a.nome, objetivo: a.cad.objetivo, semCadastro: 1 }, agenda: { ...a.agenda }, ficha: { ate: a.ate }, leva: { n: 1, v: 3, tem: {}, chave: 'exemplo' }
  });
}
localStorage.setItem('mais-uma-2', JSON.stringify(d)); // aqui é só a memória do exemplo

// ---------- as respostas no lugar do servidor
const resolvidos = new Set(), chaveF = (id, data) => `${id}:${data}`, dele = id => TODOS.find(x => x.a.id === id);
const comFala = () => TODOS.flatMap(({ a, l }) => l.filter(x => x.h.obs || x.h.dor).map(x => ({ id: a.id, ...x }))).sort((x, y) => y.h.data - x.h.data);
for (const x of comFala()) if (x.resposta) resolvidos.add(chaveF(x.id, x.h.data));
const abertos = () => comFala().filter(x => !resolvidos.has(chaveF(x.id, x.h.data))), semData = ({ data, ...x }) => x;
const MEU = { verificado: true, cref: 'ok', motivo: '' };
const ROTAS = {
  ultimos: () => ({ ok: true, ...MEU, novos: abertos().length, anam: {}, entrou: GENTE.filter(g => !g.nunca).map(g => g.id),
    ultimos: Object.fromEntries(TODOS.filter(x => x.l.length).map(x => [x.a.id, x.l[0].h.data])), semana: Object.fromEntries(TODOS.map(x => [x.a.id, x.l.map(y => y.h.data).filter(t => Date.now() - t < 8 * DIA)]).filter(x => x[1].length)),
    dor: Object.fromEntries(TODOS.flatMap(x => x.l.filter(y => y.h.dor).slice(0, 1).map(y => [x.a.id, [y.h.data, y.h.dor]]))) }),
  feitos({ id, antes }) { const x = dele(id), b = x === BRUNO; return { feitos: antes || !x ? [] : x.l.map(y => [y.h.data, semData(y.h), ...(y.resposta ? [y.resposta] : [])]), pesos: b ? PESOS.map(p => [p.data, { kg: p.kg }]) : [], medidas: b ? MEDIDAS.map(m => [m.data, semData(m)]) : [], antigas: [], mais: false }; },
  feedbacks: ({ resolvidos: r, antes }) => ({ n: Date.now(), novos: abertos().length, mais: false, itens: antes ? [] : (r ? comFala().filter(x => resolvidos.has(chaveF(x.id, x.h.data))) : abertos()).map(x => [x.id, x.h.data, semData(x.h), x.resposta]) }),
  resolver({ itens = [], abrir = [], todos }) { const foram = todos ? abertos().map(x => [x.id, x.h.data]) : []; for (const x of [...itens, ...foram]) resolvidos.add(chaveF(...x)); for (const x of abrir) resolvidos.delete(chaveF(...x)); return { ok: true, foram, novos: abertos().length }; },
  responder({ id, data, txt }) { const x = dele(id)?.l.find(y => y.h.data === data); if (x) { x.resposta = txt; resolvidos.add(chaveF(id, data)); } return { ok: true, novos: abertos().length }; },
  personal: () => ({ ok: true, ...MEU, marca: true }), carteira: () => ({ ok: true, ...MEU }), cref: () => ({ erro: 'cref' }),
  aluno: ({ id }) => ({ ok: true, senha: dele(id)?.a.senha || '10000000' }), pronta: () => ({ ok: true }), fim: () => ({ ok: true }), apagar: () => ({ ok: true }),
  ficha: ({ a, p }) => ({ a, p, n: MU.S.leva?.n || 1, ia: false }), registros: ({ n }) => ({ registros: [], n: n || 1, mais: false }), levar: () => ({ ok: true }),
  estudio: () => ({ estudio: null }),
  ajuda: () => ({ assunto: 'aplicativo', resposta: 'Isto é um exemplo. No aplicativo de verdade, o assistente responde a sua pergunta aqui.' }),
  ia: () => ({ txt: 'Isto é um exemplo. No aplicativo de verdade, a análise sai das medidas e dos treinos do aluno, e só você vê.', recado: 'Isto é um exemplo de recado. Você lê, muda o que quiser e só então manda.' })
};
window.EXEMPLO.responde = (rota, dados) => { const r = ROTAS[rota]?.(dados); if (!r) setTimeout(() => avisar('Isso não funciona no exemplo'), 60); return r; };

// ---------- a faixa do alto: diz que é exemplo, troca de lado e sai. Trocar e sair abrem a página de novo, e assim nada do exemplo sobra
const app = document.getElementById('app'), sair = () => location.replace(location.pathname), faixa = document.createElement('div'); faixa.id = 'exemplo'; faixa.setAttribute('role', 'region'); faixa.setAttribute('aria-label', 'Modo exemplo');
faixa.innerHTML = `<b>Exemplo</b><span>${[['personal', 'Personal'], ['aluno', 'Aluno']].map(([v, t]) => `<button data-a="exemplo" data-v="${v}" aria-pressed="${v === PAPEL}">${t}</button>`).join('')}</span><button data-a="sairDoExemplo">${ic('x')}Sair</button>`;
app.prepend(faixa); app.dataset.exemplo = '1';
acoes.exemplo = v => { if (v !== PAPEL) location.replace(`?exemplo=${v}`); };
acoes.sairDoExemplo = acoes.sair = sair;
paginas.comeco = () => { sair(); return { titulo: '', html: '' }; }; // apagou a conta inventada: volta para a de verdade
const antes = window.voltarTela; window.voltarTela = () => { const fica = antes(); if (!fica) sair(); return true; }; // o voltar do Android, na primeira tela, sai do exemplo e não do aplicativo
// conversa no WhatsApp: a gente daqui não existe, então o link não abre
addEventListener('click', e => { if (!e.target.closest?.('a[href^="http"]')) return; e.preventDefault(); avisar('No exemplo, nada é enviado'); }, true);
}
