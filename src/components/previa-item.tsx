import { Star } from "lucide-react";
import { AvatarPixel } from "@/components/avatar-pixel";
import { Cena } from "@/components/cena";
import { Efeito } from "@/components/efeito";
import { AmostraIcones } from "@/components/icone";
import { MASCOTE_H, MASCOTE_W, pixelsMascote, type AvatarConfig } from "@/lib/avatar";
import type { ItemCatalogo } from "@/lib/catalogo";
import { varsTema, type VisualConfig } from "@/lib/visual";

const FONTES: Record<string, string> = {
  pixelify: "var(--fonte-pixelify)",
  silkscreen: "var(--fonte-silkscreen)",
  vt323: "var(--fonte-vt323)",
  press: "var(--fonte-press)",
};
const AJUSTE_FONTE: Record<string, number | undefined> = { vt323: 0.56, press: 0.4 };

export function MascotePixel({ id, tamanho = 56 }: { id: string; tamanho?: number }) {
  const px = pixelsMascote(id);
  return (
    <svg viewBox={`-1 -1 ${MASCOTE_W + 2} ${MASCOTE_H + 2}`} width={tamanho} height={(tamanho * (MASCOTE_H + 2)) / (MASCOTE_W + 2)} shapeRendering="crispEdges" aria-hidden>
      {px.map((p) => <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1.02" height="1.02" fill={p.cor} />)}
    </svg>
  );
}

/** Miniatura de um tema: um "celular" com as cores dele. */
export function MiniTema({ tema, grande }: { tema: string; grande?: boolean }) {
  return (
    <div
      style={varsTema(tema) as React.CSSProperties}
      className={`flex w-full flex-col gap-1.5 rounded-lg border-2 border-[var(--line)] bg-[var(--bg)] p-2 ${grande ? "h-44 gap-2.5 p-3" : "h-full"}`}
    >
      <div className="flex items-center gap-1.5">
        <span className="h-2 flex-1 rounded-full bg-[var(--surface-3)]" />
        <span className={`flex items-center gap-0.5 rounded-full bg-[var(--gold-soft)] px-1.5 font-bold text-[var(--gold)] ${grande ? "text-xs" : "text-[9px]"}`}>
          <Star className="size-2 fill-current" />99
        </span>
      </div>
      <div className="flex flex-1 gap-1.5">
        <div className="flex flex-1 flex-col gap-1 rounded-md border border-[var(--line)] bg-[var(--surface)] p-1.5">
          <span className="h-1.5 w-3/4 rounded-full bg-[var(--text)]" />
          <span className="h-1.5 w-1/2 rounded-full bg-[var(--muted)]" />
          {grande && <span className="h-1.5 w-2/3 rounded-full bg-[var(--faint)]" />}
        </div>
        <div className="flex w-1/4 flex-col items-center justify-around rounded-md bg-[var(--surface)]">
          <span className="size-2 rotate-45 rounded-[2px] bg-[var(--info)]" />
          <span className="size-2 rotate-45 rounded-[2px] bg-[var(--accent)]" />
          <span className="size-2 rotate-45 rounded-[2px] bg-[var(--gold)]" />
        </div>
      </div>
      <span className={`grid place-items-center rounded-md bg-[var(--accent)] font-bold text-[var(--accent-ink)] ${grande ? "h-8 text-xs" : "h-3.5 text-[8px]"}`}>
        {grande ? "Botão principal" : ""}
      </span>
    </div>
  );
}

/** Prévia de qualquer item do catálogo, já "vestido" no avatar da pessoa. */
export function PreviaItem({ item, avatar, visual, grande = false }: { item: ItemCatalogo; avatar: AvatarConfig; visual: VisualConfig; grande?: boolean }) {
  const altura = grande ? "h-52" : "h-24";
  const cena = (id: string, conteudo: React.ReactNode, extra?: React.ReactNode) => (
    <div className={`relative w-full overflow-hidden rounded-lg ${altura}`}>
      <Cena id={id} className="absolute inset-0 size-full" />
      {extra}
      <div className="absolute inset-x-0 bottom-1 flex justify-center">{conteudo}</div>
    </div>
  );

  switch (item.categoria) {
    case "fundo":
      return cena(item.valor, <AvatarPixel avatar={avatar} tamanho={grande ? 96 : 40} comMascote={false} />);
    case "efeito":
      return cena(visual.fundo, <AvatarPixel avatar={avatar} tamanho={grande ? 96 : 40} comMascote={false} />, <Efeito tipo={item.valor} contido quantidade={grande ? 12 : 6} />);
    case "tema":
      return <div className={`w-full ${altura}`}><MiniTema tema={item.valor} grande={grande} /></div>;
    case "botoes":
      return (
        <div className={`grid w-full place-items-center rounded-lg bg-[var(--surface-2)] ${altura}`}>
          <span data-estilo={item.valor} className={`btn-pixel pointer-events-none flex items-center rounded-xl px-4 font-semibold ${grande ? "h-12 text-base" : "h-9 text-xs"}`}>
            Jogos.Esi
          </span>
        </div>
      );
    case "icones":
      return (
        <div className={`grid w-full place-items-center rounded-lg bg-[var(--surface-2)] text-accent ${altura} ${grande ? "[&_svg]:size-8" : ""}`}>
          <AmostraIcones estilo={item.valor === "pixel" ? "pixel" : "linhas"} />
        </div>
      );
    case "fonte":
      return (
        <div className={`grid w-full place-items-center rounded-lg bg-[var(--surface-2)] px-2 text-center ${altura}`}>
          <span style={{ fontFamily: FONTES[item.valor], fontSizeAdjust: AJUSTE_FONTE[item.valor] }} className={`font-bold leading-tight ${grande ? "text-3xl" : "text-base"}`}>
            Hyper<span className="text-accent">Camp</span>
            {grande && <span className="mt-2 block text-base font-normal text-muted">Aa Bb Cc 0123 ★</span>}
          </span>
        </div>
      );
    case "mascote":
      return cena(visual.fundo, item.valor === "nenhum" ? <AvatarPixel avatar={{ ...avatar, mascote: "nenhum" }} tamanho={grande ? 96 : 40} comMascote={false} /> : <MascotePixel id={item.valor} tamanho={grande ? 112 : 52} />);
    default: {
      const vestido = { ...avatar, [item.categoria]: item.valor } as AvatarConfig;
      const rosto = item.categoria === "cabeca" || item.categoria === "rosto";
      return cena(
        visual.fundo,
        <AvatarPixel avatar={vestido} tamanho={grande ? (rosto ? 150 : 110) : rosto ? 64 : 44} recorte={rosto ? "rosto" : "corpo"} comMascote={false} />,
      );
    }
  }
}
