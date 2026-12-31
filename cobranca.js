// Mensalidade: o aplicativo não recebe dinheiro, só anota e ajuda a cobrar. Só o personal vê: o servidor nunca entrega isto ao aluno.
// a.pag = { v: centavos, dia: 1 a 31, desde: 'AAAA-MM', ok: { 'AAAA-MM': quando recebeu } }. null = parou de cobrar (vai assim ao servidor, para não voltar)
// Planos: m = 3, 6 ou 12 meses (sem m, é mensal). v é o valor do plano inteiro, ok é por começo de período, e o que vence dia p.dia do começo é o período anterior.
// pago: { 'AAAA-MM': [valor, meses] } guarda o que foi recebido antes de o personal mudar o valor ou o plano
{
const { S, esc, ic, $, iso, zero, quantos, alunoDe, paginas, acoes, desenhar, guardar, avisar, abrir, fechar, dado, linha, vazio } = MU;
const MESES = 36, SEMANA = 7, PERTO = 3;
const dinheiro = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: c % 100 ? 2 : 0 });
const mesDe = d => iso(d).slice(0, 7);
const soma = (m, n) => { const [a, b] = m.split('-').map(Number); return mesDe(new Date(a, b - 1 + n, 1)); };
// dia 31 em mês curto é o último dia do mês
const venceEm = (p, m) => { const [a, b] = m.split('-').map(Number); return new Date(a, b - 1, Math.min(p.dia, new Date(a, b, 0).getDate())); };
const nomeMes = m => new Date(`${m}-15T12:00`).toLocaleDateString('pt-BR', { month: 'long', ...(m.slice(0, 4) === mesDe(Date.now()).slice(0, 4) ? {} : { year: 'numeric' }) });
const maiuscula = t => t[0].toUpperCase() + t.slice(1);
const diaMes = d => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
const dias = (a, b) => Math.round((a - b) / 864e5);

const passo = p => p?.m || 1, janela = p => p.m ? 15 : PERTO; // plano avisa 15 dias antes
const recebido = (p, m) => p.pago?.[m]?.[0] ?? p.v;
const jaPago = (p, agora) => p.desde > agora && Object.keys(p.ok).some(m => m < p.desde); // trocou de plano com o antigo pago: está em dia até o novo começar
// como está: os períodos que devem, o próximo a vencer e em quantos dias. Um período deve quando o vencimento passou e ele não foi recebido
function conta(p, quando = Date.now()) {
  const h = zero(quando), agora = mesDe(h), deve = [], min = soma(agora, 1 - MESES), n = passo(p);
  let m = p.desde; while (m < min) m = soma(m, n);
  for (; m <= agora; m = soma(m, n)) if (!p.ok[m] && venceEm(p, m) < h) deve.push(m);
  let prox = p.desde; while (prox < agora) prox = soma(prox, n);
  while (p.ok[prox] || deve.includes(prox)) prox = soma(prox, n);
  return { agora, deve, prox, em: dias(venceEm(p, prox), h), atraso: deve.length ? dias(h, venceEm(p, deve[0])) : 0, paga: !deve.length && (!!p.ok[n > 1 ? soma(prox, -n) : agora] || jaPago(p, agora)) };
}
const tem = a => !!a?.pag && !a.exemplo;
const todos = () => S.alunos.filter(tem);
const venceTxt = (p, c) => c.em === 0 ? 'vence hoje' : c.em === 1 ? 'vence amanhã' : p.m && c.em <= 15 ? `vence em ${c.em} dias` : p.m || p.desde > c.agora ? `vence ${diaMes(venceEm(p, c.prox))}` : `vence dia ${venceEm(p, c.prox).getDate()}`;
const atrasoTxt = (p, c) => c.deve.length > 1 ? `${c.deve.length} ${p.m ? 'planos' : 'meses'} atrasados` : `${p.m ? 'Atrasado' : 'Atrasada'} há ${quantos(c.atraso, 'dia', 'dias')}`;
const emDia = (p, c) => c.paga && c.em > janela(p), pagaTxt = (p, c) => p.m || jaPago(p, c.agora) ? `Pago até ${diaMes(venceEm(p, c.prox))}` : 'Paga';
const estado = (p, c = conta(p)) => c.deve.length ? dado('alerta', atrasoTxt(p, c), 'ruim') : emDia(p, c) ? dado('visto', pagaTxt(p, c), 'bom') : dado('', `${dinheiro(p.v)} · ${venceTxt(p, c)}`, c.em <= janela(p) ? 'olho' : '');

