"use client";

import Link from "next/link";
import { Check, Lock, ShoppingBag } from "lucide-react";
import { AvatarPixel } from "@/components/avatar-pixel";
import { Cena } from "@/components/cena";
import { Efeito } from "@/components/efeito";
import { Icone } from "@/components/icone";
import { PreviaItem } from "@/components/previa-item";
import { TelaInterna } from "@/components/shell";
import { RARIDADES, itensDe, precoFinal, temItem, type CategoriaVisual } from "@/lib/catalogo";
import { useHyper } from "@/lib/store";

const SECOES: { id: CategoriaVisual; titulo: string; dica: string }[] = [
  { id: "tema", titulo: "Tema e cores", dica: "Muda a paleta do app inteiro." },
  { id: "fundo", titulo: "Fundo do avatar", dica: "Aparece no início, no perfil e no editor." },
  { id: "botoes", titulo: "Botões", dica: "O formato de todos os botões." },
  { id: "icones", titulo: "Ícones", dica: "Os ícones da tela inicial." },
  { id: "fonte", titulo: "Fonte dos títulos", dica: "Os títulos em pixel." },
  { id: "efeito", titulo: "Efeito", dica: "Partículas no palco do avatar." },
];

export default function EstiloPage() {
  const { perfil, inventario, equipar } = useHyper();
  if (!perfil?.avatar) return null;
  const { avatar, visual } = perfil;

  return (
    <TelaInterna
      titulo="Meu estilo"
      subtitulo="Deixe o app com a sua cara"
      acao={<Link href="/loja" aria-label="Loja" className="btn-pixel grid size-10 place-items-center rounded-xl text-gold"><ShoppingBag className="size-5" /></Link>}
    >
      {/* Prévia ao vivo */}
      <div className="relative h-44 overflow-hidden rounded-2xl border-2 border-line">
        <Cena id={visual.fundo} className="absolute inset-0 size-full" />
        <Efeito tipo={visual.efeito} contido />
        <div className="absolute inset-x-0 bottom-1 flex justify-center"><AvatarPixel avatar={avatar} tamanho={84} /></div>
        <div className="absolute left-3 top-3 flex flex-col gap-2">
          <span className="btn-pixel flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"><Icone nome="noticias" className="size-4 text-info" /> Notícias</span>
          <span className="btn-pixel btn-primario flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"><Icone nome="jogosEsi" className="size-4" /> Jogar</span>
        </div>
        <span className="absolute right-3 top-3 rounded-lg bg-black/55 px-2 py-1 font-pixel text-sm font-bold text-white">{perfil.nome.split(" ")[0]}</span>
      </div>

      {SECOES.map((s) => (
        <section key={s.id} className="mt-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">{s.titulo}</h2>
          <p className="mb-2.5 text-xs text-muted">{s.dica}</p>
          <div className="grid grid-cols-2 gap-2.5">
            {itensDe(s.id).map((item) => {
              const tem = temItem(item.id, inventario);
              const ativo = visual[s.id] === item.valor;
              const conteudo = (
                <>
                  <PreviaItem item={item} avatar={avatar} visual={visual} />
                  <span className="mt-1.5 flex items-center gap-1.5 px-1">
                    {item.raridade !== "comum" && <span className="size-1.5 rounded-full" style={{ background: RARIDADES[item.raridade].cor }} aria-hidden />}
                    <span className="flex-1 truncate text-xs font-semibold">{item.nome}</span>
                    {ativo && <Check className="size-4 text-accent" aria-label="Em uso" />}
                    {!tem && <span className="flex items-center gap-0.5 text-[10px] font-bold text-gold"><Lock className="size-2.5" />{precoFinal(item)}</span>}
                  </span>
                </>
              );
              const classe = `focus-ring block rounded-xl border-2 p-1.5 text-left transition-[transform,border-color] active:scale-[0.97] ${
                ativo ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-line-strong"
              }`;
              return tem ? (
                <button key={item.id} onClick={() => equipar(item.id)} aria-pressed={ativo} className={classe}>{conteudo}</button>
              ) : (
                <Link key={item.id} href="/loja" className={`${classe} opacity-75`} title="Disponível na Loja">{conteudo}</Link>
              );
            })}
          </div>
        </section>
      ))}
    </TelaInterna>
  );
}
