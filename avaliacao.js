// A avaliação física: o personal anota o que mediu, o aplicativo faz as contas (contas.js) e os dois veem a evolução.
{
const { S, $, esc, ic, fmt, iso, quando, minuscula, juntos, paginas, acoes, mudou, avisar, desenhar, guardar, ir, linha, vazio, opcoes, alunoDe, meuAluno, dado, quadros, diaMes } = MU, { FITA, DOBRAS, BALANCA, TRES, GUEDES, RITMO, analisar } = MU.contas;
const dono = id => S.papel === 'aluno' ? meuAluno()?.id === id ? meuAluno() : null : alunoDe(id);
const cadDe = a => S.papel === 'aluno' ? MU.cad.meu() : MU.cad.deUm(a), emOrdem = a => [...a.avs || []].sort((x, y) => x.data - y.data);
const dataTxt = t => diaMes(t) + (new Date(t).getFullYear() === new Date().getFullYear() ? '' : ` ${new Date(t).getFullYear()}`);
const dados = a => { if (S.papel === 'aluno') return { pesos: S.pesos, medidas: S.medidas, ia: '' }; const v = MU.acompanhar.ver(a, true); return { pesos: v.pesos, medidas: v.medidas, ia: v.ia || '' }; };

// ---------- evolução: uma linha de cada vez. A gordura só se compara com a do mesmo método
const doMetodo = (r, nome) => r.metodos.find(m => m[0] === nome)?.[1] || 0;
const porDia = l => { const d = {}; for (const x of l) d[iso(x.t)] = x; return Object.values(d).sort((a, b) => a.t - b.t); };
function series(a) {
  const l = emOrdem(a), c = cadDe(a), D = dados(a), r = l.map(x => ({ t: x.data, x, r: analisar(x, c) })), metodo = [...r].reverse().find(q => q.r.metodo)?.r.metodo, g = r.map(q => ({ t: q.t, kg: q.x.peso, v: metodo ? doMetodo(q.r, metodo) : 0 })).filter(q => q.v);
  const ponto = (un, casas = 1) => q => ({ t: q.t, v: Math.round(q.v * 10) / 10, txt: `${fmt(q.v, casas)}${un}`, de: q.de || 'avaliação' });
  return { peso: { nome: 'Peso', un: ' kg', p: porDia([...D.pesos.map(p => ({ t: p.data, v: p.kg, de: 'pesagem' })), ...l.filter(x => x.peso).map(x => ({ t: x.data, v: x.peso }))]).map(ponto(' kg')) },
    gordura: { nome: 'Gordura', un: '%', p: g.map(ponto('%')), nota: metodo && `Por ${minuscula(metodo)}` },
    magra: { nome: 'Massa magra', un: ' kg', p: g.filter(q => q.kg).map(q => ({ t: q.t, v: q.kg * (1 - q.v / 100) })).map(ponto(' kg')), nota: metodo && `Gordura por ${minuscula(metodo)}` },
    cintura: { nome: 'Cintura', un: ' cm', p: porDia([...D.medidas.filter(m => m.cintura).map(m => ({ t: m.data, v: m.cintura, de: 'medida anotada' })), ...l.filter(x => x.fita?.cintura).map(x => ({ t: x.data, v: x.fita.cintura }))]).map(ponto(' cm')) } };
}
let olhando = 'peso';
function evolucao(a) {
  const s = Object.entries(series(a)).filter(([, x]) => x.p.length > 1); if (!s.length) return '';
  const [k, x] = s.find(([k]) => k === olhando) || s[0], u = x.p[x.p.length - 1], p = x.p[0];
  return `<section class="bloco"><h2>Evolução</h2>${s.length > 1 ? opcoes('verSerie', s.map(([k, x]) => [k, x.nome]), k) : ''}
    <div class="destaque"><p class="valor">${fmt(u.v, 1)}<small>${x.un}</small></p><p class="fraco">${MU.mudanca(Math.round((u.v - p.v) * 10) / 10, x.un === '%' ? 'pontos' : x.un.trim(), p.t)}</p></div><p class="nota">${[p, u].map(q => `${fmt(q.v, 1)}${x.un}: ${q.de} de ${dataTxt(q.t)}`).join(' → ')}</p>${MU.grafico(x.p.slice(-14), x.un)}${x.nota ? `<p class="nota">${x.nota}</p>` : ''}</section>`;
}
acoes.verSerie = k => { olhando = k; desenhar(); };
const resumo = (x, c) => { const r = analisar(x, c); return [x.peso ? `${fmt(x.peso, 1)} kg` : '', r.gordura ? `${fmt(r.gordura, 1)}% gordura` : r.imc ? `IMC ${fmt(r.imc, 1)}` : ''].filter(Boolean).map(t => dado('', t)).join('') || dado('regua', 'Só medidas'); };
const lista = a => `<ul class="lista">${emOrdem(a).reverse().map(x => linha(`avaliacao:${a.id}/${x.data}`, `<span class="foto">${ic('regua')}</span>`, dataTxt(x.data), resumo(x, cadDe(a)))).join('')}</ul>`;

// a aba do personal: quem nunca foi avaliado primeiro, depois quem está há mais tempo sem avaliação
paginas.avals = () => {
  const l = S.alunos.map(a => ({ a, u: emOrdem(a).pop() })).sort((p, q) => (p.u?.data || 0) - (q.u?.data || 0));
  return { html: `<section class="bloco"><h1 tabindex="-1">Avaliações</h1>${l.length ? `<ul class="lista">${l.map(({ a, u }) => linha(`avaliacoesDe:${a.id}`, MU.retrato('', a), esc(a.nome), u ? dado('calendario', dataTxt(u.data), '', `Última ${quando(u.data)}`) + resumo(u, cadDe(a)) : dado('calendario', 'Nunca', 'olho', 'Nunca avaliado'))).join('')}</ul>` : ''}${l.some(q => q.u && !q.a.exemplo) ? '<button class="link so" data-a="avCsvTodos">Exportar planilha</button>' : ''}</section>${l.length ? '' : vazio('alunos', 'Nenhum aluno ainda')}` };
};
paginas.avaliacoesDe = id => {
  const a = alunoDe(id); if (!a) return null; const v = MU.acompanhar.ver(a, true), tem = a.avs?.length, rodape = `<button class="grande" data-a="avaliar" data-v="${id}">Nova avaliação</button>`, titulo = 'Avaliações', canto = MU.dono(a), e = evolucao(a);
  if (!tem && !e) return { titulo, canto, rodape, html: a.cad?.pa?.length ? `${pressoes(a)}<p class="nota meio">Nenhuma avaliação ainda</p>` : `${vazio('regua', 'Nenhuma ainda')}${pressoes(a)}` };
  return { titulo, canto, rodape, depois: MU.ligarGrafico, html: `<section class="bloco">${v.erro ? '<p class="nota" role="status">Sem resposta do servidor. O que o aluno anotou pode estar faltando.</p>' : ''}${tem ? `${lista(a)}${botaoComparar(a)}<button class="link so" data-a="avCsv" data-v="${id}">Exportar planilha</button>` : `<p>${dado('lapis', 'Só o que o aluno anotou')}</p>`}</section>${pressoes(a)}${e}` };
};
// ---------- pressão e batimento de um dia, sem avaliação inteira. Só os números, do personal
const pressoes = a => {
  const l = [...a.cad?.pa || []].reverse(), item = ([t, pa, bpm]) => `<li><button class="linha" data-a="anotaPressao" data-v="${a.id}/${t}"><span class="txt"><b class="num">${[pa, bpm ? `${bpm} bpm` : ''].filter(Boolean).join(' · ')}</b><small>${dataTxt(t)}</small></span>${ic('seta')}</button></li>`;
  return `<section class="bloco"><h2>Pressão e batimentos</h2>${l.length ? `<ul class="lista">${l.slice(0, 3).map(item).join('')}</ul>` : ''}${l.length > 3 ? `<details class="grupo"><summary>Mais antigas${ic('desce')}</summary><ul class="lista">${l.slice(3).map(item).join('')}</ul></details>` : ''}<button class="contorno" data-a="anotaPressao" data-v="${a.id}">Anotar pressão e batimento</button></section>`;
};
function guardaPressoes(a, l) {
  const pa = l.sort((x, y) => x[0] - y[0]).slice(-200);
  a.cad = { ...MU.cad.vazio, ...a.cad, em: a.cad?.em || 1e12 }; // sem cadastro ainda, o mais antigo possível: o que o aluno escrever continua valendo
  if (pa.length) a.cad.pa = pa; else delete a.cad.pa; guardar(); MU.nuvem.logo(0); MU.fechar(); desenhar();
}
acoes.anotaPressao = arg => {
  const [id, t] = arg.split('/'), a = alunoDe(id), x = a.cad?.pa?.find(q => q[0] === +t);
  MU.abrir('Pressão e batimento', `<label class="campo">Data<input type="date" id="pa-data" max="${iso(Date.now())}" value="${iso(x?.[0] || Date.now())}"></label><div class="dois"><label class="campo">Pressão<input id="pa-p" maxlength="11" autocomplete="off" placeholder="120/80" value="${esc(x?.[1] || '')}"></label><label class="campo">Batimentos<input id="pa-b" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="72" value="${x?.[2] || ''}"></label></div><p id="pa-erro" class="recado" role="alert"></p>
    <button class="grande" data-f="salvar">Salvar</button>${x ? '<button class="link perigo so" data-f="apagar">Apagar</button>' : ''}`, {
    salvar() {
      const pa = lerPressao($('pa-p').value), b = $('pa-b').value.trim(), bpm = b ? Math.round(+b.replace(',', '.')) : 0, erro = t => { $('pa-erro').textContent = t; };
      if (pa.erro) return erro('Pressão: escreva como 120/80.'); if (b && !(bpm >= 30 && bpm <= 220)) return erro('Batimentos: de 30 a 220.'); if (!pa.v && !bpm) return erro('Anote a pressão ou o batimento.');
      const dia = $('pa-data').value || iso(Date.now()); let quando = x && iso(x[0]) === dia ? x[0] : dia === iso(Date.now()) ? Date.now() : new Date(`${dia}T12:00`).getTime(); if (!(quando >= 1e12) || quando > Date.now()) quando = Date.now();
      guardaPressoes(a, [...(a.cad?.pa || []).filter(q => q !== x), [quando, pa.v, bpm]]); avisar('Anotado');
    },
    apagar() { const antes = [...a.cad.pa]; guardaPressoes(a, antes.filter(q => q !== x)); avisar('Apagado', false, ['Desfazer', () => guardaPressoes(a, antes)]); }
  });
};
// todas as avaliações numa planilha que o Excel em português abre direto. Só entram as colunas que têm algum número
// as mesmas colunas para um aluno ou para todos; coluna sem nada em nenhuma linha fica de fora
const planilhaDe = alunos => {
  const n = v => v || v === 0 ? String(Math.round(v * 100) / 100).replace('.', ',') : '';
  const colunas = [['Data', x => new Date(x.data).toLocaleDateString('pt-BR')], ['Peso (kg)', x => n(x.peso || '')], ['Altura (cm)', x => n(x.altura || '')], ['IMC', (x, r) => r.imc ? n(Math.round(r.imc * 10) / 10) : ''], ['Gordura (%)', (x, r) => r.gordura ? n(Math.round(r.gordura * 10) / 10) : ''], ['Método da gordura', (x, r) => r.gordura ? METODO[r.metodo] || r.metodo || '' : ''], ['Pressão', x => x.pressao || ''], ['Batimentos (bpm)', x => n(x.bpm || '')],
  ...Object.entries(FITA).map(([k, nome]) => [`${nome} (cm)`, x => n(x.fita?.[k] || '')]), ...Object.entries(DOBRAS).map(([k, nome]) => [`${nome} (mm)`, x => n(x.dobras?.[k] || '')]), ...Object.entries(BALANCA).map(([k, [nome, un]]) => [`${nome} (${un})`, x => n(x.balanca?.[k] || '')])];
  const todas = alunos.flatMap(a => { const c = cadDe(a); return emOrdem(a).map(x => { const r = analisar(x, c); return { a, x, v: colunas.map(([, f]) => f(x, r)) }; }); }), usa = colunas.map((_, i) => todas.some(q => q.v[i]));
  return { todas, linhas: [colunas.map(q => q[0]), ...todas.map(q => q.v)].map(v => v.filter((_, i) => usa[i])) };
};
acoes.avCsv = id => {
  const a = alunoDe(id), { todas, linhas } = planilhaDe([a]);
  MU.papel.planilha(a.nome, linhas, todas[todas.length - 1].x.data);
};
// a aba inteira numa planilha só, com o nome na primeira coluna. O aluno de exemplo não vai
acoes.avCsvTodos = () => {
  const { todas, linhas } = planilhaDe(S.alunos.filter(a => !a.exemplo).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))); if (!todas.length) return;
  MU.papel.planilha('Todos', linhas.map((v, i) => [i ? todas[i - 1].a.nome.replace(/^[=+@-]+/, '') : 'Aluno', ...v]), Date.now());
};

