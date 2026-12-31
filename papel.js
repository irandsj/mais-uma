// Ficha e avaliação em PDF, feitos no próprio celular, com a marca do personal. Texto de verdade (Helvetica, que todo leitor já tem): nítido, dá para copiar e o arquivo fica pequeno
{
const { S, EX, fmt, iso, DIAS, itensDe, unDe, juntos, avisar } = MU;
const L = 595.28, A = 841.89, M = 34, W = L - 2 * M, FIM = A - 40; // folha A4 em pontos; o y daqui conta de cima para baixo

// ---------- a letra: largura de cada caractere (do 32 ao 126, em milésimos), para quebrar as linhas sem depender do celular
const larg = s => s.split(' ').map(Number);
const NORMAL = larg('278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584');
const FORTE = larg('278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584');
const FORA = { '–': [150, 556], '—': [151, 1000], '•': [149, 350], '…': [133, 1000], '‘': [145, 222], '’': [146, 222], '“': [147, 333], '”': [148, 333], '€': [128, 556] }, IGUAIS = { '×': 584, '·': 278, 'º': 365, 'ª': 370, '°': 400 };
// deixa só o que a letra do PDF sabe escrever (acentos ficam; emoji sai). Nome que já veio escapado para a tela volta a ser texto
const limpa = s => [...String(s ?? '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).normalize('NFC').replace(/−/g, '–').replace(/\s+/g, ' ')].map(c => {
  const n = c.charCodeAt(0); if (n >= 32 && n < 127 || n >= 160 && n < 256 || FORA[c]) return c; const d = c.normalize('NFD')[0]; return d.charCodeAt(0) < 127 && d !== c ? d : '';
}).join('').trim();
const largura = (s, tam, forte) => { const t = forte ? FORTE : NORMAL; let n = 0; for (const c of s) n += FORA[c]?.[1] || IGUAIS[c] || t[c.normalize('NFD').charCodeAt(0) - 32] || 556; return n * tam / 1000; };
const quebra = (txt, max, tam, forte) => {
  const linhas = []; let l = '';
  for (let p of limpa(txt).split(' ')) {
    const junta = l ? `${l} ${p}` : p; if (largura(junta, tam, forte) <= max) { l = junta; continue; } if (l) linhas.push(l);
    while (largura(p, tam, forte) > max && p.length > 1) { let k = p.length - 1; while (k > 1 && largura(p.slice(0, k), tam, forte) > max) k--; linhas.push(p.slice(0, k)); p = p.slice(k); } // palavra maior que a coluna
    l = p;
  }
  if (l) linhas.push(l); return linhas;
};

// ---------- o PDF, escrito à mão: cada letra do texto abaixo é um byte do arquivo
const n2 = v => +v.toFixed(2), rgb = h => [1, 3, 5].map(i => n2(parseInt(h.slice(i, i + 2), 16) / 255)).join(' ');
const bytes = s => [...s].map(c => String.fromCharCode(FORA[c]?.[0] || c.charCodeAt(0))).join('');
const preso = s => bytes(s).replace(/[\\()]/g, '\\$&');
const PRETO = '#141414', CINZA = '#55534f', RISCO = '#b9b7b1', FUNDO = '#efeeea';
function folhas() {
  const pags = []; let c;
  const d = {
    pags, nova() { pags.push(c = []); }, ir: i => { c = pags[i]; },
    ret(x, y, w, h, cor, borda) { c.push(cor ? `${rgb(cor)} rg ${n2(x)} ${n2(A - y - h)} ${n2(w)} ${n2(h)} re f` : `${rgb(borda)} RG .7 w ${n2(x)} ${n2(A - y - h)} ${n2(w)} ${n2(h)} re S`); },
    risco(x1, y, x2, cor = RISCO, g = .7) { c.push(`${rgb(cor)} RG ${g} w ${n2(x1)} ${n2(A - y)} m ${n2(x2)} ${n2(A - y)} l S`); },
    // y é a linha de base; alinha: 0 à esquerda, .5 no meio, 1 à direita
    txt(s, x, y, tam = 11, { forte, inclinada, cor = PRETO, alinha = 0 } = {}) { s = limpa(s); if (s) c.push(`BT /F${forte ? 2 : inclinada ? 3 : 1} ${tam} Tf ${rgb(cor)} rg ${n2(x - largura(s, tam, forte) * alinha)} ${n2(A - y)} Td (${preso(s)}) Tj ET`); },
    imagem(x, y, w, h) { c.push(`q ${n2(w)} 0 0 ${n2(h)} ${n2(x)} ${n2(A - y - h)} cm /Lg Do Q`); },
    arquivo(titulo, logo) {
      const obj = [], poe = s => obj.push(s), n = pags.length, primeira = logo ? 7 : 6, fonte = nome => `<< /Type /Font /Subtype /Type1 /BaseFont /${nome} /Encoding /WinAnsiEncoding >>`;
      poe('<< /Type /Catalog /Pages 2 0 R /Lang (pt-BR) >>');
      poe(`<< /Type /Pages /Count ${n} /Kids [${pags.map((_, i) => `${primeira + i * 2} 0 R`).join(' ')}] >>`);
      for (const f of ['Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique']) poe(fonte(f));
      if (logo) poe(`<< /Type /XObject /Subtype /Image /Width ${logo.w} /Height ${logo.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.dados.length} >>\nstream\n${logo.dados}\nendstream`);
      pags.forEach((p, i) => {
        const t = p.join('\n');
        poe(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${L} ${A}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >>${logo ? ' /XObject << /Lg 6 0 R >>' : ''} >> /Contents ${primeira + i * 2 + 1} 0 R >>`);
        poe(`<< /Length ${t.length} >>\nstream\n${t}\nendstream`);
      });
      poe(`<< /Title <FEFF${[...titulo].map(x => x.charCodeAt(0).toString(16).padStart(4, '0')).join('')}> /Producer (Mais Uma) >>`);
      let s = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const onde = obj.map((o, i) => { const p = s.length; s += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = s.length;
      s += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${onde.map(p => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${obj.length + 1} /Root 1 0 R /Info ${obj.length} 0 R >>\nstartxref\n${x}\n%%EOF\n`;
      return Uint8Array.from(s, l => l.charCodeAt(0));
    },
  };
  d.nova(); return d;
}

// ---------- a marca: nome, CREF, cor e logo de quem montou
const dono = () => (S.papel === 'personal' ? S.treinador : S.personal || S.treinador) || {};
// a logo vira JPEG sobre branco; se ela for quase toda clara (feita para fundo escuro), o fundo dela fica escuro
const prepara = url => !url ? null : new Promise(fim => {
  const img = new Image(); img.onerror = () => fim(null); img.onload = () => {
    const w = img.naturalWidth || 320, h = img.naturalHeight || 320, t = document.createElement('canvas'), c = t.getContext('2d', { willReadFrequently: true }); t.width = w; t.height = h; c.drawImage(img, 0, 0, w, h);
    const p = c.getImageData(0, 0, w, h).data; let soma = 0, cheios = 0, furos = 0;
    for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 40) furos++; else if (p[i + 3] > 200) { soma += .2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2]; cheios++; } }
    c.globalCompositeOperation = 'destination-over'; c.fillStyle = furos > p.length / 80 && cheios && soma / cheios > 200 ? '#1c1c1a' : '#ffffff'; c.fillRect(0, 0, w, h);
    fim({ w, h, dados: atob(t.toDataURL('image/jpeg', .92).split(',')[1]) });
  }; img.src = url;
});
async function marca() {
  const p = dono(), { valida, contraste, mistura, sobre, COR } = MU.marca, cor = valida(p.marca?.cor) ? p.marca.cor : COR;
  let traco = cor; for (let q = .08; q <= 1 && contraste(traco, '#ffffff') < 2.2; q += .08) traco = mistura(cor, '#000000', q); // cor clara demais some no papel
  return { nome: limpa(MU.marca.nome(p)) || 'Mais Uma', cref: limpa(p.cref), cor, sobre: sobre(cor), traco, logo: await prepara(p.marca?.logo) };
}
const logoEm = (d, m, x, y, lado) => { const k = Math.min(lado * 1.6 / m.logo.w, lado / m.logo.h), w = m.logo.w * k, h = m.logo.h * k; d.imagem(x, y + (lado - h) / 2, w, h); return w; };
// cabeçalho da primeira página: devolve onde o conteúdo começa
function topo(d, m, tipo, aluno, sub) {
  d.ret(0, 0, L, 12, m.traco); let x = M; if (m.logo) x += logoEm(d, m, M, 28, 46) + 12;
  const larguraNome = L - M - x - 175; let tam = 17; while (tam > 12 && largura(m.nome, tam, true) > larguraNome) tam--;
  const nomes = quebra(m.nome, larguraNome, tam, true).slice(0, 2), alto = nomes.length * (tam + 3) + (m.cref ? 14 : 0); let y = 28 + (46 - alto) / 2 + tam;
  for (const n of nomes) { d.txt(n, x, y, tam, { forte: true }); y += tam + 3; }
  if (m.cref) d.txt(`CREF ${m.cref}`, x, y, 10, { cor: CINZA });
  d.txt(tipo, L - M, 56, 15, { forte: true, alinha: 1 });
  d.risco(M, 86, L - M, m.traco, 2); y = 110;
  for (const n of quebra(aluno, W, 18, true)) { d.txt(n, M, y, 18, { forte: true }); y += 21; }
  if (sub) for (const n of quebra(sub, W, 11)) { d.txt(n, M, y - 3, 11, { cor: CINZA }); y += 14; }
  return y + 8;
}
// uma linha só: o que não couber vira reticências
const curta = (s, max, tam, forte) => { let l = limpa(s); if (largura(l, tam, forte) <= max) return l; while (l && largura(`${l}…`, tam, forte) > max) l = l.slice(0, -1); return `${l.trim()}…`; };
// cabeçalho curto das outras páginas
function topoCurto(d, m, tipo, aluno) {
  d.ret(0, 0, L, 8, m.traco); let x = M; if (m.logo) x += logoEm(d, m, M, 18, 22) + 8;
  const nome = curta(m.nome, 200, 11, true); d.txt(nome, x, 33, 11, { forte: true }); d.txt(curta(`${tipo} · ${aluno}`, L - M - x - largura(nome, 11, true) - 16, 10), L - M, 33, 10, { cor: CINZA, alinha: 1 });
  d.risco(M, 46, L - M, m.traco, 1); return 58;
}
// a folha vai andando: quando o pedaço não cabe inteiro, abre outra (e repete o título do que continua)
function andar(d, m, tipo, aluno, y) {
  const f = {
    y, cabe: h => f.y + h <= FIM,
    outra() { d.nova(); f.y = topoCurto(d, m, tipo, aluno); },
    fecha() { d.pags.forEach((_, i) => { d.ir(i); d.txt('feito no Mais Uma', L / 2, A - 20, 8, { cor: CINZA, alinha: .5 }); if (d.pags.length > 1) d.txt(`${i + 1} de ${d.pags.length}`, L - M, A - 20, 8, { cor: CINZA, alinha: 1 }); }); },
  };
  return f;
}
const titulo = (d, m, f, nome, sub) => {
  const l = quebra(nome, W - 20, 13.5, true), s = sub ? quebra(sub, W - 20, 10) : [], h = 10 + l.length * 16 + s.length * 12.5;
  d.ret(M, f.y, W, h, m.cor); let y = f.y + 17;
  for (const n of l) { d.txt(n, M + 10, y, 13.5, { forte: true, cor: m.sobre }); y += 16; }
  for (const n of s) { d.txt(n, M + 10, y - 2, 10, { cor: m.sobre }); y += 12.5; }
  f.y += h;
};
const alturaTitulo = (nome, sub) => 10 + quebra(nome, W - 20, 13.5, true).length * 16 + (sub ? quebra(sub, W - 20, 10).length * 12.5 : 0);
const dataTxt = t => new Date(typeof t === 'string' ? `${t}T12:00` : t).toLocaleDateString('pt-BR');

// ---------- a ficha
const COL = { nome: M + 28, vezes: M + 250, carga: M + 334, desc: M + 381, anota: M + 405 }, LARG_NOME = 174, ANOTA = L - M - COL.anota, CASAS = 3;
const tempo = s => !s ? '–' : s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60}` : ''}`;
const vezes = e => { const u = e.un ? ` ${unDe(e).um === 'minuto' ? 'min' : unDe(e).um === 'segundo' ? 's' : unDe(e).mais}` : ''; if (e.amrap || e.emom) return `${e.reps}${u || ' reps'}`; if (e.varia) return `${e.series} × ${e.varia.map(x => x[0]).join('/')}${u}`; return `${e.series} × ${e.falha ? 'até falhar' : `${e.ate ? `${e.reps}–${e.ate}` : e.reps}${u}`}`; };
const cargaDe = e => e.tipo === 'corpo' ? '–' : e.varia?.some(x => x[1] !== e.varia[0][1]) ? MU.cargaTxt(e, e.combinado) || 'livre' : e.combinado ? `${fmt(e.combinado)} kg` : 'livre';
function bloco(g, sozinho) { // um exercício, ou os alternados juntos: nunca são cortados no meio
  const linhas = g.map(e => { const nome = quebra(e.nome, LARG_NOME, 11.5, true), mais = [e.varia?.some(x => x[1] !== e.varia[0][1]) && `Cargas por série: ${e.varia.map(x => x[1] ? `${fmt(x[1])} kg` : 'livre').join(', ')}`, e.drop && 'Drop-set na última', e.cadencia && `Cadência ${e.cadencia}`, g.length > 1 && e.pausa && `Troca: ${tempo(e.pausa)}`, e.nota && `Recado: ${e.nota}`].filter(Boolean), nota = mais.flatMap(t => quebra(t, COL.anota - COL.nome - 8, 10)), vz = quebra(vezes(e), 76, 11, true); return { e, nome, nota, vz, h: Math.max(34, 12 + Math.max(nome.length, vz.length) * 13.5 + nota.length * 12.5) }; });
  return { linhas, sozinho, h: linhas.reduce((s, l) => s + l.h, sozinho ? 0 : 18) };
}
function desenhaBloco(d, f, b, num) {
  const comeco = f.y;
  if (!b.sozinho) { d.txt(b.linhas[0].e.amrap ? `Circuito: máximo de voltas em ${b.linhas[0].e.amrap} minutos.` : b.linhas[0].e.emom ? `Circuito: a cada minuto, por ${b.linhas[0].e.emom} minutos.` : MU.circuito(b.linhas.map(l => l.e)) ? `Circuito: ${b.linhas[0].e.series} voltas. Descanso de ${tempo(b.linhas[b.linhas.length - 1].e.descanso)} no fim de cada uma.` : `Alternados: um atrás do outro. Descanso de ${tempo(b.linhas[b.linhas.length - 1].e.descanso)} só no fim da volta.`, COL.nome, f.y + 13, 9.5, { forte: true }); f.y += 18; }
  b.linhas.forEach(({ e, nome, nota, vz, h }, k) => {
    d.txt(`${num}${b.sozinho ? '' : 'abcdefghijkl'[k] || ''}`, M + 2, f.y + 17, 10.5, { forte: true, cor: CINZA });
    let y = f.y + 17; for (const n of nome) { d.txt(n, COL.nome, y, 11.5, { forte: true }); y += 13.5; }
    let yn = f.y + 17 + Math.max(nome.length, vz.length) * 13.5 - 1; for (const n of nota) { d.txt(n, COL.nome, yn, 10, { inclinada: true }); yn += 12.5; }
    y = f.y + 17; for (const n of vz) { d.txt(n, COL.vezes, y, 11, { forte: true, alinha: .5 }); y += 13.5; }
    d.txt(cargaDe(e), COL.carga, f.y + 17, 10.5, { alinha: .5 }); d.txt(b.sozinho ? tempo(e.descanso) : '', COL.desc, f.y + 17, 10, { alinha: .5 });
    for (let i = 0; i < CASAS; i++) d.ret(COL.anota + i * ANOTA / CASAS + 2, f.y + 5, ANOTA / CASAS - 4, 23, null, '#8f8d88');
    f.y += h; if (k < b.linhas.length - 1) d.risco(COL.nome, f.y, L - M);
  });
  if (!b.sozinho) d.ret(M + 23, comeco + 5, 2, f.y - comeco - 9, PRETO);
  d.risco(M, f.y, L - M, '#8f8d88');
}
const colunas = (d, f) => { const o = { forte: true, cor: CINZA, alinha: .5 }; d.txt('EXERCÍCIO', COL.nome, f.y + 12, 8, { forte: true, cor: CINZA }); d.txt('SÉRIES', COL.vezes, f.y + 12, 8, o); d.txt('CARGA', COL.carga, f.y + 12, 8, o); d.txt('PAUSA', COL.desc, f.y + 12, 8, o); d.txt('ANOTE A CARGA', COL.anota + ANOTA / 2, f.y + 12, 8, o); f.y += 17; d.risco(M, f.y, L - M, PRETO, 1); };

