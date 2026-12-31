// As fotos do corpo de um aluno, na avaliação. Ficam só no IndexedDB deste celular: não entram no estado do app, não vão ao servidor e o aluno não as recebe.
{
const { $, ic, acoes, mudou, abrir, fechar, avisar } = MU;
const POSES = [['frente', 'Frente'], ['lado', 'Lado'], ['costas', 'Costas']], LADO = 1200;
// a chave é aluno/data-da-avaliação/pose: apagar por começo de chave leva a avaliação ou o aluno inteiro
let aberto = null;
const banco = () => aberto ??= new Promise((a, b) => { const p = indexedDB.open('mais-uma-corpo', 1); p.onupgradeneeded = () => p.result.createObjectStore('foto'); p.onsuccess = () => a(p.result); p.onerror = () => { aberto = null; b(p.error); }; });
const faz = async (modo, f) => { const d = await banco(); return new Promise((a, b) => { const t = d.transaction('foto', modo), r = f(t.objectStore('foto')); t.oncomplete = () => a(r); t.onerror = t.onabort = () => b(t.error); }); };
const comeco = p => IDBKeyRange.bound(p, `${p}\uffff`);
const ler = async p => { const r = await faz('readonly', s => [s.getAllKeys(comeco(p)), s.getAll(comeco(p))]); return r[0].result.map((k, i) => [k, r[1].result[i]]); };
const por = l => faz('readwrite', s => { for (const [k, v] of l) s.put(v, k); });
// apaga e devolve o que apagou, para o "Desfazer"
const tira = async p => { const l = await ler(p); await faz('readwrite', s => { s.delete(comeco(p)); }); return l; };
// primeiro grava no lugar novo e só então apaga o velho: se faltar espaço, as fotos não se perdem
const muda = async (de, para) => { const l = await ler(`${de}/`); if (l.length) { await por(l.map(([k, v]) => [para + k.slice(de.length), v])); await tira(`${de}/`); } };

// gira como a câmera marcou e reduz. Passar pelo canvas também joga fora o lugar e a hora gravados no arquivo
async function reduzida(arquivo) {
  const img = await createImageBitmap(arquivo, { imageOrientation: 'from-image' }), e = Math.min(1, LADO / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * e); c.height = Math.round(img.height * e); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); img.close();
  return new Promise((a, b) => c.toBlob(x => x ? a(x) : b(Error('foto')), 'image/jpeg', .82));
}

// a tela deixa um lugar vazio para cada foto (data-foto) e aqui ele é preenchido
let urls = [], vez = 0;
async function encher() {
  const lugares = [...MU.tela.querySelectorAll('[data-foto]')], minha = ++vez; if (!lugares.length) return;
  let tem; try { tem = new Map((await Promise.all([...new Set(lugares.map(l => l.dataset.foto.split('/').slice(0, 2).join('/')))].map(p => ler(`${p}/`)))).flat()); } catch { tem = new Map(); }
  if (minha !== vez) return; urls.forEach(URL.revokeObjectURL); urls = [];
  for (const l of lugares) {
    const k = l.dataset.foto, f = tem.get(k), nome = l.dataset.nome, so = 'so' in l.dataset;
    if (f) { const u = URL.createObjectURL(f); urls.push(u); l.innerHTML = `<button class="fd-caixa" data-a="verFoto" data-v="${k}" aria-label="Ver a foto: ${nome}"><img src="${u}" alt=""></button>`; }
    else l.innerHTML = so ? '<span class="fd-caixa fd-nada">Sem foto</span>' : `<label class="fd-caixa fd-poe">${ic('mais')}<input type="file" accept="image/*" class="oculto" data-c="fotoCorpo" name="${k}" aria-label="Pôr a foto: ${nome}"></label>`;
    l.insertAdjacentHTML('beforeend', `<small>${l.dataset.legenda || nome}</small>`);
  }
  // na comparação, a pose sem foto nenhuma some
  for (const p of MU.tela.querySelectorAll('[data-par]')) p.hidden = !p.querySelector('img');
  const sem = $('fd-sem'); if (sem) sem.hidden = !!MU.tela.querySelector('[data-par] img');
}
mudou.fotoCorpo = async el => {
  const arquivo = el.files[0], k = el.name; el.value = ''; if (!arquivo) return; let foto;
  try { foto = await reduzida(arquivo); } catch { return avisar('Não deu para abrir essa foto'); }
  try { await por([[k, foto]]); } catch { return avisar('Não deu para guardar. O celular está sem espaço?'); }
  encher();
};
acoes.verFoto = async k => {
  const img = MU.tela.querySelector(`[data-foto="${k}"] img`); if (!img) return; const nome = img.closest('[data-foto]').dataset.nome;
  abrir(nome, `<img class="fd-grande" src="${img.src}" alt="Foto: ${nome}"><p class="nota">As fotos ficam só neste celular.</p><button class="link perigo so" data-f="apagar">Apagar foto</button>`, { async apagar() {
    fechar(); let antes; try { antes = await tira(k); } catch { return avisar('Não deu para apagar'); } encher(); avisar('Foto apagada', false, ['Desfazer', () => por(antes).then(encher)]);
  } });
};

const lugar = (k, nome, extra = '') => `<div class="fd" data-foto="${k}" data-nome="${nome}"${extra}></div>`;
const AVISO = '<p class="nota">As fotos ficam só neste celular.</p>';
// as três da avaliação
const secao = (aluno, data) => `<section class="bloco"><h2>Fotos</h2><div class="fd-tres">${POSES.map(([p, n]) => lugar(`${aluno}/${data}/${p}`, n)).join('')}</div>${AVISO}</section>`;
// duas datas, pose por pose. quando: os nomes das datas
const lado = (aluno, datas, quando) => `<section class="bloco"><h2>Fotos</h2>${POSES.map(([p, n]) => `<div data-par><h3>${n}</h3><div class="fd-duas">${datas.map((d, i) => lugar(`${aluno}/${d}/${p}`, n, ` data-so data-legenda="${quando[i]}"`)).join('')}</div></div>`).join('')}<p id="fd-sem" class="fraco" hidden>Sem fotos nessas datas</p>${AVISO}</section>`;

MU.fotos = { secao, lado, encher, tira, por, muda, tudo: () => faz('readwrite', s => { s.clear(); }) };
}
