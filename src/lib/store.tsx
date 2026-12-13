"use client";

// Estado do app no modo demonstração (salvo no navegador).
// Quando o Supabase estiver configurado, as mesmas ações passam a chamar o banco,
// e as regras de pontos/compras rodam no servidor (ver supabase/schema.sql).

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AVATAR_PADRAO, SLOTS_AVATAR, sanitizarAvatar, type AvatarConfig } from "./avatar";
import { PACOTES, POR_ID, precoFinal, precoPacote, type CategoriaAvatar, type CategoriaVisual } from "./catalogo";
import * as demo from "./demo-data";
import { SLOTS_VISUAL, VISUAL_PADRAO, aplicarVisual, sanitizarVisual, type VisualConfig } from "./visual";
import type {
  CategoriaAviso, Evento, Feedback, JogoAlu, Mensagem, Noticia, Perfil, Quiz, Sala, Tentativa, Transacao,
} from "./types";

export type { VisualConfig };

export const DOMINIO_INSTITUCIONAL = "ifba.edu.br";

export function emailInstitucionalValido(email: string) {
  const e = email.trim().toLowerCase();
  return /^[a-z0-9._%+-]+@([a-z0-9-]+\.)*ifba\.edu\.br$/.test(e) && e.length <= 120;
}

type Estado = {
  perfil: Perfil | null;
  inventario: string[];
  tentativas: Tentativa[];
  transacoes: Transacao[];
  avisosLidos: string[];
  categoriasSilenciadas: CategoriaAviso[];
  mensagens: Mensagem[];
  salas: Sala[];
  eventos: Evento[];
  feedbacks: Feedback[];
  jogos: JogoAlu[];
  noticias: Noticia[];
  quizzes: Quiz[];
  ultimoCheckin: string | null;
};

const CHAVE = "hypercamp-demo-v1";
const PONTOS_INICIAIS = 400;

// Itens da primeira versão da loja -> ids do catálogo novo.
const INVENTARIO_ANTIGO: Record<string, string> = {
  "acessorio-oculos": "rosto:redondos",
  "acessorio-bone": "cabeca:bone",
  "acessorio-fone": "cabeca:fone",
  "acessorio-coroa": "cabeca:coroa",
  "fundo-por-do-sol": "fundo:caatinga",
  "fundo-oceano": "fundo:litoral",
  "tema-claro": "tema:papel",
};
const FUNDO_ANTIGO: Record<string, string> = { por_do_sol: "caatinga", oceano: "litoral" };

const inicial: Estado = {
  perfil: null,
  inventario: [],
  tentativas: [],
  transacoes: [],
  avisosLidos: [],
  categoriasSilenciadas: [],
  mensagens: demo.MENSAGENS,
  salas: demo.SALAS,
  eventos: demo.EVENTOS,
  feedbacks: demo.FEEDBACKS,
  jogos: demo.JOGOS_ALU,
  noticias: demo.NOTICIAS,
  quizzes: demo.QUIZZES,
  ultimoCheckin: null,
};

function carregar(): Estado {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return inicial;
    const salvo = JSON.parse(bruto) as Partial<Estado> & { tema?: string };
    const { tema: temaAntigo, ...resto } = salvo;
    const estado: Estado = { ...inicial, ...resto };
    // inventário: converte ids antigos e descarta o que não existe mais
    const inv = (Array.isArray(estado.inventario) ? estado.inventario : [])
      .map((i) => INVENTARIO_ANTIGO[i] ?? i)
      .filter((i) => POR_ID[i]);
    estado.inventario = [...new Set(inv)];
    if (estado.perfil) {
      const p = estado.perfil as Perfil & { avatar: (AvatarConfig & { fundo?: string }) | null };
      const visualSalvo = p.visual ?? {
        fundo: FUNDO_ANTIGO[p.avatar?.fundo ?? ""] ?? p.avatar?.fundo,
        tema: temaAntigo === "claro" ? "papel" : "padrao",
      };
      estado.perfil = {
        ...p,
        avatar: p.avatar ? sanitizarAvatar(p.avatar, estado.inventario) : null,
        visual: sanitizarVisual(visualSalvo, estado.inventario),
      };
    }
    return estado;
  } catch {
    return inicial;
  }
}

