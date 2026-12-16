// Peças comuns aos dois modos do app (demonstração e Supabase):
// o formato do estado, as ações que as telas usam e as validações de formulário.
// As mesmas regras existem no banco (supabase/schema.sql); aqui elas só dão a resposta rápida na tela.

import { createContext } from "react";
import { AVATAR_PADRAO, SLOTS_AVATAR, sanitizarAvatar, type AvatarConfig } from "./avatar";
import { POR_ID, type CategoriaAvatar, type CategoriaVisual } from "./catalogo";
import { SLOTS_VISUAL, sanitizarVisual, type VisualConfig } from "./visual";
import type {
  Aviso, CategoriaAviso, Disciplina, Evento, Feedback, JogoAlu, Mensagem, Noticia, Perfil, Quiz, Sala, Tentativa, Transacao,
} from "./types";

export const DOMINIO_INSTITUCIONAL = "ifba.edu.br";

export function emailInstitucionalValido(email: string) {
  const e = email.trim().toLowerCase();
  return /^[a-z0-9._%+-]+@([a-z0-9-]+\.)*ifba\.edu\.br$/.test(e) && e.length <= 120;
}

export type Estado = {
  perfil: Perfil | null;
  inventario: string[];
  tentativas: Tentativa[];
  transacoes: Transacao[];
  avisos: Aviso[];
  avisosLidos: string[];
  categoriasSilenciadas: CategoriaAviso[];
  mensagens: Mensagem[];
  salas: Sala[];
  eventos: Evento[];
  feedbacks: Feedback[];
  jogos: JogoAlu[];
  noticias: Noticia[];
  quizzes: Quiz[];
  disciplinas: Disciplina[];
  ultimoCheckin: string | null;
};

export const ESTADO_VAZIO: Estado = {
  perfil: null,
  inventario: [],
  tentativas: [],
  transacoes: [],
  avisos: [],
  avisosLidos: [],
  categoriasSilenciadas: [],
  mensagens: [],
  salas: [],
  eventos: [],
  feedbacks: [],
  jogos: [],
  noticias: [],
  quizzes: [],
  disciplinas: [],
  ultimoCheckin: null,
};

export type Resultado = { ok: true; mensagem?: string } | { ok: false; erro: string };
export type ResultadoQuiz =
  | { ok: true; acertos: number; total: number; pontos: number; gabarito: number[] }
  | { ok: false; erro: string };

export type NovoJogo = { titulo: string; descricao: string; repoUrl: string; jogarUrl?: string };
export type NovaNoticia = { titulo: string; resumo: string; conteudo: string; link?: string };
export type NovoQuiz = {
  disciplinaId: string;
  titulo: string;
  descricao: string;
  recompensa: number;
  questoes: { enunciado: string; alternativas: string[]; correta: number }[];
};
export type NovoEvento = Omit<Evento, "id" | "tipo">;

export type Acoes = {
  /** Só no modo demonstração: entra com qualquer e-mail @ifba.edu.br, sem senha. */
  entrarDemo: (email: string) => Resultado;
  sair: () => Promise<void>;
  salvarAvatar: (a: AvatarConfig) => Promise<Resultado>;
  atualizarPerfil: (dados: { nome: string; curso: string; semestre: number }) => Promise<Resultado>;
  /** compra um item ("categoria:valor") ou um pacote ("pacote:...") */
  comprar: (id: string) => Promise<Resultado>;
  /** veste/aplica um item que a pessoa já tem (ou que é grátis) */
  equipar: (id: string) => Promise<Resultado>;
  /** veste vários itens de uma vez (ex.: "Equipar tudo" de um pacote) */
  equiparVarios: (ids: string[]) => Promise<Resultado>;
  responderQuiz: (quizId: string, respostas: number[]) => Promise<ResultadoQuiz>;
  marcarAvisoLido: (avisoId: string) => Promise<void>;
  alternarCategoria: (c: CategoriaAviso) => Promise<void>;
  enviarMensagem: (salaId: string, texto: string) => Promise<Resultado>;
  criarGrupo: (nome: string) => Promise<Resultado>;
  criarEvento: (e: NovoEvento) => Promise<Resultado>;
  removerEvento: (eventoId: string) => Promise<void>;
  enviarFeedback: (jogoId: string, nota: number, comentario: string) => Promise<Resultado>;
  enviarJogo: (j: NovoJogo) => Promise<Resultado>;
  aprovarJogo: (jogoId: string) => Promise<Resultado>;
  publicarNoticia: (n: NovaNoticia) => Promise<Resultado>;
  publicarQuiz: (q: NovoQuiz) => Promise<Resultado>;
  /** +5 pontos na primeira visita do dia; null quando já ganhou hoje */
  checkin: () => Promise<Resultado | null>;
};

