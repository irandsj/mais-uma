// Estúdio: um dono e vários professores, cada um com o próprio login e os próprios alunos.
// O dono vê os professores, os nomes dos alunos e o último treino de cada um, e passa um aluno de um professor para outro.
{
const { S, $, esc, ic, quantos, quando, maiuscula, paginas, acoes, abrir, fechar, avisar, linha, vazio, numeros, topo } = MU;
let sit = null, chave = '', erro = '', lido = 0, lendo = false; // o que o servidor disse por último
const listas = {}; // os alunos de cada professor, do apelido dele
const ERROS = { rede: 'Sem internet agora. Tente de novo.', 'nada-aqui': 'Ainda não disponível.', codigo: 'Código não encontrado.', formato: 'Confira e tente de novo.', ja: 'Você já está em um estúdio. Saia dele antes.', lotado: 'O estúdio já está cheio.', cheio: 'Este professor já tem 500 alunos.', exs: 'Os exercícios próprios deste aluno não cabem na lista do outro professor. Nada mudou.', mudou: 'Isso mudou. Confira a lista.', ocupado: 'A ficha estava sendo usada. Tente de novo.', 'so-dono': 'Só o dono do estúdio faz isso.', outro: 'Esta conta está aberta em outro celular.' };
const dito = r => r.erro === 'espere' ? `Muitas tentativas. Espere ${quantos(r.minutos || 1, 'minuto', 'minutos')}.` : ERROS[r.erro] || 'O servidor não respondeu. Tente de novo.';
const aqui = () => topo().split(':')[0].startsWith('estudio');
const redesenha = () => { if (aqui() && !MU.folha.open) MU.desenhar(); };

function guarda(r) { sit = r.estudio; chave = S.nuvem.chave; erro = ''; lido = Date.now(); for (const k in listas) delete listas[k]; }
// uma ação do estúdio. Quem ainda não tem nada no servidor se apresenta antes
async function faz(rota, dados = {}) {
  const c = await MU.nuvem.apresenta(); if (c.erro) return c;
  const r = await MU.nuvem.pede(rota, { chave: c.chave, ...dados }, 20000); if (S.nuvem?.chave !== c.chave) return { erro: 'mudou' };
  if (!r.erro && r.estudio !== undefined) guarda(r); return r;
}
async function ler(prof) {
  if (lendo || !S.nuvem?.cadastro) return; const c = S.nuvem.chave;
  if (chave === c && !erro && (prof ? listas[prof] : Date.now() - lido < 5000)) return;
  if (erro && Date.now() - lido < 8000) return;
  lendo = true; const r = await MU.nuvem.pede('estudio', { chave: c, ...(prof ? { prof } : {}) }); lendo = false; lido = Date.now();
  if (S.nuvem?.chave !== c) return;
  erro = r.erro || ''; if (r.erro === 'so-dono' || r.erro === 'mudou') { erro = ''; lido = 0; sit = null; chave = ''; if (topo().startsWith('estudioProf:')) MU.voltar(); else ler(); return; }
  if (!r.erro) { if (prof) listas[prof] = r.alunos; else guarda(r); }
  redesenha();
}
const esperando = '<section class="bloco"><p class="fraco" role="status">Carregando…</p></section>';
const falhou = () => `<section class="bloco"><p role="status">${dito({ erro })}</p><button class="contorno" data-a="estudioDeNovo">Tentar de novo</button></section>`;
acoes.estudioDeNovo = () => { erro = ''; lido = 0; MU.desenhar(); };
const escrito = c => `${c.slice(0, 4)} ${c.slice(4)}`;
const convite = e => `https://wa.me/?text=${encodeURIComponent(`Entre no estúdio ${e.nome} no app Mais Uma: Perfil, Estúdio, Tenho um código. O código é ${escrito(e.codigo)}`)}`;

paginas.estudio = () => {
  const novo = !S.nuvem?.cadastro, tem = !novo && chave === S.nuvem.chave;
  if (!novo && !tem) return { titulo: 'Estúdio', html: erro ? falhou() : esperando, depois: () => ler() };
  const e = novo ? null : sit;
  if (!e) return { titulo: 'Estúdio', depois: () => ler(), html: `${vazio('alunos', 'Trabalhem juntos', 'Cada professor com os próprios alunos.')}
    <section class="bloco"><button class="grande" data-a="criarEstudio">Criar estúdio</button><button class="contorno" data-a="codigoEstudio">Tenho um código</button></section>` };
  if (!e.dono) return { titulo: 'Estúdio', depois: () => ler(), html: `${vazio('alunos', esc(e.nome), `Dono: ${esc(e.donoNome)}`)}
    <section class="bloco"><button class="link perigo so" data-a="sairEstudio">Sair do estúdio</button></section>` };
  return { titulo: esc(e.nome), depois: () => ler(), html: `
    <section class="bloco">${numeros([[e.alunos, e.alunos === 1 ? 'aluno' : 'alunos'], [e.semana, e.semana === 1 ? 'treinou na semana' : 'treinaram na semana']])}</section>
    <section class="bloco"><div class="senha"><span class="txt"><small>Código para o professor</small><b>${escrito(e.codigo)}</b></span></div>
      <a class="contorno com-icone" href="${esc(convite(e))}" target="_blank" rel="noopener">${ic('zap')}Mandar no WhatsApp</a></section>
    <section class="bloco"><ul class="lista">${e.professores.map(p => linha(`estudioProf:${p.h}`, MU.retrato('', p), esc(p.eu ? 'Você' : p.nome), quantos(p.n, 'aluno', 'alunos'))).join('')}</ul></section>
    <section class="bloco"><button class="link so" data-a="trocarCodigoEstudio">Trocar código</button><button class="link perigo so" data-a="encerrarEstudio">Encerrar estúdio</button></section>` };
};

const professor = h => chave === S.nuvem?.chave ? sit?.professores?.find(p => p.h === h) : null;
const ultimo = a => a.ultimo ? `Treinou ${quando(a.ultimo)}` : 'Ainda não treinou';
paginas.estudioProf = h => {
  const p = professor(h); if (!p) return paginas.estudio();
  const l = listas[h];
  return { titulo: esc(p.eu ? 'Seus alunos' : p.nome), depois: () => ler(h), html: !l ? erro ? falhou() : esperando : `
    ${l.length ? `<section class="bloco"><ul class="lista">${l.map(a => `<li><button class="linha" data-a="passarAluno" data-v="${h}/${a.h}"><span class="txt"><b>${esc(a.nome)}</b><small>${maiuscula(ultimo(a))}</small></span><span class="fim passar">Passar</span></button></li>`).join('')}</ul>${l.length > 1 && sit.professores.length > 1 ? `<button class="link so" data-a="passarVarios" data-v="${h}">Passar vários</button>` : ''}</section>` : vazio('alunos', 'Nenhum aluno', '')}
    ${p.eu ? '' : `<section class="bloco"><button class="link perigo so" data-a="tirarProf" data-v="${h}">Tirar do estúdio</button></section>`}` };
};

// uma folha que pede ao servidor: o botão espera, o erro aparece nela mesma, e tocar de novo não faz nada duas vezes
const ERRO = '<p id="es-erro" class="recado" role="alert"></p>';
const dupla = (nao, sim, classe = '') => `${ERRO}<div class="dupla"><button class="contorno" data-f="fechar">${nao}</button><button class="contorno ${classe}" data-f="sim">${sim}</button></div>`;
let indo = false;
async function na(botao, pedido, certo) {
  if (indo) return; indo = true; botao.disabled = true; $('es-erro').textContent = '';
  const titulo = $('folha-titulo'), r = await pedido(); indo = false; const viva = MU.folha.open && titulo.isConnected;
  if (!r.erro) { if (viva) fechar(); certo(r); return; }
  if (r.erro === 'mudou' || r.erro === 'so-dono') { lido = 0; chave = ''; for (const k in listas) delete listas[k]; }
  if (viva) { botao.disabled = false; $('es-erro').textContent = dito(r); } else avisar(dito(r), true);
}
const campo = (rotulo, attr) => `<label class="campo">${rotulo}<input id="es-campo" autocomplete="off" ${attr}></label>`;

acoes.criarEstudio = () => abrir('Criar estúdio', `${campo('Nome do estúdio', 'maxlength="40" autocapitalize="words" enterkeyhint="done"')}${ERRO}<button class="grande" data-f="sim">Criar</button>`, { sim(_, b) {
  const nome = $('es-campo').value.trim(); if (!nome) { $('es-erro').textContent = 'Escreva o nome.'; return; }
  na(b, () => faz('estudioCriar', { nome }), () => MU.desenhar());
} });
acoes.codigoEstudio = () => abrir('Entrar num estúdio', `${campo('Código', 'maxlength="12" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="ABCD 1234"')}${ERRO}<button class="grande" data-f="sim">Continuar</button>`, { sim(_, b) {
  const codigo = $('es-campo').value.trim(); if (codigo.replace(/\s/g, '').length < 8) { $('es-erro').textContent = 'São 8 letras e números.'; return; }
  na(b, () => faz('estudioEntrar', { codigo, ver: true }), r => {
    if (r.estudio !== undefined) return MU.desenhar(); // já estava nele
    abrir(`Entrar no ${esc(r.nome)}?`, `<p><b>${esc(r.donoNome)}</b> vai ver seu nome, sua foto, seus alunos e quando cada um treinou. Pode passar um aluno seu para outro professor, com a ficha, os treinos, a saúde e as avaliações.</p>${dupla('Agora não', 'Entrar')}`,
      { sim(_, b2) { na(b2, () => faz('estudioEntrar', { codigo }), () => { MU.desenhar(); avisar('Você entrou no estúdio'); }); } });
  });
} });

const confirma = (titulo, texto, nao, sim, pedido, feito, classe) => abrir(titulo, `<p>${texto}</p>${dupla(nao, sim, classe)}`, { sim(_, b) { na(b, pedido, feito); } });
acoes.trocarCodigoEstudio = () => confirma('Trocar o código?', 'O código antigo para de funcionar. Quem já entrou continua.', 'Manter', 'Trocar', () => faz('estudioCodigo'), () => MU.desenhar());
acoes.encerrarEstudio = () => confirma('Encerrar o estúdio?', 'Cada professor continua com os próprios alunos.', 'Manter', 'Encerrar', () => faz('estudioEncerrar'), () => MU.desenhar(), 'perigo');
acoes.sairEstudio = () => confirma('Sair do estúdio?', 'Seus alunos continuam com você.', 'Ficar', 'Sair', () => faz('estudioSair'), () => MU.desenhar(), 'perigo');
acoes.tirarProf = h => confirma(`Tirar ${esc(professor(h).nome)}?`, 'Os alunos continuam com quem os atende hoje.', 'Manter', 'Tirar', () => faz('estudioTirar', { prof: h }), () => MU.voltar(), 'perigo');

acoes.passarAluno = v => {
  const [de, h] = v.split('/'), a = listas[de]?.find(x => x.h === h); if (!a) return;
  const outros = sit.professores.filter(p => p.h !== de);
  if (!outros.length) return abrir(`Passar ${esc(a.nome)}`, '<p>Ainda não há outro professor. Mande o código para ele entrar.</p>');
  abrir(`Passar ${esc(a.nome)} para`, `<ul class="lista">${outros.map(p => `<li><button class="linha" data-f="para" data-v="${p.h}">${MU.retrato('', p)}<span class="txt"><b>${esc(p.eu ? 'Você' : p.nome)}</b><small>${quantos(p.n, 'aluno', 'alunos')}</small></span></button></li>`).join('')}</ul>`, { para(x) {
    const p = professor(x), eu = professor(de)?.eu;
    confirma(`Passar para ${esc(p.eu ? 'você' : p.nome)}?`, `Vão junto a ficha, os treinos, a saúde e as avaliações de <b>${esc(a.nome)}</b>. A senha continua a mesma. A mensalidade não vai.`, 'Manter', 'Passar',
      // o que o dono mudou nos próprios alunos vai antes, para não ficar para trás
      async () => { if (eu && !MU.nuvem.meus().every(MU.nuvem.emDia)) { MU.nuvem.logo(0); return { erro: 'envio' }; } return faz('estudioPassar', { prof: de, aluno: h, para: x }); },
      () => { avisar(`${a.nome} passou para ${p.eu ? 'você' : p.nome}`); MU.desenhar(); MU.acompanhar.olhar(true); });
  } });
};
// vários de uma vez: um pedido por aluno, com as mesmas garantias de um só. Quem não puder ir fica, e os outros vão
const ficaTodos = ['rede', 'so-dono', 'espere', 'outro']; // destes não adianta insistir no próximo
async function varios(de, marcados, para) {
  if (professor(de)?.eu && !MU.nuvem.meus().every(MU.nuvem.emDia)) { MU.nuvem.logo(0); return { erro: 'envio' }; }
  const ficou = []; let parou = null;
  for (const [i, a] of marcados.entries()) {
    if (!parou) {
      const aviso = $('es-erro'); if (aviso) aviso.textContent = `Passando ${i + 1} de ${marcados.length}…`;
      const r = await faz('estudioPassar', { prof: de, aluno: a.h, para });
      if (!r.erro) continue; if (ficaTodos.includes(r.erro)) parou = r; ficou.push([a.nome, dito(r)]);
    } else ficou.push([a.nome, dito(parou)]);
  }
  return { ficou, foi: marcados.length - ficou.length };
}
acoes.passarVarios = de => {
  const l = listas[de]; if (!l) return; const outros = sit.professores.filter(p => p.h !== de);
  abrir('Passar vários', `<p class="rotulo">Quem vai?</p><ul class="lista">${l.map(a => `<li class="marcar"><label class="linha"><span class="txt"><b>${esc(a.nome)}</b><small>${maiuscula(ultimo(a))}</small></span><input type="checkbox" value="${a.h}"></label></li>`).join('')}</ul><p id="es-erro" class="recado" role="alert"></p><button class="grande" data-f="sim">Continuar</button>`, { sim() {
    const marcados = [...$('es-erro').parentNode.querySelectorAll('input:checked')].map(c => l.find(a => a.h === c.value));
    if (!marcados.length) { $('es-erro').textContent = 'Marque quem vai.'; return; }
    const n = quantos(marcados.length, 'aluno', 'alunos');
    abrir(`Passar ${n} para`, `<ul class="lista">${outros.map(p => `<li><button class="linha" data-f="para" data-v="${p.h}">${MU.retrato('', p)}<span class="txt"><b>${esc(p.eu ? 'Você' : p.nome)}</b><small>${quantos(p.n, 'aluno', 'alunos')}</small></span></button></li>`).join('')}</ul>`, { para(x) {
      const p = professor(x), nome = p.eu ? 'você' : p.nome;
      confirma(`Passar ${n} para ${esc(nome)}?`, 'Vão junto as fichas, os treinos, a saúde e as avaliações. As senhas continuam as mesmas. A mensalidade não vai.', 'Manter', 'Passar',
        () => varios(de, marcados, x),
        async r => {
          avisar(r.foi ? `${quantos(r.foi, 'aluno passou', 'alunos passaram')} para ${nome}` : 'Ninguém passou'); lido = 0; for (const k in listas) delete listas[k]; MU.desenhar(); await MU.acompanhar.olhar(true); // antes da folha: com ela aberta, os alunos que chegam ficariam para depois
          if (r.ficou.length) abrir(r.ficou.length > 1 ? 'Ficaram onde estavam' : 'Ficou onde estava', `<ul class="lista">${r.ficou.map(([q, porque]) => `<li class="cuidar"><span class="linha"><span class="txt"><b>${esc(q)}</b><small>${porque}</small></span></span></li>`).join('')}</ul><button class="grande" data-f="fechar">Entendi</button>`, {});
        });
    } });
  } });
};
ERROS.envio = 'Ainda há mudança sua para enviar. Tente em instantes.';
}
