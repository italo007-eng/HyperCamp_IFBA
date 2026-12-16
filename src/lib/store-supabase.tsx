"use client";

// Modo Supabase: os dados ficam no banco e cada pessoa entra com a conta Google do IFBA.
// As regras importantes (pontos, compras, gabarito, permissões) rodam no banco: ver supabase/schema.sql.
// Aqui só lemos as tabelas, chamamos as funções do banco e mantemos a tela atualizada.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sanitizarAvatar } from "./avatar";
import { PACOTES, POR_ID, precoFinal, precoPacote } from "./catalogo";
import {
  Contexto, ESTADO_VAZIO, emailInstitucionalValido, novoId, validarEvento, validarFeedback, validarGrupo, validarJogo,
  validarMensagem, validarNoticia, validarPerfil, validarQuiz, vestir, type Acoes, type Estado,
} from "./store-base";
import { TelaCarregando } from "./store-demo";
import { criarClienteNavegador } from "./supabase/client";
import { VISUAL_PADRAO, aplicarVisual, sanitizarVisual } from "./visual";
import type { CategoriaAviso, Mensagem, Papel } from "./types";

type Cliente = NonNullable<ReturnType<typeof criarClienteNavegador>>;
type ErroBanco = { message?: string; code?: string } | null;

// ---------------------------------------------------------------- linhas do banco

type LinhaPerfil = {
  id: string; nome: string; email: string; curso: string; semestre: number; papel: Papel; pontos: number;
  avatar: unknown; visual: unknown; categorias_silenciadas: string[] | null; ultimo_checkin: string | null;
};
type ComAutor = { autor: { nome: string } | null };
type LinhaMensagem = { id: number; sala_id: string; autor_id: string; conteudo: string; criado_em: string };

/** Mensagem que a tela pode mostrar para um erro do banco. */
function erroAmigavel(e: ErroBanco, padrao = "Não foi possível salvar. Tente de novo."): string {
  if (!e) return padrao;
  const m = e.message ?? "";
  if (e.code === "P0001" && m) return m; // "raise exception" das funções do banco: já vem em português
  if (e.code === "42501" || /row-level security|permission denied/i.test(m)) return "Você não tem permissão para isso.";
  if (e.code === "23505") return "Isso já foi registrado.";
  if (/fetch|network/i.test(m)) return "Sem conexão. Verifique a internet e tente de novo.";
  return padrao;
}

const primeiroNome = (nome: string | undefined) => (nome ?? "Alguém").split(" ")[0];

// ---------------------------------------------------------------- leituras
// Cada leitura devolve um pedaço do estado. Se uma tela secundária falhar, o resto do app continua.

type Parte = "perfil" | "pontos" | "tentativas" | "avisos" | "chat" | "agenda" | "jogos" | "noticias" | "desafios";

async function lerPerfil(sb: Cliente, uid: string): Promise<Partial<Estado>> {
  const [p, inv] = await Promise.all([
    sb.from("perfis").select("id,nome,email,curso,semestre,papel,pontos,avatar,visual,categorias_silenciadas,ultimo_checkin").eq("id", uid).single(),
    sb.from("inventario").select("item_id"),
  ]);
  if (p.error || !p.data) throw new Error(p.error?.message ?? "Perfil não encontrado.");
  const l = p.data as unknown as LinhaPerfil;
  const inventario = ((inv.data ?? []) as { item_id: string }[]).map((i) => i.item_id).filter((i) => POR_ID[i]);
  return {
    inventario,
    perfil: {
      id: l.id, nome: l.nome, email: l.email, curso: l.curso, semestre: l.semestre, papel: l.papel, pontos: l.pontos,
      avatar: l.avatar ? sanitizarAvatar(l.avatar, inventario) : null,
      visual: sanitizarVisual(l.visual, inventario),
    },
    categoriasSilenciadas: (l.categorias_silenciadas ?? []) as CategoriaAviso[],
    ultimoCheckin: l.ultimo_checkin,
  };
}

