// Avatar 2D em pixel art (32 x 44 pixels).
// Cada parte é desenhada numa camada própria; depois as camadas recebem
// sombreado automático (luz vindo de cima/esquerda) e o boneco inteiro ganha
// um contorno escuro "seletivo" (cor do contorno puxada da cor vizinha),
// no estilo dos exemplos de pixel art que inspiraram o projeto.

import { POR_ID, type CategoriaAvatar } from "./catalogo";

export const W = 32;
export const H = 44;

export type AvatarConfig = {
  pele: string;
  olhos: string;
  corOlhos: string;
  boca: string;
  detalhe: string;
  cabelo: string;
  corCabelo: string;
  roupa: string;
  corRoupa: string;
  calca: string;
  corCalca: string;
  calcado: string;
  corCalcado: string;
  cabeca: string;
  rosto: string;
  pescoco: string;
  costas: string;
  mao: string;
  mascote: string;
  corAcessorio: string;
};

// ---------------------------------------------------------------- paletas
export const PELES = ["#ffe0c7", "#f6cba5", "#e8b48a", "#c98e63", "#a86d45", "#8a5233", "#6b3d26", "#4a2a1b"];
export const CORES_CABELO = ["#1c1820", "#3b2a20", "#6b4226", "#9a6233", "#d9a75b", "#f0d08a", "#b5482f", "#e05a4f", "#8a8f99", "#ececec", "#3d6fd6", "#d65fa5", "#7b5cd6", "#3f9b5a"];
export const CORES_OLHOS = ["#3a2418", "#1c1820", "#3fa66a", "#3d7bd6", "#b8822f", "#7f8a99", "#8b4fc9"];
export const CORES_ROUPA = ["#2f9e5b", "#2a7f84", "#2d6cdf", "#23395d", "#7b5cd6", "#e36f9a", "#d64545", "#f28b30", "#f2c14e", "#e9e6df", "#8a8f99", "#3a3540", "#5a3d2b", "#7fd8cf"];
export const CORES_CALCA = ["#2b3a67", "#1f2430", "#4a3a5c", "#5a4632", "#6b7280", "#3f6b4a", "#a3824f", "#9a3b3b", "#e9e6df"];
export const CORES_CALCADO = ["#1f2430", "#e9e6df", "#6b3f24", "#b2462e", "#2d6cdf", "#f2b134", "#2f9e5b", "#e36f9a"];
export const CORES_ACESSORIO = ["#6b3f24", "#d64545", "#2d6cdf", "#2f9e5b", "#f2c14e", "#1f2430", "#7b5cd6", "#e36f9a", "#e9e6df", "#f28b30", "#2a7f84"];

export const CABELOS: Record<string, string> = {
  curto: "Curto", espetado: "Espetado", franja: "Franja lateral", chanel: "Chanel", longo: "Longo",
  cacheado: "Cacheado", black: "Black power", coque: "Coque", rabo: "Rabo de cavalo",
  trancas: "Tranças", moicano: "Moicano", raspado: "Raspado",
};
export const OLHOS: Record<string, string> = {
  normal: "Normal", brilhante: "Brilhantes", feliz: "Felizes", determinado: "Determinados", sonolento: "Sonolentos", fechado: "Tranquilos",
};
export const BOCAS: Record<string, string> = {
  sorriso: "Sorriso", neutra: "Neutra", risada: "Risada", lado: "De lado", surpresa: "Surpresa", lingua: "Língua",
};
export const DETALHES: Record<string, string> = {
  nenhum: "Nenhum", blush: "Bochechas", sardas: "Sardas", ambos: "Bochechas e sardas",
};

export const AVATAR_PADRAO: AvatarConfig = {
  pele: PELES[2], olhos: "normal", corOlhos: CORES_OLHOS[0], boca: "sorriso", detalhe: "nenhum",
  cabelo: "curto", corCabelo: CORES_CABELO[1],
  roupa: "camiseta", corRoupa: CORES_ROUPA[0], calca: "calca", corCalca: CORES_CALCA[0],
  calcado: "tenis", corCalcado: CORES_CALCADO[1],
  cabeca: "nenhum", rosto: "nenhum", pescoco: "nenhum", costas: "nenhum", mao: "nenhum", mascote: "nenhum",
  corAcessorio: CORES_ACESSORIO[0],
};

export const SLOTS_AVATAR: CategoriaAvatar[] = ["roupa", "calca", "calcado", "cabeca", "rosto", "pescoco", "costas", "mao", "mascote"];

// ---------------------------------------------------------------- cores
function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function hex([r, g, b]: number[]) {
  return `#${((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1)}`;
}
export function misturar(a: string, b: string, t: number) {
  const x = rgb(a), y = rgb(b);
  return hex(x.map((v, i) => v + (y[i] - v) * t));
}
export const escurecer = (c: string, t = 0.25) => misturar(c, "#1a0f1e", t);
export const clarear = (c: string, t = 0.25) => misturar(c, "#fff8ec", t);

// ---------------------------------------------------------------- pincel
type Grade = (string | null)[][];
const novaGrade = (): Grade => Array.from({ length: H }, () => Array<string | null>(W).fill(null));

