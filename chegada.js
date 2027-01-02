// A chegada: o app recebe a pessoa pelo nome. O personal vê quem é o dia de hoje; o aluno vê o rosto e o recado do personal.
// Só entra o que aconteceu de verdade: o último treino vem do servidor, os dias vêm da ficha.
{
const { S, esc, iso, topo, ic, tela, desenhar } = MU, { temExercicio } = MU.dasFichas, { dataDe } = MU.acompanhar;
const oi = () => { const h = new Date().getHours(); return h >= 5 && h < 12 ? 'Bom dia' : h >= 12 && h < 18 ? 'Boa tarde' : 'Boa noite'; };
// "Dona Maria" é Maria: o tratamento não é o nome. Vale para o app todo (saudação, listas e mensagens)
const TRATAMENTO = new Set(['dona', 'd', 'seu', 'sr', 'sra', 'srta', 'senhor', 'senhora', 'prof', 'profa', 'professor', 'professora', 'dr', 'dra', 'doutor', 'doutora']);
MU.tratamento = TRATAMENTO;
MU.primeiro = a => { const l = a.nome.replace(/\p{Cs}/gu, '').trim().split(/\s+/); return l.find(p => !TRATAMENTO.has(p.normalize('NFD').replace(/[\p{M}.ºª°]/gu, '').toLowerCase())) || l[0]; };
const nome = p => !p?.nome || p.exemplo ? '' : esc(MU.primeiro(p)), curto = a => esc(a.exemplo ? 'Exemplo' : MU.primeiro(a) || a.nome);

// ---------- personal
// quem treinou hoje primeiro (o mais recente na frente), depois quem ainda tem treino hoje
function doDia() {
  const hoje = iso(Date.now()), dia = new Date().getDay(), foi = [], falta = [], so = S.alunos.every(a => a.exemplo);
  for (const a of S.alunos) { if (a.exemplo && !so) continue; // com alunos de verdade, o de exemplo sai da notícia
    const t = dataDe(a.id); if (t && iso(t) === hoje) foi.push([a, t]); else if (a.agenda?.[dia] && temExercicio(a)) falta.push(a); }
  return { foi: foi.sort((x, y) => y[1] - x[1]).map(x => x[0]), falta };
}
// "Ana", "Ana e Bruno", "Ana, Bruno e mais 3"
const juntos = l => { const n = l.slice(0, 2).map(a => `<b>${curto(a)}</b>`); return l.length < 3 ? n.join(' e ') : `${n.join(', ')} e mais ${l.length - 2}`; };
function noticia({ foi, falta }) {
  if (foi.length) return `${juntos(foi)} ${foi.length > 1 ? 'treinaram' : 'treinou'} hoje.${falta.length ? ` ${falta.length > 1 ? `Faltam ${falta.length}` : `Falta ${curto(falta[0])}`}.` : ''}`;
  return falta.length ? `Hoje é dia de ${juntos(falta)}.` : 'Hoje ninguém tem treino marcado.';
}
// embaixo do rosto: a que horas treinou; quem ainda não treinou, o treino do dia
const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const doTreino = (a, foi) => { if (foi) return `<small>${hora(dataDe(a.id))}</small>`; const t = a.treinos?.find(t => t.id === a.agenda?.[new Date().getDay()]); return t ? `<small>${esc(t.nome)}</small>` : ''; };
const faz = a => { const n = a.cad?.nasc; return !a.exemplo && n && n.slice(5) === iso(Date.now()).slice(5); };
const festa = () => { const l = S.alunos.filter(faz); return l.length ? ` ${juntos(l)} ${l.length > 1 ? 'fazem' : 'faz'} aniversário hoje.` : ''; };
const bola = (a, foi) => `<li><button data-a="ir" data-v="aluno:${a.id}" class="${foi ? 'foi' : ''}" aria-label="${esc(a.nome)}: ${foi ? 'treinou hoje' : 'tem treino hoje'}"><span class="anel">${MU.retrato('', a)}${foi ? `<i>${ic('visto')}</i>` : ''}</span><span class="nome">${curto(a)}</span>${doTreino(a, foi)}</button></li>`;
// a semana da turma: quantos treinos, quantas pessoas e um traço por dia. Tocar no dia mostra quem treinou
const turma = () => S.alunos.filter(a => !a.exemplo);
const DIA = 864e5, dias7 = () => { const hoje = +MU.zero(Date.now()); return [6, 5, 4, 3, 2, 1, 0].map(i => { const d = +MU.somaDias(hoje, -i), k = iso(d), l = turma().flatMap(a => MU.acompanhar.datas(a).filter(t => iso(t) === k).map(t => [a, t])); return { d, k, l, hoje: !i }; }); };
function equipe() {
  const { sabe, erro } = MU.acompanhar.quem(), espera = !sabe && !erro && turma().some(MU.acompanhar.noServidor); if (!sabe && !espera) return '';
  const l = dias7(), n = l.reduce((s, x) => s + x.l.length, 0), gente = new Set(l.flatMap(x => x.l.map(y => y[0]))).size, com = turma().filter(temExercicio).length, alto = Math.max(1, ...l.map(x => x.l.length)); if (!espera && !n) return '';
  return `<section class="equipe"${espera ? ' aria-busy="true"' : ''}><p><b>${espera ? '' : n}</b><small>${n === 1 ? 'treino' : 'treinos'} em 7 dias</small></p><p><b>${espera ? '' : `${gente}<i>/${Math.max(com, gente)}</i>`}</b><small>alunos treinaram</small></p>
    <ul>${l.map(x => `<li><button data-a="diaDaTurma" data-v="${x.k}" class="${x.hoje ? 'hoje' : ''}"${x.l.length ? '' : ' disabled'} aria-label="${MU.DIAS[new Date(x.d).getDay()]}: ${MU.quantos(x.l.length, 'treino', 'treinos')}">${x.l.length && (x.hoje || x.l.length === alto) ? `<em>${x.l.length}</em>` : ''}<i style="height:${Math.round(x.l.length / alto * 100)}%"></i><span>${x.hoje ? 'Hoje' : MU.DIAS[new Date(x.d).getDay()][0]}</span></button></li>`).join('')}</ul></section>`;
}
MU.acoes.diaDaTurma = k => {
  const x = dias7().find(x => x.k === k); if (!x) return; const l = x.l.sort((a, b) => b[1] - a[1]);
  MU.abrir(x.hoje ? 'Hoje' : MU.maiuscula(MU.DIAS[new Date(x.d).getDay()]), `<ul class="lista">${l.map(([a, t]) => `<li><button class="linha" data-f="aluno" data-v="${a.id}">${MU.retrato('', a)}<span class="txt"><b>${esc(a.nome)}</b><small>${hora(t)}</small></span><span class="fim">${ic('seta')}</span></button></li>`).join('')}</ul>`, { aluno: id => { MU.fechar(); MU.ir(`aluno:${id}`); } });
};
// ninguém cadastrado ainda: no lugar do dia, o que falta para começar. Some quando chega o primeiro aluno de verdade
const passos = () => {
  const p = S.treinador || {}, l = [['aba', 'eu', 'camera', 'Sua foto', p.foto], ['aba', 'eu', 'perfil', 'WhatsApp e CREF', p.zap && p.cref && (p.verificado || p.crefEstado === 'fila')], ['ir', 'marca', 'imagem', 'Sua cor e logo', p.marca], ['novoAluno', '', 'alunos', 'Primeiro aluno']], n = l.filter(x => !x[4]).length;
  return `<p class="noticia">${['', 'Só falta o primeiro aluno.', 'Faltam só dois passos.', 'Faltam três passos.', 'Quatro passos e está pronto.'][n]}</p>
    <ul class="lista p-comeco">${l.map(([a, v, i, nome, ok]) => `<li><button class="linha${ok ? ' foi' : ''}" data-a="${a}" data-v="${v}"${ok ? ` aria-label="${nome}: pronto"` : ''}><span class="foto">${ic(ok ? 'visto' : i)}</span><span class="txt"><b>${nome}</b></span><span class="fim">${ic('seta')}</span></button></li>`).join('')}</ul>`;
};
const dia = () => { if (!S.alunos.some(a => !a.exemplo)) return passos(); const d = doDia(); return `<p class="noticia">${noticia(d)}${festa()}</p>${d.foi.length + d.falta.length ? `<ul class="hoje-fila" data-rola aria-label="Treinos de hoje">${d.foi.map(a => bola(a, true)).join('')}${d.falta.map(a => bola(a)).join('')}</ul>` : dias7().some(x => x.l.length) ? '' : MU.botaoExemplo('personal', 'contorno')}${equipe()}`; };
let posto = '', dito = '';
function personal() {
  const p = S.treinador || { nome: '' }, n = nome(p); posto = dia(); dito = oi();
  return `<header class="chegada"><button data-a="aba" data-v="eu" aria-label="${p.foto ? 'Meu perfil' : 'Pôr a minha foto'}">${MU.retrato('', p)}${p.foto ? '' : `<i>${ic('camera')}</i>`}</button><h1 class="letra" tabindex="-1">${n ? `<small>${dito},</small> ${n}` : dito}${MU.verificado(p)}</h1></header><div id="do-dia">${posto}</div>`;
}
// a resposta do servidor chegou: só troca se mudou, e sem perder o lugar da fila
function refaz() {
  const d = tela.querySelector('#do-dia'), novo = dia(); if (!d || novo === posto) return; posto = novo;
  const x = d.querySelector('.hoje-fila')?.scrollLeft || 0, foco = d.contains(document.activeElement) && document.activeElement.dataset.v; d.innerHTML = novo;
  const f = d.querySelector('.hoje-fila'); if (f) f.scrollLeft = x; if (foco) d.querySelector(`[data-v="${foco}"]`)?.focus();
}

// ---------- aluno
// a resposta do personal que ainda não foi lida: a mais nova
const recado = () => { const h = S.historico.filter(h => S.respostas[h.data]?.nova).sort((a, b) => b.data - a.data)[0]; return h && { data: h.data, txt: S.respostas[h.data].txt }; };
function aluno() {
  const p = S.personal, dele = p.marca?.nome ? esc(p.marca.nome) : esc(p.nome) + MU.verificado(p), r = recado(), n = nome(S.perfil.nome === 'Aluno de exemplo' ? null : S.perfil); dito = oi();
  const rosto = `<span class="rosto">${MU.marca.selo()}${p.marca?.logo && p.foto ? MU.retrato('', p) : ''}${r ? '<i></i>' : ''}</span>`;
  return r ? `<button data-a="ir" data-v="feito:${r.data}" class="com-recado" aria-label="${esc(p.nome)} respondeu: ${esc(r.txt)}">${rosto}<span class="txt"><b class="letra">${dele}</b><small>${esc(r.txt)}</small></span></button>`
    : `<button data-a="ir" data-v="personal" aria-label="Meu personal: ${esc(p.nome)}${p.verificado ? ', verificado' : ''}">${rosto}<span class="txt"><b class="letra">${dito}${n ? `, ${n}` : ''}</b><small>${dele}</small></span></button>`;
}
// o app fica horas aberto por trás: ao voltar, "Bom dia" não pode sobrar de noite
// e o dia também vira com ele aberto: o "Feito" de ontem não pode ficar na tela de hoje
let ontem = iso(Date.now());
const virou = () => {
  if (document.hidden || document.querySelector('dialog[open]') || MU.nuvem.escrevendo() || S.treino && ['treino', 'postar'].includes(topo())) return;
  const outro = iso(Date.now()) !== ontem, fala = dito && dito !== oi() && ['alunos', 'inicio'].includes(topo());
  if (outro || fala) { ontem = iso(Date.now()); desenhar(); }
};
document.addEventListener('visibilitychange', virou); addEventListener('pageshow', virou); setInterval(virou, 30000);
MU.chegada = { oi, personal, aluno, refaz, doDia };
}
