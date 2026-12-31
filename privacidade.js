// Privacidade em palavras simples, baixar os próprios dados e apagar a conta. A tela é uma folha: abre no cadastro e na entrada, antes de haver conta, e nos Ajustes
{
const { $, S, EX, acoes, abrir, fechar, avisar, ic, esc } = MU;

const PARTES = [
  ['O que o personal vê', 'Do aluno: cadastro, treinos e atividades, cargas, comentários, peso, medidas e respostas de saúde.'],
  ['O que guardamos', 'Cadastro, fichas, avaliações, treinos, peso, medidas, respostas de saúde e recados.'],
  ['Do personal', 'Nome, WhatsApp, foto, marca, CREF, e-mail e a senha embaralhada.'],
  ['Mensalidade', 'O personal pode anotar o valor, o dia e os meses recebidos. Só o personal vê.'],
  ['Estúdio', 'Se o personal trabalha em um estúdio, o dono vê o nome dos alunos e quando treinaram. Ao passar para outro professor, os dados do aluno vão junto, menos a mensalidade.'],
  ['Onde fica', 'No celular e num servidor na nuvem da Cloudflare.'],
  ['Quem vê', 'O aluno e o personal, e o estúdio no que está dito acima. Quem cuida do aplicativo tem acesso ao servidor para mantê-lo no ar.'],
  ['Foto do treino', 'Não vai para o servidor. Só sai do celular se você postar ou mandar.'],
  ['Fotos do corpo', 'As fotos da avaliação ficam só no celular do personal.'],
  ['Carteira do CREF', 'A foto é conferida à mão e depois apagada. O número é consultado no conselho.'],
  ['IA na avaliação', 'Só se o personal pedir e o aluno deixar: idade, sexo, altura, objetivo, medidas, treinos, ficha e a pergunta do personal. Nome e contato não vão.'],
  ['IA na ajuda', 'Recebe só o que você pergunta ali.'],
  ['Quem é a IA', 'É a Claude, da empresa Anthropic.'],
  ['E-mail', 'Serve para o cadastro, para entrar e para receber senha nova.'],
  ['Por quanto tempo', 'Até você apagar. Cópias de segurança do servidor somem em até 30 dias.'],
  ['Como apagar', 'Em Ajustes, toque em Apagar minha conta.'],
  ['O que o personal fez', 'Ficha, cadastro e avaliações continuam com o personal quando o aluno apaga a conta.'],
];
acoes.privacidade = () => abrir('Privacidade', `<div class="priv">${PARTES.map(([t, f]) => `<section><h3>${t}</h3><p>${f}</p></section>`).join('')}</div><p class="nota">Texto simples desta fase de teste.</p>`);

// ---------- baixar: um .json com nomes em português, datas legíveis, sem senha nem chave
const FORA = new Set(['senha', 'chave', 'prova', 'sal', 'de', 'id', 'molde', 'exemplo', 'nova', 'semMarca']);
const NOMES = { zap: 'whatsapp', nasc: 'nascimento', txt: 'texto', obs: 'recado', min: 'minutos', ex: 'exercícios', avs: 'avaliações', anam: 'anamnese', cad: 'cadastro', ate: 'até', em: 'quando' };
const quandoFoi = n => new Date(n).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }), ehData = n => n > 1.5e12 && n < 4e12;
const item = ([e, series, reps, descanso, kg, , mais]) => ({ 'exercício': EX[e]?.nome || e, 'séries': series, 'repetições': reps, 'descanso (s)': descanso, ...(kg ? { 'carga (kg)': kg } : {}), ...(mais?.a ? { 'até': mais.a } : {}), ...(mais?.f ? { 'até a falha': true } : {}), ...(mais?.n ? { recado: mais.n } : {}), ...(mais?.t ? { 'se ocupado': EX[mais.t]?.nome || mais.t } : {}) });
function limpo(v) {
  if (typeof v === 'string') return v.startsWith('data:') ? '(imagem)' : v;
  if (typeof v === 'number') return ehData(v) ? quandoFoi(v) : v;
  if (Array.isArray(v)) return v.map(limpo);
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v).filter(([k]) => !FORA.has(k)).map(([k, x]) => [ehData(+k) ? quandoFoi(+k) : EX[k]?.nome || NOMES[k] || k, k === 'itens' && Array.isArray(x) ? x.map(item) : limpo(x)]));
}
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const ficha = a => a ? { 'início': a.desde || '', fim: a.ate || '', dias: Object.fromEntries(Object.entries(a.agenda || {}).map(([d, t]) => [SEMANA[d] || d, a.treinos?.find(x => x.id === t)?.nome]).filter(x => x[1])), treinos: limpo(a.treinos || []) } : null;
const meus = l => (l || []).filter(x => !x.exemplo);
function tudo() {
  const base = { aplicativo: 'Mais Uma', 'gerado em': quandoFoi(Date.now()) };
  if (S.papel === 'personal') return { ...base, quem: 'personal', cadastro: limpo({ ...S.treinador, 'e-mail de entrada': S.nuvem?.email }),
    alunos: meus(S.alunos).map(a => ({ nome: a.nome, ...limpo({ cad: a.cad, anam: a.anam, avs: a.avs, nota: a.nota }), ...(a.pag ? { mensalidade: { ...(a.pag.m > 1 ? { plano: `${a.pag.m} meses` } : {}), valor: a.pag.v / 100, dia: a.pag.dia, desde: a.pag.desde, recebidos: Object.keys(a.pag.ok || {}).sort() } } : {}), ficha: ficha(a) })), 'fichas prontas': limpo(S.fichas), ...(S.listasEvitar?.length ? { 'listas de evitar': S.listasEvitar.map(x => ({ nome: x.nome, exercícios: x.l.map(i => MU.EX[i]?.nome || i) })) } : {}),
    'não entra neste arquivo': 'O que os alunos anotaram nos treinos e as fotos do corpo, que ficam só neste celular.' };
  const a = MU.meuAluno();
  return { ...base, quem: 'aluno', nome: a?.nome || S.perfil.nome, objetivo: S.perfil.objetivo, personal: limpo(S.personal && { nome: S.personal.nome, zap: S.personal.zap }),
    cadastro: limpo(S.meucad[0] ?? a?.cad ?? null), 'saúde': limpo(S.anamnese), 'autorização da IA': limpo(S.autoriza), ficha: ficha(a), 'avaliações': limpo(a?.avs || []),
    'treinos feitos': limpo(meus(S.historico)), 'cargas antigas': (S.perfil.antigas || []).map(x => ({ 'exercício': EX[x.ex]?.nome || x.ex, 'carga (kg)': x.kg, 'repetições': x.reps, quando: quandoFoi(x.data) })), peso: limpo(meus(S.pesos)), medidas: limpo(meus(S.medidas)), 'respostas do personal': limpo(S.respostas) };
}
const emTexto = f => new Promise(r => { const l = new FileReader(); l.onload = () => r(l.result.split(',')[1]); l.readAsDataURL(f); });
const salva = f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); avisar(`Salvo em Downloads: ${f.name}`, true); };
// quando o celular não deixa entregar arquivo, o texto aparece para copiar
const paraCopiar = txt => abrir('Meus dados', `<label class="campo">Copie e guarde<textarea id="pv-txt" rows="10" readonly>${esc(txt)}</textarea></label><button class="grande" data-f="copia">Copiar</button>`,
  { async copia() { const c = $('pv-txt'); c.select(); try { await navigator.clipboard.writeText(c.value); } catch { document.execCommand('copy'); } avisar('Copiado', true); } });
