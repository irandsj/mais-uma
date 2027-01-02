// Conquistas: marcos do que a pessoa já fez, tirados do histórico. Só conta o que foi feito, sem opinar no treino
{
const { S, EX, acoes, abrir, ic, iso, somaDias, zero } = MU;
const passos = { treinos: [1, 10, 25, 50, 100, 200, 365], semanas: [2, 4, 8, 12, 26, 52], cheias: [1, 4, 12, 26, 52], cargas: [1, 5, 10, 20] };
const ICONE = { treinos: 'halter', semanas: 'fogo', cheias: 'calendario', cargas: 'sobe' };
const NOME = { treinos: n => n === 1 ? 'Primeiro treino' : `${n} treinos`, semanas: n => `${n} semanas seguidas`, cheias: n => n === 1 ? 'Semana completa' : `${n} semanas completas`, cargas: n => n === 1 ? 'Primeira carga maior' : `${n} cargas maiores` };
const segunda = t => { const d = zero(t); return iso(somaDias(d, -((d.getDay() + 6) % 7))); };
// quantos de cada um a pessoa já tem. l: do mais novo para o mais velho
function valores(l) {
  const treino = l.filter(h => !/^atv-/.test(h.id)), semana = {}, primeira = {}, subiu = new Set();
  for (const h of l) semana[segunda(h.data)] ||= new Set();
  for (const h of treino) if (!h.falta) semana[segunda(h.data)].add(iso(h.data));
  const chaves = Object.keys(semana).sort(); let maior = 0, vez = 0, antes = '';
  for (const k of chaves) { vez = antes && iso(somaDias(new Date(`${antes}T12:00`), 7)) === k ? vez + 1 : 1; maior = Math.max(maior, vez); antes = k; }
  const naSemana = Object.values(S.agenda).filter(Boolean).length;
  for (const h of [...treino].reverse()) for (const id in h.ex || {}) { if (!EX[id] || EX[id].tipo === 'corpo') continue; const m = Math.max(0, ...h.ex[id].filter(Boolean).map(s => s[0])); if (!m) continue; if (primeira[id] === undefined) primeira[id] = m; else if (m > primeira[id]) subiu.add(id); }
  return { treinos: treino.length, semanas: maior, cheias: naSemana > 1 ? Object.values(semana).filter(s => s.size >= naSemana).length : 0, cargas: subiu.size };
}
const jaTem = (k, v) => passos[k].filter(n => v >= n), proxima = (k, v) => passos[k].find(n => v < n);
const selo = (k, tem) => `<span class="medalha${tem ? ' tem' : ''}">${ic(ICONE[k], k === 'semanas' ? 'cheio' : '')}</span>`;
MU.conquistas = {
  // a fileira da Evolução: a maior de cada tipo, ou a primeira que falta, apagada
  fileira() {
    const v = valores(MU.feitos());
    return `<button class="quadro-evo conquistas" data-a="conquistas" aria-label="Conquistas: ${Object.keys(passos).flatMap(k => jaTem(k, v[k]).slice(-1).map(NOME[k])).join(', ') || 'nenhuma ainda'}. Ver todas"><span class="nome-quadro">Conquistas</span><span class="medalhas" aria-hidden="true">${Object.keys(passos).map(k => { const t = jaTem(k, v[k]).at(-1); return `<span>${selo(k, t)}<small>${NOME[k](t || passos[k][0])}</small></span>`; }).join('')}</span></button>`;
  },
  // na tela inicial: o marco mais perto de chegar
  falta() {
    const v = valores(MU.feitos()), [k, n] = Object.keys(passos).map(k => [k, proxima(k, v[k])]).filter(x => x[1] && (x[0] === 'treinos' || v[x[0]])).sort((a, b) => v[b[0]] / b[1] - v[a[0]] / a[1])[0] || []; if (!k) return '';
    return `<button class="falta-pouco" data-a="conquistas" aria-label="Próxima conquista: ${NOME[k](n)}. Você tem ${v[k]} de ${n}">${selo(k, v[k])}<span><b>${NOME[k](n)}</b><i class="barra-falta"><i style="width:${Math.round(v[k] / n * 100)}%"></i></i></span><small>${v[k]} de ${n}</small></button>`;
  },
  // o que este treino acabou de trazer: só marcos de quantidade, porque carga e semana completa já têm a frase delas
  nova(h) {
    const l = MU.feitos().filter(x => x.data !== h.data && !x.exemplo), a = valores(l), b = valores([h, ...l]);
    const k = ['treinos', 'semanas'].find(k => jaTem(k, b[k]).length > jaTem(k, a[k]).length); return k ? { nome: NOME[k](jaTem(k, b[k]).at(-1)), selo: selo(k, true) } : null;
  }
};
acoes.conquistas = () => {
  const v = valores(MU.feitos()), tem = Object.keys(passos).flatMap(k => jaTem(k, v[k]).reverse().map(n => [k, n])), falta = Object.keys(passos).map(k => [k, proxima(k, v[k])]).filter(x => x[1]);
  const li = (k, n, sim) => `<li><div class="linha">${selo(k, sim)}<span class="txt"><b>${NOME[k](n)}</b>${sim ? '' : `<small>Você tem ${v[k]} de ${n}</small>`}</span>${sim ? `<span class="fim ok">${ic('visto')}</span>` : ''}</div></li>`;
  abrir('Conquistas', `${tem.length ? `<ul class="lista">${tem.map(x => li(...x, true)).join('')}</ul>` : ''}${falta.length ? `<h3>Próximas</h3><ul class="lista">${falta.map(x => li(...x, false)).join('')}</ul>` : ''}`);
};
}
