// A foto da carteira do CREF: é ela que dá o símbolo de verificado, depois que uma pessoa confere.
// A foto é um documento: fica só na memória até ser enviada, nunca no que o aplicativo guarda no celular.
(() => {
const { S, ic, esc, paginas, acoes, mudou, avisar } = MU, $ = id => document.getElementById(id);
const PRONTA = 270_000; // letras que a foto pode ter: o servidor aceita até 280 mil
let foto = '', indo = false;

// ---------- no Perfil, abaixo do CREF: como ele está e o que falta fazer
const noConselho = {}, bilhete = (i, t) => `<p class="nota sinal">${ic(i)}<span>${t}</span></p>`;
const pede = t => `<button class="contorno" type="button" data-a="carteira">${ic('camera')}${t}</button>`;
function achado(p) { // o que a busca pública do conselho respondeu. É só um aviso: quem decide é a pessoa que confere a foto
  if (p.crefAchado !== 'nome') return { nada: bilhete('alerta', 'Não achei esse CREF no conselho. Confira o número.'), inativo: bilhete('alerta', 'No conselho, esse registro não está ativo.') }[p.crefAchado] || '';
  const c = p.cref; if (!(c in noConselho)) { noConselho[c] = ''; MU.nuvem.buscarCref(c).then(r => { noConselho[c] = r.nome || ''; MU.mostraCref(); }); } // o nome do registro vem uma vez, para a pessoa só tocar
  return bilhete('alerta', 'No conselho, esse CREF está com outro nome.') + (noConselho[c] && `<button class="link" type="button" data-a="nomeDoCref">Usar ${esc(noConselho[c])}</button>`);
}
MU.estadoCref = () => {
  const p = S.treinador; if (!p.cref) return ''; if (p.verificado) return `<p class="nota sinal">${MU.verificado(p)}Verificado</p>`;
  if (p.crefEstado === 'indo') return '<p class="nota">Conferindo…</p>'; if (p.crefEstado === 'outro') return bilhete('alerta', 'Esse CREF já está em outra conta.');
  if (p.crefEstado === 'fila') return `${bilhete('relogio', 'Foto enviada. Agora é só esperar a conferência.')}<button class="link" type="button" data-a="carteira">Mandar outra foto</button>`;
  if (p.crefEstado === 'nao') return bilhete('alerta', `A foto não serviu. ${esc(p.crefMotivo || '')}`) + pede('Mandar outra foto');
  return achado(p) + (p.crefAchado ? '' : '<p class="nota">Mande a foto da carteira para ganhar o símbolo de verificado.</p>') + pede('Mandar foto da carteira');
};
acoes.nomeDoCref = () => { const n = noConselho[S.treinador.cref]; if (!n) return; $('p-nome').value = n; mudou.dele($('p-nome')); MU.guardar(); };
acoes.carteira = () => { if (!S.nuvem) return MU.ir('conta'); foto = ''; MU.ir('carteira'); }; // sem conta, não há onde guardar

// ---------- a página: tirar ou escolher, olhar e mandar
const escolher = (camera, i, t) => `<label class="contorno arquivo"><input type="file" accept="image/*"${camera ? ' capture="environment"' : ''} data-c="fotoDaCarteira">${ic(i)}<span>${t}</span></label>`;
paginas.carteira = () => {
  const p = S.treinador; if (!p?.cref || p.verificado) foto = '';
  return { titulo: 'Carteira do CREF', html: p?.verificado ? `<section class="bloco">${MU.estadoCref()}</section>` : `<section class="bloco carteira">
    ${foto ? `<img class="moldura" src="${foto}" alt="A foto que você escolheu"><h2>Dá para ler o nome e o número?</h2>` : `<div class="moldura vazia" aria-hidden="true">${ic('perfil')}<i></i><i></i><i></i></div><h2>Mostre o lado com o nome e o número</h2>`}
    <p class="nota">A foto é só para conferir. Depois ela é apagada.</p><p id="ct-erro" class="recado" role="alert"></p>
    ${foto ? `<button class="grande" id="ct-manda" data-a="mandaCarteira">Mandar</button><button class="link so" data-a="outraCarteira">Trocar a foto</button>` : `<div class="dupla">${escolher(true, 'camera', 'Tirar foto')}${escolher(false, 'imagem', 'Galeria')}</div>`}</section>` };
};
acoes.outraCarteira = () => { if (indo) return; foto = ''; MU.desenhar(); };
const erro = t => { if ($('ct-erro')) $('ct-erro').textContent = t; };
// diminui até caber, sem deixar a letra da carteira sumir
function encolhe(img) {
  const q = document.createElement('canvas'), maior = Math.max(img.naturalWidth, img.naturalHeight); if (!maior) return '';
  for (const [lado, nitidez] of [[1500, .82], [1500, .7], [1300, .7], [1100, .7], [1000, .6], [800, .55]]) {
    const e = Math.min(1, lado / maior); q.width = Math.max(1, Math.round(img.naturalWidth * e)); q.height = Math.max(1, Math.round(img.naturalHeight * e)); const x = q.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, q.width, q.height); x.drawImage(img, 0, 0, q.width, q.height); const t = q.toDataURL('image/jpeg', nitidez); if (t.length <= PRONTA) return t;
  }
  return '';
}
mudou.fotoDaCarteira = c => {
  const f = c.files?.[0], url = f && URL.createObjectURL(f), img = new Image(); if (!f) return; c.value = '';
  const fim = t => { URL.revokeObjectURL(url); if (MU.topo() !== 'carteira') return; if (!t) return erro('Essa foto não abriu. Tente outra.'); foto = t; MU.desenhar(); };
  img.onload = () => { let t = ''; if (Math.max(img.naturalWidth, img.naturalHeight) < 400) { URL.revokeObjectURL(url); return erro('Essa foto é pequena demais para ler. Tente outra.'); } try { t = encolhe(img); } catch { /* sem memória para a foto */ } fim(t); };
  img.onerror = () => fim(''); img.src = url;
};
acoes.mandaCarteira = async () => {
  if (indo || !foto) return; const b = $('ct-manda'); indo = true; b.disabled = true; b.textContent = 'Mandando…'; erro('');
  let r; try { r = await MU.nuvem.carteira(foto); } catch { r = { erro: 'servidor' }; } finally { indo = false; }
  if (!r.erro) { foto = ''; MU.guardar(); if (MU.topo() === 'carteira') MU.voltar(); if (r.cref === 'fila') avisar('Foto enviada'); return; }
  if (!b.isConnected) return; b.disabled = false; b.textContent = 'Mandar';
  erro(r.erro === 'espere' ? 'Você já mandou muitas fotos hoje. Tente amanhã.' : r.erro === 'outro' ? 'Sua conta está aberta em outro celular.' : MU.nuvem.semRede() ? 'Sem internet. Ligue o Wi-Fi ou os dados móveis e tente de novo.' : 'A foto não foi. Tente de novo daqui a pouco.');
};
})();