class Camada {
  g = novaGrade();
  p(x: number, y: number, c: string) {
    if (x >= 0 && x < W && y >= 0 && y < H) this.g[y][x] = c;
  }
  h(y: number, x0: number, x1: number, c: string) {
    for (let x = x0; x <= x1; x++) this.p(x, y, c);
  }
  r(x0: number, y0: number, x1: number, y1: number, c: string) {
    for (let y = y0; y <= y1; y++) this.h(y, x0, x1, c);
  }
  /** desenha o trecho e o espelho dele do outro lado do corpo */
  s(y: number, x0: number, x1: number, c: string) {
    this.h(y, x0, x1, c);
    this.h(y, W - 1 - x1, W - 1 - x0, c);
  }
  ps(x: number, y: number, c: string) {
    this.p(x, y, c);
    this.p(W - 1 - x, y, c);
  }
  get(x: number, y: number) {
    return x >= 0 && x < W && y >= 0 && y < H ? this.g[y][x] : null;
  }
  apagar(x: number, y: number) {
    if (x >= 0 && x < W && y >= 0 && y < H) this.g[y][x] = null;
  }
  /** Sombreado automático: só nos pixels da cor base. */
  sombrear(base: string, { luz = true, direita = 20 } = {}) {
    const sombra = escurecer(base, 0.28);
    const brilho = clarear(base, 0.22);
    const copia = this.g.map((l) => [...l]);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (copia[y][x] !== base) continue;
        const cima = y > 0 ? copia[y - 1][x] : null;
        const baixo = y < H - 1 ? copia[y + 1][x] : null;
        if (!baixo || x >= direita) this.g[y][x] = sombra;
        else if (luz && !cima && x < 17) this.g[y][x] = brilho;
      }
  }
  /** Textura de cachos/tranças. */
  texturizar(base: string) {
    const s = escurecer(base, 0.3), b = clarear(base, 0.25);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (this.g[y][x] !== base) continue;
        const k = (x * 3 + y * 5) % 7;
        if (k === 0) this.g[y][x] = s;
        else if (k === 3) this.g[y][x] = b;
      }
  }
}

function compor(camadas: Camada[]): Grade {
  const g = novaGrade();
  for (const c of camadas) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (c.g[y][x]) g[y][x] = c.g[y][x];
  return g;
}

/** Contorno externo: cada pixel vazio encostado no boneco vira contorno escuro. */
function contornar(g: Grade): Grade {
  const out = g.map((l) => [...l]);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (g[y][x]) continue;
      const viz = [g[y - 1]?.[x], g[y + 1]?.[x], g[y]?.[x - 1], g[y]?.[x + 1]].find(Boolean);
      if (viz && !viz.startsWith("rgba")) out[y][x] = misturar(escurecer(viz, 0.55), "#1d1220", 0.45);
    }
  return out;
}

// ---------------------------------------------------------------- partes
const LINHA = "#2a1a24";

function corpo(c: Camada, a: AvatarConfig) {
  const pele = a.pele, sombra = escurecer(pele, 0.22);
  // cabeça arredondada
  c.h(10, 11, 20, pele);
  c.h(11, 10, 21, pele);
  c.r(9, 12, 22, 21, pele);
  c.h(22, 10, 21, pele);
  c.h(23, 11, 20, pele);
  // orelhas
  c.ps(8, 17, pele);
  c.ps(8, 18, sombra);
  // sombra do lado direito e do queixo
  for (let y = 12; y <= 21; y++) c.p(22, y, sombra);
  c.p(21, 22, sombra);
  c.h(23, 16, 20, sombra);
  // pescoço
  c.h(24, 14, 17, sombra);
  // braços e mãos (a roupa cobre o que for manga)
  c.r(8, 26, 9, 35, pele);
  c.r(22, 26, 23, 35, pele);
  c.p(23, 35, sombra);
  // pernas
  c.r(11, 36, 14, 40, pele);
  c.r(17, 36, 20, 40, pele);
  c.h(36, 15, 16, pele);
}

function rosto(c: Camada, a: AvatarConfig) {
  const iris = a.corOlhos, brilho = "#ffffff";
  const sobr = a.cabelo === "raspado" || a.cabelo === "moicano" ? escurecer(a.pele, 0.5) : escurecer(a.corCabelo, 0.25);
  const sobrancelha = (y: number) => {
    c.h(y, 11, 13, sobr);
    c.h(y, 18, 20, sobr);
  };
  switch (a.olhos) {
    case "brilhante":
      sobrancelha(13);
      for (const x of [12, 18]) {
        c.h(15, x, x + 1, LINHA);
        c.p(x, 16, brilho); c.p(x + 1, 16, iris);
        c.h(17, x, x + 1, iris);
        c.p(x, 18, iris); c.p(x + 1, 18, clarear(iris, 0.5));
      }
      break;
    case "feliz":
      sobrancelha(14);
      for (const x of [12, 18]) {
        c.h(16, x, x + 1, LINHA);
        c.p(x - 1, 17, LINHA); c.p(x + 2, 17, LINHA);
      }
      break;
    case "determinado":
      c.h(14, 11, 12, sobr); c.p(13, 15, sobr);
      c.h(14, 19, 20, sobr); c.p(18, 15, sobr);
      for (const x of [12, 18]) {
        c.h(16, x, x + 1, LINHA);
        c.h(17, x, x + 1, iris);
      }
      break;
    case "sonolento":
      sobrancelha(15);
      for (const x of [12, 18]) {
        c.h(17, x, x + 1, LINHA);
        c.h(18, x, x + 1, iris);
      }
      break;
    case "fechado":
      sobrancelha(14);
      for (const x of [12, 18]) {
        c.h(17, x, x + 1, LINHA);
        c.p(x - 1, 16, LINHA);
      }
      break;
    default:
      sobrancelha(14);
      for (const x of [12, 18]) {
        c.h(16, x, x + 1, LINHA);
        c.p(x, 17, brilho); c.p(x + 1, 17, iris);
        c.h(18, x, x + 1, iris);
      }
  }

  const boca = misturar(escurecer(a.pele, 0.6), "#7a2a2a", 0.35);
  const rosa = misturar(a.pele, "#ff6f86", 0.55);
  switch (a.boca) {
    case "neutra":
      c.h(21, 15, 16, boca);
      break;
    case "risada":
      c.h(20, 14, 17, boca);
      c.h(21, 15, 16, rosa);
      break;
    case "lado":
      c.h(21, 15, 16, boca); c.p(17, 20, boca);
      break;
    case "surpresa":
      c.r(15, 20, 16, 21, boca);
      break;
    case "lingua":
      c.p(14, 20, boca); c.p(17, 20, boca); c.h(21, 15, 16, boca); c.p(16, 22, rosa);
      break;
    default:
      c.p(14, 20, boca); c.p(17, 20, boca); c.h(21, 15, 16, boca);
  }
  // nariz discreto
  c.p(16, 19, escurecer(a.pele, 0.18));

  if (a.detalhe === "blush" || a.detalhe === "ambos") {
    const b = misturar(a.pele, "#ff6f86", 0.38);
    c.h(19, 10, 11, b); c.h(19, 20, 21, b);
  }
  if (a.detalhe === "sardas" || a.detalhe === "ambos") {
    const s = escurecer(a.pele, 0.3);
    c.p(11, 20, s); c.p(12, 19, s); c.p(19, 19, s); c.p(20, 20, s);
  }
}

