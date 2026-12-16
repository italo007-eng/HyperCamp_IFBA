"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, ExternalLink, Palette } from "lucide-react";
import { AvatarPixel } from "@/components/avatar-pixel";
import { Cena } from "@/components/cena";
import { Efeito } from "@/components/efeito";
import { Icone } from "@/components/icone";
import { Protegido, tempoRelativo, useOnline } from "@/components/shell";
import { LINKS } from "@/lib/demo-data";
import { useHyper } from "@/lib/store";

export default function Inicio() {
  return (
    <Protegido>
      <Home />
    </Protegido>
  );
}

function Home() {
  const { modo, perfil, avisos, avisosLidos, categoriasSilenciadas, mensagens, salas, checkin } = useHyper();
  const online = useOnline();
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    let ativo = true;
    checkin().then((r) => {
      if (!ativo || !r?.ok || !r.mensagem) return;
      setToast(r.mensagem);
      t = setTimeout(() => setToast(null), 3200);
    });
    return () => {
      ativo = false;
      clearTimeout(t);
    };
    // só na abertura da tela
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!perfil?.avatar) return null;
  const naoLidos = avisos.filter((a) => !avisosLidos.includes(a.id) && !categoriasSilenciadas.includes(a.categoria)).length;
  const campusId = salas.find((s) => s.tipo === "campus")?.id;
  const ultimas = mensagens.filter((m) => m.salaId === campusId).slice(-4);
  const primeiroNome = perfil.nome.split(" ")[0];

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))]">
      {/* Linha 1: SUAP, Notícias, Perfil */}
      <div className="flex items-start gap-2.5">
        <a href={LINKS.suap} target="_blank" rel="noopener noreferrer" className="btn-pixel flex h-12 flex-1 items-center justify-center gap-2 rounded-xl font-semibold">
          <Icone nome="suap" className="size-[18px] text-accent" /> SUAP
          <ExternalLink className="size-3 text-faint" />
        </a>
        <Link href="/noticias" className="btn-pixel flex h-12 flex-1 items-center justify-center gap-2 rounded-xl font-semibold">
          <Icone nome="noticias" className="size-[18px] text-info" /> Notícias
        </Link>
        <Link href="/perfil" aria-label="Perfil e configurações" className="btn-pixel grid size-[60px] shrink-0 place-items-center overflow-hidden rounded-xl">
          <AvatarPixel avatar={perfil.avatar} tamanho={44} recorte="rosto" />
        </Link>
      </div>

      {/* Linha 2: Class, Jogos.Esi, Pontos */}
      <div className="mt-2.5 flex items-center gap-2.5">
        <a href={LINKS.classroom} target="_blank" rel="noopener noreferrer" className="btn-pixel flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold">
          <Icone nome="class" className="size-4 text-gold" /> Class
        </a>
        <Link href="/jogos-esi" className="btn-pixel flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold">
          <Icone nome="jogosEsi" className="size-4 text-danger" /> Jogos.Esi
        </Link>
        <Link href="/pontos" aria-label={`${perfil.pontos} pontos`} className="btn-pixel flex h-11 w-[60px] shrink-0 items-center justify-center gap-1 rounded-full border-gold/60 bg-gold-soft font-pixel text-base font-bold text-gold">
          <Icone nome="pontos" className="size-3.5" preenchido />
          {perfil.pontos}
        </Link>
      </div>

      <div className="mt-4 grid flex-1 grid-cols-[1fr_auto] gap-3">
        <div className="flex min-w-0 flex-col gap-3">
          {/* Avisos */}
          <Link href="/avisos" className="btn-pixel group flex items-center gap-3 rounded-xl px-3.5 py-3">
            <span className="relative grid size-9 place-items-center rounded-lg bg-surface-3">
              <Icone nome="avisos" className="size-[18px]" />
              {naoLidos > 0 && <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-surface-2 bg-danger" />}
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold">Avisos</span>
              <span className="block text-xs text-muted">{naoLidos > 0 ? `${naoLidos} ${naoLidos === 1 ? "novo" : "novos"}${modo === "demo" ? " do e-mail institucional" : ""}` : "Tudo lido"}</span>
            </span>
            <ChevronRight className="size-4 text-faint transition-transform group-hover:translate-x-0.5" />
          </Link>

          {/* Chat */}
          <Link href="/chat" className="btn-pixel group flex flex-1 flex-col rounded-xl px-3.5 py-3">
            <span className="flex items-center gap-2">
              <Icone nome="chat" className="size-4 text-accent" />
              <span className="flex-1 text-sm font-semibold">Chat do campus</span>
              <ChevronRight className="size-4 text-faint transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="mt-3 flex flex-1 flex-col justify-end gap-2.5">
              {ultimas.map((m) => (
                <span key={m.id} className="block text-[13px] leading-snug">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-text">{m.autorNome}</span>
                    <span className="text-[11px] text-faint">{tempoRelativo(m.em)}</span>
                  </span>
                  <span className="line-clamp-2 block text-muted">{m.conteudo}</span>
                </span>
              ))}
            </span>
            <span className="mt-3 block rounded-lg border-2 border-dashed border-line px-3 py-2 text-xs text-faint">Escreva no chat do campus…</span>
          </Link>
        </div>

        {/* Trilho lateral com losangos: Jogos.Alu, Agenda, Loja */}
        <nav className="flex flex-col items-center gap-5 rounded-2xl border-2 border-line bg-surface px-2.5 py-4" aria-label="Atalhos">
          <Losango href="/jogos-alu" rotulo="Jogos.Alu" cor="text-info"><Icone nome="jogosAlu" className="size-5" /></Losango>
          <Losango href="/agenda" rotulo="Agenda" cor="text-accent"><Icone nome="agenda" className="size-5" /></Losango>
          <Losango href="/loja" rotulo="Loja" cor="text-gold"><Icone nome="loja" className="size-5" /></Losango>
        </nav>
      </div>

      {/* Palco do avatar */}
      <section className="mt-4 flex flex-col items-center pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="relative flex h-44 w-full items-end justify-center overflow-hidden rounded-2xl border-2 border-line">
          <Cena id={perfil.visual.fundo} className="absolute inset-0 size-full" />
          <Efeito tipo={perfil.visual.efeito} contido />
          <div className="absolute right-2 top-2 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
            <span className="size-2 rounded-full bg-[#34c172] anima-pulso" aria-hidden />
            <span className="tabular-nums">{online}</span> online
          </div>
          <Link href="/estilo" aria-label="Meu estilo" className="absolute left-2 top-2 grid size-8 place-items-center rounded-full bg-black/60 text-white transition-transform active:scale-90">
            <Palette className="size-4" />
          </Link>
          <Link href="/avatar" aria-label="Editar avatar" className="relative mb-1 anima-respirar focus-ring rounded-xl">
            <AvatarPixel avatar={perfil.avatar} tamanho={104} titulo={`Avatar de ${primeiroNome}`} />
          </Link>
        </div>
        <p className="mt-2 font-pixel text-lg font-bold">{perfil.nome}</p>
        <p className="text-xs text-muted">{perfil.curso} · {perfil.semestre}º semestre</p>
      </section>

      {toast && (
        <div role="status" className="fixed inset-x-0 top-4 z-50 mx-auto w-fit rounded-full border-2 border-gold/60 bg-gold-soft px-4 py-2 text-sm font-semibold text-gold anima-entrar">
          {toast}
        </div>
      )}
    </main>
  );
}

function Losango({ href, rotulo, cor, children }: { href: string; rotulo: string; cor: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group flex flex-col items-center gap-2 focus-ring rounded-lg">
      <span className={`diamante btn-pixel grid place-items-center ${cor} group-hover:border-current`}>
        <span>{children}</span>
      </span>
      <span className="text-[11px] font-semibold">{rotulo}</span>
    </Link>
  );
}
