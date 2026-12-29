// A tela de postar: a imagem do treino pronta para a rede social, com foto ou sem foto. A foto nunca sai do celular:
// ela fica só na memória enquanto a tela está aberta, e quem posta é o próprio aluno, pelo botão de compartilhar do aparelho.
{
const { S, $, EX, esc, ic, paginas, acoes, mudou, avisar, desenhar, guardar, treinoDe, musculosDe, contasDe, fmt } = MU, { W, ALTURA, MODELOS, pintar } = MU.cartaz;
const PADRAO = { fundo: 'cor', modelo: 'rodape', formato: 'story', pose: 'em-pe', cor: '', tinta: '', letra: '', efeito: '', frase: '', mostra: { nome: 1, kg: 1, tempo: 1, data: 1, personal: 1 } };
const DADOS = [['nome', 'Treino', 'treinos'], ['kg', 'Quilos', 'halter'], ['tempo', 'Tempo', 'relogio'], ['data', 'Data', 'calendario'], ['hora', 'Hora', 'relogio'], ['series', 'Séries', 'lista'], ['reps', 'Repetições', 'girar'], ['subiu', 'Subi de carga', 'evolucao'], ['personal', 'Personal', 'perfil'], ['eu', 'Meu nome', 'eu']];
const FERRAMENTAS = [['fundo', 'Fundo', 'camera'], ['modelo', 'Modelo', 'fichas'], ['boneco', 'Boneco', 'perfil'], ['dados', 'Mostrar', 'olho'], ['estilo', 'Estilo', 'gota']];
const FUNDOS = [['cor', 'Cor'], ['claro', 'Claro'], ['escuro', 'Escuro'], ['nada', 'Sem fundo']], FORMATOS = [['story', 'Story'], ['post', 'Post'], ['quadrado', 'Quadrado']], EFEITOS = [['', 'Normal'], ['pb', 'P&B'], ['escura', 'Escura'], ['cor', 'Na cor']];
const cru = t => { const a = document.createElement('textarea'); a.innerHTML = t || ''; return a.value; };
let qual = 'fundo', foto = null, donoDaFoto = 0, figuras = new Map(), lugar = null, onde = {}, logo = null, logoDe = '', fila = 0;

const escolhas = () => { const p = S.postar ||= {}; for (const k in PADRAO) p[k] ??= k === 'mostra' ? { ...PADRAO.mostra } : PADRAO[k]; return p; };
const oFeito = data => S.historico.find(h => String(h.data) === String(data));
const melhor = (h, id) => Math.max(0, ...(h.ex?.[id] || []).filter(Boolean).map(s => +s[0] || 0));

// o que o treino tem para contar. Só entra o que o aluno deixou ligado
function contar(h, m) {
  const k = contasDe(h), t = treinoDe(h.id), dia = new Date(h.data), n = v => fmt(v, 0), antes = S.historico.filter(x => x.data < h.data);
  const subiu = Object.keys(h.ex || {}).map(id => { const a = Math.max(0, ...antes.map(x => melhor(x, id))); return a && EX[id]?.tipo !== 'corpo' ? melhor(h, id) - a : 0; }).reduce((a, b) => Math.max(a, b), 0);
  const tudo = { kg: k.kg && [n(k.kg), 'kg', 'Quilos'], tempo: h.min && [String(h.min), 'min', 'Minutos'], series: k.series && [String(k.series), k.series === 1 ? 'série' : 'séries', 'Séries'], reps: k.reps && [n(k.reps), 'reps', 'Repetições'], subiu: subiu > 0 && [`+${fmt(subiu, 1)}`, 'kg', 'Recorde'] };
  const stats = ['kg', 'tempo', 'series', 'reps', 'subiu'].filter(x => m[x] && tudo[x]).map(x => tudo[x]), grande = stats[0] || tudo.kg || tudo.tempo || tudo.series || ['1', 'treino', 'Treino'], p = S.personal;
  return { tudo, nome: m.nome ? cru(t?.nome || h.nome) : '', stats, grande, data: m.data ? dia.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '').replace(' de ', ' ') : '', hora: m.hora ? dia.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '',
    eu: m.eu ? (S.perfil?.nome || MU.aluno?.()?.nome || '').split(' ')[0] : '', exs: Object.keys(h.ex || {}).filter(id => EX[id] && h.ex[id].some(Boolean)).map(id => [EX[id].nome, melhor(h, id) ? `${fmt(melhor(h, id), 1)} kg` : `${Math.max(...h.ex[id].filter(Boolean).map(s => +s[1] || 0))}x`]),
    personal: m.personal && p ? { nome: p.nome, img: logo, logo: !!p.marca?.logo, ini: p.exemplo ? '' : p.nome.split(/\s+/).map(x => x[0]).filter((_, i, l) => !i || i === l.length - 1).join('').toUpperCase() } : null };
}

