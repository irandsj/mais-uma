// A conta do personal: cria com e-mail e senha, abre em outro celular, troca os dois. A senha fica só no campo: nada dela é guardado aqui.
{
const { S, $, esc, ic, quantos, paginas, acoes, abrir, fechar, avisar } = MU;
let rascunho = { cref: '', nome: '', email: '' }, indo = false;

// ---------- os campos, iguais nas três telas
const olho = nova => `<div class="campo"><label for="k-senha">${nova}</label><span class="com-olho"><input id="k-senha" name="senha" type="password" autocomplete="${nova === 'Senha' ? 'current' : 'new'}-password" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="128" enterkeyhint="go" aria-describedby="k-erro"><button type="button" class="icone" data-a="verSenha" aria-pressed="false" aria-label="Mostrar a senha">${ic('olho')}</button></span></div>`;
const email = (v, tipo) => `<label class="campo">E-mail<input id="k-email" name="email" type="email" inputmode="email" autocomplete="${tipo}" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120" enterkeyhint="next" value="${esc(v)}" aria-describedby="k-erro"></label>`;
const ERRO = '<p id="k-erro" class="recado" role="alert"></p>', NOVA = 'Crie uma senha, de 8 letras ou mais';
acoes.verSenha = (_, b) => { const c = $('k-senha'), ver = c.type === 'password'; c.type = ver ? 'text' : 'password'; b.setAttribute('aria-pressed', ver); b.setAttribute('aria-label', ver ? 'Esconder a senha' : 'Mostrar a senha'); c.focus(); };

// ---------- o que falta arrumar em cada campo
const FACEIS = /^(.)\1+$|^(?:0?12345678\d*|9?87654321\d*|senha\d*|password\d*|qwerty\w*|abcd?\d+|maisuma\d*|mudar\d+)$/i;
const falta = {
  cref: v => MU.nuvem.crefFalta(v),
  nome: v => v ? '' : 'Escreva o seu nome. É ele que o aluno vê.',
  email: v => !v ? 'Escreva o seu e-mail.' : /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(v) ? '' : 'Confira o e-mail.',
  senha: (v, nova) => !v ? 'Escreva a senha.' : !nova ? '' : v.length < 8 ? 'A senha precisa de 8 letras ou mais.' : FACEIS.test(v) || v.toLowerCase() === MU.nuvem.emailDe($('k-email').value) ? 'Essa senha é fácil de adivinhar. Escolha outra.' : ''
};
const valor = c => c.name === 'senha' ? c.value : c.value.trim();
const erro = (c, t) => { $('k-erro').textContent = t; c?.setAttribute('aria-invalid', 'true'); setTimeout(() => (c || $('k-erro')).focus?.()); };
const porque = r => r.erro === 'login' ? 'E-mail ou senha não conferem.' : r.erro === 'espere' ? `Muitas tentativas. Espere ${quantos(r.minutos || 10, 'minuto', 'minutos')} e tente de novo.`
  : r.erro === 'email' ? S.papel === 'personal' ? 'Esse e-mail já é de outra conta.' : 'Esse e-mail já tem conta. Volte e toque em Já tenho conta.' : r.erro === 'aparelho' ? 'O navegador deste celular é antigo demais. Atualize e tente de novo.'
  : navigator.onLine === false ? 'Sem internet. Ligue o Wi-Fi ou os dados móveis e tente de novo.' : 'Não deu agora. Tente de novo daqui a pouco.';
// confere os campos, manda e só segue se deu certo. O botão mostra que está indo
function liga(durante, nova, manda) {
  const f = MU.tela.querySelector('form'), campos = [...f.querySelectorAll('input')], b = f.querySelector('[type=submit]'), txt = b.textContent;
  f.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || !ev.target.matches('input')) return; ev.preventDefault(); ev.stopPropagation(); const v = campos.slice(campos.indexOf(ev.target) + 1).find(c => !c.value); if (v) v.focus(); else f.requestSubmit(); });
  f.addEventListener('submit', async ev => {
    ev.preventDefault(); if (indo) return; $('k-erro').textContent = ''; campos.forEach(c => c.removeAttribute('aria-invalid'));
    for (const c of campos) { const e = falta[c.name](valor(c), nova); if (e) return erro(c, e); }
    indo = b.disabled = true; b.textContent = durante; const v = Object.fromEntries(campos.map(c => [c.name, valor(c)]));
    let r; try { r = await manda(v); } catch { r = { erro: 'servidor' }; } finally { indo = false; }
    if (r.erro) { if (!f.isConnected) return; b.disabled = false; b.textContent = txt; return erro($({ login: 'k-senha', email: 'k-email' }[r.erro]), porque(r)); }
    document.activeElement?.blur(); r.segue(f.isConnected);
  });
}

