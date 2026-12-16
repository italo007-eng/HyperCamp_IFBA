"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, Lock, Package, Sparkles, Star, Tag, X } from "lucide-react";
import { AvatarPixel } from "@/components/avatar-pixel";
import { Cena } from "@/components/cena";
import { Efeito } from "@/components/efeito";
import { MiniTema, PreviaItem } from "@/components/previa-item";
import { Aviso, TelaInterna } from "@/components/shell";
import { SLOTS_AVATAR, type AvatarConfig } from "@/lib/avatar";
import {
  CATALOGO, NOME_CATEGORIA, PACOTES, POR_ID, RARIDADES, precoFinal, precoPacote,
  type Categoria, type ItemCatalogo, type Pacote, type Raridade,
} from "@/lib/catalogo";
import { useHyper, type Resultado } from "@/lib/store";
import type { VisualConfig } from "@/lib/visual";

const SECOES: { id: string; nome: string; categorias: Categoria[] }[] = [
  { id: "tudo", nome: "Tudo", categorias: [] },
  { id: "roupas", nome: "Roupas", categorias: ["roupa", "calca", "calcado"] },
  { id: "acessorios", nome: "Acessórios", categorias: ["cabeca", "rosto", "pescoco", "costas", "mao"] },
  { id: "mascotes", nome: "Mascotes", categorias: ["mascote"] },
  { id: "fundos", nome: "Fundos", categorias: ["fundo"] },
  { id: "temas", nome: "Temas", categorias: ["tema"] },
  { id: "interface", nome: "Botões, ícones e fontes", categorias: ["botoes", "icones", "fonte"] },
  { id: "efeitos", nome: "Efeitos", categorias: ["efeito"] },
];

const ORDEM_RARIDADE: Record<Raridade, number> = { lendario: 0, epico: 1, raro: 2, comum: 3 };

type Selecao = { tipo: "item"; item: ItemCatalogo } | { tipo: "pacote"; pacote: Pacote } | null;