async function montarFicha(a) {
  const m = await marca(), d = folhas(), nome = limpa(a.nome) || 'Aluno';
  const periodo = a.desde && a.ate ? `De ${dataTxt(a.desde)} a ${dataTxt(a.ate)}` : a.ate ? `Até ${dataTxt(a.ate)}` : a.desde ? `Desde ${dataTxt(a.desde)}` : '';
  const f = andar(d, m, 'Ficha de treino', nome, topo(d, m, 'Ficha de treino', nome, periodo));
  const diasDe = t => [1, 2, 3, 4, 5, 6, 0].filter(i => a.agenda?.[i] === t.id);
  const ordem = t => { const i = [1, 2, 3, 4, 5, 6, 0].findIndex(i => a.agenda?.[i] === t.id); return i < 0 ? t.grupo === 'extra' ? 9 : 8 : i; };
  for (const t of [...a.treinos || []].sort((x, y) => ordem(x) - ordem(y))) {
    const dias = diasDe(t), sub = dias.length ? juntos(dias.map((i, k) => k ? DIAS[i].toLowerCase() : DIAS[i])) : t.grupo === 'extra' ? 'Extra' : 'Sem dia marcado';
    const itens = t.etapas ? [] : itensDe(t).filter(e => EX[e.id]), blocos = [...new Set(itens.map(e => e.junto))].map(g => bloco(itens.filter(e => e.junto === g), g.length < 2));
    const etapas = (t.etapas || []).map(([n, min]) => ({ n: quebra(n, W - 110, 11.5, true), min })), alturas = t.etapas ? etapas.map(e => 14 + e.n.length * 13.5) : blocos.map(b => b.h);
    if (!alturas.length) continue;
    const cab = alturaTitulo(t.nome, sub) + (t.etapas ? 0 : 18), tudo = cab + alturas.reduce((s, h) => s + h, 0);
    // o treino que cabe numa folha não fica partido à toa: se sobrou pouco nesta, começa na outra
    if (!f.cabe(cab + alturas[0]) || !f.cabe(tudo) && tudo <= FIM - 60 && FIM - f.y < (FIM - 60) * .45) f.outra();
    const cabeca = nomeT => { titulo(d, m, f, nomeT, sub); if (!t.etapas) colunas(d, f); };
    cabeca(t.nome);
    let num = 1;
    alturas.forEach((h, i) => {
      if (!f.cabe(h)) { f.outra(); cabeca(`${limpa(t.nome)} (continuação)`); }
      if (!t.etapas) return desenhaBloco(d, f, blocos[i], num++);
      d.txt(`${i + 1}`, M + 2, f.y + 18, 10.5, { forte: true, cor: CINZA }); etapas[i].n.forEach((n, k) => d.txt(n, COL.nome, f.y + 18 + k * 13.5, 11.5, { forte: true })); d.txt(`${etapas[i].min} min`, L - M - 6, f.y + 18, 11.5, { alinha: 1 }); f.y += h; d.risco(M, f.y, L - M, '#8f8d88');
    });
    f.y += 16;
  }
  f.fecha();
  return new File([d.arquivo(`Ficha de ${nome}`, m.logo)], nomeArquivo('ficha', nome, Date.now()), { type: 'application/pdf' });
}

