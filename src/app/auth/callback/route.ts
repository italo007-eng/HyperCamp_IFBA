import { NextResponse, type NextRequest } from "next/server";
import { criarClienteServidor } from "@/lib/supabase/server";

const DOMINIO = /@([a-z0-9-]+\.)*ifba\.edu\.br$/i;

// Retorno do login com Google: troca o código pela sessão e
// recusa qualquer conta que não seja do domínio institucional.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const supabase = await criarClienteServidor();

  if (!code || !supabase) {
    return NextResponse.redirect(`${origin}/login?erro=login`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user?.email) {
    return NextResponse.redirect(`${origin}/login?erro=login`);
  }

  if (!DOMINIO.test(data.user.email)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(`${origin}/login?erro=dominio`);
  }

  // A sessão já está nos cookies: a tela de login percebe e leva para o início (ou para criar o avatar).
  return NextResponse.redirect(`${origin}/login`);
}
