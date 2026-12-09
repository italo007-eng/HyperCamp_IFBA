"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Lock, Shuffle } from "lucide-react";
import { AvatarPixel } from "@/components/avatar-pixel";
import {
  ACESSORIOS, AVATAR_PADRAO, BOCAS, CABELOS, CALCAS, CORES_ACESSORIO, CORES_CABELO, CORES_CALCA, CORES_ROUPA,
  CORES_SAPATO, FUNDOS, OLHOS, PELES, ROUPAS, type AvatarConfig,
} from "@/lib/avatar";
import { ITENS_LOJA } from "@/lib/demo-data";
import { useHyper } from "@/lib/store";

const ABAS = ["Pele", "Cabelo", "Rosto", "Roupa", "Acessório", "Fundo"] as const;
type Aba = (typeof ABAS)[number];

const sortear = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];

export default function AvatarPage() {
  const { perfil, pronto, inventario, salvarAvatar } = useHyper();
  const router = useRouter();
  const [aba, setAba] = useState<Aba>("Pele");
  const [rascunho, setRascunho] = useState<AvatarConfig | null>(null);
  const primeiraVez = !perfil?.avatar;

  useEffect(() => {
    if (pronto && !perfil) router.replace("/login");
  }, [pronto, perfil, router]);

  const atual = rascunho ?? perfil?.avatar ?? AVATAR_PADRAO;
  const mudar = (parcial: Partial<AvatarConfig>) => setRascunho({ ...atual, ...parcial });
  const temItem = (loja?: string) => !loja || inventario.includes(loja);

  const precoDe = useMemo(() => Object.fromEntries(ITENS_LOJA.map((i) => [i.id, i.preco])), []);

  function aleatorio() {
    setRascunho({
      ...atual,
      pele: sortear(PELES),
      cabelo: sortear(Object.keys(CABELOS)),
      corCabelo: sortear(CORES_CABELO),
      olhos: sortear(Object.keys(OLHOS)),
      boca: sortear(Object.keys(BOCAS)),
      roupa: sortear(Object.keys(ROUPAS)),
      corRoupa: sortear(CORES_ROUPA),
      calca: sortear(Object.keys(CALCAS)),
      corCalca: sortear(CORES_CALCA),
      corSapato: sortear(CORES_SAPATO),
    });
  }

  function salvar() {
    salvarAvatar(atual);
    router.replace("/");
  }

  if (!pronto || !perfil) return null;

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
          {primeiraVez && <p className="text-sm text-muted">Ele vai te representar no campus. Dá pra mudar depois.</p>}
        </div>
      </header>

      <div className="relative mx-4 mt-2 grid place-items-center overflow-hidden rounded-2xl border-2 border-line" style={{ background: FUNDOS[atual.fundo].cor }}>
        <div className="absolute inset-x-0 bottom-0 h-10 bg-black/25" aria-hidden />
        <div className="relative py-6 anima-respirar">
          <AvatarPixel avatar={atual} tamanho={132} titulo="Prévia do seu avatar" />
        </div>
        <button
          onClick={aleatorio}
          className="btn-pixel absolute right-3 top-3 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium"
        >
          <Shuffle className="size-3.5" /> Aleatório
        </button>
      </div>

      <nav className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Partes do avatar">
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

      <section className="flex-1 space-y-5 px-4 pb-32 pt-4">
        {aba === "Pele" && (
          <Grupo titulo="Tom de pele">
            <Cores lista={PELES} valor={atual.pele} onEscolher={(pele) => mudar({ pele })} />
          </Grupo>
        )}

        {aba === "Cabelo" && (
          <>
            <Grupo titulo="Estilo">
              <Estilos mapa={CABELOS} valor={atual.cabelo} base={atual} campo="cabelo" onEscolher={(cabelo) => mudar({ cabelo })} />
            </Grupo>
            <Grupo titulo="Cor">
              <Cores lista={CORES_CABELO} valor={atual.corCabelo} onEscolher={(corCabelo) => mudar({ corCabelo })} />
            </Grupo>
          </>
        )}

        {aba === "Rosto" && (
          <>
            <Grupo titulo="Olhos">
              <Estilos mapa={OLHOS} valor={atual.olhos} base={atual} campo="olhos" rosto onEscolher={(olhos) => mudar({ olhos })} />
            </Grupo>
            <Grupo titulo="Boca">
              <Estilos mapa={BOCAS} valor={atual.boca} base={atual} campo="boca" rosto onEscolher={(boca) => mudar({ boca })} />
            </Grupo>
          </>
        )}

        {aba === "Roupa" && (
          <>
            <Grupo titulo="Parte de cima">
              <Estilos mapa={ROUPAS} valor={atual.roupa} base={atual} campo="roupa" onEscolher={(roupa) => mudar({ roupa })} />
            </Grupo>
            <Grupo titulo="Cor da roupa">
              <Cores lista={CORES_ROUPA} valor={atual.corRoupa} onEscolher={(corRoupa) => mudar({ corRoupa })} />
            </Grupo>
            <Grupo titulo="Parte de baixo">
              <Estilos mapa={CALCAS} valor={atual.calca} base={atual} campo="calca" onEscolher={(calca) => mudar({ calca })} />
            </Grupo>
            <Grupo titulo="Cor da calça">
              <Cores lista={CORES_CALCA} valor={atual.corCalca} onEscolher={(corCalca) => mudar({ corCalca })} />
            </Grupo>
            <Grupo titulo="Tênis">
              <Cores lista={CORES_SAPATO} valor={atual.corSapato} onEscolher={(corSapato) => mudar({ corSapato })} />
            </Grupo>
          </>
        )}

        {aba === "Acessório" && (
          <>
            <Grupo titulo="Acessório">
              <div className="grid grid-cols-3 gap-2.5">
                {Object.entries(ACESSORIOS).map(([chave, item]) => {
                  const liberado = temItem(item.loja);
                  return (
                    <Opcao
                      key={chave}
                      ativo={atual.acessorio === chave}
                      bloqueado={!liberado}
                      rotulo={item.nome}
                      preco={item.loja ? precoDe[item.loja] : undefined}
                      onClick={() => liberado && mudar({ acessorio: chave })}
                    >
                      <AvatarPixel avatar={{ ...atual, acessorio: chave }} tamanho={52} recorte="rosto" />
                    </Opcao>
                  );
                })}
              </div>
              <p className="mt-3 text-sm text-muted">
                Itens com cadeado ficam na <Link href="/loja" className="font-medium text-accent underline-offset-2 hover:underline">Loja</Link>. Ganhe pontos nos desafios para liberar.
              </p>
            </Grupo>
            {atual.acessorio !== "nenhum" && atual.acessorio !== "oculos" && (
              <Grupo titulo="Cor do acessório">
                <Cores lista={CORES_ACESSORIO} valor={atual.corAcessorio} onEscolher={(corAcessorio) => mudar({ corAcessorio })} />
              </Grupo>
            )}
          </>
        )}

        {aba === "Fundo" && (
          <Grupo titulo="Fundo do perfil">
            <div className="grid grid-cols-2 gap-2.5">
              {Object.entries(FUNDOS).map(([chave, f]) => {
                const liberado = temItem(f.loja);
                return (
                  <Opcao
                    key={chave}
                    ativo={atual.fundo === chave}
                    bloqueado={!liberado}
                    rotulo={f.nome}
                    preco={f.loja ? precoDe[f.loja] : undefined}
                    onClick={() => liberado && mudar({ fundo: chave })}
                  >
                    <div className="h-14 w-full rounded-md" style={{ background: f.cor }} />
                  </Opcao>
                );
              })}
            </div>
          </Grupo>
        )}
      </section>

      <div className="fixed inset-x-0 bottom-0 border-t-2 border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto max-w-md px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <button onClick={salvar} className="btn-pixel btn-primario flex h-12 w-full items-center justify-center gap-2 rounded-xl font-semibold">
            <Check className="size-5" /> {primeiraVez ? "Pronto, entrar no campus" : "Salvar avatar"}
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
          className={`focus-ring grid size-11 place-items-center rounded-xl border-2 transition-transform active:scale-90 ${
            valor === c ? "border-text" : "border-line"
          }`}
          style={{ background: c }}
        >
          {valor === c && <Check className="size-4 text-white mix-blend-difference" />}
        </button>
      ))}
    </div>
  );
}