// ---------- o boneco recortado, na cor da marca. Cada pose é desenhada uma vez só
function figura(pose, h, cor) {
  const chave = [pose, h.id, cor].join(); if (figuras.has(chave)) return figuras.get(chave); let r = null;
  try {
    const t = treinoDe(h.id), e = EX[pose], mus = e ? e.mus : t ? musculosDe(t) : [...new Set(Object.keys(h.ex || {}).flatMap(id => EX[id]?.mus || []))];
    r = MU.estudio(e ? { id: pose, kg: melhor(h, pose), alvo: MU.palco.pintura(mus, e.mus2), forca: 1 } : { alvo: MU.palco.pintura(mus, []), giros: [MU.palco.giros(mus)[0]], folga: 4 }, MU.marca.paleta(cor).h);
  } catch (x) { console.warn('boneco', x); }
  figuras.set(chave, r); return r;
}
// ---------- pintar a prévia e as miniaturas
const corDaMarca = () => { const m = S.personal?.marca?.cor; return MU.marca.valida(m) ? m : MU.marca.COR; };
const daVez = (extra = {}) => { const e = escolhas(); return { ...e, letra: e.letra || S.personal?.marca?.letra || 'forte', ...lugar, ...extra }; };
function pecas(h, e) { const cor = corDaMarca(), temFoto = e.fundo === 'foto', pose = e.modelo === 'figurinha' && !e.pose ? 'em-pe' : e.pose; return { foto, corDaMarca: cor, figura: pose && !(temFoto && !e.comFoto && e.modelo !== 'figurinha') ? figura(EX[pose] && h.ex?.[pose] ? pose : 'em-pe', h, e.cor || cor) : null }; }
function mostrar() { cancelAnimationFrame(fila); fila = requestAnimationFrame(() => { const t = $('po-tela'), h = oFeito(t?.dataset.h); if (!h) return; const e = daVez(); onde = pintar(t, { ...contar(h, e.mostra), frase: e.frase.trim() }, e, pecas(h, e)); }); }
function miniaturas(h) { for (const t of document.querySelectorAll('canvas[data-modelo]')) { const e = daVez({ modelo: t.dataset.modelo, naFoto: null, noTexto: null, noBoneco: null }); pintar(t, { ...contar(h, e.mostra), frase: e.frase.trim() }, e, { ...pecas(h, e), escala: .17 }); } }

