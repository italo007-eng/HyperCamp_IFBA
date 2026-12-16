// Central de ajuda: manual escrito e base do assistente.
// Cada tópico tem passos curtos e palavras-chave (sem acento, em minúsculas) usadas para achar a resposta.

export type SecaoAjuda = "app" | "suap";

export type TopicoAjuda = {
  id: string;
  secao: SecaoAjuda;
  titulo: string;
  resumo: string;
  passos: string[];
  dica?: string;
  /** Tela do app ligada ao tópico: vira o botão "Abrir" e destaca o tópico quando a ajuda é aberta de lá. */
  rota?: string;
  /** Link externo (SUAP, site do campus). */
  link?: { href: string; rotulo: string };
  palavras: string[];
};

export const SUAP_URL = "https://suap.ifba.edu.br/";

export const SECOES: Record<SecaoAjuda, { nome: string; descricao: string }> = {
  app: { nome: "Usando o HyperCamp", descricao: "Como funciona cada tela do app" },
  suap: { nome: "SUAP", descricao: "Dúvidas comuns do sistema acadêmico do IFBA" },
};

export const AVISO_SUAP =
  "Os nomes dos menus do SUAP podem mudar um pouco de uma versão para outra. Se não achar o que procura, fale com a Secretaria Acadêmica (Registros Acadêmicos) do campus.";

