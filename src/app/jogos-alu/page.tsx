"use client";

import { useState } from "react";
import { Code2, ExternalLink, Play, Plus, Star } from "lucide-react";
import { Aviso, TelaInterna, tempoRelativo } from "@/components/shell";
import { useHyper, type Resultado } from "@/lib/store";

export default function JogosAluPage() {
  const { jogos, feedbacks, perfil, enviarFeedback, enviarJogo } = useHyper();
  const [aberto, setAberto] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  const lista = jogos.filter((j) => j.aprovado || (j.autorId ? j.autorId === perfil?.id : j.autor === perfil?.nome));
  const mostrar = (r: Resultado) => setMsg(r.ok ? { tipo: "ok", texto: r.mensagem ?? "" } : { tipo: "erro", texto: r.erro });

  return (
    <TelaInterna
      titulo="Jogos.Alu"
      subtitulo="Jogos e projetos feitos por estudantes"
      acao={
        <button onClick={() => { setEnviando((v) => !v); setMsg(null); }} className="btn-pixel flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold">
          <Plus className="size-3.5" /> Enviar
        </button>
      }
    >
      {msg && <div className="mb-3"><Aviso tipo={msg.tipo}>{msg.texto}</Aviso></div>}
      {enviando && <FormJogo onEnviar={async (d) => { const r = await enviarJogo(d); mostrar(r); if (r.ok) setEnviando(false); }} />}

      <ul className="space-y-3">
        {lista.map((j) => {
          const fbs = feedbacks.filter((f) => f.jogoId === j.id);
          const media = fbs.length ? fbs.reduce((s, f) => s + f.nota, 0) / fbs.length : 0;
          const expandido = aberto === j.id;
          return (
            <li key={j.id} className="overflow-hidden rounded-xl border-2 border-line bg-surface">
              <button onClick={() => setAberto(expandido ? null : j.id)} aria-expanded={expandido} className="focus-ring w-full p-3.5 text-left">
                <span className="flex items-start gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-surface-3 font-pixel text-xl font-bold text-info">{j.titulo[0]}</span>
                  <span className="flex-1">
                    <span className="block font-semibold">{j.titulo}</span>
                    <span className="block text-xs text-muted">por {j.autor}</span>
                    <span className="mt-1 line-clamp-2 block text-sm text-muted">{j.descricao}</span>
                  </span>
                  {fbs.length > 0 && (
                    <span className="flex items-center gap-1 text-sm font-semibold text-gold"><Star className="size-3.5 fill-current" />{media.toFixed(1)}</span>
                  )}
                </span>
                {!j.aprovado && <span className="mt-2 inline-block rounded bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold">Aguardando aprovação</span>}
              </button>

              {expandido && (
                <div className="space-y-3 border-t-2 border-line p-3.5 anima-entrar">
                  <div className="grid grid-cols-2 gap-2">
                    <a href={j.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-pixel flex h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold">
                      <Code2 className="size-4" /> GitHub <ExternalLink className="size-3 text-faint" />
                    </a>
                    {j.jogarUrl ? (
                      <a href={j.jogarUrl} target="_blank" rel="noopener noreferrer" className="btn-pixel btn-primario flex h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold">
                        <Play className="size-4" /> Jogar
                      </a>
                    ) : (
                      <span className="grid h-10 place-items-center rounded-lg border-2 border-dashed border-line text-xs text-faint">Sem versão online</span>
                    )}
                  </div>

                  {j.autorId !== perfil?.id && (
                    <FormFeedback onEnviar={async (nota, c) => { const r = await enviarFeedback(j.id, nota, c); mostrar(r); return r.ok; }} />
                  )}

                  <ul className="space-y-2">
                    {fbs.map((f) => (
                      <li key={f.id} className="rounded-lg bg-surface-2 p-2.5 text-sm">
                        <p className="flex items-center gap-2 text-xs">
                          <span className="font-semibold">{f.autorNome}</span>
                          <span className="text-gold">{"★".repeat(f.nota)}<span className="text-faint">{"★".repeat(5 - f.nota)}</span></span>
                          <span className="ml-auto text-faint">{tempoRelativo(f.em)}</span>
                        </p>
                        <p className="mt-1 text-muted">{f.comentario}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </TelaInterna>
  );
}

function FormFeedback({ onEnviar }: { onEnviar: (nota: number, comentario: string) => Promise<boolean> }) {
  const [nota, setNota] = useState(0);
  const [c, setC] = useState("");
  const [salvando, setSalvando] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (salvando) return;
        setSalvando(true);
        if (await onEnviar(nota, c)) { setNota(0); setC(""); }
        setSalvando(false);
      }}
      className="space-y-2 rounded-lg border-2 border-line p-2.5"
    >
      <p className="text-xs font-semibold text-muted">Seu feedback (+5 pontos)</p>
      <div className="flex gap-1" role="radiogroup" aria-label="Nota">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} role="radio" aria-checked={nota === n} aria-label={`${n} estrelas`} onClick={() => setNota(n)} className="focus-ring rounded p-0.5">
            <Star className={`size-6 ${n <= nota ? "fill-gold text-gold" : "text-faint"}`} />
          </button>
        ))}
      </div>
      <textarea value={c} onChange={(e) => setC(e.target.value)} maxLength={400} rows={2} placeholder="O que achou? O que pode melhorar?" className="campo resize-none text-sm" />
      <button disabled={salvando} className="btn-pixel btn-primario h-9 w-full rounded-lg text-sm font-semibold disabled:opacity-60">Enviar feedback</button>
    </form>
  );
}

function FormJogo({ onEnviar }: { onEnviar: (d: { titulo: string; descricao: string; repoUrl: string; jogarUrl?: string }) => void }) {
  const [d, setD] = useState({ titulo: "", descricao: "", repoUrl: "", jogarUrl: "" });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onEnviar({ ...d, jogarUrl: d.jogarUrl || undefined }); }} className="mb-4 space-y-2.5 rounded-xl border-2 border-line bg-surface p-3.5 anima-entrar">
      <p className="text-sm font-semibold">Enviar seu jogo ou projeto</p>
      <input value={d.titulo} onChange={(e) => setD({ ...d, titulo: e.target.value })} maxLength={60} placeholder="Nome do jogo" className="campo h-11" />
      <textarea value={d.descricao} onChange={(e) => setD({ ...d, descricao: e.target.value })} maxLength={300} rows={2} placeholder="Descrição curta" className="campo resize-none" />
      <input value={d.repoUrl} onChange={(e) => setD({ ...d, repoUrl: e.target.value })} inputMode="url" placeholder="https://github.com/usuario/projeto" className="campo h-11" />
      <input value={d.jogarUrl} onChange={(e) => setD({ ...d, jogarUrl: e.target.value })} inputMode="url" placeholder="Link para jogar (opcional, https://)" className="campo h-11" />
      <button className="btn-pixel btn-primario h-11 w-full rounded-xl text-sm font-semibold">Enviar para aprovação</button>
    </form>
  );
}
