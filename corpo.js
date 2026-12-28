// Corpo desenhado com os músculos pintados. Só a metade direita é desenhada; a outra é o espelho dela.
{
const PELE = 'M50 22H55.4C55.4 28 57 31 62 32.8C70 34 74.6 38 75.3 46C76 52 77.4 58 79 64.5C81.6 71 83.2 80 84 88L86 96C86.4 101 81.6 102 80.6 98L79 89C76 82 73.2 75 71.8 67.5C70.8 61 69.4 56 68 51.5C67.6 60 66.2 68 64.6 75C64 82 65.6 88 67.2 95C69.4 105 69 119 66.6 132C66.2 140 67.8 148 66.6 158C65.4 168 63.4 176 62.8 183L66 190C66.4 193 57 193 56.6 190L57 183C56 172 54.4 164 54.9 154C55.4 146 55.4 140 54.9 134C53.8 122 52 112 50.6 103H50Z';
const FRENTE = {
  trapezio: 'M55.8 27.5C56.8 30.8 58.4 32.4 62 33.5L55 35L52.6 32Z',
  ombro: 'M64 34.2C70.4 34.6 74.2 39 74.6 46C74.6 48.6 73.6 50.2 72.2 50.6C71 45.4 68.6 40 63 36.4Z',
  peito: 'M51 38C55.6 35.6 62 36 66.4 40.2C68 44.4 67.2 48.6 63.6 50.6C58.6 52.8 53.8 52 51 49.4Z',
  biceps: 'M69 49.4C70.6 51.8 73 52.2 75 51C76 56 77 60.6 77.4 64.6C76 67.2 73.8 67 72.6 65C71.2 60 70 55 69 49.4Z',
  antebraco: 'M73 68.6C75 70 77.4 69.4 78.8 67C81 73 82.2 81 82.8 87.4L80 88C77.4 81 74.4 76 73 68.6Z',
  abdomen: 'M51 53.6H56.4Q57.2 53.6 57.2 54.6V59.4H51ZM51 61H57.2V67.4H51ZM51 69H57.2V75.6H51ZM51 77.2H57.2C57.6 85 55.4 92 51 97.4ZM58.8 54C62 53.4 65 52.4 66.4 51.4C66 60 64.6 68 63.2 75C62.6 80 63.6 85 64.8 89.4C61 88 58.8 83 58.8 77Z',
  adutores: 'M51.2 101.500C52.600 104 54 110 54.700 118C55 122 55.200 126 55.200 129.500C54.400 126.500 53.400 121 52.600 115C52 110 51.500 106 51.200 101.500Z',
  quadriceps: 'M59.6 97C63 94.8 66 96.8 67 102C68.2 113 67.2 123 65.2 131.4C62.2 133 59.4 130 58.6 124C57.4 114 57.6 105 59.6 97ZM52.4 106C54.6 102.6 56.6 100.4 57.8 99.4C56.4 108 56.4 118 57.6 127C57.6 131.6 56.2 132.4 55.4 130C54.6 121 53.4 113 52.4 106Z',
  panturrilha: 'M58.4 141.6C61 139 65 140 65.6 144.4C66.6 152 65 163 62.6 173.6C60 171 58 160 57.6 152Z'
};
const COSTAS = {
  trapezio: 'M51 25.6H54.4C56 31 58.4 33.2 63 34.6C58.4 37.4 55 45 52.8 56L51 59Z',
  ombro: 'M64.6 35C70.4 34.8 74.2 39 74.6 46C74.6 48.2 73.6 50 72.2 50.4C70 46.4 66 42 60.6 38.6Z',
  costas: 'M59.4 40C64 42 67 45.6 67.4 50C67.4 57 66 64 64 70C60.4 73.4 56.4 72 53.8 66.4C53.4 57 55.4 46 59.4 40Z',
  triceps: 'M69 49.4C70.6 51.8 73 52.2 75 51C76 56 77 60.6 77.4 64.6C76 67.2 73.8 67 72.6 65C71.2 60 70 55 69 49.4Z',
  antebraco: FRENTE.antebraco,
  lombar: 'M51 62C52.8 69 55.6 73.6 60 75L61.6 84.4C57.4 83.2 53.6 85 51 88.6Z',
  gluteo: 'M51 91C54 86 61.6 85.4 66 91C68.4 97 68 103.4 65.4 106.6C60 109.6 54 108.6 51 104.6Z',
  posterior: 'M53 109.4C57 111.6 62.4 111.4 67 108.6C67.4 118 66.4 126 64.4 133.6C62.4 130.4 60 129.8 58.4 131C57 132 56.2 133.4 55.8 135C55.2 125 53.8 117 53 109.4Z',
  panturrilha: 'M56.4 142.6C58.4 138.4 62 138.4 64.6 142C67.2 148 66.2 157 63.2 164.6C61.6 161.6 60.2 161.4 59.2 163.6C56.6 158 55.4 149 56.4 142.6Z'
};
const DE_TRAS = ['costas', 'triceps', 'lombar', 'gluteo', 'posterior'], EMBAIXO = ['quadriceps', 'adutores', 'gluteo', 'posterior', 'panturrilha'];
const duas = d => `<path d="${d}"/><path d="${d}" transform="matrix(-1 0 0 1 100 0)"/>`;
function lado(mapa, mus, mus2, x) {
  const partes = Object.entries(mapa).map(([k, d]) => `<g class="${mus.includes(k) ? 'm1' : mus2.includes(k) ? 'm2' : 'm0'}">${duas(d)}</g>`).join('');
  return `<g transform="translate(${x})"><g class="pele"><ellipse cx="50" cy="13" rx="8.2" ry="10.6"/>${duas(PELE)}</g>${partes}</g>`;
}
window.CORPO = {
  // Os dois lados do corpo, para a tela do exercício.
  inteiro: (mus, mus2 = []) => `<svg class="corpo" viewBox="8 0 164 194" aria-hidden="true">${lado(FRENTE, mus, mus2, 0)}${lado(COSTAS, mus, mus2, 80)}</svg>`,
  // Um recorte só com a parte trabalhada, para as listas.
  recorte(mus, mus2 = []) {
    const atras = DE_TRAS.includes(mus[0]), baixo = mus.filter(m => EMBAIXO.includes(m)).length; // o primeiro músculo da lista escolhe o lado
    const quadro = baixo === 0 ? '7 12 86 86' : baixo === mus.length ? '5 80 90 90' : '2 -2 96 196';
    return `<svg class="corpo" viewBox="${quadro}" aria-hidden="true">${lado(atras ? COSTAS : FRENTE, mus, mus2, 0)}</svg>`;
  }
};
}
