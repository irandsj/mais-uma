// Deixa o app abrir sem internet depois da primeira visita (iPhone e navegador).
// Cada versão é guardada inteira e usada inteira, para nunca misturar arquivos de duas versões. A nova é baixada por trás; quando está inteira, a página pede a troca e recarrega sozinha (ver instalar.js).
// Mudou qualquer arquivo do app? Trocar o nome em COPIA, senão ninguém recebe a mudança.
const COPIA = 'mais-uma-v0.33-ad6e3f89';
// Até a primeira 0.6, a página não sabia pedir a troca e o F5 ficava preso na versão velha. Quem ainda tem uma dessas cópias é trocado por aqui.
const presa = l => l.some(n => /^mais-uma-\d/.test(n));
const ARQUIVOS = ['./', 'estilo.css', 'exemplo.js', 'exemplo-gente.js', 'privacidade.js', 'three.js', 'boneco-dados.js', 'boneco.js', 'movimentos.js', 'movimentos-mais.js', 'movimentos-novos.js', 'movimentos-leves.js', 'figura.js', 'dados.js', 'dados-mais.js', 'corpo.js', 'base.js', 'marca.js', 'icone.js', 'contas.js', 'palco.js', 'perto.js', 'acesso.js', 'carteira.js', 'telas.js', 'sua-marca.js', 'evitar.js', 'treinador.js', 'meus-exercicios.js', 'fabrica.js', 'fichas.js', 'tabela.js', 'previa.js', 'nuvem.js', 'conta.js', 'duvidas.js', 'ajuda.js', 'registros.js', 'acompanhar.js', 'estudio.js', 'feedback.js', 'conquistas.js', 'cobranca.js', 'atencao.js', 'chegada.js', 'cadastro.js', 'importar.js', 'fotos-dele.js', 'avaliacao.js', 'papel.js', 'cartaz.js', 'filtros.js', 'cartaz-mais.js', 'cartaz-novos.js', 'widgets.js', 'prontos.js', 'camera.js', 'postar-dedo.js', 'postar.js', 'deslizar.js', 'tempo.js', 'treino.js', 'instalar.js', 'manifest.webmanifest', 'icones/iphone-180.png', 'icones/icone-192.png'];
const guardar = c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })));
self.addEventListener('install', ev => ev.waitUntil(caches.open(COPIA).then(guardar).then(() => caches.keys()).then(l => { if (presa(l)) self.skipWaiting(); })));
self.addEventListener('message', ev => { if (ev.data === 'trocar') self.skipWaiting(); });
self.addEventListener('activate', ev => ev.waitUntil((async () => {
  const l = await caches.keys(); await Promise.all(l.filter(n => n.startsWith('mais-uma-') && n !== COPIA).map(n => caches.delete(n)));
  await self.clients.claim();
  if (presa(l)) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {}); // sem esperar: a página só abre depois que isto aqui termina
})()));
self.addEventListener('fetch', ev => {
  const r = ev.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  ev.respondWith(caches.open(COPIA).then(c => c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })).then(x => x || fetch(r)));
});
