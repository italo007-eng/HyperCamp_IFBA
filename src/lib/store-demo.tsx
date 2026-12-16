"use client";

// Modo demonstração: tudo fica salvo neste navegador (localStorage).
// É o modo usado enquanto o login Supabase não estiver ligado (ver src/lib/supabase/client.ts).

import { useCallback, useEffect, useMemo, useState } from "react";
import { sanitizarAvatar, type AvatarConfig } from "./avatar";
import { PACOTES, POR_ID, precoFinal, precoPacote } from "./catalogo";
import * as demo from "./demo-data";
import {
  Contexto, ESTADO_VAZIO, emailInstitucionalValido, novoId, validarEvento, validarFeedback, validarGrupo, validarJogo,
  validarMensagem, validarNoticia, validarPerfil, validarQuiz, vestir, type Acoes, type Estado,
} from "./store-base";
import { VISUAL_PADRAO, aplicarVisual, sanitizarVisual } from "./visual";
import type { Perfil } from "./types";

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
  ...ESTADO_VAZIO,
  avisos: demo.AVISOS,
  mensagens: demo.MENSAGENS,
  salas: demo.SALAS,
  eventos: demo.EVENTOS,
  feedbacks: demo.FEEDBACKS,
  jogos: demo.JOGOS_ALU,
  noticias: demo.NOTICIAS,
  quizzes: demo.QUIZZES,
  disciplinas: demo.DISCIPLINAS,
};