acoes.baixarDados = async () => {
  const txt = JSON.stringify(tudo(), null, 2), f = new File([txt], 'meus-dados-mais-uma.json', { type: 'application/json' });
  // dentro do app Android não dá para baixar por link: abre o compartilhar do Android
  if (window.Aparelho) { if (!window.Aparelho.imagem?.(await emTexto(f), f.name, f.type, true)) paraCopiar(txt); return; }
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (x) { if (x.name === 'AbortError') return; } }
  salva(f);
};

// ---------- apagar, em duas etapas: o que some, e a palavra escrita
const souPersonal = () => S.papel === 'personal';
function apagarAqui() {
  if (souPersonal()) { MU.avaliacao?.esqueceTudo?.(); const fins = S.fins; MU.trocarTudo({}); S.fins = fins; }
  else if (!S.recebida) { const { leva } = S; Object.assign(S, MU.branco(MU.meuAluno()), { leva }); MU.sincronizar(); } // aluno de exemplo ou do próprio celular: só os registros
  else if (S.treinador || S.nuvem) { delete S.guardados[S.aluno]; Object.assign(S, MU.branco(), { recebida: null, personal: null, papel: null, aluno: null, convite: '' }); } // o personal que entrou como aluno não perde o que é dele
  else { const fins = S.fins; MU.trocarTudo({}); S.fins = fins; }
  MU.tema(); MU.guardar(); MU.aba(MU.casa()); avisar('Apagado', true);
}
async function apagar(botao) {
  const p = souPersonal(), chave = p ? S.nuvem?.chave : S.recebida?.chave;
  if (chave) {
    botao.disabled = true; botao.textContent = 'Apagando';
    const r = await MU.nuvem.pede('apagarConta', { chave, papel: p ? 'personal' : 'aluno', palavra: 'APAGAR' }, 20000);
    if (r.erro && r.erro !== 'saiu') { // "saiu": o acesso já não existe no servidor
      botao.disabled = false; botao.textContent = 'Apagar para sempre';
      const e = $('ap-erro'); if (e) e.textContent = r.erro === 'outro' ? 'A conta está aberta em outro celular. Apague por lá.' : r.erro === 'espere' ? 'Muitas tentativas. Espere um pouco.' : MU.nuvem.semRede() ? 'Sem internet. Nada foi apagado.' : 'Não deu agora. Nada foi apagado.';
      return;
    }
  }
  fechar(); apagarAqui();
}
const palavra = () => abrir('Escreva APAGAR', `<label class="campo">Para confirmar<input id="ap-palavra" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10" enterkeyhint="done" aria-describedby="ap-erro"></label><p id="ap-erro" class="recado" role="alert"></p><button class="contorno perigo" data-f="vai">Apagar para sempre</button>`,
  { vai(v, b) { if ($('ap-palavra').value.trim().toUpperCase() !== 'APAGAR') { $('ap-erro').textContent = 'Escreva APAGAR.'; return $('ap-palavra').focus(); } apagar(b); } });
