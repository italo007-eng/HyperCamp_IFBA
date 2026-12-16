"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Plus, Trash2 } from "lucide-react";
import { Aviso, TelaInterna } from "@/components/shell";
import { useHyper } from "@/lib/store";

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function AgendaPage() {
  return (
    <TelaInterna titulo="Agenda" subtitulo="Eventos do campus e suas anotações">
      <Calendario />
    </TelaInterna>
  );
}

function Calendario() {
  const { eventos, criarEvento, removerEvento } = useHyper();
  const hoje = new Date();
  const [mes, setMes] = useState(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
  const [selecionado, setSelecionado] = useState(iso(hoje));
  const [form, setForm] = useState<{ titulo: string; descricao: string; hora: string } | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const dias = useMemo(() => {
    const inicio = new Date(mes);
    inicio.setDate(1 - mes.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(inicio);
      d.setDate(inicio.getDate() + i);
      return d;
    });
  }, [mes]);

  const porDia = useMemo(() => {
    const m: Record<string, { campus: boolean; pessoal: boolean }> = {};
    eventos.forEach((e) => {
      m[e.data] ??= { campus: false, pessoal: false };
      m[e.data][e.tipo] = true;
    });
    return m;
  }, [eventos]);

  const doDia = eventos.filter((e) => e.data === selecionado).sort((a, b) => (a.hora ?? "").localeCompare(b.hora ?? ""));

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const r = await criarEvento({ titulo: form.titulo, descricao: form.descricao, data: selecionado, hora: form.hora || undefined });
    if (r.ok) { setForm(null); setErro(null); } else setErro(r.erro);
  }

  return (
    <>
      <div className="rounded-2xl border-2 border-line bg-surface p-3">
        <div className="flex items-center justify-between">
          <button aria-label="Mês anterior" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))} className="btn-pixel grid size-9 place-items-center rounded-lg"><ChevronLeft className="size-4" /></button>
          <p className="font-pixel text-lg font-bold">{MESES[mes.getMonth()]} {mes.getFullYear()}</p>
          <button aria-label="Próximo mês" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))} className="btn-pixel grid size-9 place-items-center rounded-lg"><ChevronRight className="size-4" /></button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1 text-center">
          {SEMANA.map((s, i) => <span key={i} className="pb-1 text-[11px] font-semibold text-faint">{s}</span>)}
          {dias.map((d) => {
            const k = iso(d);
            const fora = d.getMonth() !== mes.getMonth();
            const sel = k === selecionado;
            const ehHoje = k === iso(hoje);
            const marca = porDia[k];
            return (
              <button
                key={k}
                onClick={() => setSelecionado(k)}
                aria-pressed={sel}
                aria-label={d.toLocaleDateString("pt-BR")}
                className={`focus-ring relative grid aspect-square place-items-center rounded-lg text-sm tabular-nums transition-colors ${sel ? "bg-accent font-bold text-accent-ink" : ehHoje ? "border-2 border-accent" : "hover:bg-surface-3"} ${fora ? "opacity-35" : ""}`}
              >
                {d.getDate()}
                {marca && (
                  <span className="absolute bottom-1 flex gap-0.5">
                    {marca.campus && <span className={`size-1 rounded-full ${sel ? "bg-accent-ink" : "bg-gold"}`} />}
                    {marca.pessoal && <span className={`size-1 rounded-full ${sel ? "bg-accent-ink" : "bg-info"}`} />}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex gap-4 text-[11px] text-muted">
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-gold" /> Campus</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-info" /> Minhas anotações</span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <h2 className="font-semibold">{new Date(selecionado + "T12:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</h2>
        <button onClick={() => setForm({ titulo: "", descricao: "", hora: "" })} className="btn-pixel flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"><Plus className="size-3.5" /> Anotar</button>
      </div>

      {form && (
        <form onSubmit={salvar} className="mt-3 space-y-2.5 rounded-xl border-2 border-line bg-surface p-3.5 anima-entrar">
          {erro && <Aviso tipo="erro">{erro}</Aviso>}
          <input autoFocus value={form.titulo} maxLength={80} onChange={(e) => setForm({ ...form, titulo: e.target.value })} placeholder="Título (ex.: entregar lista de BD)" className="campo h-11" />
          <div className="flex gap-2">
            <input type="time" value={form.hora} onChange={(e) => setForm({ ...form, hora: e.target.value })} className="campo h-11 w-32" aria-label="Hora" />
            <input value={form.descricao} maxLength={500} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Anotação (opcional)" className="campo h-11" />
          </div>
          <button className="btn-pixel btn-primario h-11 w-full rounded-xl text-sm font-semibold">Salvar</button>
        </form>
      )}

      <ul className="mt-3 space-y-2.5">
        {doDia.map((e) => (
          <li key={e.id} className="flex gap-3 rounded-xl border-2 border-line bg-surface p-3.5">
            <span className={`w-1 shrink-0 rounded-full ${e.tipo === "campus" ? "bg-gold" : "bg-info"}`} />
            <div className="flex-1">
              <p className="font-semibold">{e.titulo}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted">
                {e.hora && <span>{e.hora}</span>}
                {e.local && <span className="flex items-center gap-1"><MapPin className="size-3" />{e.local}</span>}
              </p>
              {e.descricao && <p className="mt-1 text-sm text-muted">{e.descricao}</p>}
            </div>
            {e.tipo === "pessoal" && (
              <button onClick={() => removerEvento(e.id)} aria-label="Apagar anotação" className="focus-ring self-start rounded p-1 text-faint hover:text-danger"><Trash2 className="size-4" /></button>
            )}
          </li>
        ))}
        {doDia.length === 0 && !form && <p className="py-8 text-center text-sm text-muted">Nada marcado neste dia.</p>}
      </ul>
    </>
  );
}
