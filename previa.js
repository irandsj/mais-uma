// "Ver como o aluno vê": o personal entra por um instante nas telas do aluno, com o rascunho da ficha. Nada do que se toca aqui é guardado nem mandado.
{
const { S, esc, ic, alunoDe, acoes, desenhar, app, guardar } = MU;
let volta = null;
acoes.verComoAluno = id => {
  const a = alunoDe(id); if (!a || MU.previa) return; guardar();
  volta = JSON.stringify(S); MU.previa = a.id; S.recebida = null; S.pedeEmail = '';
  MU.trocarAluno(id, a); S.papel = 'aluno'; S.treino = null; delete a.anam; MU.sincronizar(); MU.aba('inicio');
  const b = document.createElement('div'); b.id = 'previa'; b.setAttribute('role', 'status');
  b.innerHTML = `<span>Vendo como <b>${esc(MU.primeiro(a))}</b></span><button data-a="fimDaPrevia">${ic('x')}Voltar</button>`; app.prepend(b); app.dataset.previa = '1';
};
acoes.fimDaPrevia = () => {
  if (!volta) return; const d = JSON.parse(volta); volta = null; MU.previa = null; if (MU.folha.open) MU.fechar();
  document.getElementById('previa')?.remove(); delete app.dataset.previa; MU.trocarTudo(d); desenhar();
};
const antes = window.voltarTela; // o voltar do Android, na primeira tela do aluno, sai da prévia em vez de fechar o app
window.voltarTela = () => { if (MU.previa && !MU.folha.open && S.pilha.length < 2 && MU.topo() === 'inicio') { acoes.fimDaPrevia(); return true; } return antes(); };
}