// Cabelo: tampa comum + estilos
function tampa(c: Camada, cor: string, larga = false) {
  c.h(8, 12, 19, cor);
  c.h(9, 10, 21, cor);
  c.h(10, 9, 22, cor);
  c.r(larga ? 7 : 8, 11, larga ? 24 : 23, 12, cor);
}

function cabeloTras(c: Camada, a: AvatarConfig) {
  const k = a.corCabelo;
  switch (a.cabelo) {
    case "longo":
      c.r(7, 12, 24, 30, k);
      c.h(31, 7, 10, k); c.h(31, 21, 24, k);
      c.sombrear(k, { luz: false });
      break;
    case "chanel":
      c.r(7, 11, 24, 22, k);
      c.sombrear(k, { luz: false });
      break;
    case "cacheado":
      c.r(7, 10, 24, 24, k);
      for (const x of [7, 10, 13, 18, 21, 24]) c.p(x, 25, k);
      c.texturizar(k);
      break;
    case "black":
      for (let y = 1; y <= 21; y++) {
        const dy = (y - 11) / 10.5;
        const meia = Math.round(10.5 * Math.sqrt(Math.max(0, 1 - dy * dy)));
        if (meia > 0) c.h(y, 16 - meia, 15 + meia, k);
      }
      c.texturizar(k);
      break;
    case "coque":
      c.r(13, 2, 18, 7, k); c.h(1, 14, 17, k); c.h(8, 14, 17, k);
      c.sombrear(k);
      break;
    case "rabo":
      c.h(10, 22, 24, k); c.h(11, 23, 25, k);
      c.r(24, 12, 26, 21, k);
      c.h(22, 24, 25, k); c.p(24, 23, k);
      c.sombrear(k, { luz: false, direita: 26 });
      break;
  }
}

function cabeloFrente(c: Camada, a: AvatarConfig) {
  const k = a.corCabelo;
  switch (a.cabelo) {
    case "curto":
      tampa(c, k);
      c.h(13, 8, 23, k);
      for (const x of [10, 13, 17, 20]) c.p(x, 14, k);
      c.r(8, 14, 9, 16, k); c.r(22, 14, 23, 16, k);
      c.sombrear(k);
      break;
    case "espetado":
      c.p(11, 4, k); c.p(15, 3, k); c.p(19, 4, k);
      c.h(5, 10, 12, k); c.h(5, 14, 16, k); c.h(5, 18, 20, k);
      c.h(6, 9, 13, k); c.h(6, 13, 17, k); c.h(6, 17, 22, k);
      c.h(7, 9, 22, k);
      tampa(c, k);
      c.h(13, 8, 23, k);
      for (const x of [9, 12, 15, 18, 21]) c.p(x, 14, k);
      c.r(8, 14, 9, 15, k); c.r(22, 14, 23, 15, k);
      c.sombrear(k);
      break;
    case "franja":
      tampa(c, k);
      c.h(13, 8, 23, k);
      c.h(14, 8, 9, k); c.h(14, 14, 23, k);
      c.h(15, 8, 9, k); c.h(15, 17, 23, k);
      c.h(16, 19, 23, k);
      c.h(17, 20, 23, k); c.h(18, 22, 23, k); c.p(23, 19, k);
      c.sombrear(k);
      break;
    case "chanel":
      tampa(c, k, true);
      c.r(9, 13, 22, 14, k);
      c.r(7, 13, 8, 22, k); c.r(23, 13, 24, 22, k);
      c.p(9, 22, k); c.p(22, 22, k);
      c.sombrear(k);
      break;
    case "longo":
      tampa(c, k);
      c.h(13, 8, 14, k); c.h(13, 17, 23, k);
      c.h(14, 8, 12, k); c.h(14, 19, 23, k);
      c.r(8, 15, 9, 28, k); c.r(22, 15, 23, 28, k);
      c.sombrear(k);
      break;
    case "cacheado":
      tampa(c, k, true);
      c.h(13, 7, 24, k);
      for (const x of [8, 10, 12, 15, 17, 19, 21, 23]) c.p(x, 14, k);
      c.r(7, 14, 8, 20, k); c.r(23, 14, 24, 20, k);
      c.texturizar(k);
      break;
    case "black":
      tampa(c, k, true);
      c.h(13, 8, 23, k);
      c.r(8, 14, 9, 17, k); c.r(22, 14, 23, 17, k);
      c.texturizar(k);
      break;
    case "coque":
      tampa(c, k);
      c.h(13, 8, 23, k);
      c.h(14, 8, 10, k); c.h(14, 19, 23, k);
      c.r(8, 15, 9, 16, k); c.r(22, 15, 23, 16, k);
      c.sombrear(k);
      break;
    case "rabo":
      tampa(c, k);
      c.h(13, 8, 23, k);
      c.h(14, 8, 11, k); c.h(14, 21, 23, k);
      c.p(8, 15, k); c.p(23, 15, k);
      c.sombrear(k);
      break;
    case "trancas": {
      tampa(c, k);
      c.h(13, 8, 14, k); c.h(13, 17, 23, k);
      c.h(14, 8, 11, k); c.h(14, 20, 23, k);
      const esc = escurecer(k, 0.3);
      for (let y = 15; y <= 30; y++) {
        const cor = y % 2 ? k : esc;
        c.h(y, 7, 9, cor); c.h(y, 22, 24, cor);
      }
      c.h(31, 7, 9, a.corAcessorio); c.h(31, 22, 24, a.corAcessorio);
      c.h(32, 8, 8, k); c.h(32, 23, 23, k);
      break;
    }
    case "moicano": {
      const raspado = misturar(a.pele, k, 0.35);
      c.h(9, 11, 20, raspado); c.r(9, 10, 22, 12, raspado);
      c.r(14, 3, 17, 12, k);
      c.h(2, 15, 16, k);
      c.sombrear(k);
      break;
    }
    case "raspado": {
      const raspado = misturar(a.pele, k, 0.5);
      c.h(9, 11, 20, raspado); c.h(10, 10, 21, raspado); c.r(9, 11, 22, 12, raspado);
      for (let x = 10; x <= 21; x += 2) c.p(x, 11, misturar(a.pele, k, 0.7));
      break;
    }
  }
}