// digitou o CREF: o nome vem do conselho. Nunca por cima do que a pessoa escreveu
let posto = '';
function trazNome() {
  const c = $('k-cref'), n = $('k-nome'), aviso = $('k-cref-estado'); let hora, ultimo = '';
  const diz = (t, bom) => { aviso.textContent = t; aviso.classList.toggle('sinal', !!bom); };
  const busca = async () => {
    const v = MU.contas.cref(c.value); if (v === ultimo) return; ultimo = v; if (!v || !MU.contas.crefTemBusca(v)) return diz('');
    diz('Buscando o nome…'); const r = await MU.nuvem.buscarCref(v); if (!c.isConnected || MU.contas.cref(c.value) !== v) return;
    if (r.erro === 'cref') return diz('Não achei esse CREF no conselho. Confira o número.'); if (r.erro) { ultimo = ''; return diz('Não deu para buscar agora. Escreva o seu nome.'); }
    if (!n.value.trim() || n.value === posto) { n.value = rascunho.nome = posto = r.nome; n.removeAttribute('aria-invalid'); }
    diz(r.ativo ? n.value === r.nome ? 'Achei. O nome veio do registro.' : `No registro: ${r.nome}` : 'Esse registro não está ativo no conselho.', r.ativo);
  };
  c.addEventListener('input', () => { clearTimeout(hora); hora = setTimeout(busca, 500); }); c.addEventListener('change', () => { clearTimeout(hora); busca(); }); busca();
}

// ---------- criar a conta
paginas.cadastro = () => ({ semAbas: true, azul: true, sobre: MU.VOLTAR, html: `<form class="entrada" novalidate>
  <h1 tabindex="-1">Crie sua conta</h1>
  <label class="campo">CREF, se tiver<input id="k-cref" name="cref" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="30" enterkeyhint="next" placeholder="012345-G/GO" value="${esc(rascunho.cref)}" aria-describedby="k-cref-estado k-erro"></label>
  <p class="nota do-cref" id="k-cref-estado" aria-live="polite"></p>
  <label class="campo">Nome<input id="k-nome" name="nome" autocomplete="name" maxlength="40" enterkeyhint="next" value="${esc(rascunho.nome)}" aria-describedby="k-erro"></label>
  ${email(rascunho.email, 'email')}${olho(NOVA)}${ERRO}
  <button class="grande claro" type="submit">Criar conta</button>
  <button class="link so" type="button" data-a="ir" data-v="login">Já tenho conta</button></form>`,
  depois() {
    MU.tela.querySelector('form').addEventListener('input', ev => { if (ev.target.name in rascunho) rascunho[ev.target.name] = ev.target.value; }); trazNome();
    liga('Criando…', true, async v => { const r = await MU.nuvem.conta(v.email, v.senha, { nome: v.nome, zap: '', foto: '', ...(v.cref ? { cref: MU.contas.cref(v.cref) } : {}) }); return r.erro ? r : { segue() { rascunho = { cref: '', nome: '', email: '' }; MU.comoPersonal(); } }; });
  } });

// ---------- entrar: outro celular, ou de volta neste
paginas.login = () => ({ semAbas: true, azul: true, sobre: MU.VOLTAR, html: `<form class="entrada" novalidate>
  <h1 tabindex="-1">Entre na sua conta</h1>
  ${email(rascunho.email, 'username')}${olho('Senha')}${ERRO}
  <button class="grande claro" type="submit">Entrar</button>
  <button class="link so" type="button" data-a="esqueci">Esqueci a senha</button>
  ${S.nuvem?.outro ? '<button class="link so" type="button" data-a="doZero">Começar uma conta nova</button>' : ''}
  <p class="nota meio">A conta fica aberta em um celular por vez.</p></form>`,
  depois() { liga('Entrando…', false, async v => { const r = await MU.nuvem.login(v.email, v.senha); return r.erro ? r : { segue() { // o outro celular já saiu da conta: entra mesmo se a pessoa voltou uma tela enquanto esperava
    rascunho = { cref: '', nome: '', email: '' }; MU.comoPersonal(); const l = [r.alunos && quantos(r.alunos, 'aluno', 'alunos'), r.fichas && quantos(r.fichas, 'ficha pronta', 'fichas prontas')].filter(Boolean).join(' e '); avisar(l ? `Tudo de volta: ${l}` : 'Você entrou na sua conta', true); } }; }); } });
