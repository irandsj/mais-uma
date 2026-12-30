// A tela em que o personal escolhe a cor, a letra e a logo. Tudo vale na hora, e a prévia em cima é a tela do aluno no claro e no escuro
{
const { S, esc, ic, avisar, guardar, paginas, acoes, mudou } = MU, { CORES, LETRAS, COR, valida, selo, aplicar } = MU.marca, $ = i => document.getElementById(i);
const PADRAO = { cor: COR, letra: 'forte', logo: '' }, atual = () => ({ ...PADRAO, ...S.treinador.marca });
const deFora = c => !CORES.some(x => x[2] === c); // cor escolhida à mão ou tirada da logo

const celular = (tom, p) => `<div class="mini-tela" style="color-scheme:${tom}"><div class="mini-topo">${selo(p)}<b class="letra">${esc(p.nome)}</b></div>
  <span class="retrato-treino" data-boneco="peito,ombro,triceps"></span><b class="letra mini-nome">Peito e tríceps</b><span class="mini-bt">${ic('toca', 'cheio')}Começar</span></div>`;
const logoHtml = m => `<label class="logo-dele${m.logo ? ' tem' : ''}">${m.logo ? `<img src="${esc(m.logo)}" alt="Sua logo">` : ic('imagem')}<input type="file" accept="image/*" class="oculto" data-c="logo" aria-label="${m.logo ? 'Trocar a logo' : 'Escolher a logo'}"></label>
  <span class="txt">${m.logo ? '<button class="contorno" data-a="tiraLogo">Tirar</button>' : '<b>Escolher imagem</b>'}</span>`;

paginas.marca = () => {
  const m = atual(), fora = deFora(m.cor);
  return { titulo: 'Sua marca', semAbas: true, html: `<div class="previa-marca" role="img" aria-label="Como fica no celular do aluno, no claro e no escuro">${celular('light', S.treinador)}${celular('dark', S.treinador)}</div>
    <section class="bloco"><div class="linha-cor"><h2>Cor</h2>${MU.icone.desenho(m.cor)}</div><div class="cores-marca" role="group" aria-label="Cor">${CORES.map(([, n, c]) => `<button class="po-cor" data-a="cor" data-v="${c}" aria-label="${n}" aria-pressed="${m.cor === c}" style="--c:${c}"></button>`).join('')}
      <label class="po-cor livre" id="cor-livre" data-tem="${fora}" style="--c:${m.cor}"><input type="color" id="cor-outra" data-c="corLivre" value="${m.cor}" aria-label="Outra cor">${ic('mais')}</label></div></section>
    <section class="bloco"><h2>Letra</h2><div class="letras-marca" role="group" aria-label="Letra">${Object.entries(LETRAS).map(([id, [n, f, p, e, c, r]]) => `<button data-a="letra" data-v="${id}" aria-pressed="${m.letra === id}"><b aria-hidden="true" style="font-family:${esc(f)};font-weight:${p};letter-spacing:${e};text-transform:${c}">Aa</b><small>${n}</small></button>`).join('')}</div></section>
    <section class="bloco"><h2>Logo</h2><div class="linha-logo" id="logo-dele">${logoHtml(m)}</div></section>`,
    depois() { MU.bonecos($('tela'), COR); $('cor-outra').oninput = e => aplicar({ ...atual(), cor: e.target.value }); } };
};
// muda sem redesenhar a tela: os bonecos da prévia não piscam
function muda(o) {
  S.treinador.marca = { ...atual(), ...o }; guardar(); aplicar(); const m = atual(); if (MU.topo() !== 'marca') return;
  document.querySelectorAll('.cores-marca button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === m.cor));
  document.querySelectorAll('.letras-marca button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === m.letra));
  const l = $('cor-livre'); l.dataset.tem = deFora(m.cor); l.style.setProperty('--c', m.cor); $('cor-outra').value = m.cor; document.querySelector('.icone-app').outerHTML = MU.icone.desenho(m.cor);
  if ('logo' in o) { $('logo-dele').innerHTML = logoHtml(m); document.querySelectorAll('.mini-topo').forEach(t => { t.firstElementChild.outerHTML = selo(S.treinador); }); }
}
acoes.cor = c => muda({ cor: c });
acoes.letra = l => muda({ letra: l });
mudou.corLivre = c => valida(c.value) && muda({ cor: c.value.toLowerCase() });
acoes.tiraLogo = () => { const antes = atual().logo; muda({ logo: '' }); avisar('Logo tirada', false, ['Desfazer', () => muda({ logo: antes })]); };

// a cor que mais aparece na logo, sem contar branco, preto e cinza
function corDaLogo(img) {
  const t = document.createElement('canvas'); t.width = t.height = 48; const c = t.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, 48, 48);
  const p = c.getImageData(0, 0, 48, 48).data, l = new Map();
  for (let i = 0; i < p.length; i += 4) { const [r, g, b, a] = p.subarray(i, i + 4), d = Math.max(r, g, b) - Math.min(r, g, b); if (a < 200 || d < 60) continue; const k = `${r >> 5},${g >> 5},${b >> 5}`, x = l.get(k) || [0, 0, 0, 0]; x[0] += r; x[1] += g; x[2] += b; x[3]++; l.set(k, x); }
  const x = [...l.values()].sort((a, b) => b[3] - a[3])[0]; return x && x[3] > 40 ? `#${x.slice(0, 3).map(v => Math.round(v / x[3]).toString(16).padStart(2, '0')).join('')}` : '';
}
const CABE = 120_000; // letras do texto da imagem: vai junto com a ficha para o celular de cada aluno
mudou.logo = c => {
  const f = c.files?.[0], url = f && URL.createObjectURL(f), img = new Image(); if (!f) return; c.value = '';
  img.onload = () => {
    const w = img.naturalWidth || 320, h = img.naturalHeight || 320; let logo = '';
    for (const lado of [320, 240, 180, 128]) for (const tipo of ['image/png', 'image/webp']) { // PNG guarda o fundo transparente; se ficar pesado, WebP e depois menor
      if (logo) break; const k = Math.min(1, lado / Math.max(w, h)), t = document.createElement('canvas'); t.width = Math.max(1, Math.round(w * k)); t.height = Math.max(1, Math.round(h * k)); t.getContext('2d').drawImage(img, 0, 0, t.width, t.height);
      const d = t.toDataURL(tipo, .85); if (d.length <= CABE && d.startsWith(`data:${tipo}`)) logo = d;
    }
    const cor = logo && corDaLogo(img); URL.revokeObjectURL(url); if (!logo) return avisar('Essa imagem é pesada demais. Tente outra.');
    muda({ logo }); if (cor && cor !== atual().cor) avisar('Usar a cor da logo?', false, ['Usar', () => muda({ cor })]);
  };
  img.onerror = () => { URL.revokeObjectURL(url); avisar('Essa imagem não abriu. Tente outra.'); };
  img.src = url;
};
}