// ---------- a avaliação física, com a anterior do lado quando existe
const um = v => Math.round(v * 10) / 10;
async function montarAvaliacao(a, x, com) { // com: a outra data, quando é a comparação de duas
  const { FITA, DOBRAS, BALANCA, analisar } = MU.contas, m = await marca(), d = folhas(), nome = limpa(a.nome) || 'Aluno';
  const cad = (S.papel === 'aluno' ? MU.cad.meu() : MU.cad.deUm(a)) || {}, antes = com || [...a.avs || []].sort((p, q) => p.data - q.data).filter(q => q.data < x.data).pop(), tipo = com ? 'Comparação' : 'Avaliação física', r = analisar(x, cad), q = antes && analisar(antes, cad);
  const sub = com ? `De ${dataTxt(com.data)} a ${dataTxt(x.data)}` : [`Avaliação de ${dataTxt(x.data)}`, antes && `comparada com ${dataTxt(antes.data)}`].filter(Boolean).join(', ');
  const f = andar(d, m, tipo, nome, topo(d, m, tipo, nome, sub));
  const dados = [r.anos && `${r.anos} anos`, r.altura && `${fmt(r.altura, 1)} cm de altura`, x.ritmo != null && MU.contas.RITMO[x.ritmo]?.[0]].filter(Boolean).join(' · '); if (dados) { d.txt(dados, M, f.y + 4, 10.5); f.y += 18; }
  const C = { antes: M + 322, agora: M + 418, dif: L - M - 6 };
  // uma linha: nome, antes, agora e a diferença. Sem avaliação anterior, só o valor
  const linha = (n, v, o, { un = '', casas = 1, dif = un, nota = '' } = {}) => v || com && o ? { n, nota, v: v ? `${fmt(v, casas)}${un}` : '–', o: o ? `${fmt(o, casas)}${un}` : '–', d: v && o ? (z => z ? `${z > 0 ? '+' : '–'}${fmt(Math.abs(z), casas)}${dif}` : 'igual')(Math.round((v - o) * 10 ** casas) / 10 ** casas) : '–' } : null;
  const texto = (n, v, o = '', nota = '') => ({ n, v, o: o || '–', d: '', nota });
  const secao = (nomeS, lista) => {
    const l = lista.filter(Boolean).map(i => ({ ...i, ns: quebra(i.n, antes ? 215 : 300, 11), notas: i.nota ? quebra(i.nota, antes ? 215 : 300, 9) : [] })).map(i => ({ ...i, h: 9 + i.ns.length * 13 + i.notas.length * 11 }));
    if (!l.length) return;
    const cab = nomeS2 => {
      d.ret(M, f.y, 4, 15, m.traco); d.txt(nomeS2, M + 11, f.y + 12, 13, { forte: true });
      if (antes) { const o = { forte: true, cor: CINZA, alinha: 1 }; d.txt('ANTES', C.antes, f.y + 12, 8, o); d.txt('AGORA', C.agora, f.y + 12, 8, o); d.txt('DIFERENÇA', C.dif, f.y + 12, 8, o); }
      f.y += 20; d.risco(M, f.y, L - M, PRETO, 1);
    };
    const tudo = l.reduce((s, i) => s + i.h, 20); if (!f.cabe(tudo <= FIM - 60 ? tudo : 20 + l[0].h)) f.outra();
    cab(nomeS);
    for (const i of l) {
      if (!f.cabe(i.h)) { f.outra(); cab(`${nomeS} (continuação)`); }
      i.ns.forEach((n, k) => d.txt(n, M + 6, f.y + 15 + k * 13, 11)); i.notas.forEach((n, k) => d.txt(n, M + 6, f.y + 15 + i.ns.length * 13 + k * 11 - 2, 9, { cor: CINZA }));
      if (antes) { d.txt(i.o, C.antes, f.y + 15, 11, { cor: CINZA, alinha: 1 }); d.txt(i.v, C.agora, f.y + 15, 11, { forte: true, alinha: 1 }); d.txt(i.d, C.dif, f.y + 15, 11, { alinha: 1 }); }
      else d.txt(i.v, C.dif, f.y + 15, 11, { forte: true, alinha: 1 });
      f.y += i.h; d.risco(M, f.y, L - M);
    }
    f.y += 18;
  };
  // a gordura só se compara com a do mesmo método
  // na comparação de duas datas, se a outra não tem o método desta, vale o que as duas têm (igual à tela)
  const de = (a, n) => a?.metodos.find(k => k[0] === n)?.[1] || 0, comum = com && !de(q, r.metodo) ? [...r.metodos, ...q.metodos].map(k => k[0]).find(n => de(r, n) && de(q, n)) : '';
  const gordura = comum ? de(r, comum) : r.gordura, gAntes = q && r.metodo ? de(q, comum || r.metodo) : 0;
  secao('Composição corporal', [
    linha('Peso', x.peso, antes?.peso, { un: ' kg' }),
    linha('Gordura', gordura, gAntes, { un: '%', dif: ' pontos', nota: comum ? `por ${comum.toLowerCase()}: o que as duas têm` : [r.gorduraTxt?.[0], `por ${r.metodo?.toLowerCase()}`].filter(Boolean).join(', ') }),
    r.gordura && linha('Massa magra', comum && x.peso ? x.peso * (1 - gordura / 100) : r.magra, gAntes && antes.peso ? antes.peso * (1 - gAntes / 100) : 0, { un: ' kg' }),
    r.gordura && linha('Massa gorda', comum && x.peso ? x.peso * gordura / 100 : r.gorda, gAntes && antes.peso ? antes.peso * gAntes / 100 : 0, { un: ' kg' }),
    linha('IMC', r.imc, q?.imc, { nota: r.imcTxt?.[0] }),
    r.pesoBom && texto('Peso ideal pelo IMC', `${fmt(r.pesoBom[0], 0)} a ${fmt(r.pesoBom[1], 0)} kg`),
    r.pesoMeta && texto(`Peso com ${fmt(x.meta)}% de gordura`, `${fmt(r.pesoMeta, 1)} kg`),
    linha('Massa magra pela altura (FFMI)', r.ffmi, q?.ffmi),
  ]);
  secao('Medidas', [...Object.entries(FITA).map(([k, n]) => linha(n, x.fita?.[k], antes?.fita?.[k], { un: ' cm' })), linha('Músculo do braço', r.musculoBraco && um(r.musculoBraco), q?.musculoBraco && um(q.musculoBraco), { un: ' cm' })]);
  secao('Dobras', Object.entries(DOBRAS).map(([k, n]) => linha(n, x.dobras?.[k], antes?.dobras?.[k], { un: ' mm' })));
  secao('Coração em repouso', [(x.pressao || com?.pressao) && texto('Pressão', x.pressao || '–', antes?.pressao), linha('Batimentos', x.bpm, antes?.bpm, { un: ' bpm', casas: 0 })]);
  secao('Balança de bioimpedância', Object.entries(BALANCA).map(([k, [n, un]]) => linha(n, x.balanca?.[k], antes?.balanca?.[k], un === 'nível' ? {} : un === '%' ? { un, dif: ' pontos' } : { un: ` ${un}`, casas: un === 'kcal' || un === 'anos' ? 0 : 1 })));
  secao('Gordura na cintura e energia', [
    linha('Cintura dividida pelo quadril', r.rcq, q?.rcq, { casas: 2, nota: r.rcqTxt?.[0] }),
    linha('Cintura dividida pela altura', r.rce, q?.rce, { casas: 2, nota: r.rceTxt?.[0] }),
    linha('Gasto em repouso por dia', r.tmb, q?.tmb, { un: ' kcal', casas: 0 }),
    linha('Gasto com a rotina por dia', r.gasto, q?.gasto, { un: ' kcal', casas: 0 }),
  ]);
  secao('Gordura em cada método', r.metodos.length > 1 ? r.metodos.map(([n, v]) => linha(n, v, q?.metodos.find(k => k[0] === n)?.[1], { un: '%', dif: ' pontos' })) : []);
  // o recado do personal vai junto; a análise da IA não, que é só dele
  if (x.txt && !com) { const l = String(x.txt).split('\n').flatMap(p => quebra(p, W - 12, 11)); if (!f.cabe(20 + Math.min(l.length, 6) * 15)) f.outra(); d.ret(M, f.y, 4, 15, m.traco); d.txt('Recado', M + 11, f.y + 12, 13, { forte: true }); f.y += 24; for (const n of l) { if (!f.cabe(15)) f.outra(); d.txt(n, M + 6, f.y + 11, 11); f.y += 15; } f.y += 10; }
  if (!f.cabe(14)) f.outra(); d.txt('São estimativas, não diagnóstico.', M, f.y + 8, 9, { cor: CINZA });
  f.fecha();
  return new File([d.arquivo(`${com ? 'Comparação' : 'Avaliação'} de ${nome}`, m.logo)], nomeArquivo(com ? 'comparacao' : 'avaliacao', nome, x.data), { type: 'application/pdf' });
}
const nomeArquivo = (tipo, nome, t) => `${tipo}-${nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30)}-${iso(t)}.pdf`;