// ---------- cobrar: abre o WhatsApp com o texto pronto. Quem envia é o personal
const linkCobrar = a => {
  const p = a.pag, c = conta(p), n = (a.cad?.zap || '').replace(/\D/g, ''), para = n.length >= 10 && n.length <= 13 ? `${n.length <= 11 ? '55' : ''}${n}` : '';
  const recado = p.m && !S.treinador?.marca?.msg?.p ? MU.recadoDe('p').replace('da mensalidade de', 'do seu plano de') : MU.recadoDe('p');
  const txt = MU.comNome(recado, MU.primeiro(a)).replace(/\{valor\}/g, () => dinheiro(p.v * Math.max(1, c.deve.length))).replace(/\{vence\}/g, () => diaMes(venceEm(p, c.deve[0] || c.prox)));
  return `https://wa.me/${para}?text=${encodeURIComponent(txt)}`;
};
const cobrou = id => { const t = S.cobrados?.[id]; return t && MU.distancia(t) < SEMANA ? t : 0; };
const botaoCobrar = (a, classe = 'contorno', icone = ic('zap')) => `<a class="${classe}" href="${linkCobrar(a)}" target="_blank" rel="noopener" data-a="cobrar" data-v="${a.id}" aria-label="Cobrar ${esc(a.nome)} pelo WhatsApp">${icone}Cobrar</a>`;
const cobrouTxt = t => `<small class="ja">${ic('visto')}Cobrou ${MU.quando(t)}</small>`;
acoes.cobrar = (id, b) => {
  S.cobrados = Object.fromEntries(Object.entries(S.cobrados || {}).filter(([k]) => alunoDe(k) && cobrou(k))); S.cobrados[id] = Date.now(); guardar();
  const t = b.closest('.cuidar, .deve')?.querySelector('.txt'); if (t) { t.querySelector('.ja')?.remove(); t.insertAdjacentHTML('beforeend', cobrouTxt(S.cobrados[id])); }
};

// ---------- anotar
function mudou() { guardar(); MU.nuvem.logo(0); desenhar(); }
// no máximo 36 meses guardados
function apara(p) {
  const ultimo = Object.keys(p.ok).concat(mesDe(Date.now())).sort().pop(), min = soma(ultimo, 1 - MESES);
  while (p.desde < min) p.desde = soma(p.desde, passo(p)); for (const m in p.ok) if (m < min) delete p.ok[m]; for (const m in p.pago) if (!p.ok[m]) delete p.pago[m];
}
function marcar(id, m, quando) {
  const a = alunoDe(id); if (!a?.pag) return;
  if (quando) { a.pag.ok[m] = quando; delete S.cobrados?.[id]; } else { delete a.pag.ok[m]; delete a.pag.pago?.[m]; }
  if (m < a.pag.desde) a.pag.desde = m;
  apara(a.pag); mudou();
}
const aReceber = (p, c) => c.deve[0] || ((p.m ? c.em <= 31 : c.prox <= soma(c.agora, 1)) ? c.prox : '');
const receberTxt = (p, m) => p.m ? Object.keys(p.ok).length ? 'Renovar' : 'Recebi o plano' : `Recebi ${nomeMes(m)}`;
acoes.recebi = id => {
  const a = alunoDe(id), m = a?.pag && aReceber(a.pag, conta(a.pag)); if (!m) return; marcar(id, m, Date.now());
  avisar(`Recebido: ${a.pag.m ? 'plano' : nomeMes(m)} de ${MU.primeiro(a) || a.nome}`, false, ['Desfazer', () => marcar(id, m, 0)]);
};