acoes.apagarConta = () => {
  const some = souPersonal() ? '<p>Some sua conta, os alunos, as fichas, as avaliações e as fotos, neste celular e no servidor.</p>'
    : S.recebida ? '<p>Somem seus treinos, peso, medidas, respostas e o seu acesso.</p><p>A ficha, o cadastro e as avaliações continuam com o personal.</p>' : '<p>Somem deste celular seus treinos, peso, medidas e respostas.</p>';
  abrir('Apagar minha conta?', `${some}<p><b>Não dá para desfazer.</b></p><button class="contorno" data-f="baixa">Baixar meus dados antes</button><div class="dupla"><button class="contorno" data-f="fechar">Manter</button><button class="contorno perigo" data-f="segue">Continuar</button></div>`,
    { baixa() { acoes.baixarDados(); }, segue: palavra });
};
}

// o lembrete do cadastro diz para que serve cada dado, que é opcional, e pode ser dispensado
{
const { S, acoes, desenhar, ic } = MU;
const { pendente } = MU.cad;
MU.cad.pendente = () => pendente().flatMap(p => p.v !== 'dados' ? [p] : S.perfil.semCadastro ? [] : [{ ...p, nome: 'Completar cadastro', sub: 'Se quiser. Só seu personal vê.' }]);
MU.cad.lembrete = (so = '') => { const p = MU.cad.pendente().find(x => x.v === 'anamnese' || x.v === 'dados' && !so); return p ? `<section class="bloco"><button class="guarda" data-a="ir" data-v="${p.v}"><span class="txt"><b>${p.nome}</b><small>${p.sub}</small></span>${ic('seta')}</button>${p.v === 'dados' ? '<button class="contorno" data-a="semCadastro">Agora não</button>' : ''}</section>` : ''; };
acoes.semCadastro = () => { S.perfil.semCadastro = 1; desenhar(); };
}
