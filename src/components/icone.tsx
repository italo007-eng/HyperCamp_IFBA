import { Bell, CalendarDays, Gamepad2, GraduationCap, MessagesSquare, Newspaper, ShoppingBag, Sparkles, Star, Swords, type LucideIcon } from "lucide-react";

// Ícones do app em dois estilos: linhas (lucide) e pixel art (12 x 12).
// Os dois são renderizados; o CSS mostra um ou outro conforme data-icones no <html>.
// "#" = cor cheia, "+" = cor clara.

const PIXEL: Record<string, string[]> = {
  suap: ["............", "............", ".....##.....", "...######...", ".##########.", "...######.#.", "...######.#.", "...+####+.#.", "....+##+..##", "..........##", "............", "............"],
  noticias: ["............", ".##########.", ".#++++++++#.", ".#+###++++#.", ".#+###+##+#.", ".#+###++++#.", ".#++++++++#.", ".#+######+#.", ".#++++++++#.", ".#+######+#.", ".##########.", "............"],
  class: ["......#.....", "......#.....", ".....###....", "..#########.", ".....###....", "......#.....", "......#..#..", "..#.....###.", ".###.....#..", "..#.........", "............", "............"],
  jogosEsi: ["............", ".##########.", "#.########.#", "#.########.#", ".#.######.#.", "...######...", "....####....", ".....##.....", ".....##.....", "....####....", "...######...", "............"],
  pontos: ["............", ".....##.....", ".....##.....", "....####....", "############", ".##########.", "..########..", "...######...", "..###..###..", "..##....##..", ".##......##.", "............"],
  avisos: ["............", ".....##.....", "....####....", "...######...", "...######...", "...######...", "..########..", "..########..", ".##########.", "............", ".....##.....", "............"],
  chat: ["............", "..########..", ".##########.", "############", "###+##+##+##", "############", ".##########.", "..########..", "..##........", ".##.........", "............", "............"],
  jogosAlu: ["............", "............", "..########..", ".##########.", "##.#####.###", "#...###.#.##", "##.#####.###", "############", "####....####", ".##......##.", "............", "............"],
  agenda: ["............", "..#......#..", ".##########.", ".##########.", ".#++++++++#.", ".#+#+#+#++#.", ".#++++++++#.", ".#+#+#+#++#.", ".#++++++++#.", ".##########.", "............", "............"],
  loja: ["............", "....####....", "...#....#...", "...#....#...", ".##########.", ".##########.", ".##+####+##.", ".##########.", ".##########.", ".##########.", "..########..", "............"],
};

const LINHAS: Record<string, LucideIcon> = {
  suap: GraduationCap, noticias: Newspaper, class: Sparkles, jogosEsi: Swords, pontos: Star,
  avisos: Bell, chat: MessagesSquare, jogosAlu: Gamepad2, agenda: CalendarDays, loja: ShoppingBag,
};

export type NomeIcone = keyof typeof PIXEL;

function IconePixel({ nome, className, sempre }: { nome: NomeIcone; className?: string; sempre?: boolean }) {
  const rects: React.ReactNode[] = [];
  PIXEL[nome].forEach((linha, y) => {
    let x = 0;
    while (x < 12) {
      const ch = linha[x];
      let w = 1;
      while (x + w < 12 && linha[x + w] === ch) w++;
      if (ch !== ".") rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={w} height="1" fill="currentColor" opacity={ch === "+" ? 0.4 : 1} />);
      x += w;
    }
  });
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`${sempre ? "" : "ico-pixel"} ${className ?? ""}`} aria-hidden>
      {rects}
    </svg>
  );
}

export function Icone({ nome, className, preenchido }: { nome: NomeIcone; className?: string; preenchido?: boolean }) {
  const L = LINHAS[nome];
  return (
    <>
      <L className={`ico-linha ${preenchido ? "fill-current" : ""} ${className ?? ""}`} aria-hidden />
      <IconePixel nome={nome} className={className} />
    </>
  );
}

/** Prévia lado a lado, usada na loja. */
export function AmostraIcones({ estilo, nomes = ["suap", "noticias", "chat", "loja"] }: { estilo: "linhas" | "pixel"; nomes?: NomeIcone[] }) {
  return (
    <span className="flex gap-2">
      {nomes.map((n) => {
        if (estilo === "pixel") return <IconePixel key={n} nome={n} className="size-5" sempre />;
        const L = LINHAS[n];
        return <L key={n} className="size-5" aria-hidden />;
      })}
    </span>
  );
}
