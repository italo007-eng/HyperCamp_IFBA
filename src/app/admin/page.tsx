"use client";

import { useEffect, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { Aviso, TelaInterna } from "@/components/shell";
import { DISCIPLINAS } from "@/lib/demo-data";
import { useHyper } from "@/lib/store";

type Aba = "noticia" | "quiz" | "jogos";
type QuestaoForm = { enunciado: string; alternativas: string[]; correta: number };
const novaQuestao = (): QuestaoForm => ({ enunciado: "", alternativas: ["", "", "", ""], correta: 0 });

export default function AdminPage() {
  const { perfil } = useHyper();
  const [aba, setAba] = useState<Aba>("noticia");

  useEffect(() => {
    const a = new URLSearchParams(window.location.search).get("aba");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (a === "quiz" || a === "jogos" || a === "noticia") setAba(a);
  }, []);

  if (!perfil) return null;
  const ehAdmin = perfil.papel === "admin";
  const abas: { id: Aba; nome: string }[] = [
    ...(ehAdmin ? [{ id: "noticia" as const, nome: "Notícia" }] : []),
    { id: "quiz", nome: "Desafio" },
    ...(ehAdmin ? [{ id: "jogos" as const, nome: "Aprovar jogos" }] : []),
  ];

  if (perfil.papel === "aluno") {
    return <TelaInterna titulo="Administração"><p className="py-10 text-center text-muted">Esta área é só para a equipe do app.</p></TelaInterna>;
  }

  return (
    <TelaInterna titulo="Administração" subtitulo={ehAdmin ? "Admin" : "Monitor / professor"}>
      <div className="mb-4 flex gap-2">
        {abas.map((a) => (
          <button key={a.id} onClick={() => setAba(a.id)} aria-pressed={aba === a.id} className={`focus-ring rounded-full border-2 px-3.5 py-1.5 text-sm font-medium ${aba === a.id ? "border-accent bg-accent-soft" : "border-line text-muted"}`}>{a.nome}</button>
        ))}
      </div>
      {aba === "noticia" && ehAdmin && <FormNoticia />}
      {aba === "quiz" && <FormQuiz />}
      {aba === "jogos" && ehAdmin && <AprovarJogos />}
    </TelaInterna>
  );
}

function FormNoticia() {
  const { publicarNoticia } = useHyper();
  const [d, setD] = useState({ titulo: "", resumo: "", conteudo: "", link: "" });
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); const r = publicarNoticia({ ...d, link: d.link || undefined }); setMsg(r.ok ? { tipo: "ok", texto: r.mensagem ?? "" } : { tipo: "erro", texto: r.erro }); if (r.ok) setD({ titulo: "", resumo: "", conteudo: "", link: "" }); }}
      className="space-y-2.5"
    >
      {msg && <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>}
      <input value={d.titulo} maxLength={120} onChange={(e) => setD({ ...d, titulo: e.target.value })} placeholder="Título" className="campo h-11" />
      <input value={d.resumo} maxLength={200} onChange={(e) => setD({ ...d, resumo: e.target.value })} placeholder="Resumo (aparece na lista)" className="campo h-11" />
      <textarea value={d.conteudo} maxLength={4000} rows={6} onChange={(e) => setD({ ...d, conteudo: e.target.value })} placeholder="Texto completo" className="campo resize-y" />
      <input value={d.link} inputMode="url" onChange={(e) => setD({ ...d, link: e.target.value })} placeholder="Link para o site ou Instagram (https://, opcional)" className="campo h-11" />
      <button className="btn-pixel btn-primario h-11 w-full rounded-xl text-sm font-semibold">Publicar notícia</button>
    </form>
  );
}

