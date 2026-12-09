import type { AvatarConfig } from "./avatar";

export type Papel = "aluno" | "monitor" | "professor" | "admin";

export type Perfil = {
  id: string;
  nome: string;
  email: string;
  curso: string;
  semestre: number;
  papel: Papel;
  pontos: number;
  avatar: AvatarConfig | null;
};

export type Noticia = {
  id: string;
  titulo: string;
  resumo: string;
  conteudo: string;
  link?: string;
  criadaEm: string;
};

export type Disciplina = { id: string; nome: string; curso: string; semestre: number };

export type Questao = { id: string; enunciado: string; alternativas: string[] };

export type Quiz = {
  id: string;
  disciplinaId: string;
  titulo: string;
  descricao: string;
  recompensa: number;
  autor: string;
  questoes: Questao[];
};

export type Tentativa = { quizId: string; acertos: number; total: number; pontos: number; em: string };

export type CategoriaAviso = "academico" | "coordenacao" | "eventos" | "biblioteca" | "geral";

export type Aviso = {
  id: string;
  titulo: string;
  conteudo: string;
  categoria: CategoriaAviso;
  remetente: string;
  em: string;
};

export type Sala = {
  id: string;
  nome: string;
  tipo: "campus" | "semestre" | "grupo";
  semestre?: number;
  membros?: string[];
};

export type Mensagem = { id: string; salaId: string; autorId: string; autorNome: string; conteudo: string; em: string };

export type JogoAlu = {
  id: string;
  titulo: string;
  descricao: string;
  autor: string;
  repoUrl: string;
  jogarUrl?: string;
  aprovado: boolean;
};

export type Feedback = { id: string; jogoId: string; autorNome: string; nota: number; comentario: string; em: string };

export type Evento = {
  id: string;
  titulo: string;
  descricao: string;
  data: string; // AAAA-MM-DD
  hora?: string;
  local?: string;
  tipo: "campus" | "pessoal";
};

export type TipoItem = "acessorio" | "fundo" | "tema";

export type ItemLoja = {
  id: string;
  nome: string;
  descricao: string;
  tipo: TipoItem;
  preco: number;
};

export type Transacao = { id: string; valor: number; motivo: string; em: string };
