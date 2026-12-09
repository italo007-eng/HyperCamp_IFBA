"use client";

import Link from "next/link";
import { CalendarCheck, MessageSquareHeart, ShoppingBag, Star, Swords } from "lucide-react";
import { TelaInterna, tempoRelativo } from "@/components/shell";
import { useHyper } from "@/lib/store";

const COMO_GANHAR = [
  { icone: Swords, texto: "Desafios do Jogos.Esi", detalhe: "até 100 por desafio", href: "/jogos-esi" },
  { icone: MessageSquareHeart, texto: "Feedback em Jogos.Alu", detalhe: "+5 por jogo", href: "/jogos-alu" },
  { icone: CalendarCheck, texto: "Abrir o app todo dia", detalhe: "+5 por dia", href: "/" },
];

export default function PontosPage() {
  const { perfil, transacoes } = useHyper();
  if (!perfil) return null;
  return (
    <TelaInterna titulo="Seus pontos">
      <div className="rounded-2xl border-2 border-gold/50 bg-gold-soft p-5 text-center">
        <p className="flex items-center justify-center gap-2 font-pixel text-5xl font-bold text-gold"><Star className="size-8 fill-current" />{perfil.pontos}</p>
        <Link href="/loja" className="btn-pixel mx-auto mt-4 flex w-fit items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"><ShoppingBag className="size-4" /> Gastar na Loja</Link>
      </div>

      <h2 className="mb-2.5 mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-faint">Como ganhar</h2>
      <ul className="space-y-2">
        {COMO_GANHAR.map(({ icone: I, texto, detalhe, href }) => (
          <li key={texto}>
            <Link href={href} className="btn-pixel flex items-center gap-3 rounded-xl p-3">
              <I className="size-5 text-accent" />
              <span className="flex-1 text-sm font-medium">{texto}</span>
              <span className="text-xs text-gold">{detalhe}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mb-2.5 mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-faint">Histórico</h2>
      <ul className="divide-y-2 divide-line rounded-xl border-2 border-line bg-surface">
        {transacoes.length === 0 && <li className="p-4 text-center text-sm text-muted">Nada por aqui ainda.</li>}
        {transacoes.map((t) => (
          <li key={t.id} className="flex items-center gap-3 px-3.5 py-2.5 text-sm">
            <span className="flex-1">{t.motivo}</span>
            <span className="text-xs text-faint">{tempoRelativo(t.em)}</span>
            <span className={`w-12 text-right font-pixel font-bold ${t.valor > 0 ? "text-accent" : "text-danger"}`}>{t.valor > 0 ? "+" : ""}{t.valor}</span>
          </li>
        ))}
      </ul>
    </TelaInterna>
  );
}
