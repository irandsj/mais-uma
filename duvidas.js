// As perguntas prontas da Ajuda. O servidor usa este mesmo arquivo como manual da IA: uma resposta nova aqui vale nos dois lugares.
// Cada uma: [pergunta, resposta, outras palavras que a pessoa pode digitar, tela que resolve (opcional)]
{
const MU = globalThis.MU ??= {};
const aluno = [
  ['Entrar', [
    ['Troquei de celular. E agora?', 'Entre com a mesma senha. Seus treinos, pesos e medidas voltam sozinhos.', 'novo aparelho perdi formatei registros'],
    ['Perdi a minha senha', 'Peça ao seu personal. Ela aparece na tela dele, junto do seu nome.', 'esqueci codigo numero acesso'],
    ['Funciona sem internet?', 'Sim. Treina sem internet. Envia depois: quando a internet voltar, o treino vai para o seu personal.', 'offline wifi dados sinal'],
    ['Como instalo no iPhone?', 'Abra o convite no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. Entre pelo ícone novo.', 'instalar baixar apple safari']
  ]],
  ['Treino', [
    ['Como começo o treino?', 'Na aba Hoje, toque em Começar. A cada série, toque em Fiz. O descanso conta sozinho.', 'iniciar abrir fazer serie'],
    ['Anotei uma série errada', 'Toque na série que já foi feita, em cima do botão Fiz, e corrija a carga e as repetições. Dali também dá para apagar.', 'corrigir errei carga repeticao apagar mudar peso'],
    ['O aparelho está ocupado. E agora?', 'No treino, toque em Ocupado. Você pode deixar para depois, fazer o exercício reserva ou, se não houver reserva, pedir troca ao personal.', 'maquina fila trocar exercicio pular substituir'],
    ['Posso falar com o personal no meio do treino?', 'Sim. Toque em Recado e escolha ou escreva. Ele vai junto com o treino.', 'dor pesado leve mensagem comentario avisar'],
    ['Posso sair no meio do treino?', 'Pode. Ele continua aberto. Toque em Voltar ao treino para seguir de onde parou.', 'pausar parar continuar fechar'],
    ['Posso fazer o treino de outro dia?', 'O treino é só no dia dele. Para fazer hoje, abra o treino e toque em Pedir para trocar o dia: quem muda é o seu personal. Os dias que já passaram ficam só para ver.', 'ontem atrasado perdi faltei dia anterior trocar amanha adiantar'],
    ['Como vejo o exercício de perto?', 'Abra dois dedos sobre o boneco ou toque na lupa. De perto, arraste para girar.', 'boneco movimento aproximar zoom girar video como fazer'],
    ['O som do descanso não toca', 'Veja se o Som do descanso está ligado nos Ajustes. No iPhone, tire também do silencioso.', 'barulho aviso vibrar alarme mudo apito', 'config']
  ]],
  ['Meu personal', [
    ['Como mando um recado do treino?', 'Toque em Recado, durante o treino ou no fim. A resposta aparece aqui no aplicativo.', 'comentario mensagem feedback dor falar'],
    ['Quem vê os meus dados?', 'Você e o seu personal. Se ele trabalha em um estúdio, o dono vê o seu nome e quando você treinou. Quem cuida do aplicativo tem acesso ao servidor. A foto do treino fica no seu celular.', 'privacidade seguranca peso medidas foto'],
    ['Onde mudo o meu e-mail?', 'Em Perfil, Meus dados. Ali também ficam o seu nome, o WhatsApp e o nascimento.', 'email trocar corrigir cadastro telefone nome', 'dados'],
    ['Minha ficha não mudou', 'Abra o aplicativo com internet. A ficha nova chega em poucos segundos.', 'atualizar nova ficha antiga venceu'],
    ['O que é o símbolo ao lado do nome?', 'Quer dizer que a carteira do CREF desse personal foi conferida.', 'verificado cref selo registro carteira']
  ]],
  ['Evolução e foto', [
    ['Dá para trazer meu histórico de outro app?', 'Em Evolução, toque em Carga e em Vários de uma vez. Ali você anota vários exercícios ou traz o arquivo do Strong ou do Hevy.', 'importar trazer historico outro aplicativo cargas antigas antes', 'medidas'],
    ['Fiz corrida ou outra atividade. Onde anoto?', 'Na aba Ficha, toque em Corrida e extras.', 'corrida caminhada bicicleta natacao cardio extra esporte'],
    ['Como anoto peso e medidas?', 'Na aba Evolução, toque em Anotar peso ou em Anotar medidas.', 'balanca cintura braco corpo', 'medidas'],
    ['Como posto o meu treino?', 'No fim do treino, toque em Postar. Tire a foto, escolha uma da galeria ou toque em Sem foto. Depois é só tocar em um modelo pronto. O resto fica em Editar.', 'instagram story foto imagem compartilhar whatsapp'],
    ['A câmera abre dentro do aplicativo?', 'Sim. Toque em Abrir câmera e depois em Tirar foto. A foto fica no seu celular.', 'camera filtro selfie tirar foto modelo'],
    ['Como apago os meus dados?', 'Em Ajustes, toque em Apagar minha conta. A ficha continua com o seu personal.', 'excluir apagar conta sair privacidade remover', 'config'],
    ['Como baixo os meus dados?', 'Em Ajustes, toque em Baixar meus dados.', 'copia arquivo exportar privacidade', 'config'],
    ['Como deixo a letra maior?', 'Na aba Perfil, em Letra, escolha Grande ou Maior.', 'tamanho fonte pequena enxergar ler vista', 'perfil'],
    ['Como deixo o aplicativo escuro?', 'Em Ajustes, escolha Escuro. No Automático, ele segue o celular.', 'tema claro cor preto noite', 'config']
  ]]
];
const personal = [
  ['Conta', [
    ['Como controlo a mensalidade dos alunos?', 'Abra o aluno e toque em Mensalidade. Escolha o plano (1, 3, 6 ou 12 meses), coloque o valor e o dia, e marque quando receber. Só você vê. O dinheiro não passa pelo aplicativo.', 'mensalidade pagamento cobrar cobro cobranca pagar receber dinheiro financeiro pix boleto plano'],
    ['Posso usar sem CREF?', 'Hoje o aplicativo funciona sem ele. O aluno só não vê o símbolo de verificado nem o número do CREF.', 'cref sem registro obrigatorio preciso precisa nao tenho'],
    ['Sou estagiário. O que o aluno vê?', 'O seu nome, a sua foto e a sua marca, como o personal dele. O símbolo de verificado e o número só aparecem com um CREF conferido.', 'estagio estagiario estudante faculdade formando'],
    ['Troquei de celular. E agora?', 'No celular novo, toque em Sou personal e em Já tenho conta. Entre com o seu e-mail e a sua senha. Os alunos e as fichas voltam, e o celular antigo sai da conta.', 'novo aparelho perdi formatei entrar login'],
    ['Esqueci a minha senha', 'Na tela de entrar, toque em Esqueci a senha e escreva o seu e-mail. Chega um código nele, que vale por 15 minutos. Com o código, você cria outra senha e entra. Não chegou? Olhe o spam.', 'recuperar trocar mudar perdi codigo email spam'],
    ['Como ganho o símbolo de verificado?', 'No Perfil, escreva o seu CREF e mande a foto da carteira. Uma pessoa confere, e o símbolo aparece para você e para os seus alunos.', 'cref selo registro conferencia foto carteira carteirinha documento', 'eu'],
    ['O meu símbolo de verificado sumiu', 'Ele sai quando você muda o nome ou o CREF. Para voltar, mande a foto da carteira de novo no Perfil.', 'cref selo perdi nome', 'eu'],
    ['Quem vê os dados dos meus alunos?', 'Você e cada aluno. Em um estúdio, o dono vê o nome e quando cada um treinou. Quem cuida do aplicativo tem acesso ao servidor. As fotos do corpo ficam só no seu celular.', 'privacidade seguranca dados avaliacao fotos'],
    ['Como apago a minha conta?', 'Em Ajustes, toque em Apagar minha conta. Somem também os alunos e as fichas.', 'excluir apagar encerrar cancelar conta privacidade', 'config'],
    ['Como baixo os meus dados?', 'Em Ajustes, toque em Baixar meus dados.', 'copia arquivo exportar backup privacidade', 'config'],
    ['Como deixo a letra maior?', 'Na aba Perfil, em Letra, escolha Grande ou Maior. Vale só neste celular.', 'tamanho fonte pequena enxergar ler vista', 'eu'],
    ['Como baixo uma planilha do mês?', 'No Perfil, toque em Planilha do mês. O arquivo mostra cada aluno, os treinos feitos e a mensalidade.', 'excel csv relatorio resumo tabela mes', 'eu'],
    ['Como faço um PDF?', 'Na tela do aluno, toque em Baixar PDF para a ficha. Dentro de uma avaliação, toque em PDF. Os dois saem com a sua marca.', 'imprimir arquivo mandar avaliacao ficha documento'],
    ['Quem vê a foto da minha carteira?', 'Só quem confere. Depois disso a foto é apagada. Os alunos não veem.', 'cref carteirinha documento privacidade segura dados'],
    ['Meu CREF já está em outra conta', 'Cada CREF conferido vale em uma conta só. Se a outra conta é sua, entre nela com o e-mail e a senha.', 'cref repetido usado duas contas'],
    ['Como ponho a minha marca?', 'Em Perfil, Sua marca, escolha a cor, a letra, a logo e, se quiser, o nome da marca. Todos os seus alunos passam a ver assim, os antigos também, quando abrem o aplicativo com internet.', 'cor logo letra personalizar icone', 'marca']
  ]],
  ['Alunos', [
    ['Como cadastro um aluno?', 'Na aba Alunos, toque em Novo aluno. Só o nome é obrigatório. O e-mail, o próprio aluno coloca no primeiro acesso.', 'adicionar criar novo incluir', 'novo'],
    ['Como o aluno entra?', 'Monte a ficha e toque em Mandar e convidar: a ficha vai e o WhatsApp abre com o convite, o link e a senha. Depois é só apertar enviar. Para mandar só o convite, toque em Convidar pelo WhatsApp. Para vários, na aba Alunos toque em Convidar e em Um atrás do outro.', 'senha convite mandar enviar acesso link'],
    ['Posso mudar o texto do convite?', 'Pode. Em Perfil, Sua marca, Mensagens, toque em Convite ou Lembrete. {nome} vira o nome do aluno. O link e a senha sempre vão no convite.', 'mensagem whatsapp texto lembrete editar personalizar', 'marca'],
    ['Dá para o aluno receber um recado no primeiro treino?', 'Dá. Em Perfil, Sua marca, Mensagens, toque em 1º treino e escreva o seu recado. Também há um para quem volta depois de um tempo parado.', 'boas vindas mensagem automatica voltou retorno parabens', 'marca'],
    ['Como trago uma lista de alunos?', 'No cadastro de aluno novo, toque em Colar uma lista, ou escolha um arquivo .csv. Vale nome, telefone, e-mail e nascimento. Antes de criar, você vê o que ele entendeu. Com uma coluna “ficha” igual ao nome de uma ficha pronta, dá para copiar a ficha de cada um.', 'importar planilha excel contatos colar csv varios', 'novo'],
    ['Como junto vários professores?', 'Em Perfil, abra Estúdio, crie o seu e passe o código aos professores. Cada um tem a própria conta e os próprios alunos.', 'estudio equipe professor socio academia dividir codigo conta', 'eu'],
    ['O que o dono do estúdio vê?', 'Os professores, o nome dos alunos e quando cada um treinou. Ficha, saúde, avaliações, senha e mensalidade ficam só com o professor.', 'estudio dono privacidade dados sigilo ve'],
    ['Como passo um aluno para outro professor?', 'O dono abre Estúdio, toca no professor e no aluno, e escolhe para quem vai. Para mudar mais de um de uma vez, use Passar vários. O aluno continua com a mesma senha e o histórico.', 'estudio transferir trocar mudar passar professor'],
    ['O aluno perdeu a senha', 'Ela fica no alto da tela do aluno. Copie ou mande o convite de novo.', 'esqueceu acesso copiar'],
    ['Quem aparece em Atenção?', 'Quem parou de treinar, quem sentiu dor, quem ainda não começou, quem está com a ficha vencendo e quem está com a mensalidade atrasada ou perto de vencer.', 'parou faltou vencendo sumiu lista'],
    ['Como respondo um recado?', 'Na aba Alunos, abra Feedbacks. Responda ou toque em Resolver.', 'comentario mensagem feedback treino', 'feedbacks'],
    ['Como excluo um aluno?', 'No fim da tela do aluno, toque em Excluir aluno. A ficha e os registros somem de vez.', 'apagar remover tirar saiu']
  ]],
  ['Fichas', [
    ['Como monto a ficha?', 'Na tela do aluno, toque em Novo treino, escolha os dias e toque em Adicionar exercícios. Toque em um exercício para mudar séries, repetições, carga e descanso, ou em Em tabela para mudar tudo de uma vez. No fim, toque em Mandar e convidar, ou em Mandar mudanças se o aluno já entrou.', 'criar treino serie repeticao carga descanso dias'],
    ['Como trago um treino de outro app?', 'Na tela do aluno ou na aba Fichas, toque em Colar ficha. Cole o texto, um exercício por linha, como Supino reto 4x10. Nada entra antes de você conferir.', 'colar copiar texto importar ficha planilha passar antigo trazer', 'fichas'],
    ['Como uso a mesma ficha com vários alunos?', 'Na aba Fichas, monte uma ficha pronta e toque em Mandar para alunos. Cada aluno recebe uma cópia.', 'copiar pronta modelo repetir enviar todos', 'fichas'],
    ['Como ponho repetições ou carga diferente em cada série?', 'Toque no exercício, dentro do treino, e escolha Séries diferentes. Cada série ganha a sua linha.', 'piramide progressiva serie carga repeticao 12 10 8'],
    ['Como preparo a troca para quando o aparelho estiver ocupado?', 'Na ficha, toque em Sugerir reservas. Confira cada uma, mude o que quiser e salve. O aluno só vê a reserva que você salvou.', 'ocupado reserva substituto trocar maquina'],
    ['Como faço bi-set, tri-set ou circuito?', 'Na ficha, toque em Alternar (2 ou 3) ou em Circuito (até 12). O descanso fica no fim. No circuito, toque em um exercício para escolher Voltas, Máximo de voltas (AMRAP) ou A cada minuto (EMOM).', 'alternar alternado superset combinado junto biset triset circuito tempo amrap emom relogio minuto'],
    ['O aluno já recebeu a ficha?', 'Só depois que você toca em Mandar e convidar, ou em Mandar mudanças. Ele recebe quando abre o aplicativo com internet.', 'atualizar enviar chegou salvar mandar rascunho mudanca'],
    ['Como vejo o que o aluno vê?', 'Na tela do aluno, toque em Ver como aluno. Para sair, toque em Voltar. Nada do que você toca ali fica guardado.', 'previa visualizar tela aluno testar'],
    ['Tem ficha pronta para copiar?', 'Tem. Na aba Fichas, veja Modelos. Na tela do aluno, Usar pronta mostra as suas fichas, os modelos e a ficha de outro aluno. Mude o que quiser antes de mandar.', 'modelo pronto iniciante abc copiar exemplo'],
    ['Como crio um exercício meu?', 'Em Adicionar exercícios, toque em Criar exercício. Escreva o nome, escolha o músculo e, se quiser, ponha o link de um vídeo e a sua dica.', 'novo proprio personalizado adicionar falta nao tem video youtube'],
    ['Como ponho um vídeo em um exercício?', 'Em Adicionar exercícios, toque na figura do exercício e em Pôr vídeo ou dica. Vale para todos os seus alunos.', 'link youtube instagram dica demonstracao'],
    ['Como ponho 8 a 12 ou até a falha?', 'Toque no exercício, dentro do treino, e escolha De… até ou Até falhar. Na tabela, escreva 8-12 ou falha.', 'faixa repeticoes falha intervalo'],
    ['Como mudo a validade da ficha?', 'No fim da tela do aluno, mude as datas em Período.', 'vencimento vencida prazo inicio fim data renovar vencendo venceu vence']
  ]],
  ['Saúde e avaliação', [
    ['Como envio a anamnese?', 'Ela vai junto com o cadastro novo. Para mandar depois, abra o aluno, toque em Cadastro e em Enviar anamnese. Dá para bloquear o treino até o aluno responder.', 'perguntas saude questionario bloquear'],
    ['Posso fazer as minhas perguntas na anamnese?', 'Pode, até 15. Abra o aluno, Anamnese, Ver as perguntas. Lá também tem prontas para ligar: cirurgias, lesões, remédios, gravidez e sono.', 'pergunta propria anamnese cirurgia lesao sono gravidez remedio'],
    ['Onde anoto remédios e quem chamar numa emergência?', 'No Cadastro do aluno, em Só você vê. Na tela do aluno, toque em Ligar para chamar o contato.', 'emergencia contato telefone remedio observacao'],
    ['Como anoto só a pressão e o batimento?', 'Na aba Avaliações, abra o aluno e toque em Anotar pressão e batimento. Fica o histórico, só com os números.', 'pressao arterial frequencia cardiaca bpm coracao', 'avals'],
    ['Como comparo duas avaliações em PDF?', 'Abra as avaliações do aluno, toque em Comparar duas datas e, no fim, em PDF da comparação.', 'comparar antes depois pdf evolucao', 'avals'],
    ['Como levo as avaliações para o Excel?', 'Abra as avaliações do aluno e toque em Exportar planilha.', 'excel csv planilha exportar baixar', 'avals'],
    ['Como faço uma avaliação?', 'Na aba Avaliações, escolha o aluno e toque em Nova avaliação. Preencha só o que mediu: peso, fita, dobras ou balança.', 'bioimpedancia imc gordura dobras medidas fisica', 'avals'],
    ['Os resultados são exatos?', 'São estimativas. Cada resultado mostra por qual método saiu.', 'certo erro precisao gordura calculo'],
    ['Como a IA me ajuda?', 'Na avaliação, ela escreve uma análise para você e um recado para o aluno, seguindo a sua ficha. Você lê antes de enviar. O aluno precisa autorizar.', 'inteligencia artificial analise recado autorizar claude']
  ]]
];
// o que ainda não existe: a IA responde "ainda não dá" em vez de inventar um caminho
const AINDA_NAO = ['receber pagamento pelo aplicativo (a mensalidade é só um controle do personal)', 'mandar arquivos, dieta ou exames', 'conversar dentro do aplicativo, além do recado do treino', 'usar a mesma conta de personal em dois celulares ao mesmo tempo', 'trocar o exercício sozinho, pelo lado do aluno', 'avisos fora do aplicativo', 'baixar pela Play Store ou App Store'];
MU.duvidas = { aluno, personal, AINDA_NAO };
}
