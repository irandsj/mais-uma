// O que o aluno anota fica guardado também no servidor, ligado a ele: treinos feitos, peso e medidas.
// Cada celular manda o que anotou ou apagou e recebe o que veio dos outros. Assim nada se perde ao trocar de celular, e o personal acompanha.
// Vão junto o cadastro que o aluno corrigiu, a anamnese (só depois de ele tocar em Enviar) e a autorização da IA: um de cada, sempre com a data UM.
{
const { S, EX, esc, quantos, alunoDe, guardar, avisar, desenhar, abrir } = MU, { pede, marca } = MU.nuvem;
const UM = 1e12, FEITO = { t: 'historico', p: 'pesos', m: 'medidas', a: 'antigas' }, LISTA = { ...FEITO, c: 'meucad', q: 'anamnese', x: 'autoriza' }, CM = ['cintura', 'quadril', 'braco', 'coxa'];
const ordem = { t: (a, b) => b.data - a.data, p: (a, b) => a.data - b.data, m: (a, b) => a.data - b.data, a: (a, b) => a.data - b.data, c: () => 0, q: () => 0, x: () => 0 };
// as cargas antigas moram dentro de S.perfil (que já troca junto com o aluno); o resto são listas soltas
const pega = (d, l) => (l === 'antigas' ? d?.perfil?.antigas : d?.[l]) || [], poe = (d, l, v) => { if (l === 'antigas') (d.perfil ??= {}).antigas = v; else d[l] = v; };
const nova = chave => ({ n: 0, v: 3, tem: {}, ...(chave ? { chave } : {}) }); // n: até onde já recebi; tem: a marca de cada registro que o servidor já tem
const de = id => id === S.aluno ? S : S.guardados[id];
const vivos = d => Object.values(FEITO).flatMap(l => pega(d, l).filter(x => !x.exemplo));

// com que chave falar de cada aluno: a que ele ganhou ao entrar ou, no celular do próprio personal, a do personal
function acesso(id) {
  if (!de(id)) return null; const a = alunoDe(id);
  if (a) return !a.exemplo && S.nuvem?.chave && S.nuvem.alunos?.[id] ? { chave: S.nuvem.chave, id } : null;
  return de(id).leva?.chave ? { chave: de(id).leva.chave } : null;
}

// neste celular o nome do treino já está escapado para o HTML; no servidor vai o texto puro
const solto = t => String(t || '').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
const PARA_FORA = {
  t: h => ({ id: h.id, nome: solto(h.nome), min: h.min || 0, ex: h.ex || {}, ...(h.humor ? { humor: h.humor } : {}), ...(h.obs ? { obs: h.obs } : {}), ...(h.depois ? { depois: true } : {}), ...(h.falta ? { falta: h.falta } : {}), ...(h.aviso ? { aviso: 1 } : {}), ...(h.circ ? { circ: h.circ } : {}), ...(h.dor ? { dor: h.dor } : {}) }),
  p: x => ({ kg: x.kg }), m: x => Object.fromEntries(CM.filter(k => x[k]).map(k => [k, x[k]])),
  c: ({ data, ...x }) => x, q: x => ({ em: x.em, r: x.r, d: x.d, ...(x.ok ? { ok: x.ok } : {}) }), a: x => ({ ex: x.ex, kg: x.kg, reps: x.reps }), x: x => ({ em: x.em, ok: x.ok })
};
const txt = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', textos = (o, n) => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => /^\w{1,20}$/.test(k) && typeof v === 'string').map(([k, v]) => [k, v.slice(0, n)]));
const PARA_DENTRO = {
  t: v => ({ id: v.id, nome: esc(v.nome) || 'Treino', min: v.min, ex: Object.fromEntries(Object.entries(v.ex).filter(([e]) => Object.hasOwn(EX, e)).map(([e, s]) => [e, s.map(x => x && [+x[0], +x[1], ...(x[2] ? [1] : [])])])), ...(/^[\p{L} ]{1,30}$/u.test(v.humor) ? { humor: v.humor } : {}), ...(typeof v.obs === 'string' && v.obs ? { obs: v.obs.slice(0, 300) } : {}), ...(v.depois ? { depois: true } : {}), ...(v.falta > 0 ? { falta: Math.round(v.falta) } : {}), ...(v.aviso ? { aviso: 1 } : {}), ...(Array.isArray(v.circ) ? { circ: v.circ.slice(0, 12).filter(c => Object.hasOwn(EX, c[0])).map(c => [c[0], +c[1] || 0, c[2] ? 1 : 0, +c[3] || 0]) } : {}), ...(Array.isArray(v.dor) ? { dor: v.dor.slice(0, 20).filter(x => Object.hasOwn(EX, x[0])).map(x => [x[0], txt(x[1], 12).replace(/[^\p{L} ]/gu, '')]) } : {}) }),
  p: v => ({ kg: +v.kg }), m: v => Object.fromEntries(CM.filter(k => v[k]).map(k => [k, +v[k]])),
  c: v => ({ nome: txt(v.nome, 80), em: +v.em || 0, email: txt(v.email, 120), zap: txt(v.zap, 15).replace(/\D/g, ''), nasc: /^\d{4}-\d\d-\d\d$/.test(v.nasc) ? v.nasc : '', sexo: v.sexo === 'm' || v.sexo === 'f' ? v.sexo : '', altura: +v.altura || 0, objetivo: txt(v.objetivo, 40) }),
  q: v => ({ em: +v.em || 0, r: textos(v.r, 40), d: textos(v.d, 300), ...(+v.ok ? { ok: +v.ok } : {}) }), a: v => ({ ex: txt(v.ex, 40), kg: +v.kg || 0, reps: +v.reps || 0 }), x: v => ({ em: +v.em || 0, ok: v.ok === true })
};
const lerRegistro = (tipo, data, v) => ({ data, ...PARA_DENTRO[tipo](v) });

// o que está diferente entre este celular e o servidor: anotado ou mudado aqui, e apagado aqui (vai vazio)
function falta(d, dele = true) { // dele: fala com a senha do aluno. Com a chave do personal, a anamnese e a autorização não vão: só o aluno responde por elas
  const tem = d.leva?.tem || {}, vistos = new Set(), l = [];
  for (const tipo in LISTA) if (dele || tipo !== 'q' && tipo !== 'x') for (const x of pega(d, LISTA[tipo])) {
    if (x.exemplo) continue; while (vistos.has(tipo + x.data)) x.data++; // dois registros no mesmo instante: um deles anda um milésimo
    const k = tipo + x.data, v = PARA_FORA[tipo](x), m = marca(v); vistos.add(k); if (tem[k] !== m) l.push([k, m, [tipo, x.data, v]]);
  }
  for (const k in tem) if (!vistos.has(k) && (dele || !/^[qx]/.test(k))) l.push([k, null, [k[0], +k.slice(1), null]]);
  return l;
}
const lote = (d, dele) => { let soma = 0; return falta(d, dele).slice(0, 150).filter(x => (soma += JSON.stringify(x[2]).length) < 200000); };

// a conversa com o servidor sobre um aluno. Devolve o erro, se houver
async function conversa(id) {
  let d = de(id), veio = 0; const L = d.leva ??= nova(), vazio = !L.n && !vivos(d).length; let chegou = 0;
  if (!(L.v >= 3)) { L.n = 0; L.v = 3; } // versões antigas deixavam passar o que não conheciam (respostas até a 0.13, cadastro e anamnese até a 0.16, cargas antigas até a 0.30): recebe tudo mais uma vez
  while (L.de?.length) { const r = await pede('levar', { chave: L.chave, de: L.de[0] }, 20000); if (r.erro) return r.erro; L.de.shift(); if (!L.de.length) delete L.de; }
  for (;;) {
    const a = acesso(id); d = de(id); if (!a || d.leva !== L) return;
    const seu = !a.id, mando = lote(d, seu), r = await pede('registros', { ...a, n: L.n, novos: mando.map(x => x[2]) }, 20000);
    if (r.erro) return r.erro; d = de(id); if (d?.leva !== L) return; // enquanto isso a pessoa apagou tudo ou o cadastro mudou
    if (r.n < L.n) { L.n = 0; L.tem = {}; continue; } // o servidor recomeçou do zero: conta tudo de novo
    for (const [k, m] of mando) if (m) L.tem[k] = m; else delete L.tem[k];
    const meus = new Set([...mando, ...falta(d, seu)].map(x => x[0])); let mudou = 0; // o que acabou de mudar aqui vale mais do que o que estava lá
    for (const [tipo, data, v] of r.registros) {
      if (tipo === 'r') { // a resposta do personal a um treino: só chega, nunca sai daqui
        const r = d.respostas ??= {}, txt = typeof v?.txt === 'string' ? v.txt.slice(0, 500) : ''; if ((r[data]?.txt || '') === txt) continue;
        if (txt) { r[data] = { txt, ...(vazio ? {} : { nova: true }) }; if (!vazio) chegou++; d.vistos = (d.vistos || []).filter(x => x !== `resposta:${data}`); } else delete r[data]; mudou++; continue;
      }
      const k = tipo + data, l = LISTA[tipo]; if (!l || v && meus.has(k)) continue; if (tipo === 't' && !v) delete d.respostas?.[data];
      const antes = pega(d, l).find(x => x.data === data && !x.exemplo), novo = v && lerRegistro(tipo, data, v), m = novo && marca(PARA_FORA[tipo](novo));
      if (m) L.tem[k] = m; else delete L.tem[k];
      if (!antes && !novo || antes && novo && marca(PARA_FORA[tipo](antes)) === m) continue;
      poe(d, l, [...pega(d, l).filter(x => x !== antes), ...(novo ? [novo] : [])].sort(ordem[tipo])); mudou++;
    }
    L.n = r.n; veio += mudou; guardar(); if (mudou || mando.length && document.getElementById('esperando')) mostra(id); // chegou lá: o aviso de espera sai da tela
    if (!r.mais && !lote(d, seu).length) break;
  }
  if (vazio && veio && id === S.aluno && S.papel === 'aluno') vivos(S).length && avisar(S.historico.length ? 'Seus treinos voltaram' : 'Seus registros voltaram', true);
  else if (chegou && id === S.aluno && S.papel === 'aluno' && !MU.nuvem.treinando() && !/^(avisos|feito)/.test(MU.topo())) avisar('Seu personal respondeu', true);
}
// atualiza a tela sem atrapalhar quem está treinando, escrevendo ou lendo uma folha
function mostra(id) {
  if (id !== S.aluno || S.papel !== 'aluno' || MU.nuvem.treinando()) return;
  if (MU.nuvem.escrevendo()) return void setTimeout(mostra, 900, id); desenhar();
}

// ---------- um de cada vez, e tentando de novo sozinho quando a internet falha
let fila = Promise.resolve(), relogio = 0, espera = 15000, segura = 0;
const semRede = () => navigator.onLine === false;
const todos = () => [...new Set([S.aluno, ...Object.keys(S.guardados)])].filter(id => id && acesso(id));
const agora = (id = S.aluno) => fila = fila.then(() => acesso(id) ? semRede() ? 'rede' : conversa(id) : undefined).catch(e => { console.error(e); return 'servidor'; }).then(erro => {
  if (!erro) { espera = 15000; segura = 0; return; }
  if (erro === 'saiu') { const L = de(id)?.leva; if (L) delete L.chave; if (id === S.aluno) MU.nuvem.olhar(true); guardar(); return erro; }
  segura = Date.now() + espera; logo(espera); espera = Math.min(espera * 2, 600000); return erro;
});
function logo(ms = 1500) {
  if (relogio) return;
  relogio = setTimeout(async () => { relogio = 0; if (semRede()) return; if (Date.now() < segura - 50) return logo(segura - Date.now()); for (const id of todos()) { const d = de(id); if (d && (d.leva?.de || falta(d, !acesso(id).id).length)) await agora(id); } }, ms);
}
const acorda = () => { segura = 0; espera = 15000; clearTimeout(relogio); relogio = 0; logo(300); };
addEventListener('online', acorda); document.addEventListener('visibilitychange', () => { if (!document.hidden) acorda(); });

// ---------- entrar, mudar de personal
// quem já usava antes de isto existir fica sabendo primeiro; só depois começa a enviar
function contar() {
  if (S.papel !== 'aluno' || S.recebida?.id !== S.aluno || S.leva?.chave || MU.nuvem.treinando() || MU.folha.open) return;
  abrir('Seus treinos agora ficam guardados', `<p>Treinos feitos, peso e medidas passam a ficar ligados à sua senha. Se trocar de celular, entre com ela e tudo volta.</p><p>Seu personal também vê, para acompanhar você. A anamnese só vai quando você tocar em Enviar.</p><div class="base"><button class="grande" data-f="certo">Entendi</button></div>`, { certo() { entrou(S.recebida.chave); MU.fechar(); } });
}
function entrou(chave) { S.leva = { ...nova(), ...S.leva, chave }; guardar(); agora(); }
// registros de outra ficha que ficaram neste celular: podem ser da mesma pessoa, que mudou de personal, ou de outra
// o começo do id diz de quem é a ficha: mesmo personal com outro aluno é sempre outra pessoa, e nunca se pergunta
const casa = id => String(id).split('-')[0], outras = () => Object.keys(S.guardados).filter(id => !alunoDe(id) && casa(id) !== casa(S.aluno) && !S.guardados[id].alheio && vivos(S.guardados[id]).length);
function perguntar(id = outras()[0]) {
  const v = S.guardados[id]; if (!v || !S.leva?.chave) return; const n = (v.historico || []).filter(h => !h.exemplo).length, o = n ? quantos(n, 'treino feito', 'treinos feitos') : 'peso e medidas';
  abrir('Estes registros são seus?', `<p>Este celular guarda ${o}${v.perfil?.nome ? ` de <b>${esc(v.perfil.nome)}</b>` : ''}, da ficha de outro personal.</p><p>Só junte se for você mesmo, que mudou de personal. Os treinos passam para esta ficha e o personal anterior deixa de ver.</p><div class="dupla"><button class="contorno" data-f="nao">Não são meus</button><button class="contorno" data-f="sim">São meus</button></div>`, { nao() { v.alheio = true; guardar(); MU.fechar(); }, sim() { MU.fechar(); trazer(id); } });
}
function trazer(id) {
  const v = S.guardados[id]; if (!v) return;
  for (const tipo in FEITO) { const l = FEITO[tipo], tenho = new Set(pega(S, l).map(x => x.data)); poe(S, l, [...pega(S, l), ...pega(v, l).filter(x => !x.exemplo && !tenho.has(x.data))].sort(ordem[tipo])); }
  if (!S.perfil.objetivo) S.perfil.objetivo = v.perfil?.objetivo || ''; if (!Object.keys(S.saude.r).length && v.saude) S.saude = v.saude;
  const antigas = [...(v.leva?.de || []), ...(v.leva?.chave ? [v.leva.chave] : [])]; if (antigas.length) S.leva.de = [...(S.leva.de || []), ...antigas];
  delete S.guardados[id]; desenhar(); guardar(); agora(); avisar('Seus registros vieram para esta ficha', true);
}
const tem = (id = S.aluno) => !!acesso(id);
const estadoTxt = () => { const n = falta(S).length; return !n ? 'Tudo guardado.' : `Falta enviar ${n}. ${semRede() ? 'Vai quando a internet voltar.' : 'Vai sozinho.'}`; };

// o treino já chegou ao personal? O texto muda sozinho enquanto a tela está aberta
const situacao = data => { const id = S.aluno; if (S.papel !== 'aluno' || !id || !acesso(id)) return ''; const h = S.historico.find(x => x.data === data); if (!h || h.exemplo) return ''; return (S.leva?.tem || {})[`t${data}`] === marca(PARA_FORA.t(h)) ? 'Enviado ao personal' : semRede() ? 'Vai ao personal quando a internet voltar' : 'Enviando ao personal'; };
const foi = data => { const v = situacao(data); if (!v) return ''; if (!v.startsWith('Enviado')) setTimeout(function olha() { const p = document.getElementById('foi-ja'); if (!p || +p.dataset.v !== data) return; const w = situacao(data); if (w && p.textContent !== w) p.textContent = w; if (!w.startsWith('Enviado')) setTimeout(olha, 1200); }, 1200); return `<span id="foi-ja" data-v="${data}" aria-live="polite">${v}</span>`; };
MU.registros = { foi, logo, agora, contar, entrou, perguntar, outras, tem, estadoTxt, lerRegistro, falta: id => { const d = de(id); return d && acesso(id) ? falta(d).length : 0; }, ligar() { contar(); if (tem()) agora(); logo(300); } };
}