// ---------- os painéis de baixo
const fichinha = (a, v, nome, dentro, on, cl = '') => `<button class="po-op ${cl}" data-a="${a}" data-v="${v}" aria-pressed="${!!on}">${dentro}<span>${nome}</span></button>`;
const PAINEL = {
  fundo: (h, e) => `<label class="po-op"><input type="file" accept="image/*" capture="environment" data-c="poFoto"><i>${ic('camera')}</i><span>Tirar foto</span></label><label class="po-op"><input type="file" accept="image/*" data-c="poFoto"><i>${ic('imagem')}</i><span>Galeria</span></label>${foto ? fichinha('poFundo', 'foto', 'Minha foto', '<i class="po-mini" id="po-mini"></i>', e.fundo === 'foto') : ''}
    ${FUNDOS.map(([v, n]) => fichinha('poFundo', v, n, `<i class="po-f-${v}"${v === 'cor' ? ` style="background:${e.cor || corDaMarca()}"` : ''}></i>`, e.fundo === v)).join('')}${e.fundo === 'foto' && foto ? `<b class="po-corte"></b>${EFEITOS.map(([v, n]) => fichinha('poEfeito', v, n, `<i>${ic(v === 'cor' ? 'gota' : v === 'pb' ? 'meia' : v ? 'lua' : 'sol')}</i>`, e.efeito === v)).join('')}` : ''}`,
  modelo: (h, e) => Object.entries(MODELOS).map(([v, [n]]) => fichinha('poModelo', v, n, `<canvas data-modelo="${v}" aria-hidden="true"></canvas>`, e.modelo === v, 'alta')).join(''),
  boneco: (h, e) => fichinha('poPose', '', 'Sem boneco', `<i>${ic('x')}</i>`, e.fundo === 'foto' ? !e.comFoto || !e.pose : !e.pose) + [['em-pe', 'Em pé'], ...Object.keys(h.ex || {}).filter(id => EX[id] && window.Boneco?.MOV?.[id]).map(id => [id, EX[id].nome])].map(([v, n]) => fichinha('poPose', v, n, `<i>${v === 'em-pe' ? ic('eu') : MU.foto(EX[v].mus, EX[v].mus2)}</i>`, e.pose === v && (e.fundo !== 'foto' || e.comFoto))).join(''),
  dados: (h, e) => { const t = contar(h, {}).tudo; return DADOS.filter(([v]) => !(v in t) || t[v]).map(([v, n, i]) => fichinha('poDado', v, n, `<i>${ic(i)}</i>`, e.mostra[v])).join(''); },
  estilo: (h, e) => `<span class="po-linha">${[['', 'Do personal', corDaMarca()], ...MU.marca.CORES, ['branca', 'Branca', '#ffffff']].map(([, n, c], i) => `<button class="po-cor" data-a="poCor" data-v="${i ? c : ''}" aria-pressed="${(e.cor || '') === (i ? c : '')}" aria-label="Cor ${n.toLowerCase()}" title="${n}" style="--c:${c}"></button>`).join('')}<label class="po-cor livre" title="Outra cor"><input type="color" data-c="poCorLivre" value="${e.cor || corDaMarca()}" aria-label="Outra cor"></label></span>
    <span class="po-linha">${Object.entries(MU.marca.LETRAS).map(([v, l]) => `<button class="po-letra" data-a="poLetra" data-v="${v}" aria-pressed="${daVez().letra === v}" aria-label="Letra ${l[0].toLowerCase()}" style="font-family:${esc(l[1])};font-weight:${l[2]};text-transform:${l[4]}">Aa</button>`).join('')}<b class="po-corte"></b>${[['', 'A', 'Texto automático'], ['claro', 'A', 'Texto claro'], ['escuro', 'A', 'Texto escuro']].map(([v, t, n]) => `<button class="po-letra t-${v || 'auto'}" data-a="poTinta" data-v="${v}" aria-pressed="${e.tinta === v}" aria-label="${n}" title="${n}">${v ? t : 'Auto'}</button>`).join('')}</span>`,
};
paginas.postar = data => {
  const h = oFeito(data); if (!h) return null; const e = escolhas(); if (donoDaFoto !== h.data) { donoDaFoto = h.data; foto = null; lugar = {}; figuras.clear(); qual = 'fundo'; } if (e.fundo === 'foto' && !foto) e.fundo = 'cor';
  const fmtAgora = FORMATOS.find(f => f[0] === e.formato), dois = ['estilo'].includes(qual);
  return { semAbas: true, fase: 'postar', html: `<div class="post"><header><button class="icone" data-a="voltar" aria-label="Fechar">${ic('x')}</button><h1 class="oculto" tabindex="-1">Postar o treino</h1><button class="po-formato" data-a="poFormato" aria-label="Formato: ${fmtAgora[1]}. Tocar para mudar"><i data-f="${e.formato}"></i>${fmtAgora[1]}</button><button class="icone" data-a="poSalvar" aria-label="Salvar a imagem">${ic('baixar')}</button><button class="po-ir" data-a="poPostar">Postar</button></header>
      <div class="po-palco"><canvas id="po-tela" data-h="${h.data}" role="img" aria-label="Prévia da imagem do treino" class="${e.fundo === 'nada' ? 'xadrez' : ''}" style="aspect-ratio:${W}/${ALTURA[e.formato]}"></canvas><button class="po-volta" data-a="poVolta" aria-label="Voltar tudo para o lugar"${Object.values(lugar || {}).some(Boolean) ? '' : ' hidden'}>${ic('girar')}</button></div>
      <div class="po-painel${dois ? ' dois' : ''}" data-rola role="group" aria-label="${FERRAMENTAS.find(f => f[0] === qual)[1]}">${PAINEL[qual](h, e)}</div>${qual === 'dados' ? `<label class="po-frase">${ic('lapis')}<input type="text" maxlength="80" placeholder="Escreva uma frase" aria-label="Frase" value="${esc(e.frase)}" id="po-frase"></label>` : ''}
      <div class="po-ferr" role="tablist" aria-label="O que mudar">${FERRAMENTAS.map(([v, n, i]) => `<button role="tab" data-a="poFerr" data-v="${v}" aria-selected="${qual === v}">${ic(i)}<span>${n}</span></button>`).join('')}</div></div>`,
    depois() {
      const t = $('po-tela'), p = S.personal, src = p?.marca?.logo || p?.foto || ''; if (src !== logoDe) { logoDe = src; logo = null; if (src) { const i = new Image(); i.onload = () => { logo = i; mostrar(); }; i.src = src; } }
      mostrar(); dedo(t); if (qual === 'modelo') requestAnimationFrame(() => miniaturas(h)); const f = $('po-frase'); if (f) f.oninput = () => { e.frase = f.value; mostrar(); guardar(); };
      if (foto && $('po-mini')) $('po-mini').style.backgroundImage = `url(${foto.mini})`; const on = document.querySelector('.po-painel [aria-pressed=true]'); if (on && !dois) { const q = on.parentElement; q.scrollLeft = on.offsetLeft - q.clientWidth / 2 + on.clientWidth / 2; }
    } };
};

