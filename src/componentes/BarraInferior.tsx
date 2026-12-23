"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesColumn, Clapperboard, Coins, Compass, Heart, House, Layers, SquarePlus, User } from "lucide-react";

const consumo = [
  { href: "/", rotulo: "Início", Icone: House },
  { href: "/descobrir", rotulo: "Descobrir", Icone: Compass },
  { href: "/seguindo", rotulo: "Seguindo", Icone: Heart },
  { href: "/conta", rotulo: "Perfil", Icone: User },
];

const studio = [
  { href: "/studio", rotulo: "Studio", Icone: Clapperboard },
  { href: "/studio/novelas", rotulo: "Novelas", Icone: Layers },
  { href: "/studio/novelas/nova", rotulo: "Publicar", Icone: SquarePlus },
  { href: "/studio/analytics", rotulo: "Analytics", Icone: ChartNoAxesColumn },
  { href: "/studio/ganhos", rotulo: "Ganhos", Icone: Coins },
];

export const semBarra = [
  "/assistir", "/bem-vindo", "/entrar", "/cadastrar", "/recuperar", "/redefinir-senha",
  "/verificar-email", "/generos", "/denunciar", "/pagamento", "/abertura",
];

export function BarraInferior() {
  const caminho = usePathname();
  if (semBarra.some((p) => caminho.startsWith(p))) return null;
  const noStudio = caminho.startsWith("/studio");
  const itens = noStudio ? studio : consumo;

  function ativo(href: string) {
    if (href === "/") return caminho === "/";
    if (noStudio) {
      if (href === "/studio") return caminho === "/studio" || caminho.startsWith("/studio/comecar");
      if (href === "/studio/novelas/nova") return caminho === "/studio/novelas/nova";
      if (href === "/studio/novelas") return caminho.startsWith("/studio/novelas") && caminho !== "/studio/novelas/nova";
    }
    if (href === "/conta") return caminho.startsWith("/conta") || caminho.startsWith("/minha-lista");
    return caminho.startsWith(href);
  }

  return (
    <nav aria-label={noStudio ? "Navegação do Studio" : "Navegação principal"} className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-[#0d111c]/95 backdrop-blur">
      <ul className="mx-auto flex max-w-[480px] md:max-w-3xl">
        {itens.map(({ href, rotulo, Icone }) => {
          const a = ativo(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={a ? "page" : undefined}
                className={`relative flex min-h-[68px] flex-col items-center justify-center gap-1 text-[13px] font-medium ${a ? "text-brand-text" : "text-text"}`}
              >
                <Icone size={26} strokeWidth={a ? 2.4 : 1.8} />
                {rotulo}
                {a && <span className="absolute inset-x-5 bottom-1 h-[3px] rounded-full bg-brand" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
