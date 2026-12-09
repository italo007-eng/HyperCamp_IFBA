"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Palette, Shield, Shirt } from "lucide-react";
import { AvatarPixel } from "@/components/avatar-pixel";
import { Aviso, TelaInterna } from "@/components/shell";
import { FUNDOS } from "@/lib/avatar";
import { useHyper } from "@/lib/store";
import { criarClienteNavegador } from "@/lib/supabase/client";

export default function PerfilPage() {
  const { perfil, tema, inventario, atualizarPerfil, definirTema, sair } = useHyper();
  const router = useRouter();
  const [dados, setDados] = useState({ nome: perfil?.nome ?? "", curso: perfil?.curso ?? "", semestre: perfil?.semestre ?? 1 });
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  if (!perfil?.avatar) return null;

  async function deslogar() {
    await criarClienteNavegador()?.auth.signOut();
    sair();
    router.replace("/login");
  }

  return (
    <TelaInterna titulo="Perfil" subtitulo="Seus dados e configurações">
      <div className="flex items-center gap-4 rounded-2xl border-2 border-line p-4" style={{ background: FUNDOS[perfil.avatar.fundo].cor }}>
        <AvatarPixel avatar={perfil.avatar} tamanho={64} />
        <div className="min-w-0 text-white">
          <p className="truncate font-pixel text-xl font-bold">{perfil.nome}</p>
          <p className="truncate text-sm opacity-75">{perfil.email}</p>
          <span className="mt-1 inline-block rounded bg-black/30 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider">{perfil.papel}</span>
        </div>
      </div>

      <Link href="/avatar" className="btn-pixel mt-3 flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold"><Shirt className="size-4" /> Mudar avatar</Link>

      <form
        onSubmit={(e) => { e.preventDefault(); const r = atualizarPerfil(dados); setMsg(r.ok ? { tipo: "ok", texto: r.mensagem ?? "" } : { tipo: "erro", texto: r.erro }); }}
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
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">Aparência</h2>
        <div className="flex items-center gap-3 rounded-xl border-2 border-line bg-surface p-3">
          <Palette className="size-5 text-muted" />
          <span className="flex-1 text-sm font-medium">Tema</span>
          {(["escuro", "claro"] as const).map((t) => (
            <button
              key={t}
              onClick={() => { const r = definirTema(t); if (!r.ok) setMsg({ tipo: "erro", texto: r.erro }); }}
              aria-pressed={tema === t}
              className={`focus-ring rounded-lg border-2 px-3 py-1.5 text-sm capitalize ${tema === t ? "border-accent bg-accent-soft" : "border-line text-muted"}`}
            >
              {t}{t === "claro" && !inventario.includes("tema-claro") ? " 🔒" : ""}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6 space-y-2.5">
        {perfil.papel !== "aluno" && (
          <Link href="/admin" className="btn-pixel flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold"><Shield className="size-4" /> Painel de administração</Link>
        )}
        <button onClick={deslogar} className="btn-pixel flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-danger"><LogOut className="size-4" /> Sair</button>
      </section>
    </TelaInterna>
  );
}
