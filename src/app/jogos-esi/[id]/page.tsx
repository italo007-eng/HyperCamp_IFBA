"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, Star, X } from "lucide-react";
import { TelaInterna } from "@/components/shell";
import { useHyper, type ResultadoQuiz } from "@/lib/store";

const LETRAS = ["A", "B", "C", "D", "E"];

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const { quizzes, responderQuiz } = useHyper();
  const quiz = quizzes.find((q) => q.id === id);
  const [passo, setPasso] = useState(0);
  const [respostas, setRespostas] = useState<number[]>([]);
  const [resultado, setResultado] = useState<Extract<ResultadoQuiz, { ok: true }> | null>(null);
  const [corrigindo, setCorrigindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  if (!quiz) {
    return (
      <TelaInterna titulo="Desafio">
        <p className="py-10 text-center text-muted">Desafio não encontrado.</p>
      </TelaInterna>
    );
  }

  const questao = quiz.questoes[passo];
  const escolhida = respostas[passo];

  async function avancar() {
    if (escolhida === undefined || !quiz || corrigindo) return;
    if (passo < quiz.questoes.length - 1) {
      setPasso(passo + 1);
      return;
    }
    setCorrigindo(true);
    const r = await responderQuiz(quiz.id, respostas);
    setCorrigindo(false);
    if (r.ok) { setResultado(r); setErro(null); } else setErro(r.erro);
  }

  if (resultado) {
    const perfeito = resultado.acertos === resultado.total;
    return (
      <TelaInterna titulo={quiz.titulo} subtitulo="Resultado">
        <div className="rounded-2xl border-2 border-line bg-surface p-5 text-center">
          <p className="font-pixel text-5xl font-bold">{resultado.acertos}<span className="text-muted">/{resultado.total}</span></p>
          <p className="mt-2 text-muted">{perfeito ? "Gabaritou!" : resultado.acertos > 0 ? "Boa! Revise as que errou." : "Bora tentar de novo?"}</p>
          {resultado.pontos > 0 ? (
            <p className="mx-auto mt-4 flex w-fit items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1.5 font-bold text-gold">
              <Star className="size-4 fill-current" /> +{resultado.pontos} pontos
            </p>
          ) : (
            <p className="mt-4 text-xs text-faint">Os pontos deste desafio só contam na primeira vez que você acerta alguma questão.</p>
          )}
        </div>

        <ol className="mt-5 space-y-3">
          {quiz.questoes.map((q, i) => {
            const certa = resultado.gabarito[i];
            const acertou = respostas[i] === certa;
            return (
              <li key={q.id} className="rounded-xl border-2 border-line bg-surface p-3.5 text-sm">
                <p className="flex gap-2 font-medium">
                  {acertou ? <Check className="size-4 shrink-0 text-accent" /> : <X className="size-4 shrink-0 text-danger" />}
                  {q.enunciado}
                </p>
                {!acertou && <p className="mt-1.5 pl-6 text-muted">Resposta: <span className="font-medium text-text">{q.alternativas[certa]}</span></p>}
              </li>
            );
          })}
        </ol>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button onClick={() => { setResultado(null); setPasso(0); setRespostas([]); }} className="btn-pixel h-11 rounded-xl text-sm font-semibold">Jogar de novo</button>
          <Link href="/jogos-esi" className="btn-pixel btn-primario grid h-11 place-items-center rounded-xl text-sm font-semibold">Outros desafios</Link>
        </div>
      </TelaInterna>
    );
  }

  return (
    <TelaInterna titulo={quiz.titulo} subtitulo={`Questão ${passo + 1} de ${quiz.questoes.length}`}>
      <div className="flex gap-1.5" aria-hidden>
        {quiz.questoes.map((q, i) => (
          <span key={q.id} className={`h-2 flex-1 rounded-sm ${i < passo ? "bg-accent" : i === passo ? "bg-accent/60" : "bg-surface-3"}`} />
        ))}
      </div>

      <h2 key={questao.id} className="mt-6 text-lg font-semibold leading-snug anima-entrar">{questao.enunciado}</h2>

      <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Alternativas">
        {questao.alternativas.map((alt, i) => (
          <button
            key={i}
            role="radio"
            aria-checked={escolhida === i}
            onClick={() => setRespostas((r) => { const n = [...r]; n[passo] = i; return n; })}
            className={`btn-pixel flex w-full items-center gap-3 rounded-xl p-3 text-left ${escolhida === i ? "!border-accent bg-accent-soft" : ""}`}
          >
            <span className={`grid size-8 shrink-0 place-items-center rounded-lg font-pixel font-bold ${escolhida === i ? "bg-accent text-accent-ink" : "bg-surface-3"}`}>{LETRAS[i]}</span>
            <span className="font-medium">{alt}</span>
          </button>
        ))}
      </div>

      {erro && <p role="alert" className="mt-4 text-sm text-danger">{erro}</p>}
      <button onClick={avancar} disabled={escolhida === undefined || corrigindo} className="btn-pixel btn-primario mt-6 h-12 w-full rounded-xl font-semibold disabled:cursor-not-allowed disabled:opacity-40">
        {passo < quiz.questoes.length - 1 ? "Próxima" : corrigindo ? "Corrigindo…" : "Ver resultado"}
      </button>
    </TelaInterna>
  );
}