// ---------- sair daqui: o mesmo caminho da imagem do treino (postar.js)
const emTexto = f => new Promise(r => { const l = new FileReader(); l.onload = () => r(l.result.split(',')[1]); l.readAsDataURL(f); });
const baixa = f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
const salvo = f => `Salvo em Downloads: ${f.name}`; // só vale para o que foi baixado pelo navegador; no Android abre o compartilhar, sem aviso
// linhas de textos viram .csv com ; e a marca de UTF-8 na frente, que é como o Excel em português abre certo
const emCsv = (nome, linhas, t, tipo = 'avaliacoes') => new File(['\uFEFF' + linhas.map(l => l.map(v => /[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v).join(';')).join('\r\n')], nomeArquivo(tipo, limpa(nome) || 'Aluno', t).replace(/pdf$/, 'csv'), { type: 'text/csv' });
async function entrega(f) {
  // dentro do APK não dá para baixar por link: abre o compartilhar do Android (WhatsApp, Drive, imprimir)
  if (window.Aparelho) { if (!window.Aparelho.imagem?.(await emTexto(f), f.name, f.type, true)) avisar(f.type === 'text/csv' ? 'Atualize o app para mandar a planilha' : 'Atualize o app para mandar o PDF', true); return; }
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (x) { if (x.name !== 'AbortError') { baixa(f); avisar(salvo(f), true); } } return; }
  baixa(f); avisar(salvo(f), true);
}
let fazendo = false; // dois toques seguidos não fazem dois arquivos
const sai = async monta => { if (fazendo) return; fazendo = true; try { await entrega(await monta()); } catch (x) { console.error(x); avisar('Não deu para fazer o PDF', true); } finally { fazendo = false; } };
// avaliacao: o objeto de aluno.avs ou a data dele
MU.papel = {
  ficha: a => sai(() => montarFicha(a)),
  avaliacao: (a, x) => sai(() => montarAvaliacao(a, typeof x === 'object' ? x : a.avs.find(q => q.data === +x))),
  comparacao: (a, x, y) => sai(() => montarAvaliacao(a, y, x)),
  planilha: (nome, linhas, t, tipo) => sai(async () => emCsv(nome, linhas, t, tipo)),
  montar: { ficha: montarFicha, avaliacao: montarAvaliacao, planilha: emCsv },
};