const id = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random()).slice(2));
const agora = () => new Date().toISOString();
const limpar = (s: string, max: number) => s.replace(/\s+/g, " ").trim().slice(0, max);

export type Resultado = { ok: true; mensagem?: string } | { ok: false; erro: string };

type Acoes = {
  entrarDemo: (email: string) => Resultado;
  sair: () => void;
  salvarAvatar: (a: AvatarConfig) => void;
  atualizarPerfil: (dados: { nome: string; curso: string; semestre: number }) => Resultado;
  /** compra um item ("categoria:valor") ou um pacote ("pacote:...") */
  comprar: (id: string) => Resultado;
  /** veste/aplica um item que a pessoa já tem (ou que é grátis) */
  equipar: (id: string) => Resultado;
  salvarVisual: (v: VisualConfig) => void;
  responderQuiz: (quizId: string, respostas: number[]) => { acertos: number; total: number; pontos: number; gabarito: number[] };
  marcarAvisoLido: (avisoId: string) => void;
  alternarCategoria: (c: CategoriaAviso) => void;
  enviarMensagem: (salaId: string, texto: string) => Resultado;
  criarGrupo: (nome: string) => Resultado;
  criarEvento: (e: Omit<Evento, "id" | "tipo">) => Resultado;
  removerEvento: (eventoId: string) => void;
  enviarFeedback: (jogoId: string, nota: number, comentario: string) => Resultado;
  enviarJogo: (j: { titulo: string; descricao: string; repoUrl: string; jogarUrl?: string }) => Resultado;
  aprovarJogo: (jogoId: string) => void;
  publicarNoticia: (n: { titulo: string; resumo: string; conteudo: string; link?: string }) => Resultado;
  publicarQuiz: (q: { disciplinaId: string; titulo: string; descricao: string; recompensa: number; questoes: { enunciado: string; alternativas: string[]; correta: number }[] }) => Resultado;
  checkin: () => Resultado | null;
};

const Contexto = createContext<(Estado & Acoes & { pronto: boolean; gabarito: Record<string, number> }) | null>(null);

