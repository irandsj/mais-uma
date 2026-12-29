// Quem está usando: "Sou aluno" entra com a senha do personal; "Sou personal" faz o cadastro e monta as fichas (treinador.js).
{
const { S, $, esc, ic, quantos, paginas, acoes, mudou, abrir, fechar, avisar, desenhar, zero } = MU;

// Quem confere a senha é o servidor (nuvem.js). O aluno de exemplo, com um personal inventado, mora só neste aparelho.
const RETRATO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><path fill="#cdd8ff" d="M0 0h96v96H0z"/><path fill="#16285f" d="M8 96c1-20 16-28 40-28s39 8 40 28z"/><path fill="#a9714b" d="M39 54h18v15c0 7-18 7-18 0z"/><path fill="#c68a60" d="M31 36c0-13 7-20 17-20s17 7 17 20c0 14-7 25-17 25S31 50 31 36z"/><path fill="#2b1d17" d="M29 38c-4-20 7-28 20-28 14 0 22 9 18 28-1-6-3-9-6-12-8 3-18 3-25 0-4 3-6 6-7 12z"/><path fill="#2b1d17" d="M33 45c1 12 7 18 15 18s14-6 15-18c-3 6-6 8-9 8-4-2-8-2-12 0-3 0-6-2-9-8z"/><circle cx="41.500" cy="38" r="1.800" fill="#2b1d17"/><circle cx="54.500" cy="38" r="1.800" fill="#2b1d17"/><path fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" d="M44 55.500q4 2.500 8 0"/></svg>')}`;
MU.PERSONAL_EXEMPLO = { nome: 'Caio Andrade', zap: '', foto: RETRATO, exemplo: true };

// ---------- foto e WhatsApp do personal, usados no Início, na tela dele e no lado do personal
const iniciais = nome => { const p = nome.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/); return esc(p.filter((_, i) => !i || i === p.length - 1).map(x => x[0] || '').join('').toUpperCase()); };
MU.retrato = (classe = '', p = S.personal) => `<span class="avatar ${classe}">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : esc(iniciais(p.nome)) || ic('perfil')}</span>`;
const soNumeros = v => v.replace(/\D/g, ''), zapVale = n => n.length >= 10 && n.length <= 13;
MU.zap = (classe, miolo, rotulo = '') => {
  const p = S.personal, n = soNumeros(p.zap), nome = rotulo ? ` aria-label="${rotulo}"` : '';
  if (p.exemplo) return `<button class="${classe}" data-a="zapExemplo"${nome}>${miolo}</button>`;
  return zapVale(n) ? `<a class="${classe}" href="https://wa.me/${n.length <= 11 ? '55' : ''}${n}" target="_blank" rel="noopener"${nome}>${miolo}</a>` : '';
};
// o convite que o personal manda: o endereço do aplicativo, já com a senha. Ela vai depois do #, parte que o navegador não envia para nenhum servidor
const SITE = 'https://irandsj.github.io/mais-uma/', comEspaco = v => v.replace(/^(\d{4})(?=\d{4}$)/, '$1 ');
MU.primeiro = a => a.nome.replace(/\p{Cs}/gu, '').trim().split(/\s+/)[0]; // um emoji cortado no meio não cabe num endereço
MU.linkConvite = a => {
  if (a.exemplo || !MU.nuvem.tem(a)) return '';
  const nome = MU.primeiro(a), n = soNumeros(a.cad?.zap || ''), para = zapVale(n) ? `${n.length <= 11 ? '55' : ''}${n}` : ''; // com o número no cadastro, abre direto a conversa do aluno
  return `https://wa.me/${para}?text=${encodeURIComponent(`Oi${nome && `, ${nome}`}! Seu cadastro no Mais Uma, o aplicativo dos seus treinos, está pronto.\n\nToque para entrar:\n${SITE}#senha=${a.senha}\n\n${a.cad?.email ? `E-mail: ${a.cad.email}\n` : ''}Senha: ${comEspaco(a.senha)}${a.anam?.pede ? '\n\nLá dentro tem umas perguntas rápidas. Responda antes do primeiro treino.' : ''}`)}`;
};
MU.convite = (a, classe) => {
  const miolo = `${ic('zap')}Convidar pelo WhatsApp`, link = MU.linkConvite(a);
  return link ? `<a class="${classe}" id="a-convite" href="${link}" target="_blank" rel="noopener">${miolo}</a>` : `<button class="${classe}" id="a-convite" data-a="conviteExemplo"${a.exemplo ? '' : ' disabled'}>${miolo}</button>`;
};
acoes.conviteExemplo = () => avisar('Aqui abre o WhatsApp com o convite pronto');
acoes.zapExemplo = () => avisar('Aqui abre a conversa com o seu personal');
paginas.personal = () => {
  const p = S.personal, ate = S.ficha.ate && new Date(`${S.ficha.ate}T12:00`);
  return { titulo: 'Meu personal', html: `<section class="ficha-dele">${MU.retrato('maior')}<h2>${esc(p.nome)}</h2><p class="fraco">Seu personal</p></section>
    <section class="bloco">${MU.zap('grande', 'Chamar no WhatsApp') || '<p class="nota meio">Seu personal ainda não colocou o WhatsApp.</p>'}
    ${ate ? `<p class="nota meio">Sua ficha ${ate < zero(Date.now()) ? 'venceu em' : 'vale até'} ${ate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}.</p>` : ''}
    ${p.exemplo ? '<p class="nota meio">Este personal é um exemplo. O seu aparece quando ele passar a senha.</p>' : ''}</section>` };
};

