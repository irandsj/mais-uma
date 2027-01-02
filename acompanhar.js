// O personal acompanha cada aluno: treinos feitos, peso e medidas, direto do servidor. Nada disso fica gravado no celular do personal.
{
const { S, EX, esc, tela, quando, diaLongo, minuscula, maiuscula, musculosDe, alunoDe, paginas, acoes, desenhar, avisar, topo, ic, linha, foto, vazio, numeros, dado } = MU, { pede } = MU.nuvem, { lerRegistro } = MU.registros;
const visto = {}; let ultimo = {}, semana = {}, respostas = {}, olhei = 0, sei = null, erro = '', errou = 0; // só na memória. sei: a conta de quem já chegou resposta
const zerado = id => Object.assign(visto[id] ??= { l: [], pesos: [], medidas: [], antigas: [], mais: false, quando: 0 });
const daqui = a => { const d = a.id === S.aluno ? S : S.guardados[a.id]; return { l: d?.historico || [], pesos: d?.pesos || [], medidas: d?.medidas || [], antigas: d?.perfil?.antigas || [], mais: false, quando: Date.now(), pronto: true, cad: d?.meucad?.[0], anam: d?.anamnese?.[0], ia: '' }; };
const noServidor = a => !a.exemplo && S.nuvem?.chave && S.nuvem.alunos?.[a.id];

// ---------- quando cada um treinou pela última vez: entra na linha do aluno sem mexer no resto da tela
const dataDe = id => { const a = alunoDe(id); return a?.exemplo ? daqui(a).l.find(h => !h.aviso)?.data : ultimo[id]; };
const treinou = id => { const t = dataDe(id); return t ? `Treinou ${quando(t)}` : ''; };
// uma semana sem treinar já não é boa notícia: sai o visto e entra a cor de atenção
const selo = id => { const t = dataDe(id); if (!t) return ''; const parado = MU.distancia(t) >= 7; return dado(parado ? 'relogio' : 'visto', maiuscula(quando(t)), parado ? 'olho' : 'bom', `Treinou ${quando(t)}`); };
// na lista: os dias treinados nesta semana (de segunda a domingo) contra os dias marcados na ficha que o aluno recebeu
// as datas dos treinos dos últimos dias, para o resumo da semana
const datas = a => a.exemplo ? daqui(a).l.filter(h => !h.aviso).map(h => h.data) : semana[a.id] || [];
const naLista = a => {
  const hoje = MU.zero(Date.now()), segunda = +MU.somaDias(hoje, -((hoje.getDay() + 6) % 7)), previstos = Object.values((a.mandada?.agenda || a.agenda) || {}).filter(Boolean).length;
  const n = new Set(datas(a).filter(t => t >= segunda).map(MU.iso)).size;
  return previstos && n ? dado('visto', `${n} de ${previstos} na semana`, 'bom', `Treinou ${n} de ${previstos} dias nesta semana`) : selo(a.id);
};
async function olhar(ja) {
  const meu = S.nuvem?.chave; if (!meu || !ja && Date.now() - olhei < 4000) return; olhei = Date.now();
  const desde = S.nuvem.passou || 0, r = await pede('ultimos', { chave: meu, passou: desde }); if (S.nuvem?.chave !== meu) return; erro = r.erro || '';
  if (erro) { olhei = 0; errou = Date.now(); MU.atencao.chegou(); if (topo() === 'alunos') MU.chegada.refaz(); return; }
  if (MU.nuvem.soube(r)) { MU.guardar(); if (['alunos', 'eu'].includes(topo()) && !MU.nuvem.escrevendo()) MU.desenhar(); }
  // alunos que o estúdio passou daqui ou para cá. Quem está digitando não é interrompido: fica para a próxima
  const P = r.passagens; if (P && (S.nuvem.passou || 0) === desde && !MU.nuvem.escrevendo()) { const n = MU.nuvem.passagem(P); MU.nuvem.logo(0); if (n && ['alunos', 'atencao', 'eu', 'estudio'].includes(topo())) MU.desenhar(); if (P.mais) { olhei = 0; setTimeout(() => olhar(true)); } }
  ultimo = r.ultimos; dores = r.dor || {}; semana = r.semana || {}; respostas = r.anam || {}; sei = meu; MU.feedback.chegou(r.novos); MU.atencao.chegou();
  if (topo() === 'atencao') return; // lá a linha diz o motivo, não a situação
  if (topo() === 'alunos') MU.chegada.refaz();
  if (topo() === 'alunos') for (const a of S.alunos) MU.trocar(`aluno:${a.id}`, MU.dasFichas.linhaDe(a), '.lista');
  const [rota, id] = topo().split(':'), a = rota === 'aluno' && alunoDe(id); if (a) for (const q of [entrada(a), ...MU.cad.entradas(a)]) MU.trocar(q[0], MU.quadros([q]));
}
const entrada = a => [`feitos:${a.id}`, 'evolucao', 'Treinos feitos', selo(a.id) || dado('', 'Nenhum'), treinou(a.id) || 'nenhum ainda'];

// ---------- a lista de um aluno
async function buscar(id, antes) {
  const v = zerado(id); if (v.indo) return; v.indo = true; v.quando = Date.now();
  const r = await pede('feitos', { chave: S.nuvem.chave, id, ...(antes ? { antes } : {}) }); v.indo = false; v.quando = Date.now(); v.erro = r.erro || '';
  if (!r.erro) {
    const novos = r.feitos.map(([d, x, resposta]) => ({ ...lerRegistro('t', d, x), ...(resposta ? { resposta } : {}) })); v.l = antes ? [...v.l, ...novos.filter(h => h.data < antes)] : novos; v.mais = r.mais; v.pronto = true;
    if (!antes) { v.pesos = r.pesos.map(([d, x]) => lerRegistro('p', d, x)); v.medidas = r.medidas.map(([d, x]) => lerRegistro('m', d, x)); v.antigas = (r.antigas || []).map(([d, x]) => lerRegistro('a', d, x)); const u = v.l.find(h => !h.aviso); if (u) ultimo[id] = u.data; else delete ultimo[id]; semana[id] = v.l.filter(h => !h.aviso).map(h => h.data);
      const a = alunoDe(id); v.cad = r.cad ? lerRegistro('c', 1e12, r.cad) : null; v.anam = r.anam ? lerRegistro('q', 1e12, r.anam) : null; v.ia = r.ia || ''; if (a) MU.cad.juntar(a, v.cad); }
  } else if (v.pronto && antes) avisar(ERRO[r.erro] || ERRO.outro);
  const [rota, arg] = topo().split(':'); if (REFAZ.includes(rota) && arg?.split('/')[0] === id && !MU.nuvem.escrevendo() && !S.rascunhos[topo()]) desenhar();
}
const REFAZ = ['feitos', 'aluno', 'cadastroDe', 'anamneseDe', 'avaliacoesDe', 'avaliacao', 'comparar', 'ficha'];
// o que já se sabe do aluno; busca de novo quando passou um tempo
function ver(a, ja) {
  if (!noServidor(a)) return daqui(a); const v = zerado(a.id); if (!v.indo && Date.now() - v.quando > (ja || v.erro ? 4000 : 60000)) buscar(a.id); return v;
}
const falhou = (a, erro) => `<section class="bloco"><p role="status">${ERRO[erro] || ERRO.outro} Está tudo guardado.</p><button class="contorno" data-a="verFeitos" data-v="${a.id}">Tentar de novo</button></section>`;
const esperando = (a, txt) => `<section class="bloco" aria-busy="true"><p class="oculto" role="status">${txt}</p><ul class="lista esperando" aria-hidden="true">${'<li><div class="linha"><span class="foto"></span><span class="txt"><i></i><i></i></span></div></li>'.repeat(4)}</ul></section>`;
const ERRO = { rede: 'Sem internet agora.', outro: 'O servidor não respondeu.' };
const cardio = h => !Object.keys(h.ex).some(id => EX[id]);
const musculos = h => cardio(h) ? [] : musculosDe({ itens: Object.keys(h.ex).filter(id => EX[id]).map(id => [id, h.ex[id].length]) });
const detalhe = h => dado('', maiuscula(quando(h.data))) + (h.aviso ? dado('', 'Só o recado') : '') + (h.falta ? dado('', 'Parcial') : '') + (h.min ? dado('relogio', `${h.min} min`) : '') + (h.humor ? dado('', h.humor) : '') + (h.obs || h.resposta ? dado('conversa', '', h.resposta ? 'bom' : '', h.resposta ? 'Comentou, respondido' : 'Comentou') : '');
const ha = (l, dias) => l.filter(h => !h.aviso && h.data > Date.now() - dias * 864e5).length;
// os treinos separados por mês: os dois mais novos abertos, os outros fechados. Quem pede "Ver mais antigos" já encontra aberto o mês que chegou
const mesDe = t => { const d = new Date(t); return d.getFullYear() * 12 + d.getMonth(); };
const nomeMes = t => { const d = new Date(t); return maiuscula(d.toLocaleDateString('pt-BR', { month: 'long', ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) })); };
const porMes = (id, v) => {
  const l = [], cada = h => linha(`registro:${id}/${h.data}`, foto(cardio(h) ? musculosDe({}) : musculos(h)), h.nome, detalhe(h));
  for (const h of v.l) { const m = mesDe(h.data); if (l[l.length - 1]?.m !== m) l.push({ m, t: h.data, l: [] }); l[l.length - 1].l.push(h); }
  if (l.length === 1 && !v.mais) return `<ul class="lista">${v.l.map(cada).join('')}</ul>`;
  const chegou = v.pediu && v.l.find(h => h.data < v.pediu), novo = chegou && mesDe(chegou.data);
  return l.map((g, i) => { const n = `${g.l.length}${v.mais && i === l.length - 1 ? '+' : ''}`;
    return `<details class="grupo por-mes" data-mes="${g.m}"${v.meses?.[g.m] ?? (i < 2 || g.m === novo) ? ' open' : ''}><summary><span class="txt">${nomeMes(g.t)}</span><span class="nota" aria-label="${n} ${g.l.length > 1 ? 'treinos' : 'treino'}">${n}</span>${ic('desce')}</summary><ul class="lista">${g.l.map(cada).join('')}</ul></details>`; }).join('');
};
const lembraMeses = v => { for (const d of tela.querySelectorAll('.por-mes')) d.addEventListener('toggle', () => { (v.meses ??= {})[d.dataset.mes] = d.open; }); };
// o que o aluno disse que já levantava, antes dos treinos aqui
const antigasHtml = l => l?.length ? `<section class="bloco"><h2>Cargas antigas</h2><ul class="lista">${l.filter(x => MU.EX[x.ex]).sort((a, b) => b.data - a.data).map(x => `<li><div class="linha"><span class="txt">${MU.EX[x.ex].nome}<small>${new Date(x.data).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</small></span><span class="fim num">${x.kg ? `${String(x.kg).replace('.', ',')} kg × ` : ''}${x.reps}${MU.EX[x.ex].un === 'seg' ? ' s' : x.kg ? '' : ' reps'}</span></div></li>`).join('')}</ul></section>` : '';
paginas.feitos = id => {
  const a = alunoDe(id); if (!a) return null; const server = noServidor(a), v = ver(a, true);
  const titulo = 'Treinos feitos', canto = MU.dono(a);
  if (server && !v.pronto) return { titulo, canto, html: v.erro ? falhou(a, v.erro) : esperando(a, 'Buscando os treinos') };
  if (!v.l.length && !v.pesos.length && !v.medidas.length && !v.antigas?.length) return { titulo, canto, html: vazio('evolucao', 'Nenhum treino ainda') };
  const mais30 = v.mais && v.l[v.l.length - 1]?.data > Date.now() - 30 * 864e5;
  return { titulo, canto, html: `<section class="bloco">${v.erro ? `<p class="nota" role="status">${ERRO[v.erro] || ERRO.outro} Isto é o que já tinha chegado.</p>` : ''}
      ${v.l.length ? `${numeros([[ha(v.l, 7), 'em 7 dias'], [`${ha(v.l, 30)}${mais30 ? '+' : ''}`, 'em 30 dias']])}
      ${porMes(id, v)}${v.mais ? `<button class="contorno" data-a="maisFeitos" data-v="${id}">Ver mais antigos</button>` : ''}<button class="link so" data-a="feitosCsv" data-v="${id}">Exportar planilha</button>` : '<p class="fraco">Nenhum treino feito ainda.</p>'}</section>
    ${antigasHtml(v.antigas)}${v.pesos.length ? `<section class="bloco"><h2>Peso</h2>${MU.pesoHtml(v.pesos)}</section>` : ''}${v.medidas.length ? `<section class="bloco"><h2>Medidas</h2>${MU.medidasHtml(v.medidas)}</section>` : ''}`, depois() { lembraMeses(v); MU.ligarGrafico(); } };
};
acoes.verFeitos = id => { zerado(id).erro = ''; buscar(id); desenhar(); };
acoes.maisFeitos = async (id, b) => { const v = zerado(id); if (v.indo) return; b.disabled = true; b.textContent = 'Buscando'; v.pediu = v.l[v.l.length - 1].data; await buscar(id, v.l[v.l.length - 1].data); };

// todos os treinos numa planilha, uma linha por exercício. O texto do aluno não pode virar fórmula no Excel
const semFormula = v => /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
function linhasFeitos(l) {
  const n = v => String(v).replace('.', ',');
  const linhas = [['Data', 'Treino', 'Minutos', 'Séries que faltaram', 'Exercício', 'Séries feitas', 'Cargas (kg)', 'Repetições', 'Recado']];
  for (const h of l) {
    const ex = Object.entries(h.ex || {}).filter(([id, s]) => EX[id] && s.some(Boolean));
    (ex.length ? ex : [['', []]]).forEach(([id, s], i) => {
      const f = s.filter(Boolean);
      linhas.push([new Date(h.data).toLocaleDateString('pt-BR'), semFormula(h.nome || ''), String(h.min || ''), i || !h.falta ? '' : String(h.falta), id ? semFormula(EX[id].nome) : '', id ? String(f.length) : '',
        f.some(x => x[0]) ? f.map(x => n(x[0] || 0)).join(' / ') : '', f.map(x => `${x[1]}${x[2] || EX[id].un ? ` ${MU.unDe(x[2] ? { un: 'seg' } : EX[id]).curto.trim()}` : ''}`).join(' / '), i ? '' : semFormula(h.obs || '')]);
    });
  }
  return linhas;
}
acoes.feitosCsv = async (id, b) => {
  const a = alunoDe(id), v = ver(a), txt = b.textContent; if (!a || v.indo) return;
  b.disabled = true; b.textContent = 'Juntando';
  while (noServidor(a) && v.mais && !v.erro && v.l.length) { const n = v.l.length; await buscar(id, v.l[n - 1].data); if (v.l.length === n) break; } // a planilha leva também os antigos
  b.disabled = false; b.textContent = txt; if (v.erro) return avisar(ERRO[v.erro] || ERRO.outro);
  if (v.l.length) MU.papel.planilha(a.nome, linhasFeitos(v.l), v.l[0].data, 'treinos');
};

// ---------- um treino feito: o que levantou em cada série
const achar = (id, data) => { const a = alunoDe(id); return a && (noServidor(a) ? visto[id]?.l || [] : daqui(a).l).find(x => x.data === data); };
paginas.registro = arg => {
  const [id, data] = arg.split('/'), a = alunoDe(id), h = a && (achar(id, +data) || MU.feedback.achar(arg)?.h); if (!h) return a ? paginas.feitos(id) : null;
  return { titulo: h.aviso ? 'Recado' : h.falta ? 'Treino parcial' : 'Treino feito', html: MU.feitoHtml(h, { nome: h.nome, mus: cardio(h) ? null : musculos(h), ficha: a.treinos?.find(x => x.id === h.id) }, `${esc(a.nome)}, ${minuscula(diaLongo(h.data))}${h.depois ? ', anotado depois' : ''}${h.exemplo ? ', exemplo' : ''}`, h.humor ? `Achou ${minuscula(h.humor)}` : '', '', MU.feedback.conversa(a, h)) };
};
const quem = () => ({ sabe: !!sei && sei === S.nuvem?.chave, erro: S.nuvem?.chave ? erro : '', errou }), ultima = id => ultimo[id];
let dores = {}; // quem marcou dor num treino ainda não respondido: [data, [[exercício, onde]]]
MU.acompanhar = { datas, dor: id => dores[id], naLista, olhar, dataDe, quem, ultima, achar, noServidor, treinou, selo, entrada, ver, falhou, esperando, dados: id => visto[id], anam: id => respostas[id], esquece: id => { delete visto[id]; delete ultimo[id]; delete respostas[id]; } };
}
