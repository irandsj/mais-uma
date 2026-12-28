// Só quando o app está num endereço de internet de verdade: no APK (tem window.Aparelho), num arquivo aberto do computador ou dentro de outra página, nada disto roda.
(() => {
  const noSite = /^https?:$/.test(location.protocol) && !window.Aparelho && window.top === window;
  if (!noSite || document.documentElement.dataset.site === 'nao') return;
  document.documentElement.dataset.instalar = '';
  if (location.hostname === 'localhost' && !/[?&]copia\b/.test(location.search)) return; // no computador de quem desenvolve, a cópia guardada só atrapalha
  if ('serviceWorker' in navigator && window.isSecureContext) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