// ---------- a primeira tela: aluno ou personal
// No iPhone, o aplicativo da Tela de Início guarda os dados separado do Safari: por isso o convite vem antes de entrar.
const noSafari = () => 'instalar' in document.documentElement.dataset && 'standalone' in navigator && !navigator.standalone;
const MARCA = '<svg class="marca" viewBox="26 32 54 44" aria-hidden="true"><path fill="#ffce1f" d="M37 43h8v8h8v8h-8v8h-8v-8h-8v-8h8z"/><path fill="#fff" d="M67 35h10v38h-10v-26l-7 4v-10z"/></svg>';
const VOLTAR = `<header class="barra"><button class="icone" data-a="voltar" aria-label="Voltar">${ic('voltar')}</button></header>`;
const escolha = (papel, icone, nome, sub) => `<button class="papel" data-a="papel" data-v="${papel}"><span class="foto">${ic(icone)}</span><span class="txt"><b>${nome}</b><small>${sub}</small></span>${ic('seta')}</button>`;
paginas.comeco = () => ({ semAbas: true, azul: true, html: `<section class="entrada comeco">
  ${MARCA}<h1 tabindex="-1">Como você vai usar o Mais Uma?</h1>
  ${escolha('aluno', 'halter', 'Sou aluno', 'Entrar com a senha do personal')}
  ${escolha('personal', 'alunos', 'Sou personal', S.nuvem?.outro ? 'Trazer seu cadastro com o código' : S.treinador ? `Continuar como ${esc(S.treinador.nome)}` : 'Cadastrar alunos e montar fichas')}
  ${noSafari() ? `<button class="convite" data-a="instalar"><span class="txt"><b>Primeiro, instale no iPhone</b><small>Leva menos de um minuto</small></span>${ic('seta')}</button>` : ''}</section>` });
acoes.papel = v => { if (v === 'aluno') return MU.ir('entrar'); if (S.nuvem?.outro) return MU.ir('trazer'); if (S.treinador) return comoPersonal(); rascunho = { nome: '', zap: '', foto: '' }; MU.ir('cadastro'); };
const guardarSempre = () => { try { navigator.storage?.persist?.(); } catch { /* o navegador decide sozinho */ } };
const comoPersonal = () => { S.papel = 'personal'; S.personal = null; S.convite = ''; MU.aba('alunos'); guardarSempre(); };

