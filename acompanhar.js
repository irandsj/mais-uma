// O personal acompanha cada aluno: treinos feitos, peso e medidas, direto do servidor. Nada disso fica gravado no celular do personal.
{
const { S, EX, esc, tela, quando, diaLongo, minuscula, maiuscula, quantos, musculosDe, alunoDe, paginas, acoes, desenhar, avisar, topo, ic, linha, foto, vazio, numeros } = MU, { pede } = MU.nuvem, { lerRegistro } = MU.registros;
const visto = {}; let ultimo = {}, respostas = {}, olhei = 0, sei = null, erro = '', errou = 0; // só na memória. sei: a conta de quem já chegou resposta
const zerado = id => Object.assign(visto[id] ??= { l: [], pesos: [], medidas: [], mais: false, quando: 0 });
const daqui = a => { const d = a.id === S.aluno ? S : S.guardados[a.id]; return { l: d?.historico || [], pesos: d?.pesos || [], medidas: d?.medidas || [], mais: false, quando: Date.now(), pronto: true, cad: d?.meucad?.[0], anam: d?.anamnese?.[0], ia: '' }; };
const noServidor = a => !a.exemplo && S.nuvem?.chave && S.nuvem.alunos?.[a.id];

// ---------- quando cada um treinou pela última vez: entra na linha do aluno sem mexer no resto da tela
const treinou = id => { const a = alunoDe(id), t = a?.exemplo ? daqui(a).l[0]?.data : ultimo[id]; return t ? `Treinou ${quando(t)}` : ''; };
async function olhar(ja) {
  const meu = S.nuvem?.chave; if (!meu || !ja && Date.now() - olhei < 4000) return; olhei = Date.now();
  const r = await pede('ultimos', { chave: meu }); if (S.nuvem?.chave !== meu) return; erro = r.erro || '';
  if (erro) { olhei = 0; errou = Date.now(); MU.atencao.chegou(); return; }
  ultimo = r.ultimos; respostas = r.anam || {}; sei = meu; MU.feedback.chegou(r.novos); MU.atencao.chegou();
  if (topo() === 'atencao') return; // lá a linha diz o motivo, não a situação
  for (const a of S.alunos) for (const [rota, txt] of [[`aluno:${a.id}`, MU.situacao(a)], [`feitos:${a.id}`, resumo(a.id)]]) { const s = tela.querySelector(`.linha[data-v="${rota}"] small`); if (s && s.textContent !== txt) s.textContent = txt; }
  for (const a of S.alunos) { const s = tela.querySelector(`.linha[data-v="anamneseDe:${a.id}"] small`), txt = MU.cad.situacao(a); if (s && s.textContent !== txt) s.textContent = txt; }
}
const resumo = id => treinou(id) || 'Nenhum treino feito ainda';
const entrada = a => `<ul class="lista">${linha(`feitos:${a.id}`, `<span class="foto">${ic('evolucao')}</span>`, 'Treinos feitos', resumo(a.id))}</ul>`;

// ---------- a lista de um aluno
async function buscar(id, antes) {
  const v = zerado(id); if (v.indo) return; v.indo = true; v.quando = Date.now();
  const r = await pede('feitos', { chave: S.nuvem.chave, id, ...(antes ? { antes } : {}) }); v.indo = false; v.quando = Date.now(); v.erro = r.erro || '';
  if (!r.erro) {
    const novos = r.feitos.map(([d, x, resposta]) => ({ ...lerRegistro('t', d, x), ...(resposta ? { resposta } : {}) })); v.l = antes ? [...v.l, ...novos.filter(h => h.data < antes)] : novos; v.mais = r.mais; v.pronto = true;
    if (!antes) { v.pesos = r.pesos.map(([d, x]) => lerRegistro('p', d, x)); v.medidas = r.medidas.map(([d, x]) => lerRegistro('m', d, x)); if (v.l[0]) ultimo[id] = v.l[0].data; else delete ultimo[id];
      const a = alunoDe(id); v.cad = r.cad ? lerRegistro('c', 1e12, r.cad) : null; v.anam = r.anam ? lerRegistro('q', 1e12, r.anam) : null; v.ia = r.ia || ''; if (a) MU.cad.juntar(a, v.cad); }
  } else if (v.pronto && antes) avisar(ERRO[r.erro] || ERRO.outro);
  const [rota, arg] = topo().split(':'); if (REFAZ.includes(rota) && arg?.split('/')[0] === id && !MU.nuvem.escrevendo() && !S.rascunhos[topo()]) desenhar();
}
const REFAZ = ['feitos', 'aluno', 'cadastroDe', 'anamneseDe', 'avaliacoesDe', 'avaliacao'];
// o que já se sabe do aluno; busca de novo quando passou um tempo
function ver(a, ja) {
  if (!noServidor(a)) return daqui(a); const v = zerado(a.id); if (!v.indo && Date.now() - v.quando > (ja || v.erro ? 4000 : 60000)) buscar(a.id); return v;
}
const falhou = (a, erro, txt = '') => `<section class="bloco"><h2 class="nome">${esc(a.nome)}</h2><p role="status">${ERRO[erro] || ERRO.outro} ${txt || 'Tudo está guardado e aparece quando a conexão voltar.'}</p><button class="contorno" data-a="verFeitos" data-v="${a.id}">Tentar de novo</button></section>`;
const esperando = (a, txt) => `<section class="bloco" aria-busy="true"><h2 class="nome">${esc(a.nome)}</h2><p class="oculto" role="status">${txt}</p><ul class="lista esperando" aria-hidden="true">${'<li><div class="linha"><span class="foto"></span><span class="txt"><i></i><i></i></span></div></li>'.repeat(4)}</ul></section>`;
const ERRO = { rede: 'Sem internet agora.', outro: 'O servidor não respondeu.' };
const cardio = h => !Object.keys(h.ex).some(id => EX[id]);
const musculos = h => cardio(h) ? [] : musculosDe({ itens: Object.keys(h.ex).filter(id => EX[id]).map(id => [id, h.ex[id].length]) });
const detalhe = h => [maiuscula(quando(h.data)), h.min ? `${h.min} min` : '', h.humor ? `achou ${minuscula(h.humor)}` : '', h.resposta ? 'respondido' : h.obs ? 'comentou' : ''].filter(Boolean).join(', ');
const ha = (l, dias) => l.filter(h => h.data > Date.now() - dias * 864e5).length;
paginas.feitos = id => {
  const a = alunoDe(id); if (!a) return null; const server = noServidor(a), v = ver(a, true);
  const titulo = 'Treinos feitos', nome = `<h2 class="nome">${esc(a.nome)}</h2>`;
  if (server && !v.pronto) return { titulo, html: v.erro ? falhou(a, v.erro, `Os treinos de ${esc(a.nome)} estão guardados e aparecem quando a conexão voltar.`) : esperando(a, 'Buscando os treinos') };
  if (!v.l.length && !v.pesos.length && !v.medidas.length) return { titulo, html: vazio('evolucao', 'Nenhum treino feito ainda', `Quando ${esc(a.nome)} terminar um treino no celular, ele aparece aqui.`) };
  const mais30 = v.mais && ha(v.l, 30) === v.l.length;
  return { titulo, html: `<section class="bloco">${nome}${v.erro ? `<p class="nota" role="status">${ERRO[v.erro] || ERRO.outro} Isto é o que já tinha chegado.</p>` : ''}
      ${v.l.length ? `${numeros([[ha(v.l, 7), 'nos últimos 7 dias'], [`${ha(v.l, 30)}${mais30 ? '+' : ''}`, 'nos últimos 30 dias']])}
      <ul class="lista">${v.l.map(h => linha(`registro:${id}/${h.data}`, foto(cardio(h) ? musculosDe({}) : musculos(h)), h.nome, detalhe(h))).join('')}</ul>${v.mais ? `<button class="contorno" data-a="maisFeitos" data-v="${id}">Ver mais antigos</button>` : ''}` : '<p class="fraco">Nenhum treino feito ainda.</p>'}</section>
    ${v.pesos.length ? `<section class="bloco"><h2>Peso</h2>${MU.pesoHtml(v.pesos)}</section>` : ''}${v.medidas.length ? `<section class="bloco"><h2>Medidas</h2>${MU.medidasHtml(v.medidas)}</section>` : ''}`, depois: MU.ligarGrafico };
};
acoes.verFeitos = id => { zerado(id).erro = ''; buscar(id); desenhar(); };
acoes.maisFeitos = async (id, b) => { const v = zerado(id); if (v.indo) return; b.disabled = true; b.textContent = 'Buscando'; await buscar(id, v.l[v.l.length - 1].data); };

// ---------- um treino feito: o que levantou em cada série
const achar = (id, data) => { const a = alunoDe(id); return a && (noServidor(a) ? visto[id]?.l || [] : daqui(a).l).find(x => x.data === data); };
paginas.registro = arg => {
  const [id, data] = arg.split('/'), a = alunoDe(id), h = a && (achar(id, +data) || MU.feedback.achar(arg)?.h); if (!h) return a ? paginas.feitos(id) : null;
  return { titulo: 'Treino feito', html: MU.feitoHtml(h, { nome: h.nome, mus: cardio(h) ? null : musculos(h) }, `${esc(a.nome)}, ${minuscula(diaLongo(h.data))}${h.depois ? ', anotado depois' : ''}${h.exemplo ? ', exemplo' : ''}`, h.humor ? `Achou ${minuscula(h.humor)}` : '', '', MU.feedback.conversa(a, h)) };
};
const quem = () => ({ sabe: !!sei && sei === S.nuvem?.chave, erro: S.nuvem?.chave ? erro : '', errou }), ultima = id => ultimo[id];
MU.acompanhar = { olhar, quem, ultima, achar, noServidor, treinou, entrada, ver, falhou, esperando, dados: id => visto[id], anam: id => respostas[id], esquece: id => { delete visto[id]; delete ultimo[id]; delete respostas[id]; } };
}
