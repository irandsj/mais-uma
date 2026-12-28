// Deixa o app abrir sem internet depois da primeira visita (iPhone e navegador).
// Cada versão é guardada inteira e usada inteira, para nunca misturar arquivos de duas versões. A nova é baixada por trás e vale na próxima vez que o app abrir.
// Mudou qualquer arquivo do app? Trocar o nome em COPIA, senão ninguém recebe a mudança.
const COPIA = 'mais-uma-0.6-bc5f9954';
const ARQUIVOS = ['./', 'estilo.css', 'three.js', 'boneco-dados.js', 'boneco.js', 'movimentos.js', 'figura.js', 'dados.js', 'corpo.js', 'base.js', 'palco.js', 'acesso.js', 'telas.js', 'deslizar.js', 'treino.js', 'instalar.js', 'manifest.webmanifest', 'icones/iphone-180.png', 'icones/icone-192.png'];
const guardar = c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })));
self.addEventListener('install', ev => ev.waitUntil(caches.open(COPIA).then(guardar)));
self.addEventListener('activate', ev => ev.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('mais-uma-') && n !== COPIA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', ev => {
  const r = ev.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  ev.respondWith(caches.open(COPIA).then(c => c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })).then(x => x || fetch(r)));
});
