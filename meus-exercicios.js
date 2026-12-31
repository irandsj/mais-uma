// Exercícios que o personal cria, e o vídeo ou a dica que ele põe em qualquer um. Vão junto com a conta dele e aparecem para os alunos dele.
{
const { S, EX, $, esc, ic, acoes, abrir, fechar, avisar, desenhar, guardar, TIPOS, limpo } = MU;
const NOMES = { peito: 'Peito', ombro: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps', antebraco: 'Antebraço', costas: 'Costas', trapezio: 'Trapézio', lombar: 'Lombar', abdomen: 'Abdômen', quadriceps: 'Coxa (frente)', gluteo: 'Glúteos', posterior: 'Coxa (posterior)', panturrilha: 'Panturrilha' };
const meu = id => S.meusEx.find(e => e.id === id);
const lista = () => S.meusEx.filter(e => e.id.startsWith('m-') && !e.fora).map(e => e.id);
const poe = () => { MU.poeEx(S.meusEx); guardar(); };
const linkBom = v => { v = v.trim(); if (!v) return ''; if (/^http:\/\//i.test(v)) v = 'https' + v.slice(4); if (!/^https:\/\//i.test(v)) v = `https://${v}`; try { const u = new URL(v); return u.protocol === 'https:' && u.hostname.includes('.') && !/["'<>`\\\s]/.test(v) && v.length <= 300 ? v : null; } catch { return null; } };
const videoEDica = e => `<label class="campo">Link do vídeo<input id="x-link" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" maxlength="300" placeholder="YouTube, Instagram…" value="${esc(e?.link || '')}"></label>
  <label class="campo">Sua dica<textarea id="x-dica" rows="2" maxlength="300" placeholder="Ex.: cotovelo perto do corpo">${esc(e?.dica || '')}</textarea></label><p class="erro" id="x-erro" role="alert" hidden></p>`;
const errou = (txt, id) => { const p = $('x-erro'); p.textContent = txt; p.hidden = false; const c = $(id); c.setAttribute('aria-invalid', 'true'); c.focus(); };
const opcao = (l, v) => l.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join('');
// criar ou mudar um exercício próprio; com `nome`, já vem escrito o que foi procurado
function ficha(e, nome = '', feito) {
  const musc = Object.entries(NOMES);
  abrir(e ? 'Mudar exercício' : 'Novo exercício', `<label class="campo">Nome<input id="x-nome" autocomplete="off" autocapitalize="sentences" maxlength="60" value="${esc(e?.nome || nome)}"></label>
    <div class="dois"><label class="campo">Músculo<select id="x-mus">${e ? '' : '<option value="">Escolha</option>'}${opcao(musc, e?.mus[0])}</select></label><label class="campo">Também<select id="x-mus2"><option value="">Nenhum</option>${opcao(musc, e?.mus[1])}</select></label></div>
    <div class="dois"><label class="campo">Com o quê<select id="x-tipo">${opcao(Object.entries(TIPOS).map(([k, t]) => [k, t[0]]), e?.tipo || 'halter')}</select></label><label class="campo">Conta por<select id="x-un">${opcao([['', 'Repetições'], ['seg', 'Segundos'], ['min', 'Minutos']], e?.un || '')}</select></label></div>
    ${videoEDica(e)}<div class="base"><button class="grande" data-f="salva">${e ? 'Salvar' : 'Criar'}</button></div>${e ? '<button class="link perigo so" data-f="tira">Tirar da minha lista</button>' : ''}`, {
    salva() {
      const n = limpo($('x-nome').value).trim().slice(0, 60), mus = [...new Set([$('x-mus').value, $('x-mus2').value].filter(Boolean))], link = linkBom($('x-link').value), un = $('x-un').value;
      if (!n) return errou('Escreva o nome.', 'x-nome'); if (!$('x-mus').value) return errou('Escolha o músculo.', 'x-mus'); if (link === null) return errou('Esse link não abre. Copie de novo do site do vídeo.', 'x-link');
      if (!e && lista().length >= 150) return errou('Cabem 150 exercícios seus. Tire um antes.', 'x-nome');
      const x = { id: e?.id || `m-${MU.novoId()}`, nome: n[0].toUpperCase() + n.slice(1), mus, tipo: $('x-tipo').value, ...(un ? { un } : {}), ...(link ? { link } : {}), ...($('x-dica').value.trim() ? { dica: limpo($('x-dica').value).trim() } : {}) };
      if (e) S.meusEx[S.meusEx.indexOf(e)] = x; else S.meusEx.push(x); poe(); fechar(); feito?.(x.id); desenhar(); avisar(e ? 'Exercício atualizado' : 'Exercício criado');
    },
    tira() { e.fora = 1; poe(); fechar(); if (MU.topo() === `exercicio:${e.id}`) MU.voltar(); else desenhar(); avisar('Saiu da sua lista. Quem já tem na ficha continua.'); }
  });
  if (!e && !nome) $('x-nome').focus({ preventScroll: true });
}
acoes.criarExercicio = nome => ficha(null, nome || '', MU.dasFichas.poeNaFicha);
acoes.mudarExercicio = id => {
  if (meu(id) && id.startsWith('m-')) return ficha(meu(id)); const e = meu(id);
  abrir('Vídeo e dica', `<p>Seus alunos veem junto com ${MU.minuscula(EX[id].nome)}.</p>${videoEDica(e)}<div class="base"><button class="grande" data-f="salva">Salvar</button></div>`, { salva() {
    const link = linkBom($('x-link').value), dica = limpo($('x-dica').value).trim(); if (link === null) return errou('Esse link não abre. Copie de novo do site do vídeo.', 'x-link');
    S.meusEx = S.meusEx.filter(x => x.id !== id); if (link || dica) S.meusEx.push({ id, ...(link ? { link } : {}), ...(dica ? { dica } : {}) }); poe(); fechar(); desenhar(); avisar(link || dica ? 'Salvo. Seus alunos já veem.' : 'Tirado');
  } });
};
// o que o personal pôs num exercício, para a tela dele e para a do aluno
const extra = e => `${e.dica ? `<p class="dica-dele">${ic('conversa')}<span>${e.dica}</span></p>` : ''}${e.link ? `<a class="contorno com-icone" href="${e.link}" target="_blank" rel="noopener noreferrer">${ic('toca')}Ver vídeo</a>` : ''}`;
// passos e erro comum só existem nos exercícios do aplicativo
const seguranca = e => { const s = MU.EX[e.id]?.seguro || e.seguro; return s ? `<p class="seguro"><b>Segurança</b>${s}</p>` : ''; };
// ouvir em vez de ler: só aparece onde o aparelho tem voz em português
const falante = window.speechSynthesis, voz = () => falante?.getVoices().filter(v => /^pt/i.test(v.lang)).sort((a, b) => /br/i.test(b.lang) - /br/i.test(a.lang))[0];
falante?.getVoices(); // a lista só chega depois do primeiro pedido
const calar = b => { falante?.cancel(); if (b?.isConnected) { b.setAttribute('aria-pressed', 'false'); b.lastChild.textContent = 'Ouvir'; } };
MU.acoes.ouvir = (id, b) => {
  const e = EX[id]; if (!e || b.getAttribute('aria-pressed') === 'true') return calar(b);
  falante.cancel(); const f = new SpeechSynthesisUtterance([e.seguro || MU.EX[id]?.seguro ? `Segurança: ${e.seguro || MU.EX[id].seguro}` : '', ...e.passos, e.erro ? `Erro comum: ${e.erro}. ${e.correcao || ''}` : ''].filter(Boolean).join('. ').replace(/<[^>]+>/g, ' ').replace(/\.\s*\./g, '.')); f.voice = voz(); f.lang = f.voice?.lang || 'pt-BR'; f.onend = f.onerror = () => calar(b);
  b.setAttribute('aria-pressed', 'true'); b.lastChild.textContent = 'Parar'; falante.speak(f);
  const olha = setInterval(() => { if (!b.isConnected || !b.checkVisibility()) { clearInterval(olha); falante.cancel(); } else if (!falante.speaking && !falante.pending) clearInterval(olha); }, 400); // saiu da tela: para de falar
};
const comoFazer = e => `${e.passos.length && voz() ? `<button class="ouvir" data-a="ouvir" data-v="${e.id}" aria-pressed="false">${MU.ic('som')}<span>Ouvir</span></button>` : ''}${seguranca(e)}${extra(e)}${e.passos.length ? `<ol class="passos">${e.passos.map(p => `<li>${p}</li>`).join('')}</ol>` : ''}${e.erro ? `<div class="erro"><b>Erro comum: ${MU.minuscula(e.erro)}</b>${e.correcao}</div>` : ''}`;
MU.meusEx = { lista, extra, comoFazer };
}