function roupaBase(c: Camada, cor: string, mangas: "curta" | "longa") {
  c.h(25, 11, 20, cor);
  c.r(10, 26, 21, 35, cor);
  c.r(8, 26, 9, mangas === "longa" ? 33 : 28, cor);
  c.r(22, 26, 23, mangas === "longa" ? 33 : 28, cor);
}

function roupa(c: Camada, a: AvatarConfig) {
  const cor = a.corRoupa, esc = escurecer(cor, 0.3), cla = clarear(cor, 0.4);
  const pele = a.pele, peleS = escurecer(pele, 0.22);
  const decote = () => {
    c.h(25, 14, 17, peleS);
    c.h(26, 15, 16, peleS);
  };
  switch (a.roupa) {
    case "moletom":
      roupaBase(c, cor, "longa");
      c.sombrear(cor);
      c.h(24, 11, 13, esc); c.h(24, 18, 20, esc);
      c.h(25, 13, 18, esc);
      c.r(14, 26, 14, 28, cla); c.r(17, 26, 17, 28, cla);
      c.h(31, 12, 19, esc); c.p(12, 32, esc); c.p(19, 32, esc); c.h(33, 12, 19, esc);
      c.h(33, 8, 9, esc); c.h(33, 22, 23, esc);
      break;
    case "jaqueta": {
      roupaBase(c, cor, "longa");
      c.sombrear(cor);
      const camisa = "#c9c7d1", listra = "#8a8796";
      c.r(14, 25, 17, 35, camisa);
      for (const y of [28, 30, 32, 34]) c.h(y, 14, 17, listra);
      c.h(25, 14, 17, peleS);
      for (let y = 25; y <= 35; y++) { c.p(13, y, esc); c.p(18, y, esc); }
      c.p(12, 26, esc); c.p(19, 26, esc);
      break;
    }
    case "campus":
      roupaBase(c, cor, "curta");
      c.sombrear(cor);
      c.h(25, 12, 19, "#f2f2f5"); c.h(26, 13, 14, "#f2f2f5"); c.h(26, 17, 18, "#f2f2f5");
      decote();
      c.p(19, 28, "#f2c14e");
      break;
    case "vestido":
      roupaBase(c, cor, "curta");
      c.r(9, 34, 22, 36, cor); c.h(37, 9, 22, cor); c.h(38, 10, 21, cor);
      c.sombrear(cor);
      decote();
      c.h(31, 10, 21, esc);
      break;
    case "sueter":
      roupaBase(c, cor, "longa");
      c.sombrear(cor);
      for (const y of [28, 31, 34]) { c.h(y, 10, 21, cla); c.h(y, 8, 9, cla); c.h(y, 22, 23, cla); }
      c.h(25, 12, 19, esc); decote();
      break;
    case "social": {
      const branco = "#f2f2f5";
      roupaBase(c, branco, "longa");
      c.sombrear(branco);
      c.h(25, 13, 14, "#ffffff"); c.h(25, 17, 18, "#ffffff");
      c.h(25, 15, 16, esc);
      c.r(15, 26, 16, 32, cor); c.p(15, 33, cor);
      c.p(16, 27, cla);
      break;
    }
    case "puffer":
      roupaBase(c, cor, "longa");
      c.r(9, 26, 22, 35, cor);
      c.h(23, 12, 19, cor); c.h(24, 11, 20, cor);
      c.sombrear(cor);
      for (const y of [28, 31, 34]) { c.h(y, 9, 22, esc); c.h(y, 8, 9, esc); c.h(y, 22, 23, esc); }
      for (let y = 24; y <= 35; y++) c.p(16, y, esc);
      break;
    case "jaleco": {
      const branco = "#eceef3", cinza = "#c4c8d4";
      roupaBase(c, branco, "longa");
      c.r(10, 36, 14, 38, branco); c.r(17, 36, 21, 38, branco);
      c.sombrear(branco);
      c.r(14, 25, 17, 30, cor);
      c.h(25, 14, 17, peleS);
      for (let y = 25; y <= 30; y++) { c.p(13, y, cinza); c.p(18, y, cinza); }
      for (let y = 31; y <= 38; y++) c.p(15, y, cinza);
      c.h(30, 18, 20, cinza); c.p(19, 29, "#3d7bd6"); c.p(20, 29, "#d64545");
      break;
    }
    default:
      roupaBase(c, cor, "curta");
      c.sombrear(cor);
      decote();
  }
  // dobra entre braço e tronco nas mangas longas
  if (["moletom", "jaqueta", "sueter", "social", "puffer", "jaleco"].includes(a.roupa)) {
    for (let y = 28; y <= 33; y++) {
      if (c.get(10, y)) c.p(10, y, escurecer(c.get(10, y)!, 0.25));
      if (c.get(21, y)) c.p(21, y, escurecer(c.get(21, y)!, 0.25));
    }
  }
  void pele;
}

