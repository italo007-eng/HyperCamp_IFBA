// Fundos em pixel art (64 x 40), desenhados por código.
// Cada cena usa um gerador pseudoaleatório com semente fixa: o desenho é sempre igual.

export const CENA_W = 64;
export const CENA_H = 40;

type Linha = { x: number; y: number; w: number; cor: string };

class Tela {
  g: string[][] = Array.from({ length: CENA_H }, () => Array<string>(CENA_W).fill("#000"));
  private s: number;
  constructor(semente: number) {
    this.s = semente;
  }
  rnd() {
    // mulberry32
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(a: number, b: number) {
    return a + Math.floor(this.rnd() * (b - a + 1));
  }
  p(x: number, y: number, c: string) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && x < CENA_W && y >= 0 && y < CENA_H) this.g[y][x] = c;
  }
  r(x0: number, y0: number, x1: number, y1: number, c: string) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.p(x, y, c);
  }
  /** faixas horizontais de cor (céu em degradê pixelado) */
  faixas(cores: string[], y0 = 0, y1 = CENA_H - 1) {
    const altura = (y1 - y0 + 1) / cores.length;
    for (let y = y0; y <= y1; y++) {
      const i = Math.min(cores.length - 1, Math.floor((y - y0) / altura));
      // pontilhado na transição
      const borda = (y - y0) % altura < 1 && i > 0;
      for (let x = 0; x < CENA_W; x++) this.p(x, y, borda && (x + y) % 2 ? cores[i - 1] : cores[i]);
    }
  }
  circulo(cx: number, cy: number, raio: number, c: string) {
    for (let y = -raio; y <= raio; y++) for (let x = -raio; x <= raio; x++) if (x * x + y * y <= raio * raio + raio * 0.6) this.p(cx + x, cy + y, c);
  }
  estrelas(n: number, yMax: number, cores = ["#ffffff", "#c9d4ff", "#fff3c4"]) {
    for (let i = 0; i < n; i++) this.p(this.int(0, CENA_W - 1), this.int(0, yMax), cores[this.int(0, cores.length - 1)]);
  }
  /** morros: altura varia suavemente */
  morros(base: number, amp: number, cor: string, freq = 0.15, fase = 0) {
    for (let x = 0; x < CENA_W; x++) {
      const h = Math.round(base - amp * (0.5 + 0.5 * Math.sin(x * freq + fase)) - amp * 0.3 * Math.sin(x * freq * 2.3 + fase * 2));
      this.r(x, h, x, CENA_H - 1, cor);
    }
  }
  linhas(): Linha[] {
    const out: Linha[] = [];
    this.g.forEach((linha, y) => {
      let x = 0;
      while (x < CENA_W) {
        const cor = linha[x];
        let w = 1;
        while (x + w < CENA_W && linha[x + w] === cor) w++;
        out.push({ x, y, w, cor });
        x += w;
      }
    });
    return out;
  }
}

function arvore(t: Tela, x: number, chao: number, folha: string, folhaE: string, tronco = "#6b3f24") {
  t.r(x, chao - 7, x + 1, chao, tronco);
  t.circulo(x + 1, chao - 11, 5, folha);
  t.circulo(x + 2, chao - 10, 3, folhaE);
  t.circulo(x - 1, chao - 13, 2, folhaE);
}

function mandacaru(t: Tela, x: number, chao: number, alt: number, cor: string) {
  t.r(x, chao - alt, x + 1, chao, cor);
  t.r(x - 3, chao - alt + 4, x - 2, chao - alt + 8, cor);
  t.r(x - 3, chao - alt + 8, x - 1, chao - alt + 9, cor);
  t.r(x + 3, chao - alt + 2, x + 4, chao - alt + 7, cor);
  t.r(x + 2, chao - alt + 7, x + 4, chao - alt + 8, cor);
}

