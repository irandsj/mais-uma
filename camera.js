// A câmera dentro do app: o vídeo já aparece com o modelo e o filtro por cima, e a foto sai igual ao que se viu.
// Nada sai do celular. Onde o aparelho não deixa abrir a câmera aqui, o botão de tirar chama a câmera do próprio celular.
{
const { S, $, ic, acoes, avisar, guardar } = MU, Z = MU.cartaz;
const VIVO = navigator.mediaDevices?.getUserMedia && window.isSecureContext;
let corrente = null, video = null, quadro = null, nega = !VIVO, abrindo = false, conta = 0, volta = null, fila = 0, escala = .75, lento = 0, ultimo = 0;
const jeito = () => S.camera ||= { lado: 'environment', espera: 0, pode: false };

function para() { cancelAnimationFrame(fila); clearInterval(volta); volta = null; conta = 0; corrente?.getTracks().forEach(t => t.stop()); corrente = null; if (video) { video.srcObject = null; video.remove(); video = null; } if (quadro) { quadro.width = quadro.height = 0; quadro = null; } }
const naTela = () => document.querySelector('.post.camera');

// o quadro que vai para dentro da imagem: pequeno quando tem filtro, para o vídeo não engasgar
function tira(lado) {
  const w = video.videoWidth, h = video.videoHeight, q = Math.min(1, lado / Math.max(w, h)), t = lado > 1400 ? document.createElement('canvas') : quadro ||= document.createElement('canvas'), L = Math.round(w * q), A = Math.round(h * q);
  if (t.width !== L || t.height !== A) { t.width = L; t.height = A; } const c = t.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); if (jeito().lado === 'user') { c.translate(L, 0); c.scale(-1, 1); } c.drawImage(video, 0, 0, L, A); return t;
}
function roda(agora) {
  if (!naTela() || !corrente) return para(); fila = requestAnimationFrame(roda); if (video.readyState < 2 || agora - ultimo < 30) return; ultimo = agora; if (!amostra) { amostra = copiaPequena(video, jeito().lado === 'user'); miniaturas(); }
  const t0 = performance.now(), filtro = !!MU.postar.escolhas().filtro, t = tira(filtro ? 480 : 1280); if (filtro) Z.larga(t); MU.postar.aoVivo(t, escala);
  // aparelho mais fraco: o desenho por cima fica menos fino, e o vídeo segue solto
  lento = lento * .9 + (performance.now() - t0) * .1; if (lento > 34 && escala > .45) { escala = .45; lento = 0; }
}
// a fileira de filtros só aparece a pedido, e a escolha vale enquanto a câmera está na tela
let filtrando = false;
// ---------- os filtros em miniatura, com a própria imagem da câmera (ou a foto que já tem), parada
let amostra = null, olho = null;
function copiaPequena(de, espelho) { const w = de.videoWidth || de.width, h = de.videoHeight || de.height, L = 96, A = Math.round(L * 4 / 3), q = Math.max(L / w, A / h), t = document.createElement('canvas'); t.width = L; t.height = A; const c = t.getContext('2d'); if (espelho) { c.translate(L, 0); c.scale(-1, 1); } c.drawImage(de, (L - w * q) / 2, (A - h * q) * .4, w * q, h * q); return t; }
function pintaMini(t) {
  const de = amostra, id = t.dataset.f; if (!de) return; t.width = de.width; t.height = de.height; const c = t.getContext('2d'), marca = MU.marca.valida(S.personal?.marca?.cor) ? S.personal.marca.cor : MU.marca.COR;
  c.drawImage(id ? Z.revela(de, id, marca) : de, 0, 0, t.width, t.height); if (id) Z.acaba(c, [0, 0, t.width, t.height], id, 1);
}
// a fila que aparece muda o tamanho do visor: os cantos acompanham
const enquadraJa = () => requestAnimationFrame(() => dispatchEvent(new Event('resize')));
function miniaturas() {
  const q = document.querySelector('.po-cam-fila'); if (!q) return; const b = document.querySelector('.po-filtros'); b.hidden = !amostra; b.setAttribute('aria-expanded', filtrando); q.hidden = !amostra || !filtrando; enquadraJa(); if (!amostra) return; olho?.disconnect(); olho = new IntersectionObserver(vs => vs.forEach(x => { if (x.isIntersecting) { olho.unobserve(x.target); pintaMini(x.target); } }), { root: q, rootMargin: '0px 60px' }); q.querySelectorAll('canvas').forEach(t => olho.observe(t));
}