// ---------- o dedo: arrasta e aumenta o texto, o boneco ou a foto, o que estiver debaixo dele
function dedo(t) {
  const dedos = new Map(); let alvo = null, ini = null; const px = ev => { const r = t.getBoundingClientRect(), k = W / r.width; return { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * k }; };
  const dentro = (r, q, s = 30) => r && q.x > r.x - s && q.x < r.x + r.w + s && q.y > r.y - s && q.y < r.y + r.h + s, meio = () => { const l = [...dedos.values()]; return { x: l.reduce((a, p) => a + p.x, 0) / l.length, y: l.reduce((a, p) => a + p.y, 0) / l.length, d: l[1] ? Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) : 0 }; };
  const marco = () => { const v = lugar[alvo] || { x: 0, y: 0, e: 1, z: 1 }; ini = { m: meio(), v: { ...v } }; };
  t.onpointerdown = ev => { t.setPointerCapture(ev.pointerId); dedos.set(ev.pointerId, px(ev)); if (dedos.size === 1) { const q = px(ev); alvo = dentro(onde.texto, q) ? 'noTexto' : dentro(onde.boneco, q, 0) ? 'noBoneco' : escolhas().fundo === 'foto' ? 'naFoto' : onde.texto ? 'noTexto' : onde.boneco ? 'noBoneco' : null; } if (alvo) marco(); };
  t.onpointermove = ev => { if (!dedos.has(ev.pointerId) || !alvo) return; dedos.set(ev.pointerId, px(ev)); const m = meio(), k = ini.m.d ? m.d / ini.m.d : 1, foi = alvo === 'naFoto', lim = MU.lim; lugar[alvo] = { x: lim(ini.v.x + m.x - ini.m.x, -W, W), y: lim(ini.v.y + m.y - ini.m.y, -onde.H, onde.H), e: foi ? 1 : lim((ini.v.e || 1) * k, .35, 2.4), z: foi ? lim((ini.v.z || 1) * k, 1, 5) : 1 }; mostrar(); };
  t.onpointerup = t.onpointercancel = ev => { dedos.delete(ev.pointerId); if (dedos.size) marco(); else { const b = document.querySelector('.po-volta'); if (b && alvo && lugar[alvo]) b.hidden = false; } };
  t.onwheel = ev => { ev.preventDefault(); const q = px(ev); alvo = dentro(onde.texto, q) ? 'noTexto' : dentro(onde.boneco, q, 0) ? 'noBoneco' : escolhas().fundo === 'foto' ? 'naFoto' : null; if (!alvo) return; const v = lugar[alvo] || { x: 0, y: 0, e: 1, z: 1 }, k = Math.exp(-ev.deltaY / 700); lugar[alvo] = { ...v, ...(alvo === 'naFoto' ? { z: MU.lim((v.z || 1) * k, 1, 5) } : { e: MU.lim((v.e || 1) * k, .35, 2.4) }) }; mostrar(); };
}