export function HyperProvider({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<Estado>(inicial);
  const [gabarito, setGabarito] = useState<Record<string, number>>(demo.GABARITO);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    // Leitura única do localStorage depois de hidratar (não existe no servidor).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEstado(carregar());
    try {
      const g = localStorage.getItem(CHAVE + "-gabarito");
      if (g) setGabarito({ ...demo.GABARITO, ...JSON.parse(g) });
    } catch {}
    setPronto(true);
  }, []);

  useEffect(() => {
    if (!pronto) return;
    try {
      localStorage.setItem(CHAVE, JSON.stringify(estado));
      localStorage.setItem(CHAVE + "-gabarito", JSON.stringify(gabarito));
    } catch {}
  }, [estado, gabarito, pronto]);

  const visualAtual = estado.perfil?.visual ?? VISUAL_PADRAO;
  useEffect(() => {
    aplicarVisual(visualAtual);
  }, [visualAtual]);

  const ganhar = useCallback((s: Estado, valor: number, motivo: string): Estado => {
    if (!s.perfil) return s;
    return {
      ...s,
      perfil: { ...s.perfil, pontos: s.perfil.pontos + valor },
      transacoes: [{ id: id(), valor, motivo, em: agora() }, ...s.transacoes].slice(0, 100),
    };
  }, []);

  const acoes = useMemo<Acoes>(() => ({
    entrarDemo(email) {
      if (!emailInstitucionalValido(email)) return { ok: false, erro: "Use seu e-mail institucional @ifba.edu.br." };
      const usuario = email.trim().toLowerCase().split("@")[0];
      const nome = usuario.replace(/[._-]+/g, " ").replace(/\d+/g, "").trim() || "Estudante";
      setEstado((s) => ({
        ...s,
        perfil: s.perfil?.email === email.trim().toLowerCase() ? s.perfil : {
          id: id(),
          nome: nome.replace(/\b\w/g, (c) => c.toUpperCase()),
          email: email.trim().toLowerCase(),
          curso: "ADS",
          semestre: 3,
          papel: "admin", // no modo demonstração você vê também o painel de administração
          pontos: PONTOS_INICIAIS, // pontos de boas-vindas para testar a loja
          avatar: null,
          visual: VISUAL_PADRAO,
        },
      }));
      return { ok: true };
    },
    sair() {
      setEstado((s) => ({ ...s, perfil: null }));
    },
    salvarAvatar(a) {
      setEstado((s) => (s.perfil ? { ...s, perfil: { ...s.perfil, avatar: sanitizarAvatar(a, s.inventario) } } : s));
    },
    salvarVisual(v) {
      setEstado((s) => (s.perfil ? { ...s, perfil: { ...s.perfil, visual: sanitizarVisual(v, s.inventario) } } : s));
    },
    atualizarPerfil({ nome, curso, semestre }) {
      const n = limpar(nome, 60);
      if (n.length < 2) return { ok: false, erro: "Digite seu nome." };
      if (!Number.isInteger(semestre) || semestre < 1 || semestre > 10) return { ok: false, erro: "Semestre inválido." };
      setEstado((s) => (s.perfil ? { ...s, perfil: { ...s.perfil, nome: n, curso: limpar(curso, 40), semestre } } : s));
      return { ok: true, mensagem: "Perfil salvo." };
    },
    comprar(alvo) {
      if (!estado.perfil) return { ok: false, erro: "Entre primeiro." };
      const pacote = PACOTES.find((p) => p.id === alvo);
      let itens: string[], preco: number, nome: string;
      if (pacote) {
        const r = precoPacote(pacote, estado.inventario);
        if (r.faltando.length === 0) return { ok: false, erro: "Você já tem tudo deste pacote." };
        itens = r.faltando;
        preco = r.preco;
        nome = pacote.nome;
      } else {
        const item = POR_ID[alvo];
        if (!item) return { ok: false, erro: "Item não encontrado." };
        if (item.preco === 0) return { ok: false, erro: "Este item é grátis: é só usar." };
        if (estado.inventario.includes(alvo)) return { ok: false, erro: "Você já tem este item." };
        itens = [alvo];
        preco = precoFinal(item);
        nome = item.nome;
      }
      if (estado.perfil.pontos < preco) return { ok: false, erro: `Faltam ${preco - estado.perfil.pontos} pontos.` };
      setEstado((s) => {
        if (!s.perfil || s.perfil.pontos < preco || itens.some((i) => s.inventario.includes(i))) return s;
        const s2 = ganhar(s, -preco, `Loja: ${nome}`);
        return { ...s2, inventario: [...s2.inventario, ...itens] };
      });
      return { ok: true, mensagem: `${nome} é seu!` };
    },
    equipar(alvo) {
      const item = POR_ID[alvo];
      if (!item || !estado.perfil) return { ok: false, erro: "Item não encontrado." };
      if (item.preco > 0 && !estado.inventario.includes(alvo)) return { ok: false, erro: "Compre este item primeiro." };
      setEstado((s) => {
        if (!s.perfil) return s;
        if ((SLOTS_VISUAL as string[]).includes(item.categoria)) {
          const visual = { ...s.perfil.visual, [item.categoria as CategoriaVisual]: item.valor };
          return { ...s, perfil: { ...s.perfil, visual: sanitizarVisual(visual, s.inventario) } };
        }
        if ((SLOTS_AVATAR as string[]).includes(item.categoria)) {
          const avatar = { ...(s.perfil.avatar ?? AVATAR_PADRAO), [item.categoria as CategoriaAvatar]: item.valor };
          return { ...s, perfil: { ...s.perfil, avatar: sanitizarAvatar(avatar, s.inventario) } };
        }
        return s;
      });
      return { ok: true, mensagem: `${item.nome} equipado.` };
    },
    responderQuiz(quizId, respostas) {
      const quiz = estado.quizzes.find((q) => q.id === quizId);
      if (!quiz) return { acertos: 0, total: 0, pontos: 0, gabarito: [] };
      const gab = quiz.questoes.map((q) => gabarito[q.id] ?? -1);
      const acertos = gab.reduce((n, c, i) => n + (respostas[i] === c ? 1 : 0), 0);
      const total = quiz.questoes.length;
      const jaFez = estado.tentativas.some((t) => t.quizId === quizId && t.pontos > 0);
      const pontos = jaFez ? 0 : Math.round((quiz.recompensa * acertos) / total);
      setEstado((s) => {
        const s2 = pontos > 0 ? ganhar(s, pontos, `Jogos.Esi: ${quiz.titulo}`) : s;
        return { ...s2, tentativas: [{ quizId, acertos, total, pontos, em: agora() }, ...s2.tentativas] };
      });
      return { acertos, total, pontos, gabarito: gab };
    },
    marcarAvisoLido(avisoId) {
      setEstado((s) => (s.avisosLidos.includes(avisoId) ? s : { ...s, avisosLidos: [...s.avisosLidos, avisoId] }));
    },
    alternarCategoria(c) {
      setEstado((s) => ({
        ...s,
        categoriasSilenciadas: s.categoriasSilenciadas.includes(c)
          ? s.categoriasSilenciadas.filter((x) => x !== c)
          : [...s.categoriasSilenciadas, c],
      }));
    },
    enviarMensagem(salaId, texto) {
      const t = limpar(texto, 500);
      if (!t) return { ok: false, erro: "Mensagem vazia." };
      if (!estado.perfil) return { ok: false, erro: "Entre para conversar." };
      const p = estado.perfil;
      setEstado((s) => ({
        ...s,
        mensagens: [...s.mensagens, { id: id(), salaId, autorId: p.id, autorNome: p.nome.split(" ")[0], conteudo: t, em: agora() }].slice(-300),
      }));
      return { ok: true };
    },
    criarGrupo(nome) {
      const n = limpar(nome, 40);
      if (n.length < 3) return { ok: false, erro: "Dê um nome com pelo menos 3 letras." };
      const p = estado.perfil;
      if (!p) return { ok: false, erro: "Entre primeiro." };
      setEstado((s) => ({ ...s, salas: [...s.salas, { id: id(), nome: n, tipo: "grupo", membros: [p.id] }] }));
      return { ok: true, mensagem: "Grupo criado." };
    },
    criarEvento(e) {
      const titulo = limpar(e.titulo, 80);
      if (!titulo) return { ok: false, erro: "Dê um título ao evento." };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(e.data)) return { ok: false, erro: "Data inválida." };
      setEstado((s) => ({
        ...s,
        eventos: [...s.eventos, { id: id(), tipo: "pessoal", titulo, descricao: limpar(e.descricao, 500), data: e.data, hora: e.hora, local: e.local ? limpar(e.local, 60) : undefined }],
      }));
      return { ok: true, mensagem: "Anotação salva." };
    },
    removerEvento(eventoId) {
      setEstado((s) => ({ ...s, eventos: s.eventos.filter((e) => !(e.id === eventoId && e.tipo === "pessoal")) }));
    },
    enviarFeedback(jogoId, nota, comentario) {
      const c = limpar(comentario, 400);
      if (!Number.isInteger(nota) || nota < 1 || nota > 5) return { ok: false, erro: "Escolha de 1 a 5 estrelas." };
      if (c.length < 5) return { ok: false, erro: "Escreva um comentário curto." };
      const p = estado.perfil;
      if (!p) return { ok: false, erro: "Entre primeiro." };
      const jaDeu = estado.feedbacks.some((f) => f.jogoId === jogoId && f.autorNome === p.nome.split(" ")[0] + " (você)");
      if (jaDeu) return { ok: false, erro: "Você já avaliou este jogo." };
      setEstado((s) => ganhar({
        ...s,
        feedbacks: [{ id: id(), jogoId, autorNome: p.nome.split(" ")[0] + " (você)", nota, comentario: c, em: agora() }, ...s.feedbacks],
      }, 5, "Feedback em Jogos.Alu"));
      return { ok: true, mensagem: "Obrigado! +5 pontos." };
    },
    enviarJogo(j) {
      const titulo = limpar(j.titulo, 60);
      const repo = j.repoUrl.trim();
      if (titulo.length < 3) return { ok: false, erro: "Dê um título ao jogo." };
      if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(repo)) return { ok: false, erro: "Use o link do repositório: https://github.com/usuario/projeto" };
      if (j.jogarUrl && !/^https:\/\/[^\s]+$/.test(j.jogarUrl.trim())) return { ok: false, erro: "O link para jogar precisa começar com https://" };
      const p = estado.perfil;
      if (!p) return { ok: false, erro: "Entre primeiro." };
      setEstado((s) => ({
        ...s,
        jogos: [...s.jogos, { id: id(), titulo, descricao: limpar(j.descricao, 300), autor: p.nome, repoUrl: repo, jogarUrl: j.jogarUrl?.trim() || undefined, aprovado: false }],
      }));
      return { ok: true, mensagem: "Enviado! Ele aparece para todos depois da aprovação de um admin." };
    },
    aprovarJogo(jogoId) {
      if (estado.perfil?.papel !== "admin") return;
      setEstado((s) => ({ ...s, jogos: s.jogos.map((j) => (j.id === jogoId ? { ...j, aprovado: true } : j)) }));
    },
    publicarNoticia(n) {
      if (estado.perfil?.papel !== "admin") return { ok: false, erro: "Só administradores publicam notícias." };
      const titulo = limpar(n.titulo, 120);
      if (titulo.length < 5) return { ok: false, erro: "Título muito curto." };
      if (n.link && !/^https:\/\/[^\s]+$/.test(n.link.trim())) return { ok: false, erro: "O link precisa começar com https://" };
      setEstado((s) => ({
        ...s,
        noticias: [{ id: id(), titulo, resumo: limpar(n.resumo, 200), conteudo: n.conteudo.trim().slice(0, 4000), link: n.link?.trim() || undefined, criadaEm: agora() }, ...s.noticias],
      }));
      return { ok: true, mensagem: "Notícia publicada." };
    },
    publicarQuiz(q) {
      const papel = estado.perfil?.papel;
      if (!papel || papel === "aluno") return { ok: false, erro: "Só monitores, professores e admins criam desafios." };
      const titulo = limpar(q.titulo, 80);
      if (titulo.length < 3) return { ok: false, erro: "Dê um título ao desafio." };
      if (q.questoes.length < 1) return { ok: false, erro: "Adicione pelo menos uma questão." };
      for (const [i, qq] of q.questoes.entries()) {
        if (limpar(qq.enunciado, 300).length < 5) return { ok: false, erro: `Questão ${i + 1}: escreva o enunciado.` };
        if (qq.alternativas.some((a) => !limpar(a, 150))) return { ok: false, erro: `Questão ${i + 1}: preencha todas as alternativas.` };
        if (qq.correta < 0 || qq.correta >= qq.alternativas.length) return { ok: false, erro: `Questão ${i + 1}: marque a correta.` };
      }
      const quizId = id();
      const questoes = q.questoes.map((qq) => ({ id: id(), enunciado: limpar(qq.enunciado, 300), alternativas: qq.alternativas.map((a) => limpar(a, 150)) }));
      setGabarito((g) => ({ ...g, ...Object.fromEntries(questoes.map((qq, i) => [qq.id, q.questoes[i].correta])) }));
      setEstado((s) => ({
        ...s,
        quizzes: [...s.quizzes, { id: quizId, disciplinaId: q.disciplinaId, titulo, descricao: limpar(q.descricao, 200), recompensa: Math.min(100, Math.max(5, Math.round(q.recompensa))), autor: s.perfil?.nome ?? "", questoes }],
      }));
      return { ok: true, mensagem: "Desafio publicado." };
    },
    checkin() {
      const hoje = new Date().toISOString().slice(0, 10);
      if (!estado.perfil || estado.ultimoCheckin === hoje) return null;
      // confere de novo dentro do updater: a ação pode ser chamada duas vezes seguidas
      setEstado((s) => (s.ultimoCheckin === hoje ? s : { ...ganhar(s, 5, "Entrada diária"), ultimoCheckin: hoje }));
      return { ok: true, mensagem: "+5 pontos pela visita de hoje!" };
    },
  }), [estado, gabarito, ganhar]);

  // O app depende de dados do aparelho/sessão, então as telas só renderizam no navegador.
  return (
    <Contexto.Provider value={{ ...estado, ...acoes, pronto, gabarito }}>
      {pronto ? children : (
        <div className="grid min-h-dvh place-items-center">
          <span className="font-pixel text-2xl font-bold">Hyper<span className="text-accent">Camp</span></span>
        </div>
      )}
    </Contexto.Provider>
  );
}

export function useHyper() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useHyper precisa estar dentro de <HyperProvider>");
  return c;
}