function calca(c: Camada, a: AvatarConfig) {
  const cor = a.corCalca;
  switch (a.calca) {
    case "bermuda":
      c.h(36, 11, 20, cor);
      c.r(11, 37, 14, 38, cor); c.r(17, 37, 20, 38, cor);
      c.sombrear(cor);
      break;
    case "saia":
      c.r(10, 36, 21, 37, cor); c.h(38, 9, 22, cor);
      c.sombrear(cor);
      break;
    case "rasgada":
      c.h(36, 11, 20, cor);
      c.r(11, 37, 14, 40, cor); c.r(17, 37, 20, 40, cor);
      c.sombrear(cor);
      c.h(38, 12, 13, a.pele); c.h(38, 18, 19, a.pele);
      c.h(37, 12, 13, clarear(cor, 0.5)); c.h(37, 18, 19, clarear(cor, 0.5));
      break;
    default:
      c.h(36, 11, 20, cor);
      c.r(11, 37, 14, 40, cor); c.r(17, 37, 20, 40, cor);
      c.sombrear(cor);
  }
}

function calcado(c: Camada, a: AvatarConfig) {
  const cor = a.corCalcado, esc = escurecer(cor, 0.35);
  switch (a.calcado) {
    case "chinelo":
      c.h(41, 10, 14, a.pele); c.h(41, 17, 21, a.pele);
      c.p(12, 41, cor); c.p(19, 41, cor);
      c.h(42, 10, 14, cor); c.h(42, 17, 21, cor);
      break;
    case "bota":
      c.r(11, 39, 14, 40, cor); c.r(17, 39, 20, 40, cor);
      c.h(41, 10, 14, cor); c.h(41, 17, 21, cor);
      c.h(42, 10, 14, esc); c.h(42, 17, 21, esc);
      c.h(39, 11, 14, clarear(cor, 0.2)); c.h(39, 17, 20, clarear(cor, 0.2));
      break;
    case "sapato":
      c.h(41, 10, 14, cor); c.h(41, 17, 21, cor);
      c.h(42, 10, 14, esc); c.h(42, 17, 21, esc);
      c.p(11, 41, clarear(cor, 0.6)); c.p(20, 41, clarear(cor, 0.6));
      break;
    default:
      c.h(41, 10, 14, cor); c.h(41, 17, 21, cor);
      c.h(42, 10, 14, "#f4f2ee"); c.h(42, 17, 21, "#f4f2ee");
      c.p(13, 41, clarear(cor, 0.6)); c.p(18, 41, clarear(cor, 0.6));
  }
}

function costasTras(c: Camada, a: AvatarConfig) {
  const cor = a.corAcessorio;
  switch (a.costas) {
    case "mochila": {
      const m = "#7a4a2a";
      c.r(6, 26, 25, 35, m); c.h(25, 7, 24, m);
      c.sombrear(m);
      break;
    }
    case "capa":
      c.r(8, 25, 23, 38, cor); c.r(7, 30, 24, 39, cor); c.h(40, 7, 24, cor);
      c.sombrear(cor);
      break;
    case "violao": {
      const madeira = "#b5733a", braco = "#5a3720";
      for (let i = 0; i < 16; i++) { c.p(4 + i / 2, 6 + i, braco); c.p(5 + i / 2, 6 + i, braco); }
      c.r(3, 3, 5, 6, braco);
      c.r(19, 27, 27, 37, madeira); c.r(18, 29, 28, 35, madeira);
      c.sombrear(madeira);
      c.r(22, 31, 24, 33, "#3a2418");
      break;
    }
    case "asas": {
      const b = "#f4f6ff", s = "#c9d0ef";
      for (let i = 0; i < 7; i++) {
        c.h(22 + i, 2 + i, 9, b); c.h(22 + i, 22, 29 - i, b);
      }
      c.r(4, 29, 9, 31, b); c.r(22, 29, 27, 31, b);
      for (const y of [24, 27, 30]) { c.h(y, 4, 8, s); c.h(y, 23, 27, s); }
      break;
    }
  }
}

function costasFrente(c: Camada, a: AvatarConfig) {
  if (a.costas === "mochila") {
    const alca = "#4e2e19";
    c.r(11, 25, 11, 33, alca); c.r(20, 25, 20, 33, alca);
  } else if (a.costas === "carteiro") {
    const cor = a.corAcessorio;
    for (let i = 0; i <= 8; i++) c.p(11 + i, 25 + i, escurecer(cor, 0.2));
    c.r(20, 32, 24, 36, cor); c.h(32, 20, 24, escurecer(cor, 0.3)); c.p(22, 34, "#f2c14e");
  } else if (a.costas === "capa") {
    c.h(25, 11, 20, escurecer(a.corAcessorio, 0.2)); c.p(15, 26, "#f2c14e"); c.p(16, 26, "#f2c14e");
  }
}

