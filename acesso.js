// Quem está usando: "Sou aluno" entra com a senha do personal; "Sou personal" faz o cadastro e monta as fichas (treinador.js).
{
const { S, $, esc, ic, quantos, paginas, acoes, mudou, abrir, fechar, avisar, desenhar, zero } = MU;

// Quem confere a senha é o servidor (nuvem.js). O aluno de exemplo, com um personal inventado, mora só neste aparelho.
const RETRATO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><path fill="#cdd8ff" d="M0 0h96v96H0z"/><path fill="#16285f" d="M8 96c1-20 16-28 40-28s39 8 40 28z"/><path fill="#a9714b" d="M39 54h18v15c0 7-18 7-18 0z"/><path fill="#c68a60" d="M31 36c0-13 7-20 17-20s17 7 17 20c0 14-7 25-17 25S31 50 31 36z"/><path fill="#2b1d17" d="M29 38c-4-20 7-28 20-28 14 0 22 9 18 28-1-6-3-9-6-12-8 3-18 3-25 0-4 3-6 6-7 12z"/><path fill="#2b1d17" d="M33 45c1 12 7 18 15 18s14-6 15-18c-3 6-6 8-9 8-4-2-8-2-12 0-3 0-6-2-9-8z"/><circle cx="41.500" cy="38" r="1.800" fill="#2b1d17"/><circle cx="54.500" cy="38" r="1.800" fill="#2b1d17"/><path fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" d="M44 55.500q4 2.500 8 0"/></svg>')}`;
MU.PERSONAL_EXEMPLO = { nome: 'Caio Andrade', zap: '', foto: RETRATO, exemplo: true };

// ---------- foto e WhatsApp do personal, usados no Início, na tela dele e no lado do personal
const iniciais = nome => { const l = nome.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/), q = l.filter(x => !MU.tratamento?.has(x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase())), p = q.length ? q : l; return esc(p.filter((_, i) => !i || i === p.length - 1).map(x => x[0] || '').join('').toUpperCase()); };
MU.retrato = (classe = '', p = S.personal) => `<span class="avatar ${classe}">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : esc(iniciais(p.nome)) || ic('perfil')}</span>`;
// o símbolo só existe para quem teve o CREF conferido: sem isso, não aparece nada no lugar
const ONDAS = Array.from({ length: 20 }, (_, i) => { const a = i * Math.PI / 10, r = i % 2 ? 8.3 : 10; return `${(12 + r * Math.sin(a)).toFixed(2)} ${(12 - r * Math.cos(a)).toFixed(2)}`; }).join('L');
MU.verificado = p => p?.verificado ? `<svg class="verificado" viewBox="0 0 24 24" role="img" aria-label="CREF verificado"><path d="M${ONDAS}Z"/><path d="m7.8 12.3 2.9 2.9 5.6-6"/></svg>` : '';
const soNumeros = v => v.replace(/\D/g, ''), zapVale = n => n.length >= 10 && n.length <= 13;
MU.zap = (classe, miolo, rotulo = '') => {
  const p = S.personal, n = soNumeros(p.zap), nome = rotulo ? ` aria-label="${rotulo}"` : '';
  if (p.exemplo) return `<button class="${classe}" data-a="zapExemplo"${nome}>${miolo}</button>`;
  return zapVale(n) ? `<a class="${classe}" href="https://wa.me/${n.length <= 11 ? '55' : ''}${n}" target="_blank" rel="noopener"${nome}>${miolo}</a>` : '';
};
// o convite que o personal manda: o endereço do aplicativo, já com a senha e a cor da marca. Elas vão depois do #, parte que o navegador não envia para nenhum servidor
const SITE = 'https://irandsj.github.io/mais-uma/', comEspaco = v => v.replace(/^(\d{4})(?=\d{4}$)/, '$1 ');
MU.primeiro = a => a.nome.replace(/\p{Cs}/gu, '').trim().split(/\s+/)[0]; // um emoji cortado no meio não cabe num endereço
// o texto do convite e o do lembrete: falam da marca (ou do nome) do personal, e ele pode escrever os dele. O link e a senha sempre vão no fim
const deQuem = p => p?.marca?.nome || p?.nome || '';
const PADRAO = {
  c: q => `Oi, {nome}! Seu treino${q ? ` com ${q}` : ''} está pronto.\n\nToque para entrar:\n{link}`,
  l: q => `Oi, {nome}! Seu treino${q ? ` com ${q}` : ''} está te esperando. Quando der, entre para ver. Se travar em algo, me chama.\n\n{link}`,
  p: () => 'Oi, {nome}! Passando para lembrar da mensalidade de {valor}, com vencimento em {vence}. Qualquer coisa, me chama.' // a cobrança: é aqui que o personal põe a chave Pix, se quiser
};
MU.recadoDe = (t, p = S.treinador) => p?.marca?.msg?.[t] || PADRAO[t](deQuem(p));
MU.comNome = (txt, nome = '') => nome ? txt.replace(/\{nome\}/g, () => nome) : txt.replace(/,? ?\{nome\}/g, '');
MU.linkConvite = (a, t = 'c') => {
  if (a.exemplo || !MU.nuvem.tem(a)) return '';
  const n = soNumeros(a.cad?.zap || ''), para = zapVale(n) ? `${n.length <= 11 ? '55' : ''}${n}` : ''; // com o número no cadastro, abre direto a conversa do aluno
  const cor = S.treinador?.marca?.cor, link = `${SITE}?cor=${(MU.marca.valida(cor) ? cor : MU.marca.COR).slice(1).toLowerCase()}&icone=${MU.icone.perto(MU.marca.valida(cor) ? cor : MU.marca.COR).c}#senha=${a.senha}`; // a cor de verdade: a entrada fica igual ao aplicativo depois
  let m = MU.comNome(MU.recadoDe(t), MU.primeiro(a));
  m = m.includes('{link}') ? m.replace(/\{link\}/g, link) : `${m}\n\n${link}`;
  return `https://wa.me/${para}?text=${encodeURIComponent(`${m}\n\nSenha: ${comEspaco(a.senha)}${a.anam?.pede && t === 'c' ? '\n\nLá dentro tem umas perguntas rápidas. Responda antes do primeiro treino.' : ''}`)}`;
};
const NOMES = { c: 'do convite', l: 'do lembrete', p: 'da cobrança' };
function guardaRecado(t, txt) {
  const p = S.treinador, msg = { ...p.marca?.msg }; if (!txt || txt === PADRAO[t](deQuem(p))) delete msg[t]; else msg[t] = txt;
  p.marca = { cor: MU.marca.COR, letra: 'forte', logo: '', ...p.marca }; if (msg.c || msg.l || msg.p || msg.um || msg.volta) p.marca.msg = msg; else delete p.marca.msg;
  MU.guardar(); MU.nuvem.logo(0); fechar(); desenhar(); avisar('Texto salvo');
}
acoes.editaRecado = t => abrir(`Texto ${NOMES[t]}`, `<label class="campo">Mensagem<textarea id="rc-txt" rows="6" maxlength="500">${esc(MU.recadoDe(t))}</textarea></label><p class="nota">${t === 'p' ? '{nome}, {valor} e {vence} se preenchem sozinhos. Pode pôr sua chave Pix.' : '{nome} vira o nome do aluno. O link e a senha sempre vão.'}</p><button class="grande" data-f="salvar">Salvar</button><button class="link so" data-f="original">Voltar ao original</button>`, {
  salvar() { guardaRecado(t, $('rc-txt').value.trim()); }, original() { guardaRecado(t, ''); }
});
MU.convite = (a, classe) => {
  const miolo = `${ic('zap')}Convidar pelo WhatsApp`, link = MU.linkConvite(a);
  MU.mandarBotao?.(a); // a senha acabou de chegar: o botão de baixo também precisa do link
  // nunca dois convites: quando o botão de baixo já convida, o linkzinho fica escondido (continua ali para saber quando a senha chega)
  const h = classe.includes('link') && !a.exemplo && !MU.jaEntrou(a) && a.treinos.some(t => (t.itens || t.etapas).length) ? ' hidden' : '';
  return link ? `<a class="${classe}" id="a-convite"${h} href="${link}" target="_blank" rel="noopener">${miolo}</a>` : `<button class="${classe}" id="a-convite"${h} data-a="conviteExemplo"${a.exemplo ? '' : ' disabled'}>${miolo}</button>`;
};
// um botão só embaixo da ficha: quem ainda não entrou recebe a ficha e o convite no mesmo toque. É um link de verdade, senão o celular não abre o WhatsApp
MU.jaEntrou = a => !!(a.entrou || MU.acompanhar.treinou(a.id) || MU.acompanhar.anam(a.id));
MU.botaoMandar = a => {
  if (a.exemplo || !a.treinos.some(t => (t.itens || t.etapas).length)) return '';
  const mudou = MU.temRascunho(a);
  if (MU.jaEntrou(a)) return mudou ? `<button class="grande" data-a="mandarFicha" data-v="${a.id}">Mandar mudanças</button>` : '';
  // um convite só: enquanto ele não entrou, é este o próximo passo, com ou sem mudança por mandar
  const link = MU.linkConvite(a), d = `class="grande" id="a-mandar" data-a="mandarConvidar" data-v="${a.id}"`, miolo = `${ic('zap')}${mudou ? 'Mandar e convidar' : 'Convidar pelo WhatsApp'}`;
  return link ? `<a ${d} href="${link}" target="_blank" rel="noopener">${miolo}</a>` : `<button ${d}>${miolo}</button>`;
};
MU.mandarBotao = a => { const b = $('a-mandar'), novo = b?.dataset.v === a.id && MU.botaoMandar(a); if (novo && (b.getAttribute('href') || '') !== MU.linkConvite(a)) b.outerHTML = novo; };
acoes.mandarConvidar = (id, b) => {
  const a = MU.alunoDe(id); if (!a) return; const foi = b.tagName === 'A', mudou = MU.temRascunho(a); if (mudou) MU.mandou(a); if (foi) a.convidado = Date.now(); MU.guardar(); MU.nuvem.logo(0);
  setTimeout(() => { desenhar(); avisar(foi ? `${mudou ? 'Ficha pronta. ' : ''}Agora envie o convite no WhatsApp` : `${mudou ? 'Ficha pronta. ' : ''}O convite abre quando a senha chegar`); }, 400); // redesenhar na hora tiraria o link antes de o WhatsApp abrir
};
// vários de uma vez: quem nunca entrou, um toque para cada um. O ✓ marca quem já foi tocado. Quem tem ficha esperando recebe junto, como no botão do aluno
const semEntrar = () => S.alunos.filter(a => !a.exemplo && !MU.jaEntrou(a));
const vaiFicha = a => MU.temRascunho(a) && a.treinos.some(t => (t.itens || t.etapas).length);
const foiTxt = `${ic('visto')}Convite aberto`;
const linhaConvite = a => {
  const link = MU.linkConvite(a), miolo = `${ic('zap')}${vaiFicha(a) ? 'Mandar e convidar' : 'Convidar'}`;
  return `<li><div class="linha">${MU.retrato('', a)}<span class="txt"><b>${esc(a.nome)}</b><small id="cv-${a.id}">${a.convidado ? foiTxt : ''}</small></span></div>${link ? `<a class="contorno" href="${link}" target="_blank" rel="noopener" data-f="foi" data-v="${a.id}" aria-label="Convidar ${esc(a.nome)} pelo WhatsApp">${miolo}</a>` : `<button class="contorno" disabled>Esperando a senha</button>`}</li>`;
};
MU.botaoConvidarVarios = () => { const n = semEntrar().length; return n > 1 ? `<button class="link" data-a="convidarVarios">Convidar ${n}</button>` : ''; };
// o toque abriu o WhatsApp: fica marcado (e a ficha que estava esperando vai junto)
const convidou = a => { if (vaiFicha(a)) MU.mandou(a); a.convidado = Date.now(); MU.guardar(); MU.nuvem.logo(0); };
// um atrás do outro: cada convite é um toque do personal; na volta do WhatsApp o próximo já está na frente
function emFila(ids, i, abertos) {
  let a; while (i < ids.length && !((a = MU.alunoDe(ids[i])) && MU.linkConvite(a) && !MU.jaEntrou(a))) i++;
  if (i >= ids.length) return abrir('Fim da fila', `<p>${abertos ? MU.quantos(abertos, 'convite aberto', 'convites abertos') : 'Nenhum convite aberto'}.</p><button class="grande" data-f="fechar">Pronto</button>`);
  abrir(`${i + 1} de ${ids.length}`, `<div class="fila">${MU.retrato('', a)}<b>${esc(a.nome)}</b>${a.convidado ? '<small>Já convidado antes</small>' : ''}</div>
    <a class="grande com-icone" href="${MU.linkConvite(a)}" target="_blank" rel="noopener" data-f="vai">${ic('zap')}${abertos ? 'Convidar próximo' : vaiFicha(a) ? 'Mandar e convidar' : 'Convidar'}</a>
    <button class="link so" data-f="pula">Pular</button>`, { vai() { const x = a; setTimeout(() => { convidou(x); emFila(ids, i + 1, abertos + 1); }, 300); }, pula() { emFila(ids, i + 1, abertos); } });
}
const fila = () => { const l = semEntrar().filter(a => MU.linkConvite(a)); return [...l.filter(a => !a.convidado), ...l.filter(a => a.convidado)].map(a => a.id); };
acoes.convidarVarios = () => abrir('Quem ainda não entrou', `${fila().length > 1 ? '<button class="grande" data-f="fila">Um atrás do outro</button>' : ''}<ul class="lista convidar">${semEntrar().map(linhaConvite).join('')}</ul>`, { fila() { emFila(fila(), 0, 0); }, foi(id, b) {
  const a = MU.alunoDe(id); if (!a) return; convidou(a);
  setTimeout(() => { $(`cv-${id}`).innerHTML = foiTxt; }, 300);
} });
acoes.conviteExemplo = () => avisar('Aqui abre o WhatsApp com o convite pronto');
acoes.zapExemplo = () => avisar('Aqui abre a conversa com o seu personal');
paginas.personal = () => {
  const p = S.personal, ate = S.ficha.ate && new Date(`${S.ficha.ate}T12:00`);
  return { titulo: 'Meu personal', html: `<section class="ficha-dele">${MU.retrato('maior')}<h2>${esc(p.nome)}${MU.verificado(p)}</h2><p class="fraco">Seu personal${p.cref ? `<br>CREF ${esc(p.cref)}` : ''}</p></section>
    <section class="bloco">${MU.zap('grande', 'Chamar no WhatsApp') || '<p class="nota meio">Seu personal ainda não colocou o WhatsApp.</p>'}
    ${ate ? `<p class="nota meio">Sua ficha ${ate < zero(Date.now()) ? 'venceu em' : 'vale até'} ${ate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}.</p>` : ''}
    ${p.exemplo ? '<p class="nota meio">Este personal é um exemplo. O seu aparece quando ele passar a senha.</p>' : ''}</section>` };
};

