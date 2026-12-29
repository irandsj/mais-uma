// A ponte entre os celulares. O do personal manda o cadastro e a ficha de cada aluno; o servidor devolve a senha.
// O do aluno entra com a senha e, depois, só pergunta se mudou alguma coisa. O que o aluno anota vai por registros.js.
// O servidor também é a cópia de segurança do personal: com um código de 12 letras e números, tudo volta em outro celular.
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
const novaChave = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
const marca = v => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of JSON.stringify(v)) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const cadastroDe = p => ({ nome: p.nome, zap: p.zap || '', foto: p.foto || '', ...(p.marca ? { marca: p.marca } : {}) }); // a marca só vai depois de escolhida
// o cadastro, o pedido de anamnese e as avaliações vão junto com a ficha, só quando existem: assim a marca de quem não tem continua a mesma
const dele = a => ({ ...(a.cad ? { cad: a.cad } : {}), ...(a.anam ? { anam: a.anam } : {}), ...(a.avs?.length ? { avs: a.avs } : {}) });
const fichaDe = a => ({ nome: a.nome, treinos: a.treinos, agenda: a.agenda, ate: a.ate || '', desde: a.desde || '', ...(a.prontas?.length ? { prontas: a.prontas.slice(-200) } : {}), ...dele(a), ...(a.nota ? { nota: a.nota } : {}) });
const prontaDe = f => ({ nome: f.nome, treinos: f.treinos, agenda: f.agenda });
const recusado = {}; // o que o servidor não aceitou: espera mudar para tentar outra vez
let indo = false, falha = '', relogio = 0, espera = 15000;

// o próximo recado para o servidor, sempre olhando como as coisas estão agora
let insistiu = false;
function proximo() {
  const fim = S.fins?.[0]; if (fim) return { rota: 'fim', dados: { chave: fim }, certo() { S.fins = S.fins.filter(c => c !== fim); } };
  if (!S.treinador || S.nuvem?.outro) return null;
  const l = meus(); if (!S.nuvem) { if (!l.length && !S.fichas.length) return null; S.nuvem = { chave: novaChave(), cadastro: '', alunos: {}, apagar: [] }; guardar(); } // sem aluno de verdade nem ficha pronta, nada sai do celular
  const N = S.nuvem, chave = N.chave, sai = N.apagar[0]; N.prontas ??= {}; // quem vem da versão 0.11 ainda não tem
  if (sai && N.cadastro) return { rota: 'apagar', dados: { chave, id: sai }, certo() { N.apagar = N.apagar.filter(x => x !== sai); delete N.alunos[sai]; delete N.prontas[sai]; } };
  const p = cadastroDe(S.treinador), m = marca(p);
  // servidor antigo guarda o cadastro e joga a marca fora: enquanto ele não confirmar, ela vai de novo uma vez a cada abertura do aplicativo
  if ((N.cadastro !== m || (N.semMarca && !insistiu)) && recusado.cadastro !== m) return { rota: 'personal', dados: { chave, ...p }, certo(r) { N.cadastro = m; insistiu = true; if (p.marca && !r.marca) N.semMarca = true; else delete N.semMarca; }, nao() { recusado.cadastro = m; } };
  if (!N.cadastro) return null;
  for (const a of l) {
    const ficha = fichaDe(a), f = marca(ficha); if (N.alunos[a.id] === f || recusado[a.id] === f) continue;
    return { rota: 'aluno', dados: { chave, id: a.id, ficha }, certo(r) { N.alunos[a.id] = f; const vivo = alunoDe(a.id); if (vivo) vivo.senha = r.senha; }, nao() { recusado[a.id] = f; } };
  }
  for (const f of S.fichas) {
    const ficha = prontaDe(f), m = marca(ficha); if (N.prontas[f.id] === m || recusado[f.id] === m) continue;
    return { rota: 'pronta', dados: { chave, id: f.id, ficha }, certo() { N.prontas[f.id] = m; }, nao() { recusado[f.id] = m; } };
  }
  return N.codigo ? null : { rota: 'codigo', dados: { chave }, certo(r) { N.codigo = r.codigo; } };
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
    if (['formato', 'grande', 'cheio'].includes(r.erro)) { if (p.nao) p.nao(); else p.certo(r); continue; }
    if (r.erro) { falha = r.erro; break; }
    p.certo(r); guardar();
  }
  indo = false; mostrar();
  if (falha) { relogio = setTimeout(enviar, espera); espera = Math.min(espera * 2, 300000); } else espera = 15000;
}
const logo = (ms = 1200) => { if (indo || !S.treinador && !S.fins.length) return; clearTimeout(relogio); relogio = setTimeout(enviar, ms); };

