// Ajuda: perguntas prontas, com busca. O que não estiver pronto vai para a IA, que só fala do aplicativo.
{
const { S, $, esc, ic, paginas, acoes } = MU;
const limpa = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const VAZIAS = new Set('com como que para pra por uma uns das dos nas nos meu meus minha minhas seu sua seus suas nao sim esse essa este esta isso ele ela eles elas quando onde qual quais quero queria posso pode consigo faco faz fazer fica tem ter sem mudo mudar app aplicativo mais uma'.split(' '));
const lista = () => MU.duvidas[S.papel === 'personal' ? 'personal' : 'aluno'];
let texto = '', falas = [], dono = '', indo = false; // a conversa fica só na memória e some ao fechar

// ---------- a tela que resolve
const ROTAS = { novo: 'Cadastrar aluno', eu: 'Abrir Perfil', perfil: 'Abrir Perfil', fichas: 'Abrir Fichas', avals: 'Abrir Avaliações', medidas: 'Abrir Evolução', config: 'Abrir Ajustes', conta: 'Abrir E-mail e senha', marca: 'Abrir Sua marca', feedbacks: 'Abrir Feedbacks' };
acoes.ajudaAbre = v => { if (v === 'novo') { MU.aba('alunos'); acoes.novoAluno(); } else if (v === 'medidas') MU.aba('evolucao'); else if (['eu', 'perfil', 'fichas', 'avals'].includes(v)) MU.aba(v); else MU.ir(v); };

// ---------- as perguntas prontas
const item = ([p, r, , rota]) => `<details class="grupo" name="aj"><summary>${esc(p)}${ic('desce')}</summary><p>${esc(r)}</p>${rota ? `<button class="contorno" type="button" data-a="ajudaAbre" data-v="${rota}">${ROTAS[rota]}</button>` : ''}</details>`;
// Soma o que cada palavra da dúvida acha: vale mais na pergunta do que na resposta, e palavra rara vale mais que palavra comum.
// Compara o começo, para "troco" achar "troquei". Palavra igual vale o dobro
const partes = s => limpa(s).split(/[^a-z0-9]+/).filter(x => x === 'ia' || x.length > 2 && !VAZIAS.has(x));
const parece = (x, w) => { if (x === w) return 1; let n = 0; while (n < x.length && x[n] === w[n]) n++; return n >= Math.max(3, Math.min(x.length, w.length) - 2) ? .5 : 0; };
const maior = (x, l) => l.reduce((n, w) => Math.max(n, parece(x, w)), 0);
function acha(t) {
  const l = [...new Set(partes(t))], q = lista().flatMap(([, q]) => q), onde = q.map(x => [[partes(x[0]), 3], [partes(x[2] || ''), 2.5], [partes(x[1]), 1]]), nota = q.map(() => 0);
  for (const x of l) { const v = onde.map(o => o.reduce((n, [w, k]) => Math.max(n, maior(x, w) * k), 0)), n = v.filter(k => k > 1).length || v.filter(Boolean).length; v.forEach((k, i) => { nota[i] += k * Math.log(1 + q.length / (n || 1)); }); }
  const topo = Math.max(...nota); return topo ? q.map((x, i) => [x, nota[i]]).filter(x => x[1] >= topo * .45).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]) : [];
}
MU.achaDuvida = acha;

// ---------- a IA
const chave = () => S.papel === 'personal' ? S.nuvem?.outro ? '' : S.nuvem?.cadastro && S.nuvem.chave || '' : S.recebida?.chave || '';
const semChave = () => S.papel === 'personal' ? '<p class="nota">Para perguntar à IA, cadastre o seu e-mail.</p><button class="contorno" type="button" data-a="ir" data-v="conta">Cadastrar e-mail</button>' : `<p class="nota">${MU.alunoDe(S.aluno)?.exemplo ? 'No exemplo, a IA fica desligada.' : 'A IA responde no celular do aluno.'}</p>`;
const porque = e => e === 'espere' ? 'Foram muitas perguntas por hoje. Tente mais tarde.' : e === 'rede' && navigator.onLine === false ? 'Sem internet. As perguntas prontas continuam aqui.' : 'A IA não respondeu agora.';
const fala = (f, k) => `<article class="fala-ia"><h2>${esc(f.p)}</h2>${!f.r && !f.erro ? '<p class="fraco">Procurando a resposta…</p>'
  : f.erro ? `<p>${porque(f.erro)}</p>${f.erro === 'espere' ? '' : `<button class="contorno" type="button" data-a="ajudaDeNovo" data-v="${k}">Tentar de novo</button>`}`
  : f.assunto === 'aplicativo' ? `<p>${esc(f.r)}</p><small>Resposta da IA. Pode errar.</small>`
  : f.assunto === 'treino' && S.papel !== 'personal' ? `<p>Isso é com o seu personal.</p>${MU.zap('contorno', `${ic('zap')}Chamar no WhatsApp`)}` : '<p>Eu ajudo só com o aplicativo.</p>'}</article>`;
async function pergunta(p, f) {
  if (indo || !chave()) return; indo = true; f ? delete f.erro : falas.push(f = { p }); texto = ''; const de = dono; if ($('aj-busca')) $('aj-busca').value = ''; document.activeElement?.blur(); mostra(); MU.tela.scrollTo({ top: 0 });
  const antes = falas.filter(x => x !== f && x.assunto === 'aplicativo').slice(-3).map(x => [x.p, x.r]);
  const r = await MU.nuvem.pede('ajuda', { chave: chave(), papel: S.papel === 'personal' ? 'personal' : 'aluno', pergunta: p, antes }, 40000); indo = false; if (dono !== de) return;
  if (r.erro) f.erro = r.erro; else { f.assunto = r.assunto; f.r = r.resposta || '-'; } mostra();
}
acoes.perguntar = () => pergunta(texto.trim());
acoes.ajudaDeNovo = k => { const f = falas[+k]; if (f?.erro) pergunta(f.p, f); };

// ---------- a tela
function mostra() {
  if (!$('aj-lista')) return; const t = texto.trim(), l = t.length > 2 ? acha(t) : [];
  $('aj-falas').innerHTML = t ? '' : falas.map(fala).slice(-3).reverse().join('');
  $('aj-lista').innerHTML = t.length < 3 ? lista().map(([g, q]) => `<section class="bloco"><h2>${esc(g)}</h2><div>${q.map(item).join('')}</div></section>`).join('')
    : `<section class="bloco">${l.length ? `<div>${l.map(item).join('')}</div>` : '<p>Não achei uma resposta pronta.</p>'}${chave() ? `<div class="pede-ia"><button class="grande" type="button" data-a="perguntar"${indo ? ' disabled' : ''}>Perguntar à IA</button><p class="nota meio">Só a sua pergunta vai para a IA. Não escreva dados pessoais.</p></div>` : semChave()}</section>`;
}
paginas.ajuda = () => {
  const eu = `${S.papel} ${chave()}`; if (eu !== dono) { dono = eu; falas = []; texto = ''; indo = false; }
  return { titulo: 'Ajuda', html: `<section class="bloco"><label class="campo">Qual é a dúvida?<input id="aj-busca" type="search" autocomplete="off" maxlength="300" enterkeyhint="search" value="${esc(texto)}"></label><div id="aj-falas" class="falas-ia" aria-live="polite"></div></section><div id="aj-lista"></div>`,
    depois() { $('aj-busca').addEventListener('input', ev => { texto = ev.target.value; mostra(); }); mostra(); } };
};
}
