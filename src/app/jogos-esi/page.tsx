"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronRight, Star } from "lucide-react";
import { TelaInterna } from "@/components/shell";
import { useHyper } from "@/lib/store";

export default function JogosEsiPage() {
  const { quizzes, tentativas, perfil, disciplinas } = useHyper();
  const [filtro, setFiltro] = useState<string>("todas");
  const lista = quizzes.filter((q) => filtro === "todas" || q.disciplinaId === filtro);
  const podeCriar = perfil && perfil.papel !== "aluno";

  return (
    <TelaInterna
      titulo="Jogos.Esi"
      subtitulo="Desafios das suas matérias"
      acao={podeCriar ? <Link href="/admin?aba=quiz" className="btn-pixel rounded-lg px-3 py-2 text-xs font-semibold">Criar</Link> : undefined}
    >
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {[{ id: "todas", nome: "Todas" }, ...disciplinas.filter((d) => quizzes.some((q) => q.disciplinaId === d.id))].map((d) => (
          <button
            key={d.id}
            onClick={() => setFiltro(d.id)}
            aria-pressed={filtro === d.id}
            className={`focus-ring shrink-0 rounded-full border-2 px-3.5 py-1.5 text-sm font-medium ${filtro === d.id ? "border-accent bg-accent-soft" : "border-line text-muted"}`}
          >
            {d.nome}
          </button>
        ))}
      </div>

      <ul className="mt-4 space-y-3">
        {lista.map((q) => {
          const disc = disciplinas.find((d) => d.id === q.disciplinaId);
          const melhor = tentativas.filter((t) => t.quizId === q.id).sort((a, b) => b.acertos - a.acertos)[0];
          return (
            <li key={q.id}>
              <Link href={`/jogos-esi/${q.id}`} className="btn-pixel group flex items-center gap-3 rounded-xl p-3.5">
                <span className="flex-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">{disc?.nome}</span>
                  <span className="mt-0.5 block font-semibold">{q.titulo}</span>
                  <span className="mt-0.5 block text-sm text-muted">{q.questoes.length} questões · {q.autor}</span>
                </span>
                <span className="flex flex-col items-end gap-1.5">
                  <span className="flex items-center gap-1 rounded-full bg-gold-soft px-2 py-0.5 text-xs font-bold text-gold">
                    <Star className="size-3 fill-current" /> {q.recompensa}
                  </span>
                  {melhor && (
                    <span className="flex items-center gap-1 text-[11px] text-muted">
                      <CheckCircle2 className="size-3 text-accent" /> {melhor.acertos}/{melhor.total}
                    </span>
                  )}
                </span>
                <ChevronRight className="size-4 text-faint" />
              </Link>
            </li>
          );
        })}
        {lista.length === 0 && <p className="py-10 text-center text-sm text-muted">Nenhum desafio para essa matéria ainda.</p>}
      </ul>
    </TelaInterna>
  );
}
