// Assistente da central de ajuda: uma IA básica baseada em regras.
// Entende a pergunta comparando palavras e expressões com a base do manual (src/lib/ajuda.ts)
// e devolve o tópico mais provável e sugestões. Roda no próprio aparelho: sem custo, sem enviar dados.
import { TOPICOS, type TopicoAjuda } from "./ajuda";

export type RespostaAssistente =
  | { tipo: "topico"; topico: TopicoAjuda; relacionados: TopicoAjuda[] }
  | { tipo: "duvida"; texto: string; opcoes: TopicoAjuda[] }
  | { tipo: "texto"; texto: string; opcoes: TopicoAjuda[] };

const PARADAS = new Set([
  "a", "o", "as", "os", "um", "uma", "uns", "umas", "de", "do", "da", "dos", "das", "em", "no", "na", "nos", "nas",
  "e", "ou", "que", "como", "eu", "me", "meu", "minha", "meus", "minhas", "pra", "para", "por", "pelo", "pela",
  "se", "onde", "qual", "quais", "quando", "faco", "fazer", "posso", "consigo", "tem", "tenho", "ter", "esta", "ta",
  "ser", "sao", "voce", "vc", "ajuda", "ajudar", "duvida", "quero", "queria", "gostaria", "saber", "sobre", "isso",
  "aqui", "ai", "la", "ja", "mais", "muito", "com", "sem", "ao", "aos", "porque", "pq", "funciona", "app",
]);

export function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Reduz plurais e variações simples: "notas" → "nota", "horarios" → "horario". */
function raiz(palavra: string) {
  if (palavra.length > 4 && palavra.endsWith("oes")) return palavra.slice(0, -3) + "ao";
  if (palavra.length > 4 && palavra.endsWith("es") && /[rsz]es$/.test(palavra)) return palavra.slice(0, -2);
  if (palavra.length > 3 && palavra.endsWith("s")) return palavra.slice(0, -1);
  return palavra;
}

function palavrasUteis(texto: string) {
  return normalizar(texto).split(" ").filter((p) => p.length > 1 && !PARADAS.has(p)).map(raiz);
}

type Indice = { topico: TopicoAjuda; frases: string[]; palavras: Set<string>; titulo: Set<string> };

const INDICE: Indice[] = TOPICOS.map((topico) => {
  const frases = topico.palavras.map(normalizar).filter((f) => f.includes(" "));
  // Expressões com espaço ou ponto ("criar quiz", "jogos.esi") contam só como frase inteira.
  const palavras = new Set(topico.palavras.filter((p) => !/[ .]/.test(p)).flatMap(palavrasUteis));
  const titulo = new Set(palavrasUteis(topico.titulo));
  return { topico, frases, palavras, titulo };
});

function pontuar(pergunta: string) {
  const norm = ` ${normalizar(pergunta)} `;
  const termos = palavrasUteis(pergunta);
  const falaSuap = /\bsuap\b/.test(norm);
  const falaApp = /\b(hypercamp|aplicativo)\b/.test(norm);

  return INDICE.map((item) => {
    let pontos = 0;
    for (const frase of item.frases) if (norm.includes(` ${frase} `)) pontos += 2 + frase.split(" ").length;
    for (const termo of termos) {
      if (item.palavras.has(termo)) pontos += 3;
      // Mesmo começo de palavra: "compro" ~ "comprar", "publico" ~ "publicar".
      else if (termo.length >= 5 && [...item.palavras].some((p) => p.length >= 5 && p.slice(0, 5) === termo.slice(0, 5))) pontos += 2;
      if (item.titulo.has(termo)) pontos += 1;
    }
    if (pontos > 0 && falaSuap) pontos += item.topico.secao === "suap" ? 3 : -2;
    if (pontos > 0 && falaApp && item.topico.secao === "app") pontos += 1;
    return { topico: item.topico, pontos };
  })
    .filter((r) => r.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos);
}

const SAUDACAO = /^(oi+|ola|ei|eae|e ai|opa|bom dia|boa tarde|boa noite|salve|hey|hello)\b/;
const AGRADECIMENTO = /\b(obrigad[oa]|valeu|vlw|brigad[oa]|show|top|perfeito|entendi)\b/;

export function responder(pergunta: string): RespostaAssistente {
  const norm = normalizar(pergunta);
  const ranking = pontuar(pergunta);
  const melhor = ranking[0];

  if (!melhor || melhor.pontos < 3) {
    if (SAUDACAO.test(norm)) {
      return { tipo: "texto", texto: "Olá! Eu sou o assistente do HyperCamp. Pergunte sobre o app ou sobre o SUAP, por exemplo: \"como vejo minhas faltas?\"", opcoes: [] };
    }
    if (AGRADECIMENTO.test(norm)) {
      return { tipo: "texto", texto: "De nada! Se surgir outra dúvida, é só perguntar.", opcoes: [] };
    }
  }

  if (!melhor) {
    return {
      tipo: "texto",
      texto: "Não encontrei nada sobre isso no manual. Tente com outras palavras (ex.: \"notas\", \"senha\", \"loja\") ou veja os assuntos mais procurados abaixo. Se for algo do campus, a Secretaria Acadêmica pode ajudar.",
      opcoes: TOPICOS.filter((t) => ["pontos", "suap-boletim", "suap-senha", "suap-contato"].includes(t.id)),
    };
  }

  const proximos = ranking.slice(1).filter((r) => r.pontos >= Math.max(3, melhor.pontos * 0.6));
  const empatado = proximos[0] && proximos[0].pontos === melhor.pontos;
  const fraco = melhor.pontos < 4 && ranking.length > 1;
  if (empatado || fraco) {
    return {
      tipo: "duvida",
      texto: "Não tenho certeza do que você procura. Seria um destes assuntos?",
      opcoes: ranking.slice(0, 3).map((r) => r.topico),
    };
  }
  return { tipo: "topico", topico: melhor.topico, relacionados: proximos.slice(0, 2).map((r) => r.topico) };
}
