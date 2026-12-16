"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, Bot, ChevronDown, ExternalLink, Lightbulb, Search, Send } from "lucide-react";
import { AVISO_SUAP, POR_ROTA, SECOES, SUGESTOES_INICIAIS, TOPICOS, type SecaoAjuda, type TopicoAjuda } from "@/lib/ajuda";
import { normalizar, responder, type RespostaAssistente } from "@/lib/assistente";

type Aba = "assistente" | "manual";
type Mensagem = { id: number; de: "voce" | "ia"; texto?: string; resposta?: RespostaAssistente };

export default function AjudaPage() {
  const router = useRouter();
  const [aba, setAba] = useState<Aba>("assistente");
  const [origem, setOrigem] = useState<TopicoAjuda | null>(null);

  // Tela de onde a pessoa veio (?de=/loja): o assistente sugere esse assunto e o manual já abre nele.
  useEffect(() => {
    const de = new URLSearchParams(window.location.search).get("de");
    const topico = de ? POR_ROTA.get(de) : undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lido uma vez da URL ao abrir
    if (topico && topico.id !== "o-que-e") setOrigem(topico);
  }, []);

  function voltar() {
    if (window.history.length > 1) router.back();
    else router.replace("/");
  }

  return (
    <main className="mx-auto flex h-dvh max-w-md flex-col">
      <header className="flex items-center gap-3 border-b-2 border-line bg-bg/90 px-4 pb-3 pt-[max(0.9rem,env(safe-area-inset-top))] backdrop-blur">
        <button onClick={voltar} aria-label="Voltar" className="btn-pixel grid size-10 shrink-0 place-items-center rounded-xl">
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-pixel text-xl font-bold leading-tight">Central de ajuda</h1>
          <p className="truncate text-xs text-muted">Dúvidas sobre o HyperCamp e o SUAP</p>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2 px-4 pt-3" role="tablist" aria-label="Tipo de ajuda">
        <BotaoAba ativo={aba === "assistente"} onClick={() => setAba("assistente")} icone={<Bot className="size-4" />}>Assistente</BotaoAba>
        <BotaoAba ativo={aba === "manual"} onClick={() => setAba("manual")} icone={<BookOpen className="size-4" />}>Manual</BotaoAba>
      </div>

      {aba === "assistente" ? <Assistente origem={origem} /> : <Manual origem={origem} />}
    </main>
  );
}

function BotaoAba({ ativo, onClick, icone, children }: { ativo: boolean; onClick: () => void; icone: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      role="tab"
      aria-selected={ativo}
      onClick={onClick}
      className={`btn-pixel flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold ${ativo ? "btn-primario" : ""}`}
    >
      {icone} {children}
    </button>
  );
}

/* ---------------- Assistente ---------------- */

function Assistente({ origem }: { origem: TopicoAjuda | null }) {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const proximoId = useRef(1);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensagens, pensando]);

  function adicionar(m: Omit<Mensagem, "id">) {
    const id = proximoId.current++;
    setMensagens((lista) => [...lista.slice(-40), { ...m, id }]);
  }

  function perguntar(pergunta: string) {
    const limpa = pergunta.trim().slice(0, 200);
    if (!limpa || pensando) return;
    adicionar({ de: "voce", texto: limpa });
    setTexto("");
    setPensando(true);
    setTimeout(() => {
      adicionar({ de: "ia", resposta: responder(limpa) });
      setPensando(false);
    }, 450);
  }

  function mostrarTopico(t: TopicoAjuda) {
    if (pensando) return;
    adicionar({ de: "voce", texto: t.titulo });
    adicionar({ de: "ia", resposta: { tipo: "topico", topico: t, relacionados: [] } });
  }

  const sugestoes = origem ? [origem.titulo, ...SUGESTOES_INICIAIS.slice(0, 3)] : SUGESTOES_INICIAIS;

  return (
    <>
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        <BalaoIa>
          <p>Olá! Eu sou o assistente do HyperCamp. Pergunte do seu jeito sobre o app ou sobre o SUAP que eu indico o caminho.</p>
          {origem && <p className="mt-2 text-muted">Você veio da tela <strong className="text-text">{origem.titulo.split(":")[0]}</strong>. Quer ajuda com ela?</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {sugestoes.map((s) => (
              <Chip key={s} onClick={() => (origem && s === origem.titulo ? mostrarTopico(origem) : perguntar(s))}>{s}</Chip>
            ))}
          </div>
        </BalaoIa>

        {mensagens.map((m) =>
          m.de === "voce" ? (
            <p key={m.id} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md border-2 border-accent/50 bg-accent-soft px-3.5 py-2 text-sm anima-entrar">
              {m.texto}
            </p>
          ) : (
            <BalaoIa key={m.id}>{m.resposta && <RespostaIa resposta={m.resposta} escolher={mostrarTopico} />}</BalaoIa>
          ),
        )}

        {pensando && (
          <BalaoIa>
            <span className="text-muted anima-pulso">Procurando no manual…</span>
          </BalaoIa>
        )}
        <div ref={fim} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          perguntar(texto);
        }}
        className="border-t-2 border-line bg-bg/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur"
      >
        <div className="flex gap-2">
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={200}
            placeholder="Ex.: como vejo minhas faltas?"
            aria-label="Sua pergunta"
            className="campo h-11"
          />
          <button disabled={!texto.trim() || pensando} aria-label="Perguntar" className="btn-pixel btn-primario grid size-11 shrink-0 place-items-center rounded-xl disabled:opacity-50">
            <Send className="size-4" />
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] text-faint">IA básica: responde com base no manual do app. Não peça nem envie senhas.</p>
      </form>
    </>
  );
}

