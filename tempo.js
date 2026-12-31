// Exercício por tempo: o app conta, apita e marca a série. No circuito todo por tempo o aluno toca uma vez e o app conduz: trabalho, troca, voltas e descanso.
// E o que o personal pede a mais na série (drop-set e cadência), cada um com uma linha que explica.
{
const { S, $, esc, ic, relogio, acoes, avisar, abrir, bip, ligarAudio, desenhar, topo } = MU;
const PREPARA = 3, TROCA = 5; // segundos antes de começar e, no mínimo, para mudar de exercício no circuito
const temTempo = e => (e.un === 'seg' || e.un === 'min') && !e.falha;
const conduz = e => e.junto.length > 1 && e.junto.every(temTempo);
const dura = e => MU.doTreino.reps(e) * (e.un === 'min' ? 60 : 1);
const marca = (fase, e, s) => ({ fase, id: e.id, grupo: e.junto.map(x => x.id), ate: Date.now() + s * 1000, total: s });
const contando = e => { const c = S.treino?.cron; return c && c.fase !== 'espera' && c.id === e.id ? c : null; };
const resta = c => Math.max(0, Math.ceil((c.ate - Date.now()) / 1000));
const txt = c => c.fase === 'vai' ? relogio(resta(c)) : String(resta(c) || 1);
const painel = e => { const c = contando(e); return c ? `<div class="cron ${c.fase}"><p>${c.fase === 'vai' ? 'Vai!' : c.fase === 'troca' ? 'Troque de exercício' : 'Prepare'}</p><p class="relogio" id="cron" role="timer">${txt(c)}</p></div>` : ''; };
// o pé da tela da série, quando o exercício é por tempo
const rodape = (e, n, de) => {
  if (!temTempo(e)) return '';
  if (contando(e)) return '<button class="grande" data-a="cronParar">Parar</button>';
  const nome = conduz(e) ? MU.circuito(e.junto) ? 'Começar circuito' : 'Começar' : `Contar ${dura(e) < 60 ? `${dura(e)} s` : relogio(dura(e))}`;
  return `<div class="par"><button class="grande fiz" data-a="cron">${ic('toca', 'cheio')}${nome}</button><button class="contorno alta curta" data-a="concluir" aria-label="Fiz a série ${n + 1} de ${de}">${ic('visto')}</button></div>`;
};
acoes.cron = () => { const T = S.treino, e = MU.doTreino.itens()[MU.doTreino.naTela()]; ligarAudio(); T.cron = marca('pronto', e, PREPARA); desenhar(); };
acoes.cronParar = () => { delete S.treino.cron; desenhar(); };

const acabou = () => { delete S.treino.cron; if (topo() === 'hoje' && !MU.arrastando) desenhar(); else MU.guardar(); };
function andar() {
  const T = S.personal && S.treino, c = T && T.cron; if (!c) return;
  if (T.fase === 'descanso') { c.fase = 'espera'; return; } // entre as voltas: quem conta é o descanso
  if (T.fase !== 'serie') return acabou();
  const l = MU.doTreino.itens(), e = l[T.i]; if (!e) return acabou();
  if (c.fase === 'espera') { if (!c.grupo.includes(e.id) || !MU.doTreino.falta(e)) return acabou(); T.cron = marca('pronto', e, PREPARA); return desenhar(); }
  if (e.id !== c.id) return acabou(); // passou para outro exercício: a contagem para
  const falta = c.ate - Date.now();
  if (falta > 0) { if (topo() === 'hoje' && $('cron')) $('cron').textContent = txt(c); return; }
  if (falta < -20000) return acabou(); // o aplicativo ficou fechado: não marca sozinho
  if (c.fase !== 'vai') { bip(); T.cron = marca('vai', e, dura(e)); return desenhar(); }
  const segue = conduz(e); delete T.cron; bip(); acoes.concluir();
  if (!segue || !S.treino) return;
  const prox = MU.doTreino.itens()[S.treino.i];
  if (S.treino.fase === 'serie' && c.grupo.includes(prox.id)) S.treino.cron = marca('troca', prox, Math.max(TROCA, e.pausa));
  else if (S.treino.fase === 'descanso') S.treino.cron = marca('espera', e, 0);
  else return;
  desenhar();
}
setInterval(andar, 200);

// ---------- o que o personal pede a mais nesta série
const TERMOS = {
  dp: ['Drop-set', 'Na última série: quando terminar, diminua o peso e continue sem descansar.'],
  c: ['Cadência', 'Os segundos de cada parte do movimento. 3-1-1: 3 descendo, 1 parado, 1 subindo.']
};
const modo = e => e.drop || e.cadencia ? `<p class="termos">${e.drop ? '<button data-a="termo" data-v="dp">Drop-set na última</button>' : ''}${e.cadencia ? `<button data-a="termo" data-v="c">Cadência ${esc(e.cadencia)}</button>` : ''}</p>` : '';
acoes.termo = v => abrir(TERMOS[v][0], `<p>${TERMOS[v][1]}</p><div class="base"><button class="grande" data-f="fechar">Entendi</button></div>`);
MU.tempo = { temTempo, conduz, painel, rodape, modo, contando };
}
