// Base do aplicativo: dados guardados neste aparelho, contas, navegação entre telas, folhas que sobem, som e avisos.
window.MU = (() => {
  const EX = window.EXERCICIOS, TR = window.TREINOS, CHAVE = 'mais-uma-2', VERSAO = '0.33';
  const copia = v => JSON.parse(JSON.stringify(v)), BASE = copia({ treinos: TR, agenda: window.AGENDA }); // a ficha do aluno de exemplo; TR vira a ficha de quem entrou
  const $ = id => document.getElementById(id), app = $('app'), quadro = $('quadro'), tela = $('tela'), folha = $('folha');
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = (v, casas = 2) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
  const relogio = s => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const minuscula = s => s[0].toLowerCase() + s.slice(1), maiuscula = s => s[0].toUpperCase() + s.slice(1);
  const quantos = (n, um, mais) => `${fmt(n, 0)} ${n === 1 ? um : mais}`;

  // ---------- datas, sempre na hora local
  const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const zero = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d; };
  const somaDias = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d; };
  const distancia = t => Math.round((zero(Date.now()) - zero(t)) / 864e5);
  const iso = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const diaMes = t => new Date(t).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '');
  const quando = t => { const n = distancia(t); return n === 0 ? 'hoje' : n === 1 ? 'ontem' : n < 14 ? `há ${n} dias` : `em ${diaMes(t)}`; };
  const diaLongo = t => { const n = distancia(t); return n === 0 ? 'Hoje' : n === 1 ? 'Ontem' : `${DIAS[new Date(t).getDay()]}, ${diaMes(t)}`; };

  // ---------- treinos e exercícios
  const treinoDe = id => TR.find(t => t.id === id);
  // exercícios alternados: o sexto valor do item (1) diz "junto com o de cima". Até doze seguidos, com descanso no fim da volta; mais de três é circuito. O extra também leva: segundos (u), drop-set (dp), cadência (c) e troca no circuito (d)
  const JUNTOS = 12, circuito = g => g.length > 3 || g.length > 1 && (g.some(e => e.volta || e.amrap || e.emom) || g.every(e => e.porTempo)), juntoNome = g => circuito(g) ? 'Circuito' : 'Alternados', blocosDe = l => l.reduce((b, i) => { if (i[5] && b.length && b[b.length - 1].length < JUNTOS) b[b.length - 1].push(i); else b.push([i]); return b; }, []);
  const seguidos = blocos => blocos.flatMap(b => b.map((i, k) => { i[4] ??= 0; soltar(i); if (k) i[5] = 1; return i; })), soltar = i => { if (i[6] && Object.keys(i[6]).length) i[5] = 0; else i.length = 5; };
  const itensDe = t => blocosDe(t.itens || []).flatMap(b => { const g = b.map(([id, series, reps, descanso, kg, , x]) => ({ ...EX[id], id, series, reps, descanso, combinado: kg, ate: x?.a > reps ? x.a : 0, falha: !!x?.f, nota: x?.n || '', reserva: EX[x?.t] ? x.t : '', porTempo: !!x?.u, ...(x?.u && !EX[id].un ? { un: 'seg' } : {}), drop: !!x?.dp, cadencia: x?.c || '', pausa: x?.d || 0, volta: !!x?.o, varia: x?.s?.length > 1 && x.s.length === series && x.s[0][0] === reps && x.s[0][1] === kg ? x.s : null, amrap: b.length > 1 && x?.am || 0, emom: b.length > 1 && x?.em || 0 })); const am = g.find(e => e.amrap)?.amrap || 0, em = !am && g.find(e => e.emom)?.emom || 0; for (const e of g) { e.junto = g; e.amrap = am; e.emom = em; if (e.varia) { e.ate = 0; e.falha = false; } } return g; }); // varia: cada série com reps e carga próprias; vale só enquanto bate com os campos de sempre
  // uma lista com os alternados dentro do mesmo quadro
  const porJunto = (l, li, topo) => [...new Set(l.map(e => e.junto))].map(g => { const h = g.map(e => li(e, l.indexOf(e))).join(''); return g.length < 2 ? h : `<li class="alterna">${topo(g)}<ul class="lista">${h}</ul></li>`; }).join('');
  // o aviso em cima de quem é feito junto: alternados ou circuito
  const topoJunto = g => `<p class="rotulo"><b>${juntoNome(g)}</b> ${g[0].amrap ? `Máximo de voltas em ${g[0].amrap} min.` : g[0].emom ? `A cada minuto, por ${g[0].emom} min.` : circuito(g) ? `${quantos(g[0].series, 'volta', 'voltas')}, descanso no fim.` : 'Descanso só no fim.'}</p>`;
  const juntos = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`;
  const falta = (n, txt = n) => `${n > 1 ? 'Faltam' : 'Falta'} ${txt}`; // falta(1), falta(3), falta(2, 'nome e WhatsApp')
  const zapTxt = v => { const n = v.replace(/\D/g, '').replace(/^0+/, '').replace(/^55(?=\d{10,11}$)/, ''); return n.length === 11 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}` : n.length === 10 ? `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}` : v.trim(); };
  const nomes = l => l.map(m => window.MUSCULOS[m]).reduce((t, n, i) => !i ? n : `${t}${i === l.length - 1 ? ' e ' : ', '}${minuscula(n)}`, '');
  // a lista de exercícios separada por um músculo de cada vez, sem combinações prontas: cada exercício aparece uma vez só,
  // no primeiro músculo dele ou, quando há uma escolha, no primeiro dos escolhidos. Cardio é um grupo à parte.
  const PARTES = [['Tronco e braços', ['peito', 'costas', 'trapezio', 'ombro', 'biceps', 'triceps', 'antebraco', 'abdomen', 'lombar']], ['Pernas', ['quadriceps', 'posterior', 'gluteo', 'adutores', 'panturrilha']], ['Condicionamento', ['cardio']]];
  const CARDIO = new Set(window.GRUPOS.find(g => g.nome === 'Cardio').ids), regioesDe = id => CARDIO.has(id) ? ['cardio'] : EX[id].mus, nomeRegiao = m => m === 'cardio' ? 'Cardio' : window.MUSCULOS[m];
  const porMusculo = (ids, quais = []) => PARTES.flatMap(p => p[1]).map(m => [m, ids.filter(id => regioesDe(id).find(x => !quais.length || quais.includes(x)) === m)]).filter(([, l]) => l.length);
  const musculosDe = t => t.itens ? [...new Set(itensDe(t).flatMap(e => e.mus))] : ['quadriceps', 'panturrilha', 'gluteo'];
  const minutosDe = t => t.etapas ? t.etapas.reduce((s, e) => s + e[1], 0) : Math.max(5, Math.round(itensDe(t).reduce((s, e) => s + (e.amrap || e.emom ? (e.amrap || e.emom) * 60 / e.junto.length : e.series * ((e.un === 'min' ? e.reps * 60 : e.un === 'seg' ? e.reps : 45) + (e.junto[e.junto.length - 1] === e ? e.descanso : 10))) + 120, 0) / 300) * 5);
  const resumoDe = t => t.etapas ? `Cardio, ${minutosDe(t)} min` : `${quantos(t.itens.length, 'exercício', 'exercícios')}, uns ${minutosDe(t)} min`;
  const LETRAS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  const letraDe = t => { const i = TR.filter(x => x.grupo === 'semana').indexOf(t); return i < 0 ? '' : LETRAS[i] || i + 1; }; // os treinos da ficha são A, B, C...
  // o treino de um registro antigo pode ter saído da ficha: aí ele é remontado pelo que foi anotado
  const treinoFeito = h => { const ex = Object.entries(h.ex || {}).filter(([id]) => EX[id]); return treinoDe(h.id) || { id: h.id, nome: h.nome || 'Treino antigo', grupo: 'antigo', ...(ex.length ? { itens: ex.map(([id, s]) => [id, s.length, s.find(Boolean)?.[1] || 0, 60, s.find(Boolean)?.[0] || 0]) } : { etapas: [['Cardio', h.min]] }) }; };
  const volume = (id, series) => series.reduce((s, x) => s + (x && !x[2] ? x[0] * x[1] * (EX[id].tipo === 'halter' ? 2 : 1) : 0), 0); // halter: um em cada mão

  // o que se conta em cada série: repetições, segundos (prancha) ou minutos (esteira)
  const UNIDADES = { rep: ['repetição', 'repetições', '', 1, 100], seg: ['segundo', 'segundos', ' s', 5, 600], min: ['minuto', 'minutos', ' min', 1, 180] };
  const unDe = e => { const [um, mais, curto, passo, max] = UNIDADES[e.un] || UNIDADES.rep; return { um, mais, curto, passo, max }; };
  const contagem = (e, n) => quantos(n, unDe(e).um, unDe(e).mais);
  // terceiro valor da série feita: 1 quando foi por segundos num exercício que normalmente conta repetições
  const comoFoi = (e, s) => s[2] ? { ...e, un: 'seg' } : e;
  const serieTxt = (e, s) => e.tipo === 'corpo' ? contagem(comoFoi(e, s), s[1]) : `${s[2] && !s[0] ? "" : `${fmt(s[0])} kg × `}${s[1]}${unDe(comoFoi(e, s)).curto}`;
  // as repetições pedidas: um número, uma faixa ou até falhar
  const pedidas = e => e.ate ? `${e.reps} a ${e.ate}` : String(e.reps);
  const repsVaria = e => e.varia.map(x => x[0]).join('/') + (e.un ? ` ${unDe(e).curto.trim()}` : ''), seriesTxt = e => e.amrap || e.emom ? e.un ? contagem(e, e.reps) : quantos(e.reps, 'repetição', 'repetições') : e.varia ? `${quantos(e.series, e.junto && circuito(e.junto) ? 'volta' : 'série', e.junto && circuito(e.junto) ? 'voltas' : 'séries')}: ${repsVaria(e)}` : `${e.junto && circuito(e.junto) ? quantos(e.series, 'volta', 'voltas') : quantos(e.series, 'série', 'séries')} ${e.falha ? 'até falhar' : `de ${e.un ? e.ate ? `${e.reps} a ${contagem(e, e.ate)}` : contagem(e, e.reps) : pedidas(e)}`}`;

  // ---------- dados guardados
  function exemplos() {
    const h = [];
    for (let d = 1; d <= 68; d++) {
      const data = somaDias(zero(Date.now()), -d), t = BASE.treinos.find(x => x.id === BASE.agenda[data.getDay()]); if (!t || (d * 7 + 3) % 11 === 0 || d > 27 && d % 5 === 0) continue;
      data.setHours(18, 10 + d % 4 * 9); const ex = {};
      for (const e of itensDe(t)) { const kg = Math.max(0, e.combinado - (e.passo || 0) * Math.min(3, Math.ceil(d / 21))); ex[e.id] = Array.from({ length: e.series }, (_, i) => [kg, e.reps - (i === e.series - 1 ? d % 3 : 0)]); }
      h.push({ data: +data, id: t.id, nome: t.nome, min: minutosDe(t) + (t.itens ? d % 5 * 2 - 3 : 0), ex, exemplo: true });
    }
    Object.assign(h[0], { humor: 'Pesado', obs: 'Senti o ombro esquerdo na última série.' }); Object.assign(h[1], { humor: 'Na medida' });
    return h;
  }
  // Um aplicativo só para os dois. "papel" diz quem está usando; o personal monta a ficha de cada aluno em "alunos".
  // Os registros da raiz (histórico, pesos, agenda...) são sempre de um aluno só, o de S.aluno; os dos outros ficam em "guardados".
  const DELE = ['historico', 'pesos', 'medidas', 'saude', 'vistos', 'perfil', 'agenda', 'ficha', 'treino', 'leva', 'respostas', 'meucad', 'anamnese', 'autoriza', 'postar', 'postarMeus'];
  const fimDoMesQueVem = () => iso(new Date(new Date().getFullYear(), new Date().getMonth() + 2, 0));
  const SEM_DIAS = { 0: '', 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' };
  // o aluno de exemplo já vem com duas avaliações, para o personal ver o resultado antes de medir alguém
  const avaliado = () => ({ cad: { em: 1, email: '', zap: '', nasc: '1994-05-10', sexo: 'm', altura: 178, objetivo: 'Perder gordura' }, avs: [
    [61, 82.6, { pescoco: 39, cintura: 90, quadril: 101, bracoD: 33.5, coxaD: 56 }, { peitoral: 15, abdominal: 26, coxa: 17 }, ''],
    [16, 81.1, { pescoco: 39, cintura: 88, quadril: 100, bracoD: 34, coxaD: 56.5 }, { peitoral: 12, abdominal: 21, coxa: 14 }, 'A cintura baixou e a massa magra se manteve. Continue assim.']
  ].map(([d, peso, fita, dobras, txt]) => ({ data: +somaDias(zero(Date.now()), -d), peso, altura: 178, fita, dobras, balanca: {}, ritmo: 2, meta: 15, txt })) });
  const novo = () => ({
    v: 6, meusEx: [], pilha: ['comeco'], papel: null, personal: null, treino: null, fichas: [], nuvem: null, fins: [], recebida: null, convite: '', corConvite: '', troca: null, pedeEmail: '', leva: null, chamados: {}, // sem papel, só as telas de entrada aparecem
    treinador: null, aluno: 'exemplo', alunos: [{ id: 'exemplo', nome: 'Aluno de exemplo', senha: '1234', exemplo: true, treinos: copia(BASE.treinos), agenda: { ...SEM_DIAS, ...BASE.agenda }, ate: fimDoMesQueVem(), ...avaliado() }], guardados: {},
    vistos: [], respostas: {}, // respostas: o que o personal escreveu sobre cada treino, pela data dele
    saude: { r: {}, d: {}, data: 0 }, meucad: [], anamnese: [], autoriza: [], // saude: o rascunho da anamnese; as outras três têm no máximo um item, o que já foi mandado
    rascunhos: {}, // o que o personal estava preenchendo (cadastro ou avaliação), se o celular fechar no meio
    analises: {}, // o que a IA explicou de cada avaliação: só neste celular, nunca vai para o aluno
    config: { tema: 'auto', som: true, vibrar: true, tela: true, boneco: true },
    perfil: { nome: '', objetivo: '' }, agenda: { ...BASE.agenda }, ficha: { ate: fimDoMesQueVem() },
    historico: exemplos(), pesos: [82.6, 82.3, 82.4, 81.9, 81.6, 81.7, 81.1, 80.8].map((kg, i) => ({ data: +somaDias(zero(Date.now()), -7 * (7 - i) - 1), kg, exemplo: true })),
    medidas: [[60, 90, 101, 33.5, 56], [31, 88.5, 100, 34, 56.5], [3, 87, 99.5, 34.5, 57.5]].map(([d, cintura, quadril, braco, coxa]) => ({ data: +somaDias(zero(Date.now()), -d), cintura, quadril, braco, coxa, exemplo: true }))
  });
  const S = novo();
  // dados da versão 0.2: o que a pessoa anotou fica como está; só os exemplos são trocados pelos novos
  function deAntes(n, d) {
    const meus = d.historico.filter(h => !h.exemplo), dias = new Set(meus.map(h => iso(h.data))), tinha = l => l.some(x => x.exemplo);
    if (tinha(d.historico)) S.historico = [...meus, ...n.historico.filter(h => !dias.has(iso(h.data)))].sort((a, b) => b.data - a.data);
    if (!tinha(d.historico) && !tinha(d.pesos)) S.medidas = [];
  }
  const alunoDe = id => S.alunos.find(a => a.id === id);
  // quem entrou com a senha de um personal de outro celular tem a ficha em "recebida"
  const veio = () => S.recebida?.id === S.aluno ? S.recebida : null, meuAluno = () => veio()?.aluno || alunoDe(S.aluno);
  const branco = a => ({ historico: [], pesos: [], medidas: [], saude: { r: {}, d: {}, data: 0 }, vistos: [], perfil: { nome: a?.nome || '', objetivo: '' }, agenda: { ...SEM_DIAS, ...a?.agenda }, ficha: { ate: a?.ate || '' }, treino: null, leva: null, respostas: {}, meucad: [], anamnese: [], autoriza: [], postar: {}, postarMeus: [] });
  // outro aluno entra neste celular: guarda os registros de quem estava e traz os dele
  function trocarAluno(id, a = alunoDe(id)) {
    if (S.aluno === id) return;
    if (S.aluno) S.guardados[S.aluno] = Object.fromEntries(DELE.map(k => [k, S[k]]));
    Object.assign(S, branco(a), S.guardados[id]); delete S.guardados[id]; S.aluno = id;
  }
  // põe em uso a ficha que o personal montou para o aluno que entrou
  const molde = t => JSON.stringify(t.itens || t.etapas);
  // ---------- rascunho: o personal mexe à vontade em a.treinos e a.agenda; o aluno só recebe o que foi mandado, guardado em a.mandada
  const igualAo = (a, m) => !!m && JSON.stringify([a.treinos, a.agenda]) === JSON.stringify([m.treinos, m.agenda]);
  const mandou = (a, em = Date.now()) => { a.mandada = { em, ...copia({ treinos: a.treinos, agenda: a.agenda }) }; };
  const temRascunho = a => !a.exemplo && !igualAo(a, a.mandada) && (!!a.mandada?.treinos.length || a.treinos.some(t => (t.itens || t.etapas).length));
  const magro = a => a.mandada && igualAo(a, a.mandada) ? { ...a, mandada: { em: a.mandada.em, igual: 1 } } : a; // no celular, a cópia só ocupa lugar enquanto há rascunho
  // ---------- exercícios do personal: os que ele criou entram junto dos outros; nos que já existiam, entram só o vídeo e a dica
  const limpo = v => String(v ?? '').replace(/[<>&"`]/g, ' ').replace(/\s+/g, ' ').trim(), POSTOS = new Set(), TIPOS = { halter: ['Halter', 2], barra: ['Barra', 2.5], maquina: ['Máquina ou polia', 5], corpo: ['Peso do corpo', 1] };
  const poeEx = l => {
    for (const id of POSTOS) if (id.startsWith('m-')) delete EX[id]; else if (EX[id]) { delete EX[id].link; delete EX[id].dica; }
    POSTOS.clear();
    for (const e of l || []) {
      const link = /^https:\/\/[^\s"'<>`\\]+$/.test(e.link || '') ? e.link : '', dica = limpo(e.dica);
      if (e.id.startsWith('m-')) { const tipo = TIPOS[e.tipo] ? e.tipo : 'corpo', mus = (e.mus || []).filter(m => window.MUSCULOS[m]); EX[e.id] = { nome: limpo(e.nome) || 'Exercício', apar: TIPOS[tipo][0], tipo, passo: TIPOS[tipo][1], mus: mus.length ? mus : ['abdomen'], mus2: [], ...(e.un ? { un: e.un } : {}), passos: [], erro: '', correcao: '', meu: true, fora: !!e.fora }; }
      if (!EX[e.id]) continue;
      if (link) EX[e.id].link = link; if (dica) EX[e.id].dica = dica; POSTOS.add(e.id);
    }
  };
  function sincronizar() {
    poeEx(S.papel === 'aluno' && veio() ? veio().personal.exs : S.meusEx);
    const a = S.papel === 'aluno' && meuAluno(), f = !a || MU.previa || a.exemplo || !a.mandada ? a : a.mandada; S.personal = null; if (!a) { if (S.papel === 'aluno') S.papel = null; return; }
    S.personal = veio() ? { ...veio().personal } : S.treinador ? { ...S.treinador } : { ...MU.PERSONAL_EXEMPLO };
    // os nomes escritos pelo personal entram direto no HTML das telas do aluno: já vão escapados daqui
    TR.splice(0, TR.length, ...copia(f.treinos).map(t => ({ ...t, nome: esc(t.nome), ...(t.etapas ? { etapas: t.etapas.map(([n, m]) => [esc(n), m]) } : { itens: seguidos(blocosDe(t.itens).map(b => b.filter(i => EX[i[0]]))) }) })).filter(t => (t.itens || t.etapas).length));
    S.agenda = { ...f.agenda }; S.nao = a.nao || a.evita || []; S.ficha = { ate: a.ate, desde: a.desde || '' }; // quem marca os dias é o personal: o aluno só vê
    for (const d in S.agenda) if (!treinoDe(S.agenda[d])) S.agenda[d] = '';
    const t = S.treino && treinoDe(S.treino.id); if (S.treino && (!t || S.treino.molde && S.treino.molde !== molde(t))) S.treino = null;
  }
  const trocarTudo = d => { for (const k in S) delete S[k]; const n = novo(); Object.assign(S, n, d, { v: n.v }); S.config = { ...n.config, ...d.config }; S.perfil = { ...n.perfil, ...d.perfil }; delete S.perfil.personal; delete S.perfil.zap; S.agenda = { ...n.agenda, ...d.agenda }; if (d.historico && !d.v) deAntes(n, d); if (!Array.isArray(S.pilha) || !S.pilha.length) S.pilha = ['comeco'];
    // até a versão 0.9 só existia o aluno, com a senha de exemplo
    if (d.historico && !(d.v >= 5)) { S.papel = d.personal ? 'aluno' : null; S.ficha.dias = JSON.stringify(S.alunos[0].agenda); }
    for (const h of S.historico) h.nome ??= BASE.treinos.find(t => t.id === h.id)?.nome || 'Treino antigo';
    for (const a of S.alunos) if (a.exemplo && !a.cad && !a.avs) Object.assign(a, avaliado());
    for (const a of S.alunos) if (a.mandada?.igual) mandou(a, a.mandada.em); else if (!a.exemplo && !a.mandada && d.v && !(d.v >= 6)) mandou(a, 0); // até a 0.30, tudo o que se escrevia ia na hora
    sincronizar(); };
  const valido = d => d && Array.isArray(d.historico) && Array.isArray(d.pesos) && d.config;
  const guardar = () => { if (MU.previa) return; try { localStorage.setItem(CHAVE, JSON.stringify({ ...S, alunos: S.alunos.map(magro) })); } catch { /* sem espaço ou bloqueado: segue só na memória */ } MU.nuvem?.logo(); MU.registros?.logo(); };
  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; } };

  const contasDe = h => { const l = Object.entries(h.ex || {}); return { series: l.reduce((s, [, x]) => s + x.filter(Boolean).length, 0), kg: l.reduce((s, [id, x]) => s + volume(id, x), 0), reps: l.reduce((s, [id, x]) => s + (EX[id]?.un ? 0 : x.reduce((a, b) => a + (b && !b[2] ? b[1] : 0), 0)), 0) }; };
  const frase = h => { if (h.aviso) return 'só o recado'; const f = h.falta ? `, ${h.falta > 1 ? 'faltaram' : 'faltou'} ${h.falta}${treinoFeito(h).etapas ? ' min' : ''}` : ''; return dito(h) + f; }, dito = h => { if (treinoFeito(h).etapas) return `${h.min} min`; const c = contasDe(h); return [quantos(c.series, 'série', 'séries'), c.kg ? `${fmt(c.kg, 0)} kg` : c.reps && quantos(c.reps, 'repetição', 'repetições')].filter(Boolean).join(', '); };
  // a hora em que começou e terminou. No cardio o relógio para nas pausas, então só dá para dizer o começo
  const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const horas = h => h.depois ? [] : [hora(h.data), ...(h.min && Object.keys(h.ex || {}).length ? [hora(h.data + h.min * 6e4)] : [])];
  const horario = h => { const [a, b] = horas(h); return !a ? '' : b ? `Das ${a} às ${b}` : `Começou às ${a}`; };
  const curto = (t, n = 90) => t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, '')}...` : t;
  // aviso: recado mandado sem nenhuma série. Chega ao personal, mas não conta como treino
  const feitos = () => S.historico.filter(h => !h.aviso);
  const vezes = id => feitos().filter(h => h.id === id);
  const comExercicio = id => S.historico.filter(h => h.ex?.[id]?.some(Boolean));
  const ultimaVez = id => comExercicio(id)[0]?.ex[id].filter(Boolean);
  const anterior = (id, i = 0) => { const s = comExercicio(id)[0]?.ex[id].filter(Boolean); return s && (s[i] || s[s.length - 1]); };
  const registrar = h => { h.nome ??= treinoDe(h.id)?.nome; while (S.historico.some(x => x.data === h.data)) h.data++; S.historico = [h, ...S.historico].sort((a, b) => b.data - a.data); };
  const cargaTxt = (e, kg) => { const l = e.varia?.map(x => x[1]).filter(Boolean); if (l?.length && e.tipo !== 'corpo') { const a = Math.min(...l), b = Math.max(...l); return `${a < b ? `${fmt(a)}–` : ''}${fmt(b)} kg`; } return e.tipo === 'corpo' || !kg ? '' : `${fmt(kg)} kg`; }; // 0 é carga livre: o personal não marcou peso

  // ---------- semana, de segunda a domingo
  function semana() {
    const hoje = zero(Date.now()), seg = somaDias(hoje, -((hoje.getDay() + 6) % 7)), sobra = feitos().filter(h => h.data >= +seg);
    const dias = Array.from({ length: 7 }, (_, i) => { const data = somaDias(seg, i); return { data, hoje: +data === +hoje, passou: data < hoje && iso(data) >= (S.ficha.desde || ''), treino: treinoDe(S.agenda[data.getDay()]) || null, feito: null }; });
    const pega = (d, f) => { const i = sobra.findIndex(h => h.id === d.treino.id && f(h)); if (i >= 0) d.feito = sobra.splice(i, 1)[0]; };
    for (const d of dias) if (d.treino) pega(d, h => iso(h.data) === iso(d.data)); // primeiro o que foi feito no dia certo
    for (const d of dias) if (d.treino && !d.feito) pega(d, () => true); // depois o que foi feito em outro dia da semana
    // dia de treino que passou em branco. Não conta o que veio antes de a ficha chegar aqui, nem o tempo de quem ficou 14 dias ou mais parado
    if (S.papel === 'aluno' && (!S.perfil.chegou || !TR.length)) S.perfil.chegou = iso(Date.now());
    const l = feitos(), ini = [S.perfil.chegou || '', ...(l.length ? [iso(l[l.length - 1].data)] : [])].sort()[0];
    const parou = d => { const a = l.find(h => h.data < +d), b = l.findLast(h => h.data >= +d); return !!a && (b ? b.data : Date.now()) - a.data >= 14 * 864e5; };
    for (const d of dias) d.falta = !!d.treino && !d.feito && d.passou && iso(d.data) >= ini && !parou(d.data);
    return dias;
  }

  // ---------- o aluno só faz o treino do dia dele. Extra não tem dia; ficha sem nenhum dia marcado pelo personal deixa escolher
  const semDias = () => !Object.values(S.agenda).some(Boolean);
  const feitoHoje = id => S.historico.some(h => h.id === id && !h.aviso && iso(h.data) === iso(Date.now()));
  function podeHoje(id) {
    const t = treinoDe(id); if (!t) return false;
    if (S.treino?.id === id || t.grupo !== 'semana') return true;
    if (feitoHoje(id)) return false;
    return semDias() || semana().some(d => d.hoje && d.treino?.id === id && !d.feito);
  }
  function porQueNao(id) { // em poucas palavras, no lugar do botão
    if (feitoHoje(id) || semana().some(d => d.hoje && d.treino?.id === id && d.feito)) return 'Feito';
    const l = [1, 2, 3, 4, 5, 6, 0].filter(d => S.agenda[d] === id), n = l.map(d => minuscula(DIAS[d]).replace('-feira', ''));
    return !n.length ? 'Sem dia marcado' : n.length === 1 ? `Só ${l[0] % 6 ? 'na' : 'no'} ${n[0]}` : `Só ${n.slice(0, -1).join(', ')} e ${n.at(-1)}`;
  }

  // ---------- avisos: só o que dá para saber pelo que está neste aparelho
  function avisos() {
    const l = [];
    const fim = S.ficha.ate ? -distancia(`${S.ficha.ate}T12:00`) : 99, peso = Math.max(0, ...S.pesos.map(p => p.data));
    if (fim <= 7) l.unshift({ id: `ficha:${S.ficha.ate}`, icone: 'treinos', nome: fim < 0 ? 'Sua ficha venceu' : fim ? `Sua ficha vence em ${quantos(fim, 'dia', 'dias')}` : 'Sua ficha vence hoje', sub: '', a: 'ir', v: 'personal' });
    if (peso && distancia(peso) >= 14) l.push({ id: `peso:${iso(peso)}`, icone: 'regua', nome: 'Anote seu peso', sub: `Faz ${distancia(peso)} dias`, a: 'ir', v: 'corpo' });
    return [...S.historico.filter(h => S.respostas[h.data]?.nova).map(h => ({ id: `resposta:${h.data}`, icone: 'conversa', nome: 'Seu personal respondeu', sub: esc(curto(S.respostas[h.data].txt)), a: 'ir', v: `feito:${h.data}` })), ...(MU.cad?.pendente() || []), ...l];
  }

  // ---------- som, vibração, tema e tela acesa
  let audio = null, trava = null, tAviso;
  const ligarAudio = () => { try { if (!audio) { audio = new AudioContext(); if (navigator.audioSession) navigator.audioSession.type = 'transient'; /* no iPhone, não para a música */ } if (audio.state !== 'running') audio.resume(); } catch { audio = null; } };
  function bip() {
    if (S.config.vibrar) navigator.vibrate?.([180, 90, 180, 90, 320]);
    if (!S.config.som || !audio) return;
    [[0, 660], [.18, 660], [.36, 990]].forEach(([q, hz]) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + q; o.frequency.value = hz; o.connect(g).connect(audio.destination);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.4, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.start(t); o.stop(t + .18);
    });
  }
  // sem botão, some no próximo toque: não fica cobrindo o que a pessoa quer apertar
  let someAviso = null; document.addEventListener('pointerdown', () => { someAviso?.(); someAviso = null; }, true);
  // botao: [nome, o que faz], para desfazer sem precisar perguntar antes. Com ele o aviso fica mais tempo
  const avisar = (txt, alto = false, botao = null) => {
    const a = $('aviso'), some = () => { a.classList.remove('on'); a.inert = true; }; a.textContent = txt; a.inert = false; a.classList.toggle('alto', !!alto); a.classList.toggle('topo', alto === 'topo'); a.classList.toggle('acao', !!botao); a.classList.add('on');
    if (botao) { const b = document.createElement('button'); b.textContent = botao[0]; b.onclick = () => { clearTimeout(tAviso); some(); botao[1](); }; a.append(b); }
    clearTimeout(tAviso); tAviso = setTimeout(some, botao ? 6500 : 2200); someAviso = botao ? null : some;
  };
  const raiz = document.documentElement, escuroDoSistema = matchMedia('(prefers-color-scheme:dark)');
  let temaMeu = !!window.temaPosto; // a abertura já pode ter posto
  function tema() {
    if (S.config.tema !== 'auto') { raiz.dataset.theme = S.config.tema === 'claro' ? 'light' : 'dark'; temaMeu = true; } else if (temaMeu) { delete raiz.dataset.theme; temaMeu = false; }
  }
  const escuro = () => raiz.dataset.theme ? raiz.dataset.theme === 'dark' : escuroDoSistema.matches;
  if (window.Aparelho?.cima) for (const n of ['cima', 'baixo']) document.documentElement.style.setProperty(`--${n}`, `${window.Aparelho[n]()}px`); // bordas do celular, já na primeira pintura
  const vibra = 'vibrate' in navigator, corDoTopo = document.querySelector('meta[name=theme-color]');
  async function acesa() {
    const cor = MU.marca.cores(), naMarca = quadro.dataset.topo === 'cor'; corDoTopo.content = naMarca ? cor.marca : cor.papel;
    const quer = S.config.tela && S.pilha[0] === 'hoje' && S.treino && S.treino.fase !== 'fim', claro = !escuro();
    if (window.Aparelho) { return window.Aparelho.tela(!!quer, claro, naMarca ? cor.sobre !== '#ffffff' : claro); } // dentro do APK
    try { if (quer && !trava && !document.hidden) { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => { trava = null; }); } else if (!quer && trava) await trava.release(); } catch { trava = null; }
  }
  escuroDoSistema.addEventListener('change', () => acesa());

  // ---------- navegação: uma pilha de telas. A primeira é sempre uma das abas de quem entrou
  const paginas = {}, acoes = {}, mudou = {}, rolagem = [], FORA = ['comeco', 'entrar', 'cadastro', 'login', 'esqueci', 'codigo'];
  const dentro = () => S.papel === 'personal' ? !!S.treinador : S.papel === 'aluno' && !!S.personal;
  const abasDe = () => S.papel === 'personal' ? ['alunos', 'fichas', 'avals', 'eu'] : ['inicio', 'trilha', 'evolucao', 'perfil'], casa = () => dentro() ? abasDe()[0] : 'comeco';
  let travado = 0, ultima = '';
  const topo = () => S.pilha[S.pilha.length - 1];
  const calmo = matchMedia('(prefers-reduced-motion:reduce)');
  function desenhar({ sentido = 0, foco = false } = {}) {
    const fora = !dentro(); if (S.pilha.some(r => FORA.includes(r) !== fora) || !fora && !abasDe().includes(S.pilha[0]) && !(S.papel === 'aluno' && S.pilha[0] === 'hoje')) S.pilha = [casa()];
    if (!fora && MU.cad?.semEmail()) S.pilha = ['seuEmail']; // acabou de entrar: uma pergunta só, antes de tudo
    else if (!fora && MU.cad?.presa()) S.pilha = ['anamnese']; // o personal pediu para liberar só depois da resposta
    if (topo() === 'hoje' && !MU.temTreino()) S.pilha = ['inicio']; // dia de descanso ou sem ficha: não há treino para abrir
    let [nome, arg] = topo().split(':'), p = paginas[nome]?.(arg);
    if (!p) { S.pilha = [casa()]; [nome, arg] = [casa()]; p = paginas[nome](); }
    const chave = topo() + (p.fase || ''), nova = chave !== ultima; ultima = chave;
    const abas = S.pilha.length === 1 && !p.semAbas; // as abas só aparecem nas telas principais
    MU.marca.aplicar(); const d = { tela: nome, fase: p.fase || '', topo: p.cor ? 'cor' : p.azul ? 'azul' : 'papel', abas: abas ? 1 : 0, cheio: p.cheio ? 1 : 0, fora: fora ? 1 : 0 }; Object.assign(quadro.dataset, d); Object.assign(app.dataset, d);
    const f = document.activeElement, marca = !nova && quadro.contains(f) && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${f.dataset.v ?? ''}"]` : '';
    const y = tela.scrollTop, filas = nova ? [] : [...quadro.querySelectorAll('#sobre [data-rola], #tela [data-rola]')].map(x => [x.className, x.scrollLeft]); $('sobre').innerHTML = p.sobre || ''; tela.innerHTML = ('titulo' in p && !p.semVolta ? `<header class="barra"><button class="icone" data-a="voltar" aria-label="Voltar">${ic('voltar')}</button>${p.titulo ? `<h1 tabindex="-1">${p.titulo}</h1>` : ''}${p.canto || ''}</header>` : '') + p.html;
    tela.scrollTop = nova ? (sentido < 0 ? rolagem[S.pilha.length] || 0 : 0) : y; if (nova) quadro.scrollTop = 0;
    if (filas.some(x => x[1])) [...quadro.querySelectorAll('#sobre [data-rola], #tela [data-rola]')].forEach((x, i) => { if (filas[i]?.[0] === x.className) x.scrollLeft = filas[i][1]; }); // a fila fica onde o dedo deixou
    $('rodape').innerHTML = p.rodape || ''; $('rodape').hidden = !p.rodape;
    $('abas').hidden = !abas; $('abas').dataset.n = abasDe().length; $('abas').dataset.lado = S.papel || ''; document.querySelectorAll('#abas button').forEach(b => { b.hidden = !abasDe().includes(b.dataset.v); b.dataset.v === S.pilha[0] ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
    MU.palco.mostrar(p.palco || null); p.depois?.();
    if (nova) travado = performance.now() + (p.fase ? 380 : 180); // o segundo toque de um toque duplo não vale na tela nova
    if (nova && sentido && !calmo.matches) tela.animate([{ opacity: 0, transform: `translateX(${sentido * 14}px)` }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.23,1,.32,1)' });
    if (foco) (quadro.querySelector('h1') || tela).focus({ preventScroll: true }); else if (marca) quadro.querySelector(marca)?.focus({ preventScroll: true });
    MU.andamento?.(); acesa(); guardar();
  }
  const ir = rota => { rolagem[S.pilha.length] = tela.scrollTop; S.pilha.push(rota); desenhar({ sentido: 1, foco: true }); };
  const voltar = () => { if (S.pilha.length > 1) S.pilha.pop(); desenhar({ sentido: -1, foco: true }); };
  const aba = id => { MU.aoTrocarAba?.(id); MU.nuvem?.olhar(); S.pilha = [id]; ultima = ''; desenhar({ foco: true }); };
  Object.assign(acoes, { ir, voltar, aba });
  app.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b || performance.now() < travado) return; acoes[b.dataset.a](b.dataset.v, b); });
  app.addEventListener('change', ev => { const c = ev.target.dataset.c; if (c) { mudou[c](ev.target); guardar(); } });
  app.addEventListener('focusin', ev => { if (ev.target.matches('.passo input')) ev.target.select(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('input:not([type=checkbox])')) ev.target.blur(); });

  // ---------- folhas que sobem
  let naFolha = {};
  function abrir(titulo, html, aoClicar = {}) {
    naFolha = aoClicar; $('folha-corpo').innerHTML = `<div class="topo"><h2 id="folha-titulo" tabindex="-1">${titulo}</h2><button class="icone" data-f="fechar" aria-label="Fechar">${ic('x')}</button></div>${html}`;
    if (!folha.open) folha.showModal(); folha.scrollTop = 0; $('folha-titulo').focus({ preventScroll: true });
  }
  const fechar = () => folha.close();
  folha.addEventListener('click', ev => {
    if (ev.target === folha) return fechar();
    const b = ev.target.closest('[data-f]'); if (!b) return;
    if (b.dataset.f === 'fechar') fechar(); else naFolha[b.dataset.f]?.(b.dataset.v, b);
  });
  const numero = (id, a, b, passo = 1) => { const v = parseFloat(String($(id)?.value ?? '').replace(',', '.')); return Number.isFinite(v) ? lim(Math.round(v / passo) * passo, a, b) : null; };

  // botão voltar do Android: fecha a folha, depois volta uma tela. false quer dizer "pode sair"
  window.voltarTela = () => {
    if (folha.open) fechar();
    else if (MU.perto.fechar()) return true;
    else if (topo() === 'hoje' && S.treino?.fase === 'fim') acoes.retomar();
    else if (S.pilha.length > 1) voltar();
    else if (topo() !== casa()) aba(casa());
    else return false;
    return true;
  };

  // ---------- ícones, todos com o mesmo traço
  const TRACOS = {
    hoje: 'M6.500 3.500h11a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM10 8.800l5 3.200-5 3.200z', trilha: 'M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 19h7.500a3.500 3.500 0 0 0 0-7h-7a3.500 3.500 0 0 1 0-7H16', ajuda: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.300-1 .800-1 1.500v.200M12 16.800v.100', alerta: 'M12 4l9 16H3zM12 10v4.500M12 17.300v.100', inicio: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', treinos: 'M8 5H5.500v16h13V5H16M9 3h6v4H9zM9 12h6M9 16h6', halter: 'M3 9.500v5M6.500 7v10M17.500 7v10M21 9.500v5M6.500 12h11', mais: 'M12 5v14M5 12h14', sino: 'M6 17v-6a6 6 0 0 1 12 0v6l1.500 2h-15zM10 22h4', zap: 'M3.500 20.500l1.300-4.600A8.500 8.500 0 1 1 8.100 19.200zM9 8.200c-.300 3.700 3 7 6.800 6.800l.400-1.900-2-.900-1 1c-1-.500-1.700-1.200-2.200-2.200l1-1-.900-2z', regua: 'M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M18.500 8v3', arquivo: 'M6 3h8l4 4v14H6zM14 3v4h4', avaliacao: 'M8 5H5.500v16h13V5H16M9 3h6v4H9zM8.500 14l2.500 2.500 4.500-5', evolucao: 'M4 19V5M4 19h16M8 15l4-5 3 3 5-7', perfil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c1-4 4-5.5 7.500-5.500s6.500 1.500 7.500 5.500',
    voltar: 'M15 5l-7 7 7 7', volta: 'M4 9h13l-3.500-3.500M20 15H7l3.500 3.500', seta: 'M9 6l6 6-6 6', rosto1: 'M12 3a9 9 0 1 0 .01 0M9 9.500v.6M15 9.500v.6M7.800 13.200q4.200 5.400 8.400 0z', rosto2: 'M12 3a9 9 0 1 0 .01 0M9 9.500v.6M15 9.500v.6M8.500 14.500q3.500 2 7 0', rosto3: 'M12 3a9 9 0 1 0 .01 0M8 9l2.200 1M16 9l-2.200 1M8.500 16q3.500-3 7 0', pausa: 'M8.500 5v14M15.500 5v14', x: 'M6 6l12 12M18 6L6 18', visto: 'M5 13l5 5L20 7', meio: 'M6 12h12', busca: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.300 15.300L20 20', lupa: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.300 15.300L20 20M10.500 8v5M8 10.500h5', vira: 'M4 9.500A8.500 8.500 0 0 1 19 7M20 3v5h-5M20 14.500A8.500 8.500 0 0 1 5 17M4 21v-5h5', girar: 'M20 12a8 8 0 1 1-2.600-5.900M20 3v4h-4', pausa: 'M9 6v12M15 6v12', toca: 'M8 5l11 7-11 7z', lista: 'M4 6h16M4 12h16M4 18h10', lapis: 'M4 20l1-4L16 5l3 3L8 19z',
    calendario: 'M5 6h14v14H5zM5 10h14M9 3.500V7M15 3.500V7', conversa: 'M4 5h16v11H10l-5 4v-4H4z', recibo: 'M6 3.500h12v17l-3-2-3 2-3-2-3 2zM9.500 8.500h5M9.500 12.500h5', ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', lua: 'M19 14.500A8 8 0 0 1 9.500 5 8 8 0 1 0 19 14.500z',
    alunos: 'M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 19.500c.800-3.300 3.300-5 6.500-5s5.700 1.700 6.500 5M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 15c1.900.700 3 2.200 3.500 4.500', copiar: 'M9 9h11v11H9zM5.500 15H4V4h11v1.500', sobe: 'M12 19V5M6 11l6-6 6 6', desce: 'M12 5v14M6 13l6 6 6-6', lixo: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', busca: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.300 15.300L20 20'
  };
  TRACOS.abre = 'M6 9.500l6 6 6-6'; TRACOS.fichas = TRACOS.treinos; TRACOS.avals = TRACOS.regua; TRACOS.eu = TRACOS.perfil;
  TRACOS.semcamera = 'M8 5.800 9 5h6l1.500 2.500H20a1 1 0 0 1 1 1V17M18 19H4a1 1 0 0 1-1-1V8.500a1 1 0 0 1 1-1h1.500M9.300 10.800a3.500 3.500 0 0 0 4.900 4.900M3 3l18 18'; TRACOS.desfazer = 'M8.500 14.500 4 10l4.500-4.500M4 10h10a5.500 5.500 0 0 1 0 11h-3'; TRACOS.brilho = 'M12 3l2.200 6.300L20.500 12l-6.300 2.700L12 21l-2.200-6.300L3.500 12l6.300-2.700z'; TRACOS.filtro = 'M12 13.500a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8 20.500a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM16 20.500a5 5 0 1 0 0-10 5 5 0 0 0 0 10z'; TRACOS.menos = 'M5 12h14'; TRACOS.pecas = 'M4 4h7v7H4zM17 3.500l3.800 6.500h-7.600zM7.500 13.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7M14 14h6.500v6.500H14z';
  Object.assign(TRACOS, {
    imagem: 'M5 4.500h14a1.500 1.500 0 0 1 1.500 1.500v12a1.500 1.500 0 0 1-1.500 1.500H5A1.500 1.500 0 0 1 3.500 18V6A1.500 1.500 0 0 1 5 4.500zM8.500 10.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM3.500 17l5-4.500 3.500 3 3.500-4 5 4.500', baixar: 'M12 3.500v11.500M7 10.500l5 5 5-5M4.500 20h15', gota: 'M12 3.500c3.500 4 6 7 6 10.500a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-10.500z', meia: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 3v18M12 8h7.500M12 12h9M12 16h7.500', enviar: 'M12 15V3.500M7.500 8L12 3.500 16.500 8M5 12.500V20h14v-7.500', fogo: 'M12 21a6.500 6.500 0 0 0 6.500-6.500c0-4.500-4-6-4.500-11-3 1.500-4.500 4-4.300 6.700C8.500 9.500 8 8.500 8 7.500c-1.600 1.900-2.500 4.400-2.500 7A6.500 6.500 0 0 0 12 21z',
    cadeado: 'M7 11h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3', relogio: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.500V12l3 2', olho: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    camera: 'M4 7.500h3.500L9 5h6l1.500 2.500H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.500a1 1 0 0 1 1-1zM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z', som: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', treme: 'M9 4.500h6a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1zM4.500 9v6M19.500 9v6',
    sol: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400', faisca: 'M12 3l2 6.500 6.500 2.500-6.500 2.500-2 6.500-2-6.500L3.500 12 10 9.500z', carta: 'M4 5.500h16v13H4zM4.500 6.500L12 12.500l7.500-6'
  });
  const ic = (n, classe = '') => `<svg class="ic ${classe}" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRACOS[n]}"/></svg>`;

  // um dado curto: o desenho diz o que é, o valor fica ao lado. dito é o que o leitor de tela fala no lugar
  const dado = (i, txt, classe = '', dito = '') => `<span class="dado ${classe}">${i ? ic(i) : ''}${dito ? `<span class="oculto">${dito}</span><span aria-hidden="true">${txt}</span>` : txt}</span>`;
  // blocos lado a lado: desenho, uma palavra e a situação
  const quadros = l => `<div class="quadros">${l.map(([rota, i, nome, sub = '', dito = '', classe = '']) => `<button class="quadro ${classe}" data-a="ir" data-v="${rota}"${dito ? ` aria-label="${nome}: ${dito}"` : ''}>${ic(i)}<b>${nome}</b>${sub}</button>`).join('')}</div>`;

  // de quem é a tela: rosto e nome no canto da barra, em vez de um título a mais
  const dono = a => `<span class="dono">${MU.retrato('', a)}<b>${esc(MU.primeiro(a) || a.nome)}</b></span>`;
  // põe a versão nova de uma linha ou de um bloco no lugar da que está na tela, só se mudou, sem tirar o foco
  const trocar = (rota, html, onde = '') => { // onde: quando a mesma pessoa aparece em dois lugares da tela
    const v = tela.querySelector(`${onde} [data-v="${rota}"]`); if (!v) return; const t = document.createElement('template'); t.innerHTML = html; const n = t.content.querySelector('[data-v]');
    if (n.innerHTML !== v.innerHTML) v.innerHTML = n.innerHTML; v.className = n.className; const l = n.getAttribute('aria-label'); if (l) v.setAttribute('aria-label', l); else v.removeAttribute('aria-label');
  };

  return { repsVaria, feitos, temRascunho, mandou, poeEx, limpo, TIPOS, copia, S, EX, TR, ultimaVez, escuro, dado, quadros, dono, trocar, VERSAO, vibra, $, app, tela, folha, lim, fmt, relogio, esc, minuscula, maiuscula, quantos, DIAS, zero, somaDias, distancia, iso, diaMes, quando, diaLongo, treinoDe, itensDe, JUNTOS, circuito, juntoNome, topoJunto, blocosDe, seguidos, soltar, pedidas, porJunto, juntos, falta, zapTxt, nomes, PARTES, regioesDe, nomeRegiao, porMusculo, musculosDe, minutosDe, resumoDe, letraDe, volume, novo, trocarTudo, valido, guardar, ler, contasDe, frase, horas, horario, vezes, comExercicio, anterior, registrar, cargaTxt, unDe, contagem, serieTxt, seriesTxt, semana, semDias, podeHoje, porQueNao, avisos, ligarAudio, bip, avisar, tema, acesa, paginas, acoes, mudou, abas: abasDe, casa, dentro, treinoFeito, alunoDe, meuAluno, trocarAluno, sincronizar, molde, branco, copia, SEM_DIAS, fimDoMesQueVem, topo, desenhar, ir, voltar, aba, abrir, fechar, numero, ic, calmo, quadro, travado: () => performance.now() < travado, travar: ms => { travado = performance.now() + ms; } };
})();
