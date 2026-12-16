"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AvatarPixel } from "@/components/avatar-pixel";
import { AVATAR_PADRAO, CORES_CABELO, CORES_CALCA, CORES_ROUPA, PELES } from "@/lib/avatar";
import { useHyper, emailInstitucionalValido } from "@/lib/store";
import { criarClienteNavegador, googleHabilitado, supabaseConfigurado } from "@/lib/supabase/client";

const ERROS: Record<string, string> = {
  dominio: "Só contas @ifba.edu.br podem entrar. Use seu e-mail institucional.",
  login: "Não foi possível entrar. Tente de novo.",
};

const DESFILE = [
  { ...AVATAR_PADRAO, cabelo: "franja", pele: PELES[1], corCabelo: CORES_CABELO[2], roupa: "jaqueta", corRoupa: CORES_ROUPA[11], corOlhos: "#3fa66a", cabeca: "fone", corAcessorio: "#2a7f84" },
  { ...AVATAR_PADRAO, cabelo: "black", pele: PELES[5], corCabelo: CORES_CABELO[0], roupa: "moletom", corRoupa: CORES_ROUPA[1], olhos: "feliz", costas: "mochila", mao: "livro", corAcessorio: "#d64545" },
  { ...AVATAR_PADRAO, cabelo: "longo", pele: PELES[0], corCabelo: CORES_CABELO[6], corRoupa: CORES_ROUPA[13], roupa: "puffer", calca: "saia", corCalca: CORES_CALCA[2], cabeca: "ahoge", detalhe: "sardas", mao: "cafe", corAcessorio: "#f2c14e" },
];

export default function LoginPage() {
  const { perfil, pronto, entrarDemo } = useHyper();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  // null = ainda perguntando ao Supabase se o login Google está ligado
  const [google, setGoogle] = useState<boolean | null>(null);

  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("erro");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (e && ERROS[e]) setErro(ERROS[e]);
    if (supabaseConfigurado) googleHabilitado().then(setGoogle);
  }, []);

  useEffect(() => {
    if (pronto && perfil) router.replace(perfil.avatar ? "/" : "/avatar");
  }, [pronto, perfil, router]);

  async function entrarGoogle() {
    const supabase = criarClienteNavegador();
    if (!supabase) return;
    setCarregando(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        // "hd" faz o Google mostrar só contas do domínio; a verificação de verdade é no servidor.
        queryParams: { hd: "ifba.edu.br", prompt: "select_account" },
      },
    });
    if (error) {
      setErro(ERROS.login);
      setCarregando(false);
    }
  }

  function entrarDemonstracao(ev: React.FormEvent) {
    ev.preventDefault();
    if (!emailInstitucionalValido(email)) {
      setErro("Digite um e-mail que termine em @ifba.edu.br.");
      return;
    }
    const r = entrarDemo(email);
    if (!r.ok) setErro(r.erro);
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-8 pt-[max(2.5rem,env(safe-area-inset-top))]">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted">
        <span className="inline-block size-2 rounded-[2px] bg-accent" aria-hidden />
        IFBA · Campus Irecê
      </div>

      <section className="mt-10 anima-entrar">
        <h1 className="font-pixel text-5xl font-bold leading-none tracking-tight">
          Hyper<span className="text-accent">Camp</span>
        </h1>
        <p className="mt-4 max-w-[30ch] text-[15px] leading-relaxed text-muted">
          SUAP, Classroom, desafios das matérias, chat do campus e o seu avatar. Tudo num lugar só.
        </p>
      </section>

      <div className="relative mt-10 flex items-end justify-center gap-3" aria-hidden>
        {DESFILE.map((a, i) => (
          <div key={i} className={i === 1 ? "anima-respirar" : "opacity-60"} style={{ animationDelay: `${i * 0.3}s` }}>
            <AvatarPixel avatar={a} tamanho={i === 1 ? 96 : 64} />
          </div>
        ))}
        <div className="absolute -bottom-2 left-1/2 h-3 w-56 -translate-x-1/2 rounded-[50%] bg-black/40 blur-[2px]" />
      </div>

      <div className="mt-auto space-y-4 pt-10">
        {erro && (
          <p role="alert" className="rounded-xl border-2 border-danger/50 bg-danger/10 px-3 py-2.5 text-sm text-danger">
            {erro}
          </p>
        )}

        {supabaseConfigurado ? (
          <>
            <button
              onClick={entrarGoogle}
              disabled={carregando || !google}
              className="btn-pixel btn-primario flex h-13 w-full items-center justify-center gap-3 rounded-xl text-[15px] font-semibold disabled:opacity-60"
            >
              <GoogleG />
              {carregando ? "Abrindo o Google…" : "Entrar com e-mail institucional"}
            </button>
            {google === false && (
              <p className="text-center text-xs leading-relaxed text-faint">
                O login com Google ainda está sendo configurado. Tente de novo mais tarde.
              </p>
            )}
          </>
        ) : (
          <form onSubmit={entrarDemonstracao} className="space-y-3" noValidate>
            <label className="block text-sm font-medium" htmlFor="email">
              E-mail institucional
            </label>
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="matricula@ifba.edu.br"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErro(null);
              }}
              className="campo h-12"
            />
            <button type="submit" className="btn-pixel btn-primario h-12 w-full rounded-xl text-[15px] font-semibold">
              Entrar
            </button>
            <p className="text-center text-xs leading-relaxed text-faint">
              Modo demonstração: os dados ficam só neste aparelho. Com o Supabase configurado, este botão vira o login do Google restrito ao IFBA.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 rounded-full bg-white p-0.5" aria-hidden>
      <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h6c-.3 1.4-1 2.5-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8Z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2.1v2.8C3.9 20.5 7.7 23 12 23Z" />
      <path fill="#FBBC05" d="M5.7 14.1c-.2-.7-.4-1.4-.4-2.1s.1-1.4.4-2.1V7.1H2.1C1.4 8.6 1 10.2 1 12s.4 3.4 1.1 4.9l3.6-2.8Z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1C17.5 2.1 15 1 12 1 7.7 1 3.9 3.5 2.1 7.1l3.6 2.8C6.6 7.3 9.1 5.4 12 5.4Z" />
    </svg>
  );
}
