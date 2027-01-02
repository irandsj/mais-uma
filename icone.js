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
let posto = '', manifesto = '';
// pelo navegador o ícone pode levar a logo do personal. No APK não: os ícones de lá já vêm prontos
const logoDaVez = () => !window.Aparelho && S.papel ? (S.papel === 'personal' ? S.treinador : S.personal)?.marca?.logo || '' : '';
// a logo num quadrado: fundo da própria imagem quando ela tem um; transparente ganha branco, ou escuro se a logo for clara. Comprida cabe inteira
function quadrado(img) {
  const w = img.naturalWidth || 320, h = img.naturalHeight || 320, tela = l => Object.assign(document.createElement('canvas'), { width: l, height: l });
  const m = tela(64).getContext('2d', { willReadFrequently: true }); m.drawImage(img, 0, 0, 64, 64); const p = m.getImageData(0, 0, 64, 64).data;
  let luz = 0, n = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 128) { luz += (p[i] * .2126 + p[i + 1] * .7152 + p[i + 2] * .0722) / 255; n++; }
  const cantos = [0, 63, 64 * 63, 64 * 64 - 1].map(k => k * 4), cheio = cantos.every(k => p[k + 3] > 250) && cantos.every(k => [0, 1, 2].every(c => Math.abs(p[k + c] - p[c]) < 12));
  const fundo = cheio ? `rgb(${p[0]},${p[1]},${p[2]})` : n && luz / n > .72 ? '#161615' : '#ffffff';
  return lado => { const t = tela(lado), c = t.getContext('2d'), k = Math.min(400 / w, 400 / h, 420 / Math.hypot(w, h)) * lado / 512; c.fillStyle = fundo; c.fillRect(0, 0, lado, lado); c.imageSmoothingQuality = 'high'; c.drawImage(img, (lado - w * k) / 2, (lado - h * k) / 2, w * k, h * k); return t.toDataURL('image/png'); };
}
const link = rel => document.querySelector(`link[rel=${rel}]`);
function poeLogo(logo, chave) {
  const img = new Image(); img.onload = () => {
    if (posto !== chave) return; const q = quadrado(img), grande = q(512), aqui = new URL('./', location.href).href;
    link('apple-touch-icon').href = q(180); link('icon').href = grande;
    if (matchMedia('(display-mode: standalone)').matches) return; // já instalado: não mexe no cadastro do aplicativo
    if (manifesto) URL.revokeObjectURL(manifesto);
    manifesto = URL.createObjectURL(new Blob([JSON.stringify({ name: 'Mais Uma', short_name: 'Mais Uma', lang: 'pt-BR', id: aqui, start_url: aqui, scope: aqui, display: 'standalone', orientation: 'portrait', background_color: '#ecebe7', theme_color: '#ecebe7', icons: ['any', 'maskable'].map(purpose => ({ src: grande, sizes: '512x512', type: 'image/png', purpose })) })], { type: 'application/manifest+json' }));
    link('manifest').href = manifesto;
  };
  img.src = logo;
}
const aplicar = () => {
  const i = daVez(), logo = logoDaVez(), chave = i + logo; if (chave === posto) return i; posto = chave;
  if (window.EXEMPLO) return i; // no exemplo, o ícone do aparelho fica como está
  if (window.Aparelho) window.Aparelho.icone?.(i); else window.porIcone?.(i); // sem logo (ou se ela não abrir), o ícone da cor
  if (logo) poeLogo(logo, chave); return i;
};
MU.icone = { aplicar, desenho, perto, daVez, NEUTRO, TODAS };
}
