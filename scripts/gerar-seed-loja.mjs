// Gera supabase/seed-loja.sql a partir de src/lib/catalogo.ts (a fonte única dos itens).
// Uso: node scripts/gerar-seed-loja.mjs   (Node 22.18+ lê arquivos .ts direto)
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const { CATALOGO, PACOTES } = await import(new URL("../src/lib/catalogo.ts", import.meta.url).href);

const q = (s) => `'${String(s).replaceAll("'", "''")}'`;
const pagos = CATALOGO.filter((i) => i.preco > 0);

const linhas = [
  "-- Gerado por scripts/gerar-seed-loja.mjs. Não edite à mão: mude src/lib/catalogo.ts e rode o script de novo.",
  "-- Pode rodar quantas vezes quiser: atualiza preços e textos sem apagar o que os alunos compraram.",
  "",
  "insert into itens_loja (id, categoria, valor, nome, descricao, preco, promo, raridade) values",
  pagos
    .map((i) => `  (${q(i.id)}, ${q(i.categoria)}, ${q(i.valor)}, ${q(i.nome)}, ${q(i.descricao)}, ${i.preco}, ${i.promo ?? 0}, ${q(i.raridade)})`)
    .join(",\n"),
  "on conflict (id) do update set nome = excluded.nome, descricao = excluded.descricao, preco = excluded.preco,",
  "  promo = excluded.promo, raridade = excluded.raridade, ativo = true;",
  "",
  `update itens_loja set ativo = false where id not in (${pagos.map((i) => q(i.id)).join(", ")});`,
  "",
  "insert into pacotes (id, nome, descricao, desconto, raridade) values",
  PACOTES.map((p) => `  (${q(p.id)}, ${q(p.nome)}, ${q(p.descricao)}, ${p.desconto}, ${q(p.raridade)})`).join(",\n"),
  "on conflict (id) do update set nome = excluded.nome, descricao = excluded.descricao, desconto = excluded.desconto,",
  "  raridade = excluded.raridade, ativo = true;",
  "",
  `delete from pacote_itens where pacote_id in (${PACOTES.map((p) => q(p.id)).join(", ")});`,
  "insert into pacote_itens (pacote_id, item_id) values",
  PACOTES.flatMap((p) => p.itens.map((i) => `  (${q(p.id)}, ${q(i)})`)).join(",\n") + ";",
  "",
];

const destino = fileURLToPath(new URL("../supabase/seed-loja.sql", import.meta.url));
writeFileSync(destino, linhas.join("\n"));
console.log(`seed-loja.sql: ${pagos.length} itens, ${PACOTES.length} pacotes`);
