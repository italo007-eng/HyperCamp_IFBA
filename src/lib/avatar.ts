// Avatar 2D em pixel art: grade 16x24 montada em camadas.
// Cada camada é uma lista de linhas; cada caractere é uma "tinta":
//   "." transparente, "O" contorno, "S" pele, "H" cabelo, "T" roupa,
//   "t" sombra da roupa, "I" detalhe claro, "P" calça, "B" sapato,
//   "E" olho, "M" boca, "C" acessório, "G" armação, "W" branco.

export const GRID_W = 16;
export const GRID_H = 24;

export type AvatarConfig = {
  pele: string;
  cabelo: string;
  corCabelo: string;
  olhos: string;
  boca: string;
  roupa: string;
  corRoupa: string;
  calca: string;
  corCalca: string;
  corSapato: string;
  acessorio: string;
  corAcessorio: string;
  fundo: string;
};

export const PELES = ["#f9d7b9", "#eebd94", "#d39a6e", "#a8704a", "#7c4c2e", "#4e2e1b"];
export const CORES_CABELO = ["#1d1b22", "#4a2f1d", "#8a5a2b", "#e3b85c", "#b2462e", "#3d6fd6", "#d65fa5", "#e8e6e1", "#3f9b5a"];
export const CORES_ROUPA = ["#2f9e5b", "#2d6cdf", "#d64545", "#f2b134", "#7b5cd6", "#1f2430", "#e9e6df", "#e36f9a", "#17a2b8"];
export const CORES_CALCA = ["#2b3a67", "#1f2430", "#5a4632", "#6b7280", "#3f6b4a", "#9a3b3b"];
export const CORES_SAPATO = ["#1f2430", "#e9e6df", "#b2462e", "#2d6cdf", "#f2b134"];
export const CORES_ACESSORIO = ["#d64545", "#2d6cdf", "#2f9e5b", "#f2b134", "#1f2430", "#7b5cd6"];

const CONTORNO = "#151722";

const CORPO = [
  "................",
  "................",
  "....OOOOOOOO....",
  "...OSSSSSSSSO...",
  "...OSSSSSSSSO...",
  "..OSSSSSSSSSSO..",
  "..OSSSSSSSSSSO..",
  "...OSSSSSSSSO...",
  "...OSSSSSSSSO...",
  "....OSSSSSSO....",
  ".....OOOOOO.....",
  "......OSSO......",
  "....OOOSSOOO....",
  "...OTTTTTTTTO...",
  "..OTTTTTTTTTTO..",
  ".OTTOTTTTTTOTTO.",
  ".OTTOTTTTTTOTTO.",
  ".OTTOTTTTTTOTTO.",
  ".OSSOTTTTTTOSSO.",
  "....OPPPPPPO....",
  "....OPPOOPPO....",
  "....OPPOOPPO....",
  "....OPPOOPPO....",
  "...OBBBOOBBBO...",
];

type Camada = Record<number, string>;

export const CABELOS: Record<string, { nome: string; camada: Camada }> = {
  curto: {
    nome: "Curto",
    camada: {
      1: "....OOOOOOOO....",
      2: "...OHHHHHHHHO...",
      3: "..OHHHHHHHHHHO..",
      4: "..OHH......HHO..",
      5: "..OH........HO..",
    },
  },
  espetado: {
    nome: "Espetado",
    camada: {
      0: "...O..O..O..O...",
      1: "..OHOOHOOHOOHO..",
      2: "..OHHHHHHHHHHO..",
      3: "..OHHHHHHHHHHO..",
      4: "..OH........HO..",
    },
  },
  longo: {
    nome: "Longo",
    camada: {
      1: "....OOOOOOOO....",
      2: "...OHHHHHHHHO...",
      3: "..OHHHHHHHHHHO..",
      4: "..OHHH....HHHO..",
      5: "..OH........HO..",
      6: "..OH........HO..",
      7: "..OH........HO..",
      8: "..OH........HO..",
      9: "..OHH......HHO..",
      10: "..OHHO....OHHO..",
      11: "...OO......OO...",
    },
  },
  black: {
    nome: "Black power",
    camada: {
      0: "...OOOOOOOOOO...",
      1: "..OHHHHHHHHHHO..",
      2: ".OHHHHHHHHHHHHO.",
      3: ".OHHHHHHHHHHHHO.",
      4: ".OHHH......HHHO.",
      5: ".OHH........HHO.",
      6: ".OHH........HHO.",
      7: "..OO........OO..",
    },
  },
  coque: {
    nome: "Coque",
    camada: {
      0: "......OOOO......",
      1: ".....OHHHHO.....",
      2: "...OOHHHHHHOO...",
      3: "..OHHHHHHHHHHO..",
      4: "..OHH......HHO..",
    },
  },
  careca: { nome: "Raspado", camada: {} },
};