// ---------- entrada do aluno
paginas.entrar = () => ({ semAbas: true, azul: true, sobre: VOLTAR, html: `<section class="entrada">
  <h1 tabindex="-1">${S.convite ? 'Seu convite chegou' : 'Entre com a senha do seu personal'}</h1>${S.convite ? '<p>A senha que o seu personal mandou já está preenchida.</p>' : ''}
  <label class="campo">Senha<input id="senha" value="${comEspaco(esc(S.convite))}" inputmode="numeric" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="40" aria-describedby="senha-erro"></label>
  <p id="senha-erro" class="recado" role="alert"></p>
  <button class="grande claro" data-a="entrar">Entrar</button>
  ${S.convite && noSafari() ? `<button class="convite" data-a="instalar"><span class="txt"><b>Quer o ícone na tela do iPhone?</b><small>Instale antes e entre por ele com esta senha</small></span>${ic('seta')}</button>` : ''}
  <p>${S.convite ? '' : 'Não tem senha? Peça ao seu personal. '}Os treinos, o peso e as medidas que você anotar ficam guardados com ${S.convite ? 'a sua senha, e o seu personal' : 'ela, e ele'} acompanha.</p>
  ${MU.alunoDe('exemplo') && !S.convite ? '<p class="teste">Só para conhecer? A senha <b>1234</b> abre um aluno de exemplo.</p>' : ''}</section>`,
  depois() { $('senha').addEventListener('keydown', ev => { if (ev.key === 'Enter') acoes.entrar(); }); } });
let entrando = false;
const naoEntrou = r => r.erro === 'senha' || r.erro === 'formato' ? 'Essa senha não existe. Confira com o seu personal.'
  : r.erro === 'espere' ? `Muitas tentativas. Espere ${quantos(r.minutos || 10, 'minuto', 'minutos')} e tente de novo.`
  : navigator.onLine === false ? 'Sem internet. Ligue o Wi-Fi ou os dados móveis e tente de novo.' : 'Não deu para conferir a senha agora. Tente de novo daqui a pouco.';
const entra = (id, a, senha, recebida = null) => {
  const antes = S.aluno, primeira = antes !== id && !S.guardados[id];
  if (recebida) recebida.senha = senha; S.convite = ''; S.recebida = recebida; MU.trocarAluno(id, a); S.papel = 'aluno'; MU.sincronizar(); MU.aba('inicio'); guardarSempre();
  if (recebida) MU.registros.entrou(recebida.chave); else MU.registros.agora(); // traz o que já estava guardado no servidor
  if (recebida && primeira && MU.registros.outras().includes(antes)) MU.registros.perguntar(antes);
};
acoes.entrar = async () => {
  if (entrando) return;
  const c = $('senha'), v = c.value.replace(/[\s.-]/g, '').toLowerCase();
  const erro = t => { $('senha-erro').textContent = t; c.setAttribute('aria-invalid', 'true'); setTimeout(() => { c.focus(); c.select(); }); };
  if (!v) return erro('Digite a senha para entrar.');
  const a = S.alunos.find(x => x.senha === v); if (a) { c.blur(); return entra(a.id, a, v); } // o aluno de exemplo, ou o personal vendo a ficha no próprio celular
  if (!/^\d{8}$/.test(v)) return erro('A senha tem 8 números. Confira com o seu personal.');
  const b = MU.tela.querySelector('[data-a="entrar"]'); entrando = b.disabled = true; b.textContent = 'Entrando…'; $('senha-erro').textContent = '';
  const r = await MU.nuvem.entrar(v); entrando = false;
  if (!c.isConnected) return; // voltou para o começo enquanto esperava
  if (r.erro) { b.disabled = false; b.textContent = 'Entrar'; if (r.erro === 'senha') { S.convite = ''; MU.guardar(); } return erro(naoEntrou(r)); }
  c.blur(); entra(r.recebida.id, r.recebida.aluno, v, r.recebida);
};

