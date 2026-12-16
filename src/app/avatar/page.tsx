"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Lock, ShoppingBag, Shuffle } from "lucide-react";
import { AvatarPixel } from "@/components/avatar-pixel";
import { Cena } from "@/components/cena";
import { MascotePixel } from "@/components/previa-item";
import {
  AVATAR_PADRAO, BOCAS, CABELOS, CORES_ACESSORIO, CORES_CABELO, CORES_CALCA, CORES_CALCADO, CORES_OLHOS, CORES_ROUPA,
  DETALHES, OLHOS, PELES, SLOTS_AVATAR, type AvatarConfig,
} from "@/lib/avatar";
import { POR_ID, RARIDADES, itensDe, precoFinal, temItem, type CategoriaAvatar } from "@/lib/catalogo";
import { useHyper } from "@/lib/store";

const ABAS = ["Corpo", "Cabelo", "Rosto", "Roupas", "Acessórios", "Mascote"] as const;
type Aba = (typeof ABAS)[number];

const SLOTS_ACESSORIO: { id: CategoriaAvatar; nome: string }[] = [
  { id: "cabeca", nome: "Cabeça" },
  { id: "rosto", nome: "Rosto" },
  { id: "pescoco", nome: "Pescoço" },
  { id: "costas", nome: "Costas" },
  { id: "mao", nome: "Na mão" },
];

const sortear = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const gratis = (cat: CategoriaAvatar) => itensDe(cat).filter((i) => i.preco === 0).map((i) => i.valor);

