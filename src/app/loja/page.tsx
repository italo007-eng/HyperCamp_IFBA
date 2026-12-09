"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Star } from "lucide-react";
import { AvatarPixel } from "@/components/avatar-pixel";
import { Aviso, TelaInterna } from "@/components/shell";
import { ACESSORIOS, FUNDOS } from "@/lib/avatar";
import { ITENS_LOJA } from "@/lib/demo-data";
import { useHyper } from "@/lib/store";
import type { TipoItem } from "@/lib/types";

const TIPOS: { id: TipoItem; nome: string }[] = [
  { id: "acessorio", nome: "Acessórios" },
  { id: "fundo", nome: "Fundos" },
  { id: "tema", nome: "Temas do app" },
];

export default function LojaPage() {
  const { perfil, inventario, comprar } = useHyper();
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  if (!perfil?.avatar) return null;
  const avatar = perfil.avatar;

  function previa(itemId: string) {
    const acessorio = Object.entries(ACESSORIOS).find(([, a]) => a.loja === itemId)?.[0];
    if (acessorio) return <AvatarPixel avatar={{ ...avatar, acessorio }} tamanho={56} recorte="rosto" />;
    const fundo = Object.entries(FUNDOS).find(([, f]) => f.loja === itemId)?.[0];
    if (fundo) return <div className="grid h-14 w-full place-items-end rounded-md pb-0.5" style={{ background: FUNDOS[fundo].cor }}><AvatarPixel avatar={avatar} tamanho={22} /></div>;
    return <div className="grid h-14 w-full grid-cols-2 overflow-hidden rounded-md border-2 border-line"><span className="bg-[#f3f1ea]" /><span className="bg-[#ffffff]" /></div>;
  }

  return (
    <TelaInterna
      titulo="Loja"
      subtitulo="Troque seus pontos por itens"
      acao={<span className="flex items-center gap-1 rounded-full border-2 border-gold/60 bg-gold-soft px-3 py-1.5 font-pixel font-bold text-gold"><Star className="size-3.5 fill-current" />{perfil.pontos}</span>}
    >
      {msg && <div className="mb-3"><Aviso tipo={msg.tipo}>{msg.texto}{msg.tipo === "ok" && <> <Link href="/avatar" className="underline">Usar agora</Link></>}</Aviso></div>}

      {TIPOS.map((t) => (
        <section key={t.id} className="mb-6">
          <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-faint">{t.nome}</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {ITENS_LOJA.filter((i) => i.tipo === t.id).map((i) => {
              const tem = inventario.includes(i.id);
              const falta = i.preco - perfil.pontos;
              return (
                <div key={i.id} className="flex flex-col gap-2 rounded-xl border-2 border-line bg-surface p-3">
                  <div className="grid min-h-14 place-items-center rounded-lg bg-surface-2 p-1">{previa(i.id)}</div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{i.nome}</p>
                    <p className="text-xs leading-snug text-muted">{i.descricao}</p>
                  </div>
                  {tem ? (
                    <span className="flex h-9 items-center justify-center gap-1 rounded-lg bg-accent-soft text-xs font-semibold text-accent"><Check className="size-3.5" /> Seu</span>
                  ) : (
                    <button
                      onClick={() => { const r = comprar(i.id); setMsg(r.ok ? { tipo: "ok", texto: r.mensagem ?? "" } : { tipo: "erro", texto: r.erro }); }}
                      disabled={falta > 0}
                      title={falta > 0 ? `Faltam ${falta} pontos` : undefined}
                      className="btn-pixel flex h-9 items-center justify-center gap-1 rounded-lg text-sm font-bold text-gold disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Star className="size-3.5 fill-current" /> {i.preco}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </TelaInterna>
  );
}