export type ValorContexto = Estado & Acoes & {
  /** "demo": dados só neste aparelho; "supabase": dados no banco, com login Google */
  modo: "demo" | "supabase";
  /** false enquanto a sessão e os dados ainda estão carregando */
  pronto: boolean;
  /** pessoas com o app aberto agora (no modo demo é simulado) */
  online: number | null;
};

export const Contexto = createContext<ValorContexto | null>(null);

// ---------------------------------------------------------------- utilidades

export const limpar = (s: string, max: number) => s.replace(/\s+/g, " ").trim().slice(0, max);

export function novoId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random()).slice(2);
}

/** Aplica itens no avatar/visual do perfil (só os que a pessoa tem ou que são grátis). */
export function vestir(perfil: Perfil, inventario: string[], ids: string[]): { avatar: AvatarConfig; visual: VisualConfig } | { erro: string } {
  let avatar = { ...(perfil.avatar ?? AVATAR_PADRAO) };
  let visual = { ...perfil.visual };
  for (const id of ids) {
    const item = POR_ID[id];
    if (!item) return { erro: "Item não encontrado." };
    if (item.preco > 0 && !inventario.includes(id)) return { erro: "Compre este item primeiro." };
    if ((SLOTS_VISUAL as string[]).includes(item.categoria)) visual = { ...visual, [item.categoria as CategoriaVisual]: item.valor };
    else if ((SLOTS_AVATAR as string[]).includes(item.categoria)) avatar = { ...avatar, [item.categoria as CategoriaAvatar]: item.valor };
  }
  return { avatar: sanitizarAvatar(avatar, inventario), visual: sanitizarVisual(visual, inventario) };
}

// ---------------------------------------------------------------- validações de formulário
// Cada uma devolve os dados já limpos ou a mensagem de erro para a tela.

type Validado<T> = { ok: true; dados: T } | { ok: false; erro: string };

export function validarPerfil(d: { nome: string; curso: string; semestre: number }): Validado<{ nome: string; curso: string; semestre: number }> {
  const nome = limpar(d.nome, 60);
  if (nome.length < 2) return { ok: false, erro: "Digite seu nome." };
  if (!Number.isInteger(d.semestre) || d.semestre < 1 || d.semestre > 10) return { ok: false, erro: "Semestre inválido." };
  return { ok: true, dados: { nome, curso: limpar(d.curso, 40), semestre: d.semestre } };
}

export function validarMensagem(texto: string): Validado<string> {
  const t = limpar(texto, 500);
  return t ? { ok: true, dados: t } : { ok: false, erro: "Mensagem vazia." };
}

export function validarGrupo(nome: string): Validado<string> {
  const n = limpar(nome, 40);
  return n.length >= 3 ? { ok: true, dados: n } : { ok: false, erro: "Dê um nome com pelo menos 3 letras." };
}