// a senha e o estado do envio na página do aluno, sem redesenhar a tela enquanto a pessoa escreve
const tem = a => a.exemplo || /^\d{8}$/.test(a.senha);
const senhaTxt = a => a.exemplo ? a.senha : tem(a) ? a.senha.replace(/^(\d{4})/, '$1 ') : semRede() || falha ? 'Sem senha ainda' : 'Criando…';
function estadoTxt(a) {
  if (a.exemplo) return 'Exemplo. Só existe no seu celular.';
  const f = marca(fichaDe(a)); if (S.nuvem?.alunos[a.id] === f) return 'Ficha enviada';
  if (recusado[a.id] === f || recusado.cadastro) return S.alunos.length > 500 ? 'Cabem 500 alunos. Exclua um para enviar este.' : 'Esta ficha ficou grande demais para enviar. Tire alguns treinos.';
  const vai = tem(a) ? 'A ficha vai sozinha' : 'A senha aparece aqui';
  return semRede() ? `Sem internet. ${vai} quando ela voltar.` : falha ? `Não deu para enviar agora. ${vai} daqui a pouco.` : 'Enviando a ficha…';
}
// ---------- cópia de segurança do personal
const codigoTxt = () => S.nuvem?.codigo ? S.nuvem.codigo.replace(/(.{4})(?=.)/g, '$1-') : semRede() || falha ? 'Sem código ainda' : 'Criando…';
function copiaTxt() {
  const N = S.nuvem; if (!N) return 'Começa no seu primeiro aluno ou ficha.';
  const fora = [...meus().filter(a => recusado[a.id] === marca(fichaDe(a))), ...S.fichas.filter(f => recusado[f.id] === marca(prontaDe(f)))];
  if (fora.length) return `${fora.length > 1 ? `${fora.length} fichas ficaram` : `“${fora[0].nome}” ficou`} fora da cópia: grande demais ou acima do limite.`;
  if (N.codigo && !N.apagar.length && N.cadastro === marca(cadastroDe(S.treinador)) && meus().every(a => N.alunos[a.id] === marca(fichaDe(a))) && S.fichas.every(f => N.prontas?.[f.id] === marca(prontaDe(f)))) {
    const a = meus().length, f = S.fichas.length; return `Tudo guardado: ${[a && quantos(a, 'aluno', 'alunos'), f && quantos(f, 'ficha pronta', 'fichas prontas')].filter(Boolean).join(' e ') || 'o seu cadastro'}.`;
  }
  return semRede() ? 'Sem internet. O que falta vai sozinho quando ela voltar.' : falha ? 'Não deu para guardar agora. Tenta de novo sozinho daqui a pouco.' : 'Guardando…';
}
async function trocarCodigo() {
  const N = S.nuvem, r = await pede('codigo', { chave: N.chave }); if (S.nuvem !== N) return 'outro';
  if (r.erro === 'outro') { outroCelular(); return 'outro'; } if (r.erro) return r.erro;
  N.codigo = r.codigo; N.guardou = false; guardar(); mostrar();
}
// o cadastro foi aberto em outro celular: este para de enviar, sem apagar nada do que está aqui
function outroCelular() {
  S.nuvem = { outro: true, alunos: {}, prontas: {}, apagar: [] }; const estava = S.papel === 'personal'; if (!estava) return guardar();
  if (MU.folha.open) MU.fechar(); S.papel = S.personal = null; MU.aba('comeco');
  abrir('Seu cadastro está em outro celular', '<p>Ele foi aberto com o seu código, e só um celular por vez pode mudar as fichas. Para voltar a usar este aqui, entre como personal e digite o código.</p><p>Não foi você? Traga o cadastro de volta e, no Perfil, crie outro código.</p><div class="base"><button class="grande" data-f="fechar">Entendi</button></div>');
}
async function voltar(codigo) {
  const r = await pede('voltar', { codigo }, 30000); if (r.erro) return r;
  const alunos = r.alunos.map(({ id, senha, ficha: f }) => ({ id, nome: f.nome, senha, treinos: f.treinos, agenda: f.agenda, ate: f.ate || '', desde: f.desde || '', ...(f.prontas?.length ? { prontas: f.prontas } : {}), ...dele(f), ...(f.nota ? { nota: f.nota } : {}) }));
  const fichas = r.prontas.map(({ id, ficha: f }) => ({ id, nome: f.nome, treinos: f.treinos, agenda: f.agenda })), marcas = (l, de) => Object.fromEntries(l.map(x => [x.id, marca(de(x))]));
  if (S.nuvem?.chave) S.fins.push(S.nuvem.chave); // o cadastro que estava aqui sai do servidor; se era este mesmo, o servidor não deixa
  S.treinador = { ...r.personal }; S.alunos = [...S.alunos.filter(a => a.exemplo), ...alunos]; S.fichas = fichas;
  S.nuvem = { chave: r.chave, cadastro: marca(cadastroDe(S.treinador)), alunos: marcas(alunos, fichaDe), prontas: marcas(fichas, prontaDe), apagar: [], codigo, guardou: true };
  for (const k in recusado) delete recusado[k]; falha = ''; return { alunos: alunos.length, fichas: fichas.length };
}
function mostrar() {
  if ($('c-codigo')) { const c = codigoTxt(), e = copiaTxt(), ja = !!S.nuvem?.codigo; if ($('c-codigo').textContent !== c) $('c-codigo').textContent = c; $('c-codigo').classList.toggle('falta', !ja); $('c-copiar').disabled = !ja; if ($('c-estado').textContent !== e) $('c-estado').textContent = e; }
  const s = $('a-senha'), a = s && alunoDe(s.dataset.id); if (!a) return;
  const t = senhaTxt(a), e = estadoTxt(a); if (s.textContent !== t) s.textContent = t; s.classList.toggle('falta', !tem(a)); $('a-copiar').disabled = !tem(a);
  const z = $('a-convite'); if (z && !a.exemplo && (z.getAttribute('href') || '') !== MU.linkConvite(a)) z.outerHTML = MU.convite(a, z.className);
  if ($('a-estado').textContent !== e) $('a-estado').textContent = e;
}

