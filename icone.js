// O ícone do aplicativo na cor do personal: no Android ele troca sozinho; no iPhone fica o que valia quando a pessoa o pôs na Tela de Início.
// Ícone não aceita cor inventada na hora. Cada cor daqui já tem o seu pronto (python android/icones.py), e a marca usa a mais parecida.
// Só acrescentar cores, nunca tirar: no Android, quem estivesse usando uma que sumiu ficaria sem o ícone na tela.
{
const { S } = MU, { simbolo, valida, COR } = MU.marca;
const CORES = {
  padrao: 'ff5a1f d3202f d11a5e 1d5fd0 00857f 0b7a3b c98a12 8c8c86 b7636b ca5a1c a9741b 52941d 6c8b5b 258dae 1b7fea 7963f5 7a77bb ba28eb d8249f 5c5c58',
  clara: 'b6e01f f98c96 e7a22d bfb52f 74cc30 33ce9a 32c2f0 a9a6f9 d88ef9 f982c9 fcc8cb fbcf92 42fabb 45f3f3 a6e2fb ecebe7 b9b8b2',
  escura: '7b2fbe 2b2b29 8e1331 7d3408 544f09 125b42 10556b 4c18c0 721492 851161 161615 14265c',
};
const DESENHO = { padrao: ['#161615', '#ffffff'], clara: ['#00000073', '#161615'], escura: ['#ffffff8c', '#ffffff'] }; // o "+" e o "1" em cada tipo de fundo
const NEUTRO = '8c8c86'; // antes de saber quem é o personal: um cinza que combina com qualquer marca

// distância entre cores do jeito que o olho vê (OKLab)
const lab = h => { const [r, g, b] = [0, 2, 4].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const TODAS = Object.entries(CORES).flatMap(([tipo, l]) => l.split(' ').map(c => ({ c, tipo, lab: lab(c) })));
const perto = cor => { const a = lab(cor.slice(1).toLowerCase()); return TODAS.reduce((x, y) => { const d = Math.hypot(...y.lab.map((v, i) => v - a[i])); return d < x.d ? { ...y, d } : x; }, { d: 9 }); };

const daVez = () => S.papel ? perto([(S.papel === 'personal' ? S.treinador : S.personal)?.marca?.cor].find(valida) || COR).c : S.convite && valida(S.corConvite) ? perto(S.corConvite).c : NEUTRO;
const desenho = (cor, classe = '') => { const i = perto(cor), [mais, um] = DESENHO[i.tipo]; return `<span class="icone-app ${classe}" role="img" aria-label="Ícone do aplicativo" style="background:#${i.c};color:${mais}">${simbolo(um)}</span>`; };
let posto = '';
const aplicar = () => { const i = daVez(); if (i === posto) return i; posto = i; if (window.Aparelho) window.Aparelho.icone?.(i); else window.porIcone?.(i); return i; };
MU.icone = { aplicar, desenho, perto, daVez, NEUTRO, TODAS };
}
