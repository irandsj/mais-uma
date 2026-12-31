// A ponte entre os celulares. O do personal manda o cadastro e a ficha de cada aluno; o servidor devolve a senha.
// O do aluno entra com a senha e, depois, só pergunta se mudou alguma coisa. O que o aluno anota vai por registros.js.
// O servidor também é a cópia de segurança do personal: com o e-mail e a senha dele, tudo volta em outro celular.
{
const { S, $, esc, quantos, alunoDe, guardar, avisar, desenhar, abrir } = MU;
const CASA = window.MAIS_UMA_SERVIDOR || 'https://mais-uma.ria-studio-servidor.workers.dev/';

async function pede(rota, dados, ms = 12000) {
  const c = new AbortController(), fim = setTimeout(() => c.abort(), ms);
  try {
    // texto simples não faz o navegador perguntar antes se pode: é uma ida só ao servidor
    const r = await fetch(CASA + rota, { method: 'POST', body: JSON.stringify(dados), signal: c.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }), j = await r.json();
    return r.ok ? j : { erro: j.erro || 'servidor', minutos: j.minutos };
  } catch { return { erro: 'rede' }; } finally { clearTimeout(fim); }
}
const semRede = () => navigator.onLine === false;

// ---------- personal: manda só o que mudou desde a última vez
const emLetras = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), novaChave = () => emLetras(crypto.getRandomValues(new Uint8Array(32)));
const marca = v => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of JSON.stringify(v)) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const cadastroDe = p => ({ ...(S.meusEx.length ? { exs: S.meusEx } : {}), ...(S.listasEvitar ? { listas: S.listasEvitar } : {}), nome: p.nome, zap: p.zap || '', foto: p.foto || '', ...(p.marca ? { marca: p.marca } : {}), ...(p.cref !== undefined ? { cref: p.cref } : {}) }); // a marca e o CREF só vão depois de escolhidos
// o cadastro, o pedido de anamnese e as avaliações vão junto com a ficha, só quando existem: assim a marca de quem não tem continua a mesma
const dele = a => ({ ...(a.cad ? { cad: a.cad } : {}), ...(a.anam ? { anam: a.anam } : {}), ...(a.avs?.length ? { avs: a.avs } : {}), ...(a.junto ? { junto: a.junto } : {}), ...(a.gest ? { gest: a.gest } : {}), ...(a.pag !== undefined ? { pag: a.pag } : {}) });
// o aluno recebe a.mandada; o rascunho vai junto só como cópia de segurança, e o servidor não entrega
const mandada = a => a.exemplo ? a : a.mandada || { treinos: [], agenda: {} };
const fichaDe = a => ({ nome: a.nome, treinos: mandada(a).treinos, agenda: mandada(a).agenda, ...(MU.temRascunho(a) ? { rascunho: { treinos: a.treinos, agenda: a.agenda } } : {}), ate: a.ate || '', desde: a.desde || '', ...(a.prontas?.length ? { prontas: a.prontas.slice(-200) } : {}), ...dele(a), ...(a.nota ? { nota: a.nota } : {}), ...(a.evita?.length ? { evita: a.evita } : {}), ...(a.barra ? { barra: 1 } : {}) });
const prontaDe = f => ({ nome: f.nome, treinos: f.treinos, agenda: f.agenda });
const recusado = {}; // o que o servidor não aceitou: espera mudar para tentar outra vez
const foi = new Set(); // alunos que o servidor disse que passaram para outro professor, até a lista daqui acompanhar
let indo = false, falha = '', relogio = 0, espera = 15000;