// ---------- aluno: entra com a senha e depois confere se a ficha mudou
let olhei = 0, olhando = false;
const doPersonal = (id, f) => ({ id, nome: f.nome, treinos: f.treinos, agenda: f.agenda, ate: f.ate, desde: f.desde, ...dele(f) });
// o que dizer ao aluno quando chega mudança: cadastro corrigido não é ficha nova
const novidade = (a, n) => { const m = f => marca([f.treinos, f.agenda, f.ate || '']), pede = f => f.anam?.pede || 0, avs = f => Math.max(0, ...(f.avs || []).map(x => x.data));
  return pede(n) > pede(a) ? 'Seu personal mandou a anamnese' : avs(n) > avs(a) ? 'Sua avaliação nova chegou' : m(n) !== m(a) ? 'Seu personal atualizou a ficha' : ''; };
async function entrar(senha) {
  const r = await pede('entrar', { senha }); if (r.erro) return r;
  olhei = Date.now(); return { recebida: { chave: r.chave, id: r.id, a: r.a, p: r.p, personal: r.personal, aluno: doPersonal(r.id, r.ficha), ia: !!r.ia } };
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
  const antes = R.aluno; if (r.ficha) R.aluno = doPersonal(R.id, r.ficha); if (r.personal) R.personal = r.personal; R.a = r.a; R.p = r.p;
  MU.sincronizar(); desenhar(); const txt = r.ficha && novidade(antes, R.aluno); if (txt) avisar(txt, true);
}
function saiu() {
  const nome = S.recebida.personal.nome; S.papel = S.personal = S.recebida = null; MU.aba('comeco');
  abrir('Sua senha não vale mais', `<p>Peça outra para <b>${esc(nome)}</b>, seu personal. Seus treinos continuam neste celular. Se mudar de personal, eles vão com você para a ficha nova.</p><div class="base"><button class="grande" data-f="fechar">Entendi</button></div>`);
}

const acorda = () => { if (S.papel === 'aluno') olhar(); logo(0); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) acorda(); });
addEventListener('online', () => { espera = 15000; olhei = 0; acorda(); }); addEventListener('offline', mostrar);
MU.nuvem = { emDia: a => S.nuvem?.alunos[a.id] === marca(fichaDe(a)), pede, marca, treinando, escrevendo, entrar, olhar, logo, senhaTxt, estadoTxt, tem, voltar, trocarCodigo, codigoTxt, copiaTxt, meus, mostrar, ligar() { olhar(true); logo(300); },
  // excluir um aluno, uma ficha pronta ou apagar tudo vale também para a cópia do servidor
  tirou(id) { if (S.nuvem) S.nuvem.apagar.push(id); for (const k in recusado) delete recusado[k]; }, fins: () => [...(S.fins || []), ...(S.nuvem?.chave ? [S.nuvem.chave] : [])] };
}
