// Quem precisa de atenção: quem parou de treinar, quem está com a ficha no fim, quem ainda não começou e quem está sem ficha.
// Tudo sai do que já existe: a ficha está neste celular e o último treino de cada um vem do servidor junto com a lista de alunos.
{
const { S, esc, quando, distancia, fimDoMesQueVem, alunoDe, paginas, acoes, desenhar, guardar, avisar, topo, ic, vazio } = MU, { temExercicio } = MU.dasFichas, { noServidor, quem, ultima, olhar } = MU.acompanhar;
const SEMANA = 7, ha = d => distancia(typeof d === 'string' ? `${d}T12:00` : d), dia = d => new Date(`${d}T12:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
const SECOES = [['parou', 'Pararam de treinar'], ['ficha', 'Ficha vencida ou vencendo'], ['nunca', 'Ainda não começaram'], ['sem', 'Sem ficha']];

// n diz quem vem primeiro: há mais dias parado, ficha vencida há mais tempo
function motivos(a) {
  const desde = a.desde ? ha(a.desde) : null;
  if (!temExercicio(a)) return desde === null || desde >= 1 ? [{ q: 'sem', n: desde || 0, txt: 'Falta montar a ficha' }] : [];
  const l = [], vence = a.ate ? -ha(a.ate) : null;
  if (vence !== null && vence <= SEMANA) l.push({ q: 'ficha', n: -vence, txt: vence === -1 ? 'Venceu ontem' : vence < 0 ? `Venceu há ${-vence} dias` : vence === 0 ? 'Vence hoje' : vence === 1 ? 'Vence amanhã' : `Vence em ${vence} dias` });
  if (!noServidor(a) || !quem().sabe) return l; // sem a resposta do servidor não dá para dizer que alguém parou
  const t = ultima(a.id), limite = Object.values(a.agenda).filter(Boolean).length === 1 ? 2 * SEMANA : SEMANA; // quem treina uma vez por semana tem uma semana a mais
  const vez = S.chamados[a.id], chamou = vez && ha(vez) < SEMANA ? vez : 0, parado = t ? ha(t) : null;
  if (parado !== null && Math.min(parado, desde ?? parado) >= limite) l.push({ q: 'parou', n: parado, txt: `${parado} dias sem treinar`, chamou }); // ficha nova dá um prazo novo
  if (parado === null && desde !== null && desde >= limite) l.push({ q: 'nunca', n: desde, txt: `Cadastro há ${desde} dias`, chamou });
  return l;
}
const lugar = q => SECOES.findIndex(s => s[0] === q);
const todos = () => S.alunos.flatMap(a => motivos(a).map(m => ({ a, ...m }))).sort((x, y) => lugar(x.q) - lugar(y.q) || !!x.chamou - !!y.chamou || y.n - x.n);
const espera = () => S.alunos.some(noServidor) && !quem().sabe;

// ---------- a entrada no alto da aba Alunos: diz quem, e se atualiza sem mexer no resto da tela
function resumo() {
  const l = todos(), p = [...new Set(l.filter(x => !x.chamou).map(x => x.a))], mais = p.length - 1;
  return { n: p.length, txt: p.length ? `${esc(MU.primeiro(p[0]) || p[0].nome)}${mais ? ` e mais ${mais}` : ''}` : l.length ? 'Você já chamou quem precisava' : S.alunos.some(noServidor) && !espera() ? 'Todos em dia' : 'Quem parou de treinar ou está com a ficha vencendo' };
}
const conta = n => n > 99 ? '99+' : n;
const entrada = () => { const { n, txt } = resumo(); return `<button class="linha atalho" data-a="ir" data-v="atencao"><span class="foto">${ic('sino')}</span><span class="txt"><b>Precisam de atenção</b><small>${txt}</small></span><span class="fim"><i class="conta-n" aria-hidden="true"${n ? '' : ' hidden'}>${conta(n)}</i>${ic('seta')}</span></button>`; };
function chegou() {
  if (topo() === 'atencao') { if (corpo() !== posto) desenhar(); return; }
  const b = document.querySelector('#tela .atalho[data-v="atencao"]'); if (!b) return;
  const { n, txt } = resumo(), i = b.querySelector('.conta-n'); b.querySelector('small').innerHTML = txt; i.textContent = conta(n); i.hidden = !n;
}

// ---------- a lista, separada pelo motivo. Cada pessoa tem o botão que resolve
const convite = a => `https://wa.me/?text=${encodeURIComponent(`Oi${MU.primeiro(a) && `, ${MU.primeiro(a)}`}! Senti sua falta nos treinos. Está tudo bem? Quer que eu ajuste alguma coisa na sua ficha?`)}`;
const ja = t => `<small class="ja">${ic('visto')}Você chamou ${quando(t)}</small>`;
const zap = (a, nome, href) => href ? `<a class="contorno" href="${href}" target="_blank" rel="noopener" data-a="chamar" data-v="${a.id}" aria-label="${nome} ${esc(a.nome)} pelo WhatsApp">${nome}</a>` : '';
const BOTAO = { parou: a => zap(a, 'Chamar', convite(a)), nunca: a => zap(a, 'Convidar', MU.linkConvite(a)), ficha: a => `<button class="contorno" data-a="renovarFicha" data-v="${a.id}" aria-label="Renovar a ficha de ${esc(a.nome)}">Renovar</button>`, sem: a => `<button class="contorno" data-a="ir" data-v="aluno:${a.id}" aria-label="Montar a ficha de ${esc(a.nome)}">Montar</button>` };
const pessoa = ({ a, q, txt, chamou }) => `<li class="cuidar" data-k="${q}/${a.id}"><button class="linha" data-a="ir" data-v="aluno:${a.id}">${MU.retrato('', a)}<span class="txt"><b>${esc(a.nome)}</b><small>${txt}</small>${chamou ? ja(chamou) : ''}</span></button>${BOTAO[q](a)}</li>`;
let posto = ''; // o que está na tela: só desenha de novo se mudar
function corpo() {
  const l = todos(), falta = espera(), { erro } = quem();
  const aviso = erro ? `<section class="bloco"><p class="nota" role="status">${erro === 'rede' ? 'Sem internet agora.' : 'O servidor não respondeu.'} ${falta ? 'Falta ver quem parou de treinar.' : 'Isto é o que já tinha chegado.'}</p>${falta ? '<button class="contorno" data-a="verAtencao">Tentar de novo</button>' : ''}</section>`
    : falta ? '<section class="bloco"><p class="nota" role="status">Vendo quem treinou nos últimos dias</p></section>' : '';
  return aviso + SECOES.map(([q, nome]) => { const x = l.filter(y => y.q === q); return x.length ? `<section class="bloco"><h2>${nome}</h2><ul class="lista">${x.map(pessoa).join('')}</ul></section>` : ''; }).join('')
    + (l.length || falta ? '' : vazio('visto', 'Todos em dia', 'Aqui aparece quem fica uma semana sem treinar, quem está com a ficha vencendo e quem ainda não começou.'));
}
paginas.atencao = () => { posto = corpo(); return { titulo: 'Precisam de atenção', html: posto, depois: () => { if (Date.now() - quem().errou > 4000) olhar(); } }; };
acoes.verAtencao = (_, b) => { b.disabled = true; b.textContent = 'Buscando'; posto = ''; olhar(true); }; // sem "posto", a resposta sempre desenha e o botão volta

// abre o WhatsApp (é um link) e anota que a pessoa já foi chamada: ela sai da conta por uma semana. A linha só muda de lugar na próxima vez que a lista abrir
acoes.chamar = (id, b) => {
  S.chamados = Object.fromEntries(Object.entries(S.chamados).filter(([k, t]) => alunoDe(k) && ha(t) < SEMANA)); S.chamados[id] = Date.now(); guardar();
  const t = b.closest('.cuidar').querySelector('.txt'); t.querySelector('.ja')?.remove(); t.insertAdjacentHTML('beforeend', ja(S.chamados[id]));
};
acoes.renovarFicha = id => {
  const era = alunoDe(id).ate, nova = fimDoMesQueVem();
  const poe = d => { const a = alunoDe(id); if (!a) return; if (topo() === 'atencao') MU.feedback.anda(() => { a.ate = d; }, '.cuidar'); else { a.ate = d; desenhar(); } };
  poe(nova); avisar(`Ficha renovada até ${dia(nova)}`, false, ['Desfazer', () => poe(era)]);
};
MU.atencao = { entrada, chegou };
}
