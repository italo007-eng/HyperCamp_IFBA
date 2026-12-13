// Aparência do app: tema (paleta), fundo do avatar, estilo de botão, ícones, fonte e efeito.
import { POR_ID, type CategoriaVisual } from "./catalogo";
import { misturar } from "./avatar";

export type VisualConfig = Record<CategoriaVisual, string>;

export const VISUAL_PADRAO: VisualConfig = { tema: "padrao", fundo: "noite", botoes: "pixel", icones: "linhas", fonte: "pixelify", efeito: "nenhum" };
export const SLOTS_VISUAL: CategoriaVisual[] = ["tema", "fundo", "botoes", "icones", "fonte", "efeito"];

type Base = { bg: string; surface: string; text: string; accent: string; gold: string; claro?: boolean };
export type Paleta = Record<string, string> & { claro: string };

const VARS = ["bg", "surface", "surface-2", "surface-3", "line", "line-strong", "text", "muted", "faint", "accent", "accent-ink", "accent-soft", "gold", "gold-soft", "danger", "info", "shadow", "plate"] as const;

function luminancia(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function paleta(b: Base, extra: Partial<Record<(typeof VARS)[number], string>> = {}): Paleta {
  const claro = !!b.claro;
  const p: Record<string, string> = {
    bg: b.bg,
    surface: b.surface,
    "surface-2": misturar(b.surface, b.text, claro ? 0.03 : 0.05),
    "surface-3": misturar(b.surface, b.text, claro ? 0.07 : 0.1),
    line: misturar(b.surface, b.text, claro ? 0.13 : 0.12),
    "line-strong": misturar(b.surface, b.text, claro ? 0.24 : 0.22),
    text: b.text,
    muted: misturar(b.text, b.bg, 0.35),
    faint: misturar(b.text, b.bg, 0.52),
    accent: b.accent,
    "accent-ink": luminancia(b.accent) > 0.32 ? misturar(b.accent, "#000000", 0.82) : "#ffffff",
    "accent-soft": misturar(b.bg, b.accent, claro ? 0.15 : 0.2),
    gold: b.gold,
    "gold-soft": misturar(b.bg, b.gold, claro ? 0.2 : 0.18),
    danger: claro ? "#c93c3c" : "#f06262",
    info: claro ? "#2d6cdf" : "#5b9cff",
    shadow: misturar(b.bg, "#000000", claro ? 0.2 : 0.6),
    plate: misturar(b.surface, b.text, claro ? 0.1 : 0.25),
    ...extra,
  };
  return { ...p, claro: claro ? "1" : "" };
}

export const TEMAS: Record<string, Paleta> = {
  padrao: paleta(
    { bg: "#0d0f17", surface: "#161926", text: "#eef0f7", accent: "#34c172", gold: "#f6c445" },
    { "surface-2": "#1e2233", "surface-3": "#272c40", line: "#2b3047", "line-strong": "#3a4060", muted: "#9aa1b8", faint: "#6b7290", "accent-ink": "#062414", "accent-soft": "#143524", "gold-soft": "#3a2f12", shadow: "#05060b", plate: "#4a5275" },
  ),
  contraste: paleta(
    { bg: "#000000", surface: "#0b0b0b", text: "#ffffff", accent: "#ffd400", gold: "#ffd400" },
    { line: "#8a8a8a", "line-strong": "#ffffff", muted: "#e6e6e6", faint: "#bdbdbd", info: "#66b3ff", "accent-soft": "#332b00", plate: "#4a4a4a" },
  ),
  papel: paleta(
    { bg: "#f3f1ea", surface: "#ffffff", text: "#1b1d26", accent: "#1f8f50", gold: "#b7860b", claro: true },
    { "surface-2": "#f7f5ef", "surface-3": "#ebe8de", line: "#ddd8ca", "line-strong": "#c7c0ad", muted: "#5d6275", faint: "#8a8fa0", "accent-ink": "#ffffff", "accent-soft": "#dcf2e4", "gold-soft": "#fbf0cf", shadow: "#c9c3b1", plate: "#e4e0d3" },
  ),
  caatinga: paleta({ bg: "#1d1410", surface: "#2a1d16", text: "#f5e6d3", accent: "#e8814a", gold: "#f2c14e" }),
  oceano: paleta({ bg: "#071a2b", surface: "#0d2740", text: "#e3f2ff", accent: "#2ec4b6", gold: "#ffd166" }),
  floresta: paleta({ bg: "#0f1a12", surface: "#17261b", text: "#e6f2e2", accent: "#86cf5e", gold: "#e8c66a" }),
  lavanda: paleta({ bg: "#17132a", surface: "#221c3d", text: "#f1ecff", accent: "#b79cff", gold: "#ffd27a" }),
  cafe: paleta({ bg: "#efe4d4", surface: "#fbf6ee", text: "#3b2a20", accent: "#2a7f84", gold: "#a8651f", claro: true }, { "accent-ink": "#ffffff" }),
  saojoao: paleta({ bg: "#0e1736", surface: "#172452", text: "#fff3e0", accent: "#ff8a2b", gold: "#ffd23f" }),
  neon: paleta({ bg: "#0b0716", surface: "#150d28", text: "#f6f0ff", accent: "#ff3ea5", gold: "#29e7ff" }, { info: "#29e7ff", "accent-ink": "#ffffff" }),
  gameboy: paleta(
    { bg: "#0f380f", surface: "#1d4a1d", text: "#c9dc8f", accent: "#9bbc0f", gold: "#c9dc8f" },
    { "surface-2": "#245524", "surface-3": "#306230", line: "#306230", "line-strong": "#5e7d1e", muted: "#9bbc0f", faint: "#6f8f2a", "accent-ink": "#0f380f", "accent-soft": "#244d16", danger: "#e0f08a", info: "#c9dc8f", shadow: "#071f07", plate: "#306230", "gold-soft": "#2b4f18" },
  ),
};

/** Variáveis CSS de um tema, para aplicar no <html> ou num cartão de prévia. */
export function varsTema(id: string): Record<string, string> {
  const p = TEMAS[id] ?? TEMAS.padrao;
  const out: Record<string, string> = {};
  for (const v of VARS) out[`--${v}`] = p[v];
  return out;
}

export function sanitizarVisual(entrada: unknown, inventario: string[] = []): VisualConfig {
  const v = (typeof entrada === "object" && entrada !== null ? entrada : {}) as Record<string, unknown>;
  const out = { ...VISUAL_PADRAO };
  for (const k of SLOTS_VISUAL) {
    const item = typeof v[k] === "string" ? POR_ID[`${k}:${v[k]}`] : undefined;
    if (item && (item.preco === 0 || inventario.includes(item.id))) out[k] = item.valor;
  }
  return out;
}

/** Aplica o visual no documento inteiro. */
export function aplicarVisual(v: VisualConfig) {
  const raiz = document.documentElement;
  const vars = varsTema(v.tema);
  for (const [k, valor] of Object.entries(vars)) raiz.style.setProperty(k, valor);
  const claro = !!TEMAS[v.tema]?.claro;
  raiz.dataset.theme = claro ? "light" : "dark";
  raiz.dataset.botoes = v.botoes;
  raiz.dataset.fonte = v.fonte;
  raiz.dataset.icones = v.icones;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", vars["--bg"]);
}
