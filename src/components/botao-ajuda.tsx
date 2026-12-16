"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp, X } from "lucide-react";

const CHAVE_DICA = "hypercamp-ajuda-dica-v1";
/** Telas com barra fixa embaixo: o botão sobe para não cobrir o campo de mensagem ou o botão de salvar. */
const COM_BARRA = ["/chat", "/avatar"];

/** Botão "?" fixo em todas as telas (como o do SUAP), que abre a central de ajuda. */
export function BotaoAjuda() {
  const caminho = usePathname();
  const [dica, setDica] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage só existe no navegador
    if (!localStorage.getItem(CHAVE_DICA)) setDica(true);
  }, []);

  if (caminho === "/ajuda") return null;

  function esconderDica() {
    localStorage.setItem(CHAVE_DICA, "1");
    setDica(false);
  }

  const alto = COM_BARRA.some((r) => caminho.startsWith(r));
  const href = `/ajuda?de=${encodeURIComponent(caminho)}`;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-40 mx-auto flex max-w-md items-center justify-end gap-2 px-3"
      style={{ bottom: alto ? "calc(max(0.75rem, env(safe-area-inset-bottom)) + 4.75rem)" : "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      {dica && (
        <div className="pointer-events-auto flex items-center gap-1 rounded-xl border-2 border-line-strong bg-surface-2 py-1.5 pl-3 pr-1 shadow-lg anima-entrar">
          <Link href={href} onClick={esconderDica} className="text-left leading-tight">
            <span className="block text-xs font-semibold">Dúvidas? Guia e assistente</span>
            <span className="block text-[11px] text-muted">Toque para abrir</span>
          </Link>
          <button onClick={esconderDica} aria-label="Fechar dica" className="grid size-7 place-items-center rounded-lg text-faint hover:text-text">
            <X className="size-3.5" />
          </button>
        </div>
      )}
      <Link
        href={href}
        onClick={esconderDica}
        aria-label="Ajuda: manual e assistente"
        title="Ajuda"
        className="btn-pixel btn-primario pointer-events-auto grid size-12 shrink-0 place-items-center rounded-full shadow-lg"
      >
        <CircleHelp className="size-6" />
      </Link>
    </div>
  );
}