// o aluno vê a mesma evolução, e a anamnese e o peso que ele mesmo anota
paginas.avaliacoes = () => {
  const a = meuAluno(), l = [...S.pesos].sort((x, y) => y.data - x.data)[0], em = MU.cad.enviada(), deve = MU.cad.deve();
  return { titulo: 'Avaliações', depois: MU.ligarGrafico, html: `<section class="bloco">${quadros([['anamnese', 'avaliacao', 'Anamnese', deve ? dado('alerta', 'Responder', 'olho') : em ? dado('visto', diaMes(em), 'bom') : '', deve ? 'seu personal pediu a resposta' : em ? `enviada ${quando(em)}` : 'ainda não respondida', deve ? 'vivo' : ''],
      ['corpo', 'evolucao', 'Peso e medidas', l ? dado('', `${fmt(l.kg, 1)} kg`) : '', l ? `${fmt(l.kg, 1)} kg, ${quando(l.data)}` : 'nada anotado ainda']])}</section>
    <section class="bloco"><h2>Do seu personal</h2>${a?.avs?.length ? lista(a) + botaoComparar(a) : '<p class="fraco">Nenhuma ainda</p>'}</section>${a ? evolucao(a) : ''}` };
};

// ---------- duas datas lado a lado: o valor de cada uma e a diferença, sem dizer se é bom ou ruim
const escolha = {};
const botaoComparar = a => a.avs.length > 1 ? `<button class="contorno" data-a="ir" data-v="comparar:${a.id}">Comparar duas datas</button>` : '';
const sinal = n => n > 0 ? `+${fmt(n, 1)}` : n < 0 ? `−${fmt(-n, 1)}` : '0';
function linhasDe(x, y, c) {
  const r = analisar(x, c), q = analisar(y, c), G = {};
  // a gordura só se compara com a do mesmo método
  const [novo, velho] = y.data >= x.data ? [q, r] : [r, q], metodo = [...novo.metodos, ...velho.metodos].map(m => m[0]).find(n => doMetodo(r, n) && doMetodo(q, n)), ga = metodo ? doMetodo(r, metodo) : r.gordura, gb = metodo ? doMetodo(q, metodo) : q.gordura, mesmo = !!metodo;
  const l = (grupo, nome, a, b, comparavel = true) => { if (a || b) (G[grupo] ??= []).push([nome, a ? fmt(a, 1) : '—', b ? fmt(b, 1) : '—', a && b && comparavel ? sinal(seg(seg(b) - seg(a))) : '—']); };
  l('Corpo', 'Peso (kg)', x.peso, y.peso); l('Corpo', 'IMC', r.imc, q.imc);
  l('Corpo', `Gordura (%)${mesmo ? `<small>${METODO[metodo]}${metodo === novo.metodo ? '' : ' · o que as duas têm'}</small>` : ga && gb ? '<small>Métodos diferentes</small>' : ''}`, ga, gb, mesmo);
  const kg = (a, g, magra) => a.peso && g ? a.peso * (magra ? 1 - g / 100 : g / 100) : 0;
  l('Corpo', 'Massa magra (kg)', kg(x, ga, true), kg(y, gb, true), mesmo); l('Corpo', 'Massa gorda (kg)', kg(x, ga), kg(y, gb), mesmo);
  if (x.pressao || y.pressao) { const [a, b] = [x.pressao, y.pressao].map(p => p?.split('/').map(Number)); (G['Coração em repouso'] ??= []).push(['Pressão', x.pressao || '—', y.pressao || '—', a && b ? `${sinal(b[0] - a[0])}/${sinal(b[1] - a[1])}` : '—']); }
  l('Coração em repouso', 'Batimentos (bpm)', x.bpm, y.bpm);
  for (const [k, n] of Object.entries(FITA)) l('Medidas (cm)', n, x.fita?.[k], y.fita?.[k]);
  for (const [k, n] of Object.entries(DOBRAS)) l('Dobras (mm)', n, x.dobras?.[k], y.dobras?.[k]);
  for (const [k, [n, un]] of Object.entries(BALANCA)) l('Bioimpedância', `${n} (${un})`, x.balanca?.[k], y.balanca?.[k]);
  return G;
}
paginas.comparar = id => {
  const a = dono(id), l = a ? emOrdem(a) : []; if (l.length < 2) return S.papel === 'aluno' ? paginas.avaliacoes() : a ? paginas.avaliacoesDe(id) : null;
  const tem = t => l.some(x => x.data === t), [p, s] = escolha[id] || [], de = tem(p) ? p : l[l.length - 2].data, ate = tem(s) ? s : l[l.length - 1].data, eu = S.papel === 'aluno';
  const nome = t => dataTxt(t) + (l.some(x => x.data !== t && iso(x.data) === iso(t)) ? `, ${new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : '');
  const datas = [de, ate].sort((x, y) => x - y), [x, y] = datas.map(t => l.find(q => q.data === t)), quais = datas.map(nome);
  const campo = (n, rotulo, v) => `<label class="campo">${rotulo}<select id="co-${n}" name="${id}/${n}" data-c="comparar">${[...l].reverse().map(q => `<option value="${q.data}"${q.data === v ? ' selected' : ''}>${nome(q.data)}</option>`).join('')}</select></label>`;
  const tabela = ([grupo, linhas]) => `<section class="bloco"><h2>${grupo}</h2><table class="compara"><thead><tr><th scope="col">${quais[0]}</th><th scope="col">${quais[1]}</th><th scope="col">Diferença</th></tr></thead>${linhas.map(([n, antes, depois, d]) => `<tbody><tr><th colspan="3" scope="rowgroup">${n}</th></tr><tr><td>${antes}</td><td>${depois}</td><td>${d}</td></tr></tbody>`).join('')}</table></section>`;
  return { titulo: 'Comparar', canto: eu ? '' : MU.dono(a), depois: eu ? undefined : MU.fotos.encher, html: `<section class="bloco"><div class="compara-datas">${campo('de', 'Uma data', de)}${campo('ate', 'Outra data', ate)}</div>${de === ate ? '<p class="fraco" role="status">Escolha duas datas diferentes</p>' : ''}</section>
    ${de === ate ? '' : (eu ? '' : MU.fotos.lado(id, datas, quais)) + Object.entries(linhasDe(x, y, cadDe(a))).map(tabela).join('') + `<section class="bloco"><button class="contorno" data-a="comparaPdf" data-v="${id}/${datas[0]}/${datas[1]}">PDF da comparação</button></section>`}` };
};
mudou.comparar = el => { const [id, n] = el.name.split('/'), v = k => +$(`co-${k}`).value; escolha[id] = [v('de'), v('ate')]; desenhar(); $(`co-${n}`)?.focus({ preventScroll: true }); };
acoes.comparaPdf = arg => { const [id, de, ate] = arg.split('/'), a = dono(id), l = a.avs; MU.papel.comparacao(a, l.find(x => x.data === +de), l.find(x => x.data === +ate)); };
acoes.avPdf = arg => { const { a, x } = acharAv(arg); MU.papel.avaliacao(a, x); };

// ---------- o resultado de uma avaliação
const tom = t => t ? `<span class="tom ${t[1]}">${t[0]}</span>` : '';
const valor = (nome, v, sub = '') => `<li><div class="linha"><span class="txt"><b>${nome}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="fim num largo">${v}</span></div></li>`;
const secao = (nome, l, fim = '') => { const x = l.filter(Boolean).join(''); return x || fim ? `<section class="bloco"><h2>${nome}</h2>${x ? `<ul class="lista">${x}</ul>` : ''}${fim}</section>` : ''; };
const seg = n => Math.round(n * 10) / 10, abre = (nome, dentro) => `<details class="grupo"><summary>${nome}${ic('desce')}</summary>${dentro}</details>`;
paginas.avaliacao = arg => {
  const [id, data] = arg.split('/'), a = dono(id), l = a ? emOrdem(a) : [], i = l.findIndex(x => x.data === +data), x = l[i]; if (!x) return a && S.papel !== 'aluno' ? paginas.avaliacoesDe(id) : a ? paginas.avaliacoes() : null;
  const c = cadDe(a), r = analisar(x, c), y = l[i - 1], q = y && analisar(y, c), eu = S.papel === 'aluno', g = q && r.metodo ? doMetodo(q, r.metodo) : 0;
  const dif = (n, o, un) => o ? MU.mudanca(seg(seg(n) - seg(o)), un, y.data) : '', faixa = (p, f = 0) => `${fmt(p[0], f)} a ${fmt(p[1], f)}`, com = (...t) => t.filter(Boolean).join('<br>');
  const falta = [c.sexo ? '' : 'sexo', r.anos ? '' : 'nascimento', r.altura ? '' : 'altura'].filter(Boolean), B = x.balanca || {}, F = x.fita || {}, D = x.dobras || {};
  return { titulo: 'Avaliação', canto: eu ? '' : MU.dono(a), depois: eu ? undefined : MU.fotos.encher, html: `<section class="bloco"><p class="dados">${dado('calendario', dataTxt(x.data))}</p>
      ${r.gordura ? `<div class="destaque"><p class="valor">${fmt(r.gordura, 1)}<small>% de gordura</small></p><p class="fraco">${com(tom(r.gorduraTxt), `Por ${METODO[r.metodo]}`, dif(r.gordura, g, 'pontos'))}</p></div>${r.magra ? `<div class="divide" role="img" aria-label="${fmt(r.magra, 1)} kg de massa magra e ${fmt(r.gorda, 1)} kg de gordura"><i style="flex:${r.magra.toFixed(1)}"></i><i style="flex:${r.gorda.toFixed(1)}"></i></div><div class="divide-txt"><span><b class="num">${fmt(r.magra, 1)} kg</b>massa magra</span><span><b class="num">${fmt(r.gorda, 1)} kg</b>gordura</span></div>` : ''}`
        : x.peso ? `<div class="destaque"><p class="valor">${fmt(x.peso, 1)}<small> kg</small></p><p class="fraco">${dif(x.peso, y?.peso, 'kg')}</p></div>` : ''}
      ${!eu && falta.length ? `<button class="guarda" data-a="ir" data-v="cadastroDe:${id}"><span class="txt"><b>Complete o cadastro</b><small>${MU.falta(falta.length, juntos(falta))}</small></span>${ic('seta')}</button>` : ''}</section>
    ${eu ? '' : MU.fotos.secao(id, x.data)}
    ${eu ? x.txt ? `<section class="bloco"><h2>Recado do seu personal</h2><p class="frase recadao">${esc(x.txt)}</p></section>` : '' : recado(a, x)}
    ${secao('Peso', [r.gordura && x.peso && valor('Peso', `${fmt(x.peso, 1)} kg`, dif(x.peso, y?.peso, 'kg')), r.imc && valor('IMC', fmt(r.imc, 1), tom(r.imcTxt)), r.pesoBom && valor('Peso ideal pelo IMC', `${faixa(r.pesoBom)} kg`), r.pesoMeta && valor(`Peso com ${fmt(x.meta)}% de gordura`, `${fmt(r.pesoMeta, 1)} kg`), r.ffmi && valor('Massa magra (FFMI)', fmt(r.ffmi, 1))])}
    ${secao('Coração em repouso', [x.pressao && valor('Pressão', x.pressao, y?.pressao ? `Antes: ${y.pressao}` : ''), x.bpm && valor('Batimentos', `${x.bpm} bpm`, dif(x.bpm, y?.bpm, 'bpm'))])}
    ${secao('Balança de bioimpedância', Object.entries(BALANCA).filter(([k]) => B[k]).map(([k, [n, un]]) => valor(n, un === 'nível' ? `nível ${fmt(B[k], 1)}` : `${fmt(B[k], un === 'kcal' || un === 'anos' ? 0 : 1)}${un === '%' ? '%' : ` ${un}`}`, dif(B[k], y?.balanca?.[k], un === '%' ? 'pontos' : un === 'nível' ? 'níveis' : un))))}
    ${secao('Gordura na cintura', [r.rcq && valor('Cintura e quadril', fmt(r.rcq, 2), tom(r.rcqTxt)), r.rce && valor('Cintura e altura', fmt(r.rce, 2), tom(r.rceTxt))])}
    ${secao('Energia por dia', [r.tmb && valor('Em repouso', `${fmt(r.tmb, 0)} kcal`, `Por ${r.tmbDe === 'Balança' ? 'balança' : r.tmbDe}`), r.gasto && valor('Com a rotina', `${fmt(r.gasto, 0)} kcal`, RITMO[x.ritmo][0])])}
    ${secao('Medidas', Object.entries(FITA).filter(([k]) => F[k]).map(([k, n]) => valor(n, `${fmt(F[k], 1)} cm`, dif(F[k], y?.fita?.[k], 'cm'))).concat(r.musculoBraco ? valor('Músculo do braço', `${fmt(r.musculoBraco, 1)} cm`) : ''), r.lados.length ? `<p class="nota">${r.lados.some(([, d]) => Math.abs(d) >= 1) ? r.lados.filter(([, d]) => Math.abs(d) >= 1).map(([n, d]) => `${n} ${d > 0 ? 'direit' : 'esquerd'}${/a$/.test(n) ? 'a' : 'o'} ${fmt(Math.abs(d), 1)} cm maior.`).join(' ') : 'Lados parecidos'}</p>` : '')}
    ${secao('Dobras', Object.entries(DOBRAS).filter(([k]) => D[k]).map(([k, n]) => valor(n, `${fmt(D[k], 1)} mm`, dif(D[k], y?.dobras?.[k], 'mm'))))}
    ${r.zonas ? secao('Coração no cardio', r.zonas.map(([n, p, u]) => valor(n, `${p} a ${u}`)), `<p class="nota">Batidas por minuto. Máximo pela idade: ${Math.round(r.fcMax)}.</p>`) : ''}
    <section class="bloco">${r.metodos.length > 1 ? abre('Gordura em cada método', `<ul class="lista">${r.metodos.map(([n, v]) => valor(n, `${fmt(v, 1)}%`)).join('')}</ul><p class="nota">Compare sempre o mesmo método.</p>`) : ''}<p class="nota">São estimativas, não diagnóstico.</p>
      ${eu || !MU.papel?.avaliacao ? '' : `<button class="contorno" data-a="avPdf" data-v="${id}/${x.data}">${ic('arquivo')}PDF</button>`}
      ${eu ? '' : `<button class="contorno" data-a="ir" data-v="avaliar:${id}/${x.data}">Corrigir</button><button class="link perigo so" data-a="apagarAvaliacao" data-v="${id}/${x.data}">Apagar avaliação</button>`}</section>` };
};
acoes.apagarAvaliacao = arg => {
  const [id, data] = arg.split('/'), a = alunoDe(id), antes = a.avs, analise = S.analises[arg]; delete S.analises[arg]; a.avs = antes.filter(x => x.data !== +data); if (!a.avs.length) delete a.avs; const fotos = MU.fotos.tira(`${arg}/`).catch(() => []); MU.voltar();
  avisar('Avaliação apagada', false, ['Desfazer', () => { a.avs = antes; if (analise) S.analises[arg] = analise; fotos.then(MU.fotos.por).then(desenhar); desenhar(); guardar(); }]);
};

// ---------- a análise da IA, que só o personal vê, e o recado para o aluno, escrito pelo personal ou com a ajuda da IA
// a análise mora em S.analises, neste celular: dentro da avaliação ela iria junto para o aluno
let pedindo = '', falhouIa = '';
const chaveR = (a, x) => `recado:${a.id}/${x.data}`, chaveA = (a, x) => `${a.id}/${x.data}`;
const CADEADO = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function recado(a, x) {
  const k = chaveR(a, x), r = S.rascunhos[k], v = r?.txt ?? x.txt ?? '', ia = dados(a).ia, nome = esc(MU.primeiro(a)), ocupada = pedindo === k, analise = S.analises[chaveA(a, x)];
  return `${ia === 'sim' ? `<section class="bloco"><h2>Análise da IA</h2><p class="fraco so-voce">${CADEADO}Só você vê</p>${analise ? `<p class="analise">${esc(analise)}</p>` : ''}
    <label class="campo">Pedido para a IA<input id="ia-pergunta" data-c="iaPergunta" name="${k}" maxlength="300" autocomplete="off" placeholder="Ex.: elogie a constância" value="${esc(r?.p || '')}"></label>
    <button class="contorno" data-a="pedirIa" data-v="${a.id}/${x.data}"${ocupada ? ' disabled aria-busy="true"' : ''}>${ic('faisca')}${ocupada ? 'Escrevendo' : analise ? 'Escrever de novo' : 'Escrever com a IA'}</button>${falhouIa ? `<p class="recado" role="alert">${falhouIa}</p>` : ''}<p class="nota">A IA pode errar. Não escreva nomes no pedido.</p></section>` : ''}
    <section class="bloco"><h2>Recado para ${nome}</h2>${r?.daIa ? '<p>' + dado('faisca', 'Escrito pela IA. Leia antes de enviar.') + '</p>' : ''}${ia === 'falta' ? `<p class="nota sinal">${ic('faisca')}Para usar a IA, ${nome} autoriza em Perfil, Meus dados.</p>` : ''}
    <label class="campo"><span class="oculto">Mensagem</span><textarea id="av-txt" data-c="avTxt" name="${k}" rows="${v.length > 200 ? 9 : v.length > 90 ? 6 : 3}" maxlength="1500">${esc(v)}</textarea></label>
    <button class="${v.trim() && v !== x.txt ? 'grande' : 'contorno'}" data-a="enviarRecado" data-v="${a.id}/${x.data}">${x.txt ? 'Atualizar o recado' : `Enviar para ${nome}`}</button></section>`;
}
mudou.avTxt = el => { (S.rascunhos[el.name] ??= {}).txt = el.value; }; mudou.iaPergunta = el => { (S.rascunhos[el.name] ??= {}).p = el.value; };
const acharAv = arg => { const [id, data] = arg.split('/'), a = alunoDe(id); return { a, x: a?.avs?.find(x => x.data === +data) }; };
acoes.enviarRecado = arg => {
  const { a, x } = acharAv(arg), v = $('av-txt').value.trim(), tinha = x.txt; if (!v && !tinha) { $('av-txt').focus(); return avisar('Escreva o recado primeiro'); }
  if (v) x.txt = v; else delete x.txt; delete S.rascunhos[chaveR(a, x)]; desenhar(); avisar(v ? 'Recado enviado' : 'Recado retirado');
};
const IA_ERRO = { rede: 'Sem internet agora.', 'sem-ia': 'A IA ainda não está ligada.', autoriza: 'O aluno retirou a autorização.', espere: 'O limite de hoje acabou. Tente amanhã.', ia: 'A IA não respondeu. Tente de novo.', aluno: 'Os dados ainda estão indo para o servidor. Tente de novo em instantes.' };
acoes.pedirIa = async arg => {
  const { a, x } = acharAv(arg), k = chaveR(a, x), p = $('ia-pergunta').value.trim(); if (pedindo) return; pedindo = k; falhouIa = ''; desenhar();
  for (let i = 0; i < 16 && !MU.nuvem.emDia(a); i++) { MU.nuvem.logo(0); await new Promise(f => setTimeout(f, 500)); } // a IA lê o que está no servidor
  const r = MU.nuvem.emDia(a) ? await MU.nuvem.pede('ia', { chave: S.nuvem.chave, id: a.id, ...(p ? { pergunta: p } : {}) }, 45000) : { erro: 'aluno' }; pedindo = '';
  const d = S.rascunhos[k] ??= {}, antes = d.txt ?? x.txt ?? '', meu = antes.trim() && antes !== d.daIa;
  if (r.erro) falhouIa = IA_ERRO[r.erro] || 'Não deu para escrever agora. Tente de novo.';
  else {
    S.analises[chaveA(a, x)] = r.txt; d.txt = d.daIa = r.recado; const l = Object.keys(S.analises); if (l.length > 60) delete S.analises[l[0]];
  }
  if (r.erro === 'autoriza' || r.erro === 'sem-ia') MU.acompanhar.dados(a.id).ia = r.erro === 'autoriza' ? 'falta' : '';
  guardar(); if (MU.topo() === `avaliacao:${arg}`) { desenhar(); if (!r.erro) avisar(meu ? 'A IA trocou o seu recado' : 'Pronto. Leia antes de enviar.', false, meu ? ['Desfazer', () => { d.txt = antes; delete d.daIa; desenhar(); guardar(); }] : undefined); }
};

// ---------- anotar: o comum primeiro, o resto em grupos que abrem
const LIMITE = { peso: [20, 400], altura: [90, 240], fita: [10, 250], dobras: [1, 100], meta: [3, 50], bpm: [30, 220] };
const lim = k => { const [g, c] = k.split('.'); return c && g === 'balanca' ? BALANCA[c].slice(2) : LIMITE[g]; };
paginas.avaliar = arg => {
  const [id, data] = arg.split('/'), a = alunoDe(id); if (!a) return null; const x = data && a.avs?.find(x => x.data === +data); if (data && !x) return paginas.avaliacoesDe(id);
  const u = emOrdem(a).filter(q => !x || q.data < x.data).pop(), c = MU.cad.deUm(a), v = { ...plano(x || { altura: c.altura, ritmo: u?.ritmo, meta: u?.meta }), data: iso(x?.data || Date.now()), protocolo: x ? x.protocolo || '' : S.protocolo ?? u?.protocolo ?? 'p3', ...S.rascunhos[MU.topo()] }, o = u ? plano(u) : {};
  const campo = (k, nome, un) => `<div class="junto"><label class="campo">${nome}<span class="com-un"><input id="av-${k}" name="${k}" data-c="av"${k === 'pressao' ? '' : ' inputmode="decimal"'} maxlength="${k === 'pressao' ? 11 : 6}" autocomplete="off" value="${esc(v[k] ?? '')}" placeholder="${o[k] ? `Antes: ${o[k]}` : k === 'pressao' ? '120/80' : ''}" aria-describedby="av-${k}-erro">${un ? `<i>${un}</i>` : ''}</span></label><p id="av-${k}-erro" class="recado" role="alert"></p></div>`;
  const grupo = (g, nome, sub, l) => { const n = l.filter(([k]) => v[`${g}.${k}`]).length; return `<details class="grupo" data-grupo="${g}"${n || o && l.some(([k]) => o[`${g}.${k}`]) ? ' open' : ''}><summary><span class="txt"><b>${nome}</b><small>${sub}</small></span>${ic('desce')}</summary><div class="dois">${l.map(([k, nome, un]) => campo(`${g}.${k}`, nome, un)).join('')}</div></details>`; };
  return { titulo: x ? 'Corrigir' : 'Nova avaliação', canto: MU.dono(a), depois: () => protocolar(v.protocolo, c.sexo), rodape: `<button class="grande" data-a="salvarAvaliacao" data-v="${arg}">Ver o resultado</button>`, html: `<section class="bloco">
      <label class="campo">Data<input type="date" id="av-data" name="data" data-c="av" max="${iso(Date.now())}" value="${esc(v.data)}"></label><div class="dois">${campo('peso', 'Peso', 'kg')}${campo('altura', 'Altura', 'cm')}</div><div class="dois">${campo('pressao', 'Pressão', '')}${campo('bpm', 'Batimentos', 'bpm')}</div></section>
    <section class="bloco av-medidas"><label class="campo">Gordura por<select name="protocolo" id="av-protocolo" data-c="av">${PROTOCOLOS.map(([k, n]) => `<option value="${k}"${k === v.protocolo ? ' selected' : ''}>${n}</option>`).join('')}</select></label>${grupo('balanca', 'Bioimpedância', '', Object.entries(BALANCA).map(([k, [n, un]]) => [k, n, un === 'nível' ? '' : un]))}
      ${grupo('fita', 'Fita métrica', '', Object.entries(FITA).map(([k, n]) => [k, n, 'cm']))}
      ${grupo('dobras', 'Dobras', '', Object.entries(DOBRAS).map(([k, n]) => [k, n, 'mm']))}</section>
    <section class="bloco"><label class="campo">Movimento na semana<select name="ritmo" id="av-ritmo" data-c="av"><option value="">Escolher</option>${RITMO.map(([n], i) => `<option value="${i}"${String(i) === String(v.ritmo ?? '') ? ' selected' : ''}>${n}</option>`).join('')}</select></label>${campo('meta', 'Meta de gordura', '%')}</section><p id="av-erro" class="recado" role="alert"></p>` };
};
// cada protocolo pede as suas dobras. Sem o sexo no cadastro, aparecem as dos dois
const PROTOCOLOS = [['p3', 'Pollock, 3 dobras'], ['p7', 'Pollock, 7 dobras'], ['g3', 'Guedes, 3 dobras'], ['bio', '% da bioimpedância'], ['', 'Anotar tudo']];
const METODO = { 'Dobras (7)': 'Pollock, 7 dobras', 'Dobras (3)': 'Pollock, 3 dobras', 'Guedes (3)': 'Guedes, 3 dobras', Balança: 'bioimpedância', 'Fita métrica': 'fita métrica' };
function protocolar(p, sexo) {
  const tres = { p3: TRES, g3: GUEDES }[p], pede = tres ? tres[sexo] || [...tres.m, ...tres.f] : Object.keys(DOBRAS), G = k => MU.tela.querySelector(`[data-grupo="${k}"]`), d = G('dobras'); if (!d) return;
  for (const k of Object.keys(DOBRAS)) $(`av-dobras.${k}`).closest('.junto').hidden = !pede.includes(k);
  d.hidden = p === 'bio'; if (p && p !== 'bio') d.open = true; if (p === 'bio') G('balanca').open = true;
  d.querySelector('small').textContent = tres && !tres[sexo] ? 'Falta o sexo no cadastro' : '';
}
// "12/8", "12x8" ou "120/80" viram 120/80
const lerPressao = t => { if (!t.trim()) return { v: '' }; const m = t.trim().match(/^(\d{1,3}(?:[.,]\d)?)\s*(?:\/|x|por|-)\s*(\d{1,3}(?:[.,]\d)?)$/i); if (m) { let [a, b] = [m[1], m[2]].map(n => +n.replace(',', '.')); if (a < 30) { a *= 10; b *= 10; } [a, b] = [Math.round(a), Math.round(b)]; if (a >= 60 && a <= 300 && b >= 30 && b <= 200 && b < a) return { v: `${a}/${b}` }; } return { erro: 'Ex.: 120/80' }; };
// a avaliação vira uma lista plana de campos de texto, e volta
const plano = x => Object.fromEntries([['peso', x.peso], ['altura', x.altura], ['meta', x.meta], ['ritmo', x.ritmo], ['bpm', x.bpm], ['pressao', x.pressao], ...['fita', 'dobras', 'balanca'].flatMap(g => Object.entries(x[g] || {}).map(([k, v]) => [`${g}.${k}`, v]))].filter(([k, v]) => v || k === 'ritmo' && v === 0).map(([k, v]) => [k, k === 'ritmo' || k === 'pressao' ? String(v) : fmt(v, 1).replace('.', '')]));
const lerCampo = el => { const t = el.value.trim(); if (!t) return { v: 0 }; let n = parseFloat(t.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')); if (el.name === 'altura' && n < 3) n *= 100; const [a, b] = lim(el.name); return n >= a && n <= b ? { v: Math.round(n * 10) / 10 } : { erro: `De ${fmt(a, 1)} a ${fmt(b)}.` }; };
const marcar = (el, erro = '') => { $(`${el.id}-erro`).textContent = erro; erro ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); };
mudou.av = el => { (S.rascunhos[MU.topo()] ??= {})[el.name] = el.value; if (el.inputMode === 'decimal') marcar(el, lerCampo(el).erro); if (el.name === 'pressao') marcar(el, lerPressao(el.value).erro); if (el.name === 'protocolo') protocolar(el.value, MU.cad.deUm(alunoDe(MU.topo().split(/[:/]/)[1])).sexo); };
acoes.avaliar = id => { const k = `avaliar:${id}`, tinha = S.rascunhos[k]; ir(k); if (tinha) avisar('Voltou o que você tinha começado', false, ['Limpar', () => { delete S.rascunhos[k]; if (MU.topo() === k) desenhar(); }]); };
acoes.salvarAvaliacao = arg => {
  const [id, data] = arg.split('/'), a = alunoDe(id), x = data && a.avs.find(q => q.data === +data), n = {}; let ruim = null, algo = false;
  for (const el of MU.tela.querySelectorAll('input[data-c="av"][inputmode]')) {
    if (el.closest('.junto').hidden && lerCampo(el).erro) continue; const r = lerCampo(el); marcar(el, r.erro); if (r.erro) { ruim ??= el; continue; } if (!r.v) continue; const [g, k] = el.name.split('.'); if (k) (n[g] ??= {})[k] = r.v; else n[g] = r.v; if (!['altura', 'meta'].includes(g)) algo = true;
  }
  const pa = lerPressao($('av-pressao').value); marcar($('av-pressao'), pa.erro); if (pa.erro) ruim ??= $('av-pressao'); else if (pa.v) { n.pressao = pa.v; algo = true; }
  if (n.bpm) n.bpm = Math.round(n.bpm);
  const abrir = el => { const d = el.closest('details'); if (d) d.open = true; el.focus(); el.scrollIntoView({ block: 'center' }); }; if (ruim) return abrir(ruim);
  if (!algo) { $('av-erro').textContent = 'Anote pelo menos uma medida.'; return abrir($('av-peso')); }
  if ($('av-ritmo').value) n.ritmo = +$('av-ritmo').value;
  const prot = $('av-protocolo').value; if (prot) n.protocolo = prot; if (!x) S.protocolo = prot;
  const dia = $('av-data').value || iso(Date.now()); let t = x && iso(x.data) === dia ? x.data : dia === iso(Date.now()) ? Date.now() : new Date(`${dia}T12:00`).getTime(); if (!(t > 0) || t > Date.now()) t = Date.now();
  const outras = (a.avs || []).filter(q => q !== x); while (outras.some(q => q.data === t)) t++;
  a.avs = [...outras, { data: t, ...n, ...(x?.txt ? { txt: x.txt } : {}) }].sort((p, q) => p.data - q.data).slice(-100); delete S.rascunhos[MU.topo()];
  if (x && x.data !== t) MU.fotos.muda(`${id}/${x.data}`, `${id}/${t}`).then(MU.fotos.encher, () => {}); // as fotos vão junto com a data
  if (x) { delete S.analises[arg]; if (S.rascunhos[chaveR(a, x)]?.daIa) delete S.rascunhos[chaveR(a, x)]; } // os números mudaram: o que a IA escreveu não vale mais
  if (n.altura && !a.cad?.altura) a.cad = { ...MU.cad.vazio, ...a.cad, altura: n.altura, em: Math.max(Date.now(), (a.cad?.em || 0) + 1) }; // a altura medida completa o cadastro
  S.pilha.pop(); if (/^avaliacao:/.test(MU.topo())) S.pilha.pop(); ir(`avaliacao:${id}/${t}`); avisar('Avaliação salva');
};

const entrada = a => { const l = emOrdem(a), u = l[l.length - 1], p = u ? null : a.cad?.pa?.at(-1); return [`avaliacoesDe:${a.id}`, 'regua', 'Avaliações', dado('', u ? Date.now() - u.data < 300 * 864e5 ? diaMes(u.data) : dataTxt(u.data).split(' de ').pop() : p ? 'Só pressão' : 'Nenhuma'), u ? `última ${quando(u.data)}` : p ? `só pressão, ${quando(p[0])}` : 'nenhuma ainda']; };
// quem exclui o aluno chama esquece; quem limpa a conta, esqueceTudo
MU.avaliacao = { entrada, series, esquece: id => MU.fotos.tira(`${id}/`).catch(() => {}), esqueceTudo: () => MU.fotos.tudo().catch(() => {}) };
}
