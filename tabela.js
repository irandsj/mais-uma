// Editar em tabela: séries, repetições, carga e descanso de todos os exercícios de um treino numa tela só.
{
const { esc, fmt, itensDe, blocosDe, unDe, paginas, mudou, avisar, tela, ic } = MU, { acha, cuidadosDe } = MU.dasFichas;
const proprias = it => it[6]?.s?.length === it[1] && it[6].s[0][0] === it[2] && it[6].s[0][1] === it[4] ? it[6].s : null;
const repsDe = it => proprias(it) ? proprias(it).map(x => x[0]).join('/') : it[6]?.f ? 'falha' : it[6]?.a ? `${it[2]}-${it[6].a}` : it[2];
const valor = (it, k) => k === 2 ? repsDe(it) : fmt(it[k] || 0);
const COLUNAS = [[1, 'Séries', 'numeric'], [2, 'Reps', 'text'], [4, 'Carga', 'decimal'], [3, 'Descanso', 'numeric']];
paginas.tabela = arg => {
  const f = acha(arg); if (!f?.t.itens?.length) return null; const { a, t } = f;
  return { titulo: esc(t.nome), html: `<section class="bloco tabela">${cuidadosDe(a)}<div class="cab" aria-hidden="true">${COLUNAS.map(c => `<span>${c[1]}</span>`).join('')}</div>
    ${itensDe(t).map((e, i) => `<fieldset><legend>${e.nome}${e.un === 'seg' ? ' <small>em segundos</small>' : e.un === 'min' ? ' <small>em minutos</small>' : ''}</legend>${COLUNAS.map(([k, nome, modo]) => k === 4 && e.tipo === 'corpo' ? '<span class="sem" aria-hidden="true">–</span>' : `<input data-c="celula" name="${i}/${k}" inputmode="${modo}" autocomplete="off" enterkeyhint="next" maxlength="${k === 2 ? 47 : 7}" aria-label="${k === 2 ? MU.maiuscula(unDe(e).mais) : nome}: ${e.nome}" value="${valor(t.itens[i], k)}">`).join('')}</fieldset>`).join('')}
    <p class="nota">Reps aceita 8-12 e falha. Carga em kg; 0 deixa o aluno escolher. Descanso em segundos.</p></section>`,
    rodape: '<button class="grande" data-a="voltar">Pronto</button>',
    depois() { tela.querySelector('.tabela').addEventListener('focusin', ev => { if (ev.target.matches('input')) ev.target.select(); }); } };
};
mudou.celula = c => {
  const f = acha(MU.topo().split(':')[1]), [i, k] = c.name.split('/').map(Number), it = f?.t.itens[i]; if (!it) return;
  const e = itensDe(f.t)[i], u = unDe(e), v = c.value.trim().toLowerCase().replace(',', '.'), faixa = k === 2 && v.match(/^(\d+)\s*(?:-|–|a|até|\/)\s*(\d+)$/), n = Number(v);
  const poe = extra => { const x = { ...it[6] }; delete x.a; delete x.f; delete x.s; Object.assign(x, extra); it.length = 5; if (Object.keys(x).length || era5) { it[5] = era5; if (Object.keys(x).length) it[6] = x; } }, era5 = it[5] || 0;
  let ruim = false; const s = proprias(it), lista = k === 2 && /^\d+(\s*[\/-]\s*\d+){2,11}$/.test(c.value.trim()) && c.value.trim().split(/\D+/).map(x => Math.max(1, Math.min(u.max, +x)));
  if (lista && e.un !== 'min') { for (const x of blocosDe(f.t.itens).find(b => b.includes(it))) x[1] = lista.length; it[2] = lista[0]; const kgs = lista.map((r, i) => s?.[i]?.[1] ?? it[4]); poe({ s: lista.map((r, i) => [r, kgs[i]]) }); it[4] = kgs[0]; const o = tela.querySelector(`[name="${i}/1"]`); if (o) o.value = it[1]; }
  else if (faixa && +faixa[2] > +faixa[1]) { it[2] = Math.max(1, Math.min(u.max, +faixa[1])); poe({ a: Math.min(u.max, +faixa[2]) }); }
  else if (k === 2 && /^(falh|max|máx)/.test(v)) poe({ f: 1 });
  else if (v === '' || !Number.isFinite(n)) ruim = true;
  else if (k === 2) { it[2] = Math.max(1, Math.min(u.max, Math.round(n))); poe({}); }
  else {
    const [min, max] = { 1: [1, 12], 3: [0, 600], 4: [0, 500] }[k]; it[k] = Math.min(max, Math.max(min, k === 4 ? Math.round(n * 4) / 4 : Math.round(n)));
    if (s && k === 4) for (const r of s) r[1] = it[4];
    if (s && k === 1) { while (s.length < it[1]) s.push([...s[s.length - 1]]); s.length = it[1]; const o = tela.querySelector(`[name="${i}/2"]`); if (o) o.value = repsDe(it); }
    if (k !== 4) for (const x of blocosDe(f.t.itens).find(b => b.includes(it))) { x[k] = it[k]; const o = tela.querySelector(`[name="${f.t.itens.indexOf(x)}/${k}"]`); if (o) o.value = valor(x, k); } // os alternados andam juntos
  }
  c.value = valor(it, k); if (ruim) avisar(k === 2 ? 'Escreva 10, 8-12 ou falha' : 'Escreva só o número');
};
}