// ---------- planilha do mês: uma linha por aluno, com treinos e mensalidade. Sem senha, sem saúde e sem o aluno de exemplo
const celula = v => { const t = String(v ?? '').replace(/[\r\n\t]+/g, ' ').trim(); return /^[=+\-@]/.test(t) ? `'${t}` : t; }; // o Excel não pode ler como conta
const numero = n => n ? String(Math.round(n * 10) / 10).replace('.', ',') : '0';
const mesTxt = m => new Date(`${m}-15T12:00`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
const anota = d => (d?.historico || []).filter(h => !h.exemplo);
// os treinos do aluno: o que está neste celular mais o que o servidor tem, até o começo do mês escolhido
async function treinosDe(a, inicio, fim) {
  const l = new Map(); let ultimo = 0;
  const junta = h => { if (h.aviso) return; l.set(h.data, h); ultimo = Math.max(ultimo, h.data); };
  anota(a.id === S.aluno ? S : S.guardados[a.id]).forEach(junta);
  if (!MU.acompanhar.noServidor(a)) return { l: [...l.values()], ultimo };
  const pagina = async antes => {
    const r = await MU.nuvem.pede('feitos', { chave: S.nuvem.chave, id: a.id, ...(antes ? { antes } : {}) }, 20000);
    if (r.erro) throw r;
    const t = r.feitos.map(([d, x]) => MU.registros.lerRegistro('t', d, x)); t.forEach(junta); return { t, mais: r.mais };
  };
  let p = await pagina(); // a primeira diz quando foi o último treino
  if (fim <= Date.now() && p.mais && p.t[p.t.length - 1].data >= fim) p = await pagina(fim);
  for (let i = 0; i < 20 && p.mais && p.t.length && p.t[p.t.length - 1].data >= inicio; i++) p = await pagina(p.t[p.t.length - 1].data);
  return { l: [...l.values()], ultimo };
}
// os dias marcados na ficha que ele recebeu, dentro do período dela e até hoje
function marcados(a, inicio, fim) {
  const agenda = a.mandada?.agenda || a.agenda || {}; let n = 0;
  for (let d = new Date(inicio); +d < fim && +d <= Date.now(); d.setDate(d.getDate() + 1))
    if (agenda[d.getDay()] && !(a.desde && iso(d) < a.desde) && !(a.ate && iso(d) > a.ate)) n++;
  return n;
}
async function linhaDoMes(a, mes) {
  const [ano, m] = mes.split('-').map(Number), inicio = +new Date(ano, m - 1, 1), fim = +new Date(ano, m, 1);
  const { l, ultimo } = await treinosDe(a, inicio, fim), doMes = l.filter(h => h.data >= inicio && h.data < fim);
  const [valor, situacao] = a.pag ? MU.cobranca.noMes(a.pag, mes) : ['', ''];
  return [a.nome, new Set(doMes.map(h => iso(h.data))).size, marcados(a, inicio, fim), ultimo ? new Date(ultimo).toLocaleDateString('pt-BR') : '',
    doMes.reduce((s, h) => s + (h.min || 0), 0), numero(doMes.reduce((s, h) => s + MU.contasDe(h).kg, 0)),
    numero(doMes.reduce((s, h) => s + (/^atv-/.test(h.id) ? +(/, ([\d.,]+) km$/.exec(h.nome || '')?.[1] || '0').replace(/\./g, '').replace(',', '.') : 0), 0)),
    valor ? (valor / 100).toFixed(2).replace('.', ',') : '', situacao];
}
const CABECA = ['Nome', 'Dias que treinou', 'Dias marcados', 'Último treino', 'Minutos', 'Quilos', 'Km', 'Mensalidade (R$)', 'Situação'];
let montando = false;
async function planilhaDoMes(mes, botao) {
  if (montando) return; montando = true; botao.disabled = true;
  const aviso = document.getElementById('pl-erro'), alunos = S.alunos.filter(a => !a.exemplo).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  try {
    const linhas = [CABECA];
    for (const [i, a] of alunos.entries()) { aviso.textContent = `Juntando ${i + 1} de ${alunos.length}…`; linhas.push((await linhaDoMes(a, mes)).map(celula)); }
    if (!aviso.isConnected) return; // fechou a folha
    MU.fechar(); MU.papel.planilha(mesTxt(mes), linhas, Date.now(), 'planilha');
  } catch (x) {
    console.warn(x); aviso.textContent = x?.erro === 'espere' ? 'Muitas tentativas. Espere um pouco.' : 'Sem resposta agora. Tente de novo.';
  } finally { montando = false; botao.disabled = false; }
}
MU.planilhaMes = { montar: linhaDoMes, celula };
MU.acoes.planilhaMes = () => {
  const d = new Date(); d.setDate(1);
  const meses = Array.from({ length: 6 }, () => { const m = iso(d).slice(0, 7); d.setMonth(d.getMonth() - 1); return m; });
  MU.abrir('Planilha do mês', `<p class="nota">Uma linha por aluno. Abre no Excel.</p><div class="escolhas" role="group" aria-label="Mês">${meses.map(m => `<button data-f="mes" data-v="${m}">${mesTxt(m).replace(` de ${new Date().getFullYear()}`, '').replace(/^./, c => c.toUpperCase())}</button>`).join('')}</div><p id="pl-erro" class="recado" role="status"></p>`, { mes: planilhaDoMes });
};
}