// ---------- a primeira tela: aluno ou personal
// No iPhone, o aplicativo da Tela de Início guarda os dados separado do Safari: por isso o convite vem antes de entrar.
const noSafari = () => 'instalar' in document.documentElement.dataset && 'standalone' in navigator && !navigator.standalone;
const MARCA = MU.marca.simbolo('var(--marca)', 'marca');
const VOLTAR = MU.VOLTAR = `<header class="barra"><button class="icone" data-a="voltar" aria-label="Voltar">${ic('voltar')}</button></header>`;
const escolha = (papel, icone, nome, sub) => `<button class="papel" data-a="papel" data-v="${papel}"><span class="foto">${ic(icone)}</span><span class="txt"><b>${nome}</b>${sub ? `<small>${sub}</small>` : ''}</span>${ic('seta')}</button>`;
paginas.comeco = () => ({ semAbas: true, azul: true, html: `<section class="entrada comeco">
  <div class="nos">${MARCA}<h1 tabindex="-1">Mais Uma</h1></div>
  ${escolha('aluno', 'halter', 'Sou aluno', '')}
  ${escolha('personal', 'alunos', 'Sou personal', S.nuvem?.outro ? 'Entrar de novo' : S.treinador ? esc(S.treinador.nome) : '')}
  ${noSafari() ? `<button class="convite" data-a="instalar"><span class="txt"><b>Primeiro, instale no iPhone</b></span>${ic('seta')}</button>` : ''}</section>` });
