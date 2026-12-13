// Efeitos de partículas comprados na loja. Só CSS: não pesa e respeita "reduzir movimento".

const SPRITES: Record<string, { arte: string[]; cores: Record<string, string> }> = {
  brilho: { arte: ["..#..", "..#..", "##+##", "..#..", "..#.."], cores: { "#": "var(--gold)", "+": "#ffffff" } },
  coracao: { arte: [".##.##.", "#+#####", "#######", ".#####.", "..###..", "...#..."], cores: { "#": "#ff5d8f", "+": "#ffd1df" } },
  nota: { arte: ["...###", "...#.#", "...#.#", "...#..", ".###..", "####..", ".##..."], cores: { "#": "var(--accent)" } },
  folha: { arte: ["...##", "..###", ".###.", "###..", "#+..."], cores: { "#": "#86cf5e", "+": "#5a8a3a" } },
  folha2: { arte: ["...##", "..###", ".###.", "###..", "#+..."], cores: { "#": "#e8a33a", "+": "#a86a1f" } },
};

function Sprite({ nome, px }: { nome: string; px: number }) {
  const s = SPRITES[nome];
  const w = s.arte[0].length, h = s.arte.length;
  return (
    <svg width={w * px} height={h * px} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden>
      {s.arte.flatMap((l, y) => [...l].map((c, x) => (c !== "." ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={s.cores[c]} /> : null)))}
    </svg>
  );
}

// posições "aleatórias" fixas para não mudar a cada renderização
const pseudo = (i: number, k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;

export function Efeito({ tipo, contido = false, quantidade }: { tipo: string; contido?: boolean; quantidade?: number }) {
  if (!tipo || tipo === "nenhum") return null;
  const n = quantidade ?? (contido ? 7 : 14);
  const px = contido ? 2 : 3;
  const itens = Array.from({ length: n }, (_, i) => {
    const x = pseudo(i, 1) * 96 + 2;
    const y = pseudo(i, 2) * 90 + 5;
    const dur = 7 + pseudo(i, 3) * 7;
    const atraso = -pseudo(i, 4) * dur;
    const deriva = `${Math.round((pseudo(i, 5) - 0.5) * 60)}px`;
    let classe = "sobe", conteudo: React.ReactNode, estilo: React.CSSProperties = { left: `${x}%` };
    switch (tipo) {
      case "brilhos":
        classe = "pisca";
        estilo = { left: `${x}%`, top: `${y}%` };
        conteudo = <Sprite nome="brilho" px={px} />;
        break;
      case "coracoes":
        estilo.bottom = "-24px";
        conteudo = <Sprite nome="coracao" px={px} />;
        break;
      case "notas":
        estilo.bottom = "-24px";
        conteudo = <Sprite nome="nota" px={px} />;
        break;
      case "folhas":
        classe = "cai";
        estilo.top = "-24px";
        conteudo = <Sprite nome={i % 2 ? "folha" : "folha2"} px={px} />;
        break;
      case "binario":
        classe = "cai";
        estilo.top = "-24px";
        conteudo = <span className="font-pixel text-sm font-bold text-accent opacity-60">{i % 3 ? "1" : "0"}</span>;
        break;
      default:
        return null;
    }
    return (
      <span
        key={i}
        className={`particula ${classe}`}
        style={{ ...estilo, ["--y" as string]: `${y}%`, ["--dur" as string]: `${tipo === "brilhos" ? dur / 3 : dur}s`, ["--atraso" as string]: `${atraso}s`, ["--deriva" as string]: deriva }}
      >
        {conteudo}
      </span>
    );
  });
  return (
    <div className={`pointer-events-none overflow-hidden ${contido ? "absolute inset-0" : "fixed inset-0 z-0"}`} aria-hidden>
      {itens}
    </div>
  );
}
