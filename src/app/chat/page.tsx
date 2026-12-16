"use client";

import { useEffect, useRef, useState } from "react";
import { Lock, Plus, Send, Users } from "lucide-react";
import { Aviso, TelaInterna, tempoRelativo } from "@/components/shell";
import { useHyper } from "@/lib/store";

export default function ChatPage() {
  const { perfil, salas, mensagens, enviarMensagem, criarGrupo } = useHyper();
  const [salaId, setSalaId] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [novoGrupo, setNovoGrupo] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const fim = useRef<HTMLDivElement>(null);

  // Salas que o aluno vê: campus, semestres e grupos dos quais é membro.
  const visiveis = salas.filter((s) => s.tipo !== "grupo" || s.membros?.includes(perfil?.id ?? ""));
  const sala = visiveis.find((s) => s.id === salaId) ?? visiveis.find((s) => s.tipo === "campus") ?? visiveis[0];
  const doSala = mensagens.filter((m) => m.salaId === sala?.id);

  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: "smooth" });
  }, [doSala.length, salaId]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!sala || enviando) return;
    setEnviando(true);
    const r = await enviarMensagem(sala.id, texto);
    setEnviando(false);
    if (r.ok) { setTexto(""); setErro(null); } else setErro(r.erro);
  }

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    const r = await criarGrupo(novoGrupo ?? "");
    if (r.ok) setNovoGrupo(null); else setErro(r.erro);
  }

  return (
    <TelaInterna titulo="Chat" subtitulo={sala?.tipo === "grupo" ? "Grupo privado" : "Aberto para quem tem o app"}>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {visiveis.map((s) => {
          const meu = s.tipo === "semestre" && s.semestre === perfil?.semestre;
          return (
            <button
              key={s.id}
              onClick={() => setSalaId(s.id)}
              aria-pressed={sala?.id === s.id}
              className={`focus-ring flex shrink-0 items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-sm font-medium ${sala?.id === s.id ? "border-accent bg-accent-soft" : "border-line text-muted"}`}
            >
              {s.tipo === "grupo" ? <Lock className="size-3.5" /> : s.tipo === "campus" ? <Users className="size-3.5" /> : null}
              {s.nome}
              {meu && <span className="rounded bg-accent px-1 text-[10px] font-bold text-accent-ink">SEU</span>}
            </button>
          );
        })}
        <button onClick={() => setNovoGrupo("")} className="focus-ring flex shrink-0 items-center gap-1 rounded-full border-2 border-dashed border-line-strong px-3 py-1.5 text-sm text-muted">
          <Plus className="size-3.5" /> Grupo
        </button>
      </div>

      {novoGrupo !== null && (
        <form onSubmit={criar} className="mt-3 flex gap-2 anima-entrar">
          <input autoFocus value={novoGrupo} maxLength={40} onChange={(e) => setNovoGrupo(e.target.value)} placeholder="Nome do grupo privado" className="campo h-11" />
          <button className="btn-pixel btn-primario shrink-0 rounded-xl px-4 text-sm font-semibold">Criar</button>
        </form>
      )}

      <div className="mt-4 space-y-3 pb-28">
        {doSala.length === 0 && <p className="py-12 text-center text-sm text-muted">Nenhuma mensagem ainda. Comece a conversa!</p>}
        {doSala.map((m) => {
          const minha = m.autorId === perfil?.id;
          return (
            <div key={m.id} className={`flex ${minha ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl border-2 px-3.5 py-2 ${minha ? "rounded-br-sm border-accent/40 bg-accent-soft" : "rounded-bl-sm border-line bg-surface"}`}>
                {!minha && <p className="text-xs font-semibold text-accent">{m.autorNome}</p>}
                <p className="whitespace-pre-wrap break-words text-[15px] leading-snug">{m.conteudo}</p>
                <p className="mt-0.5 text-right text-[10px] text-faint">{tempoRelativo(m.em)}</p>
              </div>
            </div>
          );
        })}
        <div ref={fim} />
      </div>

      <form onSubmit={enviar} className="fixed inset-x-0 bottom-0 border-t-2 border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto max-w-md space-y-2 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          {erro && <Aviso tipo="erro">{erro}</Aviso>}
          <div className="flex gap-2">
            <input value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={500} placeholder={`Mensagem para ${sala?.nome}`} className="campo h-11" aria-label="Mensagem" />
            <button aria-label="Enviar" disabled={!texto.trim() || enviando} className="btn-pixel btn-primario grid size-11 shrink-0 place-items-center rounded-xl disabled:opacity-40">
              <Send className="size-[18px]" />
            </button>
          </div>
        </div>
      </form>
    </TelaInterna>
  );
}
