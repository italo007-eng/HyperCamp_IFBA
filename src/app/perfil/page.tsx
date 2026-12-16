"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, CircleHelp, LogOut, Palette, Shield, Shirt, ShoppingBag } from "lucide-react";
import { AvatarPixel } from "@/components/avatar-pixel";
import { Cena } from "@/components/cena";
import { Aviso, TelaInterna } from "@/components/shell";
import { CATALOGO, POR_ID } from "@/lib/catalogo";
import { useHyper } from "@/lib/store";

const TOTAL_COLECAO = CATALOGO.filter((i) => i.preco > 0).length;

export default function PerfilPage() {
  const { perfil, inventario, atualizarPerfil, sair } = useHyper();
  const router = useRouter();
  const [dados, setDados] = useState({ nome: perfil?.nome ?? "", curso: perfil?.curso ?? "", semestre: perfil?.semestre ?? 1 });
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  if (!perfil?.avatar) return null;

  async function deslogar() {
    await sair();
    router.replace("/login");
  }

  return (
    <TelaInterna titulo="Perfil" subtitulo="Seus dados e configurações">
      <div className="relative flex h-36 items-end gap-3 overflow-hidden rounded-2xl border-2 border-line p-3">
        <Cena id={perfil.visual.fundo} className="absolute inset-0 size-full" />
        <div className="relative"><AvatarPixel avatar={perfil.avatar} tamanho={72} /></div>
        <div className="relative min-w-0 rounded-xl bg-black/55 px-3 py-2 text-white">
          <p className="truncate font-pixel text-lg font-bold">{perfil.nome}</p>
          <p className="truncate text-xs opacity-75">{perfil.email}</p>
          <span className="mt-1 inline-block rounded bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">{perfil.papel}</span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <Link href="/avatar" className="btn-pixel flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold"><Shirt className="size-4" /> Avatar</Link>
        <Link href="/estilo" className="btn-pixel flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold"><Palette className="size-4" /> Meu estilo</Link>
      </div>

      <form
        onSubmit={async (e) => { e.preventDefault(); const r = await atualizarPerfil(dados); setMsg(r.ok ? { tipo: "ok", texto: r.mensagem ?? "" } : { tipo: "erro", texto: r.erro }); }}
        className="mt-6 space-y-3"
      >
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">Dados</h2>
        {msg && <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>}
        <label className="block text-sm font-medium">Nome
          <input value={dados.nome} maxLength={60} onChange={(e) => setDados({ ...dados, nome: e.target.value })} className="campo mt-1 h-11" />
        </label>
        <div className="grid grid-cols-[1fr_110px] gap-3">
          <label className="block text-sm font-medium">Curso
            <input value={dados.curso} maxLength={40} onChange={(e) => setDados({ ...dados, curso: e.target.value })} className="campo mt-1 h-11" />
          </label>
          <label className="block text-sm font-medium">Semestre
            <select value={dados.semestre} onChange={(e) => setDados({ ...dados, semestre: Number(e.target.value) })} className="campo mt-1 h-11">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((s) => <option key={s} value={s}>{s}º</option>)}
            </select>
          </label>
        </div>
        <button className="btn-pixel btn-primario h-11 w-full rounded-xl text-sm font-semibold">Salvar dados</button>
      </form>

      <section className="mt-6 space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">Coleção</h2>
        <Link href="/loja" className="btn-pixel group flex items-center gap-3 rounded-xl p-3">
          <ShoppingBag className="size-5 text-gold" />
          <span className="flex-1">
            <span className="block text-sm font-semibold">{inventario.length} de {TOTAL_COLECAO} itens</span>
            <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-surface-3">
              <span className="block h-full rounded-full bg-gold" style={{ width: `${(inventario.length / TOTAL_COLECAO) * 100}%` }} />
            </span>
          </span>
          <ChevronRight className="size-4 text-faint" />
        </Link>
        <p className="text-xs text-muted">Tema atual: <span className="font-semibold text-text">{POR_ID[`tema:${perfil.visual.tema}`]?.nome}</span></p>
      </section>

      <section className="mt-6 space-y-2.5">
        <Link href="/ajuda?de=%2Fperfil" className="btn-pixel flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold"><CircleHelp className="size-4" /> Central de ajuda</Link>
        {perfil.papel !== "aluno" && (
          <Link href="/admin" className="btn-pixel flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold"><Shield className="size-4" /> Painel de administração</Link>
        )}
        <button onClick={deslogar} className="btn-pixel flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-danger"><LogOut className="size-4" /> Sair</button>
      </section>
    </TelaInterna>
  );
}