function mostra() {
  const p = naTela(); if (!p) return; const j = jeito(), e = MU.postar.escolhas(); p.dataset.viva = !!corrente; p.dataset.nega = nega;
  const n = p.querySelector('.po-disparo span'); if (n) n.textContent = conta ? 'Parar' : corrente || nega ? 'Tirar foto' : 'Abrir câmera';
  const k = $('po-conta'); if (k) { k.textContent = conta || ''; k.hidden = !conta; }
  const f = p.querySelector('.po-filtros span'); if (f) f.textContent = e.filtro && Z.FILTROS[e.filtro] ? `Filtros: ${Z.FILTROS[e.filtro][0]}` : 'Filtros';
  p.querySelectorAll('[data-a=poCamFiltro]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === e.filtro));
  const r = $('po-espera'); if (r) { r.setAttribute('aria-label', j.espera ? `Contar ${j.espera} segundos antes da foto` : 'Tirar a foto na hora'); r.querySelector('span').textContent = j.espera ? `${j.espera}s` : ''; r.setAttribute('aria-pressed', !!j.espera); }
}
async function abre() {
  if (nega || abrindo || corrente) return; abrindo = true; const j = jeito();
  try {
    const m = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: j.lado }, width: { ideal: 1920 }, height: { ideal: 1440 } } });
    if (!naTela() || document.hidden) { m.getTracks().forEach(t => t.stop()); return; }
    corrente = m; m.getVideoTracks()[0]?.addEventListener('ended', () => { if (corrente === m) { para(); mostra(); MU.postar.pinta(); } });
    video = document.createElement('video'); video.muted = true; video.playsInline = true; video.setAttribute('playsinline', ''); video.className = 'po-video'; video.srcObject = m; naTela().append(video); await video.play(); if (corrente !== m) return; j.pode = true; guardar(); fila = requestAnimationFrame(roda);
  } catch (x) {
    para(); if (x.name === 'AbortError') return; const nao = x.name === 'NotAllowedError', app = !!window.Aparelho; j.pode = false; guardar();
    if (!(nao && app)) { nega = true; if (naTela()) MU.desenhar(); } // no app instalado, um novo toque pergunta de novo
    avisar(nao ? app ? 'Sem acesso à câmera. Use a galeria ou libere nos ajustes.' : 'Câmera bloqueada. Toque em Tirar foto para usar a do celular.' : 'Não deu para abrir aqui. Toque em Tirar foto para usar a do celular.', true);
  } finally { abrindo = false; mostra(); }
}
function clica() {
  if (!corrente || !video?.videoWidth) return; const t = tira(2400); clearInterval(volta); volta = null; conta = 0; if (S.config.vibrar) navigator.vibrate?.(30); para(); MU.postar.usa(t);
}
acoes.poDispara = () => {
  if (!corrente) return abre(); if (volta) { clearInterval(volta); volta = null; conta = 0; return mostra(); }
  const s = jeito().espera; if (!s) return clica(); conta = s; mostra(); volta = setInterval(() => { if (--conta > 0) return mostra(); clica(); }, 1000);
};
acoes.poVira = () => { const j = jeito(); j.lado = j.lado === 'user' ? 'environment' : 'user'; guardar(); para(); abre(); };
acoes.poEspera = () => { const j = jeito(), l = [0, 3, 10]; j.espera = l[(l.indexOf(j.espera) + 1) % l.length]; guardar(); mostra(); };
acoes.poCamFiltro = v => { const e = MU.postar.escolhas(); e.filtro = v; e.forca = 1; guardar(); mostra(); if (!corrente) MU.postar.pinta(); };
acoes.poCamFiltros = () => { filtrando = !filtrando; miniaturas(); if (filtrando) document.querySelector('.po-cam-fila [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); };
document.addEventListener('visibilitychange', () => { if (document.hidden) para(); else if (naTela() && jeito().pode) abre(); mostra(); });
addEventListener('pagehide', para);

// a foto fica guardada no celular até a próxima, no máximo por um dia: fechar o app sem querer não perde a foto
const banco = () => new Promise((a, b) => { const p = indexedDB.open('mais-uma-foto', 1); p.onupgradeneeded = () => p.result.createObjectStore('foto'); p.onsuccess = () => a(p.result); p.onerror = () => b(p.error); });
const pede = async (modo, f) => { try { const b = await banco(), r = await new Promise((a, n) => { const t = b.transaction('foto', modo), p = f(t.objectStore('foto')); t.oncomplete = () => a(p.result); t.onerror = () => n(t.error); }); b.close(); return r; } catch { return null; } };
const DIA = 864e5;
MU.camera = {
  // o que muda na tela quando a câmera abre aqui dentro
  topo: () => nega ? '' : `<span class="po-cima"><button class="icone" data-a="poEspera" id="po-espera" aria-label="Contar antes da foto">${ic('relogio')}<span></span><small aria-hidden="true">Tempo</small></button><button class="icone" data-a="poVira" aria-label="Virar a câmera">${ic('vira')}<small aria-hidden="true">Virar</small></button></span>`,
  disparo: () => nega ? '' : '<button class="po-disparo" data-a="poDispara"><i></i><span>Abrir câmera</span></button>',
  filtro: () => (filtrando &&= !!naTela(), `<button class="po-filtros" data-a="poCamFiltros" aria-expanded="false" hidden>${ic('filtro')}<span>Filtros</span></button><div class="po-cam-fila" aria-label="Filtros" hidden>${[['', ['Normal']], ...Object.entries(Z.FILTROS)].map(([v, [n]]) => `<button data-a="poCamFiltro" data-v="${v}" aria-pressed="${MU.postar.escolhas().filtro === v}"><canvas data-f="${v}" width="96" height="128" aria-hidden="true"></canvas><span>${n}</span></button>`).join('')}</div>`),
  async entra() { const tem = MU.postar.foto(); amostra = tem ? copiaPequena(tem) : null; miniaturas(); mostra(); if (tem) document.querySelector('.po-cam-fila [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); if (nega || corrente) return; let pode = jeito().pode; try { const p = await navigator.permissions?.query({ name: 'camera' }); if (p && !window.Aparelho) pode = p.state === 'granted'; } catch { /* onde não dá para perguntar, vale o que aconteceu da última vez */ } if (pode && naTela()) abre(); },
  viva: () => !!corrente && !!naTela(), para, dentro: () => !nega,
  guarda: (t, data) => new Promise(r => t.toBlob(r, 'image/jpeg', .92)).then(b => b && pede('readwrite', s => s.put({ data, em: Date.now(), b }, 'ultima'))),
  busca: async data => { const v = await pede('readonly', s => s.get('ultima')); if (!v) return null; if (Date.now() - v.em > DIA) { MU.camera.esquece(); return null; } return v.data === data ? v.b : null; },
  esquece: () => pede('readwrite', s => s.delete('ultima')),
};
}