function FormQuiz() {
  const { publicarQuiz } = useHyper();
  const [cab, setCab] = useState({ disciplinaId: DISCIPLINAS[0].id, titulo: "", descricao: "", recompensa: 20 });
  const [questoes, setQuestoes] = useState<QuestaoForm[]>([novaQuestao()]);
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  const mudarQ = (i: number, parcial: Partial<QuestaoForm>) => setQuestoes((qs) => qs.map((q, j) => (j === i ? { ...q, ...parcial } : q)));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const r = publicarQuiz({ ...cab, questoes });
        setMsg(r.ok ? { tipo: "ok", texto: r.mensagem ?? "" } : { tipo: "erro", texto: r.erro });
        if (r.ok) { setCab({ ...cab, titulo: "", descricao: "" }); setQuestoes([novaQuestao()]); }
      }}
      className="space-y-3"
    >
      {msg && <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>}
      <label className="block text-sm font-medium">Matéria
        <select value={cab.disciplinaId} onChange={(e) => setCab({ ...cab, disciplinaId: e.target.value })} className="campo mt-1 h-11">
          {DISCIPLINAS.map((d) => <option key={d.id} value={d.id}>{d.nome} · {d.semestre}º sem.</option>)}
        </select>
      </label>
      <input value={cab.titulo} maxLength={80} onChange={(e) => setCab({ ...cab, titulo: e.target.value })} placeholder="Título do desafio" className="campo h-11" />
      <div className="grid grid-cols-[1fr_100px] gap-2.5">
        <input value={cab.descricao} maxLength={200} onChange={(e) => setCab({ ...cab, descricao: e.target.value })} placeholder="Descrição curta" className="campo h-11" />
        <input type="number" min={5} max={100} value={cab.recompensa} onChange={(e) => setCab({ ...cab, recompensa: Number(e.target.value) })} aria-label="Pontos" className="campo h-11" />
      </div>

      {questoes.map((q, i) => (
        <fieldset key={i} className="space-y-2 rounded-xl border-2 border-line bg-surface p-3">
          <legend className="flex w-full items-center px-1 text-xs font-semibold uppercase tracking-wider text-faint">
            Questão {i + 1}
          </legend>
          <textarea value={q.enunciado} maxLength={300} rows={2} onChange={(e) => mudarQ(i, { enunciado: e.target.value })} placeholder="Enunciado" className="campo resize-none" />
          {q.alternativas.map((alt, k) => (
            <div key={k} className="flex items-center gap-2">
              <button type="button" onClick={() => mudarQ(i, { correta: k })} aria-label={`Marcar alternativa ${k + 1} como correta`} aria-pressed={q.correta === k} className={`grid size-9 shrink-0 place-items-center rounded-lg border-2 ${q.correta === k ? "border-accent bg-accent text-accent-ink" : "border-line text-faint"}`}>
                {q.correta === k ? <Check className="size-4" /> : String.fromCharCode(65 + k)}
              </button>
              <input value={alt} maxLength={150} onChange={(e) => mudarQ(i, { alternativas: q.alternativas.map((a, m) => (m === k ? e.target.value : a)) })} placeholder={`Alternativa ${String.fromCharCode(65 + k)}`} className="campo h-10 text-sm" />
            </div>
          ))}
          {questoes.length > 1 && (
            <button type="button" onClick={() => setQuestoes((qs) => qs.filter((_, j) => j !== i))} className="flex items-center gap-1 text-xs text-danger"><Trash2 className="size-3.5" /> Remover questão</button>
          )}
        </fieldset>
      ))}

      <button type="button" onClick={() => setQuestoes((qs) => [...qs, novaQuestao()])} disabled={questoes.length >= 20} className="btn-pixel flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-sm font-semibold"><Plus className="size-4" /> Adicionar questão</button>
      <button className="btn-pixel btn-primario h-11 w-full rounded-xl text-sm font-semibold">Publicar desafio</button>
    </form>
  );
}

function AprovarJogos() {
  const { jogos, aprovarJogo } = useHyper();
  const pendentes = jogos.filter((j) => !j.aprovado);
  if (pendentes.length === 0) return <p className="py-10 text-center text-sm text-muted">Nenhum jogo aguardando aprovação.</p>;
  return (
    <ul className="space-y-2.5">
      {pendentes.map((j) => (
        <li key={j.id} className="rounded-xl border-2 border-line bg-surface p-3.5">
          <p className="font-semibold">{j.titulo}</p>
          <p className="text-xs text-muted">por {j.autor}</p>
          <a href={j.repoUrl} target="_blank" rel="noopener noreferrer" className="mt-1 block truncate text-sm text-info underline">{j.repoUrl}</a>
          <button onClick={() => aprovarJogo(j.id)} className="btn-pixel btn-primario mt-3 h-9 w-full rounded-lg text-sm font-semibold">Aprovar</button>
        </li>
      ))}
    </ul>
  );
}