export default function LojaPage() {
  const { perfil, inventario } = useHyper();
  const [secao, setSecao] = useState("tudo");
  const [ocultarMeus, setOcultarMeus] = useState(false);
  const [sel, setSel] = useState<Selecao>(null);

  const pagos = useMemo(() => CATALOGO.filter((i) => i.preco > 0), []);
  const ofertas = pagos.filter((i) => i.promo);
  const lista = useMemo(() => {
    const cats = SECOES.find((s) => s.id === secao)?.categorias ?? [];
    return pagos
      .filter((i) => cats.length === 0 || cats.includes(i.categoria))
      .filter((i) => !ocultarMeus || !inventario.includes(i.id))
      .sort((a, b) => ORDEM_RARIDADE[a.raridade] - ORDEM_RARIDADE[b.raridade] || b.preco - a.preco);
  }, [pagos, secao, ocultarMeus, inventario]);

  if (!perfil?.avatar) return null;
  const avatar = perfil.avatar, visual = perfil.visual;
  const total = pagos.length, meus = pagos.filter((i) => inventario.includes(i.id)).length;

  return (
    <TelaInterna
      titulo="Loja"
      subtitulo={`Sua coleção: ${meus} de ${total} itens`}
      acao={<Pontos valor={perfil.pontos} />}
    >
      {/* Destaques */}
      <Titulo icone={<Package className="size-3.5" />}>Pacotes em destaque</Titulo>
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
        {PACOTES.map((p) => {
          const r = precoPacote(p, inventario);
          const completo = r.faltando.length === 0;
          return (
            <button
              key={p.id}
              onClick={() => setSel({ tipo: "pacote", pacote: p })}
              className="focus-ring group relative w-[82%] shrink-0 snap-center overflow-hidden rounded-2xl border-2 bg-surface text-left transition-transform active:scale-[0.98]"
              style={{ borderColor: RARIDADES[p.raridade].cor }}
            >
              <PreviaPacote pacote={p} avatar={avatar} visual={visual} />
              <div className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-pixel text-lg font-bold leading-tight">{p.nome}</p>
                  <ChevronRight className="size-4 text-faint transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted">{p.descricao}</p>
                <div className="mt-2.5 flex items-center gap-2">
                  {completo ? (
                    <span className="flex items-center gap-1 text-sm font-semibold text-accent"><Check className="size-4" /> Completo</span>
                  ) : (
                    <>
                      <span className="rounded-md bg-accent px-1.5 py-0.5 text-xs font-bold text-accent-ink">-{p.desconto}%</span>
                      <span className="text-xs text-faint line-through">{r.soma}</span>
                      <Preco valor={r.preco} />
                    </>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Ofertas */}
      <Titulo icone={<Tag className="size-3.5" />}>Ofertas da semana</Titulo>
      <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-2">
        {ofertas.map((i) => (
          <div key={i.id} className="w-36 shrink-0">
            <CartaoItem item={i} avatar={avatar} visual={visual} tem={inventario.includes(i.id)} onAbrir={() => setSel({ tipo: "item", item: i })} />
          </div>
        ))}
      </div>

      {/* Catálogo */}
      <div className="sticky top-[68px] z-[5] -mx-4 mt-3 bg-bg/90 px-4 py-2 backdrop-blur">
        <nav className="no-scrollbar flex gap-2 overflow-x-auto" aria-label="Categorias">
          {SECOES.map((s) => (
            <button
              key={s.id}
              onClick={() => setSecao(s.id)}
              aria-pressed={secao === s.id}
              className={`focus-ring shrink-0 rounded-full border-2 px-3 py-1.5 text-xs font-semibold transition-colors ${
                secao === s.id ? "border-accent bg-accent-soft text-text" : "border-line text-muted hover:text-text"
              }`}
            >
              {s.nome}
            </button>
          ))}
        </nav>
      </div>
      <label className="mb-3 mt-1 flex w-fit cursor-pointer items-center gap-2 text-xs text-muted">
        <input type="checkbox" checked={ocultarMeus} onChange={(e) => setOcultarMeus(e.target.checked)} className="size-4 accent-[var(--accent)]" />
        Esconder o que já tenho
      </label>

      <div className="grid grid-cols-2 gap-2.5">
        {lista.map((i) => (
          <CartaoItem key={i.id} item={i} avatar={avatar} visual={visual} tem={inventario.includes(i.id)} onAbrir={() => setSel({ tipo: "item", item: i })} />
        ))}
      </div>
      {lista.length === 0 && <p className="py-10 text-center text-sm text-muted">Você já tem tudo desta categoria. Colecionador!</p>}

      <p className="mt-6 text-center text-xs text-faint">
        Ganhe pontos nos <Link href="/jogos-esi" className="text-accent underline-offset-2 hover:underline">Jogos.Esi</Link>, com feedbacks e entrando todo dia.
      </p>

      {sel && <Detalhe sel={sel} onFechar={() => setSel(null)} onAbrir={setSel} />}
    </TelaInterna>
  );
}

function Titulo({ icone, children }: { icone: React.ReactNode; children: React.ReactNode }) {
  return <h2 className="mb-2.5 mt-5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-faint first:mt-0">{icone}{children}</h2>;
}

function Pontos({ valor }: { valor: number }) {
  return (
    <span className="flex items-center gap-1 rounded-full border-2 border-gold/60 bg-gold-soft px-3 py-1.5 font-pixel font-bold text-gold">
      <Star className="size-3.5 fill-current" />
      {valor}
    </span>
  );
}

function Preco({ valor, grande }: { valor: number; grande?: boolean }) {
  return (
    <span className={`flex items-center gap-1 font-pixel font-bold text-gold ${grande ? "text-xl" : "text-sm"}`}>
      <Star className={`${grande ? "size-4" : "size-3"} fill-current`} />
      {valor}
    </span>
  );
}

function SeloRaridade({ r }: { r: Raridade }) {
  return (
    <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: RARIDADES[r].cor }}>
      {RARIDADES[r].nome}
    </span>
  );
}

function CartaoItem({ item, avatar, visual, tem, onAbrir }: { item: ItemCatalogo; avatar: AvatarConfig; visual: VisualConfig; tem: boolean; onAbrir: () => void }) {
  const cor = RARIDADES[item.raridade].cor;
  return (
    <button
      onClick={onAbrir}
      className={`focus-ring relative flex h-full w-full flex-col overflow-hidden rounded-xl border-2 bg-surface text-left transition-transform active:scale-[0.97] ${item.raridade === "lendario" && !tem ? "reluz" : ""}`}
      style={{ borderColor: tem ? "var(--line)" : `color-mix(in srgb, ${cor} 55%, var(--line))` }}
    >
      <span className="h-1 w-full" style={{ background: cor }} aria-hidden />
      <span className="block p-1.5">
        <PreviaItem item={item} avatar={avatar} visual={visual} />
      </span>
      <span className="flex flex-1 flex-col px-2.5 pb-2.5">
        <SeloRaridade r={item.raridade} />
        <span className="text-sm font-semibold leading-tight">{item.nome}</span>
        <span className="mt-auto flex items-center gap-1.5 pt-2">
          {tem ? (
            <span className="flex items-center gap-1 text-xs font-semibold text-accent"><Check className="size-3.5" /> Na coleção</span>
          ) : item.promo ? (
            <>
              <span className="rounded bg-accent px-1 text-[10px] font-bold text-accent-ink">-{item.promo}%</span>
              <span className="text-[11px] text-faint line-through">{item.preco}</span>
              <Preco valor={precoFinal(item)} />
            </>
          ) : (
            <Preco valor={item.preco} />
          )}
        </span>
      </span>
    </button>
  );
}

function aplicarPacote(p: Pacote, avatar: AvatarConfig, visual: VisualConfig) {
  const a = { ...avatar } as Record<string, string>;
  const v = { ...visual } as Record<string, string>;
  for (const id of p.itens) {
    const it = POR_ID[id];
    if (!it) continue;
    if ((SLOTS_AVATAR as string[]).includes(it.categoria)) a[it.categoria] = it.valor;
    else v[it.categoria] = it.valor;
  }
  return { avatar: a as AvatarConfig, visual: v as VisualConfig };
}

function PreviaPacote({ pacote, avatar, visual, grande }: { pacote: Pacote; avatar: AvatarConfig; visual: VisualConfig; grande?: boolean }) {
  const r = aplicarPacote(pacote, avatar, visual);
  const temTema = pacote.itens.some((i) => i.startsWith("tema:"));
  return (
    <div className={`relative w-full overflow-hidden ${grande ? "h-56 rounded-xl" : "h-36"}`}>
      <Cena id={r.visual.fundo} className="absolute inset-0 size-full" />
      {r.visual.efeito !== "nenhum" && <Efeito tipo={r.visual.efeito} contido quantidade={grande ? 12 : 8} />}
      <div className="absolute inset-x-0 bottom-1 flex justify-center">
        <AvatarPixel avatar={r.avatar} tamanho={grande ? 110 : 72} />
      </div>
      {temTema && (
        <div className={`absolute right-2 top-2 ${grande ? "w-24" : "w-16"} h-auto`}>
          <div className={grande ? "h-20" : "h-14"}><MiniTema tema={r.visual.tema} /></div>
        </div>
      )}
      <span className="absolute left-2 top-2 rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
        {pacote.itens.length} itens
      </span>
    </div>
  );
}

function Detalhe({ sel, onFechar, onAbrir }: { sel: NonNullable<Selecao>; onFechar: () => void; onAbrir: (s: Selecao) => void }) {
  const { perfil, inventario, comprar, equipar, equiparVarios } = useHyper();
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [onFechar]);

  if (!perfil?.avatar) return null;
  const avatar = perfil.avatar, visual = perfil.visual;

  async function resultado(acao: Promise<Resultado>) {
    if (ocupado) return;
    setOcupado(true);
    const r = await acao;
    setOcupado(false);
    setMsg(r.ok ? { tipo: "ok", texto: r.mensagem ?? "" } : { tipo: "erro", texto: r.erro });
  }

  let corpo: React.ReactNode;
  if (sel.tipo === "item") {
    const item = sel.item;
    const tem = item.preco === 0 || inventario.includes(item.id);
    const slot = item.categoria as string;
    const equipado = (SLOTS_AVATAR as string[]).includes(slot)
      ? (avatar as Record<string, string>)[slot] === item.valor
      : (visual as Record<string, string>)[slot] === item.valor;
    const preco = precoFinal(item);
    const falta = preco - perfil.pontos;
    const pacotes = PACOTES.filter((p) => p.itens.includes(item.id));
    corpo = (
      <>
        <PreviaItem item={item} avatar={avatar} visual={visual} grande />
        <div className="mt-3 flex items-center gap-2">
          <SeloRaridade r={item.raridade} />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-faint">· {NOME_CATEGORIA[item.categoria]}</span>
        </div>
        <h2 id="detalhe-titulo" className="font-pixel text-2xl font-bold leading-tight">{item.nome}</h2>
        <p className="mt-1 text-sm text-muted">{item.descricao}</p>
        {item.usaCor && <p className="mt-1 text-xs text-faint">A cor dá para escolher no editor do avatar.</p>}
        {msg && <div className="mt-3"><Aviso tipo={msg.tipo}>{msg.texto}</Aviso></div>}
        <div className="mt-4 flex items-center gap-3">
          {tem ? (
            equipado ? (
              <span className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-accent-soft font-semibold text-accent"><Check className="size-5" /> Equipado</span>
            ) : (
              <button onClick={() => resultado(equipar(item.id))} className="btn-pixel btn-primario flex h-12 flex-1 items-center justify-center gap-2 rounded-xl font-semibold">
                <Sparkles className="size-4" /> Equipar
              </button>
            )
          ) : (
            <>
              <div className="flex flex-col">
                {item.promo && <span className="text-xs text-faint line-through">{item.preco}</span>}
                <Preco valor={preco} grande />
              </div>
              <button
                onClick={() => resultado(comprar(item.id))}
                disabled={falta > 0}
                className="btn-pixel btn-primario flex h-12 flex-1 items-center justify-center gap-2 rounded-xl font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                {falta > 0 ? <><Lock className="size-4" /> Faltam {falta} pontos</> : "Comprar"}
              </button>
            </>
          )}
        </div>
        {pacotes.length > 0 && !tem && (
          <div className="mt-4">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-faint">Também vem no pacote</p>
            {pacotes.map((p) => (
              <button key={p.id} onClick={() => onAbrir({ tipo: "pacote", pacote: p })} className="btn-pixel mb-2 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm">
                <Package className="size-4 text-gold" />
                <span className="flex-1 font-semibold">{p.nome}</span>
                <span className="rounded bg-accent px-1.5 text-xs font-bold text-accent-ink">-{p.desconto}%</span>
                <ChevronRight className="size-4 text-faint" />
              </button>
            ))}
          </div>
        )}
      </>
    );
  } else {
    const p = sel.pacote;
    const r = precoPacote(p, inventario);
    const completo = r.faltando.length === 0;
    const falta = r.preco - perfil.pontos;
    const jaTinha = p.itens.length - r.faltando.length;
    corpo = (
      <>
        <PreviaPacote pacote={p} avatar={avatar} visual={visual} grande />
        <div className="mt-3"><SeloRaridade r={p.raridade} /></div>
        <h2 id="detalhe-titulo" className="font-pixel text-2xl font-bold leading-tight">{p.nome}</h2>
        <p className="mt-1 text-sm text-muted">{p.descricao}</p>
        <ul className="mt-3 divide-y-2 divide-line rounded-xl border-2 border-line">
          {p.itens.map((id) => {
            const it = POR_ID[id];
            const tem = inventario.includes(id);
            return (
              <li key={id} className="flex items-center gap-2 px-3 py-2 text-sm">
                <span className="size-2 rounded-full" style={{ background: RARIDADES[it.raridade].cor }} aria-hidden />
                <span className="flex-1">{it.nome} <span className="text-xs text-faint">· {NOME_CATEGORIA[it.categoria]}</span></span>
                {tem ? <Check className="size-4 text-accent" aria-label="Você já tem" /> : <span className="text-xs text-faint">{precoFinal(it)}</span>}
              </li>
            );
          })}
        </ul>
        {jaTinha > 0 && !completo && <p className="mt-2 text-xs text-muted">Você já tem {jaTinha} {jaTinha === 1 ? "item" : "itens"}: o preço só conta o que falta.</p>}
        {msg && <div className="mt-3"><Aviso tipo={msg.tipo}>{msg.texto}</Aviso></div>}
        <div className="mt-4 flex items-center gap-3">
          {completo ? (
            <button
              onClick={() => resultado(equiparVarios(p.itens))}
              className="btn-pixel btn-primario flex h-12 flex-1 items-center justify-center gap-2 rounded-xl font-semibold"
            >
              <Sparkles className="size-4" /> Equipar tudo
            </button>
          ) : (
            <>
              <div className="flex flex-col">
                <span className="flex items-center gap-1.5 text-xs"><span className="rounded bg-accent px-1 font-bold text-accent-ink">-{p.desconto}%</span><span className="text-faint line-through">{r.soma}</span></span>
                <Preco valor={r.preco} grande />
              </div>
              <button
                onClick={() => resultado(comprar(p.id))}
                disabled={falta > 0}
                className="btn-pixel btn-primario flex h-12 flex-1 items-center justify-center gap-2 rounded-xl font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                {falta > 0 ? <><Lock className="size-4" /> Faltam {falta} pontos</> : "Comprar pacote"}
              </button>
            </>
          )}
        </div>
      </>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-labelledby="detalhe-titulo">
      <button className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onFechar} aria-label="Fechar" />
      <div className="anima-entrar relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border-2 border-b-0 border-line bg-surface px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="mx-auto h-1.5 w-12 rounded-full bg-line-strong" aria-hidden />
        </div>
        <button onClick={onFechar} aria-label="Fechar" className="btn-pixel absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-lg">
          <X className="size-4" />
        </button>
        {corpo}
      </div>
    </div>
  );
}
