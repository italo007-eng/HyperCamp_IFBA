// Dados de demonstração: usados enquanto o Supabase não estiver configurado.
import type { Aviso, Disciplina, Evento, Feedback, ItemLoja, JogoAlu, Mensagem, Noticia, Quiz, Sala } from "./types";

const hoje = new Date();
const dia = (offset: number) => {
  const d = new Date(hoje);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};
const atras = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

export const LINKS = {
  suap: "https://suap.ifba.edu.br/",
  siteCampus: "https://portal.ifba.edu.br/irece",
  instagram: "https://www.instagram.com/ifbairece/",
  classroom: "https://classroom.google.com/",
};

export const NOTICIAS: Noticia[] = [
  {
    id: "n1",
    titulo: "Semana de Ciência e Tecnologia abre inscrições",
    resumo: "Submissões de projetos vão até o fim do mês. Alunos de todos os cursos podem participar.",
    conteudo:
      "A Semana de Ciência e Tecnologia do campus está com inscrições abertas para apresentação de projetos, oficinas e minicursos. As propostas podem ser individuais ou em grupo e devem ter um orientador do campus.",
    link: LINKS.siteCampus,
    criadaEm: atras(60 * 20),
  },
  {
    id: "n2",
    titulo: "Biblioteca amplia horário durante as provas",
    resumo: "Atendimento até as 21h nas duas últimas semanas do semestre.",
    conteudo:
      "Para apoiar o período de avaliações, a biblioteca do campus vai funcionar em horário estendido. Os computadores e as salas de estudo em grupo podem ser reservados no balcão.",
    criadaEm: atras(60 * 50),
  },
  {
    id: "n3",
    titulo: "Hackathon interno: tema será anunciado na abertura",
    resumo: "Equipes de até 4 pessoas, 24 horas de desenvolvimento e premiação em pontos no app.",
    conteudo:
      "O hackathon do campus acontece no laboratório de informática. Os participantes ganham pontos no HyperCamp e os três primeiros colocados recebem itens exclusivos para o avatar.",
    criadaEm: atras(60 * 75),
  },
];

export const DISCIPLINAS: Disciplina[] = [
  { id: "d1", nome: "Programação Web", curso: "ADS", semestre: 3 },
  { id: "d2", nome: "Banco de Dados", curso: "ADS", semestre: 3 },
  { id: "d3", nome: "Algoritmos", curso: "ADS", semestre: 1 },
  { id: "d4", nome: "Redes de Computadores", curso: "ADS", semestre: 4 },
];

export const QUIZZES: Quiz[] = [
  {
    id: "q1",
    disciplinaId: "d1",
    titulo: "HTML e CSS na prática",
    descricao: "Revise tags semânticas e o modelo de caixa.",
    recompensa: 30,
    autor: "Monitoria de Programação Web",
    questoes: [
      { id: "q1a", enunciado: "Qual tag representa o conteúdo principal de uma página?", alternativas: ["<section>", "<main>", "<div>", "<body>"] },
      { id: "q1b", enunciado: "Qual propriedade CSS controla o espaço interno de um elemento?", alternativas: ["margin", "border", "padding", "gap"] },
      { id: "q1c", enunciado: "Qual método HTTP é usado normalmente para enviar um formulário que cria dados?", alternativas: ["GET", "POST", "HEAD", "OPTIONS"] },
    ],
  },
  {
    id: "q2",
    disciplinaId: "d2",
    titulo: "SQL básico",
    descricao: "SELECT, WHERE e chaves.",
    recompensa: 25,
    autor: "Prof. de Banco de Dados",
    questoes: [
      { id: "q2a", enunciado: "Qual comando remove linhas de uma tabela?", alternativas: ["DROP", "DELETE", "REMOVE", "TRUNCATE COLUMN"] },
      { id: "q2b", enunciado: "Uma chave estrangeira serve para…", alternativas: ["Criptografar a coluna", "Relacionar tabelas", "Ordenar resultados", "Criar índices únicos"] },
    ],
  },
  {
    id: "q3",
    disciplinaId: "d3",
    titulo: "Lógica de programação",
    descricao: "Laços e condicionais.",
    recompensa: 20,
    autor: "Monitoria de Algoritmos",
    questoes: [
      { id: "q3a", enunciado: "Quantas vezes roda um laço de i = 0 enquanto i < 5, somando 1?", alternativas: ["4", "5", "6", "Infinitas"] },
      { id: "q3b", enunciado: "Qual operador lógico exige que as duas condições sejam verdadeiras?", alternativas: ["OU", "NÃO", "E", "XOR"] },
    ],
  },
];

/** Gabarito fica separado: no Supabase ele não é visível para o aluno. */
export const GABARITO: Record<string, number> = {
  q1a: 1, q1b: 2, q1c: 1,
  q2a: 1, q2b: 1,
  q3a: 1, q3b: 2,
};