// o próximo recado para o servidor, sempre olhando como as coisas estão agora
// ---------- o CREF. O servidor diz como ele está: foto (falta mandar a da carteira), fila (esperando alguém conferir), nao (recusada, com o motivo), outro (já é de outra conta) ou ok
function conferido(r) {
  const p = S.treinador, era = [!!p.verificado, p.crefEstado || '', p.crefMotivo || '', p.crefAchado || ''], fica = [!!r.verificado, r.cref || '', r.motivo || '', r.marca ? r.achado || '' : era[3]]; // só quem guarda o cadastro consulta o conselho
  [p.verificado, p.crefEstado, p.crefMotivo, p.crefAchado] = fica; setTimeout(() => MU.mostraCref?.()); if (fica.every((v, i) => v === era[i])) return false;
  if (fica[0] !== era[0] || fica[1] === 'nao' && era[1] !== 'nao') MU.avisar(fica[0] ? 'CREF verificado' : fica[1] === 'nao' ? 'A foto da carteira não serviu. Veja o Perfil.' : fica[1] === 'foto' ? 'Falta a foto da carteira do CREF. Veja o Perfil.' : 'O símbolo de verificado saiu');
  return true;
}
// notícia que chegou sem este celular pedir: só vale se o nome e o CREF daqui já são os do servidor
const soube = r => !!S.treinador && S.nuvem?.cadastro === marca(cadastroDe(S.treinador)) && conferido(r);
async function carteira(foto) {
  const N = S.nuvem, p = cadastroDe(S.treinador), m = marca(p), chave = N.chave, saiu = () => S.nuvem !== N || marca(cadastroDe(S.treinador)) !== m;
  if (N.cadastro !== m) { const r = await pede('personal', { chave, ...p }, 20000); if (r.erro) return r; if (saiu()) return { erro: 'mudou' }; N.cadastro = m; conferido(r); if (['ok', 'outro'].includes(r.cref)) return r; if (!['foto', 'nao', 'fila'].includes(r.cref)) return { erro: 'servidor' }; } // o nome e o CREF vão antes: a foto é conferida com eles
  const r = await pede('carteira', { chave, foto }, 45000); if (r.erro) return r; if (saiu()) return { erro: 'mudou' }; conferido(r); return r;
}
const achados = new Map(); // o que o conselho já respondeu, só na memória: o mesmo número não é perguntado duas vezes
async function buscarCref(cref) { const r = achados.get(cref) || await pede('cref', { cref }, 20000); if (!r.erro || r.erro === 'cref') achados.set(cref, r); return r; }
const crefFalta = v => !v || MU.contas.cref(v) ? '' : 'Confira o CREF. Ele é assim: 012345-G/GO, com a letra e o estado.';
let insistiu = false, novaConta = ''; // a chave de quem está criando a conta: se a resposta se perder, tentar de novo não cria outra
function proximo() {
  const fim = S.fins?.[0]; if (fim) return { rota: 'fim', dados: { chave: fim }, certo() { S.fins = S.fins.filter(c => c !== fim); } };
  if (!S.treinador || S.nuvem?.outro) return null;
  const l = meus(); if (!S.nuvem) { if (!l.length && !S.fichas.length) return null; S.nuvem = { chave: novaConta || novaChave(), cadastro: '', alunos: {}, apagar: [] }; novaConta = ''; guardar(); } // sem aluno de verdade nem ficha pronta, nada sai do celular
  const N = S.nuvem, chave = N.chave, sai = N.apagar[0]; N.prontas ??= {}; // quem vem da versão 0.11 ainda não tem
  if (sai && N.cadastro) return { rota: 'apagar', dados: { chave, id: sai }, certo() { N.apagar = N.apagar.filter(x => x !== sai); delete N.alunos[sai]; delete N.prontas[sai]; } };
  const p = cadastroDe(S.treinador), m = marca(p);
  // servidor antigo guarda o cadastro e joga a marca fora: enquanto ele não confirmar, ela vai de novo uma vez a cada abertura do aplicativo
  if ((N.cadastro !== m || (N.semMarca && !insistiu)) && recusado.cadastro !== m) return { rota: 'personal', dados: { chave, ...p }, certo(r) { N.cadastro = m; insistiu = true; conferido(r); if (p.marca && !r.marca) N.semMarca = true; else delete N.semMarca; }, nao() { recusado.cadastro = m; } };
  if (!N.cadastro) return null;
  for (const a of l) {
    const ficha = fichaDe(a), f = marca(ficha); if (N.alunos[a.id] === f || recusado[a.id] === f) continue;
    return { rota: 'aluno', dados: { chave, id: a.id, ficha, passou: N.passou || 0 }, certo(r) { N.alunos[a.id] = f; const vivo = alunoDe(a.id); if (vivo) vivo.senha = r.senha; }, nao() { recusado[a.id] = f; } };
  }
  for (const f of S.fichas) {
    const ficha = prontaDe(f), m = marca(ficha); if (N.prontas[f.id] === m || recusado[f.id] === m) continue;
    return { rota: 'pronta', dados: { chave, id: f.id, ficha }, certo() { N.prontas[f.id] = m; }, nao() { recusado[f.id] = m; } };
  }
  return null;
}
const meus = () => S.alunos.filter(a => !a.exemplo);
async function enviar() {
  clearTimeout(relogio); if (indo) return; indo = true; falha = ''; let voltas = 0;
  for (let p; (p = proximo());) {
    mostrar(); const N = S.nuvem, r = await pede(p.rota, p.dados);
    if (r.erro === 'outro' && p.rota === 'fim') { p.certo(r); continue; } // esta conta já é de outro celular: não é daqui que ela se apaga
    if (S.nuvem !== N) continue; // apagaram tudo no meio do caminho
    if (r.erro === 'outro') { outroCelular(); break; }
    if (r.erro === 'cadastro' && voltas++ < 2) { N.cadastro = ''; delete recusado.cadastro; continue; } // o servidor não conhece este personal: apresenta de novo
    if (r.erro === 'passou') { foi.add(p.dados.id); p.nao(); setTimeout(() => MU.acompanhar.olhar(true)); continue; } // o aluno está com outro professor: busca o que mudou
    if (['formato', 'grande', 'cheio'].includes(r.erro)) { if (p.nao) p.nao(); else p.certo(r); continue; }
    if (r.erro) { falha = r.erro; break; }
    p.certo(r); guardar();
  }
  indo = false; mostrar();
  if (falha) { relogio = setTimeout(enviar, espera); espera = Math.min(espera * 2, 300000); } else espera = 15000;
}
const logo = (ms = 1200) => { if (MU.previa || indo || !S.treinador && !S.fins.length) return; clearTimeout(relogio); relogio = setTimeout(enviar, ms); };