function pescoco(c: Camada, a: AvatarConfig) {
  const cor = a.corAcessorio;
  switch (a.pescoco) {
    case "cracha":
      for (let i = 0; i < 4; i++) { c.p(12 + i, 25 + i, cor); c.p(19 - i, 25 + i, cor); }
      c.r(14, 29, 17, 33, "#f6f7fb"); c.h(29, 14, 17, "#2f9e5b");
      c.p(15, 31, "#c9a27a"); c.h(32, 16, 17, "#9aa1b8");
      break;
    case "borboleta":
      c.h(25, 13, 18, cor); c.r(13, 26, 14, 26, cor); c.r(17, 26, 18, 26, cor); c.p(15, 25, escurecer(cor, 0.4)); c.p(16, 25, escurecer(cor, 0.4));
      break;
    case "cachecol":
      c.h(24, 11, 20, cor); c.h(25, 11, 20, cor);
      c.r(18, 26, 19, 31, cor); c.h(28, 18, 19, clarear(cor, 0.5)); c.h(30, 18, 19, clarear(cor, 0.5));
      c.h(24, 11, 20, escurecer(cor, 0.15));
      break;
    case "medalha":
      for (let i = 0; i < 4; i++) { c.p(13 + i, 25 + i, "#2d6cdf"); c.p(18 - i, 25 + i, "#d64545"); }
      c.r(14, 29, 17, 32, "#f6b93b"); c.p(15, 30, "#fff0b3"); c.h(32, 14, 17, "#c98a1b");
      break;
  }
}

function cabeca(c: Camada, a: AvatarConfig) {
  const cor = a.corAcessorio, esc = escurecer(cor, 0.3);
  switch (a.cabeca) {
    case "ahoge": {
      const k = a.corCabelo;
      c.p(16, 7, k); c.p(16, 6, k); c.p(17, 5, k); c.p(18, 5, k); c.p(18, 6, k);
      break;
    }
    case "bone":
      c.h(7, 12, 19, cor); c.r(10, 8, 21, 9, cor); c.r(9, 10, 22, 11, cor);
      c.sombrear(cor);
      c.h(12, 8, 24, esc); c.h(13, 9, 23, escurecer(cor, 0.45));
      c.h(9, 15, 16, "#ffffff"); c.p(15, 7, esc); c.p(16, 7, esc);
      break;
    case "gorro":
      c.h(6, 11, 20, cor); c.h(7, 10, 21, cor); c.r(9, 8, 22, 10, cor);
      c.sombrear(cor);
      c.r(8, 11, 23, 12, esc);
      for (let x = 9; x <= 22; x += 2) c.p(x, 12, escurecer(cor, 0.45));
      c.r(14, 3, 17, 5, clarear(cor, 0.6)); c.h(2, 15, 16, clarear(cor, 0.6));
      break;
    case "bandana":
      c.r(8, 11, 23, 12, cor);
      for (let x = 9; x <= 22; x += 3) c.p(x, 11, "#ffffff");
      c.p(7, 12, cor); c.r(5, 13, 6, 14, cor); c.p(6, 15, cor);
      c.h(12, 8, 23, esc);
      break;
    case "laco":
      c.r(18, 7, 19, 10, cor); c.r(22, 7, 23, 10, cor); c.r(20, 8, 21, 9, esc);
      c.p(17, 8, cor); c.p(24, 8, cor); c.p(17, 9, cor); c.p(24, 9, cor);
      break;
    case "fone":
      c.h(7, 11, 20, cor); c.h(8, 10, 10, cor); c.h(8, 21, 21, cor);
      c.p(9, 9, cor); c.p(22, 9, cor);
      c.r(6, 13, 8, 19, cor); c.r(23, 13, 25, 19, cor);
      c.r(7, 14, 8, 18, esc); c.r(23, 14, 24, 18, esc);
      break;
    case "bruxo": {
      c.h(12, 5, 26, cor); c.h(13, 6, 25, esc); c.h(11, 7, 24, cor);
      const cone: [number, number, number][] = [[10, 10, 21], [9, 11, 20], [8, 12, 19], [7, 12, 19], [6, 13, 19], [5, 14, 19], [4, 15, 20], [3, 16, 21], [2, 18, 22], [1, 20, 23]];
      for (const [y, x0, x1] of cone) c.h(y, x0, x1, cor);
      c.sombrear(cor, { direita: 19 });
      c.h(10, 10, 21, "#f2c14e"); c.p(15, 10, "#fff0b3");
      break;
    }
    case "couro": {
      const m = "#8b5a2b", e = "#5e3a1a", l = "#c08a4e";
      c.h(12, 6, 25, m); c.h(13, 7, 24, e); c.p(5, 11, m); c.p(26, 11, m); c.p(5, 10, m); c.p(26, 10, m);
      c.h(11, 6, 25, m);
      c.h(6, 12, 19, m); c.r(10, 7, 21, 10, m);
      c.sombrear(m, { luz: false });
      c.h(10, 10, 21, e);
      for (const x of [12, 15, 18]) { c.p(x, 8, l); c.p(x + 1, 7, l); }
      break;
    }
    case "capelo": {
      const p = "#23232b", b = "#3a3a46", d = "#f6b93b";
      c.h(6, 11, 20, p); c.h(7, 8, 23, p); c.h(8, 10, 21, b);
      c.r(10, 9, 21, 12, p); c.h(9, 10, 21, b);
      c.p(15, 6, d); c.p(16, 6, d);
      c.h(7, 17, 23, d); c.r(23, 8, 23, 12, d); c.r(22, 13, 24, 14, d);
      break;
    }
    case "coroa": {
      const o = "#f6b93b", e = "#c98a1b";
      c.r(10, 8, 21, 10, o); c.h(10, 10, 21, e);
      for (const x of [10, 13, 15, 18, 21]) c.p(x, 7, o);
      c.p(10, 6, o); c.p(15, 5, o); c.p(16, 6, o); c.p(21, 6, o); c.p(13, 6, o); c.p(18, 6, o);
      c.p(12, 9, "#d64545"); c.p(15, 9, "#2d6cdf"); c.p(16, 9, "#2d6cdf"); c.p(19, 9, "#2f9e5b");
      break;
    }
  }
}

