// As perguntas prontas da Ajuda. O servidor usa este mesmo arquivo como manual da IA: uma resposta nova aqui vale nos dois lugares.
// Cada uma: [pergunta, resposta, outras palavras que a pessoa pode digitar, tela que resolve (opcional)]
{
const MU = globalThis.MU ??= {};
const aluno = [
  ['Entrar', [
    ['Troquei de celular. E agora?', 'Entre com a mesma senha. Seus treinos, pesos e medidas voltam sozinhos.', 'novo aparelho perdi formatei registros'],
    ['Perdi a minha senha', 'Peça ao seu personal. Ela aparece na tela dele, junto do seu nome.', 'esqueci codigo numero acesso'],
    ['Funciona sem internet?', 'Sim. O treino abre e anota normalmente. Quando a internet voltar, ele vai para o seu personal.', 'offline wifi dados sinal'],
    ['Como instalo no iPhone?', 'Abra o convite no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. Entre pelo ícone novo.', 'instalar baixar apple safari']
  ]],
  ['Treino', [
    ['Como começo o treino?', 'Na aba Hoje, toque em Começar. A cada série, toque em Fiz. O descanso conta sozinho.', 'iniciar abrir fazer serie'],
    ['Anotei uma série errada', 'Toque na série que já foi feita, em cima do botão Fiz, e corrija a carga e as repetições. Dali também dá para apagar.', 'corrigir errei carga repeticao apagar mudar peso'],
    ['Posso sair no meio do treino?', 'Pode. Ele continua aberto. Toque em Voltar ao treino para seguir de onde parou.', 'pausar parar continuar fechar'],
    ['Posso fazer o treino de outro dia?', 'Os dias que já passaram ficam só para ver. Para mudar os dias da ficha, fale com o seu personal.', 'ontem atrasado perdi faltei dia anterior trocar amanha adiantar'],
    ['Como vejo o exercício de perto?', 'Abra dois dedos sobre o boneco ou toque na lupa. De perto, arraste para girar.', 'boneco movimento aproximar zoom girar video como fazer'],
    ['O som do descanso não toca', 'Veja se o Som do descanso está ligado nos Ajustes. No iPhone, tire também do silencioso.', 'barulho aviso vibrar alarme mudo apito', 'config']
  ]],
  ['Meu personal', [
    ['Como mando um recado do treino?', 'No fim do treino, toque em Recado e escreva. A resposta aparece aqui no aplicativo.', 'comentario mensagem feedback dor falar'],
    ['Quem vê os meus dados?', 'Só você e o seu personal. A foto do treino fica só no seu celular.', 'privacidade seguranca peso medidas foto'],
    ['Onde mudo o meu e-mail?', 'Em Perfil, Meus dados. Ali também ficam o seu nome, o WhatsApp e o nascimento.', 'email trocar corrigir cadastro telefone nome', 'dados'],
    ['Minha ficha não mudou', 'Abra o aplicativo com internet. A ficha nova chega em poucos segundos.', 'atualizar nova ficha antiga venceu'],
    ['O que é o símbolo ao lado do nome?', 'Quer dizer que a carteira do CREF desse personal foi conferida.', 'verificado cref selo registro carteira']
  ]],
  ['Evolução e foto', [
    ['Como anoto peso e medidas?', 'Na aba Evolução, toque em Anotar peso ou em Anotar medidas.', 'balanca cintura braco corpo', 'medidas'],
    ['Como posto o meu treino?', 'Ao salvar o treino, toque em Postar. Tire a foto ou siga sem foto, escolha um modelo e compartilhe.', 'instagram story foto imagem compartilhar whatsapp'],
    ['Como deixo o aplicativo escuro?', 'Em Ajustes, escolha Escuro. No Automático, ele segue o celular.', 'tema claro cor preto noite', 'config']
  ]]
];
const personal = [
  ['Conta', [
    ['Troquei de celular. E agora?', 'No celular novo, toque em Sou personal e em Já tenho conta. Entre com o seu e-mail e a sua senha. Os alunos e as fichas voltam, e o celular antigo sai da conta.', 'novo aparelho perdi formatei entrar login'],
    ['Esqueci a minha senha', 'Na tela de entrar, toque em Esqueci a senha e escreva o seu e-mail. Chega um código nele, que vale por 15 minutos. Com o código, você cria outra senha e entra. Não chegou? Olhe o spam.', 'recuperar trocar mudar perdi codigo email spam'],
    ['Como ganho o símbolo de verificado?', 'No Perfil, escreva o seu CREF e mande a foto da carteira. Uma pessoa confere, e o símbolo aparece para você e para os seus alunos.', 'cref selo registro conferencia foto carteira carteirinha documento', 'eu'],
    ['O meu símbolo de verificado sumiu', 'Ele sai quando você muda o nome ou o CREF. Para voltar, mande a foto da carteira de novo no Perfil.', 'cref selo perdi nome', 'eu'],
    ['Quem vê a foto da minha carteira?', 'Só quem confere. Depois disso a foto é apagada. Os alunos não veem.', 'cref carteirinha documento privacidade segura dados'],
    ['Meu CREF já está em outra conta', 'Cada CREF conferido vale em uma conta só. Se a outra conta é sua, entre nela com o e-mail e a senha.', 'cref repetido usado duas contas'],
    ['Como ponho a minha marca?', 'Em Perfil, Sua marca, escolha a cor, a letra e a logo. Todos os seus alunos passam a ver assim, os antigos também, quando abrem o aplicativo com internet.', 'cor logo letra personalizar icone', 'marca']
  ]],
  ['Alunos', [
    ['Como cadastro um aluno?', 'Na aba Alunos, toque em Novo aluno. Só o nome é obrigatório. O e-mail, o próprio aluno coloca no primeiro acesso.', 'adicionar criar novo incluir', 'novo'],
    ['Como o aluno entra?', 'Na tela do aluno, toque em Convidar pelo WhatsApp. A mensagem já leva o link e a senha dele.', 'senha convite mandar enviar acesso link'],
    ['O aluno perdeu a senha', 'Ela fica no alto da tela do aluno. Copie ou mande o convite de novo.', 'esqueceu acesso copiar'],
    ['Quem aparece em Atenção?', 'Quem parou de treinar, quem ainda não começou e quem está com a ficha vencendo.', 'parou faltou vencendo sumiu lista'],
    ['Como respondo um recado?', 'Na aba Alunos, abra Feedbacks. Responda ou toque em Resolver.', 'comentario mensagem feedback treino', 'feedbacks'],
    ['Como excluo um aluno?', 'No fim da tela do aluno, toque em Excluir aluno. A ficha e os registros somem de vez.', 'apagar remover tirar saiu']
  ]],
  ['Fichas', [
    ['Como monto a ficha?', 'Na tela do aluno, toque em Novo treino, escolha os dias e toque em Adicionar exercícios. Toque em um exercício para mudar séries, repetições, carga e descanso.', 'criar treino serie repeticao carga descanso dias'],
    ['Como uso a mesma ficha com vários alunos?', 'Na aba Fichas, monte uma ficha pronta e toque em Mandar para alunos. Cada aluno recebe uma cópia.', 'copiar pronta modelo repetir enviar todos', 'fichas'],
    ['Como faço bi-set ou tri-set?', 'Dentro do treino, toque em Alternar exercícios e marque dois ou três. O descanso fica no fim.', 'alternar alternado superset combinado junto biset triset'],
    ['O aluno já recebeu a ficha?', 'Toda mudança vai sozinha. O aluno recebe quando abre o aplicativo com internet.', 'atualizar enviar chegou salvar mandar'],
    ['Como mudo a validade da ficha?', 'No fim da tela do aluno, mude as datas em Período.', 'vencimento vencida prazo inicio fim data renovar vencendo venceu vence']
  ]],
  ['Saúde e avaliação', [
    ['Como envio a anamnese?', 'Ela vai junto com o cadastro novo. Para mandar depois, abra o aluno, toque em Cadastro e em Enviar anamnese. Dá para bloquear o treino até o aluno responder.', 'perguntas saude questionario bloquear'],
    ['Como faço uma avaliação?', 'Na aba Avaliações, escolha o aluno e toque em Nova avaliação. Preencha só o que mediu: peso, fita, dobras ou balança.', 'bioimpedancia imc gordura dobras medidas fisica', 'avals'],
    ['Os resultados são exatos?', 'São estimativas. Cada resultado mostra por qual método saiu.', 'certo erro precisao gordura calculo'],
    ['Como a IA me ajuda?', 'Na avaliação, ela escreve uma análise para você e um recado para o aluno, seguindo a sua ficha. Você lê antes de enviar. O aluno precisa autorizar.', 'inteligencia artificial analise recado autorizar claude']
  ]]
];
// o que ainda não existe: a IA responde "ainda não dá" em vez de inventar um caminho
const AINDA_NAO = ['cobrar mensalidade ou receber pagamento', 'mandar arquivos, dieta ou exames', 'conversar dentro do aplicativo, além do recado do treino', 'usar a mesma conta de personal em dois celulares ao mesmo tempo', 'trocar o exercício sozinho, pelo lado do aluno', 'avisos fora do aplicativo', 'baixar pela Play Store ou App Store'];
MU.duvidas = { aluno, personal, AINDA_NAO };
}