acoes.papel = v => { if (v === 'aluno') return MU.ir('entrar'); if (S.nuvem?.outro) return MU.ir('login'); if (S.treinador) return comoPersonal(); MU.ir('cadastro'); };
const guardarSempre = () => { try { navigator.storage?.persist?.(); } catch { /* o navegador decide sozinho */ } };
const comoPersonal = MU.comoPersonal = () => { S.papel = 'personal'; S.personal = null; S.convite = ''; MU.aba('alunos'); guardarSempre(); };

// ---------- entrada do aluno
paginas.entrar = () => ({ semAbas: true, azul: true, sobre: VOLTAR, html: `<section class="entrada">
  <h1 tabindex="-1">${S.convite && !S.volta ? 'Seu convite chegou' : 'Senha do seu personal'}</h1>
  <label class="campo"><span class="oculto">Senha</span><input id="senha" value="${comEspaco(esc(S.convite))}" inputmode="numeric" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="40" aria-describedby="senha-erro"></label>
  <p id="senha-erro" class="recado" role="alert"></p>
  <button class="grande claro" data-a="entrar">Entrar</button>
  ${S.convite && noSafari() ? `<button class="convite" data-a="instalar"><span class="txt"><b>Instalar no iPhone antes</b></span>${ic('seta')}</button>` : ''}
  <p class="ve">${ic('olho')}Seu personal vê seus treinos, peso e medidas.</p>
  ${MU.alunoDe('exemplo') && !S.convite ? '<button class="link so" data-a="verExemplo" data-v="aluno">Ver um exemplo</button>' : ''}
  <button class="link so" data-a="privacidade">Privacidade</button></section>`,
  depois() { $('senha').addEventListener('keydown', ev => { if (ev.key === 'Enter') acoes.entrar(); }); poeLogo(); } });
