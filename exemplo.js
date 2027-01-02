// O modo exemplo: o aplicativo cheio de gente inventada, só para ver. Abre com ?exemplo=personal ou ?exemplo=aluno.
// Este arquivo só é chamado nesse modo e vem antes de todos os outros: fecha as saídas, para a conta de verdade não ser lida, mudada nem mandada.
(() => {
const papel = /[?&]exemplo=(personal|aluno)(?:&|$)/.exec(location.search)?.[1]; if (!papel) return;
// ---------- o que o aplicativo guarda fica só na memória. Do aparelho vem apenas o tamanho da letra, que é conforto de quem está lendo
const P = Storage.prototype, ler = P.getItem, por = P.setItem, tirar = P.removeItem, caixa = new Map(); let sessao = null, letra = null, jaViu = false;
try { sessao = sessionStorage; letra = ler.call(localStorage, 'mais-uma-letra'); jaViu = !!ler.call(sessao, 'exemplo'); por.call(sessao, 'exemplo', '1'); } catch { /* navegação sem guardar nada: tudo bem */ }
if (letra) caixa.set('mais-uma-letra', letra);
P.getItem = function (k) { return this === sessao ? ler.call(this, k) : caixa.get(String(k)) ?? null; };
P.setItem = function (k, v) { if (this === sessao) return por.call(this, k, v); caixa.set(String(k), String(v)); };
P.removeItem = function (k) { if (this === sessao) return tirar.call(this, k); caixa.delete(String(k)); };
P.clear = () => caixa.clear();
// ---------- as fotos vão para gavetas com outro nome, esvaziadas a cada vez que o exemplo abre
const abre = IDBFactory.prototype.open, apaga = IDBFactory.prototype.deleteDatabase, nome = n => `exemplo-${n}`;
IDBFactory.prototype.open = function (n, ...v) { return abre.call(this, nome(n), ...v); };
IDBFactory.prototype.deleteDatabase = function (n) { return apaga.call(this, nome(n)); };
try { for (const n of ['mais-uma-foto', 'mais-uma-corpo']) indexedDB.deleteDatabase(n); } catch { /* sem banco no navegador */ }
// ---------- nada vai para a internet: quem responde é exemplo-gente.js. Só os arquivos do próprio aplicativo passam
const busca = window.fetch;
window.fetch = async (u, o) => {
  const url = new URL(u?.url || u, location.href); if (url.origin === location.origin || ['data:', 'blob:'].includes(url.protocol)) return busca(u, o);
  let dados = {}; try { dados = JSON.parse(o?.body || '{}'); } catch { /* corpo que não é texto */ }
  await new Promise(r => setTimeout(r, 120));
  return new Response(JSON.stringify(window.EXEMPLO.responde?.(url.pathname.split('/').pop(), dados) ?? { erro: 'exemplo' }), { headers: { 'content-type': 'application/json' } });
};
if (navigator.sendBeacon) navigator.sendBeacon = () => true;
window.EXEMPLO = { papel, jaViu };
})();