acoes.esqueci = () => abrir('Esqueceu a senha?', '<p>No celular em que a sua conta está aberta, vá em Perfil, E-mail e senha, e crie outra.</p><p>Por enquanto, não dá para receber uma senha nova por e-mail.</p><div class="base"><button class="grande" data-f="fechar">Entendi</button></div>');
// a conta foi para outro celular e aqui vai começar outra, do zero
acoes.doZero = () => abrir('Começar uma conta nova?', '<p>Os alunos e as fichas que ficaram aqui saem deste celular. No outro, nada muda.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="sim">Começar</button></div>', { sim() {
  fechar(); S.alunos = S.alunos.filter(a => a.exemplo); S.fichas = []; S.analises = {}; S.treinador = S.nuvem = null; S.pilha = ['comeco']; MU.ir('cadastro');
} });

// ---------- Perfil, E-mail e senha
const guardado = () => /^Tudo guardado/.test(MU.nuvem.copiaTxt());
paginas.conta = arg => {
  const tem = S.nuvem?.email, muda = !tem || arg === 'trocar', outra = '<button class="link so" type="button" data-a="outraConta">Entrar em outra conta</button>';
  if (!muda) return { titulo: 'E-mail e senha', html: `<section class="bloco"><div class="senha"><span class="txt"><small>Seu e-mail</small><b class="email">${esc(tem)}</b></span></div>
    <p class="nota" id="c-estado" aria-live="polite">${esc(MU.nuvem.copiaTxt())}</p><p>Em outro celular, entre com este e-mail e a sua senha.</p>
    <button class="contorno" data-a="ir" data-v="conta:trocar">Trocar e-mail ou senha</button>${outra}</section>` };
  return { titulo: tem ? 'Trocar e-mail ou senha' : 'E-mail e senha', html: `<section class="bloco"><form class="grade" novalidate>${tem ? '' : '<p>Com eles, seus alunos e as fichas voltam em qualquer celular.</p>'}
    ${email(tem || '', 'username')}${olho(tem ? 'Senha nova, de 8 letras ou mais' : NOVA)}${ERRO}
    <button class="grande" type="submit">${tem ? 'Trocar' : 'Cadastrar'}</button></form>${tem ? '' : outra}</section>`,
    depois() { liga('Guardando…', true, async v => { const r = await MU.nuvem.conta(v.email, v.senha); return r.erro ? r : { segue(aqui) { avisar(tem ? 'Pronto. Use os novos para entrar' : 'E-mail e senha cadastrados'); if (aqui) { if (tem) acoes.voltar(); else MU.desenhar(); } } }; }); } };
};
// já está numa conta e quer abrir outra neste celular
acoes.outraConta = () => {
  const n = MU.nuvem.meus().length, f = S.fichas.length, tem = S.nuvem?.email, vai = () => { fechar(); S.papel = S.personal = null; S.pilha = ['comeco']; MU.ir('login'); }; if (!tem && !n && !f) return vai();
  const l = [n && quantos(n, 'aluno', 'alunos'), f && quantos(f, 'ficha pronta', 'fichas prontas')].filter(Boolean).join(' e ');
  const txt = tem ? guardado() ? `Esta continua guardada. Para voltar, entre com ${esc(tem)} e a sua senha.` : 'Uma parte desta conta ainda não foi guardada e se perde. Espere aparecer “Tudo guardado”.'
    : `${n + f > 1 ? 'Saem' : 'Sai'} deste celular ${l}${n ? `, e ${n > 1 ? 'as senhas deles deixam' : 'a senha dele deixa'} de valer` : ''}. Para poder voltar, cadastre antes um e-mail e uma senha.`;
  abrir('Entrar em outra conta?', `<p>${txt}</p><div class="dupla"><button class="contorno" data-f="fechar">Ficar nesta</button><button class="contorno${tem && guardado() ? '' : ' perigo'}" data-f="sim">Entrar em outra</button></div>`, { sim: vai });
};
}
