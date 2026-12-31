// Cadastrar vários de uma vez: o personal cola a lista (ou escolhe o .csv da planilha), vê o que o app entendeu e cadastra todos.
// A lista é lida só aqui no celular.
{
const { S, $, esc, ic, iso, paginas, acoes, mudou, avisar, desenhar, guardar, ir, quantos } = MU;
const MAXIMO = 500; // o mesmo limite do servidor

// ---------- entender a lista
// separa uma linha de planilha, respeitando o que vem entre aspas. "sep" é o primeiro separador que a lista usa: tab, ; ou ,
function campos(linha, sep) {
  const l = ['']; let aspas = false;
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (c === '"' && (aspas || !l[l.length - 1].trim())) { if (aspas && linha[i + 1] === '"') { l[l.length - 1] += '"'; i++; } else aspas = !aspas; }
    else if (!aspas && sep.includes(c)) l.push(''); else l[l.length - 1] += c;
  }
  return l.map(x => x.trim()).filter((x, i, t) => x || t.length > 1);
}
const simples = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
const EMAIL = /[^\s@<>()",;]+@[^\s@<>()",;]+\.[^\s@<>()",;.]+/, FONE = /\+?\(?\d[\d ().\u2010-\u2015-]{6,}\d/;
const DATA = /(?<![\d\/.-])(?:(\d{4})-(\d\d?)-(\d\d?)|(\d\d?)([\/.-])(\d\d?)\5(\d{4}|\d\d))(?![\d\/.-])/g;
const digitos = t => t.replace(/\D/g, '').replace(/^0+/, '').replace(/^55(?=\d{10,11}$)/, '');
// uma data que existe, já no formato do cadastro (ano-mês-dia). Fora da coluna de nascimento, só vale a de quem tem 10 anos ou mais: o resto é matrícula ou vencimento
function nascimento(m, naColuna) {
  let [a, mes, d] = m[1] ? [+m[1], +m[2], +m[3]] : [+m[7], +m[6], +m[4]]; if (a < 100) a += a > new Date().getFullYear() % 100 ? 1900 : 2000;
  const t = new Date(a, mes - 1, d, 12), idade = new Date().getFullYear() - a;
  return t.getDate() === d && t.getMonth() === mes - 1 && a > 1900 && t < new Date() && (naColuna || idade >= 10) ? iso(t) : '';
}
// a primeira linha é o cabeçalho da planilha? então ele diz qual coluna é qual
function cabecalho(c) {
  const n = c.map(simples), acha = (...res) => { for (const re of res) { const i = n.findIndex(x => re.test(x)); if (i >= 0) return i; } return -1; };
  const nome = acha(/^(nome|nome completo|aluno|aluna|cliente)( ?\(a\))?( do aluno)?$/, /^nome( completo| do )/), sobre = acha(/^sobrenome$/), fone = acha(/^(telefone|celular|whats ?app|whats|zap|fone)\b/, /^contato$/), email = acha(/^e-?mail\b/), nasc = acha(/nascimento|^nasc\b|anivers/), ficha = acha(/^(nome da )?(ficha|treino)$/);
  return !c.some(x => EMAIL.test(x) || /\d{8}/.test(digitos(x))) && (nome >= 0 || fone >= 0 || email >= 0) ? { nome, sobre, fone, email, nasc, ficha, todas: c } : null;
}
// cada linha diz como se separa: tab, ; ou , (nessa ordem). Sem nenhum, um traço ou barra entre espaços separa
function partes(linha) {
  if (/^"[^"]*"$/.test(linha.trim())) linha = linha.trim().slice(1, -1); // a linha inteira entre aspas
  linha = linha.replace(/^\s*(?:\d{1,3}\s*[.)º°-]|[•*·-])\s*(?=\p{L})/u, ''); // a numeração ou o marcador da lista
  const fora = linha.replace(/"[^"]*"/g, ''), sep = fora.includes('\t') ? '\t' : fora.includes(';') ? ';' : ',', c = campos(linha, sep);
  return c.length === 1 && (FONE.test(linha) || EMAIL.test(linha)) ? c[0].split(/\s+[-–—|]\s+/) : c;
}
function ler(texto) {
  const linhas = texto.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/);
  const gente = [], semNome = [], deFora = new Set(); let cab = null, comecou = false;
  linhas.forEach((linha, i) => {
    if (!linha.trim()) return; const c = partes(linha); if (!c.some(Boolean)) return;
    if (!comecou) { comecou = true; const l = campos(linha, linha.includes('\t') ? '\t' : linha.includes(';') ? ';' : ','); if (cab = cabecalho(l)) return; }
    let email = '', zap = '', nasc = '', curto = false; const nomes = [], sobrou = [];
    c.forEach((campo, k) => {
      let t = campo, usou = false; const e = t.match(EMAIL); if (e) { email ||= e[0].slice(0, 120); t = t.replace(e[0], ' '); usou = true; }
      const naColuna = cab?.nasc === k; // as datas saem antes: 1985-07-01 parece telefone
      t = t.replace(DATA, (...m) => { const d = (!cab || cab.nasc < 0 || naColuna) && !nasc ? nascimento(m, naColuna) : ''; if (d) { nasc = d; usou = true; } else sobrou.push(m[0]); return ' '; });
      const f = !/^\d{3}\.\d{3}\.\d{3}-\d\d$/.test(t.trim()) && (!cab || cab.fone < 0 || cab.fone === k) && t.match(FONE); // um CPF não é telefone
      if (f) { const n = digitos(f[0]); if (n.length >= 10 && n.length <= 13) { zap ||= n; t = t.replace(f[0], ' '); usou = true; } else if (n.length >= 8) { curto = true; t = t.replace(f[0], ' '); usou = true; } }
      t = t.replace(/[<>()"]/g, ' ').replace(/\s+/g, ' ').replace(/^[\s\-–—:|,]+|[\s\-–—:|,]+$/g, '');
      if (/\p{L}/u.test(t)) nomes[k] = t; else if (!usou && t) sobrou.push(t);
    });
    const quem = cab && cab.nome >= 0 ? cab.nome : nomes.findIndex(Boolean);
    const nome = [nomes[quem], cab?.sobre >= 0 ? nomes[cab.sobre] : ''].filter(Boolean).join(' ').slice(0, 80).trim();
    if (cab) c.forEach((v, k) => { if (v && ![cab.nome, cab.sobre, cab.fone, cab.email, cab.nasc, cab.ficha].includes(k)) deFora.add(cab.todas[k] || v); });
    else for (const v of [...nomes.filter((v, k) => v && k !== quem), ...sobrou]) deFora.add(v);
    if (nome) gente.push({ nome, zap, email, nasc, curto: curto && !zap, ficha: cab?.ficha >= 0 ? (c[cab.ficha] || '').slice(0, 40) : '' }); else semNome.push(i + 1);
  });
  return { gente, semNome, deFora: [...deFora], cab: !!cab };
}
// repetido: o mesmo telefone, o mesmo e-mail ou o mesmo nome (a não ser que os telefones sejam diferentes)
const igual = (a, b) => a.zap && a.zap === b.zap || a.email && a.email === b.email || a.nome === b.nome && !(a.zap && b.zap);
const chave = p => ({ nome: simples(p.nome), zap: digitos(p.zap || ''), email: (p.email || '').toLowerCase() });
function analisa(texto, repetidos) {
  const { gente, semNome, deFora, cab } = ler(texto), meus = S.alunos.filter(a => !a.exemplo), ja = meus.map(a => chave({ nome: a.nome, zap: a.cad?.zap, email: a.cad?.email })), vistos = [];
  let vagas = Math.max(0, MAXIMO - meus.length), rep = 0, sobra = 0;
  for (const p of gente) {
    const k = chave(p); p.estado = ja.some(x => igual(x, k)) ? 'Já cadastrado' : vistos.some(x => igual(x, k)) ? 'Repetido na lista' : ''; vistos.push(k); if (p.estado) rep++;
    p.vai = !p.estado || repetidos; if (p.vai && !vagas) { p.vai = false; p.estado = 'Passou de 500 alunos'; sobra++; } else if (p.vai) vagas--;
  }
  return { gente, semNome, deFora, cab, rep, sobra, vao: gente.filter(p => p.vai) };
}

// ---------- a tela
// antes de criar: quantos vieram com cada coisa e o que ficou de fora
const tabela = ({ gente, deFora, cab }) => { const n = k => gente.filter(p => p[k]).length, linha = (nome, v) => `<tr><th scope="row">${nome}</th><td>${v}</td></tr>`;
  return `<table class="im-tab">${linha('Nome', gente.length)}${linha('Telefone', n('zap'))}${linha('E-mail', n('email'))}${linha('Nascimento', n('nasc'))}${deFora.length ? linha(cab ? 'Colunas de fora' : 'De fora', esc(deFora.slice(0, 5).join(', ') + (deFora.length > 5 ? '…' : ''))) : ''}</table>`; };
const rasc = () => S.rascunhos.importar ??= { t: '', repetidos: false, pede: true, fichas: false };
// a ficha pronta dele com o mesmo nome da coluna
const prontaCom = nome => nome ? S.fichas.find(f => simples(f.nome) === simples(nome)) : null;
const chaveia = (nome, titulo, i, ligado) => `<li><label class="linha">${ic(i)}<span class="txt"><b>${titulo}</b></span><input type="checkbox" role="switch" data-c="lista" name="${nome}"${ligado ? ' checked' : ''}></label></li>`;
function mostra() {
  const r = rasc(), ve = $('im-ve'); if (!ve) return; const treino = MU.colarFicha.parece(r.t), a = analisa(treino ? '' : r.t, r.repetidos), achadas = a.gente.filter(p => prontaCom(p.ficha)).length, comFicha = a.gente.some(p => p.ficha);
  const aviso = [a.rep ? quantos(a.rep, 'repetido', 'repetidos') : '', a.semNome.length ? `${a.semNome.length === 1 ? 'linha' : 'linhas'} sem nome: ${a.semNome.slice(0, 8).join(', ')}${a.semNome.length > 8 ? '…' : ''}` : '', a.sobra ? `${a.sobra} acima do limite de ${MAXIMO}` : ''].filter(Boolean).join(' · ');
  ve.innerHTML = treino ? '<p>Isto parece um treino.</p><button class="contorno" data-a="cfDaLista">Trazer os treinos</button>' : !a.gente.length && !a.semNome.length ? '' : `<h2>${quantos(a.gente.length, 'pessoa', 'pessoas')}</h2>${aviso ? `<p class="recado" role="status">${aviso}</p>` : ''}${a.rep ? `<ul class="lista">${chaveia('repetidos', 'Cadastrar repetidos também', 'copiar', r.repetidos)}</ul>` : ''}
    ${achadas ? `<ul class="lista">${chaveia('fichas', 'Copiar a ficha de cada um', 'fichas', r.fichas)}</ul><p class="nota">${quantos(achadas, 'tem', 'têm')} o nome de uma ficha pronta. Nada vai para o aluno antes de você mandar.</p>` : comFicha ? '<p class="nota">Nenhuma ficha pronta com esses nomes. Para trazer um treino, use Colar ficha.</p>' : ''}${a.gente.length ? tabela(a) : ''}<ul class="entendi">${a.gente.map(p => `<li${p.vai ? '' : ' class="fora"'}><b>${esc(p.nome)}</b>${p.zap ? `<small>${esc(MU.zapTxt(p.zap))}</small>` : ''}${p.email ? `<small>${esc(p.email)}</small>` : ''}${p.nasc ? `<small>Nasceu em ${p.nasc.split('-').reverse().join('/')}</small>` : ''}${p.ficha ? `<small>Ficha: ${esc(p.ficha)}${prontaCom(p.ficha) ? '' : ' (não encontrada)'}</small>` : ''}${p.curto ? '<small class="dado olho">Telefone sem DDD</small>' : ''}${p.estado ? `<small class="dado olho">${p.estado}</small>` : ''}</li>`).join('')}</ul>`;
  const b = $('im-vai'); b.disabled = !a.vao.length; b.textContent = a.vao.length ? `Cadastrar ${quantos(a.vao.length, 'aluno', 'alunos')}` : 'Cadastrar';
}
paginas.importar = () => {
  if (S.papel !== 'personal') return null; const r = rasc();
  return { titulo: 'Colar uma lista', html: `<section class="bloco"><label class="campo">Um por linha<textarea id="im-txt" rows="6" autocomplete="off" spellcheck="false" placeholder="Bianca Rocha, 11 98765-4321&#10;Tiago Nunes, tiago@exemplo.test">${esc(r.t)}</textarea></label>
      <label class="contorno im-arquivo">Escolher arquivo .csv<input type="file" class="oculto" accept=".csv,.txt,.tsv,text/csv,text/plain" data-c="arquivo"></label><p id="im-erro" class="recado" role="alert"></p>
      <ul class="lista">${chaveia('pede', 'Enviar anamnese', 'avaliacao', r.pede)}</ul></section><section class="bloco" id="im-ve"></section>`,
    rodape: '<button class="grande" id="im-vai" data-a="importar" disabled>Cadastrar</button>',
    depois() { let t; $('im-txt').addEventListener('input', ev => { rasc().t = ev.target.value.slice(0, 200_000); clearTimeout(t); t = setTimeout(mostra, 200); }); mostra(); } };
};
mudou.lista = el => { if (el.name) { rasc()[el.name] = el.checked; mostra(); } };
// a planilha pode vir em UTF-8, no formato antigo do Windows (Excel) ou em UTF-16
mudou.arquivo = async el => {
  const f = el.files?.[0]; el.value = ''; if (!f) return; const erro = t => { const p = $('im-erro'); if (p) p.textContent = t; }; erro('');
  if (f.size > 200_000) return erro('Arquivo grande demais. Salve só as colunas de nome e contato.');
  const b = new Uint8Array(await f.arrayBuffer()), le = cod => new TextDecoder(cod, { fatal: true }).decode(b); let t;
  try { t = b[0] === 0xff && b[1] === 0xfe ? le('utf-16le') : le('utf-8'); } catch { t = new TextDecoder('windows-1252').decode(b); }
  if (t.startsWith('PK') || t.includes('\0')) return erro('Este não é um .csv. Na planilha, use “Salvar como” e escolha CSV.');
  rasc().t = t; if ($('im-txt')) { $('im-txt').value = t; mostra(); }
};
acoes.cfDaLista = () => { S.rascunhos['colar:'] = { t: rasc().t.slice(0, 20_000), tira: {}, dias: {} }; delete S.rascunhos.importar; S.pilha.pop(); ir('colarFicha'); };
acoes.importar = () => {
  const r = rasc(), { vao } = analisa(r.t, r.repetidos); if (!vao.length || MU.colarFicha.parece(r.t)) return;
  const t = Date.now(), novos = vao.map((p, i) => ({ id: `${MU.novoId()}${i.toString(36)}`, nome: p.nome, senha: '', treinos: [], agenda: { ...MU.SEM_DIAS }, ate: MU.fimDoMesQueVem(), desde: iso(t), cad: { ...MU.cad.vazio, zap: p.zap, email: p.email, nasc: p.nasc, em: t }, ...(r.pede ? { anam: MU.cad.pedidoNovo(t, false) } : {}) }));
  if (r.fichas) vao.forEach((p, i) => { const f = prontaCom(p.ficha); if (f) Object.assign(novos[i], { treinos: MU.copia(f.treinos), agenda: { ...MU.SEM_DIAS, ...f.agenda }, prontas: [f.id] }); });
  S.alunos.push(...novos); delete S.rascunhos.importar; delete S.rascunhos.novoAluno; MU.aba('alunos'); guardar();
  avisar(`${quantos(novos.length, 'aluno cadastrado', 'alunos cadastrados')}`, false, ['Desfazer', () => {
    const ids = new Set(novos.map(a => a.id)); for (const id of ids) MU.nuvem.tirou(id); S.alunos = S.alunos.filter(a => !ids.has(a.id)); desenhar(); guardar();
  }]);
};
}