function carregar(): Estado {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return inicial;
    const salvo = JSON.parse(bruto) as Partial<Estado> & { tema?: string };
    const { tema: temaAntigo, ...resto } = salvo;
    // avisos e disciplinas vêm sempre do código (não eram salvos nas versões antigas)
    const estado: Estado = { ...inicial, ...resto, avisos: demo.AVISOS, disciplinas: demo.DISCIPLINAS };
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

const agora = () => new Date().toISOString();

export function ProviderDemo({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<Estado>(inicial);
  const [gabarito, setGabarito] = useState<Record<string, number>>(demo.GABARITO);
  const [pronto, setPronto] = useState(false);
  const [online, setOnline] = useState(demo.ONLINE_BASE);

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
      // avisos e disciplinas não precisam ser salvos: vêm do código
      const { avisos: _a, disciplinas: _d, ...salvar } = estado;
      void _a; void _d;
      localStorage.setItem(CHAVE, JSON.stringify(salvar));
      localStorage.setItem(CHAVE + "-gabarito", JSON.stringify(gabarito));
    } catch {}
  }, [estado, gabarito, pronto]);

  // contador de "online" simulado
  useEffect(() => {
    const t = setInterval(() => setOnline((v) => Math.max(12, v + Math.round(Math.random() * 4 - 2))), 6000);
    return () => clearInterval(t);
  }, []);

  const visualAtual = estado.perfil?.visual ?? VISUAL_PADRAO;
  useEffect(() => {
    aplicarVisual(visualAtual);
  }, [visualAtual]);

  const ganhar = useCallback((s: Estado, valor: number, motivo: string): Estado => {
    if (!s.perfil) return s;
    return {
      ...s,
      perfil: { ...s.perfil, pontos: s.perfil.pontos + valor },
      transacoes: [{ id: novoId(), valor, motivo, em: agora() }, ...s.transacoes].slice(0, 100),
    };
  }, []);

  const acoes = useMemo<Acoes>(() => {
    const equiparVarios: Acoes["equiparVarios"] = async (ids) => {
      if (!estado.perfil) return { ok: false, erro: "Entre primeiro." };
      const r = vestir(estado.perfil, estado.inventario, ids);
      if ("erro" in r) return { ok: false, erro: r.erro };
      setEstado((s) => (s.perfil ? { ...s, perfil: { ...s.perfil, ...r } } : s));
      return { ok: true, mensagem: ids.length === 1 ? `${POR_ID[ids[0]].nome} equipado.` : "Tudo equipado!" };
    };
    return {
    equiparVarios,
    equipar: (id) => equiparVarios([id]),
    entrarDemo(email) {
      if (!emailInstitucionalValido(email)) return { ok: false, erro: "Use seu e-mail institucional @ifba.edu.br." };
      const e = email.trim().toLowerCase();
      const usuario = e.split("@")[0];
      const nome = usuario.replace(/[._-]+/g, " ").replace(/\d+/g, "").trim() || "Estudante";
      setEstado((s) => ({
        ...s,
        perfil: s.perfil?.email === e ? s.perfil : {
          id: novoId(),
          nome: nome.replace(/\b\w/g, (c) => c.toUpperCase()),
          email: e,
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
    async sair() {
      setEstado((s) => ({ ...s, perfil: null }));
    },
    async salvarAvatar(a) {
      setEstado((s) => (s.perfil ? { ...s, perfil: { ...s.perfil, avatar: sanitizarAvatar(a, s.inventario) } } : s));
      return { ok: true };
    },
    async atualizarPerfil(d) {
      const v = validarPerfil(d);
      if (!v.ok) return v;
      setEstado((s) => (s.perfil ? { ...s, perfil: { ...s.perfil, ...v.dados } } : s));
      return { ok: true, mensagem: "Perfil salvo." };
    },
    async comprar(alvo) {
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
    async responderQuiz(quizId, respostas) {
      const quiz = estado.quizzes.find((q) => q.id === quizId);
      if (!quiz) return { ok: false, erro: "Desafio não encontrado." };
      const gab = quiz.questoes.map((q) => gabarito[q.id] ?? -1);
      const acertos = gab.reduce((n, c, i) => n + (respostas[i] === c ? 1 : 0), 0);
      const total = quiz.questoes.length;
      const jaFez = estado.tentativas.some((t) => t.quizId === quizId && t.pontos > 0);
      const pontos = jaFez ? 0 : Math.round((quiz.recompensa * acertos) / total);
      setEstado((s) => {
        const s2 = pontos > 0 ? ganhar(s, pontos, `Jogos.Esi: ${quiz.titulo}`) : s;
        return { ...s2, tentativas: [{ quizId, acertos, total, pontos, em: agora() }, ...s2.tentativas] };
      });
      return { ok: true, acertos, total, pontos, gabarito: gab };
    },
    async marcarAvisoLido(avisoId) {
      setEstado((s) => (s.avisosLidos.includes(avisoId) ? s : { ...s, avisosLidos: [...s.avisosLidos, avisoId] }));
    },
    async alternarCategoria(c) {
      setEstado((s) => ({
        ...s,
        categoriasSilenciadas: s.categoriasSilenciadas.includes(c)
          ? s.categoriasSilenciadas.filter((x) => x !== c)
          : [...s.categoriasSilenciadas, c],
      }));
    },
    async enviarMensagem(salaId, texto) {
      const v = validarMensagem(texto);
      if (!v.ok) return v;
      const p = estado.perfil;
      if (!p) return { ok: false, erro: "Entre para conversar." };
      setEstado((s) => ({
        ...s,
        mensagens: [...s.mensagens, { id: novoId(), salaId, autorId: p.id, autorNome: p.nome.split(" ")[0], conteudo: v.dados, em: agora() }].slice(-300),
      }));
      return { ok: true };
    },
    async criarGrupo(nome) {
      const v = validarGrupo(nome);
      if (!v.ok) return v;
      const p = estado.perfil;
      if (!p) return { ok: false, erro: "Entre primeiro." };
      setEstado((s) => ({ ...s, salas: [...s.salas, { id: novoId(), nome: v.dados, tipo: "grupo", membros: [p.id] }] }));
      return { ok: true, mensagem: "Grupo criado." };
    },
    async criarEvento(e) {
      const v = validarEvento(e);
      if (!v.ok) return v;
      setEstado((s) => ({ ...s, eventos: [...s.eventos, { id: novoId(), tipo: "pessoal", ...v.dados }] }));
      return { ok: true, mensagem: "Anotação salva." };
    },
    async removerEvento(eventoId) {
      setEstado((s) => ({ ...s, eventos: s.eventos.filter((e) => !(e.id === eventoId && e.tipo === "pessoal")) }));
    },
    async enviarFeedback(jogoId, nota, comentario) {
      const v = validarFeedback(nota, comentario);
      if (!v.ok) return v;
      const p = estado.perfil;
      if (!p) return { ok: false, erro: "Entre primeiro." };
      if (estado.feedbacks.some((f) => f.jogoId === jogoId && f.autorId === p.id)) return { ok: false, erro: "Você já avaliou este jogo." };
      setEstado((s) => ganhar({
        ...s,
        feedbacks: [{ id: novoId(), jogoId, autorId: p.id, autorNome: p.nome.split(" ")[0] + " (você)", ...v.dados, em: agora() }, ...s.feedbacks],
      }, 5, "Feedback em Jogos.Alu"));
      return { ok: true, mensagem: "Obrigado! +5 pontos." };
    },
    async enviarJogo(j) {
      const v = validarJogo(j);
      if (!v.ok) return v;
      const p = estado.perfil;
      if (!p) return { ok: false, erro: "Entre primeiro." };
      setEstado((s) => ({ ...s, jogos: [...s.jogos, { id: novoId(), ...v.dados, autor: p.nome, autorId: p.id, aprovado: false }] }));
      return { ok: true, mensagem: "Enviado! Ele aparece para todos depois da aprovação de um admin." };
    },
    async aprovarJogo(jogoId) {
      if (estado.perfil?.papel !== "admin") return { ok: false, erro: "Só administradores aprovam jogos." };
      setEstado((s) => ({ ...s, jogos: s.jogos.map((j) => (j.id === jogoId ? { ...j, aprovado: true } : j)) }));
      return { ok: true, mensagem: "Jogo aprovado." };
    },
    async publicarNoticia(n) {
      if (estado.perfil?.papel !== "admin") return { ok: false, erro: "Só administradores publicam notícias." };
      const v = validarNoticia(n);
      if (!v.ok) return v;
      setEstado((s) => ({ ...s, noticias: [{ id: novoId(), ...v.dados, criadaEm: agora() }, ...s.noticias] }));
      return { ok: true, mensagem: "Notícia publicada." };
    },
    async publicarQuiz(q) {
      const papel = estado.perfil?.papel;
      if (!papel || papel === "aluno") return { ok: false, erro: "Só monitores, professores e admins criam desafios." };
      const v = validarQuiz(q);
      if (!v.ok) return v;
      const questoes = v.dados.questoes.map((qq) => ({ id: novoId(), enunciado: qq.enunciado, alternativas: qq.alternativas }));
      setGabarito((g) => ({ ...g, ...Object.fromEntries(questoes.map((qq, i) => [qq.id, v.dados.questoes[i].correta])) }));
      setEstado((s) => ({
        ...s,
        quizzes: [...s.quizzes, { id: novoId(), disciplinaId: v.dados.disciplinaId, titulo: v.dados.titulo, descricao: v.dados.descricao, recompensa: v.dados.recompensa, autor: s.perfil?.nome ?? "", questoes }],
      }));
      return { ok: true, mensagem: "Desafio publicado." };
    },
    async checkin() {
      const hoje = new Date().toISOString().slice(0, 10);
      if (!estado.perfil || estado.ultimoCheckin === hoje) return null;
      // confere de novo dentro do updater: a ação pode ser chamada duas vezes seguidas
      setEstado((s) => (s.ultimoCheckin === hoje ? s : { ...ganhar(s, 5, "Entrada diária"), ultimoCheckin: hoje }));
      return { ok: true, mensagem: "+5 pontos pela visita de hoje!" };
    },
    };
  }, [estado, gabarito, ganhar]);

  // O app depende de dados do aparelho, então as telas só renderizam no navegador.
  return (
    <Contexto.Provider value={{ ...estado, ...acoes, modo: "demo", pronto, online }}>
      {pronto ? children : <TelaCarregando />}
    </Contexto.Provider>
  );
}

export function TelaCarregando() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <span className="font-pixel text-2xl font-bold">Hyper<span className="text-accent">Camp</span></span>
    </div>
  );
}
