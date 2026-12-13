import { CENA_H, CENA_W, linhasCena } from "@/lib/cenas";

/** Fundo em pixel art que cobre o espaço do pai (como background-size: cover). */
export function Cena({ id, className, alinhar = "xMidYMax" }: { id: string; className?: string; alinhar?: string }) {
  return (
    <svg
      viewBox={`0 0 ${CENA_W} ${CENA_H}`}
      preserveAspectRatio={`${alinhar} slice`}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden
    >
      {linhasCena(id).map((l) => (
        <rect key={`${l.x}-${l.y}`} x={l.x} y={l.y} width={l.w + 0.02} height="1.02" fill={l.cor} />
      ))}
    </svg>
  );
}