// ---------- escolhas
const muda = (k, v) => { escolhas()[k] = v; desenhar(); };
acoes.postar = v => MU.ir(`postar:${v}`);
acoes.poFerr = v => { qual = v; desenhar(); };
acoes.poFundo = v => muda('fundo', v); acoes.poEfeito = v => muda('efeito', v); acoes.poCor = v => muda('cor', v); acoes.poLetra = v => muda('letra', v); acoes.poTinta = v => muda('tinta', v);
acoes.poModelo = v => { lugar.noTexto = null; muda('modelo', v); };
acoes.poPose = v => { const e = escolhas(); lugar.noBoneco = null; e.comFoto = !!v; if (v || e.fundo !== 'foto') e.pose = v; desenhar(); };
acoes.poDado = v => { const m = escolhas().mostra; m[v] = m[v] ? 0 : 1; desenhar(); };
acoes.poFormato = () => { const i = FORMATOS.findIndex(f => f[0] === escolhas().formato); lugar = { naFoto: lugar.naFoto }; muda('formato', FORMATOS[(i + 1) % FORMATOS.length][0]); };
acoes.poVolta = () => { lugar = {}; desenhar(); };
mudou.poCorLivre = el => muda('cor', el.value);
mudou.poFoto = async el => {
  const arq = el.files?.[0]; if (!arq) return; const url = URL.createObjectURL(arq);
  try {
    const i = new Image(); await new Promise((a, b) => { i.onload = a; i.onerror = b; i.src = url; });
    const q = Math.min(1, 2400 / Math.max(i.naturalWidth, i.naturalHeight)), t = document.createElement('canvas'); t.width = Math.round(i.naturalWidth * q); t.height = Math.round(i.naturalHeight * q); t.getContext('2d').drawImage(i, 0, 0, t.width, t.height);
    const m = document.createElement('canvas'), k = 120 / Math.min(t.width, t.height); m.width = t.width * k; m.height = t.height * k; m.getContext('2d').drawImage(t, 0, 0, m.width, m.height); t.mini = m.toDataURL('image/jpeg', .7);
    foto = t; lugar.naFoto = null; const e = escolhas(); e.fundo = 'foto'; e.comFoto = false; desenhar();
  } catch { avisar('Não deu para abrir essa foto', true); } finally { URL.revokeObjectURL(url); }
};

// ---------- sair daqui: pelo compartilhar do aparelho; onde não tem, a imagem é salva
const arquivo = async () => { const t = $('po-tela'), nada = escolhas().fundo === 'nada', tipo = nada ? 'image/png' : 'image/jpeg', b = await new Promise(r => t.toBlob(r, tipo, .93)); return new File([b], `treino-${new Date(+t.dataset.h).toLocaleDateString('sv')}.${nada ? 'png' : 'jpg'}`, { type: tipo }); };
const emTexto = f => new Promise(r => { const l = new FileReader(); l.onload = () => r(l.result.split(',')[1]); l.readAsDataURL(f); });
const baixa = f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
acoes.poSalvar = async () => { const f = await arquivo(); if (window.Aparelho?.imagem) { avisar(window.Aparelho.imagem(await emTexto(f), f.name, f.type, false) ? 'Salva na galeria' : 'Não deu para salvar', true); return; } baixa(f); avisar('Imagem salva', true); };
acoes.poPostar = async () => {
  const f = await arquivo(); if (window.Aparelho?.imagem) { if (!window.Aparelho.imagem(await emTexto(f), f.name, f.type, true)) avisar('Não deu para abrir', true); return; }
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (x) { if (x.name !== 'AbortError') { baixa(f); avisar('Imagem salva. Agora é só postar', true); } } return; }
  baixa(f); avisar('Imagem salva. Agora é só postar', true);
};
MU.postar = { contar, escolhas, foto: () => foto, onde: () => onde, lugar: () => lugar };
}