export const TOPICOS: TopicoAjuda[] = [
  // ---------- APP ----------
  {
    id: "o-que-e",
    secao: "app",
    titulo: "O que é o HyperCamp?",
    resumo: "O app dos estudantes do Campus Irecê: atalhos para SUAP e Classroom, avisos, chat, agenda, desafios e um avatar em pixel art.",
    passos: [
      "Na tela inicial ficam os atalhos: SUAP, Notícias, Classroom, Jogos.Esi e seus pontos.",
      "Abaixo estão Avisos e o Chat do campus; na lateral, Jogos.Alu, Agenda e Loja.",
      "No palco embaixo fica o seu avatar. Toque nele para editar.",
      "O botão \"?\" no canto da tela abre esta ajuda em qualquer lugar do app.",
    ],
    rota: "/",
    palavras: ["hypercamp", "o que e o hypercamp", "o que e hypercamp", "para que serve o app", "como usar o app", "comecar", "primeiros passos", "inicio", "tela inicial", "home", "atalhos"],
  },
  {
    id: "entrar",
    secao: "app",
    titulo: "Como entrar no app",
    resumo: "O HyperCamp é só para estudantes e servidores do IFBA: use o seu e-mail institucional @ifba.edu.br.",
    passos: [
      "Na tela de login, toque em \"Entrar com Google\".",
      "Escolha a sua conta @ifba.edu.br (contas pessoais, como @gmail.com, são recusadas).",
      "No primeiro acesso você cria o seu avatar e já cai na tela inicial.",
    ],
    dica: "Enquanto o login com Google não estiver ativo, o app funciona em modo demonstração: os dados ficam só no seu aparelho.",
    rota: "/login",
    palavras: ["entrar", "login", "logar", "acessar", "conta", "google", "email", "e-mail", "institucional", "ifba.edu.br", "gmail", "nao consigo entrar", "cadastro", "cadastrar", "registrar", "demonstracao", "demo"],
  },
  {
    id: "instalar",
    secao: "app",
    titulo: "Instalar o app no celular",
    resumo: "O HyperCamp é um app web (PWA): você instala direto pelo navegador, sem loja de aplicativos.",
    passos: [
      "Android (Chrome): abra o site, toque nos três pontinhos e escolha \"Instalar app\" ou \"Adicionar à tela inicial\".",
      "iPhone (Safari): toque em Compartilhar (quadrado com seta) e depois em \"Adicionar à Tela de Início\".",
      "O ícone do HyperCamp aparece junto com os outros apps e abre em tela cheia.",
    ],
    palavras: ["instalar", "baixar", "download", "celular", "android", "iphone", "ios", "tela de inicio", "icone", "pwa", "play store", "app store", "atalho"],
  },
  {
    id: "avatar",
    secao: "app",
    titulo: "Criar e editar o avatar",
    resumo: "O avatar é o seu personagem em pixel art. Ele aparece no início, no perfil e no chat.",
    passos: [
      "Toque no avatar no palco da tela inicial (ou em Perfil > Avatar).",
      "Escolha corpo, pele, cabelo, olhos e roupas.",
      "Itens comprados na Loja também aparecem aqui para você vestir.",
      "Toque em salvar para guardar o visual.",
    ],
    rota: "/avatar",
    palavras: ["avatar", "personagem", "boneco", "pixel", "roupa", "cabelo", "pele", "olhos", "vestir", "visual", "editar avatar", "mudar avatar", "aparencia"],
  },
  {
    id: "pontos",
    secao: "app",
    titulo: "Como ganhar pontos",
    resumo: "Pontos servem para comprar itens na Loja. Você ganha participando do app.",
    passos: [
      "Entrada diária: +5 pontos na primeira vez que abrir o app no dia.",
      "Jogos.Esi: cada desafio dá pontos de acordo com os acertos (só na primeira vez que você pontuar nele).",
      "Jogos.Alu: +5 pontos por feedback deixado no jogo de outro estudante.",
      "Toque no contador de pontos da tela inicial para ver o histórico de pontos.",
    ],
    dica: "Os pontos são calculados no servidor, então não dá para alterar pelo navegador.",
    rota: "/pontos",
    palavras: ["ponto", "pontos", "ganhar", "moeda", "saldo", "historico", "checkin", "check-in", "entrada diaria", "diario", "recompensa", "xp", "como ganho", "farmar"],
  },
  {
    id: "loja",
    secao: "app",
    titulo: "Loja: comprar e equipar itens",
    resumo: "Na Loja você troca pontos por acessórios, fundos, efeitos e temas.",
    passos: [
      "Abra a Loja pelo atalho Loja na lateral da tela inicial.",
      "Toque num item para ver a prévia e o preço.",
      "Toque em Comprar: os pontos são descontados na hora.",
      "Depois, toque em Equipar (ou use \"Equipar tudo\" num pacote).",
    ],
    dica: "Pacotes saem mais baratos do que comprar os itens separados.",
    rota: "/loja",
    palavras: ["loja", "comprar", "compra", "item", "itens", "pacote", "equipar", "acessorio", "chapeu", "gorro", "preco", "gastar", "colecao"],
  },
  {
    id: "estilo",
    secao: "app",
    titulo: "Meu estilo: fundo, efeito e tema",
    resumo: "Personalize o palco do avatar e as cores do app com os itens que você tem.",
    passos: [
      "Na tela inicial, toque no ícone de paleta no canto do palco (ou Perfil > Meu estilo).",
      "Escolha o fundo do palco, o efeito animado e o tema de cores.",
      "Itens bloqueados podem ser comprados na Loja.",
    ],
    rota: "/estilo",
    palavras: ["estilo", "tema", "cor", "cores", "fundo", "cenario", "efeito", "paleta", "modo escuro", "claro", "personalizar", "customizar"],
  },
  {
    id: "jogos-esi",
    secao: "app",
    titulo: "Jogos.Esi: desafios das disciplinas",
    resumo: "Quizzes criados por professores e monitores para revisar o conteúdo das aulas.",
    passos: [
      "Toque em Jogos.Esi na tela inicial.",
      "Filtre pela disciplina e escolha um desafio.",
      "Responda as questões e toque em corrigir: o app mostra o gabarito e os pontos ganhos.",
      "Você pode refazer para treinar, mas os pontos só contam na primeira vez que pontuar.",
    ],
    rota: "/jogos-esi",
    palavras: ["jogos.esi", "esi", "quiz", "quizzes", "desafio", "desafios", "questao", "questoes", "pergunta", "prova", "revisao", "disciplina", "materia", "gabarito", "responder", "refazer"],
  },
  {
    id: "jogos-alu",
    secao: "app",
    titulo: "Jogos.Alu: publicar e avaliar jogos",
    resumo: "Vitrine dos jogos e projetos feitos pelos estudantes.",
    passos: [
      "Abra Jogos.Alu pelo atalho na lateral da tela inicial.",
      "Para publicar, preencha nome, descrição e o link do repositório no GitHub (e o link para jogar, se tiver).",
      "O jogo fica \"Aguardando aprovação\" até a equipe aprovar; só você o vê até lá.",
      "Nos jogos dos colegas, deixe um feedback e ganhe +5 pontos.",
    ],
    rota: "/jogos-alu",
    palavras: ["jogos.alu", "alu", "jogo", "jogos", "projeto", "publicar", "enviar jogo", "github", "repositorio", "feedback", "avaliar", "comentar", "aprovacao", "aguardando"],
  },
  {
    id: "chat",
    secao: "app",
    titulo: "Chat do campus e grupos",
    resumo: "Converse com toda a turma do campus ou crie grupos privados.",
    passos: [
      "Toque no cartão do Chat na tela inicial.",
      "A sala do Campus é aberta para todos os estudantes; há também salas por semestre.",
      "Para criar um grupo privado, use o botão de novo grupo e dê um nome.",
      "Cada mensagem tem até 500 caracteres; há limite de 10 mensagens por minuto para evitar spam.",
    ],
    dica: "Seja respeitoso: o chat é um espaço da comunidade do IFBA.",
    rota: "/chat",
    palavras: ["chat", "conversa", "conversar", "mensagem", "mensagens", "grupo", "grupos", "sala", "privado", "falar", "turma", "spam", "enviar mensagem"],
  },
  {
    id: "avisos",
    secao: "app",
    titulo: "Avisos: ler e filtrar",
    resumo: "Comunicados do campus separados por categoria: acadêmico, coordenação, eventos, biblioteca e geral.",
    passos: [
      "Toque em Avisos na tela inicial; o ponto vermelho indica avisos não lidos.",
      "Toque num aviso para abrir o texto completo (ele fica marcado como lido).",
      "Use o botão de ajustes no topo para esconder as categorias que não interessam.",
    ],
    rota: "/avisos",
    palavras: ["aviso", "avisos", "comunicado", "notificacao", "notificacoes", "nao lido", "categoria", "silenciar", "filtrar", "esconder", "biblioteca", "coordenacao"],
  },
  {
    id: "agenda",
    secao: "app",
    titulo: "Agenda: provas, entregas e eventos",
    resumo: "Veja os eventos do campus e anote os seus próprios compromissos.",
    passos: [
      "Abra a Agenda pelo atalho na lateral da tela inicial.",
      "Toque no botão de adicionar para criar um lembrete (ex.: entregar lista de BD).",
      "Escolha a data e, se quiser, escreva uma anotação.",
      "Os eventos do campus aparecem junto com os seus.",
    ],
    rota: "/agenda",
    palavras: ["agenda", "calendario", "evento", "eventos", "prova", "provas", "entrega", "prazo", "lembrete", "compromisso", "data", "anotar"],
  },
  {
    id: "noticias",
    secao: "app",
    titulo: "Notícias do campus",
    resumo: "Notícias publicadas pela equipe, com atalhos para o site e o Instagram do campus.",
    passos: [
      "Toque em Notícias na tela inicial.",
      "Abra uma notícia para ler o texto completo.",
      "Use os botões do topo para ir ao site do IFBA Irecê ou ao Instagram.",
    ],
    rota: "/noticias",
    palavras: ["noticia", "noticias", "novidade", "instagram", "site do campus", "portal", "jornal"],
  },
  {
    id: "perfil",
    secao: "app",
    titulo: "Perfil, dados e sair da conta",
    resumo: "Altere seu nome, curso e semestre, veja sua coleção e saia da conta.",
    passos: [
      "Toque no seu rosto no canto superior direito da tela inicial.",
      "Edite nome, curso e semestre e toque em \"Salvar dados\".",
      "O botão \"Sair\" fica no fim da tela.",
    ],
    rota: "/perfil",
    palavras: ["perfil", "dados", "nome", "curso", "semestre", "sair", "deslogar", "logout", "trocar conta", "configuracao", "configuracoes"],
  },
  {
    id: "admin",
    secao: "app",
    titulo: "Área de administração",
    resumo: "Professores e a equipe publicam avisos, notícias e desafios e aprovam os jogos dos estudantes.",
    passos: [
      "Só aparece para quem tem papel de equipe ou administrador.",
      "Fica em Perfil > Painel de administração.",
      "Estudantes que querem ajudar (monitoria, por exemplo) devem pedir acesso à coordenação.",
    ],
    rota: "/admin",
    palavras: ["admin", "administrador", "administracao", "painel", "professor", "monitor", "equipe", "publicar aviso", "criar quiz", "aprovar"],
  },
  {
    id: "privacidade",
    secao: "app",
    titulo: "Privacidade e segurança",
    resumo: "O que o app guarda e quem pode ver.",
    passos: [
      "Só contas @ifba.edu.br entram no app.",
      "Cada estudante só altera os próprios dados; grupos privados só são vistos pelos membros.",
      "O HyperCamp nunca pede a sua senha do SUAP.",
    ],
    dica: "Se alguém pedir sua senha em nome do app, não passe: é golpe.",
    palavras: ["privacidade", "seguranca", "seguro", "dados pessoais", "senha", "golpe", "quem ve", "lgpd", "apagar conta", "excluir conta"],
  },

  // ---------- SUAP ----------
  {
    id: "suap-o-que-e",
    secao: "suap",
    titulo: "O que é o SUAP?",
    resumo: "O Sistema Unificado de Administração Pública é onde ficam a sua vida acadêmica no IFBA: notas, faltas, horários, documentos e matrícula.",
    passos: [
      "Acesse pelo botão SUAP na tela inicial do HyperCamp ou em suap.ifba.edu.br.",
      "Funciona no navegador do celular e do computador.",
      "Notas e faltas oficiais valem sempre as do SUAP.",
    ],
    link: { href: SUAP_URL, rotulo: "Abrir o SUAP" },
    palavras: ["suap", "o que e suap", "o que e o suap", "sistema", "academico", "sistema academico", "para que serve o suap"],
  },
  {
    id: "suap-login",
    secao: "suap",
    titulo: "Entrar no SUAP",
    resumo: "No SUAP, o usuário é a sua matrícula e a senha é a que você cadastrou.",
    passos: [
      "Abra suap.ifba.edu.br.",
      "Em \"Usuário\", digite a sua matrícula (do jeito que está no comprovante de matrícula).",
      "Digite a senha e toque em \"Acessar\".",
      "Primeiro acesso ou sem senha? Procure a Secretaria Acadêmica do campus.",
    ],
    link: { href: SUAP_URL, rotulo: "Abrir o SUAP" },
    palavras: ["entrar no suap", "login suap", "acessar suap", "usuario", "matricula", "numero de matricula", "primeiro acesso", "suap nao entra", "nao consigo acessar o suap", "logar suap"],
  },
  {
    id: "suap-senha",
    secao: "suap",
    titulo: "Esqueci a senha do SUAP",
    resumo: "Dá para criar uma senha nova pela própria tela de login.",
    passos: [
      "Na tela de login do SUAP, toque em \"Esqueceu ou deseja alterar sua senha?\".",
      "Informe a matrícula e siga as instruções enviadas para o e-mail cadastrado.",
      "Se não receber o e-mail (confira o spam) ou o e-mail estiver errado, procure a Secretaria Acadêmica ou o setor de TI do campus.",
    ],
    link: { href: SUAP_URL, rotulo: "Abrir o SUAP" },
    palavras: ["senha", "esqueci", "esqueceu", "redefinir", "recuperar", "trocar senha", "alterar senha", "mudar senha", "senha errada", "bloqueado", "senha suap"],
  },
  {
    id: "suap-boletim",
    secao: "suap",
    titulo: "Ver notas (boletim) no SUAP",
    resumo: "As notas de cada disciplina ficam no boletim, dentro dos seus dados de aluno.",
    passos: [
      "Entre no SUAP.",
      "No menu, abra Ensino > Meus Dados (ou clique no seu nome).",
      "Vá na aba \"Boletim\" e escolha o período letivo.",
      "Cada disciplina mostra as notas por etapa e a média.",
    ],
    link: { href: SUAP_URL, rotulo: "Abrir o SUAP" },
    palavras: ["nota", "notas", "boletim", "media", "resultado", "aprovado", "reprovado", "recuperacao", "final", "etapa", "unidade", "desempenho", "historico"],
  },
  {
    id: "suap-faltas",
    secao: "suap",
    titulo: "Ver faltas e frequência no SUAP",
    resumo: "As faltas aparecem no boletim, ao lado das notas de cada disciplina.",
    passos: [
      "Entre no SUAP e abra Ensino > Meus Dados.",
      "Na aba \"Boletim\", confira as colunas de faltas e frequência.",
      "Fique de olho no limite de faltas da disciplina para não reprovar por frequência.",
      "Faltou por motivo de saúde? Procure a Secretaria Acadêmica com o atestado dentro do prazo.",
    ],
    link: { href: SUAP_URL, rotulo: "Abrir o SUAP" },
    palavras: ["falta", "faltas", "frequencia", "presenca", "chamada", "atestado", "justificar falta", "abonar", "limite de faltas", "reprovar por falta"],
  },
  {
    id: "suap-horarios",
    secao: "suap",
    titulo: "Horários e salas de aula",
    resumo: "O SUAP mostra os horários e os locais das suas aulas do período.",
    passos: [
      "Entre no SUAP e abra Ensino > Meus Dados.",
      "Procure a aba \"Locais e Horários de Aula\".",
      "Ali aparecem o dia, o horário e a sala de cada disciplina.",
    ],
    dica: "Anote as provas e entregas na Agenda do HyperCamp para não esquecer.",
    link: { href: SUAP_URL, rotulo: "Abrir o SUAP" },
    palavras: ["horario", "horarios", "sala", "salas", "local", "locais", "aula", "aulas", "grade", "turno", "quando tenho aula", "onde e a aula"],
  },
  {
    id: "suap-declaracao",
    secao: "suap",
    titulo: "Declaração de matrícula e documentos",
    resumo: "Declarações como a de matrícula podem ser emitidas pelo próprio SUAP.",
    passos: [
      "Entre no SUAP e abra Ensino > Meus Dados.",
      "Procure a opção \"Documentos\" ou \"Emitir Documento\".",
      "Escolha a declaração (por exemplo, de matrícula) e baixe o PDF.",
      "O documento tem um código de autenticação que pode ser conferido online.",
      "Documentos que não aparecem ali são pedidos na Secretaria Acadêmica.",
    ],
    link: { href: SUAP_URL, rotulo: "Abrir o SUAP" },
    palavras: ["declaracao", "declaracoes", "documento", "documentos", "comprovante", "atestado de matricula", "vinculo", "historico escolar", "pdf", "emitir", "carteira estudantil", "meia entrada", "passe"],
  },
  {
    id: "suap-renovacao",
    secao: "suap",
    titulo: "Renovação de matrícula",
    resumo: "A cada período é preciso renovar a matrícula dentro do prazo do calendário acadêmico.",
    passos: [
      "Confira as datas no calendário acadêmico e nos Avisos do HyperCamp.",
      "No período de renovação, entre no SUAP e procure o aviso ou a opção de renovação de matrícula.",
      "Escolha as disciplinas (quando for o caso) e confirme.",
      "Perdeu o prazo? Procure a Secretaria Acadêmica o quanto antes.",
    ],
    link: { href: SUAP_URL, rotulo: "Abrir o SUAP" },
    palavras: ["renovacao", "renovar", "rematricula", "matricula", "trancar", "trancamento", "inscricao em disciplina", "proximo semestre", "prazo matricula"],
  },
  {
    id: "suap-assistencia",
    secao: "suap",
    titulo: "Assistência estudantil (auxílios)",
    resumo: "Para concorrer a auxílios, o SUAP pede a caracterização socioeconômica preenchida.",
    passos: [
      "Entre no SUAP e procure \"Caracterização Socioeconômica\" no menu de Atividades Estudantis.",
      "Preencha e mantenha os dados atualizados.",
      "Acompanhe os editais de auxílio nos Avisos e no site do campus.",
      "Dúvidas sobre os editais: procure o setor de assistência estudantil do campus.",
    ],
    link: { href: SUAP_URL, rotulo: "Abrir o SUAP" },
    palavras: ["auxilio", "auxilios", "bolsa", "bolsas", "assistencia", "assistencia estudantil", "caracterizacao", "socioeconomica", "edital", "alimentacao", "transporte", "moradia", "permanencia"],
  },
  {
    id: "suap-materiais",
    secao: "suap",
    titulo: "Materiais de aula: SUAP ou Classroom?",
    resumo: "Alguns professores postam material no SUAP; outros usam o Google Classroom.",
    passos: [
      "No SUAP, os materiais ficam dentro de cada disciplina, em Ensino > Meus Dados.",
      "Se o professor usa Classroom, toque em \"Class\" na tela inicial do HyperCamp.",
      "Entre no Classroom com o seu e-mail @ifba.edu.br para ver as turmas.",
    ],
    palavras: ["material", "materiais", "apostila", "slide", "slides", "classroom", "class", "atividade", "tarefa", "conteudo da aula", "arquivo do professor", "material do professor", "material da aula"],
  },
  {
    id: "suap-contato",
    secao: "suap",
    titulo: "Quem procurar no campus",
    resumo: "Quando o problema não se resolve pelo SUAP, cada setor cuida de um assunto.",
    passos: [
      "Secretaria Acadêmica (Registros Acadêmicos): matrícula, documentos, senha do SUAP, notas lançadas errado.",
      "Coordenação do curso: disciplinas, horários, aproveitamento de estudos.",
      "Setor de TI: e-mail institucional e problemas de acesso.",
      "Assistência estudantil: auxílios e editais.",
    ],
    link: { href: "https://portal.ifba.edu.br/irece", rotulo: "Site do campus" },
    palavras: ["contato", "secretaria", "registros academicos", "coordenacao", "coordenador", "ti", "suporte", "quem procurar", "telefone", "atendimento", "reclamar", "problema", "erro na nota", "e-mail institucional"],
  },
];

export const POR_ROTA = new Map(TOPICOS.filter((t) => t.rota).map((t) => [t.rota!, t]));

export const SUGESTOES_INICIAIS = [
  "Como ganho pontos?",
  "Como vejo minhas notas no SUAP?",
  "Esqueci a senha do SUAP",
  "Como instalar o app no celular?",
];