export default function AvatarPage() {
  const { perfil, pronto, inventario, salvarAvatar } = useHyper();
  const router = useRouter();
  const [aba, setAba] = useState<Aba>("Corpo");
  const [slot, setSlot] = useState<CategoriaAvatar>("cabeca");
  const [rascunho, setRascunho] = useState<AvatarConfig | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [erroSalvar, setErroSalvar] = useState<string | null>(null);
  const primeiraVez = !perfil?.avatar;

  useEffect(() => {
    if (pronto && !perfil) router.replace("/login");
  }, [pronto, perfil, router]);

  if (!pronto || !perfil) return null;

  const atual = rascunho ?? perfil.avatar ?? AVATAR_PADRAO;
  const mudar = (parcial: Partial<AvatarConfig>) => setRascunho({ ...atual, ...parcial });

  // itens da loja que estão só "de prova" no rascunho
  const provando = SLOTS_AVATAR.map((c) => POR_ID[`${c}:${atual[c]}`]).filter((i) => i && !temItem(i.id, inventario));

  function aleatorio() {
    setRascunho({
      ...atual,
      pele: sortear(PELES),
      corOlhos: sortear(CORES_OLHOS),
      cabelo: sortear(Object.keys(CABELOS)),
      corCabelo: sortear(CORES_CABELO),
      olhos: sortear(Object.keys(OLHOS)),
      boca: sortear(Object.keys(BOCAS)),
      detalhe: sortear(Object.keys(DETALHES)),
      roupa: sortear(gratis("roupa")),
      corRoupa: sortear(CORES_ROUPA),
      calca: sortear(gratis("calca")),
      corCalca: sortear(CORES_CALCA),
      calcado: sortear(gratis("calcado")),
      corCalcado: sortear(CORES_CALCADO),
    });
  }

  async function salvar() {
    // item só "de prova" volta para o que estava salvo antes (o store também valida)
    const final = { ...atual };
    for (const i of provando) (final as Record<string, string>)[i.categoria] = (perfil!.avatar ?? AVATAR_PADRAO)[i.categoria as CategoriaAvatar];
    setSalvando(true);
    const r = await salvarAvatar(final);
    setSalvando(false);
    if (r.ok) router.replace("/");
    else setErroSalvar(r.erro);
  }

  const corAcessorioUsada = SLOTS_AVATAR.some((c) => POR_ID[`${c}:${atual[c]}`]?.usaCor) || atual.cabelo === "trancas";

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col">
      <header className="flex items-center gap-3 px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))]">
        {!primeiraVez && (
          <Link href="/" aria-label="Voltar" className="btn-pixel grid size-10 place-items-center rounded-xl">
            <ArrowLeft className="size-5" />
          </Link>
        )}
        <div className="flex-1">
          <h1 className="font-pixel text-2xl font-bold">{primeiraVez ? "Crie seu avatar" : "Editar avatar"}</h1>
          {primeiraVez && <p className="text-sm text-muted">Monte alguém parecido com você. Dá para mudar depois.</p>}
        </div>
      </header>

      <div className="sticky top-0 z-10 bg-bg px-4 pb-1 pt-2">
        <div className="relative flex h-56 items-end justify-center overflow-hidden rounded-2xl border-2 border-line">
          <Cena id={perfil.visual.fundo} className="absolute inset-0 size-full" />
          <div className="relative mb-2 anima-respirar">
            <AvatarPixel avatar={atual} tamanho={128} titulo="Prévia do seu avatar" />
          </div>
          <button onClick={aleatorio} className="btn-pixel absolute right-3 top-3 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium">
            <Shuffle className="size-3.5" /> Aleatório
          </button>
          {provando.length > 0 && (
            <div className="absolute inset-x-2 top-2 mr-24 rounded-lg bg-black/70 px-2.5 py-1.5 text-[11px] leading-snug text-white">
              Provando {provando.length === 1 ? "1 item" : `${provando.length} itens`} da loja. Só fica salvo depois de comprar.
            </div>
          )}
        </div>

        <nav className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-2" aria-label="Partes do avatar">
          {ABAS.map((a) => (
            <button
              key={a}
              onClick={() => setAba(a)}
              aria-pressed={aba === a}
              className={`focus-ring shrink-0 rounded-full border-2 px-3.5 py-1.5 text-sm font-medium transition-colors ${
                aba === a ? "border-accent bg-accent-soft text-text" : "border-line text-muted hover:text-text"
              }`}
            >
              {a}
            </button>
          ))}
        </nav>
      </div>

      <section className="flex-1 space-y-5 px-4 pb-36 pt-3">
        {aba === "Corpo" && (
          <>
            <Grupo titulo="Tom de pele"><Cores lista={PELES} valor={atual.pele} onEscolher={(pele) => mudar({ pele })} /></Grupo>
            <Grupo titulo="Cor dos olhos"><Cores lista={CORES_OLHOS} valor={atual.corOlhos} onEscolher={(corOlhos) => mudar({ corOlhos })} /></Grupo>
          </>
        )}

        {aba === "Cabelo" && (
          <>
            <Grupo titulo="Estilo">
              <Estilos mapa={CABELOS} valor={atual.cabelo} base={atual} campo="cabelo" onEscolher={(cabelo) => mudar({ cabelo })} />
            </Grupo>
            <Grupo titulo="Cor"><Cores lista={CORES_CABELO} valor={atual.corCabelo} onEscolher={(corCabelo) => mudar({ corCabelo })} /></Grupo>
          </>
        )}

        {aba === "Rosto" && (
          <>
            <Grupo titulo="Olhos"><Estilos mapa={OLHOS} valor={atual.olhos} base={atual} campo="olhos" onEscolher={(olhos) => mudar({ olhos })} /></Grupo>
            <Grupo titulo="Boca"><Estilos mapa={BOCAS} valor={atual.boca} base={atual} campo="boca" onEscolher={(boca) => mudar({ boca })} /></Grupo>
            <Grupo titulo="Detalhes"><Estilos mapa={DETALHES} valor={atual.detalhe} base={atual} campo="detalhe" onEscolher={(detalhe) => mudar({ detalhe })} /></Grupo>
          </>
        )}

        {aba === "Roupas" && (
          <>
            <Grupo titulo="Parte de cima"><Itens categoria="roupa" atual={atual} inventario={inventario} onEscolher={mudar} /></Grupo>
            <Grupo titulo="Cor da roupa"><Cores lista={CORES_ROUPA} valor={atual.corRoupa} onEscolher={(corRoupa) => mudar({ corRoupa })} /></Grupo>
            <Grupo titulo="Parte de baixo"><Itens categoria="calca" atual={atual} inventario={inventario} onEscolher={mudar} /></Grupo>
            <Grupo titulo="Cor da parte de baixo"><Cores lista={CORES_CALCA} valor={atual.corCalca} onEscolher={(corCalca) => mudar({ corCalca })} /></Grupo>
            <Grupo titulo="Calçado"><Itens categoria="calcado" atual={atual} inventario={inventario} onEscolher={mudar} /></Grupo>
            <Grupo titulo="Cor do calçado"><Cores lista={CORES_CALCADO} valor={atual.corCalcado} onEscolher={(corCalcado) => mudar({ corCalcado })} /></Grupo>
          </>
        )}

        {aba === "Acessórios" && (
          <>
            <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4">
              {SLOTS_ACESSORIO.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSlot(s.id)}
                  aria-pressed={slot === s.id}
                  className={`focus-ring shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${slot === s.id ? "bg-surface-3 text-text" : "text-muted hover:text-text"}`}
                >
                  {s.nome}
                </button>
              ))}
            </div>
            <Grupo titulo={SLOTS_ACESSORIO.find((s) => s.id === slot)!.nome}>
              <Itens categoria={slot} atual={atual} inventario={inventario} onEscolher={mudar} />
            </Grupo>
            {corAcessorioUsada && (
              <Grupo titulo="Cor do acessório">
                <Cores lista={CORES_ACESSORIO} valor={atual.corAcessorio} onEscolher={(corAcessorio) => mudar({ corAcessorio })} />
              </Grupo>
            )}
          </>
        )}

        {aba === "Mascote" && (
          <Grupo titulo="Companheiro">
            <Itens categoria="mascote" atual={atual} inventario={inventario} onEscolher={mudar} />
          </Grupo>
        )}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-line bg-bg/90 backdrop-blur">
        {erroSalvar && <p role="alert" className="mx-auto max-w-md px-4 pt-3 text-sm text-danger">{erroSalvar}</p>}
        <div className="mx-auto flex max-w-md gap-2.5 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          {provando.length > 0 && (
            <Link href="/loja" className="btn-pixel flex h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-gold">
              <ShoppingBag className="size-4" /> Loja
            </Link>
          )}
          <button onClick={salvar} disabled={salvando} className="btn-pixel btn-primario flex h-12 flex-1 items-center justify-center gap-2 rounded-xl font-semibold disabled:opacity-60">
            <Check className="size-5" /> {salvando ? "Salvando…" : primeiraVez ? "Pronto, entrar no campus" : "Salvar avatar"}
          </button>
        </div>
      </div>
    </main>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="anima-entrar">
      <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-faint">{titulo}</h2>
      {children}
    </div>
  );
}