export const OLHOS: Record<string, { nome: string; camada: Camada }> = {
  normal: { nome: "Normal", camada: { 6: ".....E....E.....", 7: ".....E....E....." } },
  feliz: { nome: "Feliz", camada: { 6: ".....E....E.....", 7: "....E.E..E.E...." } },
  piscando: { nome: "Piscando", camada: { 6: ".....E..........", 7: ".....E...EEE...." } },
  serio: { nome: "Sério", camada: { 6: "....EE....EE....", 7: ".....E....E....." } },
};

export const BOCAS: Record<string, { nome: string; camada: Camada }> = {
  sorriso: { nome: "Sorriso", camada: { 8: "......M..M......", 9: ".......MM......." } },
  neutra: { nome: "Neutra", camada: { 8: ".......MM......." } },
  aberta: { nome: "Animada", camada: { 8: "......MMMM......", 9: ".......MM......." } },
};

export const ROUPAS: Record<string, { nome: string; camada: Camada }> = {
  camiseta: { nome: "Camiseta", camada: {} },
  moletom: {
    nome: "Moletom",
    camada: {
      13: "...OTTITTITTO...",
      14: "..OTTTITTITTTO..",
      16: ".OTTOTttttTOTTO.",
      17: ".OTTOTttttTOTTO.",
    },
  },
  jaqueta: {
    nome: "Jaqueta",
    camada: {
      13: "...OTTTIITTTO...",
      14: "..OTTTTIITTTTO..",
      15: ".OTTOTTIITTOTTO.",
      16: ".OTTOTTIITTOTTO.",
      17: ".OTTOTTIITTOTTO.",
    },
  },
  listrada: {
    nome: "Listrada",
    camada: {
      14: "..OIIIIIIIIIIO..",
      16: ".OIIOIIIIIIOIIO.",
    },
  },
};

export const CALCAS: Record<string, { nome: string; camada: Camada }> = {
  calca: { nome: "Calça", camada: {} },
  bermuda: {
    nome: "Bermuda",
    camada: {
      21: "....OSSOOSSO....",
      22: "....OSSOOSSO....",
    },
  },
};

export const ACESSORIOS: Record<string, { nome: string; camada: Camada; loja?: string }> = {
  nenhum: { nome: "Nenhum", camada: {} },
  oculos: {
    nome: "Óculos",
    loja: "acessorio-oculos",
    camada: {
      5: "....GGG..GGG....",
      6: "....G.GGGG.G....",
      7: "....GGG..GGG....",
    },
  },
  bone: {
    nome: "Boné",
    loja: "acessorio-bone",
    camada: {
      1: "....OOOOOOOO....",
      2: "...OCCCCCCCCO...",
      3: "..OCCCCCCCCCCOOO",
      4: "..OOOOOOOOOOOOCO",
    },
  },
  fone: {
    nome: "Fone",
    loja: "acessorio-fone",
    camada: {
      1: "....OOOOOOOO....",
      2: "...OC......CO...",
      5: ".OCO........OCO.",
      6: ".OCO........OCO.",
      7: "..O..........O..",
    },
  },
  coroa: {
    nome: "Coroa",
    loja: "acessorio-coroa",
    camada: {
      0: "...O.O.OO.O.O...",
      1: "...OCOCOOCOCO...",
      2: "...OCCCCCCCCO...",
    },
  },
};

export const FUNDOS: Record<string, { nome: string; cor: string; loja?: string }> = {
  noite: { nome: "Noite", cor: "#3a4266" },
  campus: { nome: "Campus", cor: "#1f3a2b", loja: "fundo-campus" },
  por_do_sol: { nome: "Pôr do sol", cor: "#4a2438", loja: "fundo-por-do-sol" },
  oceano: { nome: "Oceano", cor: "#143a52", loja: "fundo-oceano" },
};