// ---------- a folha de um aluno
const valorDe = v => { let t = String(v).replace(/[^\d.,]/g, ''); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/\.\d{3}$/.test(t)) t = t.replace(/\./g, ''); const n = Math.round(Number(t) * 100); return t && n > 0 && n <= 10_000_000 ? n : 0; };
const campos = p => `<p class="rotulo">Plano</p><div class="escolhas" id="m-plano" role="group" aria-label="Plano">${[1, 3, 6, 12].map(n => `<button data-f="plano" data-v="${n}" aria-pressed="${n === passo(p)}">${quantos(n, 'mês', 'meses')}</button>`).join('')}</div><div class="dupla"><label class="campo">Valor (R$)<input id="m-valor" inputmode="decimal" autocomplete="off" maxlength="10" placeholder="150" value="${p ? String(p.v % 100 ? (p.v / 100).toFixed(2) : p.v / 100).replace('.', ',') : ''}"></label>
  <label class="campo">Dia do mês<input id="m-dia" inputmode="numeric" autocomplete="off" maxlength="2" placeholder="10" value="${p?.dia || ''}"></label></div><p id="m-erro" class="recado" role="alert"></p>`;
function lido() {
  const v = valorDe($('m-valor').value), dia = Number($('m-dia').value.trim()), ruim = !v ? 'm-valor' : !Number.isInteger(dia) || dia < 1 || dia > 31 ? 'm-dia' : '';
  $('m-erro').textContent = ruim === 'm-valor' ? 'Coloque o valor.' : ruim ? 'O dia vai de 1 a 31.' : ''; for (const i of ['m-valor', 'm-dia']) $(i).toggleAttribute('aria-invalid', i === ruim);
  const m = +$('m-plano').querySelector('[aria-pressed=true]').dataset.v;
  if (ruim) return $(ruim).focus(); return { v, dia, ...(m > 1 ? { m } : {}) };
}
const plano = v => { for (const b of $('m-plano').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === v); };
// mudou o valor ou o plano: o que já foi recebido fica com o valor e o tamanho que tinha
function troca(p, x) {
  const n = passo(x), mudouPlano = n !== passo(p);
  if (x.v !== p.v || mudouPlano) for (const m in p.ok) if (!p.pago?.[m]) (p.pago ??= {})[m] = [p.v, passo(p)];
  if (mudouPlano) { const c = conta(p); p.desde = c.deve[0] || c.prox; delete p.m; }
  Object.assign(p, x);
}
// os últimos recebimentos e o que falta. O que é de antes de uma troca de plano fica só para ler
const periodo = (p, m) => { const n = p.pago?.[m]?.[1] ?? passo(p); return maiuscula(nomeMes(m)) + (n > 1 ? ` a ${nomeMes(soma(m, n - 1))}` : ''); };
function meses(a) {
  const p = a.pag, l = [...new Set([...Object.keys(p.ok), ...conta(p).deve])].sort().reverse().slice(0, 6);
  return l.length ? `<ul class="lista meses">${l.map(m => `<li class="cuidar"><span class="linha"><span class="txt"><b>${periodo(p, m)}</b><small>${p.ok[m] ? dado('visto', `Recebido ${MU.quando(p.ok[m])}`, 'bom') : dado('alerta', 'Falta', 'ruim')}</small></span></span>${m < p.desde ? '' : `<button class="link" data-f="${p.ok[m] ? 'desfaz' : 'mes'}" data-v="${m}" aria-label="${p.ok[m] ? 'Desfazer' : 'Recebi'} ${nomeMes(m)}">${p.ok[m] ? 'Desfazer' : 'Recebi'}</button>`}</li>`).join('')}</ul>` : '';
}
const SO = (antes = '') => `<p class="nota so-voce">${ic('cadeado')}${antes}Só você vê</p>`;
function folhaDe(id) {
  const a = alunoDe(id); if (!a) return; const p = a.pag, deNovo = () => folhaDe(id);
  if (!p) return nova(a);
  const c = conta(p), m = aReceber(p, c);
  abrir('Mensalidade', `${SO()}<p class="mens-estado"><b>${esc(a.nome)}</b>${estado(p, c)}${c.deve.length || c.paga ? `<small class="nota">${dinheiro(p.v)} ${p.m ? `a cada ${p.m} meses` : `todo dia ${p.dia}`}</small>` : ''}</p>
    ${m ? `<button class="grande" data-f="mes" data-v="${m}">${ic('visto')}${receberTxt(p, m)}</button>` : ''}${emDia(p, c) ? '' : botaoCobrar(a, 'contorno com-icone')}${meses(a)}
    <details class="grupo"><summary><b>Plano, valor e dia</b>${ic('desce')}</summary>${campos(p)}<button class="contorno" data-f="salvar">Salvar</button></details>
    <button class="link so" data-f="texto">Mudar o texto</button><button class="link perigo so" data-f="parar">Parar de cobrar</button>`, {
    mes(mes) { marcar(id, mes, Date.now()); deNovo(); }, desfaz(mes) { marcar(id, mes, 0); deNovo(); }, plano,
    salvar() { const x = lido(); if (!x) return; troca(alunoDe(id).pag, x); mudou(); deNovo(); },
    texto() { acoes.editaRecado('p'); },
    parar() {
      const era = alunoDe(id).pag, poe = v => { const x = alunoDe(id); if (!x) return; x.pag = v; mudou(); };
      fechar(); poe(null); avisar('Parou de cobrar', false, ['Desfazer', () => poe(era)]);
    }
  });
}
// a primeira vez. Se o dia já passou neste mês, o personal escolhe se este mês ainda conta
function nova(a) {
  const h = zero(Date.now()), agora = mesDe(h), depois = soma(agora, 1); let escolhido = '';
  const passou = () => { const d = Number($('m-dia').value); return d >= 1 && d < h.getDate(); };
  const comeca = () => escolhido || (passou() ? depois : agora);
  const pinta = () => { $('m-comeca').hidden = !passou(); for (const b of $('m-comeca').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === comeca()); };
  abrir('Mensalidade', `${SO()}<p class="mens-estado"><b>${esc(a.nome)}</b></p>${campos()}
    <div id="m-comeca" hidden><p class="rotulo">Começa em</p><div class="escolhas" role="group" aria-label="Começa em">${[agora, depois].map(m => `<button data-f="mes" data-v="${m}">${maiuscula(nomeMes(m))}</button>`).join('')}</div></div>
    <button class="grande" data-f="salvar">Salvar</button>`, {
    mes(m) { escolhido = m; pinta(); }, plano,
    salvar() { const x = lido(); if (!x) return; alunoDe(a.id).pag = { ...x, desde: passou() ? comeca() : agora, ok: {} }; mudou(); folhaDe(a.id); }
  });
  $('m-dia').addEventListener('input', pinta);
}
acoes.mensalidade = folhaDe;