const DESENHOS: Record<string, (t: Tela) => void> = {
  noite(t) {
    t.faixas(["#141834", "#1b2042", "#232a52", "#2c3462", "#3a4266"], 0, 31);
    t.estrelas(40, 24);
    t.circulo(51, 8, 4, "#f4efd0");
    t.circulo(53, 7, 3, "#232a52");
    t.morros(30, 5, "#1f2444", 0.12, 1);
    t.morros(34, 3, "#181c36", 0.2, 3);
    for (let i = 0; i < 6; i++) t.p(t.int(2, 60), t.int(33, 38), "#e8d36a");
  },
  campus(t) {
    t.faixas(["#6fc3f7", "#86cff9", "#a2dcfb", "#c3e9fc"], 0, 31);
    for (const [cx, cy] of [[10, 6], [44, 4], [58, 10]]) {
      t.r(cx - 4, cy, cx + 4, cy + 1, "#ffffff");
      t.r(cx - 2, cy - 1, cx + 2, cy - 1, "#ffffff");
      t.r(cx - 3, cy + 2, cx + 3, cy + 2, "#e1f3fd");
    }
    // prédio do campus
    t.r(4, 14, 38, 31, "#ece7dc");
    t.r(4, 12, 38, 13, "#2f9e5b");
    t.r(4, 14, 38, 14, "#d64545");
    t.r(36, 15, 38, 31, "#d2cbbd");
    for (let y = 17; y <= 27; y += 5) for (let x = 7; x <= 33; x += 5) { t.r(x, y, x + 2, y + 2, "#5b9cff"); t.p(x, y, "#a7cdff"); }
    t.r(18, 26, 22, 31, "#6b3f24");
    t.r(20, 26, 20, 31, "#4e2e19");
    // placa
    t.r(9, 9, 22, 11, "#2f9e5b");
    for (let x = 10; x <= 21; x += 2) t.p(x, 10, "#ffffff");
    t.r(0, 32, 63, 34, "#5cb85c");
    t.r(0, 35, 63, 39, "#d9c7a0");
    for (let x = 0; x < 64; x += 3) t.p(x, 32, "#7fd27f");
    arvore(t, 49, 31, "#3f9b5a", "#2f7d47");
    arvore(t, 58, 31, "#4cae63", "#3f9b5a");
  },
  biblioteca(t) {
    t.r(0, 0, 63, 39, "#4a3226");
    const cores = ["#d64545", "#2d6cdf", "#2f9e5b", "#f2c14e", "#7b5cd6", "#e9e6df", "#f28b30", "#2a7f84", "#8b5a2b"];
    for (const y0 of [3, 12, 21]) {
      t.r(0, y0 + 8, 63, y0 + 8, "#2b1a12");
      let x = 1;
      while (x < 63) {
        const w = t.int(1, 2), h = t.int(5, 7), cor = cores[t.int(0, cores.length - 1)];
        if (t.rnd() < 0.12) { x += 2; continue; }
        t.r(x, y0 + 8 - h, x + w - 1, y0 + 7, cor);
        t.p(x, y0 + 8 - h + 1, "#f4efe2");
        x += w + (t.rnd() < 0.2 ? 1 : 0);
      }
    }
    t.r(0, 30, 63, 39, "#6b4430");
    for (let x = 0; x < 64; x += 8) t.r(x, 30, x, 39, "#5a3826");
    // mesa e luminária
    t.r(36, 31, 60, 32, "#8b5a2b");
    t.r(38, 33, 39, 39, "#6b3f24"); t.r(57, 33, 58, 39, "#6b3f24");
    t.r(52, 27, 53, 30, "#2f9e5b"); t.r(50, 25, 55, 26, "#2f9e5b"); t.r(50, 27, 55, 27, "#fff3b0");
    t.r(42, 29, 47, 30, "#f4efe2"); t.r(44, 29, 44, 30, "#c9c3b1");
  },
  sala(t) {
    t.r(0, 0, 63, 27, "#e8dcc0");
    t.r(0, 28, 63, 39, "#b89a6a");
    for (let x = 0; x < 64; x += 6) t.r(x, 28, x, 39, "#a3865a");
    t.r(8, 4, 55, 21, "#8b5a2b");
    t.r(9, 5, 54, 20, "#2f5d46");
    t.r(9, 21, 54, 21, "#6b3f24");
    const giz = "#e8efe9";
    // "f(x) = x²" e uma parábola
    t.r(12, 8, 12, 12, giz); t.r(13, 8, 14, 8, giz); t.r(13, 10, 13, 10, giz);
    t.p(16, 9, giz); t.p(17, 10, giz); t.p(16, 11, giz); t.p(18, 9, giz); t.p(18, 11, giz);
    t.r(20, 9, 22, 9, giz); t.r(20, 11, 22, 11, giz);
    t.p(24, 9, giz); t.p(26, 9, giz); t.p(25, 10, giz); t.p(24, 11, giz); t.p(26, 11, giz); t.p(27, 8, giz);
    for (let x = -6; x <= 6; x++) t.p(44 + x, 18 - Math.round((x * x) / 4), giz);
    t.r(36, 18, 52, 18, "#9fb8a8"); t.r(44, 7, 44, 19, "#9fb8a8");
    t.r(12, 15, 30, 15, "#9fb8a8"); t.r(12, 17, 26, 17, "#9fb8a8");
    t.r(48, 21, 50, 21, "#f4efe2");
    // carteiras
    for (const x of [4, 24, 44]) {
      t.r(x, 31, x + 14, 32, "#c98a4b");
      t.r(x + 1, 33, x + 1, 39, "#5a3826"); t.r(x + 13, 33, x + 13, 39, "#5a3826");
    }
    t.r(58, 6, 61, 10, "#ffffff"); t.p(60, 8, "#1f2430"); t.p(59, 7, "#1f2430");
  },
  laboratorio(t) {
    t.r(0, 0, 63, 39, "#dfe8ec");
    for (let y = 0; y < 28; y += 5) t.r(0, y, 63, y, "#c9d6dc");
    for (let y = 0; y < 28; y += 5) for (let x = (y / 5) % 2 ? 0 : 4; x < 64; x += 8) t.r(x, y, x, y + 4, "#c9d6dc");
    // prateleira
    t.r(4, 11, 30, 11, "#6b7487");
    const vidros: [number, string][] = [[6, "#5ad18a"], [11, "#5b9cff"], [16, "#f06262"], [21, "#f2c14e"], [26, "#b06bff"]];
    for (const [x, c] of vidros) { t.r(x, 6, x + 2, 10, "#eef8ff"); t.r(x, 8, x + 2, 10, c); t.p(x + 1, 5, "#9aa6b8"); }
    // bancada
    t.r(0, 27, 63, 29, "#3a3d4a");
    t.r(0, 30, 63, 39, "#9aa6b8");
    for (let x = 4; x < 64; x += 16) t.r(x, 30, x + 10, 37, "#8a95a8");
    // vidrarias
    t.r(38, 21, 41, 26, "#eef8ff"); t.r(38, 23, 41, 26, "#5ad18a"); t.r(39, 18, 40, 20, "#eef8ff");
    t.p(39, 16, "#b6f5cf"); t.p(40, 14, "#b6f5cf"); t.p(39, 12, "#b6f5cf");
    t.r(46, 24, 51, 26, "#eef8ff"); t.r(47, 22, 50, 23, "#eef8ff"); t.r(46, 25, 51, 26, "#5b9cff");
    t.r(55, 15, 56, 26, "#3a3d4a"); t.r(53, 15, 58, 16, "#3a3d4a"); t.r(53, 25, 58, 26, "#3a3d4a"); t.circulo(56, 19, 1, "#2d6cdf");
    t.r(8, 18, 22, 26, "#2b2d3a"); t.r(9, 19, 21, 24, "#22e4ff"); t.r(14, 25, 16, 26, "#6b7487");
    for (let x = 10; x <= 20; x++) t.p(x, 22 - Math.round(Math.sin(x * 0.8) * 2), "#0b7a8a");
  },
  caatinga(t) {
    t.faixas(["#5c2a55", "#8c3558", "#c24a4f", "#f2643a", "#ff9a4d", "#ffcf6b"], 0, 28);
    t.circulo(32, 28, 7, "#ffe08a");
    t.circulo(32, 28, 5, "#fff2b8");
    t.estrelas(6, 6, ["#ffd9e8"]);
    t.morros(29, 3, "#7a3b45", 0.1, 2);
    t.r(0, 30, 63, 39, "#9a6233");
    t.r(0, 30, 63, 31, "#b5733a");
    for (let i = 0; i < 30; i++) t.p(t.int(0, 63), t.int(32, 39), "#7a4a2a");
    mandacaru(t, 10, 33, 17, "#2b3424");
    mandacaru(t, 50, 34, 13, "#2b3424");
    mandacaru(t, 58, 32, 9, "#3a4530");
    t.r(24, 33, 30, 35, "#6b4a3a"); t.r(25, 32, 29, 32, "#7d5847");
    t.r(38, 35, 41, 36, "#6b4a3a");
  },
  litoral(t) {
    t.faixas(["#58b9f2", "#7fcbf7", "#a6dcfa", "#cdecfb"], 0, 20);
    t.circulo(50, 7, 4, "#fff2b8");
    t.r(0, 21, 63, 29, "#1f7fbf");
    t.r(0, 21, 63, 22, "#2f95d1");
    t.r(0, 26, 63, 29, "#2a9ad6");
    for (let i = 0; i < 18; i++) { const x = t.int(0, 60), y = t.int(22, 28); t.r(x, y, x + 2, y, "#bfe7ff"); }
    t.r(0, 30, 63, 30, "#f4f8ff");
    t.r(0, 31, 63, 39, "#f2d9a0");
    for (let i = 0; i < 25; i++) t.p(t.int(0, 63), t.int(32, 39), "#dcbf82");
    // coqueiro
    for (let y = 12; y <= 37; y++) t.r(12 + Math.round((37 - y) * 0.25), y, 13 + Math.round((37 - y) * 0.25), y, y % 3 ? "#8b5a2b" : "#6b3f24");
    const topo = [18, 12];
    for (const [dx, dy] of [[-7, 3], [7, 3], [-5, -2], [5, -2], [0, -4]]) {
      for (let i = 0; i <= 6; i++) t.p(topo[0] + Math.round((dx * i) / 6), topo[1] + Math.round((dy * i) / 6 + (i * i) / 12), "#2f9e5b");
      for (let i = 1; i <= 6; i++) t.p(topo[0] + Math.round((dx * i) / 6), topo[1] + 1 + Math.round((dy * i) / 6 + (i * i) / 12), "#3fb36a");
    }
    t.circulo(17, 13, 1, "#6b3f24");
    // barco
    t.r(40, 24, 47, 25, "#e9e6df"); t.r(41, 26, 46, 26, "#d64545"); t.r(43, 17, 43, 23, "#5a3826"); t.r(44, 18, 46, 22, "#f4efe2");
  },
  chapada(t) {
    t.faixas(["#2b2f5e", "#4a3f73", "#8a5a85", "#d97f8a", "#f5a98a", "#ffd1a1"], 0, 26);
    t.estrelas(10, 8);
    const mesa = (x0: number, x1: number, topo: number, base: number, cor: string, luz: string) => {
      for (let y = topo; y <= base; y++) {
        const k = Math.round(((y - topo) / (base - topo)) * 3);
        t.r(x0 - k, y, x1 + k, y, cor);
      }
      t.r(x0, topo, x1, topo, luz);
      for (let y = topo + 2; y <= base; y += 3) t.r(x0 - 1, y, x0 + 2, y, luz);
    };
    mesa(2, 26, 12, 30, "#8a4a5a", "#b8677a");
    mesa(36, 60, 15, 30, "#7a3f55", "#a85a70");
    mesa(20, 40, 20, 32, "#5a344a", "#7d4a64");
    t.r(0, 31, 63, 39, "#4a6b3a");
    t.r(0, 31, 63, 32, "#5f8a48");
    for (let i = 0; i < 30; i++) t.p(t.int(0, 63), t.int(33, 39), "#3a5a2e");
    for (const x of [6, 14, 52, 59]) { t.r(x, 30, x, 33, "#3a5a2e"); t.circulo(x, 29, 2, "#4f7a3d"); }
  },
  saojoao(t) {
    t.faixas(["#0c1430", "#101a3a", "#16224a", "#1d2c5a"], 0, 30);
    t.estrelas(24, 20);
    t.circulo(42, 19, 2, "#fff2b8");
    const cores = ["#d64545", "#f2c14e", "#2d6cdf", "#2f9e5b", "#f28b30", "#e36f9a"];
    for (const [y0, fase] of [[3, 0], [10, 2]]) {
      for (let x = 0; x < 64; x++) t.p(x, y0 + Math.round(2 * Math.sin((x + fase) / 10)), "#e9e6df");
      for (let x = 2 + fase; x < 62; x += 5) {
        const y = y0 + Math.round(2 * Math.sin((x + fase) / 10)) + 1, c = cores[(x + fase) % cores.length];
        t.r(x, y, x + 2, y, c); t.r(x, y + 1, x + 2, y + 1, c); t.p(x + 1, y + 2, c);
      }
    }
    t.r(0, 31, 63, 39, "#4a2e1e");
    t.r(0, 31, 63, 31, "#5e3a26");
    // fogueira
    t.r(26, 35, 37, 36, "#6b3f24"); t.r(28, 34, 35, 34, "#8b5a2b");
    t.circulo(31, 30, 4, "#f2643a"); t.circulo(31, 31, 3, "#ff9a4d"); t.circulo(31, 32, 1, "#ffe08a");
    t.p(31, 24, "#f2643a"); t.p(30, 25, "#f2643a"); t.p(33, 25, "#ff9a4d");
    for (let i = 0; i < 8; i++) t.p(t.int(24, 39), t.int(16, 23), "#ffcf6b");
    // casinhas
    for (const x of [4, 48]) { t.r(x, 23, x + 10, 30, "#e8dcc0"); for (let i = 0; i <= 6; i++) t.r(x - 1 + i, 22 - i, x + 11 - i, 22 - i, "#b2462e"); t.r(x + 4, 26, x + 6, 30, "#6b3f24"); t.r(x + 8, 25, x + 9, 26, "#f2c14e"); }
  },
  espaco(t) {
    t.r(0, 0, 63, 39, "#0b0716");
    for (let i = 0; i < 40; i++) { const x = t.int(0, 63), y = t.int(0, 39); t.p(x, y, t.rnd() < 0.5 ? "#1d1238" : "#25124a"); t.p(x + 1, y, "#1a1030"); }
    t.estrelas(60, 39, ["#ffffff", "#9ad8ff", "#ffd1f0", "#fff3c4"]);
    t.circulo(44, 20, 8, "#d97f4a");
    t.circulo(42, 18, 6, "#ef9a5a");
    t.r(36, 19, 50, 19, "#ffd1a1");
    for (let x = 30; x <= 58; x++) { const y = 21 + Math.round((x - 44) * 0.18); if (x < 36 || x > 52) t.p(x, y, "#f4d6ff"); else if (Math.abs(x - 44) > 6) t.p(x, y, "#c9a8e8"); }
    t.circulo(13, 30, 4, "#5b9cff");
    t.r(11, 28, 13, 29, "#3fd08a"); t.p(15, 31, "#3fd08a");
    t.circulo(20, 8, 1, "#e9e6df");
    // cometa
    for (let i = 0; i < 7; i++) t.p(56 - i, 4 + Math.round(i / 2), i ? "#9ad8ff" : "#ffffff");
  },
};

const cache = new Map<string, Linha[]>();

export function linhasCena(id: string): Linha[] {
  const desenho = DESENHOS[id] ?? DESENHOS.noite;
  const chave = id in DESENHOS ? id : "noite";
  let l = cache.get(chave);
  if (!l) {
    const t = new Tela([...chave].reduce((s, c) => s * 31 + c.charCodeAt(0), 7));
    desenho(t);
    l = t.linhas();
    cache.set(chave, l);
  }
  return l;
}

export const CENAS = Object.keys(DESENHOS);
