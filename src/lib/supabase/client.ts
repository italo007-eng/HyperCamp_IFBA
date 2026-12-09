import { createBrowserClient } from "@supabase/ssr";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** true quando as variáveis do Supabase existem; sem elas o app roda em modo demonstração. */
export const supabaseConfigurado = Boolean(url && chave);

export function criarClienteNavegador() {
  if (!url || !chave) return null;
  return createBrowserClient(url, chave);
}
