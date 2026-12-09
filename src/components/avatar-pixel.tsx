import { FUNDOS, GRID_H, GRID_W, montarPixels, type AvatarConfig } from "@/lib/avatar";

type Props = {
  avatar: AvatarConfig;
  tamanho?: number;
  comFundo?: boolean;
  /** "corpo" mostra o avatar inteiro; "rosto" recorta só a cabeça. */
  recorte?: "corpo" | "rosto";
  className?: string;
  titulo?: string;
};

export function AvatarPixel({ avatar, tamanho = 160, comFundo = false, recorte = "corpo", className, titulo }: Props) {
  const pixels = montarPixels(avatar);
  const viewBox = recorte === "rosto" ? "1 0 14 12" : `0 0 ${GRID_W} ${GRID_H}`;
  const altura = recorte === "rosto" ? tamanho * (12 / 14) : tamanho * (GRID_H / GRID_W);
  return (
    <svg
      viewBox={viewBox}
      width={tamanho}
      height={altura}
      shapeRendering="crispEdges"
      className={className}
      role="img"
      aria-label={titulo ?? "Avatar"}
    >
      {comFundo && <rect x="0" y="0" width={GRID_W} height={GRID_H} fill={FUNDOS[avatar.fundo].cor} />}
      {pixels.map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="1.02" height="1.02" fill={p.cor} />
      ))}
    </svg>
  );
}