const LEITURAS: Record<Exclude<Parte, "perfil">, (sb: Cliente, uid: string) => Promise<Partial<Estado>>> = {
  async pontos(sb) {
    const { data } = await sb.from("transacoes_pontos").select("id,valor,motivo,criado_em").order("criado_em", { ascending: false }).limit(100);
    return { transacoes: ((data ?? []) as { id: number; valor: number; motivo: string; criado_em: string }[]).map((t) => ({ id: String(t.id), valor: t.valor, motivo: t.motivo, em: t.criado_em })) };
  },
  async tentativas(sb) {
    const { data } = await sb.from("tentativas").select("quiz_id,acertos,total,pontos,criado_em").order("criado_em", { ascending: false });
    return { tentativas: ((data ?? []) as { quiz_id: string; acertos: number; total: number; pontos: number; criado_em: string }[]).map((t) => ({ quizId: t.quiz_id, acertos: t.acertos, total: t.total, pontos: t.pontos, em: t.criado_em })) };
  },
  async avisos(sb) {
    const [a, lidos] = await Promise.all([
      sb.from("avisos").select("id,titulo,conteudo,categoria,remetente,criado_em").order("criado_em", { ascending: false }).limit(100),
      sb.from("avisos_lidos").select("aviso_id"),
    ]);
    return {
      avisos: ((a.data ?? []) as { id: string; titulo: string; conteudo: string; categoria: CategoriaAviso; remetente: string; criado_em: string }[])
        .map((x) => ({ id: x.id, titulo: x.titulo, conteudo: x.conteudo, categoria: x.categoria, remetente: x.remetente, em: x.criado_em })),
      avisosLidos: ((lidos.data ?? []) as { aviso_id: string }[]).map((x) => x.aviso_id),
    };
  },
  async chat(sb) {
    const [s, m] = await Promise.all([
      sb.from("salas").select("id,nome,tipo,semestre,sala_membros(usuario_id)").order("criado_em"),
      sb.from("mensagens").select("id,sala_id,autor_id,conteudo,criado_em,autor:perfis(nome)").order("criado_em", { ascending: false }).limit(300),
    ]);
    type LinhaSala = { id: string; nome: string; tipo: "campus" | "semestre" | "grupo"; semestre: number | null; sala_membros: { usuario_id: string }[] | null };
    const salas = ((s.data ?? []) as LinhaSala[])
      .map((x) => ({ id: x.id, nome: x.nome, tipo: x.tipo, semestre: x.semestre ?? undefined, membros: (x.sala_membros ?? []).map((y) => y.usuario_id) }))
      // campus primeiro, depois semestres em ordem, depois grupos
      .sort((a, b) => ({ campus: 0, semestre: 1, grupo: 2 })[a.tipo] - ({ campus: 0, semestre: 1, grupo: 2 })[b.tipo] || (a.semestre ?? 0) - (b.semestre ?? 0));
    const mensagens = ((m.data ?? []) as unknown as (LinhaMensagem & ComAutor)[])
      .reverse()
      .map((x) => ({ id: String(x.id), salaId: x.sala_id, autorId: x.autor_id, autorNome: primeiroNome(x.autor?.nome), conteudo: x.conteudo, em: x.criado_em }));
    return { salas, mensagens };
  },
  async agenda(sb) {
    const { data } = await sb.from("eventos").select("id,dono_id,titulo,descricao,data,hora,local").order("data");
    type LinhaEvento = { id: string; dono_id: string | null; titulo: string; descricao: string; data: string; hora: string | null; local: string | null };
    return {
      eventos: ((data ?? []) as LinhaEvento[]).map((e) => ({
        id: e.id, titulo: e.titulo, descricao: e.descricao, data: e.data, hora: e.hora?.slice(0, 5) || undefined, local: e.local ?? undefined,
        tipo: e.dono_id ? ("pessoal" as const) : ("campus" as const),
      })),
    };
  },
  async jogos(sb) {
    const [j, f] = await Promise.all([
      sb.from("jogos_alu").select("id,titulo,descricao,repo_url,jogar_url,aprovado,autor_id,autor:perfis(nome)").order("criado_em"),
      sb.from("feedbacks").select("id,jogo_id,autor_id,nota,comentario,criado_em,autor:perfis(nome)").order("criado_em", { ascending: false }),
    ]);
    type LinhaJogo = { id: string; titulo: string; descricao: string; repo_url: string; jogar_url: string | null; aprovado: boolean; autor_id: string } & ComAutor;
    type LinhaFeedback = { id: string; jogo_id: string; autor_id: string; nota: number; comentario: string; criado_em: string } & ComAutor;
    return {
      jogos: ((j.data ?? []) as unknown as LinhaJogo[]).map((x) => ({
        id: x.id, titulo: x.titulo, descricao: x.descricao, repoUrl: x.repo_url, jogarUrl: x.jogar_url ?? undefined, aprovado: x.aprovado,
        autorId: x.autor_id, autor: x.autor?.nome ?? "Estudante",
      })),
      feedbacks: ((f.data ?? []) as unknown as LinhaFeedback[]).map((x) => ({
        id: x.id, jogoId: x.jogo_id, autorId: x.autor_id, autorNome: primeiroNome(x.autor?.nome), nota: x.nota, comentario: x.comentario, em: x.criado_em,
      })),
    };
  },
  async noticias(sb) {
    const { data } = await sb.from("noticias").select("id,titulo,resumo,conteudo,link,criada_em").order("criada_em", { ascending: false }).limit(50);
    type LinhaNoticia = { id: string; titulo: string; resumo: string; conteudo: string; link: string | null; criada_em: string };
    return { noticias: ((data ?? []) as LinhaNoticia[]).map((n) => ({ id: n.id, titulo: n.titulo, resumo: n.resumo, conteudo: n.conteudo, link: n.link ?? undefined, criadaEm: n.criada_em })) };
  },
  async desafios(sb) {
    const [q, d] = await Promise.all([
      sb.from("quizzes").select("id,disciplina_id,titulo,descricao,recompensa,autor:perfis(nome),questoes(id,ordem,enunciado,alternativas)").eq("publicado", true).order("criado_em"),
      sb.from("disciplinas").select("id,nome,curso,semestre").order("semestre").order("nome"),
    ]);
    type LinhaQuiz = {
      id: string; disciplina_id: string; titulo: string; descricao: string; recompensa: number;
      questoes: { id: string; ordem: number; enunciado: string; alternativas: string[] }[] | null;
    } & ComAutor;
    return {
      quizzes: ((q.data ?? []) as unknown as LinhaQuiz[])
        .filter((x) => (x.questoes ?? []).length > 0)
        .map((x) => ({
          id: x.id, disciplinaId: x.disciplina_id, titulo: x.titulo, descricao: x.descricao, recompensa: x.recompensa, autor: x.autor?.nome ?? "Equipe",
          questoes: [...(x.questoes ?? [])].sort((a, b) => a.ordem - b.ordem).map((y) => ({ id: y.id, enunciado: y.enunciado, alternativas: y.alternativas })),
        })),
      disciplinas: (d.data ?? []) as { id: string; nome: string; curso: string; semestre: number }[],
    };
  },
};

