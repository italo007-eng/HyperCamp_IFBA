"use client";

import { useState } from "react";
import { BellOff, SlidersHorizontal } from "lucide-react";
import { TelaInterna, tempoRelativo } from "@/components/shell";
import { useHyper } from "@/lib/store";
import type { CategoriaAviso } from "@/lib/types";

const CATEGORIAS: Record<CategoriaAviso, { nome: string; cor: string }> = {
  academico: { nome: "Acadêmico", cor: "bg-info" },
  coordenacao: { nome: "Coordenação", cor: "bg-accent" },
  eventos: { nome: "Eventos", cor: "bg-gold" },
  biblioteca: { nome: "Biblioteca", cor: "bg-danger" },
  geral: { nome: "Geral", cor: "bg-faint" },
};

export default function AvisosPage() {
  const { modo, avisos, avisosLidos, categoriasSilenciadas, marcarAvisoLido, alternarCategoria } = useHyper();
  const [ajustes, setAjustes] = useState(false);
  const [aberto, setAberto] = useState<string | null>(null);
  const visiveis = avisos.filter((a) => !categoriasSilenciadas.includes(a.categoria));

  return (
    <TelaInterna
      titulo="Avisos"
      subtitulo={modo === "demo" ? "Do seu e-mail institucional" : "Comunicados do campus"}
      acao={
        <button onClick={() => setAjustes((v) => !v)} aria-expanded={ajustes} aria-label="Personalizar avisos" className="btn-pixel grid size-10 place-items-center rounded-xl">
          <SlidersHorizontal className="size-[18px]" />
        </button>
      }
    >
      {ajustes && (
        <div className="mb-4 rounded-xl border-2 border-line bg-surface p-3.5 anima-entrar">
          <p className="text-sm font-semibold">Quais avisos você quer ver?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.keys(CATEGORIAS) as CategoriaAviso[]).map((c) => {
              const ativo = !categoriasSilenciadas.includes(c);
              return (
                <button key={c} onClick={() => alternarCategoria(c)} aria-pressed={ativo} className={`focus-ring flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-sm ${ativo ? "border-line-strong" : "border-line text-faint line-through"}`}>
                  <span className={`size-2 rounded-full ${CATEGORIAS[c].cor}`} /> {CATEGORIAS[c].nome}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <ul className="space-y-2.5">
        {visiveis.map((a) => {
          const lido = avisosLidos.includes(a.id);
          const expandido = aberto === a.id;
          return (
            <li key={a.id}>
              <button
                onClick={() => { setAberto(expandido ? null : a.id); marcarAvisoLido(a.id); }}
                aria-expanded={expandido}
                className={`focus-ring w-full rounded-xl border-2 p-3.5 text-left transition-colors ${lido ? "border-line bg-surface" : "border-line-strong bg-surface-2"}`}
              >
                <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-faint">
                  <span className={`size-2 rounded-full ${CATEGORIAS[a.categoria].cor}`} />
                  {a.remetente} · {tempoRelativo(a.em)}
                  {!lido && <span className="ml-auto rounded bg-danger px-1.5 py-0.5 text-[10px] font-bold text-white">NOVO</span>}
                </span>
                <span className={`mt-1 block ${lido ? "font-medium" : "font-semibold"}`}>{a.titulo}</span>
                <span className={`mt-1 block text-sm text-muted ${expandido ? "" : "line-clamp-1"}`}>{a.conteudo}</span>
              </button>
            </li>
          );
        })}
        {visiveis.length === 0 && (
          <li className="flex flex-col items-center gap-2 py-12 text-center text-sm text-muted">
            <BellOff className="size-6" /> {avisos.length === 0 ? "Nenhum aviso por enquanto." : "Você silenciou todas as categorias."}
          </li>
        )}
      </ul>
    </TelaInterna>
  );
}
