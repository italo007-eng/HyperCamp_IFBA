import { H, MASCOTE_H, MASCOTE_W, W, montarPixels, pixelsMascote, type AvatarConfig, type Pixel } from "@/lib/avatar";

type Props = {
  avatar: AvatarConfig;
  tamanho?: number;
  /** "corpo" mostra o avatar inteiro; "rosto" recorta só a cabeça. */
  recorte?: "corpo" | "rosto";
  /** mostra o mascote ao lado (só no recorte "corpo") */
  comMascote?: boolean;
  className?: string;
  titulo?: string;
};

/** Junta pixels vizinhos da mesma cor numa linha só: bem menos elementos no SVG. */
function Pixels({ pixels }: { pixels: Pixel[] }) {
  const linhas: { x: number; y: number; w: number; cor: string }[] = [];
  for (const p of pixels) {
    const ult = linhas[linhas.length - 1];
    if (ult && ult.y === p.y && ult.cor === p.cor && ult.x + ult.w === p.x) ult.w++;
    else linhas.push({ x: p.x, y: p.y, w: 1, cor: p.cor });
  }
  return linhas.map((l) => <rect key={`${l.x}-${l.y}`} x={l.x} y={l.y} width={l.w + 0.02} height="1.02" fill={l.cor} />);
}

export function AvatarPixel({ avatar, tamanho = 160, recorte = "corpo", comMascote = true, className, titulo }: Props) {
  const rosto = recorte === "rosto";
  const viewBox = rosto ? "5 3 22 22" : `0 0 ${W} ${H}`;
  const altura = rosto ? tamanho : tamanho * (H / W);
  const svg = (
    <svg
      viewBox={viewBox}
      width={tamanho}
      height={altura}
      shapeRendering="crispEdges"
      className={rosto || !comMascote || avatar.mascote === "nenhum" ? className : undefined}
      role="img"
      aria-label={titulo ?? "Avatar"}
    >
      <Pixels pixels={montarPixels(avatar)} />
    </svg>
  );
  if (rosto || !comMascote || avatar.mascote === "nenhum") return svg;

  const px = tamanho / W;
  return (
    <span className={`relative inline-block ${className ?? ""}`} style={{ width: tamanho, height: altura }}>
      {svg}
      <svg
        viewBox={`-1 -1 ${MASCOTE_W + 2} ${MASCOTE_H + 2}`}
        width={(MASCOTE_W + 2) * px}
        height={(MASCOTE_H + 2) * px}
        shapeRendering="crispEdges"
        className="absolute"
        style={{ left: tamanho - 6 * px, bottom: 0 }}
        aria-hidden
      >
        <Pixels pixels={pixelsMascote(avatar.mascote)} />
      </svg>
    </span>
  );
}