function acessorioRosto(c: Camada, a: AvatarConfig) {
  switch (a.rosto) {
    case "redondos":
      for (const x of [11, 17]) {
        c.h(15, x + 1, x + 2, LINHA); c.h(19, x + 1, x + 2, LINHA);
        c.r(x, 16, x, 18, LINHA); c.r(x + 3, 16, x + 3, 18, LINHA);
      }
      c.h(16, 15, 16, LINHA);
      break;
    case "quadrados":
      for (const x of [10, 17]) {
        c.h(15, x, x + 4, LINHA); c.h(19, x, x + 4, LINHA);
        c.r(x, 16, x, 18, LINHA); c.r(x + 4, 16, x + 4, 18, LINHA);
      }
      c.h(16, 15, 16, LINHA);
      break;
    case "escuros":
      c.r(10, 15, 14, 18, "#15121c"); c.r(17, 15, 21, 18, "#15121c"); c.h(16, 15, 16, "#15121c");
      c.p(11, 16, "#6e6a80"); c.p(18, 16, "#6e6a80");
      break;
    case "curativo":
      c.h(20, 19, 21, "#f0c9a0"); c.p(20, 20, "#d9a77a");
      break;
    case "vr":
      c.r(9, 15, 22, 18, "#2b2d3a"); c.h(16, 10, 21, "#22e4ff"); c.h(17, 10, 21, "#7b5cd6");
      c.p(8, 16, "#2b2d3a"); c.p(23, 16, "#2b2d3a");
      break;
  }
}

function mao(c: Camada, a: AvatarConfig) {
  const cor = a.corAcessorio;
  switch (a.mao) {
    case "cafe": {
      const vapor = "#d9d4cc";
      c.r(24, 32, 27, 36, cor); c.h(32, 24, 27, clarear(cor, 0.3));
      c.p(28, 33, cor); c.p(28, 34, cor); c.p(29, 33, cor); c.p(29, 34, cor);
      c.h(33, 24, 27, "#4a2c1a");
      c.p(25, 30, vapor); c.p(26, 29, vapor); c.p(26, 28, vapor); c.p(25, 27, vapor);
      break;
    }
    case "livro":
      c.r(23, 30, 27, 36, cor); c.r(23, 30, 23, 36, escurecer(cor, 0.35));
      c.r(27, 31, 27, 35, "#f4efe2"); c.h(32, 24, 26, clarear(cor, 0.45));
      break;
    case "calculadora":
      c.r(24, 30, 27, 36, "#3a3d4a"); c.h(31, 25, 26, "#a8d48a");
      for (let y = 33; y <= 35; y++) for (const x of [24, 26]) c.p(x + (y % 2), y, "#9aa1b8");
      break;
    case "notebook":
      c.r(21, 31, 28, 33, "#8a8f99"); c.h(31, 21, 28, "#b9bec8"); c.p(25, 32, "#e9e6df");
      break;
    case "tubo":
      c.r(25, 28, 26, 36, "#dff3ff"); c.r(25, 32, 26, 36, "#5ad18a"); c.h(27, 25, 26, "#8b5a2b");
      c.p(26, 33, "#b6f5cf"); c.p(25, 30, "#ffffff"); c.p(27, 26, "#b6f5cf"); c.p(26, 24, "#b6f5cf");
      break;
  }
}

// ---------------------------------------------------------------- montagem
export type Pixel = { x: number; y: number; cor: string };

export function montarPixels(a: AvatarConfig): Pixel[] {
  const ordem: [(c: Camada, a: AvatarConfig) => void][] = [
    [costasTras], [cabeloTras], [corpo], [calcado], [calca], [roupa], [pescoco], [costasFrente],
    [rosto], [cabeloFrente], [acessorioRosto], [cabeca], [mao],
  ];
  const camadas = ordem.map(([f]) => {
    const c = new Camada();
    f(c, a);
    return c;
  });
  // chapéus grandes escondem o cabelo que passaria por cima deles
  const g = contornar(compor(camadas));
  const pixels: Pixel[] = [];
  g.forEach((linha, y) => linha.forEach((cor, x) => cor && pixels.push({ x, y, cor })));
  return pixels;
}