// a logo de quem convidou, acima do título. Sem internet, sem logo ou em servidor antigo, a tela fica como sempre
let vitrine = null;
async function poeLogo() {
  const senha = S.convite; if (!senha || S.volta) return;
  if (vitrine?.senha !== senha) { vitrine = { senha }; const r = await MU.nuvem.pede('vitrine', { senha }); if (r.erro) { vitrine = null; return; } vitrine.logo = r.logo; vitrine.nome = r.nome; }
  const t = document.querySelector('.entrada h1'); if (!t || document.querySelector('.entrada .logo-convite') || !/^data:image\/(png|webp);base64,[A-Za-z0-9+/=]+$/.test(vitrine.logo || '')) return;
  const i = new Image(); i.className = 'logo-convite'; i.src = vitrine.logo; i.alt = vitrine.nome || ''; t.before(i);
}
// o modo exemplo: gente inventada, sem mexer no que está guardado aqui (ver exemplo.js). Só existe como página à parte, por isso o endereço muda
acoes.verExemplo = v => { MU.guardar(); location.assign(`?exemplo=${v === 'personal' ? v : 'aluno'}`); };
MU.botaoExemplo = (v, classe = 'link so') => window.EXEMPLO ? '' : `<button class="${classe}" data-a="verExemplo" data-v="${v}">Ver com exemplo</button>`;
let entrando = false;
const naoEntrou = r => r.erro === 'senha' || r.erro === 'formato' ? 'Essa senha não existe. Confira com o seu personal.'
  : r.erro === 'espere' ? `Muitas tentativas. Espere ${quantos(r.minutos || 10, 'minuto', 'minutos')} e tente de novo.`
  : navigator.onLine === false ? 'Sem internet. Ligue o Wi-Fi ou os dados móveis e tente de novo.' : 'Não deu para conferir a senha agora. Tente de novo daqui a pouco.';
