// Entrada do aluno. O personal passa uma senha; com ela o aplicativo já vem com a foto, o nome e o WhatsApp dele.
{
const { S, $, esc, ic, paginas, acoes, abrir, fechar, avisar, desenhar, zero } = MU;

// Versão de teste: a lista de senhas mora aqui, com um personal inventado. No aplicativo de verdade quem confere a senha é o servidor.
const RETRATO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><path fill="#cdd8ff" d="M0 0h96v96H0z"/><path fill="#16285f" d="M8 96c1-20 16-28 40-28s39 8 40 28z"/><path fill="#a9714b" d="M39 54h18v15c0 7-18 7-18 0z"/><path fill="#c68a60" d="M31 36c0-13 7-20 17-20s17 7 17 20c0 14-7 25-17 25S31 50 31 36z"/><path fill="#2b1d17" d="M29 38c-4-20 7-28 20-28 14 0 22 9 18 28-1-6-3-9-6-12-8 3-18 3-25 0-4 3-6 6-7 12z"/><path fill="#2b1d17" d="M33 45c1 12 7 18 15 18s14-6 15-18c-3 6-6 8-9 8-4-2-8-2-12 0-3 0-6-2-9-8z"/><circle cx="41.500" cy="38" r="1.800" fill="#2b1d17"/><circle cx="54.500" cy="38" r="1.800" fill="#2b1d17"/><path fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" d="M44 55.500q4 2.500 8 0"/></svg>')}`;
const SENHAS = { 1234: { nome: 'Caio Andrade', zap: '', foto: RETRATO, exemplo: true } };

// ---------- foto e WhatsApp do personal, usados no Início e na tela dele
MU.retrato = (classe = '') => { const p = S.personal, pal = p.nome.split(/\s+/); return `<span class="avatar ${classe}">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : esc(pal.filter((_, i) => !i || i === pal.length - 1).map(x => x[0]).join('').toUpperCase())}</span>`; };
MU.zap = (classe, miolo, rotulo = '') => {
  const p = S.personal, n = p.zap.replace(/\D/g, ''), nome = rotulo ? ` aria-label="${rotulo}"` : '';
  if (p.exemplo) return `<button class="${classe}" data-a="zapExemplo"${nome}>${miolo}</button>`;
  return n.length >= 10 && n.length <= 13 ? `<a class="${classe}" href="https://wa.me/${n.length <= 11 ? '55' : ''}${n}" target="_blank" rel="noopener"${nome}>${miolo}</a>` : '';
};
acoes.zapExemplo = () => avisar('Aqui abre a conversa com o seu personal');
paginas.personal = () => {
  const p = S.personal, ate = S.ficha.ate && new Date(`${S.ficha.ate}T12:00`);
  return { titulo: 'Meu personal', html: `<section class="ficha-dele">${MU.retrato('maior')}<h2>${esc(p.nome)}</h2><p class="fraco">Seu personal</p></section>
    <section class="bloco">${MU.zap('grande', 'Chamar no WhatsApp')}
    ${ate ? `<p class="nota meio">Sua ficha ${ate < zero(Date.now()) ? 'venceu em' : 'vale até'} ${ate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}.</p>` : ''}
    ${p.exemplo ? '<p class="nota meio">Este personal é um exemplo. O seu aparece quando ele passar a senha.</p>' : ''}</section>` };
};

// ---------- a primeira tela
// No iPhone, o aplicativo da Tela de Início guarda os dados separado do Safari: por isso o convite vem antes da senha.
const noSafari = () => 'instalar' in document.documentElement.dataset && 'standalone' in navigator && !navigator.standalone;
paginas.entrar = () => ({ semAbas: true, azul: true, html: `<section class="entrada">
  <svg class="marca" viewBox="26 32 54 44" aria-hidden="true"><path fill="#ffce1f" d="M37 43h8v8h8v8h-8v8h-8v-8h-8v-8h8z"/><path fill="#fff" d="M67 35h10v38h-10v-26l-7 4v-10z"/></svg>
  <h1 tabindex="-1">Entre com a senha do seu personal</h1>
  ${noSafari() ? `<button class="convite" data-a="instalar"><span class="txt"><b>Primeiro, instale no iPhone</b><small>Leva menos de um minuto</small></span>${ic('seta')}</button>` : ''}
  <label class="campo">Senha<input id="senha" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="40" aria-describedby="senha-erro"></label>
  <p id="senha-erro" role="alert"></p>
  <button class="grande claro" data-a="entrar">Entrar</button>
  <p>Não tem senha? Peça ao seu personal.</p>
  <p class="teste">Versão de teste: use a senha <b>1234</b>.</p></section>`,
  depois() { $('senha').addEventListener('keydown', ev => { if (ev.key === 'Enter') acoes.entrar(); }); } });
acoes.entrar = () => {
  const c = $('senha'), v = c.value.trim().toLowerCase(), p = Object.hasOwn(SENHAS, v) && SENHAS[v];
  if (!p) { $('senha-erro').textContent = v ? 'Essa senha não existe. Confira com o seu personal.' : 'Digite a senha para entrar.'; c.setAttribute('aria-invalid', 'true'); setTimeout(() => { c.focus(); c.select(); }); return; }
  c.blur(); S.personal = { ...p }; MU.aba('inicio');
  try { navigator.storage?.persist?.(); } catch { /* o navegador decide sozinho */ }
};
acoes.sair = () => abrir('Sair do aplicativo?', `<p>Para entrar de novo você vai precisar da senha do seu personal. Seus treinos continuam guardados neste aparelho.</p><div class="dupla"><button class="contorno" data-f="fechar">Ficar</button><button class="contorno perigo" data-f="sim">Sair</button></div>`, { sim() { S.personal = null; fechar(); desenhar({ foco: true }); } });
acoes.instalar = () => abrir('Instalar no iPhone', `<ol class="passos"><li>Toque em Compartilhar, o quadrado com a seta para cima. Se ele não aparecer, toque antes nos três pontinhos.</li><li>Role a lista e toque em Adicionar à Tela de Início.</li><li>Se aparecer Abrir como app da web, deixe ligado. Toque em Adicionar.</li><li>Abra o Mais Uma pelo ícone novo e digite a senha.</li></ol><button class="grande" data-f="fechar">Entendi</button>`);
}
