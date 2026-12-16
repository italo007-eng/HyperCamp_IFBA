import { createBrowserClient } from "@supabase/ssr";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Chave para ligar o login de verdade. A integração Supabase + Vercel cria as variáveis acima sozinha,
 * mas o login Google só funciona depois de configurado no Supabase e com as telas ligadas ao banco.
 * Enquanto NEXT_PUBLIC_LOGIN_SUPABASE não for "ativo", o app continua em modo demonstração.
 */
export const loginSupabaseAtivo = process.env.NEXT_PUBLIC_LOGIN_SUPABASE === "ativo";

/** true quando o Supabase está pronto para uso; caso contrário o app roda em modo demonstração. */
export const supabaseConfigurado = Boolean(url && chave && loginSupabaseAtivo);

/** Pergunta ao Supabase se o login com Google já foi ligado (Authentication > Providers > Google). */
export async function googleHabilitado(): Promise<boolean> {
  if (!url || !chave) return false;
  try {
    const r = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: chave } });
    const j = (await r.json()) as { external?: { google?: boolean } };
    return Boolean(j.external?.google);
  } catch {
    return false;
  }
}

export function criarClienteNavegador() {
  if (!supabaseConfigurado || !url || !chave) return null;
  return createBrowserClient(url, chave);
}