async function ler(sb: Cliente, uid: string, partes: Parte[]): Promise<Partial<Estado>> {
  const pedacos = await Promise.all(
    partes.map((p) =>
      p === "perfil"
        ? lerPerfil(sb, uid) // sem perfil o app não funciona: este erro sobe
        : LEITURAS[p](sb, uid).catch((e) => {
            console.error(`Falha ao carregar ${p}:`, e);
            return {};
          }),
    ),
  );
  return Object.assign({}, ...pedacos);
}

const TODAS: Parte[] = ["perfil", "pontos", "tentativas", "avisos", "chat", "agenda", "jogos", "noticias", "desafios"];

// ---------------------------------------------------------------- provider

export function ProviderSupabase({ children }: { children: React.ReactNode }) {
  const [sb] = useState(() => criarClienteNavegador() as Cliente);
  const [estado, setEstado] = useState<Estado>(ESTADO_VAZIO);
  const [pronto, setPronto] = useState(false);
  const [online, setOnline] = useState<number | null>(null);

  // As ações leem o estado mais recente por aqui, para não depender de quando a tela renderizou.
  const atual = useRef(estado);
  useEffect(() => {
    atual.current = estado;
  }, [estado]);
  const checkinFeito = useRef(false);

  const uid = estado.perfil?.id ?? null;

  const recarregar = useCallback(async (...partes: Parte[]) => {
    const id = atual.current.perfil?.id;
    if (!id) return;
    try {
      const novo = await ler(sb, id, partes);
      setEstado((s) => (s.perfil?.id === id ? { ...s, ...novo } : s));
    } catch (e) {
      console.error("Falha ao recarregar:", e);
    }
  }, [sb]);

  // Sessão: carrega tudo quando alguém entra e limpa quando sai.
  useEffect(() => {
    let ativo = true;
    let carregadoPara: string | null = null;

    async function aoMudarSessao(usuario: { id: string; email?: string } | null) {
      if (!ativo) return;
      if (!usuario) {
        carregadoPara = null;
        checkinFeito.current = false;
        setEstado(ESTADO_VAZIO);
        setPronto(true);
        return;
      }
      if (carregadoPara === usuario.id) return; // ex.: token renovado, mesma pessoa
      carregadoPara = usuario.id;
      if (!emailInstitucionalValido(usuario.email ?? "")) {
        await sb.auth.signOut();
        return;
      }
      try {
        const dados = await ler(sb, usuario.id, TODAS);
        if (ativo) setEstado({ ...ESTADO_VAZIO, ...dados });
      } catch (e) {
        console.error("Não foi possível carregar o perfil:", e);
        carregadoPara = null;
        await sb.auth.signOut();
      }
      if (ativo) setPronto(true);
    }

    const { data } = sb.auth.onAuthStateChange((_evento, sessao) => {
      // A biblioteca pede para não chamar o Supabase dentro deste aviso: roda logo depois.
      setTimeout(() => void aoMudarSessao(sessao?.user ?? null), 0);
    });
    return () => {
      ativo = false;
      data.subscription.unsubscribe();
    };
  }, [sb]);

  // Tempo real: mensagens novas do chat e quantas pessoas estão com o app aberto.
  useEffect(() => {
    if (!uid) return;
    const nomes = new Map<string, string>();
    const canal = sb
      .channel("hypercamp", { config: { presence: { key: uid } } })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "mensagens" }, async (payload) => {
        const m = payload.new as LinhaMensagem;
        const id = String(m.id);
        if (atual.current.mensagens.some((x) => x.id === id)) return;
        let nome = nomes.get(m.autor_id) ?? atual.current.mensagens.find((x) => x.autorId === m.autor_id)?.autorNome;
        if (!nome) {
          const { data } = await sb.from("perfis").select("nome").eq("id", m.autor_id).single();
          nome = primeiroNome((data as { nome: string } | null)?.nome);
          nomes.set(m.autor_id, nome);
        }
        const nova: Mensagem = { id, salaId: m.sala_id, autorId: m.autor_id, autorNome: nome, conteudo: m.conteudo, em: m.criado_em };
        setEstado((s) => (s.mensagens.some((x) => x.id === id) ? s : { ...s, mensagens: [...s.mensagens, nova].slice(-300) }));
      })
      .on("presence", { event: "sync" }, () => setOnline(Object.keys(canal.presenceState()).length))
      .subscribe((status) => {
        if (status === "SUBSCRIBED") void canal.track({ desde: new Date().toISOString() });
      });
    return () => {
      void sb.removeChannel(canal);
    };
  }, [sb, uid]);

  const visualAtual = estado.perfil?.visual ?? VISUAL_PADRAO;
  useEffect(() => {
    aplicarVisual(visualAtual);
  }, [visualAtual]);

  const acoes = useMemo<Acoes>(() => {
    const eu = () => atual.current.perfil;

    /** Grava avatar/visual/campos do perfil já atualizados na tela; desfaz se o banco recusar. */
    async function gravarPerfil(mudancas: Partial<NonNullable<Estado["perfil"]>>, colunas: Record<string, unknown>): Promise<ErroBanco> {
      const antes = eu();
      if (!antes) return { message: "Entre primeiro." };
      setEstado((s) => (s.perfil ? { ...s, perfil: { ...s.perfil, ...mudancas } } : s));
      const { error } = await sb.from("perfis").update(colunas).eq("id", antes.id);
      if (error) setEstado((s) => (s.perfil?.id === antes.id ? { ...s, perfil: antes } : s));
      return error;
    }

    const equiparVarios: Acoes["equiparVarios"] = async (ids) => {
      const p = eu();
      if (!p) return { ok: false, erro: "Entre primeiro." };
      const r = vestir(p, atual.current.inventario, ids);
      if ("erro" in r) return { ok: false, erro: r.erro };
      const erro = await gravarPerfil(r, { avatar: r.avatar, visual: r.visual });
      if (erro) return { ok: false, erro: erroAmigavel(erro) };
      return { ok: true, mensagem: ids.length === 1 ? `${POR_ID[ids[0]].nome} equipado.` : "Tudo equipado!" };
    };

    return {
      equiparVarios,
      equipar: (id) => equiparVarios([id]),

      entrarDemo() {
        return { ok: false, erro: "Entre com sua conta Google do IFBA." };
      },

      async sair() {
        await sb.auth.signOut();
        setEstado(ESTADO_VAZIO);
      },

      async salvarAvatar(a) {
        const avatar = sanitizarAvatar(a, atual.current.inventario);
        const erro = await gravarPerfil({ avatar }, { avatar });
        return erro ? { ok: false, erro: erroAmigavel(erro) } : { ok: true };
      },

      async atualizarPerfil(d) {
        const v = validarPerfil(d);
        if (!v.ok) return v;
        const erro = await gravarPerfil(v.dados, v.dados);
        return erro ? { ok: false, erro: erroAmigavel(erro) } : { ok: true, mensagem: "Perfil salvo." };
      },

      async comprar(alvo) {
        const p = eu();
        if (!p) return { ok: false, erro: "Entre primeiro." };
        const inventario = atual.current.inventario;
        const pacote = PACOTES.find((x) => x.id === alvo);
        let preco: number, nome: string;
        if (pacote) {
          const r = precoPacote(pacote, inventario);
          if (r.faltando.length === 0) return { ok: false, erro: "Você já tem tudo deste pacote." };
          preco = r.preco;
          nome = pacote.nome;
        } else {
          const item = POR_ID[alvo];
          if (!item) return { ok: false, erro: "Item não encontrado." };
          if (item.preco === 0) return { ok: false, erro: "Este item é grátis: é só usar." };
          if (inventario.includes(alvo)) return { ok: false, erro: "Você já tem este item." };
          preco = precoFinal(item);
          nome = item.nome;
        }
        if (p.pontos < preco) return { ok: false, erro: `Faltam ${preco - p.pontos} pontos.` };
        // O banco confere tudo de novo (preço, saldo, se já tem) e desconta os pontos.
        const { error } = pacote
          ? await sb.rpc("comprar_pacote", { p_pacote: alvo })
          : await sb.rpc("comprar_item", { p_item: alvo });
        if (error) return { ok: false, erro: erroAmigavel(error, "Não foi possível comprar agora.") };
        await recarregar("perfil", "pontos");
        return { ok: true, mensagem: `${nome} é seu!` };
      },

      async responderQuiz(quizId, respostas) {
        const { data, error } = await sb.rpc("responder_quiz", { p_quiz: quizId, p_respostas: respostas });
        const linha = (data as { acertos: number; total: number; pontos: number; gabarito: number[] }[] | null)?.[0];
        if (error || !linha) return { ok: false, erro: erroAmigavel(error, "Não foi possível corrigir agora.") };
        await recarregar("perfil", "pontos", "tentativas");
        return { ok: true, acertos: linha.acertos, total: linha.total, pontos: linha.pontos, gabarito: linha.gabarito };
      },

      async marcarAvisoLido(avisoId) {
        const p = eu();
        if (!p || atual.current.avisosLidos.includes(avisoId)) return;
        setEstado((s) => ({ ...s, avisosLidos: [...s.avisosLidos, avisoId] }));
        await sb.from("avisos_lidos").upsert({ aviso_id: avisoId, usuario_id: p.id }, { onConflict: "aviso_id,usuario_id", ignoreDuplicates: true });
      },

      async alternarCategoria(c) {
        const antes = atual.current.categoriasSilenciadas;
        const novas = antes.includes(c) ? antes.filter((x) => x !== c) : [...antes, c];
        const p = eu();
        if (!p) return;
        setEstado((s) => ({ ...s, categoriasSilenciadas: novas }));
        const { error } = await sb.from("perfis").update({ categorias_silenciadas: novas }).eq("id", p.id);
        if (error) setEstado((s) => ({ ...s, categoriasSilenciadas: antes }));
      },

      async enviarMensagem(salaId, texto) {
        const v = validarMensagem(texto);
        if (!v.ok) return v;
        const p = eu();
        if (!p) return { ok: false, erro: "Entre para conversar." };
        const { data, error } = await sb.from("mensagens").insert({ sala_id: salaId, conteudo: v.dados }).select("id,criado_em").single();
        if (error || !data) return { ok: false, erro: erroAmigavel(error, "Mensagem não enviada. Tente de novo.") };
        const linha = data as { id: number; criado_em: string };
        const id = String(linha.id);
        setEstado((s) => (s.mensagens.some((x) => x.id === id) ? s : {
          ...s,
          mensagens: [...s.mensagens, { id, salaId, autorId: p.id, autorNome: primeiroNome(p.nome), conteudo: v.dados, em: linha.criado_em }].slice(-300),
        }));
        return { ok: true };
      },

      async criarGrupo(nome) {
        const v = validarGrupo(nome);
        if (!v.ok) return v;
        const p = eu();
        if (!p) return { ok: false, erro: "Entre primeiro." };
        // id gerado aqui: o grupo só fica visível depois que o banco registra quem criou como membro
        const { error } = await sb.from("salas").insert({ id: novoId(), nome: v.dados, tipo: "grupo", criado_por: p.id });
        if (error) return { ok: false, erro: erroAmigavel(error) };
        await recarregar("chat");
        return { ok: true, mensagem: "Grupo criado." };
      },

      async criarEvento(e) {
        const v = validarEvento(e);
        if (!v.ok) return v;
        const p = eu();
        if (!p) return { ok: false, erro: "Entre primeiro." };
        const d = v.dados;
        const { data, error } = await sb.from("eventos")
          .insert({ dono_id: p.id, titulo: d.titulo, descricao: d.descricao, data: d.data, hora: d.hora ?? null, local: d.local ?? null })
          .select("id").single();
        if (error || !data) return { ok: false, erro: erroAmigavel(error) };
        setEstado((s) => ({ ...s, eventos: [...s.eventos, { id: (data as { id: string }).id, tipo: "pessoal", ...d }] }));
        return { ok: true, mensagem: "Anotação salva." };
      },

      async removerEvento(eventoId) {
        const antes = atual.current.eventos;
        setEstado((s) => ({ ...s, eventos: s.eventos.filter((e) => !(e.id === eventoId && e.tipo === "pessoal")) }));
        const { error } = await sb.from("eventos").delete().eq("id", eventoId);
        if (error) setEstado((s) => ({ ...s, eventos: antes }));
      },

      async enviarFeedback(jogoId, nota, comentario) {
        const v = validarFeedback(nota, comentario);
        if (!v.ok) return v;
        const p = eu();
        if (!p) return { ok: false, erro: "Entre primeiro." };
        if (atual.current.feedbacks.some((f) => f.jogoId === jogoId && f.autorId === p.id)) return { ok: false, erro: "Você já avaliou este jogo." };
        const { error } = await sb.rpc("enviar_feedback", { p_jogo: jogoId, p_nota: v.dados.nota, p_comentario: v.dados.comentario });
        if (error) return { ok: false, erro: erroAmigavel(error) };
        await recarregar("jogos", "perfil", "pontos");
        return { ok: true, mensagem: "Obrigado! +5 pontos." };
      },

      async enviarJogo(j) {
        const v = validarJogo(j);
        if (!v.ok) return v;
        if (!eu()) return { ok: false, erro: "Entre primeiro." };
        const { error } = await sb.from("jogos_alu").insert({ titulo: v.dados.titulo, descricao: v.dados.descricao, repo_url: v.dados.repoUrl, jogar_url: v.dados.jogarUrl ?? null });
        if (error) return { ok: false, erro: erroAmigavel(error) };
        await recarregar("jogos");
        return { ok: true, mensagem: "Enviado! Ele aparece para todos depois da aprovação de um admin." };
      },

      async aprovarJogo(jogoId) {
        const { data, error } = await sb.from("jogos_alu").update({ aprovado: true }).eq("id", jogoId).select("id");
        if (error || !data?.length) return { ok: false, erro: erroAmigavel(error, "Só administradores aprovam jogos.") };
        await recarregar("jogos");
        return { ok: true, mensagem: "Jogo aprovado." };
      },

      async publicarNoticia(n) {
        const p = eu();
        if (p?.papel !== "admin") return { ok: false, erro: "Só administradores publicam notícias." };
        const v = validarNoticia(n);
        if (!v.ok) return v;
        const { error } = await sb.from("noticias").insert({ ...v.dados, link: v.dados.link ?? null, autor_id: p.id });
        if (error) return { ok: false, erro: erroAmigavel(error) };
        await recarregar("noticias");
        return { ok: true, mensagem: "Notícia publicada." };
      },

      async publicarQuiz(q) {
        const p = eu();
        if (!p || p.papel === "aluno") return { ok: false, erro: "Só monitores, professores e admins criam desafios." };
        const v = validarQuiz(q);
        if (!v.ok) return v;
        const d = v.dados;
        // O desafio nasce escondido e só é publicado quando questões e gabarito estão todos gravados.
        const quizId = novoId();
        const questoes = d.questoes.map((x, i) => ({ id: novoId(), quiz_id: quizId, ordem: i + 1, enunciado: x.enunciado, alternativas: x.alternativas }));
        const passos = [
          () => sb.from("quizzes").insert({ id: quizId, disciplina_id: d.disciplinaId, titulo: d.titulo, descricao: d.descricao, recompensa: d.recompensa, autor_id: p.id, publicado: false }),
          () => sb.from("questoes").insert(questoes),
          () => sb.from("gabaritos").insert(questoes.map((x, i) => ({ questao_id: x.id, correta: d.questoes[i].correta }))),
          () => sb.from("quizzes").update({ publicado: true }).eq("id", quizId),
        ];
        for (const [i, passo] of passos.entries()) {
          const { error } = await passo();
          if (error) {
            if (i > 0) await sb.from("quizzes").delete().eq("id", quizId); // apaga o que ficou pela metade
            return { ok: false, erro: erroAmigavel(error) };
          }
        }
        await recarregar("desafios");
        return { ok: true, mensagem: "Desafio publicado." };
      },

      async checkin() {
        if (!eu() || checkinFeito.current) return null;
        checkinFeito.current = true;
        const { data, error } = await sb.rpc("checkin_diario");
        if (error || !data) return null; // 0 = já ganhou hoje
        await recarregar("perfil", "pontos");
        return { ok: true, mensagem: `+${data as number} pontos pela visita de hoje!` };
      },
    };
  }, [sb, recarregar]);

  return (
    <Contexto.Provider value={{ ...estado, ...acoes, modo: "supabase", pronto, online }}>
      {pronto ? children : <TelaCarregando />}
    </Contexto.Provider>
  );
}