// ---------- chegou pelo link do convite
function abrirConvite() {
  const v = /^#senha=(\d{8})$/.exec(location.hash)?.[1]; if (v) try { history.replaceState(null, '', location.pathname + location.search); } catch { /* o endereço fica como está */ }
  if (!MU.dentro()) { if (v) S.convite = v; if (S.convite && !entrando && !['cadastro', 'trazer'].includes(MU.topo())) { S.pilha = ['comeco']; MU.ir('entrar'); } return; }
  S.convite = ''; if (!v) return;
  const local = S.alunos.find(x => x.senha === v), dele = S.papel === 'personal';
  if (!dele && (S.recebida ? S.recebida.senha === v : local?.id === S.aluno)) return; // já está nesta ficha: o link só abriu o aplicativo
  abrir(dele ? 'Ver como aluno?' : 'Entrar com este convite?', `<p>${dele ? 'Este convite é para um aluno, e neste celular você está como personal. Dá para entrar e ver o que ele vê. Seu cadastro continua guardado.' : 'Este celular já está com uma ficha aberta. Se o convite for de outra, ela entra no lugar. Os treinos que você já fez continuam guardados.'}</p><p id="cv-erro" class="recado" role="alert"></p><div class="dupla"><button class="contorno" data-f="fechar">Agora não</button><button class="grande" data-f="sim">Entrar</button></div>`, { async sim(_, b) {
    if (local) { fechar(); return entra(local.id, local, v); }
    if (entrando) return; entrando = b.disabled = true; b.textContent = 'Entrando…'; $('cv-erro').textContent = '';
    const r = await MU.nuvem.entrar(v); entrando = false; if (!b.isConnected || !MU.folha.open) return; // desistiu enquanto esperava
    if (r.erro) { b.disabled = false; b.textContent = 'Entrar'; $('cv-erro').textContent = naoEntrou(r); return; }
    fechar(); entra(r.recebida.id, r.recebida.aluno, v, r.recebida);
  } });
}
MU.abrirConvite = abrirConvite; addEventListener('hashchange', abrirConvite);

// ---------- cadastro do personal: o que o aluno vê no topo do aplicativo dele
let rascunho = { nome: '', zap: '', foto: '' };
const dono = () => S.papel === 'personal' ? S.treinador : rascunho;
MU.camposDele = () => { const p = dono(); return `<div class="retrato"><span id="p-retrato">${MU.retrato('maior', p)}</span><label class="contorno">${p.foto ? 'Trocar a foto' : 'Escolher foto'}<input type="file" accept="image/*" class="oculto" data-c="fotoDele"></label></div>
  <label class="campo">Nome<input id="p-nome" data-c="dele" name="nome" autocomplete="name" maxlength="40" enterkeyhint="next" value="${esc(p.nome)}" aria-describedby="p-erro"></label>
  <label class="campo">WhatsApp, com DDD<input id="p-zap" data-c="dele" name="zap" type="tel" autocomplete="tel" maxlength="20" placeholder="11 98765-4321" value="${esc(p.zap)}" aria-describedby="p-erro"></label>
  <p id="p-erro" class="recado" role="alert"></p>`; };