// a senha e o estado do envio na página do aluno, sem redesenhar a tela enquanto a pessoa escreve
const tem = a => a.exemplo || /^\d{8}$/.test(a.senha);
const senhaTxt = a => a.exemplo ? a.senha : tem(a) ? a.senha.replace(/^(\d{4})/, '$1 ') : semRede() || falha ? 'Sem senha ainda' : 'Criando…';
const rascunhoTxt = a => a.mandada?.treinos.length ? 'Mudou e ainda não mandou.' : 'Pronta, mas o aluno ainda não vê. Falta mandar.';
const enviadaEm = a => { const t = a.mandada?.em; return t ? ` ${MU.quando(t)}${new Date(t).toDateString() === new Date().toDateString() ? `, às ${new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}` : ''; };
function estadoTxt(a) {
  if (a.exemplo) return 'Exemplo. Só existe no seu celular.';
  if (foi.has(a.id)) return 'Este aluno está com outro professor.';
  const f = marca(fichaDe(a)); const vazia = !MU.dasFichas.temExercicio(a); if (S.nuvem?.alunos[a.id] === f) return vazia ? 'Falta montar o treino.' : MU.temRascunho(a) ? rascunhoTxt(a) : MU.jaEntrou(a) || a.convidado ? `Ficha enviada${enviadaEm(a)}` : 'Ficha pronta. Falta convidar.';
  if (recusado[a.id] === f || recusado.cadastro) return S.alunos.length > 500 ? 'Cabem 500 alunos. Exclua um para enviar este.' : 'Esta ficha ficou grande demais para enviar. Tire alguns treinos.';
  if (MU.temRascunho(a) && tem(a)) return rascunhoTxt(a);
  const vai = tem(a) ? 'A ficha vai sozinha' : 'A senha aparece aqui';
  return semRede() ? `Sem internet. ${vai} quando ela voltar.` : falha ? `Não deu para enviar agora. ${vai} daqui a pouco.` : 'Enviando a ficha…';
}
// ---------- cópia de segurança do personal
function copiaTxt() {
  const N = S.nuvem; if (!N) return 'Começa no seu primeiro aluno ou ficha.';
  const fora = [...meus().filter(a => !foi.has(a.id) && recusado[a.id] === marca(fichaDe(a))), ...S.fichas.filter(f => recusado[f.id] === marca(prontaDe(f)))];
  if (fora.length) return `${fora.length > 1 ? `${fora.length} fichas ficaram` : `“${fora[0].nome}” ficou`} fora da cópia: grande demais ou acima do limite.`;
  if (!N.apagar.length && N.cadastro === marca(cadastroDe(S.treinador)) && meus().every(a => N.alunos[a.id] === marca(fichaDe(a))) && S.fichas.every(f => N.prontas?.[f.id] === marca(prontaDe(f)))) {
    const a = meus().length, f = S.fichas.length; return `Tudo guardado: ${[a && quantos(a, 'aluno', 'alunos'), f && quantos(f, 'ficha pronta', 'fichas prontas')].filter(Boolean).join(' e ') || 'o seu cadastro'}.`;
  }
  return semRede() ? 'Sem internet. O que falta vai sozinho quando ela voltar.' : falha ? 'Não deu para guardar agora. Tenta de novo sozinho daqui a pouco.' : 'Guardando…';
}
// ---------- a conta do personal: e-mail e senha. A senha nunca sai do celular: daqui sai só uma prova feita com ela
const emailDe = v => String(v ?? '').normalize('NFC').trim().toLowerCase();
async function daSenha(email, senha) {
  if (!globalThis.crypto?.subtle) return '';
  const t = new TextEncoder(), k = await crypto.subtle.importKey('raw', t.encode(senha.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  return emLetras(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: t.encode(`mais-uma:${email}`), iterations: 600000 }, k, 256)));
}
// cria a conta (quem = o cadastro novo) ou põe e-mail e senha na conta que já está neste celular
async function conta(email, senha, quem) {
  email = emailDe(email); const prova = await daSenha(email, senha); if (!prova) return { erro: 'aparelho' };
  const antes = quem ? null : S.nuvem, p = cadastroDe(quem || S.treinador), chave = antes?.chave || (novaConta ||= novaChave());
  const r = await pede('personal', { chave, ...p, email, prova }, 20000);
  if (antes ? S.nuvem !== antes : !quem && S.nuvem && S.nuvem.chave !== chave) return { erro: 'mudou' };
  if (r.erro === 'outro' && !quem) { outroCelular(); return r; } if (r.erro === 'outro') novaConta = '';
  if (r.erro) return r; if (!r.login) return { erro: 'servidor' }; // servidor antigo guarda o nome e não conhece o e-mail: não vale como conta criada
  if (quem) { S.treinador = { ...quem }; S.nuvem = null; }
  const N = S.nuvem ??= { chave, cadastro: '', alunos: {}, prontas: {}, apagar: [] };
  N.cadastro = marca(p); N.email = email; delete N.codigo; delete N.guardou; novaConta = ''; conferido(r); guardar(); logo(300); return {};
}
// o cadastro foi aberto em outro celular: este para de enviar, sem apagar nada do que está aqui
function outroCelular() {
  S.nuvem = { outro: true, alunos: {}, prontas: {}, apagar: [] }; const estava = S.papel === 'personal'; if (!estava) return guardar();
  if (MU.folha.open) MU.fechar(); S.papel = S.personal = null; MU.aba('comeco');
  abrir('Sua conta abriu em outro celular', '<p>Só um celular por vez pode mudar as fichas. Para voltar a usar este, entre de novo com o seu e-mail e a sua senha.</p><p>Não foi você? Entre de novo e, no Perfil, crie outra senha.</p><div class="base"><button class="grande" data-f="fechar">Entendi</button></div>');
}
async function login(email, senha) {
  email = emailDe(email); const prova = await daSenha(email, senha); if (!prova) return { erro: 'aparelho' };
  return abre(email, await pede('login', { email, prova }, 30000));
}
// esqueceu a senha: pede um código por e-mail, e com ele põe a senha nova e entra
const esqueci = email => pede('esqueci', { email: emailDe(email) }, 20000);
async function nova(email, codigo, senha) {
  email = emailDe(email); const prova = await daSenha(email, senha); if (!prova) return { erro: 'aparelho' };
  return abre(email, await pede('nova', { email, codigo, prova }, 30000));
}
// um aluno como vem do servidor vira o aluno deste celular
const daCopia = ({ id, senha, ficha: f }) => ({ id, nome: f.nome, senha, treinos: (f.rascunho || f).treinos, agenda: (f.rascunho || f).agenda, mandada: { em: 0, treinos: MU.copia(f.treinos), agenda: { ...f.agenda } }, ate: f.ate || '', desde: f.desde || '', ...(f.prontas?.length ? { prontas: f.prontas } : {}), ...dele(f), ...(f.nota ? { nota: f.nota } : {}), ...(f.evita ? { evita: f.evita } : {}), ...(f.barra ? { barra: 1 } : {}) });

// ---------- estúdio: os alunos que saíram deste professor para outro e os que chegaram
function passagem(p) {
  const N = S.nuvem, nomes = l => l.length === 1 ? l[0] : `${l.length} alunos`, foram = [], vieram = [];
  for (const [id, quem] of p.saiu) {
    const a = alunoDe(id); delete N.alunos[id]; N.apagar = N.apagar.filter(x => x !== id); if (!a || a.exemplo) continue;
    foram.push([a.nome, quem]); if (S.aluno === id) MU.trocarAluno(null, {});
    if (S.guardados[id]) S.guardados[id].alheio = true; // o que foi anotado aqui fica no celular, sem se misturar com o de ninguém
    S.alunos = S.alunos.filter(x => x.id !== id); for (const k of Object.keys(S.analises)) if (k.startsWith(`${id}/`)) delete S.analises[k]; MU.acompanhar.esquece(id);
    if (MU.topo().split(':')[1]?.split('/')[0] === id) { if (MU.folha.open) MU.fechar(); MU.aba('alunos'); }
  }
  for (const v of p.veio) {
    const a = daCopia(v), i = S.alunos.findIndex(x => x.id === a.id); foi.delete(a.id); delete recusado[a.id]; N.alunos[a.id] = marca(fichaDe(a)); N.apagar = N.apagar.filter(x => x !== a.id);
    if (i < 0) { S.alunos.push(a); vieram.push(a.nome); } else S.alunos[i] = a; if (S.guardados[a.id]) delete S.guardados[a.id].alheio; MU.acompanhar.esquece(a.id);
  }
  const ja = new Set(S.meusEx.map(e => e.id)), ex = (p.exs || []).filter(e => e.id.startsWith('m-') && !ja.has(e.id)); if (ex.length) { S.meusEx = [...S.meusEx, ...ex]; MU.poeEx(S.meusEx); }
  N.passou = p.ate; guardar();
  const txt = [foram.length && `${nomes(foram.map(x => x[0]))} agora ${foram.length > 1 ? 'estão com outro professor' : `está com ${foram[0][1] || 'outro professor'}`}`, vieram.length && `${nomes(vieram)} ${vieram.length > 1 ? 'entraram' : 'entrou'} nos seus alunos`].filter(Boolean).join('. ');
  if (txt) avisar(txt, true); return foram.length + vieram.length + p.veio.length;
}

// o servidor abriu a conta: traz os alunos e as fichas para este celular
function abre(email, r) {
  if (r.erro) return r; if (!r.chave) return { erro: 'servidor' };
  const alunos = r.alunos.map(daCopia); foi.clear();
  const fichas = r.prontas.map(({ id, ficha: f }) => ({ id, nome: f.nome, treinos: f.treinos, agenda: f.agenda })), marcas = (l, de) => Object.fromEntries(l.map(x => [x.id, marca(de(x))]));
  if (S.nuvem?.chave && !S.nuvem.email) S.fins.push(S.nuvem.chave); // sem e-mail não há como voltar para a conta que estava aqui: ela sai do servidor. Se era esta mesma, o servidor não deixa
  const { exs, ...treinador } = r.personal; S.listasEvitar = r.listas; S.meusEx = exs || []; MU.poeEx(S.meusEx); S.treinador = treinador; S.alunos = [...S.alunos.filter(a => a.exemplo), ...alunos]; S.fichas = fichas;
  S.nuvem = { chave: r.chave, cadastro: marca(cadastroDe(S.treinador)), alunos: marcas(alunos, fichaDe), prontas: marcas(fichas, prontaDe), apagar: [], passou: r.passou || 0, email }; novaConta = '';
  for (const k in recusado) delete recusado[k]; falha = ''; return { alunos: alunos.length, fichas: fichas.length };
}
function mostrar() {
  const c = $('c-estado'); if (c && c.textContent !== copiaTxt()) c.textContent = copiaTxt();
  const s = $('a-senha'), a = s && alunoDe(s.dataset.id); if (!a) return;
  const t = senhaTxt(a), e = estadoTxt(a); if (s.textContent !== t) s.textContent = t; s.classList.toggle('falta', !tem(a)); $('a-copiar').disabled = !tem(a);
  const z = $('a-convite'); if (z && !a.exemplo && (z.getAttribute('href') || '') !== MU.linkConvite(a)) z.outerHTML = MU.convite(a, z.className);
  if ($('a-estado').textContent !== e) $('a-estado').textContent = e;
}

// ---------- aluno: entra com a senha e depois confere se a ficha mudou
let olhei = 0, olhando = false;
const doPersonal = (id, f) => ({ id, nome: f.nome, treinos: f.treinos, agenda: f.agenda, ate: f.ate, desde: f.desde, ...dele(f), ...(f.nao ? { nao: f.nao } : {}) });
// o que dizer ao aluno quando chega mudança: cadastro corrigido não é ficha nova
const novidade = (a, n) => { const m = f => marca([f.treinos, f.agenda, f.ate || '']), pede = f => f.anam?.pede || 0, avs = f => Math.max(0, ...(f.avs || []).map(x => x.data));
  return pede(n) > pede(a) ? 'Seu personal mandou a anamnese' : avs(n) > avs(a) ? 'Sua avaliação nova chegou' : m(n) !== m(a) ? 'Seu personal atualizou a ficha' : ''; };
async function entrar(senha) {
  const r = await pede('entrar', { senha }); if (r.erro) return r;
  olhei = Date.now(); return { recebida: { chave: r.chave, senha, id: r.id, a: r.a, p: r.p, passou: r.passou || 0, personal: r.personal, aluno: doPersonal(r.id, r.ficha), ia: !!r.ia } };
}
const treinando = () => S.treino && Date.now() - S.treino.inicio < 6 * 3600000, escrevendo = () => document.activeElement?.matches('input, textarea, select') || MU.folha.open;
async function olhar(ja) {
  const R = S.recebida, aqui = () => S.papel === 'aluno' && S.recebida === R && R.id === S.aluno;
  if (!R || !aqui() || olhando || treinando() || !ja && Date.now() - olhei < 60000) return;
  olhando = true; olhei = Date.now(); const r = await pede('ficha', { chave: R.chave, a: R.a, p: R.p }); olhando = false;
  if (!aqui()) return;
  if (r.erro === 'saiu') { if (!treinando()) saiu(); return; }
  if (r.erro) { olhei = Date.now() - 50000; return; }
  if (r.n !== undefined && S.leva?.chave && r.n !== S.leva.n) MU.registros.agora(); // chegou registro de outro celular do aluno
  R.ia = !!r.ia; if (!r.ficha && !r.personal) return;
  if (treinando() || escrevendo()) { olhei = 0; return; } // não mexe na tela de quem está no meio de alguma coisa: fica para a próxima
  const antes = R.aluno, trocou = (r.passou || 0) > (R.passou || 0); R.passou = r.passou || 0; if (r.ficha) R.aluno = doPersonal(R.id, r.ficha); if (r.personal) R.personal = r.personal; R.a = r.a; R.p = r.p;
  MU.sincronizar(); desenhar(); const txt = trocou ? `Agora quem te acompanha é ${R.personal.nome}` : r.ficha && novidade(antes, R.aluno); if (txt) avisar(txt, true);
}
function saiu() {
  const nome = S.recebida.personal.nome, senha = S.recebida.senha || ''; S.papel = S.personal = S.recebida = null; MU.aba('comeco');
  abrir('Entre de novo', `<p>Este celular saiu da sua ficha. Use a mesma senha. Se ela não entrar, peça outra para <b>${esc(nome)}</b>.</p><p>Seus treinos continuam aqui.</p><div class="base"><button class="grande" data-f="vai">Entrar</button></div>`, { vai() { MU.fechar(); S.convite = senha; S.volta = true; MU.ir('entrar'); } });
}

const acorda = () => { if (S.papel === 'aluno') olhar(); else if (S.treinador) MU.acompanhar?.olhar(); logo(0); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) acorda(); });
addEventListener('online', () => { espera = 15000; olhei = 0; acorda(); }); addEventListener('offline', mostrar);
// quem ainda não tem nada no servidor (sem aluno nem ficha pronta) se apresenta, para poder criar ou entrar num estúdio
async function apresenta() {
  if (!S.treinador) return { erro: 'servidor' };
  if (!S.nuvem) { S.nuvem = { chave: novaConta || novaChave(), cadastro: '', alunos: {}, prontas: {}, apagar: [] }; novaConta = ''; guardar(); }
  const N = S.nuvem; if (N.outro) return { erro: 'outro' }; if (N.cadastro) return { chave: N.chave };
  const p = cadastroDe(S.treinador), r = await pede('personal', { chave: N.chave, ...p }, 20000);
  if (r.erro === 'outro') outroCelular(); if (r.erro) return r; if (S.nuvem !== N) return { erro: 'mudou' };
  N.cadastro = marca(p); conferido(r); guardar(); return { chave: N.chave };
}
MU.nuvem = { passagem, apresenta, buscarCref, crefFalta, soube, carteira, semRede, emDia: a => S.nuvem?.alunos[a.id] === marca(fichaDe(a)), pede, marca, treinando, escrevendo, entrar, olhar, logo, senhaTxt, estadoTxt, tem, conta, login, esqueci, nova, emailDe, copiaTxt, meus, mostrar, ligar() { olhar(true); logo(300); },
  // excluir um aluno, uma ficha pronta ou apagar tudo vale também para a cópia do servidor
  tirou(id) { if (S.nuvem) S.nuvem.apagar.push(id); for (const k in recusado) delete recusado[k]; }, fins: () => [...(S.fins || []), ...(S.nuvem?.chave ? [S.nuvem.chave] : [])] };
}
