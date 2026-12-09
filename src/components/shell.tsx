"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ONLINE_BASE } from "@/lib/demo-data";
import { useHyper } from "@/lib/store";

/** Só mostra o conteúdo para quem entrou e já criou o avatar. */
export function Protegido({ children }: { children: React.ReactNode }) {
  const { perfil, pronto } = useHyper();
  const router = useRouter();
  useEffect(() => {
    if (!pronto) return;
    if (!perfil) router.replace("/login");
    else if (!perfil.avatar) router.replace("/avatar");
  }, [pronto, perfil, router]);
  if (!pronto || !perfil?.avatar) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <span className="font-pixel text-lg text-muted anima-pulso">Carregando…</span>
      </div>
    );
  }
  return <>{children}</>;
}

export function TelaInterna({
  titulo, subtitulo, acao, children,
}: {
  titulo: string;
  subtitulo?: string;
  acao?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Protegido>
      <main className="mx-auto min-h-dvh max-w-md pb-10">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b-2 border-line bg-bg/90 px-4 pb-3 pt-[max(0.9rem,env(safe-area-inset-top))] backdrop-blur">
          <Link href="/" aria-label="Voltar ao início" className="btn-pixel grid size-10 shrink-0 place-items-center rounded-xl">
            <ArrowLeft className="size-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-pixel text-xl font-bold leading-tight">{titulo}</h1>
            {subtitulo && <p className="truncate text-xs text-muted">{subtitulo}</p>}
          </div>
          {acao}
        </header>
        <div className="px-4 pt-4 anima-entrar">{children}</div>
      </main>
    </Protegido>
  );
}

/** Estudantes online. No modo demo é simulado; com Supabase usa Realtime Presence. */
export function useOnline() {
  const [n, setN] = useState(ONLINE_BASE);
  useEffect(() => {
    const t = setInterval(() => setN((v) => Math.max(12, v + Math.round(Math.random() * 4 - 2))), 6000);
    return () => clearInterval(t);
  }, []);
  return n;
}

export function tempoRelativo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "agora";
  if (s < 3600) return `${Math.floor(s / 60)} min`;
  if (s < 86400) return `${Math.floor(s / 3600)} h`;
  return `${Math.floor(s / 86400)} d`;
}

export function Aviso({ tipo = "ok", children }: { tipo?: "ok" | "erro"; children: React.ReactNode }) {
  return (
    <p
      role={tipo === "erro" ? "alert" : "status"}
      className={`rounded-xl border-2 px-3 py-2 text-sm ${
        tipo === "erro" ? "border-danger/50 bg-danger/10 text-danger" : "border-accent/50 bg-accent-soft text-accent"
      }`}
    >
      {children}
    </p>
  );
}
