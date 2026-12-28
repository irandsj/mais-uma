// Só quando o app está num endereço de internet de verdade: no APK (tem window.Aparelho), num arquivo aberto do computador ou dentro de outra página, nada disto roda.
(() => {
  const noSite = /^https?:$/.test(location.protocol) && !window.Aparelho && window.top === window;
  if (!noSite || document.documentElement.dataset.site === 'nao') return;
  document.documentElement.dataset.instalar = '';
  if (location.hostname === 'localhost' && !/[?&]copia\b/.test(location.search)) return; // no computador de quem desenvolve, a cópia guardada só atrapalha
  if (!('serviceWorker' in navigator && window.isSecureContext)) return;

  // Versão nova: baixa por trás e troca sozinha, sem ninguém precisar fechar o app. Nunca no meio de um treino nem de algo que a pessoa está fazendo.
  const sw = navigator.serviceWorker; let mexeu = false, tinha = !!sw.controller, indo = false;
  for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { mexeu = true; }, { capture: true, once: true });
  const livre = () => {
    const S = window.MU?.S; if (!mexeu || !S) return true; // acabou de abrir: tudo está guardado, recarregar não perde nada
    return !S.treino && !document.querySelector('dialog[open]') && !document.activeElement?.matches('input, textarea') && (document.hidden || ['inicio', 'comeco', 'entrar', 'alunos'].includes(S.pilha[S.pilha.length - 1]));
  };
  const quandoDer = f => livre() ? f() : setTimeout(quandoDer, 2000, f);
  const pronta = w => { if (w?.state === 'installed' && sw.controller) quandoDer(() => w.postMessage('trocar')); };
  sw.addEventListener('controllerchange', () => { if (tinha && !indo) { indo = true; quandoDer(() => location.reload()); } tinha = true; });
  addEventListener('load', async () => {
    try {
      const r = await sw.register('sw.js'); pronta(r.waiting);
      r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => pronta(w)); });
      document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); // no iPhone o app fica dias aberto por trás
    } catch { /* sem a cópia guardada, o app segue funcionando com internet */ }
  });
})();