export function validarEvento(e: NovoEvento): Validado<NovoEvento> {
  const titulo = limpar(e.titulo, 80);
  if (!titulo) return { ok: false, erro: "Dê um título ao evento." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.data)) return { ok: false, erro: "Data inválida." };
  if (e.hora && !/^\d{2}:\d{2}$/.test(e.hora)) return { ok: false, erro: "Hora inválida." };
  return {
    ok: true,
    dados: { titulo, descricao: limpar(e.descricao, 500), data: e.data, hora: e.hora || undefined, local: e.local ? limpar(e.local, 60) || undefined : undefined },
  };
}

export function validarFeedback(nota: number, comentario: string): Validado<{ nota: number; comentario: string }> {
  const c = limpar(comentario, 400);
  if (!Number.isInteger(nota) || nota < 1 || nota > 5) return { ok: false, erro: "Escolha de 1 a 5 estrelas." };
  if (c.length < 5) return { ok: false, erro: "Escreva um comentário curto." };
  return { ok: true, dados: { nota, comentario: c } };
}

export function validarJogo(j: NovoJogo): Validado<NovoJogo> {
  const titulo = limpar(j.titulo, 60);
  const repoUrl = j.repoUrl.trim();
  const jogarUrl = j.jogarUrl?.trim() || undefined;
  if (titulo.length < 3) return { ok: false, erro: "Dê um título ao jogo." };
  if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(repoUrl)) return { ok: false, erro: "Use o link do repositório: https://github.com/usuario/projeto" };
  if (jogarUrl && !/^https:\/\/[^\s]+$/.test(jogarUrl)) return { ok: false, erro: "O link para jogar precisa começar com https://" };
  return { ok: true, dados: { titulo, descricao: limpar(j.descricao, 300), repoUrl, jogarUrl } };
}

export function validarNoticia(n: NovaNoticia): Validado<NovaNoticia> {
  const titulo = limpar(n.titulo, 120);
  const link = n.link?.trim() || undefined;
  if (titulo.length < 5) return { ok: false, erro: "Título muito curto." };
  if (link && !/^https:\/\/[^\s]+$/.test(link)) return { ok: false, erro: "O link precisa começar com https://" };
  return { ok: true, dados: { titulo, resumo: limpar(n.resumo, 200), conteudo: n.conteudo.trim().slice(0, 4000), link } };
}

export function validarQuiz(q: NovoQuiz): Validado<NovoQuiz> {
  const titulo = limpar(q.titulo, 80);
  if (!q.disciplinaId) return { ok: false, erro: "Escolha a matéria." };
  if (titulo.length < 3) return { ok: false, erro: "Dê um título ao desafio." };
  if (q.questoes.length < 1) return { ok: false, erro: "Adicione pelo menos uma questão." };
  if (q.questoes.length > 20) return { ok: false, erro: "No máximo 20 questões." };
  for (const [i, qq] of q.questoes.entries()) {
    if (limpar(qq.enunciado, 300).length < 5) return { ok: false, erro: `Questão ${i + 1}: escreva o enunciado.` };
    if (qq.alternativas.length < 2 || qq.alternativas.length > 5) return { ok: false, erro: `Questão ${i + 1}: use de 2 a 5 alternativas.` };
    if (qq.alternativas.some((a) => !limpar(a, 150))) return { ok: false, erro: `Questão ${i + 1}: preencha todas as alternativas.` };
    if (qq.correta < 0 || qq.correta >= qq.alternativas.length) return { ok: false, erro: `Questão ${i + 1}: marque a correta.` };
  }
  return {
    ok: true,
    dados: {
      disciplinaId: q.disciplinaId,
      titulo,
      descricao: limpar(q.descricao, 200),
      recompensa: Math.min(100, Math.max(5, Math.round(q.recompensa) || 20)),
      questoes: q.questoes.map((qq) => ({ enunciado: limpar(qq.enunciado, 300), alternativas: qq.alternativas.map((a) => limpar(a, 150)), correta: qq.correta })),
    },
  };
}