// ---------------------------------------------------------------- mascotes (14 x 12)
const MASCOTES: Record<string, { cores: Record<string, string>; arte: string[] }> = {
  gato: {
    cores: { a: "#e8913a", b: "#b9631f", c: "#fbe3c4", e: "#2a1a24", n: "#f08aa0" },
    arte: [
      "..a........a..",
      ".aaa......aaa.",
      ".abaaaaaaaaba.",
      ".aaabaabaabaa.",
      ".aaeaaaaaaeaa.",
      ".aaaaannaaaaa.",
      "..aaacccaaaa..",
      "...aacccaaa.b.",
      "..aaacccaaab.b",
      "..aaacccaaaab.",
      "..aaaaaaaaaa..",
      "..cc.cc.cc.cc.",
    ],
  },
  cachorro: {
    cores: { a: "#d39a55", b: "#a06a30", c: "#f6dcb4", e: "#2a1a24", n: "#2a1a24", l: "#f08aa0" },
    arte: [
      ".bb........bb.",
      ".bba......abb.",
      ".bbaaaaaaaabb.",
      ".bbaeaaaaeabb.",
      "..aaaaaaaaaa..",
      "..aaacnncaaa..",
      "...aacllcaa...",
      "...aaaaaaaa.a.",
      "..aaacccaaaaa.",
      "..aaacccaaaa..",
      "..aaaaaaaaaa..",
      "..cc.cc.cc.cc.",
    ],
  },
  calango: {
    cores: { a: "#8a9a4a", b: "#5e6b2c", c: "#c9b86a", e: "#2a1a24", r: "#d9663a" },
    arte: [
      "..............",
      "..............",
      "...aaaa.......",
      "..aaeaaa......",
      ".aaaaaaab.....",
      "..rraaaab.....",
      "....aabaaaa...",
      "...a.aaabaaa..",
      "..a..cccaaaaa.",
      ".....aaa.a.aab",
      "....a..a.a...b",
      "..............",
    ],
  },
  coruja: {
    cores: { a: "#8a6a4a", b: "#5e4630", c: "#e8d6b8", w: "#ffffff", e: "#2a1a24", o: "#f2b134" },
    arte: [
      ".b..........b.",
      ".bb........bb.",
      ".bbaaaaaaaabb.",
      ".awwwaaaawwwa.",
      ".aweoaooaoewa.",
      ".awwwaooawwwa.",
      ".aaaaaaaaaaaa.",
      "..acccccccca..",
      "..accbccbcca..",
      "..acccccccca..",
      "...aaaaaaaa...",
      "....oo..oo....",
    ],
  },
  robo: {
    cores: { a: "#9aa6b8", b: "#6b7487", c: "#d4dbe6", e: "#22e4ff", r: "#f06262", y: "#f2c14e" },
    arte: [
      "......r.......",
      "......b.......",
      "...aaaaaaaa...",
      "...abbbbbba...",
      "...abeebeeba..",
      "...abbbbbba...",
      "...aaaaaaaa...",
      ".b.ccccccccc.b",
      ".bacccyyccccab",
      "...cccccccccc.",
      "....bb...bb...",
      "....bb...bb...",
    ],
  },
};

export const MASCOTE_W = 14;
export const MASCOTE_H = 12;

export function pixelsMascote(id: string): Pixel[] {
  const m = MASCOTES[id];
  if (!m) return [];
  const g: Grade = Array.from({ length: MASCOTE_H + 2 }, () => Array<string | null>(MASCOTE_W + 2).fill(null));
  m.arte.forEach((linha, y) => [...linha].forEach((ch, x) => { if (m.cores[ch]) g[y + 1][x + 1] = m.cores[ch]; }));
  const out = g.map((l) => [...l]);
  for (let y = 0; y < g.length; y++)
    for (let x = 0; x < g[0].length; x++) {
      if (g[y][x]) continue;
      const viz = [g[y - 1]?.[x], g[y + 1]?.[x], g[y]?.[x - 1], g[y]?.[x + 1]].find(Boolean);
      if (viz) out[y][x] = misturar(escurecer(viz, 0.55), "#1d1220", 0.45);
    }
  const px: Pixel[] = [];
  out.forEach((l, y) => l.forEach((cor, x) => cor && px.push({ x: x - 1, y: y - 1, cor })));
  return px;
}

// ---------------------------------------------------------------- validação
const ANTIGOS: Record<string, Partial<AvatarConfig>> = {
  oculos: { rosto: "redondos" }, bone: { cabeca: "bone" }, fone: { cabeca: "fone" }, coroa: { cabeca: "coroa" },
};

/** Garante que só valores conhecidos entram no avatar e que itens pagos foram comprados. */
export function sanitizarAvatar(entrada: unknown, inventario: string[] = []): AvatarConfig {
  const a = (typeof entrada === "object" && entrada !== null ? entrada : {}) as Record<string, unknown>;
  // migra avatares da primeira versão
  const migrado: Record<string, unknown> = { ...a, ...(typeof a.acessorio === "string" ? ANTIGOS[a.acessorio] : {}) };
  if (typeof a.corSapato === "string" && !a.corCalcado) migrado.corCalcado = a.corSapato;
  const cor = (k: keyof AvatarConfig, lista: string[]) => (typeof migrado[k] === "string" && lista.includes(migrado[k] as string) ? (migrado[k] as string) : AVATAR_PADRAO[k]);
  const de = (k: keyof AvatarConfig, mapa: Record<string, string>) => (typeof migrado[k] === "string" && (migrado[k] as string) in mapa ? (migrado[k] as string) : AVATAR_PADRAO[k]);
  const slot = (k: CategoriaAvatar) => {
    const v = migrado[k];
    const item = typeof v === "string" ? POR_ID[`${k}:${v}`] : undefined;
    if (!item) return AVATAR_PADRAO[k];
    return item.preco === 0 || inventario.includes(item.id) ? item.valor : AVATAR_PADRAO[k];
  };
  return {
    pele: cor("pele", PELES),
    olhos: de("olhos", OLHOS),
    corOlhos: cor("corOlhos", CORES_OLHOS),
    boca: de("boca", BOCAS),
    detalhe: de("detalhe", DETALHES),
    cabelo: de("cabelo", CABELOS),
    corCabelo: cor("corCabelo", CORES_CABELO),
    roupa: slot("roupa"),
    corRoupa: cor("corRoupa", CORES_ROUPA),
    calca: slot("calca"),
    corCalca: cor("corCalca", CORES_CALCA),
    calcado: slot("calcado"),
    corCalcado: cor("corCalcado", CORES_CALCADO),
    cabeca: slot("cabeca"),
    rosto: slot("rosto"),
    pescoco: slot("pescoco"),
    costas: slot("costas"),
    mao: slot("mao"),
    mascote: slot("mascote"),
    corAcessorio: cor("corAcessorio", CORES_ACESSORIO),
  };
}
