// Feedback: o aluno conta como foi o treino e o personal responde ou resolve.
// O comentário vai junto com o treino feito (registros.js). A resposta fica no servidor e chega ao aluno pelo mesmo caminho.
{
const { S, $, folha, esc, minuscula, quantos, quando, horas, alunoDe, paginas, acoes, desenhar, guardar, avisar, abrir, fechar, topo, ic, vazio } = MU, { pede } = MU.nuvem, { lerRegistro } = MU.registros;
const DIAS30 = 30 * 864e5, calmo = matchMedia('(prefers-reduced-motion: reduce)');
const ERRO = { rede: 'Sem internet agora.', outro: 'O servidor não respondeu.' }, erroTxt = e => ERRO[e] || ERRO.outro;
const fala = (avatar, quem, txt, classe = '') => `<li class="fala">${avatar}<p class="balao ${classe}"><b>${quem}</b>${esc(txt)}</p></li>`;
const doAluno = a => MU.retrato('', a), doPersonal = p => MU.retrato('', p || {});
const falas = l => l.length ? `<ul class="conversa">${l.join('')}</ul>` : '';

// a folha de escrever, para os dois lados. "manda" devolve a frase do erro, se houver, e o texto continua na tela
function escreve({ titulo, sobre = '', rotulo, valor = '', exemplo, max, botao, apagar }, manda) {
  const vai = async (txt, b) => {
    const c = $('fb-txt'), nome = b.textContent; b.disabled = true; b.textContent = txt ? 'Enviando' : 'Apagando'; const erro = await manda(txt), aqui = c.isConnected && folha.open;
    if (!erro) { if (aqui) fechar(); return; }
    if (!aqui) return avisar(erro); $('fb-erro').textContent = erro; b.disabled = false; b.textContent = nome;
  };
  abrir(titulo, `${sobre}<label class="campo">${rotulo}<textarea id="fb-txt" rows="3" maxlength="${max}" aria-describedby="fb-erro fb-conta" placeholder="${exemplo}">${esc(valor)}</textarea></label><p id="fb-conta" class="nota" role="status"></p><p id="fb-erro" class="recado" role="alert"></p><button class="grande" id="fb-vai" data-f="vai">${botao}</button>${valor ? `<button class="link perigo so" id="fb-apaga" data-f="apaga">${apagar}</button>` : ''}`, {
    vai() { const c = $('fb-txt'), txt = c.value.trim(); if (txt) return void vai(txt, $('fb-vai')); $('fb-erro').textContent = 'Escreva alguma coisa antes.'; c.setAttribute('aria-invalid', 'true'); setTimeout(() => c.focus()); },
    apaga() { vai('', $('fb-apaga')); }
  });
  const c = $('fb-txt'); c.oninput = () => { const falta = max - c.value.length; $('fb-conta').textContent = falta <= 40 ? `${falta === 1 ? 'Cabe mais 1 letra' : `Cabem mais ${falta} letras`}.` : ''; if (c.value.trim()) { $('fb-erro').textContent = ''; c.removeAttribute('aria-invalid'); } };
  c.focus({ preventScroll: true }); c.setSelectionRange(c.value.length, c.value.length);
}

// ---------- o aluno: o que ele comentou e o que o personal respondeu, no treino feito
function dele(h) {
  const r = S.respostas[h.data], pode = Date.now() - h.data < DIAS30, l = [h.obs && fala(doAluno(S.perfil), 'Você', h.obs, 'meu'), r && fala(doPersonal(S.personal), esc(S.personal?.nome || 'Seu personal'), r.txt)].filter(Boolean);
  return !l.length && !pode ? '' : `<section class="bloco"><h2 class="oculto">Comentários</h2>${falas(l)}${pode ? `<button class="${h.obs ? 'link so' : 'contorno'}" data-a="comentar" data-v="${h.data}">${h.obs ? 'Editar comentário' : 'Comentar com o personal'}</button>` : ''}</section>`;
}
acoes.comentar = data => {
  const h = S.historico.find(x => x.data === +data); if (!h) return;
  escreve({ titulo: h.obs ? 'Editar comentário' : 'Comentar o treino', rotulo: 'O que quer contar ao seu personal?', valor: h.obs, exemplo: 'Ex.: senti o ombro no supino', max: 300, botao: 'Salvar', apagar: 'Apagar comentário' }, txt => {
    const x = S.historico.find(y => y.data === +data); if (x) { if (txt) x.obs = txt; else delete x.obs; delete x.resolvido; } desenhar(); avisar(txt ? 'Comentário salvo' : 'Comentário apagado');
  });
};

// ---------- o personal: os treinos de todos os alunos, os novos primeiro. Só na memória
const lista = () => ({ l: [], mais: false, quando: 0, pronto: false, indo: false, erro: '' });
const F = { novos: lista(), resolvidos: lista() }; let aba = 'novos', noServidor = 0, marco = 0, mexi = 0, pendentes = 0, fila = Promise.resolve(), aberto = null; // aberto: o treino na tela, que continua lá mesmo depois de sair das listas
// trocou de conta neste celular: nada da lista antiga pode sobrar
let dono; const confere = () => { if (S.nuvem?.chave === dono) return; dono = S.nuvem?.chave; F.novos = lista(); F.resolvidos = lista(); noServidor = marco = 0; mexi++; aba = 'novos'; aberto = null; };
const chave = x => `${x.id}/${x.h.data}`, ordem = (a, b) => b.h.data - a.h.data || (a.id < b.id ? 1 : -1), ligado = () => !!S.nuvem?.chave;
// o aluno de exemplo não passa pelo servidor: vale o que está neste celular, e do exemplo só os dois últimos treinos
const casa = id => id === S.aluno ? S : S.guardados[id];
const locais = () => S.alunos.filter(a => a.exemplo).flatMap(a => { let n = 0; const d = casa(a.id); return (d?.historico || []).filter(h => h.exemplo ? n++ < 2 : h.data > Date.now() - DIAS30).map(h => ({ id: a.id, h, r: d.respostas?.[h.data]?.txt || '', local: true })); });
const naAba = q => [...F[q].l.filter(x => alunoDe(x.id)), ...locais().filter(x => !!x.h.resolvido === (q === 'resolvidos'))].sort(ordem);
const total = () => noServidor + locais().filter(x => !x.h.resolvido).length;

// a entrada fica no alto da aba Alunos e se atualiza sem mexer no resto da tela
const resumo = n => n ? `${quantos(n, 'treino', 'treinos')} para ver` : 'O que os alunos acharam dos treinos', conta = n => n > 99 ? '99+' : n;
const entrada = () => { confere(); const n = total(); return `<button class="linha atalho" data-a="ir" data-v="feedbacks"><span class="foto">${ic('conversa')}</span><span class="txt"><b>Feedbacks</b><small>${resumo(n)}</small></span><span class="fim"><i class="conta-n" aria-hidden="true"${n ? '' : ' hidden'}>${conta(n)}</i>${ic('seta')}</span></button>`; };
function chegou(n) {
  confere(); if (pendentes || !Number.isFinite(n)) return; if (n !== noServidor) F.novos.quando = 0; noServidor = n; // conta diferente: a lista que está guardada ficou velha
  const b = document.querySelector('#tela .atalho[data-v="feedbacks"]'), t = total(); if (!b) return;
  b.querySelector('small').textContent = resumo(t); const i = b.querySelector('.conta-n'); i.textContent = conta(t); i.hidden = !t;
}
async function buscar(q = aba, antes) {
  const f = F[q]; if (!ligado() || f.indo) return; f.indo = true; await fila; const era = mexi, meu = S.nuvem.chave;
  const r = await pede('feedbacks', { chave: meu, ...(q === 'resolvidos' ? { resolvidos: true } : {}), ...(antes ? { antes } : {}) }); f.indo = false; if (S.nuvem?.chave !== meu) return;
  if (era !== mexi) return buscar(q, antes); // alguém resolveu enquanto a lista vinha: pede de novo
  f.erro = r.erro || '';
  if (!r.erro) {
    const novos = r.itens.map(([id, data, v, txt]) => ({ id, h: lerRegistro('t', data, v), r: txt || '' })), tenho = new Set(f.l.map(chave));
    f.l = antes ? [...f.l, ...novos.filter(x => !tenho.has(chave(x)))] : novos; f.mais = r.mais; f.pronto = true; if (q === 'novos' && !antes) marco = r.n; chegou(r.novos);
  } else if (f.pronto && antes) avisar(erroTxt(r.erro));
  f.quando = Date.now();
  if (topo() === 'feedbacks' && q === aba) desenhar();
}

// um treino: quem, quando, como foi, o que contou e os dois botões
const achou = h => h.humor ? `<p><b>Achou ${minuscula(h.humor)}</b>${h.obs ? '' : '<span class="fraco"> e não deixou comentário</span>'}</p>` : h.obs ? '' : '<p class="fraco">Não disse como foi nem deixou comentário.</p>';
const tempos = h => { const [a, b] = horas(h); return `<dl class="tempos">${[['Início', a], ['Fim', b], ['Tempo', h.min && `${h.min} min`], ['Anotado', h.depois && 'depois']].filter(x => x[1]).map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl>`; };
const botoes = (k, r, novo) => { const b = `<button class="contorno" data-a="responderFeito" data-v="${k}">${r ? 'Editar resposta' : 'Responder'}</button>`; return novo ? `<div class="dupla">${b}<button class="contorno" data-a="resolverFeito" data-v="${k}">Resolver</button></div>` : b; };
function cartao(x) {
  const a = alunoDe(x.id), k = chave(x);
  return `<li class="retorno" data-k="${k}"><button class="linha" data-a="ir" data-v="registro:${k}">${doAluno(a)}<span class="txt"><b>${esc(a.nome)}</b><small>${x.h.nome}, ${quando(x.h.data)}${x.h.exemplo ? ', exemplo' : ''}</small></span><span class="fim">${ic('seta')}</span></button>
    ${achou(x.h)}${x.h.obs ? `<p class="balao">${esc(x.h.obs)}</p>` : ''}${x.r ? `<p class="balao meu"><b>Você respondeu</b>${esc(x.r)}</p>` : ''}${tempos(x.h)}${botoes(k, x.r, aba === 'novos')}</li>`;
}
const esqueleto = `<p class="oculto" role="status">Buscando os treinos</p><ul class="lista esperando" aria-hidden="true">${'<li><div class="linha"><span class="foto"></span><span class="txt"><i></i><i></i></span></div></li>'.repeat(4)}</ul>`;
paginas.feedbacks = () => {
  confere(); const f = F[aba], l = naAba(aba); if (ligado() && !f.indo && Date.now() - f.quando > 4000) buscar(aba);
  const espera = ligado() && !f.pronto, n = aba === 'novos' ? Math.max(total(), l.length) : 0;
  const corpo = espera && !f.erro && !l.length ? esqueleto : `
    ${f.erro ? `<p class="nota" role="status">${erroTxt(f.erro)} ${f.pronto ? 'Isto é o que já tinha chegado.' : 'Os treinos aparecem quando a conexão voltar.'}</p>` : ''}
    ${n > 1 ? `<div class="entre"><p class="fraco">${quantos(n, 'treino', 'treinos')} para ver</p><button class="link" data-a="resolverTodos">Resolver todos</button></div>` : ''}
    ${l.length ? `<ul class="lista">${l.map(cartao).join('')}</ul>` : ''}${espera && f.erro ? '<button class="contorno" data-a="verFeedbacks">Tentar de novo</button>' : ''}${f.mais ? '<button class="contorno" data-a="maisFeedbacks">Ver mais antigos</button>' : ''}`;
  return { titulo: 'Feedbacks', html: `<section class="bloco"${espera && !f.erro ? ' aria-busy="true"' : ''}><div class="opcoes" role="group" aria-label="Quais treinos mostrar">${[['novos', 'Novos'], ['resolvidos', 'Resolvidos']].map(([q, nome]) => `<button data-a="verFeedbacks" data-v="${q}" aria-pressed="${q === aba}">${nome}</button>`).join('')}</div>${corpo}</section>
    ${l.length || espera ? '' : aba === 'novos' ? vazio('visto', 'Tudo visto', 'Quando um aluno terminar um treino, ele aparece aqui com o que a pessoa achou.') : vazio('conversa', 'Nada resolvido ainda', 'Os treinos que você responder ou resolver ficam guardados aqui.')}` };
};
acoes.verFeedbacks = q => { if (q) aba = q; else { F[aba].erro = ''; F[aba].quando = 0; } desenhar(); };
acoes.maisFeedbacks = (_, b) => { const f = F[aba], x = f.l[f.l.length - 1]; if (f.indo || !x) return; b.disabled = true; b.textContent = 'Buscando'; buscar(aba, [x.h.data, x.id]); };

// ---------- resolver: sai da lista na hora. Se o servidor não receber, volta sozinho
const semEle = (q, x) => { const n = F[q].l.length; F[q].l = F[q].l.filter(y => chave(y) !== chave(x)); return n !== F[q].l.length; };
const comEle = (q, x) => { if (F[q].l.some(y => chave(y) === chave(x))) return false; F[q].l = [...F[q].l, x].sort(ordem); return true; };
function tira(x) { mexi++; if (x.local) { x.h.resolvido = true; return; } if (semEle('novos', x)) noServidor = Math.max(0, noServidor - 1); if (F.resolvidos.pronto) comEle('resolvidos', x); }
function poe(x) { mexi++; if (x.local) { delete x.h.resolvido; return; } if (comEle('novos', x)) noServidor++; semEle('resolvidos', x); }
// os cartões que ficam deslizam para o lugar novo, em vez de pular
function anda(faz, quais = '.retorno') {
  const l = () => [...document.querySelectorAll(quais)], antes = new Map(l().map(c => [c.dataset.k, c.getBoundingClientRect().top])); faz(); desenhar(); if (calmo.matches || !antes.size) return;
  for (const c of l()) { const era = antes.get(c.dataset.k), d = era - c.getBoundingClientRect().top, como = { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)' }; if (era === undefined) c.animate([{ opacity: 0 }, { opacity: 1 }], como); else if (Math.abs(d) > 1) c.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], como); }
}
function envia(dados, volta, certo) {
  mexi++; pendentes++;
  fila = fila.then(async () => {
    const r = await pede('resolver', { chave: S.nuvem?.chave, ...dados() }, 20000); pendentes--; mexi++;
    if (r.erro) { if (topo() === 'feedbacks') anda(volta); else volta(); avisar(`${erroTxt(r.erro)} Nada mudou na lista.`); } else { certo?.(r); chegou(r.novos); if (!pendentes && !F.novos.quando && topo() === 'feedbacks') buscar('novos'); }
  }).catch(e => console.error(e));
}
acoes.resolverFeito = k => {
  const x = item(k); if (!x) return; const par = [[x.id, x.h.data]];
  if (topo() === 'feedbacks') anda(() => tira(x)); else { tira(x); MU.voltar(); }
  if (!x.local) envia(() => ({ itens: par }), () => poe(x));
  avisar('Resolvido', false, ['Desfazer', () => { const volta = () => poe(x); if (topo() === 'feedbacks') anda(volta); else { volta(); desenhar(); } if (!x.local) envia(() => ({ abrir: par }), () => tira(x)); }]);
};
acoes.resolverTodos = () => {
  const daqui = locais().filter(x => !x.h.resolvido), l = F.novos.l, mais = F.novos.mais, n = noServidor, ate = marco; let foram = [];
  const todos = () => { mexi++; daqui.forEach(tira); F.novos.l = []; F.novos.mais = false; noServidor = 0; F.resolvidos = lista(); }, volta = () => { mexi++; daqui.forEach(poe); F.novos.l = l; F.novos.mais = mais; noServidor = n; F.resolvidos = lista(); };
  anda(todos); if (l.length) envia(() => ({ todos: ate, itens: l.slice(0, 200).map(x => [x.id, x.h.data]) }), volta, r => { foram = r.foram; F.novos.quando = 0; });
  avisar(`${quantos(n + daqui.length, 'treino resolvido', 'treinos resolvidos')}`, false, ['Desfazer', () => { anda(volta); if (l.length) envia(() => ({ abrir: foram }), todos, () => { F.novos.quando = 0; }); }]);
};

// ---------- responder: também resolve
acoes.responderFeito = k => {
  const x = item(k); if (!x) return; if (topo() !== 'feedbacks') aberto = x; const a = alunoDe(x.id), data = x.h.data;
  escreve({ titulo: x.r ? 'Editar resposta' : 'Responder', sobre: falas([fala(doAluno(a), esc(a.nome), x.h.obs || `${x.h.nome.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n))}, ${quando(data)}`)]), rotulo: 'Sua resposta', valor: x.r, exemplo: 'Ex.: na próxima, tire um pouco da carga', max: 500, botao: 'Enviar', apagar: 'Apagar resposta' }, async txt => {
    if (x.local) { const d = casa(x.id); d.respostas ??= {}; if (txt) d.respostas[data] = { txt, nova: true }; else delete d.respostas[data]; d.vistos = (d.vistos || []).filter(v => v !== `resposta:${data}`); }
    else { await fila; const r = await pede('responder', { chave: S.nuvem?.chave, id: x.id, data, txt }, 20000); if (r.erro) return r.erro === 'treino' ? 'O aluno apagou este treino.' : `${erroTxt(r.erro)} Sua resposta continua aqui.`; }
    for (const y of [x, ...F.novos.l, ...F.resolvidos.l]) if (chave(y) === chave(x)) y.r = txt;
    const v = !x.local && MU.acompanhar.achar(x.id, data); if (v) { if (txt) v.resposta = txt; else delete v.resposta; }
    if (topo() === 'feedbacks') anda(() => tira(x)); else { tira(x); desenhar(); } avisar(txt ? 'Resposta enviada' : 'Resposta apagada');
  });
};
// o treino pode ter vindo desta lista ou da lista de treinos do aluno
const achar = k => [...F.novos.l, ...F.resolvidos.l, ...locais(), ...(aberto ? [aberto] : [])].find(x => chave(x) === k);
function item(k) { const [id, data] = k.split('/'), h = !achar(k) && MU.acompanhar.achar(id, +data), a = alunoDe(id); return achar(k) || h && { id, h, r: (a.exemplo ? casa(id).respostas?.[data]?.txt : h.resposta) || '', local: !!a.exemplo }; }
// no treino aberto: a conversa e os botões
function conversa(a, h) {
  if (!a.exemplo && !MU.acompanhar.noServidor(a)) return ''; const k = `${a.id}/${h.data}`, x = item(k) || { id: a.id, h, r: '', local: !!a.exemplo }, novo = F.novos.l.some(y => chave(y) === k) || locais().some(y => chave(y) === k && !h.resolvido); aberto = x;
  return `<section class="bloco"><h2 class="oculto">Comentários</h2>${falas([h.obs && fala(doAluno(a), esc(a.nome), h.obs), x.r && fala(doPersonal(S.treinador), 'Você', x.r, 'meu')].filter(Boolean)) || '<p class="fraco">Não deixou comentário.</p>'}${botoes(k, x.r, novo)}</section>`;
}
// voltou para o aplicativo: pode ter chegado treino novo
document.addEventListener('visibilitychange', () => { if (document.hidden || S.papel !== 'personal' || folha.open) return; if (topo() === 'alunos') MU.acompanhar.olhar(); else if (topo() === 'feedbacks' && Date.now() - F[aba].quando > 4000) buscar(aba); });

MU.feedback = { dele, entrada, chegou, achar, conversa, anda };
}