function Cores({ lista, valor, onEscolher }: { lista: string[]; valor: string; onEscolher: (c: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {lista.map((c) => (
        <button
          key={c}
          onClick={() => onEscolher(c)}
          aria-label={`Cor ${c}`}
          aria-pressed={valor === c}
          className={`focus-ring grid size-10 place-items-center rounded-xl border-2 transition-transform active:scale-90 ${valor === c ? "border-text" : "border-line"}`}
          style={{ background: c }}
        >
          {valor === c && <Check className="size-4 text-white mix-blend-difference" />}
        </button>
      ))}
    </div>
  );
}

function Estilos({
  mapa, valor, base, campo, onEscolher,
}: {
  mapa: Record<string, string>;
  valor: string;
  base: AvatarConfig;
  campo: keyof AvatarConfig;
  onEscolher: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {Object.entries(mapa).map(([chave, nome]) => (
        <Opcao key={chave} ativo={valor === chave} rotulo={nome} onClick={() => onEscolher(chave)}>
          <AvatarPixel avatar={{ ...base, [campo]: chave }} tamanho={64} recorte="rosto" />
        </Opcao>
      ))}
    </div>
  );
}

function Itens({
  categoria, atual, inventario, onEscolher,
}: {
  categoria: CategoriaAvatar;
  atual: AvatarConfig;
  inventario: string[];
  onEscolher: (p: Partial<AvatarConfig>) => void;
}) {
  const rosto = categoria === "cabeca" || categoria === "rosto";
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {itensDe(categoria).map((item) => {
        const liberado = temItem(item.id, inventario);
        return (
          <Opcao
            key={item.id}
            ativo={atual[categoria] === item.valor}
            bloqueado={!liberado}
            rotulo={item.nome}
            preco={precoFinal(item)}
            corRaridade={item.raridade !== "comum" ? RARIDADES[item.raridade].cor : undefined}
            onClick={() => onEscolher({ [categoria]: item.valor })}
          >
            {categoria === "mascote" ? (
              item.valor === "nenhum" ? <span className="text-xs text-faint">—</span> : <MascotePixel id={item.valor} tamanho={52} />
            ) : (
              <AvatarPixel avatar={{ ...atual, [categoria]: item.valor }} tamanho={rosto ? 64 : 44} recorte={rosto ? "rosto" : "corpo"} comMascote={false} />
            )}
          </Opcao>
        );
      })}
    </div>
  );
}

function Opcao({
  ativo, bloqueado, rotulo, preco, corRaridade, onClick, children,
}: {
  ativo: boolean;
  bloqueado?: boolean;
  rotulo: string;
  preco?: number;
  corRaridade?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={ativo}
      title={bloqueado ? "Toque para provar. Compre na Loja para salvar." : undefined}
      className={`focus-ring relative flex flex-col items-center gap-1.5 rounded-xl border-2 p-2 transition-[transform,border-color] active:scale-95 ${
        ativo ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-line-strong"
      }`}
    >
      <div className={`grid min-h-16 w-full place-items-center overflow-hidden rounded-lg bg-[var(--plate)] ${bloqueado && !ativo ? "opacity-60" : ""}`}>{children}</div>
      <span className="text-center text-[11px] font-medium leading-tight">{rotulo}</span>
      {corRaridade && <span className="absolute left-2 top-2 size-1.5 rounded-full" style={{ background: corRaridade }} aria-hidden />}
      {bloqueado && (
        <span className="absolute right-1 top-1 flex items-center gap-0.5 rounded-md bg-gold-soft px-1.5 py-0.5 text-[10px] font-semibold text-gold">
          <Lock className="size-2.5" /> {preco}
        </span>
      )}
    </button>
  );
}