// ---------- a linha na página do aluno
const linhaDo = a => a.exemplo ? '' : `<ul class="lista"><li><button class="linha" data-a="mensalidade" data-v="${a.id}"><span class="foto">${ic('recibo')}</span><span class="txt"><b>Mensalidade</b><small>${a.pag ? estado(a.pag) : 'Só você vê'}</small></span></button></li></ul>`;

// ---------- a tela de todas
const pessoa = ({ a, c }) => { const m = aReceber(a.pag, c), p = a.pag; return `<li class="deve"><button class="linha" data-a="mensalidade" data-v="${a.id}">${MU.retrato('', a)}<span class="txt"><b>${esc(a.nome)}</b><small>${c.deve.length ? dado('', `${dinheiro(a.pag.v * c.deve.length)} · ${atrasoTxt(a.pag, c).toLowerCase()}`, 'ruim') : estado(a.pag, c)}</small>${cobrou(a.id) ? cobrouTxt(cobrou(a.id)) : ''}</span></button>
  <div class="dupla">${m ? `<button class="contorno" data-a="recebi" data-v="${a.id}" aria-label="${p.m ? receberTxt(p, m) : 'Recebi'} de ${esc(a.nome)}">${p.m ? receberTxt(p, m).replace(' o plano', '') : 'Recebi'}</button>` : ''}${botaoCobrar(a)}</div></li>`; };