// ---------- colar uma ficha: o texto de outro aplicativo (ou as linhas de uma planilha) vira treinos. Nada entra sem a prévia
{
const { S, EX, $, esc, ic, paginas, acoes, mudou, avisar, desenhar, guardar, ir, voltar, abrir, fechar, foto, quantos, minuscula, DIAS, SEM_DIAS } = MU;
const limpo = t => String(t).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const SOBRA = new Set('de do da com na no em o a os as para ao e um uma the'.split(' '));
const MESMO = { halteres: 'halter', maq: 'maquina', maquinas: 'maquina', aparelho: 'maquina', pulley: 'polia', cabo: 'polia', cross: 'crossover', bike: 'bicicleta', unilat: 'unilateral', elev: 'elevacao', agach: 'agachamento', desenv: 'desenvolvimento', abd: 'abdominal', abdominais: 'abdominal', panturrilhas: 'panturrilha', roscas: 'rosca', flexoes: 'flexao' };
const palavras = t => limpo(t).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(p => p && !SOBRA.has(p)).map(p => MESMO[p] || p);
// outros nomes de academia. Os com "?" são palpite: a prévia pede para conferir
const OUTROS = { 'pulley frente': 'puxada', 'pulley frontal': 'puxada', 'puxador frente': 'puxada', 'encolhimento?': 'encolhimento', 'triceps banco': 'mergulho', 'mergulho paralela': 'paralelas', 'leg horizontal': 'leg', 'avanco?': 'afundo', 'gluteo 4 apoios': 'quatro-apoios', 'coice cabo?': 'gluteo-polia', 'coice polia?': 'gluteo-polia', 'mountain climber': 'escalador', 'good morning': 'bom-dia', 'step up': 'subida', 'crossover?': 'crossover', 'cross over?': 'crossover', 'crossover polia alta': 'crossover', 'crossover polia baixa': 'crossover-baixo', 'hack machine': 'hack', 'hack?': 'hack', 'hack 45': 'hack', 'supino?': 'supino', 'supino reto?': 'supino-barra', 'supino reto halter': 'supino', 'supino inclinado halter': 'inclinado', 'leg 45': 'leg', 'leg press 45': 'leg', 'puxada?': 'puxada', 'puxada frontal': 'puxada', 'puxada alta?': 'puxada', 'puxada alta frente': 'puxada', 'puxada polia?': 'puxada',
  'remada sentada?': 'baixa', 'remada baixa triangulo': 'baixa', 'remada unilateral': 'serrote', 'serrote': 'serrote', 'triceps polia barra': 'polia', 'triceps corda polia': 'corda', 'peck deck': 'voador', 'pec deck': 'voador', 'peitoral voador': 'voador', 'crucifixo maquina?': 'voador', 'hip thrust': 'pelvica', 'elevacao pelvica?': 'pelvica', 'terra romeno': 'romeno', 'rdl': 'romeno',
  'gemeos?': 'panturrilha', 'panturrilha?': 'panturrilha', 'esteira?': 'esteira', 'caminhada esteira': 'caminhada', 'bicicleta?': 'bicicleta', 'transport': 'eliptico', 'flexora deitada': 'flexora', 'flexora sentada': 'cadeira-flexora', 'flexora?': 'flexora', 'extensora': 'extensora', 'abdutora': 'abdutora', 'adutora': 'adutora', 'lateral?': 'elevacao', 'abdominal?': 'abdominal', 'crucifixo?': 'crucifixo', 'rosca direta halter': 'rosca' };
function acha(nome) { // devolve [id, conferir] ou null
  const p = palavras(nome); if (!p.length) return null; const tem = new Set(p), nomes = [];
  for (const [id, e] of Object.entries(EX)) if (!e.fora) nomes.push([id, palavras(e.nome), 0]);
  for (const [k, id] of Object.entries(OUTROS)) if (EX[id] && !EX[id].fora) nomes.push([id, palavras(k), k.endsWith('?') ? 1 : 0]);
  const um = l => { const ids = [...new Set(l.map(x => x[0]))]; return ids.length === 1 ? ids[0] : null; };
  const iguais = nomes.filter(([, n]) => n.length === p.length && n.every(x => tem.has(x)));
  if (iguais.length) { const sem = iguais.filter(x => !x[2]), id = um(sem.length ? sem : iguais); return id && [id, sem.length ? 0 : 1]; }
  const dentro = nomes.filter(([, n]) => n.length && n.every(x => tem.has(x))), maior = Math.max(0, ...dentro.map(x => x[1].length)), a = um(dentro.filter(x => x[1].length === maior));
  if (a) return [a, 1];
  const fora = um(nomes.filter(([, n]) => p.every(x => n.includes(x))));
  return !dentro.length && fora ? [fora, 1] : null;
}
const n = v => +String(v).replace(',', '.');
const SERIES = /(\d{1,2})\s*(?:x|×|\*|s[ée]ries?\s*(?:de|x)?)\s*(falha|m[aá]x\w*|\d{1,3}(?:\s*(?:-|–|a|à|até|\/)\s*\d{1,3})?)\s*(segundos|seg\b|s\b|''|"|minutos|min\b)?(?:\s*(?:reps?\b|repeti[cç][oõ]es))?/i;
const KG = /(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:kg|quilos?)\b/i, PAUSA = /(?:descanso|intervalo|desc\.?|pausa)\s*:?\s*(\d{1,3})\s*(min\w*|s\w*|'|")?/i, TEMPO = /(\d{1,3})\s*(minutos|min\b|')/i;
const DIA = [['dom', 'domingo', 0], ['seg', 'segunda', 1], ['ter', 'terca', 2], ['qua', 'quarta', 3], ['qui', 'quinta', 4], ['sex', 'sexta', 5], ['sab', 'sabado', 6]];
const diasDe = t => { const p = limpo(t).split(/[^a-z]+/); return DIA.filter(([c, l]) => p.includes(c) || p.includes(l)).map(d => d[2]); };
const CABECA = /^(treino|ficha|dia)\b|^[a-h]\s*(?:[-–—:)]|$)|^(segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo)\b/i;
// uma linha de ficha: o nome e o que vem junto (séries, repetições, carga, descanso)
function linha(bruta) {
  let t = bruta.replace(/^\s*(?:\d{1,2}\s*[.)º°]\s*|\d{1,2}\s+-\s+|[•*·▪-]\s*)/, ''); const r = {};
  const tira = re => { const m = t.match(re); if (m) t = t.replace(m[0], ' '); return m; };
  const p = tira(PAUSA); if (p) r.pausa = /^(min|')/i.test(p[2] || '') ? p[1] * 60 : +p[1];
  const k = tira(KG); if (k) r.kg = n(k[1]);
  // uma lista (12/10/8, ou 4x12-10-8-6): cada série com as suas repetições
  const v = tira(/(?<![\d\/.,-])(?:(\d{1,2})\s*(?:x|×|\*|s[ée]ries?\s*(?:de|x)?)\s*)?(\d{1,3}(?:\s*[\/-]\s*\d{1,3}){2,11})(?![\d\/-])(?:\s*(?:reps?\b|repeti[cç][oõ]es))?/i);
  if (v) { r.lista = v[2].split(/\D+/).map(Number); r.series = r.lista.length; r.reps = r.lista[0]; }
  const s = !v && tira(SERIES);
  if (s || v) {
    if (s) { r.series = +s[1]; const q = s[2].match(/^(\d+)(?:\D+(\d+))?/); if (!q) r.falha = 1; else { r.reps = +q[1]; if (q[2] && +q[2] > +q[1]) r.ate = +q[2]; } if (/^(min|minutos)$/i.test(s[3] || '')) r.min = r.reps; else if (s[3]) r.seg = 1; }
    // "4x12 60s", "3x10 1'30": um tempo solto depois das séries é o descanso
    if (!r.pausa) { const d = tira(/(?<![\d:])(\d)\s*(?:min\w*|'|:)\s*(\d{2})?\s*(?:s\w*|"|'')?(?![\w])/i), g = d ? null : tira(/(?<!\d)(\d{2,3})\s*(?:s|seg\w*|"|'')(?![\w])/i); if (d) r.pausa = d[1] * 60 + +(d[2] || 0); else if (g) r.pausa = +g[1]; } }
  else { const m = tira(TEMPO); if (m) { r.min = +m[1]; r.series = 1; } }
  r.nome = t.replace(/\s+/g, ' ').replace(/^[\s\-–—:|;,.]+|[\s\-–—:|;,.()]+$/g, '').trim();
  return r;
}
// planilha com coluna de exercício: cada linha vira uma linha de texto, e a coluna de treino vira o título
function planilha(linhas) {
  const sep = linhas[0].includes('\t') ? '\t' : linhas[0].includes(';') ? ';' : ',', corta = l => l.split(sep).map(x => x.trim().replace(/^"|"$/g, ''));
  const c = corta(linhas[0]).map(limpo), col = re => c.findIndex(x => re.test(x)), ex = col(/^exercicio|^exercise/); if (ex < 0 || c.length < 2) return null;
  const [tr, se, re, kg, de] = [/^(treino|ficha|dia)/, /^series|^sets/, /^rep/, /^(carga|peso|kg)/, /^(descanso|intervalo)/].map(col), sai = []; let antes = null;
  for (const l of linhas.slice(1)) {
    const v = corta(l); if (!v[ex]) continue; const g = tr >= 0 ? v[tr] : '';
    if (g && g !== antes) { sai.push(`Treino: ${g}`); antes = g; }
    sai.push([v[ex], se >= 0 && v[se] && re >= 0 && v[re] ? `${v[se]}x${v[re]}` : '', kg >= 0 && parseFloat(v[kg]) ? `${parseFloat(v[kg].replace(',', '.'))}kg` : '', de >= 0 && v[de] ? `descanso ${v[de]}` : ''].filter(Boolean).join(' '));
  }
  return sai;
}
function ler(texto, escolhas = {}) { // escolhas: o exercício que o personal apontou para a linha que não foi reconhecida
  let linhas = texto.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/).map(x => x.trim()).filter(Boolean).slice(0, 400); if (!linhas.length) return { treinos: [], fora: [] };
  linhas = planilha(linhas) || linhas;
  const treinos = [], fora = []; let t = null;
  let l = 0; const novo = (nome, dias = []) => { t = { nome, dias, itens: [], k: l }; treinos.push(t); };
  for (const bruta of linhas) {
    l++; const r = linha(bruta), achou = escolhas[l] && EX[escolhas[l]] ? [escolhas[l], 0] : acha(r.nome);
    const titulo = !r.series && (CABECA.test(bruta) || !achou && /:$/.test(bruta));
    if (titulo) { let nome = bruta.replace(/^treino:\s*/i, '').replace(/\s*:$/, ''); // os dias já viram botões: saem do nome
      const curto = nome.replace(/\s*[-–—:(|]\s*(?:(?:dom|seg|ter|qua|qui|sex|s[aá]b)[\p{L}-]*[\s,e\/+)]*)+$/iu, ''); if (diasDe(bruta).length && curto) nome = curto;
      novo((/^.{1,2}$/.test(nome) ? `Treino ${nome.toUpperCase()}` : nome).slice(0, 40), diasDe(bruta)); continue; }
    if (!achou) { if (r.series || /\p{L}{3}/u.test(r.nome)) fora.push([bruta, '', l, r.nome]); continue; }
    if (!t) novo('Treino A');
    const [id, conferir] = achou; if (t.itens.some(x => x.id === id)) { fora.push([bruta, 'repetido', l, r.nome]); continue; }
    t.itens.push({ ...r, id, conferir, bruta });
  }
  return { treinos: treinos.filter(x => x.itens.length).slice(0, 12), fora };
}
// o texto parece um treino, e não uma lista de gente?
const parece = texto => { const l = texto.split(/\r\n|\r|\n/).filter(x => x.trim()); return l.length > 1 && (!!planilha(l) || l.filter(x => /\d\s*[x×]\s*(\d|falha)|\d[\/-]\d{1,3}[\/-]\d/i.test(x)).length >= 2); };
function item(x) {
  const un = EX[x.id].un, lim = (v, a, b) => Math.min(b, Math.max(a, Math.round(v))), min = un === 'min';
  const reps = min ? lim(x.min || 20, 1, 180) : x.seg || un === 'seg' ? lim(x.reps || 30, 1, 600) : lim(x.reps || 12, 1, 100);
  const i = [x.id, min ? 1 : lim(x.series || 3, 1, 10), reps, x.pausa != null ? lim(x.pausa, 0, 600) : 60, x.kg && x.kg <= 500 ? x.kg : 0], extra = {};
  if (!min && x.lista) { const s = x.lista.map(r => [lim(r || 1, 1, un === 'seg' ? 600 : 100), i[4]]); i[1] = s.length; i[2] = s[0][0]; extra.s = s; }
  if (!min) { if (x.falha) extra.f = 1; if (x.seg && !un) extra.u = 1; if (x.ate) extra.a = lim(x.ate, reps + 1, x.seg || un === 'seg' ? 600 : 100); }
  if (Object.keys(extra).length) i.push(0, extra);
  return i;
}
const txtItem = i => { const un = EX[i[0]].un, x = i[6] || {}; return un === 'min' ? `${i[2]} min` : `${quantos(i[1], 'série', 'séries')} ${x.s ? `de ${x.s.map(r => r[0]).join('/')}` : x.f ? 'até falhar' : `de ${i[2]}${x.a ? ` a ${x.a}` : ''}${un === 'seg' || x.u ? ' s' : ''}`}${i[4] ? ` · ${MU.fmt(i[4])} kg` : ''}`; };

// ---------- a tela
const CURTO = [1, 2, 3, 4, 5, 6, 0];
const chave = () => `colar:${MU.topo().split(':')[1] || ''}`, rasc = () => S.rascunhos[chave()] ??= { t: '', tira: {}, dias: {}, qual: {} };
// o que a prévia mostra e o botão traz: só o que ficou marcado
function escolhido() {
  const r = rasc(), a = ler(r.t, r.qual), usados = new Set();
  const treinos = a.treinos.map(t => ({ ...t, dias: (r.dias[t.k] ?? t.dias).filter(d => !usados.has(d) && usados.add(d)) }));
  return { treinos, fora: a.fora, vao: treinos.map(t => ({ ...t, itens: t.itens.filter(x => !r.tira[`${t.k}:${x.id}`]) })).filter(t => t.itens.length) };
}
function mostra() {
  const ve = $('cf-ve'); if (!ve) return; const r = rasc(), a = escolhido(), total = a.vao.reduce((s, t) => s + t.itens.length, 0);
  ve.innerHTML = a.treinos.map(t => `<div class="cf-treino"><h2>${esc(t.nome)}</h2><div class="dias" role="group" aria-label="Dias de ${esc(t.nome)}">${CURTO.map(d => `<button data-a="cfDia" data-v="${t.k}/${d}" aria-pressed="${t.dias.includes(d)}" aria-label="${DIAS[d]}">${DIAS[d].slice(0, 3)}</button>`).join('')}</div>
      <ul class="lista">${t.itens.map(x => `<li class="marcar"><label class="linha"><span class="txt"><b>${EX[x.id].nome}</b><small>${txtItem(item(x))}</small>${x.conferir ? `<small class="dado olho">${ic('olho')}Confira: veio “${esc(x.nome)}”</small>` : ''}</span><input type="checkbox" data-c="cfTira" name="${t.k}:${x.id}"${r.tira[`${t.k}:${x.id}`] ? '' : ' checked'}></label></li>`).join('')}</ul></div>`).join('')
    + (a.fora.length ? `<div class="cf-fora"><h2>${a.fora.length === 1 ? '1 linha fica de fora' : `${a.fora.length} linhas ficam de fora`}</h2><ul>${a.fora.map(([l, porque, n]) => `<li><span>${esc(l)}${porque ? ` <small>(${porque})</small>` : ''}</span>${porque && !r.qual?.[n] ? '' : `<button class="contorno" data-a="cfQual" data-v="${n}" aria-label="Escolher o exercício de ${esc(l)}">Escolher</button>`}</li>`).join('')}</ul></div>` : '')
    || (r.t.trim() ? '<p class="fraco">Não reconheci nenhum exercício.</p>' : '');
  const b = $('cf-vai'); b.disabled = !total; b.textContent = total ? `Trazer ${quantos(total, 'exercício', 'exercícios')}` : 'Trazer';
}
paginas.colarFicha = id => {
  if (S.papel !== 'personal') return null; const a = id && MU.alunoDe(id); if (id && !a) return null; const r = rasc();
  return { titulo: 'Colar ficha', ...(a ? { canto: MU.dono(a) } : {}), html: `<section class="bloco"><label class="campo">Cole o treino, um exercício por linha<textarea id="cf-txt" rows="6" autocomplete="off" spellcheck="false" placeholder="Treino A&#10;Supino reto 4x10 40kg&#10;Puxada na frente 3x12">${esc(r.t)}</textarea></label></section><section class="bloco" id="cf-ve" aria-live="polite"></section>`,
    rodape: '<button class="grande" id="cf-vai" data-a="cfTraz" disabled>Trazer</button>',
    depois() { let t; $('cf-txt').addEventListener('input', ev => { const x = rasc(); x.t = ev.target.value.slice(0, 20_000); x.tira = {}; x.dias = {}; x.qual = {}; clearTimeout(t); t = setTimeout(mostra, 250); }); mostra(); } };
};
mudou.cfTira = el => { rasc().tira[el.name] = !el.checked; mostra(); };
acoes.cfDia = v => { // um dia é de um treino só: marcar aqui tira de onde estava
  const [k, d] = v.split('/').map(Number), r = rasc(), l = escolhido().treinos, ja = l.find(t => t.k === k).dias.includes(d);
  for (const t of l) r.dias[t.k] = t.dias.filter(x => x !== d); if (!ja) r.dias[k] = [...r.dias[k], d]; mostra();
};
// a linha que não foi reconhecida: os nomes mais parecidos vêm primeiro, e a busca olha a lista inteira. Séries, carga e descanso ficam os da linha
acoes.cfQual = n => {
  const r = rasc(), veio = palavras((ler(r.t, r.qual).fora.find(x => x[2] === +n) || [])[3] || '');
  const nota = e => { const p = palavras(e.nome), iguais = veio.filter(v => p.some(x => x.startsWith(v) || v.startsWith(x))).length; return iguais ? iguais * 10 - p.length : 0; };
  const l = Object.entries(EX).filter(([, e]) => !e.fora).map(([id, e]) => ({ id, e, n: nota(e), t: limpo(`${e.nome} ${e.apar || ''}`) })).sort((a, b) => b.n - a.n || a.e.nome.localeCompare(b.e.nome, 'pt-BR'));
  const linhas = q => l.filter(x => limpo(q).split(/\s+/).every(p => x.t.includes(p))).map(({ id, e }) => `<li><button class="linha" data-f="vai" data-v="${id}">${foto(e.mus, e.mus2)}<span class="txt"><b>${esc(e.nome)}</b><small>${esc(e.apar || '')}</small></span></button></li>`).join('') || '<li class="nota">Nada encontrado.</li>';
  abrir('Qual exercício?', `<label class="busca">${ic('busca')}<span class="oculto">Procurar exercício</span><input id="cf-busca" type="search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Procurar"></label><ul class="lista" id="cf-lista">${linhas('')}</ul>`,
    { vai(id) { (r.qual ??= {})[n] = id; fechar(); mostra(); } });
  $('cf-busca').addEventListener('input', ev => { $('cf-lista').innerHTML = linhas(ev.target.value); });
};
acoes.cfTraz = () => {
  const id = MU.topo().split(':')[1], { vao } = escolhido(); if (!vao.length) return;
  const agenda = { ...SEM_DIAS }, treinos = vao.map(t => { const x = { id: MU.novoId(), nome: t.nome, grupo: 'semana', itens: t.itens.map(item) }; for (const d of t.dias) agenda[d] = x.id; return x; });
  const f = { id: '', treinos, agenda, diasDele: true }, k = chave();
  if (id) { const a = MU.alunoDe(id); return MU.usaFicha(a, f, junta => { delete S.rascunhos[k]; guardar(); voltar(); avisar(junta ? 'Treinos somados à ficha' : 'Treinos na ficha'); }); }
  if (S.fichas.length >= 200) return avisar('Cabem 200 fichas prontas. Apague uma antes.');
  const nova = { id: MU.novoId(), nome: 'Ficha colada', treinos, agenda }; S.fichas.push(nova); delete S.rascunhos[k]; guardar(); S.pilha.pop(); ir(`pronta:${nova.id}`); avisar('Ficha criada');
};
MU.colarFicha = { ler, parece }; MU.acharExercicio = acha;
}

// ---------- cargas antigas: várias de uma vez, anotadas na mão ou trazidas do arquivo do Strong ou do Hevy
{
const { S, EX, TR, $, esc, paginas, acoes, mudou, avisar, desenhar, guardar, ir, voltar, quantos, fmt, itensDe } = MU;
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], MAXIMO = 1000; // o servidor guarda 4000 registros por aluno, contando os treinos
const chave = x => `${x.ex}/${new Date(x.data).getFullYear()}-${new Date(x.data).getMonth()}/${x.kg}/${x.reps}`;
// guarda o que ainda não existe: mesmo exercício, mês, carga e repetições já anotados não entram de novo
function junta(novas) {
  const l = [...(S.perfil.antigas || [])], ja = new Set(l.map(chave)), datas = new Set(l.map(x => x.data)); let n = 0;
  for (const c of novas.sort((a, b) => b.ano * 12 + b.mes - a.ano * 12 - a.mes)) {
    if (l.length >= MAXIMO) break;
    let data = Math.min(+new Date(c.ano, c.mes, 15, 12), Date.now() - 1000); const x = { data, ex: c.ex, kg: Math.round(c.kg * 10) / 10, reps: Math.round(c.reps) }; if (ja.has(chave(x))) continue;
    ja.add(chave(x)); while (datas.has(data)) data++; datas.add(data); l.push({ ...x, data }); n++;
  }
  S.perfil.antigas = l.sort((a, b) => a.data - b.data); guardar(); return n;
}

// ----- na mão: os exercícios da ficha, uma data só
let dito = {};
const daFicha = () => [...new Set(TR.flatMap(t => itensDe(t).map(e => e.id)))].filter(id => EX[id] && EX[id].un !== 'min');
paginas.varias = () => {
  const hoje = new Date(), de = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1), m = dito.mes ?? de.getMonth(), a = dito.ano ?? de.getFullYear(), l = daFicha();
  const campo = (id, k, nome, modo) => `<input data-ex="${id}" data-k="${k}" inputmode="${modo}" autocomplete="off" placeholder="${nome}" aria-label="${nome} de ${EX[id].nome}" value="${esc(dito[id]?.[k] || '')}">`;
  return { titulo: 'Várias cargas', html: `<section class="bloco"><label class="contorno im-arquivo">Trazer de outro app<input type="file" class="oculto" accept=".csv,text/csv,text/plain" data-c="csvCargas"></label><p class="nota meio">Arquivo .csv do Strong ou do Hevy</p><p id="vc-ruim" class="erro" role="alert" hidden></p></section>
    ${l.length ? `<section class="bloco"><div class="dois"><label class="campo">Mês<select id="vc-mes">${MESES.map((n, i) => `<option value="${i}"${i === +m ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label class="campo">Ano<select id="vc-ano">${Array.from({ length: 16 }, (_, i) => hoje.getFullYear() - i).map(x => `<option${x === +a ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>
    <ul class="lista vc">${l.map(id => `<li><b>${EX[id].nome}</b><span class="dois">${EX[id].tipo === 'corpo' ? '<span></span>' : campo(id, 'kg', 'kg', 'decimal')}${campo(id, 'reps', EX[id].un === 'seg' ? 'segundos' : 'repetições', 'numeric')}</span></li>`).join('')}</ul><p id="vc-erro" class="erro" role="alert" hidden></p></section>` : ''}`,
    rodape: l.length ? '<button class="grande" data-a="salvaVarias">Salvar</button>' : '',
    depois() { for (const el of document.querySelectorAll('.vc input')) el.oninput = () => { (dito[el.dataset.ex] ||= {})[el.dataset.k] = el.value; }; for (const k of ['mes', 'ano']) { const s = $(`vc-${k}`); if (s) s.onchange = () => { dito[k] = +s.value; }; } } };
};
const num = t => +String(t || '').trim().replace(',', '.');
acoes.salvaVarias = () => {
  const ano = +$('vc-ano').value, mes = +$('vc-mes').value, novas = []; let erro = new Date(ano, mes, 1) > Date.now() ? 'Esse mês ainda não chegou.' : '';
  for (const id of daFicha()) { const d = dito[id]; if (erro || !d || !(d.kg || '').trim() && !(d.reps || '').trim()) continue; const corpo = EX[id].tipo === 'corpo', kg = corpo ? 0 : num(d.kg), reps = num(d.reps);
    if (!(reps >= 1 && reps <= 999) || !corpo && !(kg > 0 && kg <= 1000)) erro = `Confira ${EX[id].nome}: ${corpo ? 'repetições' : 'carga e repetições'}.`; else novas.push({ ex: id, kg, reps, ano, mes }); }
  if (!erro && !novas.length) erro = 'Escreva pelo menos uma carga.';
  if (erro) { $('vc-erro').textContent = erro; $('vc-erro').hidden = false; return; }
  const n = junta(novas); dito = {}; voltar(); avisar(n ? quantos(n, 'carga anotada', 'cargas anotadas') : 'Essas cargas já estavam anotadas');
};

// ----- do arquivo
// lê o .csv inteiro, com aspas, quebra de linha dentro do campo e separador , ou ;
function tabela(t) {
  const cab = t.slice(0, t.indexOf('\n') + 1 || t.length), sep = cab.split(';').length > cab.split(',').length ? ';' : ',', linhas = [[]]; let v = '', aspas = false;
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (aspas) { if (c !== '"') v += c; else if (t[i + 1] === '"') { v += c; i++; } else aspas = false; }
    else if (c === '"' && !v) aspas = true; else if (c === sep) { linhas.at(-1).push(v); v = ''; } else if (c === '\n') { linhas.at(-1).push(v); v = ''; linhas.push([]); } else if (c !== '\r') v += c; }
  linhas.at(-1).push(v); return linhas.filter(l => l.some(x => x.trim()));
}
const MES_EN = { jan: 0, feb: 1, fev: 1, mar: 2, apr: 3, abr: 3, may: 4, mai: 4, jun: 5, jul: 6, aug: 7, ago: 7, sep: 8, set: 8, oct: 9, out: 9, nov: 10, dec: 11, dez: 11 };
function quando(t) { let m; if ((m = /^(\d{4})-(\d\d?)-\d/.exec(t))) return [+m[1], +m[2] - 1]; if ((m = /^\d\d?[ -]([a-z]{3})[a-z]*\.?[ -](\d{4})/i.exec(t))) return [+m[2], MES_EN[m[1].toLowerCase()]]; if ((m = /^([a-z]{3})[a-z]* \d\d?, (\d{4})/i.exec(t))) return [+m[2], MES_EN[m[1].toLowerCase()]]; if ((m = /^\d\d?\/(\d\d?)\/(\d{4})/.exec(t))) return [+m[2], +m[1] - 1]; return null; }
// nomes em inglês do Strong e do Hevy. [o que o nome tem, com barra ou o comum, com halter, na máquina ou no cabo]
const INGLES = [['incline.*(curl)', 'rosca-inclinada'], ['incline.*(fly|flye)', 'crucifixo-inclinado'], ['incline.*(bench|press)', 'inclinado-barra', 'inclinado'], ['decline', 'declinado'], ['close.?grip bench', 'supino-fechado'], ['(bench|chest) press', 'supino-barra', 'supino', 'supino-maquina'], ['cable (crossover|fly)|crossover', 'crossover'], ['pec deck|butterfly', 'voador'], ['reverse fly|rear delt', 'inverso', 'inverso', 'inverso-maquina'], ['chest fly|fly', 'crucifixo', 'crucifixo', 'voador'], ['pull.?over', 'pullover'],
  ['romanian', 'romeno'], ['stiff', 'stiff', 'stiff-halteres'], ['sumo deadlift', 'terra-sumo'], ['deadlift', 'terra'], ['front squat', 'agachamento-frontal'], ['goblet', 'goblet'], ['hack squat', 'hack'], ['bulgarian|split squat', 'bulgaro'], ['smith.*squat|squat.*smith', 'agachamento-smith'], ['sumo squat', 'sumo'], ['squat', 'agachamento'], ['walking lunge', 'passada'], ['lunge', 'afundo'], ['step.?up', 'subida'], ['leg press', 'leg'], ['leg extension', 'extensora'], ['seated leg curl', 'cadeira-flexora'], ['leg curl', 'flexora'], ['calf', 'panturrilha'], ['hip thrust', 'pelvica'], ['glute bridge', 'ponte'], ['abduct', 'abdutora'], ['adduct', 'adutora'], ['glute kickback|cable kickback', 'gluteo-polia'],
  ['arnold', 'arnold'], ['lateral raise', 'elevacao', 'elevacao', 'lateral-polia'], ['front raise', 'frontal'], ['upright row', 'remada-alta'], ['shrug', 'encolhimento-barra', 'encolhimento'], ['face pull', 'face-pull'], ['(overhead|shoulder|military) press', 'desenvolvimento-barra', 'desenvolvimento', 'desenvolvimento-maquina'],
  ['straight.?arm', 'pulldown'], ['pulldown|pull down', 'puxada'], ['assisted pull', 'graviton'], ['pull.?up|chin.?up', 'barra-fixa'], ['t.?bar', 'cavalinho'], ['(seated|cable).*row', 'baixa'], ['(bent|barbell).*row|bent over', 'remada', 'remada-halteres'], ['dumbbell row|one arm row', 'serrote'], ['row', 'remada', 'remada-halteres', 'remada-maquina'], ['back extension|hyperextension', 'lombar-banco'], ['good morning', 'bom-dia'],
  ['hammer curl', 'martelo'], ['preacher', 'scott'], ['concentration', 'concentrada'], ['reverse curl', 'rosca-inversa'], ['wrist curl', 'punho'], ['curl', 'rosca-barra', 'rosca', 'rosca-polia'], ['skull', 'testa'], ['rope', 'corda'], ['pushdown|push down|pressdown', 'polia'], ['(overhead|triceps) extension', 'frances', 'frances', 'frances-polia'], ['kickback', 'coice'], ['bench dip', 'mergulho'], ['dip', 'paralelas'], ['push.?up', 'flexao']];
function deFora(nome) {
  const t = nome.toLowerCase(), r = INGLES.find(x => new RegExp(x[0]).test(t)); if (r) { const id = /dumbbell/.test(t) ? r[2] || r[1] : /machine|cable/.test(t) ? r[3] || r[1] : r[1]; if (EX[id]) return id; }
  return MU.acharExercicio(nome)?.[0] || '';
}
let lido = null;
// o que o arquivo tem: por exercício, a melhor série de cada mês
function entende(texto) {
  const l = tabela(texto.replace(/^\uFEFF/, '')), cab = (l.shift() || []).map(x => x.trim().toLowerCase()), col = (...n) => cab.findIndex(x => n.includes(x));
  const nome = col('exercise name', 'exercise_title'), data = col('date', 'start_time'), kg = col('weight_kg', 'weight (kg)'), lb = col('weight_lbs', 'weight (lbs)'), solto = col('weight'), un = col('weight unit'), reps = col('reps'), seg = col('seconds', 'duration_seconds');
  if (nome < 0 || data < 0 || reps < 0 || kg < 0 && lb < 0 && solto < 0) return null;
  const peso = kg >= 0 ? kg : lb >= 0 ? lb : solto, ex = new Map();
  for (const c of l) { const n = (c[nome] || '').trim(), d = quando((c[data] || '').trim()); if (!n || !d || d[1] == null) continue;
    const p = num(c[peso]) * (lb >= 0 && kg < 0 || /^lb/i.test(c[un] || '') ? .4536 : 1) || 0, r = num(c[reps]) || 0, s = num(c[seg]) || 0; if (r <= 0 && s <= 0) continue;
    const m = ex.get(n) || ex.set(n, new Map()).get(n), k = d[0] * 12 + d[1], a = m.get(k); if (!a || p > a.kg || p === a.kg && (r || s) > (a.reps || a.seg)) m.set(k, { ano: d[0], mes: d[1], kg: p, reps: r, seg: s }); }
  return { libras: kg < 0 && lb < 0 && un < 0 ? false : null, itens: [...ex].map(([n, m]) => ({ n, id: deFora(n), v: [...m.values()] })).sort((a, b) => !a.id - !b.id || b.v.length - a.v.length) };
}
mudou.csvCargas = async el => {
  const f = el.files?.[0]; el.value = ''; if (!f) return; const erro = t => { const p = $('vc-ruim'); if (p) { p.textContent = t; p.hidden = false; } };
  if (f.size > 8_000_000) return erro('Arquivo grande demais.');
  const r = entende(await f.text()); if (!r || !r.itens.length) return erro('Não achei cargas neste arquivo. Ele precisa ser o .csv do Strong ou do Hevy.');
  lido = r; ir('csvCargas');
};
// as cargas que entram de um exercício do arquivo, do jeito que o app guarda
const entram = x => !x.id || EX[x.id].un === 'min' ? [] : x.v.map(v => ({ ex: x.id, ano: v.ano, mes: v.mes, kg: EX[x.id].tipo === 'corpo' ? 0 : v.kg * (lido.libras ? .4536 : 1), reps: EX[x.id].un === 'seg' ? v.seg || v.reps : v.reps })).filter(c => c.reps >= 1 && c.reps <= 999 && c.kg <= 1000 && (EX[x.id].tipo === 'corpo' || c.kg > 0));
paginas.csvCargas = () => {
  if (!lido) return null; const todos = Object.keys(EX).filter(i => !EX[i].fora && EX[i].un !== 'min').sort((a, b) => EX[a].nome.localeCompare(EX[b].nome, 'pt')), n = lido.itens.reduce((s, x) => s + entram(x).length, 0);
  return { titulo: 'Conferir', html: `<section class="bloco"><p class="fraco">${quantos(lido.itens.filter(x => x.id).length, 'exercício reconhecido', 'exercícios reconhecidos')} de ${lido.itens.length}. Fica a melhor série de cada mês.</p>
    ${lido.libras === null ? '' : `<label class="vc-lb"><input type="checkbox" data-c="csvLibras"${lido.libras ? ' checked' : ''}> O arquivo está em libras</label>`}
    <ul class="lista vc">${lido.itens.map((x, i) => { const e = entram(x), max = Math.max(0, ...e.map(c => c.kg)); return `<li><b>${esc(x.n)}</b><small class="fraco">${e.length ? `${quantos(e.length, 'mês', 'meses')}${max ? `, até ${fmt(max, 1)} kg` : ''}` : quantos(x.v.length, 'mês', 'meses')}</small><select name="${i}" data-c="csvTroca" aria-label="Exercício no app para ${esc(x.n)}"><option value="">Não trazer</option>${todos.map(id => `<option value="${id}"${id === x.id ? ' selected' : ''}>${EX[id].nome}</option>`).join('')}</select></li>`; }).join('')}</ul></section>`,
    rodape: `<button class="grande" data-a="csvTraz"${n ? '' : ' disabled'}>${n ? `Trazer ${quantos(n, 'carga', 'cargas')}` : 'Nada para trazer'}</button>` };
};
mudou.csvTroca = el => { lido.itens[+el.name].id = el.value; desenhar(); };
mudou.csvLibras = el => { lido.libras = el.checked; desenhar(); };
acoes.csvTraz = () => { const novas = lido.itens.flatMap(entram), tinha = (S.perfil.antigas || []).length, n = junta(novas); lido = null; voltar(); avisar(n ? `${quantos(n, 'carga anotada', 'cargas anotadas')}${tinha + n >= MAXIMO ? '. Ficaram as mais novas' : ''}` : 'Essas cargas já estavam anotadas'); };
}
