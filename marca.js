// A marca do personal: cor, letra e logo. Vale no aplicativo dele e no dos alunos dele. Sem marca, vale a do Mais Uma.
// Daqui só saem variáveis de cor e de letra para o estilo.css. O desenho das telas é um só para todos.
{
const { S, esc } = MU;
const CORES = [['laranja', 'Laranja', '#ff5a1f'], ['vermelho', 'Vermelho', '#d3202f'], ['rosa', 'Rosa', '#d11a5e'], ['roxo', 'Roxo', '#7b2fbe'], ['azul', 'Azul', '#1d5fd0'], ['agua', 'Verde-água', '#00857f'], ['verde', 'Verde', '#0b7a3b'], ['limao', 'Limão', '#b6e01f'], ['dourado', 'Dourado', '#c98a12'], ['grafite', 'Grafite', '#2b2b29']];
// nome, família, peso, espaço, caixa, canto. Só letras que o celular já tem: nada para baixar, e abre sem internet
const LETRAS = {
  forte: ['Forte', 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', 900, '-.035em', 'none', 24],
  estreita: ['Estreita', '"Avenir Next Condensed", "HelveticaNeue-CondensedBold", "Roboto Condensed", "Arial Narrow", sans-serif-condensed, sans-serif', 800, '-.005em', 'uppercase', 12],
  classica: ['Clássica', 'ui-serif, "New York", Georgia, "Noto Serif", serif', 700, '-.025em', 'none', 6],
  maquina: ['Máquina', 'ui-monospace, "SF Mono", "Cascadia Mono", Consolas, "Droid Sans Mono", monospace', 700, '-.06em', 'uppercase', 4],
};
const PAPEL = '#ecebe7', NOITE = '#121211', CARTAO_NOITE = '#242422', COR = CORES[0][2];

// ---------- contas de cor: contraste de verdade (WCAG), para todo texto se ler em qualquer cor escolhida
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = l => `#${l.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
const brilho = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contraste = (a, b) => { const x = brilho(a), y = brilho(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const mistura = (a, b, q) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * q)); };
const ate = (cor, rumo, fundo, minimo) => { let c = cor; for (let q = 0; q <= 1 && contraste(c, fundo) < minimo; q += .04) c = mistura(cor, rumo, q); return c; };
const sobre = c => contraste(c, '#ffffff') >= 4.5 ? '#ffffff' : [mistura(c, '#000000', .9), '#000000'].find(t => contraste(c, t) >= 4.5) || '#000000';
const matiz = h => { const [r, g, b] = rgb(h), M = Math.max(r, g, b), d = M - Math.min(r, g, b); if (d < 30) return null; const x = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return x * 60; };
const valida = c => /^#[0-9a-f]{6}$/i.test(c || '');
const paleta = cor => {
  const claro = ate(cor, '#000000', PAPEL, 1.3), escuro = ate(cor, '#ffffff', NOITE, 3.4), h = matiz(cor);
  return { claro, escuro, sobreClaro: sobre(claro), sobreEscuro: sobre(escuro), textoClaro: ate(claro, '#000000', '#dddbd4', 4.6), textoEscuro: ate(escuro, '#ffffff', '#34342f', 4.6), h };
};
const estilo = m => {
  const p = paleta(valida(m?.cor) ? m.cor : COR), l = LETRAS[m?.letra] || LETRAS.forte, dupla = (a, b) => `light-dark(${a}, ${b})`;
  const musculo = p.h == null ? dupla('#ff5a1f', '#ff6a30') : 'var(--marca)'; // marca sem cor (grafite): o músculo continua laranja, senão ele some no boneco
  return `--marca:${dupla(p.claro, p.escuro)};--sobre-marca:${dupla(p.sobreClaro, p.sobreEscuro)};--marca-texto:${dupla(p.textoClaro, p.textoEscuro)};--musculo:${musculo};--filtro:${p.h == null || Math.abs(p.h - 16) < 4 ? 'none' : `hue-rotate(${Math.round(p.h - 16)}deg)`};--letra:${l[1]};--peso:${l[2]};--espaco:${l[3]};--caixa:${l[4]};--canto:${l[5]}px`;
};

// de quem é a marca agora: no aplicativo do aluno, a do personal dele (o convite já traz a cor). Na primeira tela, a do Mais Uma
const daVez = () => !S.papel && S.convite && valida(S.corConvite) ? { cor: S.corConvite } : ['comeco', 'login'].includes(S.pilha?.[0]) && S.pilha.length === 1 ? null : (S.papel === 'personal' ? S.treinador : S.personal || S.treinador)?.marca || null;
const folha = document.createElement('style'); document.head.append(folha); let posta = null;
let lembrada = ''; // para a abertura do próximo dia já nascer na cor e no tema certos (ver index.html)
const lembrar = e => { const t = JSON.stringify({ cor: e.match(/--marca:([^;]+)/)[1], tema: S.config.tema, icone: MU.icone.aplicar(), logo: daVez()?.logo }); if (t === lembrada) return; lembrada = t; try { localStorage.setItem('mais-uma-abre', t); } catch { /* sem espaço: abre na cor do Mais Uma */ } };
const aplicar = prova => { const e = estilo(prova === undefined ? daVez() : prova); if (prova === undefined) lembrar(e); if (e === posta) return; posta = e; folha.textContent = `:root{${e}}`; };
const corDe = nome => getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
// a cor já resolvida para claro ou escuro, para quem precisa do número (a barra do celular e a imagem para postar)
const cores = (m = daVez()) => { const p = paleta(valida(m?.cor) ? m.cor : COR), n = MU.escuro(); return { marca: n ? p.escuro : p.claro, sobre: n ? p.sobreEscuro : p.sobreClaro, papel: n ? NOITE : PAPEL, giro: p.h == null ? 0 : p.h - 16 }; };

// o símbolo do Mais Uma, "+1": o mais na cor do texto e o um na cor pedida
const simbolo = (um = 'currentColor', classe = '') => `<svg class="${classe}" viewBox="8 15 81 70" fill="currentColor" aria-hidden="true"><rect x="10" y="49" width="36" height="12" rx="3"/><rect x="22" y="37" width="12" height="36" rx="3"/><path fill="${um}" d="M73 17h11a3 3 0 0 1 3 3v60a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V39l-7.500 4.400a3 3 0 0 1-4.500-2.600v-9.600a3 3 0 0 1 1.400-2.500L70 18z"/></svg>`, MAIS = simbolo();
// o selo: a logo que o personal mandou; sem ela, a foto ou as iniciais dele; sem personal, o sinal do Mais Uma
const selo = (p = S.papel === 'personal' ? S.treinador : S.personal, classe = '') => p?.marca?.logo ? `<span class="selo-marca ${classe}"><img src="${esc(p.marca.logo)}" alt=""></span>` : p && !p.exemplo ? MU.retrato(classe, p) : `<span class="selo-marca cheia ${classe}">${MAIS}</span>`;

// título gigante que sempre cabe: mede uma vez e encolhe só o necessário
const cabe = (el, maximo, minimo = 28) => { if (!el) return; el.style.fontSize = `${maximo}px`; const l = el.clientWidth, t = el.scrollWidth; if (t > l) el.style.fontSize = `${Math.max(minimo, Math.floor(maximo * l / t) - 1)}px`; };

// o nome que o aluno vê: o da marca, se o personal escreveu um; senão o dele
const nome = p => p?.marca?.nome || p?.nome || '';

MU.marca = { nome, simbolo, CORES, LETRAS, COR, PAPEL, NOITE, paleta, sobre, contraste, mistura, valida, estilo, aplicar, cores, corDe, selo, cabe, daVez, MAIS };
}
