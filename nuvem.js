// A ponte entre os celulares. O do personal manda o cadastro e a ficha de cada aluno; o servidor devolve a senha.
// O do aluno entra com a senha e, depois, só pergunta se mudou alguma coisa. O que o aluno anota nunca sai do celular dele.
{
const { S, $, esc, quantos, alunoDe, guardar, avisar, desenhar, abrir } = MU;
const CASA = window.MAIS_UMA_SERVIDOR || 'https://mais-uma.ria-studio-servidor.workers.dev/';

async function pede(rota, dados) {
  const c = new AbortController(), fim = setTimeout(() => c.abort(), 12000);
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
const cadastroDe = p => ({ nome: p.nome, zap: p.zap || '', foto: p.foto || '' });
const fichaDe = a => ({ nome: a.nome, treinos: a.treinos, agenda: a.agenda, ate: a.ate || '', desde: a.desde || '' });
const recusado = {}; // o que o servidor não aceitou: espera mudar para tentar outra vez
let indo = false, falha = '', relogio = 0, espera = 15000;

// o próximo recado para o servidor, sempre olhando como as coisas estão agora
function proximo() {
  const fim = S.fins?.[0]; if (fim) return { rota: 'fim', dados: { chave: fim }, certo() { S.fins = S.fins.filter(c => c !== fim); } };
  const l = S.treinador ? S.alunos.filter(a => !a.exemplo) : [];
  if (!S.nuvem) { if (!l.length) return null; S.nuvem = { chave: novaChave(), cadastro: '', alunos: {}, apagar: [] }; guardar(); } // sem aluno de verdade, nada sai do celular
  const N = S.nuvem, chave = N.chave, sai = N.apagar[0];
  if (sai && N.cadastro) return { rota: 'apagar', dados: { chave, id: sai }, certo() { N.apagar = N.apagar.filter(x => x !== sai); delete N.alunos[sai]; } };
  if (!l.length) return null;
  const p = cadastroDe(S.treinador), m = marca(p);
  if (N.cadastro !== m && recusado.cadastro !== m) return { rota: 'personal', dados: { chave, ...p }, certo() { N.cadastro = m; }, nao() { recusado.cadastro = m; } };
  if (N.cadastro) for (const a of l) {
    const ficha = fichaDe(a), f = marca(ficha); if (N.alunos[a.id] === f || recusado[a.id] === f) continue;
    return { rota: 'aluno', dados: { chave, id: a.id, ficha }, certo(r) { N.alunos[a.id] = f; const vivo = alunoDe(a.id); if (vivo) vivo.senha = r.senha; }, nao() { recusado[a.id] = f; } };
  }
  return null;
}
async function enviar() {
  clearTimeout(relogio); if (indo) return; indo = true; falha = ''; let voltas = 0;
  for (let p; (p = proximo());) {
    mostrar(); const N = S.nuvem, r = await pede(p.rota, p.dados);
    if (S.nuvem !== N) continue; // apagaram tudo no meio do caminho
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
  if (a.exemplo) return 'Só para conhecer: este aluno não sai do seu celular.';
  const f = marca(fichaDe(a)); if (S.nuvem?.alunos[a.id] === f) return 'Tudo enviado. O aluno vê quando abrir o aplicativo.';
  if (recusado[a.id] === f || recusado.cadastro) return S.alunos.length > 500 ? 'Cabem 500 alunos. Exclua um para enviar este.' : 'Esta ficha ficou grande demais para enviar. Tire alguns treinos.';
  const vai = tem(a) ? 'A ficha vai sozinha' : 'A senha aparece aqui';
  return semRede() ? `Sem internet. ${vai} quando ela voltar.` : falha ? `Não deu para enviar agora. ${vai} daqui a pouco.` : 'Enviando a ficha…';
}
function mostrar() {
  const s = $('a-senha'), a = s && alunoDe(s.dataset.id); if (!a) return;
  const t = senhaTxt(a), e = estadoTxt(a); if (s.textContent !== t) s.textContent = t; s.classList.toggle('falta', !tem(a)); $('a-copiar').disabled = !tem(a);
  if ($('a-estado').textContent !== e) $('a-estado').textContent = e;
}

// ---------- aluno: entra com a senha e depois confere se a ficha mudou
let olhei = 0, olhando = false;
const doPersonal = (id, f) => ({ id, nome: f.nome, treinos: f.treinos, agenda: f.agenda, ate: f.ate, desde: f.desde });
async function entrar(senha) {
  const r = await pede('entrar', { senha }); if (r.erro) return r;
  olhei = Date.now(); return { recebida: { chave: r.chave, id: r.id, a: r.a, p: r.p, personal: r.personal, aluno: doPersonal(r.id, r.ficha) } };
}
const treinando = () => S.treino && Date.now() - S.treino.inicio < 6 * 3600000, escrevendo = () => document.activeElement?.matches('input, textarea, select') || MU.folha.open;
async function olhar(ja) {
  const R = S.recebida, aqui = () => S.papel === 'aluno' && S.recebida === R && R.id === S.aluno;
  if (!R || !aqui() || olhando || treinando() || !ja && Date.now() - olhei < 60000) return;
  olhando = true; olhei = Date.now(); const r = await pede('ficha', { chave: R.chave, a: R.a, p: R.p }); olhando = false;
  if (!aqui()) return;
  if (r.erro === 'saiu') { if (!treinando()) saiu(); return; }
  if (r.erro) { olhei = Date.now() - 50000; return; }
  if (!r.ficha && !r.personal) return;
  if (treinando() || escrevendo()) { olhei = 0; return; } // não mexe na tela de quem está no meio de alguma coisa: fica para a próxima
  if (r.ficha) R.aluno = doPersonal(R.id, r.ficha); if (r.personal) R.personal = r.personal; R.a = r.a; R.p = r.p;
  MU.sincronizar(); desenhar(); if (r.ficha) avisar('Seu personal atualizou a ficha', true);
}
function saiu() {
  const nome = S.recebida.personal.nome; S.papel = S.personal = S.recebida = null; MU.aba('comeco');
  abrir('Sua senha não vale mais', `<p>Peça outra para <b>${esc(nome)}</b>, seu personal. Seus treinos feitos continuam guardados neste celular.</p><div class="base"><button class="grande" data-f="fechar">Entendi</button></div>`);
}

const acorda = () => { if (S.papel === 'aluno') olhar(); logo(0); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) acorda(); });
addEventListener('online', () => { espera = 15000; olhei = 0; acorda(); }); addEventListener('offline', mostrar);
MU.nuvem = { entrar, olhar, logo, senhaTxt, estadoTxt, tem, ligar() { olhar(true); logo(300); },
  // excluir um aluno ou apagar tudo vale também para a cópia do servidor
  tirou(id) { if (S.nuvem) S.nuvem.apagar.push(id); for (const k in recusado) delete recusado[k]; }, fins: () => [...(S.fins || []), ...(S.nuvem ? [S.nuvem.chave] : [])] };
}