export const AVISOS: Aviso[] = [
  { id: "a1", titulo: "Prazo de rematrícula", conteudo: "A rematrícula pelo SUAP vai até sexta-feira. Confira suas disciplinas antes de confirmar.", categoria: "academico", remetente: "Registro Acadêmico", em: atras(90) },
  { id: "a2", titulo: "Reunião com a coordenação de ADS", conteudo: "Reunião aberta na quinta às 15h, auditório. Pauta: estágio e TCC.", categoria: "coordenacao", remetente: "Coordenação de ADS", em: atras(60 * 6) },
  { id: "a3", titulo: "Devolução de livros", conteudo: "Você tem 1 livro com devolução prevista para amanhã.", categoria: "biblioteca", remetente: "Biblioteca", em: atras(60 * 26) },
  { id: "a4", titulo: "Palestra sobre carreira em TI", conteudo: "Inscrições abertas pelo link enviado ao seu e-mail institucional.", categoria: "eventos", remetente: "Extensão", em: atras(60 * 48) },
];

export const SALAS: Sala[] = [
  { id: "campus", nome: "Campus Irecê", tipo: "campus" },
  { id: "s1", nome: "1º semestre", tipo: "semestre", semestre: 1 },
  { id: "s3", nome: "3º semestre", tipo: "semestre", semestre: 3 },
  { id: "s5", nome: "5º semestre", tipo: "semestre", semestre: 5 },
];

export const MENSAGENS: Mensagem[] = [
  { id: "m1", salaId: "campus", autorId: "u2", autorNome: "Ana", conteudo: "Alguém sabe se o laboratório 2 abre amanhã cedo?", em: atras(40) },
  { id: "m2", salaId: "campus", autorId: "u3", autorNome: "Pedro", conteudo: "Abre às 7h30, o técnico confirmou.", em: atras(35) },
  { id: "m3", salaId: "campus", autorId: "u4", autorNome: "Júlia", conteudo: "Quem vai no hackathon? Tô montando equipe.", em: atras(12) },
  { id: "m4", salaId: "s3", autorId: "u5", autorNome: "Lucas", conteudo: "A lista de Programação Web é pra quando?", em: atras(25) },
  { id: "m5", salaId: "s3", autorId: "u2", autorNome: "Ana", conteudo: "Segunda que vem, no Classroom.", em: atras(22) },
];

export const JOGOS_ALU: JogoAlu[] = [
  { id: "j1", titulo: "Caatinga Run", descricao: "Corrida infinita em pixel art pelo sertão baiano.", autor: "Equipe 3º ADS", repoUrl: "https://github.com/", jogarUrl: undefined, aprovado: true },
  { id: "j2", titulo: "Quiz do Sertão", descricao: "Perguntas sobre a história e a cultura da região de Irecê.", autor: "Marina S.", repoUrl: "https://github.com/", aprovado: true },
  { id: "j3", titulo: "Bit Defender", descricao: "Tower defense para treinar números binários.", autor: "Rafael M.", repoUrl: "https://github.com/", aprovado: true },
];

export const FEEDBACKS: Feedback[] = [
  { id: "f1", jogoId: "j1", autorNome: "Pedro", nota: 5, comentario: "Viciante! Só a hitbox do cacto que tá um pouco grande.", em: atras(300) },
  { id: "f2", jogoId: "j1", autorNome: "Ana", nota: 4, comentario: "Trilha sonora muito boa.", em: atras(800) },
  { id: "f3", jogoId: "j3", autorNome: "Lucas", nota: 4, comentario: "Ajudou na prova de arquitetura.", em: atras(1200) },
];

export const EVENTOS: Evento[] = [
  { id: "e1", titulo: "Abertura da Semana de C&T", descricao: "Auditório principal.", data: dia(3), hora: "08:00", local: "Auditório", tipo: "campus" },
  { id: "e2", titulo: "Hackathon interno", descricao: "Laboratório de informática.", data: dia(10), hora: "18:00", local: "Lab. 2", tipo: "campus" },
  { id: "e3", titulo: "Reunião da coordenação", descricao: "Estágio e TCC.", data: dia(1), hora: "15:00", local: "Auditório", tipo: "campus" },
];

export const ITENS_LOJA: ItemLoja[] = [
  { id: "acessorio-oculos", nome: "Óculos", descricao: "Armação clássica para o avatar.", tipo: "acessorio", preco: 40 },
  { id: "acessorio-bone", nome: "Boné", descricao: "Aba reta, escolha a cor no editor.", tipo: "acessorio", preco: 60 },
  { id: "acessorio-fone", nome: "Fone gamer", descricao: "Para quem vive nos Jogos.Alu.", tipo: "acessorio", preco: 80 },
  { id: "acessorio-coroa", nome: "Coroa", descricao: "Item raro para quem domina os desafios.", tipo: "acessorio", preco: 250 },
  { id: "fundo-campus", nome: "Fundo Campus", descricao: "Verde do campus atrás do avatar.", tipo: "fundo", preco: 30 },
  { id: "fundo-por-do-sol", nome: "Fundo Pôr do sol", descricao: "O fim de tarde de Irecê.", tipo: "fundo", preco: 50 },
  { id: "fundo-oceano", nome: "Fundo Oceano", descricao: "Azul profundo.", tipo: "fundo", preco: 50 },
  { id: "tema-claro", nome: "Tema claro", descricao: "Deixa o app com fundo claro.", tipo: "tema", preco: 70 },
];

export const ONLINE_BASE = 37;