function Estilos<K extends keyof AvatarConfig>({
  mapa, valor, base, campo, rosto, onEscolher,
}: {
  mapa: Record<string, { nome: string }>;
  valor: string;
  base: AvatarConfig;
  campo: K;
  rosto?: boolean;
  onEscolher: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {Object.entries(mapa).map(([chave, item]) => (
        <Opcao key={chave} ativo={valor === chave} rotulo={item.nome} onClick={() => onEscolher(chave)}>
          <AvatarPixel avatar={{ ...base, [campo]: chave }} tamanho={rosto || campo === "cabelo" ? 60 : 40} recorte={rosto || campo === "cabelo" ? "rosto" : "corpo"} />
        </Opcao>
      ))}
    </div>
  );
}

function Opcao({
  ativo, bloqueado, rotulo, preco, onClick, children,
}: {
  ativo: boolean;
  bloqueado?: boolean;
  rotulo: string;
  preco?: number;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={ativo}
      aria-disabled={bloqueado}
      className={`focus-ring relative flex flex-col items-center gap-1.5 rounded-xl border-2 p-2.5 transition-[transform,border-color] active:scale-95 ${
        ativo ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-line-strong"
      } ${bloqueado ? "cursor-not-allowed" : ""}`}
    >
      <div className={`grid min-h-14 w-full place-items-center rounded-lg bg-[var(--plate)] py-1 ${bloqueado ? "opacity-35 grayscale" : ""}`}>{children}</div>
      <span className="text-xs font-medium">{rotulo}</span>
      {bloqueado && (
        <span className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-md bg-gold-soft px-1.5 py-0.5 text-[10px] font-semibold text-gold">
          <Lock className="size-2.5" /> {preco}
        </span>
      )}
    </button>
  );
}