const paga = ({ a, c }) => `<li><button class="linha" data-a="mensalidade" data-v="${a.id}">${MU.retrato('', a)}<span class="txt"><b>${esc(a.nome)}</b><small>${dado('visto', `${dinheiro(a.pag.v)} · ${pagaTxt(a.pag, c).toLowerCase()}`, 'bom')}</small></span></button></li>`;
// recebido: o que entrou neste mês. a receber: o que vence até o fim dele e ainda não veio, contando o atrasado
function somas() {
  const agora = mesDe(Date.now()); let veio = 0, falta = 0;
  for (const { pag: p } of todos()) { const c = conta(p); for (const m in p.ok) if (mesDe(p.ok[m]) === agora) veio += recebido(p, m); falta += p.v * (c.deve.length + (c.prox === agora ? 1 : 0)); }
  return { agora, veio, falta };
}
// o que entrou em cada mês (pela data do recebimento), de quem tem mensalidade
function anteriores(agora) {
  const t = {}; for (const { pag: p } of todos()) for (const m in p.ok) { const q = mesDe(p.ok[m]); t[q] = (t[q] || 0) + recebido(p, m); }
  const l = Object.keys(t).filter(m => m < agora).sort().reverse().slice(0, 12), ano = agora.slice(0, 4), total = Object.entries(t).reduce((s, [m, v]) => s + (m.startsWith(ano) ? v : 0), 0);
  return l.length || total ? `<details class="grupo"><summary><b>Total de ${ano}: ${dinheiro(total)}</b>${ic('desce')}</summary>${l.length ? `<ul class="valores">${l.map(m => `<li><span>${maiuscula(nomeMes(m))}</span><b class="num">${dinheiro(t[m])}</b></li>`).join('')}</ul>` : '<p class="nota">Nenhum mês anterior.</p>'}</details>` : '';
}
paginas.mensalidades = () => {
  const l = todos().map(a => ({ a, c: conta(a.pag) })), atrasadas = l.filter(x => x.c.deve.length).sort((x, y) => y.c.atraso - x.c.atraso);
  const pagas = l.filter(x => emDia(x.a.pag, x.c)), vencem = l.filter(x => !x.c.deve.length && !emDia(x.a.pag, x.c)).sort((x, y) => x.c.em - y.c.em), s = somas();
  const bloco = (nome, x, li) => x.length ? `<section class="bloco"><h2>${nome}</h2><ul class="lista">${x.map(li).join('')}</ul></section>` : '';
  return { titulo: 'Mensalidades', html: l.length ? `<section class="bloco">${SO(`${maiuscula(nomeMes(s.agora))}. `)}<div class="dupla somas"><p><small>Recebido</small><b class="num">${dinheiro(s.veio)}</b></p><p><small>A receber</small><b class="num">${dinheiro(s.falta)}</b></p></div>${anteriores(s.agora)}</section>
    ${bloco('Atrasadas', atrasadas, pessoa)}${bloco('Vencem logo', vencem, pessoa)}${bloco('Pagas', pagas, paga)}<section class="bloco"><button class="link so" data-a="editaRecado" data-v="p">Mudar o texto da cobrança</button></section>`
    : `<section class="bloco">${SO()}${vazio('recibo', 'Abra um aluno e toque em Mensalidade')}</section>` };
};
// a entrada na aba Alunos: só aparece quando alguém tem mensalidade
const entrada = () => {
  const l = todos(); if (!l.length) return ''; const n = l.filter(a => conta(a.pag).deve.length).length;
  return `<ul class="lista">${linha('mensalidades', `<span class="foto">${ic('recibo')}</span>`, 'Mensalidades', n ? dado('alerta', quantos(n, 'atrasada', 'atrasadas'), 'ruim') : '')}</ul>`;
};

// ---------- em Atenção: quem atrasou ou vence em até três dias (plano: quinze)
function motivo(a) {
  if (!tem(a)) return null; const c = conta(a.pag); if (!c.deve.length && c.em > janela(a.pag)) return null;
  return { q: 'mens', n: c.deve.length ? c.atraso : -c.em, txt: c.deve.length ? dado('recibo', atrasoTxt(a.pag, c), 'ruim') : dado('recibo', maiuscula(venceTxt(a.pag, c)), 'olho'), chamou: cobrou(a.id) };
}
// para a planilha: o valor e como ficou o mês escolhido
const noMes = (p, mes) => {
  const q = Object.keys(p.ok).find(m => m <= mes && mes < soma(m, p.pago?.[m]?.[1] ?? passo(p)));
  if (q) return [recebido(p, q), 'recebida'];
  if (mes < p.desde) return ['', ''];
  return [p.v, conta(p).deve.some(m => m <= mes && mes < soma(m, passo(p))) ? 'falta' : 'a receber'];
};
MU.cobranca = { noMes, conta, venceEm, linha: linhaDo, entrada, motivo, botao: a => botaoCobrar(a, 'contorno', ''), cobrouTxt, dinheiro, valorDe, somas, link: linkCobrar, folha: folhaDe };
}