// devolve o que falta arrumar. O WhatsApp pode ficar vazio
const falta = (nome, v) => nome === 'nome' ? (v ? '' : 'Escreva o seu nome. É ele que o aluno vê.') : !v || zapVale(soNumeros(v)) ? '' : 'Confira o WhatsApp: são o DDD e o número.';
const confere = c => { const e = falta(c.name, c.value.trim()); $('p-erro').textContent = e; if (e) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid'); return !e; };
mudou.dele = c => { if (S.papel !== 'personal') { rascunho[c.name] = c.value.trim(); if (c.value.trim()) confere(c); return; } if (confere(c)) { S.treinador[c.name] = c.value.trim(); avisar('Cadastro atualizado'); } };
mudou.fotoDele = c => {
  const f = c.files?.[0], url = f && URL.createObjectURL(f), img = new Image(); if (!f) return; c.value = '';
  img.onload = () => { // um quadrado de 320 px, recortado do meio: cabe na memória e fica nítido no círculo
    const l = Math.min(img.naturalWidth, img.naturalHeight), q = document.createElement('canvas'), p = dono(); q.width = q.height = 320;
    q.getContext('2d').drawImage(img, (img.naturalWidth - l) / 2, (img.naturalHeight - l) / 2, l, l, 0, 0, 320, 320); URL.revokeObjectURL(url);
    p.foto = q.toDataURL('image/jpeg', .85); if ($('p-retrato')) $('p-retrato').innerHTML = MU.retrato('maior', p); MU.guardar();
  };
  img.onerror = () => { URL.revokeObjectURL(url); avisar('Essa foto não abriu. Tente outra.'); };
  img.src = url;
};
paginas.cadastro = () => ({ semAbas: true, azul: true, sobre: VOLTAR, html: `<section class="entrada">
  <h1 tabindex="-1">Seu cadastro</h1><p>É assim que os seus alunos vão ver você.</p>
  ${MU.camposDele()}
  <button class="grande claro" data-a="cadastrar">Começar</button>
  <button class="link so" data-a="ir" data-v="trazer">Já tenho cadastro</button>
  <p class="teste">Seu nome, sua foto e seu WhatsApp aparecem só para os alunos que entram com a senha que você der.</p></section>` });
acoes.cadastrar = () => {
  for (const id of ['p-nome', 'p-zap']) if (!confere($(id))) return setTimeout(() => $(id)?.focus());
  S.treinador = { nome: $('p-nome').value.trim(), zap: $('p-zap').value.trim(), foto: rascunho.foto }; comoPersonal();
};

// ---------- o personal que trocou de celular traz tudo com o código
paginas.trazer = () => ({ semAbas: true, azul: true, sobre: VOLTAR, html: `<section class="entrada">
  <h1 tabindex="-1">Traga o seu cadastro</h1><p>Seus alunos, as senhas e as fichas voltam como estavam.</p>
  <label class="campo">Código<input id="codigo" class="codigo" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="40" aria-describedby="codigo-erro codigo-onde"></label>
  <p id="codigo-erro" class="recado" role="alert"></p>
  <button class="grande claro" data-a="trazer">Trazer tudo</button>
  <p id="codigo-onde">São 12 letras e números. No outro celular, ele fica em Perfil, Cópia de segurança.</p>
  <p class="teste">O cadastro sai do outro celular: só um por vez pode mudar as fichas. Seus alunos não precisam fazer nada.</p>
  ${S.nuvem?.outro ? '<button class="link so" data-a="doZero">Começar um cadastro novo</button>' : ''}</section>`,
  depois() {
    const c = $('codigo'); c.addEventListener('keydown', ev => { if (ev.key === 'Enter') acoes.trazer(); });
    // os tracinhos aparecem sozinhos enquanto a pessoa digita no fim; no meio do código, nada se mexe
    c.addEventListener('input', ev => { if (c.selectionStart !== c.value.length || /^delete/.test(ev.inputType || '')) return; const v = limpo(c.value); c.value = v.length > 12 ? v : v.replace(/(.{4})(?=.)/g, '$1-'); });
  } });
const limpo = v => v.toUpperCase().replace(/[^0-9A-Z]/g, ''), doCodigo = v => limpo(v).replace(/O/g, '0').replace(/[IL]/g, '1');
const naoTrouxe = r => ['codigo', 'formato'].includes(r.erro) ? 'Esse código não existe. Se você criou outro depois, só o mais novo vale.' : r.erro === 'espere' ? naoEntrou(r)
  : navigator.onLine === false ? 'Sem internet. Ligue o Wi-Fi ou os dados móveis e tente de novo.' : 'Não deu para trazer agora. Tente de novo daqui a pouco.';
acoes.trazer = async () => {
  if (entrando) return;
  const c = $('codigo'), v = doCodigo(c.value), erro = t => { $('codigo-erro').textContent = t; c.setAttribute('aria-invalid', 'true'); setTimeout(() => c.focus()); };
  if (!v) return erro('Digite o código para continuar.');
  if (v.length !== 12) return erro(`O código tem 12 letras e números. Aqui ${v.length === 1 ? 'tem 1' : `são ${v.length}`}.`);
  const b = MU.tela.querySelector('[data-a="trazer"]'); entrando = b.disabled = true; b.textContent = 'Trazendo…'; $('codigo-erro').textContent = ''; c.removeAttribute('aria-invalid');
  const r = await MU.nuvem.voltar(v); entrando = false;
  if (r.erro) { if (!c.isConnected) return; b.disabled = false; b.textContent = 'Trazer tudo'; return erro(naoTrouxe(r)); }
  c.blur(); comoPersonal(); // o outro celular já saiu da conta: entra mesmo se a pessoa voltou uma tela enquanto esperava
  const l = [r.alunos && quantos(r.alunos, 'aluno', 'alunos'), r.fichas && quantos(r.fichas, 'ficha pronta', 'fichas prontas')].filter(Boolean).join(' e '); avisar(l ? `Tudo de volta: ${l}` : 'Seu cadastro está de volta', true);
};
// o cadastro foi para outro celular e aqui vai começar outro, do zero
acoes.doZero = () => abrir('Começar um cadastro novo?', `<p>Os alunos e as fichas que ficaram aqui saem deste celular. No outro, nada muda.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Começar</button></div>`, { sim() {
  fechar(); S.alunos = S.alunos.filter(a => a.exemplo); S.fichas = []; S.analises = {}; S.treinador = S.nuvem = null; S.pilha = ['comeco']; MU.ir('cadastro');
} });
// já entrou com um cadastro novo e só depois lembrou do código
acoes.outraConta = () => {
  const n = MU.nuvem.meus().length, f = S.fichas.length, vai = () => { fechar(); S.papel = S.personal = null; S.pilha = ['comeco']; MU.ir('trazer'); }; if (!n && !f) return vai();
  const l = [n && quantos(n, 'aluno', 'alunos'), f && quantos(f, 'ficha pronta', 'fichas prontas')].filter(Boolean).join(' e ');
  abrir('Trocar pelo outro cadastro?', `<p>${n + f > 1 ? 'Saem' : 'Sai'} deste celular ${l}${n ? `, e ${n > 1 ? 'as senhas deles deixam' : 'a senha dele deixa'} de valer` : ''}. Entra o que está guardado com o código.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Digitar o código</button></div>`, { sim: vai });
};

acoes.sair = () => {
  const p = S.papel === 'personal';
  abrir('Sair do aplicativo?', `<p>${p ? 'Seu cadastro, seus alunos e as fichas continuam guardados neste aparelho.' : 'Para entrar de novo você vai precisar da senha do seu personal. Seus treinos continuam guardados.'}</p><div class="dupla"><button class="contorno" data-f="fechar">Ficar</button><button class="contorno perigo" data-f="sim">Sair</button></div>`, { sim() { S.papel = null; S.personal = null; S.recebida = null; fechar(); MU.aba('comeco'); } });
};
const minha = () => S.convite || S.recebida?.senha || '';
acoes.instalar = () => abrir('Instalar no iPhone', `<ol class="passos"><li>Toque em Compartilhar, o quadrado com a seta para cima. Se ele não aparecer, toque antes nos três pontinhos.</li><li>Role a lista e toque em Adicionar à Tela de Início.</li><li>Se aparecer Abrir como app da web, deixe ligado. Toque em Adicionar.</li><li><span>Abra o Mais Uma pelo ícone novo e entre por ele${minha() ? ` com a senha <b class="num">${comEspaco(minha())}</b>` : ''}.</span></li></ol><button class="grande" data-f="fechar">Entendi</button>`);
}
