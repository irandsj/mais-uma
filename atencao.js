// Quem precisa de atenção: quem parou de treinar, quem está com a ficha no fim, quem ainda não começou e quem está sem ficha.
// Tudo sai do que já existe: a ficha está neste celular e o último treino de cada um vem do servidor junto com a lista de alunos.
{
const { S, esc, quando, distancia, fimDoMesQueVem, alunoDe, paginas, acoes, desenhar, guardar, avisar, topo, ic, vazio, dado, quantos } = MU, { temExercicio } = MU.dasFichas, { noServidor, quem, ultima, olhar } = MU.acompanhar;
const SEMANA = 7, ha = d => distancia(typeof d === 'string' ? `${d}T12:00` : d), dia = d => new Date(`${d}T12:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
const SECOES = [['dor', 'Sentiu dor'], ['gest', 'Mudou de trimestre'], ['parou', 'Pararam de treinar'], ['ficha', 'Ficha no fim'], ['mens', 'Mensalidade'], ['nunca', 'Não começaram'], ['sem', 'Sem ficha']];

const semTreinar = n => dado('relogio', `há ${n} dias`, 'olho', `Sem treinar há ${n} dias`);
// n diz quem vem primeiro: há mais dias parado, ficha vencida há mais tempo
function motivos(a) { const m = MU.cobranca.motivo(a), d = !a.exemplo && MU.acompanhar.dor(a.id), dor = d ? [{ q: 'dor', n: d[0], data: d[0], txt: d[1].filter(x => MU.EX[x[0]]).map(([id, onde]) => esc(`${onde ? `${onde} · ` : ''}${MU.EX[id].nome}`)).join(', ') }] : []; return [...dor, ...doTreino(a), ...(m ? [m] : [])]; }
function doTreino(a) {
  const desde = a.desde ? ha(a.desde) : null;
  if (!temExercicio(a)) return desde === null || desde >= 1 ? [{ q: 'sem', n: desde || 0, txt: '' }] : [];
  const l = [], vence = a.ate ? -ha(a.ate) : null, tri = MU.cad?.trimestre(a); // só avisa: mandar a ficha de novo ou tocar em "Visto" tira daqui
  if (tri && (a.mandada?.em || 0) < tri.em) l.push({ q: 'gest', n: distancia(tri.em), txt: `Entrou no ${tri.n}º trimestre. Rever a ficha?` });
  if (vence !== null && vence <= SEMANA) l.push({ q: 'ficha', n: -vence, txt: dado('calendario', vence === -1 ? 'Venceu ontem' : vence < 0 ? `Venceu há ${-vence} dias` : vence === 0 ? 'Vence hoje' : vence === 1 ? 'Vence amanhã' : `Vence em ${vence} dias`, vence < 0 ? 'ruim' : 'olho') });
  if (!noServidor(a) || !quem().sabe) return l; // sem a resposta do servidor não dá para dizer que alguém parou
  const fim = l.find(x => x.q === 'ficha'); if (fim && ultima(a.id) && ha(ultima(a.id)) > 1) fim.txt += semTreinar(ha(ultima(a.id))); // na ficha no fim também se vê há quanto tempo não treina
  const t = ultima(a.id), limite = Object.values(a.agenda).filter(Boolean).length === 1 ? 2 * SEMANA : SEMANA; // quem treina uma vez por semana tem uma semana a mais
  const vez = S.chamados[a.id], chamou = vez && ha(vez) < SEMANA ? vez : 0, parado = t ? ha(t) : null;
  if (parado !== null && Math.min(parado, desde ?? parado) >= limite) l.push({ q: 'parou', n: parado, txt: semTreinar(parado), chamou }); // ficha nova dá um prazo novo
  if (parado === null && desde !== null && desde >= limite) l.push({ q: 'nunca', n: desde, txt: dado('relogio', `${desde} dias`, 'olho', `Cadastro há ${desde} dias`), chamou });
  return l;
}
const lugar = q => SECOES.findIndex(s => s[0] === q);
const todos = () => S.alunos.flatMap(a => motivos(a).map(m => ({ a, ...m }))).sort((x, y) => lugar(x.q) - lugar(y.q) || !!x.chamou - !!y.chamou || y.n - x.n);
const espera = () => S.alunos.some(noServidor) && !quem().sabe;

// ---------- a entrada no alto da aba Alunos: quantos, e se atualiza sem mexer no resto da tela
function entrada() {
  const l = todos(), n = new Set(l.filter(x => !x.chamou).map(x => x.a)).size, emDia = !l.length && S.alunos.some(noServidor) && !espera();
  return ['atencao', 'sino', 'Atenção', n ? `<i class="conta-n">${n > 99 ? '99+' : n}</i>` : emDia ? dado('visto', '', 'bom') : '', n ? `${quantos(n, 'aluno precisa', 'alunos precisam')} de você` : l.length ? 'você já chamou quem precisava' : emDia ? 'todos em dia' : 'quem parou ou está com a ficha no fim', n ? 'vivo' : ''];
}
function chegou() {
  if (topo() === 'atencao') { if (corpo() !== posto) desenhar(); return; }
  if (topo() === 'alunos') refaz();
}
// na tela inicial, quem precisa de você já aparece com o rosto e o motivo. A mensalidade fica de fora: a tela pode estar à vista de um aluno
const MOTIVO = { dor: () => 'Sentiu dor', gest: () => 'Novo trimestre', parou: n => `${n} dias sem treinar`, ficha: n => n > 0 ? 'Ficha vencida' : n === 0 ? 'Ficha vence hoje' : n === -1 ? 'Ficha vence amanhã' : `Ficha vence em ${-n} dias`, nunca: () => 'Não começou', sem: () => 'Sem ficha' };
function bloco() {
  const l = todos().filter(x => !x.chamou), n = new Set(l.map(x => x.a)).size, gente = []; for (const x of l) if (x.q !== 'mens' && !gente.some(y => y.a === x.a)) gente.push(x);
  if (!gente.length) return MU.quadros([entrada(), MU.feedback.entrada()]);
  return `<button class="cuida-topo" data-a="ir" data-v="atencao" aria-label="Atenção: ${quantos(n, 'aluno precisa', 'alunos precisam')} de você"><h2>Atenção</h2><i class="conta-n">${n > 99 ? '99+' : n}</i>${ic('seta')}</button>
    <ul class="cuida-fila" data-rola>${gente.slice(0, 8).map(({ a, q, n }) => `<li><button data-a="ir" data-v="aluno:${a.id}">${MU.retrato('', a)}<span><b>${esc(MU.primeiro(a) || a.nome)}</b><small>${MOTIVO[q](n)}</small></span></button></li>`).join('')}</ul>${MU.quadros([MU.feedback.entrada()])}`;
}
let cuida = '';
const inicio = () => `<div id="cuida">${cuida = bloco()}</div>`;
// chegou resposta do servidor: só troca se mudou, sem perder o lugar da fila nem o foco
function refaz() {
  const d = MU.tela.querySelector('#cuida'), novo = bloco(); if (!d || novo === cuida) return; cuida = novo;
  const x = d.querySelector('.cuida-fila')?.scrollLeft || 0, foco = d.contains(document.activeElement) && document.activeElement.dataset.v; d.innerHTML = novo;
  const f = d.querySelector('.cuida-fila'); if (f) f.scrollLeft = x; if (foco) d.querySelector(`[data-v="${foco}"]`)?.focus();
}

// ---------- a lista, separada pelo motivo. Cada pessoa tem o botão que resolve
const numeroDe = a => { const n = (a.cad?.zap || '').replace(/\D/g, ''); return n.length >= 10 && n.length <= 13 ? `${n.length <= 11 ? '55' : ''}${n}` : ''; }; // com o número no cadastro, abre direto na conversa
const convite = a => `https://wa.me/${numeroDe(a)}?text=${encodeURIComponent(`Oi${MU.primeiro(a) && `, ${MU.primeiro(a)}`}! Senti sua falta nos treinos. Está tudo bem? Quer que eu ajuste alguma coisa na sua ficha?`)}`;
const ja = t => `<small class="ja">${ic('visto')}Chamou ${quando(t)}</small>`;
const zap = (a, nome, href) => href ? `<a class="contorno" href="${href}" target="_blank" rel="noopener" data-a="chamar" data-v="${a.id}" aria-label="${nome} ${esc(a.nome)} pelo WhatsApp">${nome}</a>` : '';
const BOTAO = { dor: a => `<button class="contorno" data-a="ir" data-v="feitos:${a.id}" aria-label="Ver o treino de ${esc(a.nome)}">Ver</button>`, mens: a => MU.cobranca.botao(a), parou: a => zap(a, 'Chamar', convite(a)), nunca: a => zap(a, 'Lembrar', MU.linkConvite(a, 'l')), ficha: a => `<button class="contorno" data-a="renovarFicha" data-v="${a.id}" aria-label="Renovar a ficha de ${esc(a.nome)}">Renovar</button>`, gest: a => `<span class="botoes">${S.listasEvitar?.length ? `<button class="contorno" data-a="listasDe" data-v="${a.id}" aria-label="Minhas listas para ${esc(a.nome)}">Minhas listas</button>` : ''}<button class="contorno" data-a="viuTrimestre" data-v="${a.id}" aria-label="Já vi o trimestre de ${esc(a.nome)}">Visto</button></span>`, sem: a => `<button class="contorno" data-a="ir" data-v="aluno:${a.id}" aria-label="Montar a ficha de ${esc(a.nome)}">Montar</button>` };
const pessoa = ({ a, q, txt, chamou }) => `<li class="cuidar" data-k="${q}/${a.id}"><button class="linha" data-a="ir" data-v="aluno:${a.id}">${MU.retrato('', a)}<span class="txt"><b>${esc(a.nome)}</b>${txt ? `<small>${txt}</small>` : ''}${chamou ? q === 'mens' ? MU.cobranca.cobrouTxt(chamou) : ja(chamou) : ''}</span></button>${BOTAO[q](a)}</li>`;
let posto = ''; // o que está na tela: só desenha de novo se mudar
function corpo() {
  const l = todos(), falta = espera(), { erro } = quem();
  const aviso = erro ? `<section class="bloco"><p class="nota" role="status">${erro === 'rede' ? 'Sem internet agora.' : 'O servidor não respondeu.'} ${falta ? 'Falta ver quem parou.' : 'Isto é o que já tinha chegado.'}</p>${falta ? '<button class="contorno" data-a="verAtencao">Tentar de novo</button>' : ''}</section>`
    : falta ? '<section class="bloco"><p class="nota" role="status">Vendo quem treinou nos últimos dias</p></section>' : '';
  return aviso + SECOES.map(([q, nome]) => { const x = l.filter(y => y.q === q); return x.length ? `<section class="bloco"><h2>${nome}</h2><ul class="lista">${x.map(pessoa).join('')}</ul>${q === 'nunca' ? '<button class="link so" data-a="editaRecado" data-v="l">Mudar o lembrete</button>' : ''}</section>` : ''; }).join('')
    + (l.length || falta ? '' : S.alunos.some(a => !a.exemplo) ? vazio('visto', 'Todos em dia') : vazio('visto', 'Ninguém aqui ainda', 'Quem parar de treinar ou estiver com a ficha no fim aparece aqui.'));
}
paginas.atencao = () => { posto = corpo(); return { titulo: 'Atenção', html: posto, depois: () => { if (Date.now() - quem().errou > 4000) olhar(); } }; };
acoes.verAtencao = (_, b) => { b.disabled = true; b.textContent = 'Buscando'; posto = ''; olhar(true); }; // sem "posto", a resposta sempre desenha e o botão volta

// abre o WhatsApp (é um link) e anota que a pessoa já foi chamada: ela sai da conta por uma semana. A linha só muda de lugar na próxima vez que a lista abrir
acoes.chamar = (id, b) => {
  S.chamados = Object.fromEntries(Object.entries(S.chamados).filter(([k, t]) => alunoDe(k) && ha(t) < SEMANA)); S.chamados[id] = Date.now(); guardar();
  const t = b.closest('.cuidar').querySelector('.txt'); t.querySelector('.ja')?.remove(); t.insertAdjacentHTML('beforeend', ja(S.chamados[id]));
};
acoes.viuTrimestre = id => { const a = alunoDe(id), t = a && MU.cad.trimestre(a); if (!t) return; const antes = a.gest.visto; const poe = v => { const x = alunoDe(id); if (!x?.gest) return; if (v) x.gest.visto = v; else delete x.gest.visto; guardar(); desenhar(); }; poe(t.n); avisar('Aviso tirado', false, ['Desfazer', () => poe(antes)]); };
acoes.renovarFicha = id => {
  const era = alunoDe(id).ate, nova = fimDoMesQueVem();
  const poe = d => { const a = alunoDe(id); if (!a) return; if (topo() === 'atencao') MU.feedback.anda(() => { a.ate = d; }, '.cuidar'); else { a.ate = d; desenhar(); } };
  poe(nova); avisar(`Ficha renovada até ${dia(nova)}`, false, ['Desfazer', () => poe(era)]);
};
// o servidor conta quem já entrou com a senha: é o que troca "Mandar e convidar" por "Mandar mudanças" na tela do aluno
const soube = MU.nuvem.soube;
MU.nuvem.soube = r => {
  const dentro = new Set(r.entrou || []); let novo = false; for (const a of S.alunos) if (!a.exemplo && !a.entrou && dentro.has(a.id)) novo = a.entrou = true;
  const outra = soube(r); if (novo) { guardar(); if (topo().startsWith('aluno:') && !MU.nuvem.escrevendo()) desenhar(); } return outra;
};
MU.atencao = { entrada, chegou, inicio, refaz };
}
