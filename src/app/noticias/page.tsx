"use client";

import { useState } from "react";
import { Camera, ChevronDown, ExternalLink, Globe } from "lucide-react";
import { TelaInterna, tempoRelativo } from "@/components/shell";
import { LINKS } from "@/lib/demo-data";
import { useHyper } from "@/lib/store";

export default function NoticiasPage() {
  const { noticias } = useHyper();
  const [aberta, setAberta] = useState<string | null>(noticias[0]?.id ?? null);

  return (
    <TelaInterna titulo="Notícias" subtitulo="Publicadas pela equipe do campus">
      <div className="grid grid-cols-2 gap-2.5">
        <a href={LINKS.siteCampus} target="_blank" rel="noopener noreferrer" className="btn-pixel flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold">
          <Globe className="size-4 text-info" /> Site do IFBA
        </a>
        <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer" className="btn-pixel flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold">
          <Camera className="size-4 text-danger" /> Instagram
        </a>
      </div>

      <ul className="mt-5 space-y-3">
        {noticias.map((n) => {
          const expandida = aberta === n.id;
          return (
            <li key={n.id} className="overflow-hidden rounded-xl border-2 border-line bg-surface">
              <button onClick={() => setAberta(expandida ? null : n.id)} aria-expanded={expandida} className="focus-ring flex w-full items-start gap-3 p-3.5 text-left">
                <span className="flex-1">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-faint">há {tempoRelativo(n.criadaEm)}</span>
                  <span className="mt-0.5 block font-semibold leading-snug">{n.titulo}</span>
                  {!expandida && <span className="mt-1 line-clamp-2 block text-sm text-muted">{n.resumo}</span>}
                </span>
                <ChevronDown className={`mt-5 size-4 shrink-0 text-faint transition-transform ${expandida ? "rotate-180" : ""}`} />
              </button>
              {expandida && (
                <div className="border-t-2 border-line px-3.5 pb-3.5 pt-3 text-sm leading-relaxed text-muted anima-entrar">
                  <p className="whitespace-pre-line">{n.conteudo}</p>
                  {n.link && (
                    <a href={n.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 font-medium text-accent hover:underline">
                      Ler no site <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </TelaInterna>
  );
}
