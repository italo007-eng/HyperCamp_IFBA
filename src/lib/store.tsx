"use client";

// Ponto de entrada do estado do app. As telas usam sempre useHyper(), sem saber de onde vêm os dados:
//  * modo demonstração (src/lib/store-demo.tsx): tudo salvo neste navegador;
//  * modo Supabase (src/lib/store-supabase.tsx): dados no banco e login Google do IFBA.
// O modo é escolhido na hora do build pela variável NEXT_PUBLIC_LOGIN_SUPABASE (ver src/lib/supabase/client.ts).

import { useContext } from "react";
import { Contexto } from "./store-base";
import { ProviderDemo } from "./store-demo";
import { ProviderSupabase } from "./store-supabase";
import { supabaseConfigurado } from "./supabase/client";

export { DOMINIO_INSTITUCIONAL, emailInstitucionalValido } from "./store-base";
export type { Resultado, ResultadoQuiz } from "./store-base";
export type { VisualConfig } from "./visual";

export const HyperProvider = supabaseConfigurado ? ProviderSupabase : ProviderDemo;

export function useHyper() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useHyper precisa estar dentro de <HyperProvider>");
  return c;
}