export const AVATAR_PADRAO: AvatarConfig = {
  pele: PELES[1],
  cabelo: "curto",
  corCabelo: CORES_CABELO[0],
  olhos: "normal",
  boca: "sorriso",
  roupa: "camiseta",
  corRoupa: CORES_ROUPA[0],
  calca: "calca",
  corCalca: CORES_CALCA[0],
  corSapato: CORES_SAPATO[0],
  acessorio: "nenhum",
  corAcessorio: CORES_ACESSORIO[0],
  fundo: "noite",
};

function escurecer(hex: string, fator = 0.78): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * fator);
  const g = Math.round(((n >> 8) & 255) * fator);
  const b = Math.round((n & 255) * fator);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function clarear(hex: string, fator = 0.55): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * fator);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** Garante que só valores conhecidos entram no avatar (dados vindos do banco/localStorage). */
export function sanitizarAvatar(entrada: unknown): AvatarConfig {
  const a = (typeof entrada === "object" && entrada !== null ? entrada : {}) as Partial<AvatarConfig>;
  const cor = (v: unknown, lista: string[], padrao: string) =>
    typeof v === "string" && lista.includes(v) ? v : padrao;
  const chave = <T extends object>(v: unknown, mapa: T, padrao: keyof T & string) =>
    typeof v === "string" && v in mapa ? v : padrao;
  return {
    pele: cor(a.pele, PELES, AVATAR_PADRAO.pele),
    cabelo: chave(a.cabelo, CABELOS, "curto"),
    corCabelo: cor(a.corCabelo, CORES_CABELO, AVATAR_PADRAO.corCabelo),
    olhos: chave(a.olhos, OLHOS, "normal"),
    boca: chave(a.boca, BOCAS, "sorriso"),
    roupa: chave(a.roupa, ROUPAS, "camiseta"),
    corRoupa: cor(a.corRoupa, CORES_ROUPA, AVATAR_PADRAO.corRoupa),
    calca: chave(a.calca, CALCAS, "calca"),
    corCalca: cor(a.corCalca, CORES_CALCA, AVATAR_PADRAO.corCalca),
    corSapato: cor(a.corSapato, CORES_SAPATO, AVATAR_PADRAO.corSapato),
    acessorio: chave(a.acessorio, ACESSORIOS, "nenhum"),
    corAcessorio: cor(a.corAcessorio, CORES_ACESSORIO, AVATAR_PADRAO.corAcessorio),
    fundo: chave(a.fundo, FUNDOS, "noite"),
  };
}

export type Pixel = { x: number; y: number; cor: string };

/** Achata todas as camadas em uma lista de pixels coloridos. */
export function montarPixels(a: AvatarConfig): Pixel[] {
  const tintas: Record<string, string> = {
    O: CONTORNO,
    S: a.pele,
    H: a.corCabelo,
    T: a.corRoupa,
    t: escurecer(a.corRoupa),
    I: clarear(a.corRoupa),
    P: a.corCalca,
    B: a.corSapato,
    E: CONTORNO,
    M: escurecer(a.pele, 0.55),
    C: a.corAcessorio,
    G: CONTORNO,
    W: "#ffffff",
  };

  const grade: (string | null)[][] = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(null));
  const aplicar = (linhas: Camada) => {
    for (const [ys, linha] of Object.entries(linhas)) {
      const y = Number(ys);
      for (let x = 0; x < GRID_W; x++) {
        const c = linha[x];
        if (c && c !== ".") grade[y][x] = c;
      }
    }
  };

  aplicar(Object.fromEntries(CORPO.map((l, i) => [i, l])));
  aplicar(ROUPAS[a.roupa].camada);
  aplicar(CALCAS[a.calca].camada);
  aplicar(OLHOS[a.olhos].camada);
  aplicar(BOCAS[a.boca].camada);
  aplicar(CABELOS[a.cabelo].camada);
  aplicar(ACESSORIOS[a.acessorio].camada);

  const pixels: Pixel[] = [];
  grade.forEach((linha, y) =>
    linha.forEach((c, x) => {
      if (c) pixels.push({ x, y, cor: tintas[c] });
    }),
  );
  return pixels;
}