function BalaoIa({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 anima-entrar">
      <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-line bg-surface-2 text-accent" aria-hidden>
        <Bot className="size-4" />
      </span>
      <div className="min-w-0 max-w-[88%] rounded-2xl rounded-tl-md border-2 border-line bg-surface px-3.5 py-3 text-sm leading-relaxed">{children}</div>
    </div>
  );
}

function Chip({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="focus-ring rounded-full border-2 border-line-strong bg-surface-2 px-3 py-1.5 text-left text-xs font-medium transition-colors hover:border-accent">
      {children}
    </button>
  );
}

function RespostaIa({ resposta, escolher }: { resposta: RespostaAssistente; escolher: (t: TopicoAjuda) => void }) {
  if (resposta.tipo !== "topico") {
    return (
      <>
        <p>{resposta.texto}</p>
        {resposta.opcoes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {resposta.opcoes.map((t) => <Chip key={t.id} onClick={() => escolher(t)}>{t.titulo}</Chip>)}
          </div>
        )}
      </>
    );
  }
  const { topico, relacionados } = resposta;
  return (
    <>
      <p className="font-semibold">{topico.titulo}</p>
      <ConteudoTopico topico={topico} />
      {relacionados.length > 0 && (
        <div className="mt-3 border-t-2 border-line pt-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">Veja também</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {relacionados.map((t) => <Chip key={t.id} onClick={() => escolher(t)}>{t.titulo}</Chip>)}
          </div>
        </div>
      )}
    </>
  );
}

/** Resumo, passos, dica e botão de atalho: igual no assistente e no manual. */
function ConteudoTopico({ topico }: { topico: TopicoAjuda }) {
  return (
    <>
      <p className="mt-1 text-muted">{topico.resumo}</p>
      <ol className="mt-2.5 space-y-1.5">
        {topico.passos.map((p, i) => (
          <li key={i} className="flex gap-2">
            <span className="grid size-5 shrink-0 place-items-center rounded-md bg-surface-3 font-pixel text-[11px] font-bold text-accent">{i + 1}</span>
            <span>{p}</span>
          </li>
        ))}
      </ol>
      {topico.secao === "suap" && <p className="mt-2.5 text-[11px] text-faint">{AVISO_SUAP}</p>}
      {topico.dica && (
        <p className="mt-2.5 flex gap-2 rounded-lg border-2 border-gold/40 bg-gold-soft px-2.5 py-2 text-xs text-gold">
          <Lightbulb className="mt-px size-3.5 shrink-0" /> {topico.dica}
        </p>
      )}
      {(topico.rota || topico.link) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {topico.rota && topico.rota !== "/login" && (
            <Link href={topico.rota} className="btn-pixel inline-flex h-9 items-center rounded-lg px-3 text-xs font-semibold">Abrir a tela</Link>
          )}
          {topico.link && (
            <a href={topico.link.href} target="_blank" rel="noopener noreferrer" className="btn-pixel inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold">
              {topico.link.rotulo} <ExternalLink className="size-3 text-faint" />
            </a>
          )}
        </div>
      )}
    </>
  );
}

/* ---------------- Manual ---------------- */

function Manual({ origem }: { origem: TopicoAjuda | null }) {
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState<string | null>(origem?.id ?? null);
  const termo = normalizar(busca);
  const filtrados = termo
    ? TOPICOS.filter((t) => normalizar(`${t.titulo} ${t.resumo} ${t.passos.join(" ")} ${t.palavras.join(" ")}`).includes(termo))
    : TOPICOS;

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
        <input value={busca} onChange={(e) => setBusca(e.target.value)} maxLength={60} placeholder="Buscar no manual (ex.: boletim)" aria-label="Buscar no manual" className="campo h-11" style={{ paddingLeft: "2.25rem" }} />
      </label>

      {filtrados.length === 0 && (
        <p className="py-10 text-center text-sm text-muted">Nada encontrado para “{busca}”. Tente outra palavra ou pergunte ao assistente.</p>
      )}

      {(Object.keys(SECOES) as SecaoAjuda[]).map((secao) => {
        const lista = filtrados.filter((t) => t.secao === secao);
        if (lista.length === 0) return null;
        return (
          <section key={secao} className="mt-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">{SECOES[secao].nome}</h2>
            <p className="text-xs text-muted">{SECOES[secao].descricao}</p>
            <ul className="mt-2.5 space-y-2">
              {lista.map((t) => {
                const expandido = aberto === t.id;
                return (
                  <li key={t.id} className={`rounded-xl border-2 ${expandido ? "border-line-strong bg-surface-2" : "border-line bg-surface"}`}>
                    <button
                      onClick={() => setAberto(expandido ? null : t.id)}
                      aria-expanded={expandido}
                      className="focus-ring flex w-full items-center gap-2 rounded-xl px-3.5 py-3 text-left text-sm font-semibold"
                    >
                      <span className="flex-1">{t.titulo}</span>
                      <ChevronDown className={`size-4 shrink-0 text-faint transition-transform ${expandido ? "rotate-180" : ""}`} />
                    </button>
                    {expandido && (
                      <div className="px-3.5 pb-3.5 text-sm leading-relaxed anima-entrar">
                        <ConteudoTopico topico={t} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