const entra = (id, a, senha, recebida = null) => {
  const antes = S.aluno, primeira = antes !== id && !S.guardados[id];
  if (recebida) recebida.senha = senha; S.convite = ''; S.recebida = recebida; MU.trocarAluno(id, a); S.papel = 'aluno'; MU.sincronizar(); MU.cad.entrou(recebida && a); MU.aba('inicio'); guardarSempre();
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
  const [, v] = /^#senha=(\d{8})(?:&.*)?$/.exec(location.hash) || [], [, cor] = /[?&]cor=([0-9a-f]{6})(?:&|$)/.exec(location.search) || []; // a cor vem antes da senha para o link abrir também em quem está com uma versão antiga
  if (v) try { history.replaceState(null, '', location.pathname); } catch { /* o endereço fica como está */ }
  if (!MU.dentro()) { if (v) { S.convite = v; S.corConvite = cor ? `#${cor}` : ''; } if (S.convite && !entrando && !['cadastro', 'login', 'esqueci', 'codigo'].includes(MU.topo())) { S.pilha = ['comeco']; MU.ir('entrar'); } return; }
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

// ---------- o cadastro do personal, no Perfil: é o que o aluno vê no aplicativo dele
MU.camposDele = () => { const p = S.treinador; return `<label class="retrato"><span id="p-retrato">${MU.retrato('maior', p)}</span><span class="troca" aria-hidden="true">${ic('camera')}</span><input type="file" accept="image/*" class="oculto" data-c="fotoDele" aria-label="${p.foto ? 'Trocar a foto' : 'Escolher foto'}"></label>
  <label class="campo">Nome<input id="p-nome" data-c="dele" name="nome" autocomplete="name" maxlength="40" enterkeyhint="next" value="${esc(p.nome)}" aria-describedby="p-erro"></label>
  <label class="campo">WhatsApp, com DDD<input id="p-zap" data-c="dele" name="zap" type="tel" autocomplete="tel" maxlength="20" placeholder="(11) 98765-4321" value="${esc(MU.zapTxt(p.zap))}" aria-describedby="p-erro"></label>
  <label class="campo">CREF<input id="p-cref" data-c="dele" name="cref" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="30" enterkeyhint="done" placeholder="012345-G/GO" value="${esc(p.cref || '')}" aria-describedby="p-erro p-cref-estado"></label>
  <div id="p-cref-estado">${MU.estadoCref()}</div>
  <p id="p-erro" class="recado" role="alert"></p>`; };
MU.mostraCref = () => { if (S.treinador && $('p-cref-estado')) $('p-cref-estado').innerHTML = MU.estadoCref(); };
// devolve o que falta arrumar. O WhatsApp e o CREF podem ficar vazios
const falta = (nome, v) => nome === 'nome' ? (v ? '' : 'Escreva o seu nome. É ele que o aluno vê.') : !v ? '' : nome === 'cref' ? MU.nuvem.crefFalta(v) : zapVale(soNumeros(v)) ? '' : 'Confira o WhatsApp: são o DDD e o número.';
const confere = c => { const e = falta(c.name, c.value.trim()); $('p-erro').textContent = e; if (e) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid'); return !e; };
mudou.dele = c => {
  if (c.name === 'zap') c.value = MU.zapTxt(c.value); if (!confere(c)) return;
  const p = S.treinador, v = c.name === 'cref' ? MU.contas.cref(c.value.trim()) : c.value.trim(), antes = p[c.name] || '', poe = () => { p[c.name] = v; if (c.name !== 'zap') { p.verificado = false; p.crefEstado = S.nuvem && p.cref ? 'indo' : ''; p.crefAchado = p.crefMotivo = ''; } MU.mostraCref(); avisar('Cadastro atualizado'); };
  c.value = v; if (v === antes) return;
  if (!p.verificado || c.name === 'zap') return poe();
  c.value = antes; // o símbolo vale para este nome e este CREF: mudar um deles pede outra conferência
  abrir(c.name === 'nome' ? 'Trocar o nome?' : 'Trocar o CREF?', '<p>O símbolo de verificado sai. Para voltar, mande a foto da carteira de novo.</p><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno" data-f="sim">Trocar</button></div>', { sim() { fechar(); if (c.isConnected) c.value = v; poe(); MU.guardar(); } });
};
mudou.fotoDele = c => {
  const f = c.files?.[0], url = f && URL.createObjectURL(f), img = new Image(); if (!f) return; c.value = '';
  img.onload = () => { // um quadrado de 320 px, recortado do meio: cabe na memória e fica nítido no círculo
    const l = Math.min(img.naturalWidth, img.naturalHeight), q = document.createElement('canvas'), p = S.treinador; q.width = q.height = 320;
    q.getContext('2d').drawImage(img, (img.naturalWidth - l) / 2, (img.naturalHeight - l) / 2, l, l, 0, 0, 320, 320); URL.revokeObjectURL(url);
    p.foto = q.toDataURL('image/jpeg', .85); if ($('p-retrato')) $('p-retrato').innerHTML = MU.retrato('maior', p); MU.guardar();
  };
  img.onerror = () => { URL.revokeObjectURL(url); avisar('Essa foto não abriu. Tente outra.'); };
  img.src = url;
};

acoes.sair = () => {
  const p = S.papel === 'personal';
  abrir('Sair do aplicativo?', `<p>${p ? 'Seu cadastro, seus alunos e as fichas continuam guardados neste aparelho.' : 'Para entrar de novo você vai precisar da senha do seu personal. Seus treinos continuam guardados.'}</p><div class="dupla"><button class="contorno" data-f="fechar">Ficar</button><button class="contorno perigo" data-f="sim">Sair</button></div>`, { sim() { MU.camera.esquece(); S.papel = null; S.personal = null; S.recebida = null; fechar(); MU.aba('comeco'); } });
};
const minha = () => S.convite || S.recebida?.senha || '';
acoes.instalar = () => abrir('Instalar no iPhone', `<ol class="passos"><li>Toque em Compartilhar, o quadrado com a seta para cima. Se ele não aparecer, toque antes nos três pontinhos.</li><li>Role a lista e toque em Adicionar à Tela de Início.</li><li>Se aparecer Abrir como app da web, deixe ligado. Toque em Adicionar.</li><li><span>Abra o Mais Uma pelo ícone novo e entre por ele${minha() ? ` com a senha <b class="num">${comEspaco(minha())}</b>` : ''}.</span></li></ol><button class="grande" data-f="fechar">Entendi</button>`);
}
